/**
 * Physics Academy — Direct Guest Razorpay Order Creation (/api/create-order)
 * Required environment variables: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
 */
'use strict';

const crypto = require('crypto');

const PACKAGE_PRICES_INR = {
  'csir-net-physics-dec-2026': 69,
  'csir-net-ga-dec-2026': 69,
  'gate-physics-2027': 1,
  'gate-ga-2027': 69,
  'iit-jam-physics-2027': 1,
  'tifr-physics-2027': 69,
  'barc-physics-2027': 49,
  'cuet-pg-physics-2027': 1,
  'csir-net-physics-mock-dec-2026': 69,
  'csir-net-ga-mock-dec-2026': 69,
  'csir-net-physics-mock-2027': 69,
  'csir-net-ga-mock-2027': 69,
  'tifr-physics-mock-2027': 69,
  'jest-physics-mock-2027': 69,
  'gate-ga-mock-2027': 69,
  'gate-physics-mock-2027': 69,
  'iit-jam-physics-mock-2027': 69,
  'cuet-pg-physics-mock-2027': 1,
  'barc-physics-mock-2027': 1,
  'csir-net-2027-mock1': 49,
  'gate-physics-2027-paper1': 49,
  'jest-physics-2027-paper1': 49,
  'iit-jam-2027-paper1': 49,
  'tifr-physics-2027-paper1': 49,
  'barc-physics-2027': 49,
  'cuet-pg-2027-mock1': 49,
  'set-physics-2027': 49
};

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

  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return res.status(503).json({
      error: 'Razorpay credentials not configured on server.',
      missingEnv: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'].filter((k) => !process.env[k])
    });
  }

  try {
    const { packageSlug, productType = 'test-series' } = req.body || {};
    if (!packageSlug || typeof packageSlug !== 'string') {
      return res.status(400).json({ error: 'packageSlug is required.' });
    }

    const isMock = productType === 'mock-test';
    const priceInr = PACKAGE_PRICES_INR[packageSlug] || (isMock ? 69 : 1);
    const amountPaise = Math.round(priceInr * 100);
    const guestId = `guest_${crypto.randomUUID().slice(0, 12)}`;
    const basicAuth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');

    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: `pa_${isMock ? 'mt' : 'ts'}_${crypto.randomUUID().slice(0, 12)}`,
        notes: {
          guestId,
          packageSlug,
          productType: isMock ? 'mock-test' : 'test-series'
        }
      })
    });

    if (!rzpRes.ok) {
      const errText = await rzpRes.text();
      return res.status(502).json({ error: 'Failed to create Razorpay order.', details: errText });
    }

    const order = await rzpRes.json();
    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency || 'INR',
      keyId: RAZORPAY_KEY_ID,
      guestId
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
};
