/**
 * Physics Academy — Secure Purchase Recovery Endpoint (/api/restore-purchase)
 *
 * Allows students who:
 *   - previously paid (before/after cookie deployment),
 *   - cleared browser data,
 *   - switched browsers/devices, or
 *   - experienced delayed capture / closed browser right after paying
 * to securely recover their LIFETIME purchase directly from Razorpay's persistent API.
 *
 * Ownership protection:
 *   Requires BOTH:
 *     1. Razorpay Payment ID (`pay_...`) OR Razorpay Order ID (`order_...`), AND
 *     2. Exact email address OR last-10-digits mobile number recorded on that Razorpay payment.
 *   Never unlocks packages solely from a payment ID alone or an email/phone alone.
 *   Never leaks private payment details on mismatch.
 */
'use strict';

const {
  SCHEMA_VERSION,
  lookupCatalogEntry,
  verifyCustomerOwnership,
  fetchRazorpayPayment,
  fetchRazorpayOrder,
  fetchRazorpayOrderPayments,
  extractPackageFromOrderOrPayment,
  readPurchasesFromRequest,
  mergePurchaseLists,
  setPurchasesCookie,
  toClientPurchaseRecord,
  setCorsHeaders,
  parseJsonBody
} = require('./_lib/purchase-auth');

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return res.status(503).json({
      error: 'Razorpay credentials not configured on server.'
    });
  }

  try {
    const body = parseJsonBody(req);
    const rawRef = String(body.referenceId || body.paymentId || body.orderId || '').trim();
    const verificationContact = String(body.verificationContact || body.email || body.phone || '').trim();

    if (!rawRef) {
      return res.status(400).json({
        error: 'Please enter your Razorpay Payment ID (starts with pay_) or Order ID (starts with order_).'
      });
    }
    if (!verificationContact) {
      return res.status(400).json({
        error: 'Please enter the exact email address or 10-digit mobile number used during Razorpay Checkout.'
      });
    }

    const isPaymentRef = /^pay_[A-Za-z0-9]+$/.test(rawRef);
    const isOrderRef = /^order_[A-Za-z0-9]+$/.test(rawRef);
    if (!isPaymentRef && !isOrderRef) {
      return res.status(400).json({
        error: 'Invalid reference format. Payment ID starts with "pay_" and Order ID starts with "order_".'
      });
    }

    let payment = null;
    let order = null;

    try {
      if (isPaymentRef) {
        payment = await fetchRazorpayPayment(rawRef, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET);
        if (payment && payment.order_id) {
          order = await fetchRazorpayOrder(payment.order_id, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET).catch(() => null);
        }
      } else {
        const [ord, paysResp] = await Promise.all([
          fetchRazorpayOrder(rawRef, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET),
          fetchRazorpayOrderPayments(rawRef, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)
        ]);
        order = ord;
        const items = (paysResp && Array.isArray(paysResp.items)) ? paysResp.items : [];
        // Prefer captured payment, else authorized
        payment = items.find((p) => p.status === 'captured') || items.find((p) => p.status === 'authorized') || items[0] || null;
      }
    } catch (rzpErr) {
      if (rzpErr && (rzpErr.status === 404 || rzpErr.status === 400)) {
        return res.status(404).json({
          error: 'No matching Razorpay payment or order found for that reference. Please double-check your Payment ID (pay_...) or Order ID (order_...).'
        });
      }
      return res.status(502).json({
        error: 'Unable to reach Razorpay verification service right now. Please try again shortly.'
      });
    }

    if (!payment) {
      return res.status(404).json({
        error: 'No payment record found for that reference. If money was debited, please wait a few minutes and try again.'
      });
    }

    // Ownership verification MUST pass before disclosing payment status or package details
    if (!verifyCustomerOwnership(payment, verificationContact)) {
      return res.status(403).json({
        error: 'Could not verify purchase ownership. Please enter the exact email address or 10-digit mobile number used during Razorpay Checkout.'
      });
    }

    if (payment.status === 'authorized') {
      return res.status(202).json({
        restored: false,
        pending: true,
        error: 'Your payment is authorized and awaiting capture from Razorpay. Please do not pay again — try Restore Purchase again in a few minutes.'
      });
    }

    if (payment.status !== 'captured') {
      return res.status(400).json({
        restored: false,
        error: `This payment was not completed/captured (status: ${payment.status}).`
      });
    }

    if (String(payment.currency || '').toUpperCase() !== 'INR') {
      return res.status(400).json({
        restored: false,
        error: 'Only INR payments can be restored.'
      });
    }

    const matched = extractPackageFromOrderOrPayment(payment, order);
    if (!matched || !matched.catalog) {
      return res.status(422).json({
        restored: false,
        manualReviewRequired: true,
        paymentId: payment.id,
        orderId: payment.order_id || '',
        error: 'This older payment does not contain sufficient package metadata for automatic matching. Please contact Physics Academy support with your Payment ID so our team can verify and restore the exact package.'
      });
    }

    const cat = matched.catalog;
    const paidPaise = Number(payment.amount || 0);
    const createdAtUnix = Number(payment.created_at || 0);
    const isExactCurrentPrice = paidPaise === cat.amountPaise;
    const isLegacyValidPayment =
      !isExactCurrentPrice &&
      paidPaise >= 100 &&
      cat.legacyCutoffUnix > 0 &&
      createdAtUnix > 0 &&
      createdAtUnix < cat.legacyCutoffUnix;

    if (!isExactCurrentPrice && !isLegacyValidPayment) {
      return res.status(400).json({
        restored: false,
        error: `Payment amount (₹${(paidPaise / 100).toFixed(2)}) does not match the required package fee of ₹${cat.priceInr}.`
      });
    }

    const purchasedAt = createdAtUnix
      ? new Date(createdAtUnix * 1000).toISOString()
      : new Date().toISOString();

    const restoredPurchase = toClientPurchaseRecord({
      package_id: cat.slug,
      package_name: cat.name,
      package_type: cat.productType,
      razorpay_payment_id: payment.id,
      razorpay_order_id: payment.order_id || (order && order.id) || '',
      amount: paidPaise,
      currency: 'INR',
      payment_status: 'captured',
      purchased_at: purchasedAt,
      access_status: 'unlocked',
      access_type: 'lifetime',
      expires_at: null,
      legacy_price: isLegacyValidPayment,
      schema_version: SCHEMA_VERSION
    });

    // Merge into existing signed HttpOnly cookie without overwriting other purchases
    const existing = readPurchasesFromRequest(req);
    const mergedPurchases = mergePurchaseLists(existing.valid ? existing.purchases : [], [restoredPurchase]);
    const accessToken = setPurchasesCookie(req, res, mergedPurchases);

    return res.status(200).json({
      restored: true,
      accessToken,
      purchase: restoredPurchase,
      purchases: mergedPurchases,
      message: `${cat.name} has been verified and restored with permanent lifetime access.`
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Purchase recovery failed.' });
  }
};
