/**
 * Physics Academy — Authoritative Razorpay Payment Verification (/api/verify-payment)
 *
 * Verifies:
 *   1. Constant-time HMAC-SHA256 Razorpay signature (order_id|payment_id).
 *   2. Live Razorpay Payment & Order API fetch (status=captured, currency=INR, exact server amount).
 *   3. Exact packageSlug & productType binding (prevents cross-package / mock-vs-series reuse).
 *
 * Issues:
 *   - Persistent HMAC-SHA256 signed HttpOnly cookie (`pa_purchases`, Max-Age 400d, auto-refreshed)
 *   - Full lifetime purchase record (`access_type: 'lifetime'`, `expires_at: null`)
 */
'use strict';

const {
  SCHEMA_VERSION,
  lookupCatalogEntry,
  normalizeProductType,
  verifyRazorpaySignature,
  fetchRazorpayPayment,
  fetchRazorpayOrder,
  extractPackageFromOrderOrPayment,
  isPaymentRefunded,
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
      error: 'Razorpay credentials not configured on server.',
      missingEnv: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'].filter((k) => !process.env[k])
    });
  }

  try {
    const body = parseJsonBody(req);
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = body;
    const rawSlug = body.packageSlug || body.packageId || body.package_id;
    const requestedType = normalizeProductType(body.productType || body.packageType || 'test-series');

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing Razorpay payment verification fields.' });
    }

    if (!verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, RAZORPAY_KEY_SECRET)) {
      return res.status(400).json({ error: 'Invalid payment signature.' });
    }

    const expectedCat = lookupCatalogEntry(rawSlug, requestedType);
    if (!expectedCat) {
      return res.status(400).json({ error: 'Unknown examination package.' });
    }

    // Fetch authoritative payment & order directly from Razorpay
    let payment;
    let order;
    try {
      [payment, order] = await Promise.all([
        fetchRazorpayPayment(razorpay_payment_id, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET),
        fetchRazorpayOrder(razorpay_order_id, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)
      ]);
    } catch (rzpErr) {
      return res.status(502).json({
        error: 'Could not confirm payment with Razorpay right now. Please do not pay again — use Restore Purchase in a minute.',
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id
      });
    }

    if (!payment || payment.order_id !== razorpay_order_id) {
      return res.status(400).json({ error: 'Payment does not belong to the specified order.' });
    }

    if (payment.status === 'authorized') {
      return res.status(202).json({
        verified: false,
        pending: true,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        error: 'Payment is authorized and awaiting capture from Razorpay. Please do not pay again — click Restore Purchase shortly.'
      });
    }

    if (isPaymentRefunded(payment)) {
      return res.status(403).json({
        verified: false,
        refunded: true,
        error: 'This payment has been refunded and cannot unlock the package.'
      });
    }

    if (payment.status !== 'captured') {
      return res.status(400).json({
        verified: false,
        paymentStatus: payment.status,
        error: `Payment is not captured (current status: ${payment.status}).`
      });
    }

    if (String(payment.currency || '').toUpperCase() !== 'INR') {
      return res.status(400).json({ error: 'Invalid payment currency. Expected INR.' });
    }

    // Verify package & productType binding from server-created order notes
    const orderPkg = extractPackageFromOrderOrPayment(payment, order);
    if (!orderPkg) {
      return res.status(400).json({ error: 'Order is missing package metadata and cannot be automatically verified.' });
    }
    if (orderPkg.slug !== expectedCat.slug || orderPkg.productType !== expectedCat.productType) {
      return res.status(403).json({
        error: 'This payment belongs to a different package and cannot unlock the requested package.'
      });
    }

    // Strictly reject underpaid transactions for new purchases (e.g. ₹1 payment for ₹69 package)
    const paidPaise = Number(payment.amount || 0);
    if (paidPaise !== expectedCat.amountPaise) {
      return res.status(400).json({
        error: `Payment amount mismatch: expected ₹${expectedCat.priceInr}, received ₹${(paidPaise / 100).toFixed(2)}.`
      });
    }

    const purchasedAt = payment.created_at
      ? new Date(Number(payment.created_at) * 1000).toISOString()
      : new Date().toISOString();

    const newPurchase = toClientPurchaseRecord({
      package_id: expectedCat.slug,
      package_name: expectedCat.name,
      package_type: expectedCat.productType,
      razorpay_payment_id: razorpay_payment_id,
      razorpay_order_id: razorpay_order_id,
      amount: paidPaise,
      currency: 'INR',
      payment_status: 'captured',
      purchased_at: purchasedAt,
      access_status: 'unlocked',
      access_type: 'lifetime',
      expires_at: null,
      schema_version: SCHEMA_VERSION
    });

    // Merge into existing signed HttpOnly cookie so previously purchased packages are NEVER lost
    const existing = readPurchasesFromRequest(req);
    const mergedPurchases = mergePurchaseLists(existing.valid ? existing.purchases : [], [newPurchase]);
    const accessToken = setPurchasesCookie(req, res, mergedPurchases);

    return res.status(200).json({
      verified: true,
      accessCode: newPurchase.access_code,
      accessToken,
      packageSlug: newPurchase.package_id,
      packageId: newPurchase.package_id,
      packageName: newPurchase.package_name,
      productType: newPurchase.productType,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      amount: paidPaise,
      currency: 'INR',
      access_type: 'lifetime',
      expires_at: null,
      purchase: newPurchase,
      purchases: mergedPurchases
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Payment verification failed.' });
  }
};
