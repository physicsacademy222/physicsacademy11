/**
 * Physics Academy — Serverless Payment Order Creation Reference Handler
 * Target runtime: Node.js serverless function (/api/create-order)
 * Required environment variables:
 *   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, SUPABASE_URL, SUPABASE_SERVICE_KEY
 */
'use strict';

const crypto = require('crypto');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    return res.status(503).json({
      error: 'Payment gateway or database backend not configured on server.',
      missingEnv: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_KEY']
        .filter((k) => !process.env[k])
    });
  }

  try {
    const authHeader = req.headers.authorization || '';
    const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!jwt) {
      return res.status(401).json({ error: 'Authentication token required.' });
    }

    // 1. Validate Supabase user from JWT
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${jwt}`, apikey: SUPABASE_SERVICE_KEY }
    });
    if (!userRes.ok) {
      return res.status(401).json({ error: 'Invalid or expired user session.' });
    }
    const user = await userRes.json();

    const { packageSlug, productType = 'test-series' } = req.body || {};
    if (!packageSlug) {
      return res.status(400).json({ error: 'packageSlug is required.' });
    }
    const isMock = productType === 'mock-test';
    const tables = isMock
      ? { pkg: 'mock_test_packages', enroll: 'mock_test_enrollments', order: 'mock_test_payment_orders' }
      : { pkg: 'test_series_packages', enroll: 'test_series_enrollments', order: 'payment_orders' };

    // 2. Fetch authoritative package price from DB (never trust client price)
    const pkgRes = await fetch(
      `${SUPABASE_URL}/rest/v1/${tables.pkg}?slug=eq.${encodeURIComponent(packageSlug)}&is_active=eq.true&select=id,slug,title,price_inr,total_tests`,
      { headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}` } }
    );
    const pkgRows = await pkgRes.json();
    const pkg = pkgRows && pkgRows[0];
    if (!pkg) {
      return res.status(404).json({ error: 'Package not found.' });
    }

    // 3. Prevent duplicate purchase
    const enrollRes = await fetch(
      `${SUPABASE_URL}/rest/v1/${tables.enroll}?user_id=eq.${user.id}&package_id=eq.${pkg.id}&status=eq.active&select=id`,
      { headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}` } }
    );
    const existing = await enrollRes.json();
    if (Array.isArray(existing) && existing.length > 0) {
      return res.status(409).json({ error: 'You are already enrolled in this package.' });
    }

    // 4. Create Razorpay order for exact amount in paise (₹99 -> 9900 paise)
    const amountPaise = Math.round(Number(pkg.price_inr) * 100);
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
        receipt: `pa_${isMock ? 'mt' : 'ts'}_${pkg.slug}_${crypto.randomUUID().slice(0, 8)}`,
        notes: { userId: user.id, packageId: pkg.id, packageSlug: pkg.slug, productType: isMock ? 'mock-test' : 'test-series' }
      })
    });
    if (!rzpRes.ok) {
      const errText = await rzpRes.text();
      return res.status(502).json({ error: 'Failed to create Razorpay order.', details: errText });
    }
    const order = await rzpRes.json();

    // 5. Persist order record before returning to client
    await fetch(`${SUPABASE_URL}/rest/v1/${tables.order}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        user_id: user.id,
        package_id: pkg.id,
        amount_paise: amountPaise,
        currency: 'INR',
        razorpay_order_id: order.id,
        status: 'created'
      })
    });

    return res.status(200).json({
      orderId: order.id,
      amount: amountPaise,
      currency: 'INR',
      keyId: RAZORPAY_KEY_ID,
      packageTitle: pkg.title,
      totalTests: pkg.total_tests
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
};
