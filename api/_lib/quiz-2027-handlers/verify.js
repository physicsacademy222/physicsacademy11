/**
 * Physics Academy — New Year Physics Quiz 2027
 * POST /api/quiz-2027-verify
 * Verifies Razorpay HMAC-SHA256 signature + live captured payment (4900 paise, INR),
 * updates Supabase registration/payment rows, and issues an HttpOnly signed
 * session cookie (never exposing raw access tokens to client JS or localStorage).
 */
'use strict';

const {
  QUIZ_2027_META,
  verifyRazorpaySignature,
  fetchRazorpayPayment,
  fetchRazorpayOrder,
  supabaseRest,
  setSessionCookie,
  hashToken,
  setCorsHeaders,
  parseJsonBody
} = require('../quiz-2027-auth.js');
const { isPaymentRefunded } = require('../purchase-auth.js');

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return res.status(503).json({ error: 'Razorpay credentials not configured on server.' });
  }

  try {
    const body = parseJsonBody(req);
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = body;
    const reqRegId = String(body.registrationId || '').trim();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing Razorpay payment verification parameters.' });
    }
    if (!verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, RAZORPAY_KEY_SECRET)) {
      return res.status(400).json({ error: 'Invalid payment signature. Registration was not confirmed.' });
    }

    let payment;
    let order;
    try {
      [payment, order] = await Promise.all([
        fetchRazorpayPayment(razorpay_payment_id, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET),
        fetchRazorpayOrder(razorpay_order_id, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)
      ]);
    } catch (rzpErr) {
      return res.status(502).json({
        error: 'Could not confirm payment status with Razorpay right now. Please do not pay again — retry verification shortly.'
      });
    }

    if (!payment || payment.order_id !== razorpay_order_id) {
      return res.status(400).json({ error: 'Payment does not match the specified order.' });
    }

    const notes = (order && order.notes && typeof order.notes === 'object') ? order.notes : {};
    const productType = notes.productType || notes.product_type || '';
    const orderRegId = String(notes.registration_id || notes.registrationId || '').trim();
    if (productType !== 'quiz-2027' || !orderRegId) {
      return res.status(403).json({ error: 'This payment does not belong to New Year Physics Quiz 2027.' });
    }
    if (reqRegId && reqRegId !== orderRegId) {
      return res.status(403).json({ error: 'Registration ID mismatch.' });
    }

    if (payment.status === 'authorized') {
      return res.status(202).json({
        verified: false,
        pending: true,
        registrationId: orderRegId,
        paymentId: razorpay_payment_id,
        error: 'Payment is authorized and awaiting capture from Razorpay. Please do not pay again.'
      });
    }
    if (isPaymentRefunded(payment)) {
      return res.status(403).json({
        verified: false,
        refunded: true,
        error: 'This payment has been refunded and cannot confirm registration.'
      });
    }
    if (payment.status !== 'captured') {
      await supabaseRest(`/quiz_2027_registrations?registration_id=eq.${encodeURIComponent(orderRegId)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: { payment_status: 'failed', updated_at: new Date().toISOString() }
      });
      return res.status(400).json({
        verified: false,
        error: `Payment was not captured (status: ${payment.status}).`
      });
    }
    if (String(payment.currency || '').toUpperCase() !== 'INR' || Number(payment.amount) !== QUIZ_2027_META.feePaise) {
      return res.status(400).json({
        verified: false,
        error: `Payment amount mismatch. Expected ₹${QUIZ_2027_META.feeInr}.`
      });
    }

    const fullName = String(notes.full_name || body.fullName || 'Candidate').trim().slice(0, 120);
    const email = String(notes.email || body.email || payment.email || '').trim().toLowerCase().slice(0, 160);
    const qualification = String(notes.qualification || body.qualification || 'Physics Aspirant').trim().slice(0, 80);
    const institution = String(notes.institution || body.institution || 'Not Applicable').trim().slice(0, 160);
    const paidAt = payment.created_at
      ? new Date(Number(payment.created_at) * 1000).toISOString()
      : new Date().toISOString();

    const sessionObj = {
      regId: orderRegId,
      payId: razorpay_payment_id,
      ordId: razorpay_order_id,
      name: fullName,
      email,
      qual: qualification,
      inst: institution,
      paidAt,
      status: 'payment_successful'
    };

    const accessToken = setSessionCookie(req, res, sessionObj);
    const tokenHash = hashToken(accessToken);

    // Update Supabase (authoritative record when SUPABASE_SERVICE_KEY is set)
    const regUp = await supabaseRest(`/quiz_2027_registrations?registration_id=eq.${encodeURIComponent(orderRegId)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: {
        payment_status: 'payment_successful',
        access_token_hash: tokenHash,
        updated_at: new Date().toISOString()
      }
    });
    if (!regUp.skipped && !regUp.unreachable) {
      await supabaseRest(`/quiz_2027_payments?razorpay_order_id=eq.${encodeURIComponent(razorpay_order_id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: {
          razorpay_payment_id,
          razorpay_signature,
          status: 'payment_successful',
          raw_status: 'captured',
          paid_at: paidAt
        }
      });
    }

    return res.status(200).json({
      verified: true,
      supabaseSynced: Boolean(regUp.ok),
      registration: {
        registrationId: orderRegId,
        fullName,
        email,
        qualification,
        institution,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        paymentStatus: 'payment_successful',
        paidAt,
        amountInr: QUIZ_2027_META.feeInr
      }
    });
  } catch (err) {
    console.error('quiz-2027-verify error:', err);
    const rawMsg = String((err && err.message) || '');
    const friendly = /fetch failed|ECONN|ENOTFOUND|ETIMEDOUT|abort/i.test(rawMsg)
      ? 'Could not confirm payment with the server right now. Please do not pay again — wait a moment and retry verification.'
      : (rawMsg || 'Payment verification failed. Please do not pay again if amount was deducted.');
    return res.status(500).json({ error: friendly });
  }
};
