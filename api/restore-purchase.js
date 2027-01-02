/**
 * Physics Academy — Universal Secure Purchase Recovery Endpoint (/api/restore-purchase)
 *
 * Single centralized recovery backend for ALL existing and future paid products:
 *   - Mock Tests (`mock-test`)
 *   - Test Series (`test-series`)
 *   - Online Examinations (`online-exam`)
 *   - Physics Quizzes (`quiz-2027`, internally resolves Registration ID & restores session/results/certs)
 *
 * Ownership & abuse protection:
 *   - Requires BOTH:
 *       1. Razorpay Payment ID (`pay_...`) OR Razorpay Order ID (`order_...`), AND
 *       2. Registered Email Address OR 10-digit Mobile Number matching Razorpay payment/order records.
 *   - Rejects refunded, uncaptured, non-INR, and mismatched payments.
 *   - Never requires Registration ID as a customer-facing recovery field.
 *   - Per-instance sliding-window rate limiting (HTTP 429).
 *   - Never unlocks unrelated products; returns exact product bound to the verified payment.
 *   - Issues HMAC-SHA256 signed HttpOnly cookie(s) without overwriting other purchases.
 */
'use strict';

const {
  SCHEMA_VERSION,
  canonicalSlugFor,
  normalizeProductType,
  verifyCustomerOwnership,
  isPaymentRefunded,
  checkRateLimit,
  fetchRazorpayPayment,
  fetchRazorpayOrder,
  fetchRazorpayOrderPayments,
  extractPackageFromOrderOrPayment,
  readPurchasesFromRequest,
  mergePurchaseLists,
  signCookieToken,
  buildSetCookieHeader,
  getSigningSecret,
  toClientPurchaseRecord,
  setCorsHeaders,
  parseJsonBody
} = require('./_lib/purchase-auth');
const {
  signSessionToken,
  buildQuizSessionCookieHeader,
  hydrateQuizSession
} = require('./_lib/quiz-2027-auth');

function appendSetCookieHeaders(res, cookieHeaders) {
  const valid = (cookieHeaders || []).filter(Boolean);
  if (valid.length === 1) res.setHeader('Set-Cookie', valid[0]);
  else if (valid.length > 1) res.setHeader('Set-Cookie', valid);
}

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rate = checkRateLimit(req, 'restore-purchase', 15, 5 * 60 * 1000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({
      error: `Too many recovery attempts. Please wait ${Math.ceil(rate.retryAfterSec / 60)} minute(s) and try again.`
    });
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
    const expectedTypeRaw = String(body.expectedProductType || body.productType || '').trim();
    const expectedSlugRaw = String(body.expectedPackageSlug || body.packageSlug || '').trim();

    if (!rawRef) {
      return res.status(400).json({
        error: 'Please enter your Razorpay Payment ID (starts with pay_) or Order ID (starts with order_).'
      });
    }
    if (!verificationContact) {
      return res.status(400).json({
        error: 'Please enter the exact email address or 10-digit mobile number used during payment.'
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
        payment =
          items.find((p) => p.status === 'captured') ||
          items.find((p) => p.status === 'authorized') ||
          items.find((p) => p.status === 'refunded') ||
          items[0] ||
          null;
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

    // Ownership verification MUST pass before disclosing payment status, refund status, or product details
    if (!verifyCustomerOwnership(payment, verificationContact, order)) {
      return res.status(403).json({
        error: 'Could not verify purchase ownership. Please enter the exact email address or 10-digit mobile number used during Razorpay Checkout.'
      });
    }

    if (isPaymentRefunded(payment)) {
      return res.status(403).json({
        restored: false,
        refunded: true,
        error: 'This payment has been refunded and cannot be used to restore access.'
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
    const acceptedList = Array.isArray(cat.acceptedAmountsPaise) ? cat.acceptedAmountsPaise : [];
    const isExactCurrentPrice = paidPaise === cat.amountPaise;
    const isAcceptedOriginalPrice = acceptedList.includes(paidPaise);
    const isLegacyValidPayment =
      !isExactCurrentPrice &&
      !isAcceptedOriginalPrice &&
      paidPaise >= 100 &&
      cat.legacyCutoffUnix > 0 &&
      createdAtUnix > 0 &&
      createdAtUnix < cat.legacyCutoffUnix;

    if (!isExactCurrentPrice && !isAcceptedOriginalPrice && !isLegacyValidPayment) {
      return res.status(400).json({
        restored: false,
        error: `Payment amount (₹${(paidPaise / 100).toFixed(2)}) does not match the verified original fee for ${cat.name}.`
      });
    }

    const purchasedAt = createdAtUnix
      ? new Date(createdAtUnix * 1000).toISOString()
      : new Date().toISOString();

    let matchesExpected = true;
    if (expectedTypeRaw && expectedSlugRaw) {
      const expType = normalizeProductType(expectedTypeRaw);
      const expSlug = canonicalSlugFor(expectedSlugRaw, expType);
      matchesExpected = (cat.productType === expType && cat.slug === expSlug);
    }

    // Build signed HttpOnly cookies (always as an array when multiple cookies are set)
    const setCookies = [];
    let quizSessionPayload = null;

    if (cat.productType === 'quiz-2027') {
      const notes = matched.notes || {};
      const orderRegId = String(matched.registrationId || notes.registration_id || notes.registrationId || '').trim().toUpperCase();
      if (!orderRegId) {
        return res.status(422).json({
          restored: false,
          manualReviewRequired: true,
          paymentId: payment.id,
          orderId: payment.order_id || '',
          error: 'This Quiz 2027 payment is missing its internal registration record. Please contact Physics Academy support with your Payment ID for manual restoration.'
        });
      }
      const quizSessionObj = {
        regId: orderRegId,
        payId: payment.id,
        ordId: payment.order_id || (order && order.id) || '',
        name: String(notes.full_name || 'Candidate').trim().slice(0, 120),
        email: String(notes.email || payment.email || '').trim().toLowerCase().slice(0, 160),
        qual: String(notes.qualification || 'Physics Aspirant').trim().slice(0, 80),
        inst: String(notes.institution || 'Not Applicable').trim().slice(0, 160),
        paidAt: purchasedAt,
        status: 'payment_successful'
      };
      const quizTok = signSessionToken(quizSessionObj);
      if (quizTok && quizTok.length <= 3800) {
        setCookies.push(buildQuizSessionCookieHeader(req, quizTok));
      }
      quizSessionPayload = await hydrateQuizSession(quizSessionObj);
    }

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
      legacy_price: isLegacyValidPayment || (isAcceptedOriginalPrice && !isExactCurrentPrice),
      schema_version: SCHEMA_VERSION
    });

    // Merge into existing signed HttpOnly `pa_purchases` cookie without overwriting other purchases
    const existing = readPurchasesFromRequest(req);
    const mergedPurchases = mergePurchaseLists(existing.valid ? existing.purchases : [], [restoredPurchase]);
    const secret = getSigningSecret();
    let accessToken = '';
    if (secret && mergedPurchases.length > 0) {
      accessToken = signCookieToken(mergedPurchases, secret);
      if (accessToken && accessToken.length <= 3800) {
        setCookies.push(buildSetCookieHeader(req, accessToken));
      }
    }
    appendSetCookieHeaders(res, setCookies);

    return res.status(200).json({
      restored: true,
      matchesExpected,
      accessToken,
      purchase: restoredPurchase,
      purchases: mergedPurchases,
      ...(quizSessionPayload ? { quizSession: quizSessionPayload } : {}),
      message: `${cat.name} has been verified and restored with permanent lifetime access.`
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Purchase recovery failed.' });
  }
};
