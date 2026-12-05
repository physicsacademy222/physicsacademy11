/**
 * Physics Academy — Direct Guest Razorpay Payment Verification (/api/verify-payment)
 * Required environment variables: RAZORPAY_KEY_SECRET
 */
'use strict';

const crypto = require('crypto');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_SECRET) {
    return res.status(503).json({ error: 'Razorpay secret not configured on server.' });
  }

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      packageSlug,
      productType = 'test-series'
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing Razorpay payment verification fields.' });
    }

    const expectedSig = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSig !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid payment signature.' });
    }

    const accessCode = `PA-${crypto.createHash('sha256').update(`${razorpay_payment_id}:${packageSlug || ''}`).digest('hex').slice(0, 10).toUpperCase()}`;

    return res.status(200).json({
      verified: true,
      accessCode,
      packageSlug,
      productType,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Payment verification failed.' });
  }
};
