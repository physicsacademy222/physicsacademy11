/**
 * Physics Academy — New Year Physics Quiz 2027
 * GET  /api/quiz-2027?route=session -> IST registration window + verified HttpOnly cookie session
 * POST /api/quiz-2027?route=session -> Universal recovery delegate (NO Registration ID required!)
 *   Supports:
 *     1) { referenceId (pay_... or order_...), verificationContact (email or 10-digit phone) }
 *        verified LIVE against Razorpay Payments + Orders API (accepts ₹49 and legacy ₹5 payments)
 *     2) Backward-compatible legacy { registrationId, paymentId } if called by older clients
 *
 * SECURITY: Never returns raw access tokens or answer keys in JSON. Checks refunds & rate limits.
 */
'use strict';

const {
  QUIZ_2027_META,
  getRegistrationWindowStatus,
  readTokenFromRequest,
  setSessionCookie,
  hydrateQuizSession,
  fetchRazorpayPayment,
  fetchRazorpayOrder,
  setCorsHeaders,
  parseJsonBody
} = require('../quiz-2027-auth.js');
const {
  fetchRazorpayOrderPayments,
  verifyCustomerOwnership,
  isPaymentRefunded,
  checkRateLimit
} = require('../purchase-auth.js');

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const win = getRegistrationWindowStatus();

  if (req.method === 'POST') {
    const rate = checkRateLimit(req, 'quiz-2027-session', 15, 5 * 60 * 1000);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      return res.status(429).json({
        error: `Too many recovery attempts. Please wait ${Math.ceil(rate.retryAfterSec / 60)} minute(s) and try again.`
      });
    }

    try {
      const body = parseJsonBody(req);
      const rawRef = String(body.referenceId || body.paymentId || body.orderId || '').trim();
      const verificationContact = String(body.verificationContact || body.email || body.phone || '').trim();
      const legacyRegId = String(body.registrationId || '').trim().toUpperCase();

      // Explicitly reject legacy raw-token paste attempts
      if (body.accessToken) {
        return res.status(410).json({
          error: 'Registration Access Tokens have been retired for security. Please use Restore Your Purchase with your Razorpay Payment ID or Order ID and registered email or mobile number.'
        });
      }

      if (!rawRef) {
        return res.status(400).json({
          error: 'Please enter your Razorpay Payment ID (starts with pay_) or Order ID (starts with order_).'
        });
      }
      const isPaymentRef = /^pay_[A-Za-z0-9]+$/.test(rawRef);
      const isOrderRef = /^order_[A-Za-z0-9]+$/.test(rawRef);
      if (!isPaymentRef && !isOrderRef) {
        return res.status(400).json({
          error: 'Invalid reference format. Payment ID starts with "pay_" and Order ID starts with "order_".'
        });
      }

      const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
      if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
        return res.status(503).json({ error: 'Payment gateway is temporarily unavailable for recovery.' });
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
      } catch (e) {
        if (e && (e.status === 404 || e.status === 400)) {
          return res.status(404).json({ error: 'No matching Razorpay payment or order found.' });
        }
        return res.status(502).json({ error: 'Could not verify payment with Razorpay right now. Please try again shortly.' });
      }

      if (!payment || !payment.order_id || !order) {
        return res.status(404).json({ error: 'No matching payment record was found for that reference.' });
      }

      const notes = (order.notes && typeof order.notes === 'object') ? order.notes : {};
      const orderRegId = String(notes.registration_id || notes.registrationId || '').trim().toUpperCase();

      // Ownership: prefer contact (email/phone) — NO Registration ID required!
      // Keep backward compat if legacy caller supplied { registrationId, paymentId } without contact.
      const hasContactMatch = verificationContact
        ? verifyCustomerOwnership(payment, verificationContact, order)
        : false;
      const hasLegacyRegMatch = (!verificationContact && legacyRegId && /^PA-NYQ27-[A-F0-9]{8}$/.test(legacyRegId) && orderRegId === legacyRegId);

      if (!verificationContact && !legacyRegId) {
        return res.status(400).json({
          error: 'Please enter the exact email address or 10-digit mobile number used during Razorpay Checkout.'
        });
      }
      if (!hasContactMatch && !hasLegacyRegMatch) {
        return res.status(403).json({
          error: 'Could not verify purchase ownership. Please enter the exact email address or 10-digit mobile number used during Razorpay Checkout.'
        });
      }

      if (isPaymentRefunded(payment)) {
        return res.status(403).json({
          refunded: true,
          error: 'This payment has been refunded and cannot be used to restore access.'
        });
      }
      if (payment.status === 'authorized') {
        return res.status(202).json({
          pending: true,
          error: 'Your payment is authorized and awaiting capture from Razorpay. Please try again shortly.'
        });
      }
      if (payment.status !== 'captured' || String(payment.currency || '').toUpperCase() !== 'INR') {
        return res.status(400).json({ error: `Payment is not captured in INR (status: ${payment.status}).` });
      }

      const productType = notes.productType || notes.product_type || '';
      const validAmount = Number(payment.amount) === QUIZ_2027_META.feePaise
        || Number(payment.amount) === QUIZ_2027_META.legacyFeePaise;
      if (productType !== 'quiz-2027' || !orderRegId || !validAmount) {
        return res.status(403).json({
          error: 'This payment does not belong to New Year Physics Quiz 2027.'
        });
      }

      const paidAt = payment.created_at
        ? new Date(Number(payment.created_at) * 1000).toISOString()
        : new Date().toISOString();

      const recoveredSession = {
        regId: orderRegId,
        payId: payment.id,
        ordId: payment.order_id,
        name: String(notes.full_name || 'Candidate').trim().slice(0, 120),
        email: String(notes.email || payment.email || '').trim().toLowerCase().slice(0, 160),
        qual: String(notes.qualification || 'Physics Aspirant').trim().slice(0, 80),
        inst: String(notes.institution || 'Not Applicable').trim().slice(0, 160),
        paidAt,
        status: 'payment_successful'
      };

      setSessionCookie(req, res, recoveredSession);
      const hydrated = await hydrateQuizSession(recoveredSession);
      return res.status(200).json(Object.assign({
        ok: true,
        authenticated: true,
        registrationWindow: win
      }, hydrated));
    } catch (err) {
      console.error('quiz-2027-session recovery error:', err);
      return res.status(500).json({ error: 'Could not verify your registration right now. Please try again.' });
    }
  }

  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const found = readTokenFromRequest(req);
  if (!found || !found.session || found.session.status !== 'payment_successful') {
    return res.status(200).json({
      ok: true,
      authenticated: false,
      registrationWindow: win
    });
  }

  const hydrated = await hydrateQuizSession(found.session);
  return res.status(200).json(Object.assign({
    ok: true,
    authenticated: true,
    registrationWindow: win
  }, hydrated));
};
