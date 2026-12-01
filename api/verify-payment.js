/**
 * Physics Academy — Server-Side Razorpay Signature Verification & Enrollment Handler
 * Target runtime: Node.js serverless function (/api/verify-payment)
 * Never unlock paid tests on client-side payment callbacks alone; this handler
 * verifies HMAC-SHA256 using RAZORPAY_KEY_SECRET before creating test_series_enrollments.
 */
'use strict';

const crypto = require('crypto');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { RAZORPAY_KEY_SECRET, SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;
  if (!RAZORPAY_KEY_SECRET || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    return res.status(503).json({
      error: 'Payment verification backend not configured.',
      missingEnv: ['RAZORPAY_KEY_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_KEY'].filter((k) => !process.env[k])
    });
  }

  try {
    const authHeader = req.headers.authorization || '';
    const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!jwt) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${jwt}`, apikey: SUPABASE_SERVICE_KEY }
    });
    if (!userRes.ok) {
      return res.status(401).json({ error: 'Invalid session.' });
    }
    const user = await userRes.json();

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, payment_method, productType = 'test-series' } = req.body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing Razorpay verification fields.' });
    }
    const isMock = productType === 'mock-test';
    const orderTable = isMock ? 'mock_test_payment_orders' : 'payment_orders';
    const enrollTable = isMock ? 'mock_test_enrollments' : 'test_series_enrollments';

    // 1. Verify HMAC-SHA256 signature on server
    const expectedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid payment signature. Enrollment rejected.' });
    }

    // 2. Match pending order belonging to this user
    const orderRes = await fetch(
      `${SUPABASE_URL}/rest/v1/${orderTable}?razorpay_order_id=eq.${encodeURIComponent(razorpay_order_id)}&user_id=eq.${user.id}&select=*`,
      { headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}` } }
    );
    const orderRows = await orderRes.json();
    const order = orderRows && orderRows[0];
    if (!order) {
      return res.status(404).json({ error: 'Order record not found for current user.' });
    }

    // 3. Mark order verified
    await fetch(`${SUPABASE_URL}/rest/v1/${orderTable}?id=eq.${order.id}`, {
      method: 'PATCH',
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        razorpay_payment_id,
        razorpay_signature,
        payment_method: payment_method || null,
        status: 'verified',
        verified_at: new Date().toISOString()
      })
    });

    // 4. Create idempotent enrollment record (UNIQUE user_id, package_id)
    const enrollWriteRes = await fetch(`${SUPABASE_URL}/rest/v1/${enrollTable}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates,return=representation'
      },
      body: JSON.stringify({
        user_id: user.id,
        package_id: order.package_id,
        payment_order_id: order.id,
        amount_paid_inr: Number(order.amount_paise) / 100,
        status: 'active',
        enrolled_at: new Date().toISOString()
      })
    });

    const enrolled = await enrollWriteRes.json();
    return res.status(200).json({ verified: true, enrollment: enrolled[0] || enrolled });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Verification failure' });
  }
};
