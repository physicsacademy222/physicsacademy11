/**
 * Physics Academy — Direct Guest Razorpay Order Creation (/api/create-order)
 * Server-controlled pricing from api/_lib/purchase-auth.js official catalogue.
 * All 6 Mock Test packages & 5 paid Test Series packages are strictly INR 69 (6900 paise).
 * Required environment variables: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
 */
'use strict';

const crypto = require('crypto');
const {
  SCHEMA_VERSION,
  lookupCatalogEntry,
  normalizeProductType,
  setCorsHeaders,
  parseJsonBody,
  makeRazorpayAuthHeader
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
    const rawSlug = body.packageSlug || body.packageId || body.package_id;
    const productType = normalizeProductType(body.productType || body.packageType || 'test-series');

    if (!rawSlug || typeof rawSlug !== 'string') {
      return res.status(400).json({ error: 'packageSlug is required.' });
    }

    const cat = lookupCatalogEntry(rawSlug, productType);
    if (!cat) {
      return res.status(400).json({ error: 'Unknown examination package.' });
    }

    if (cat.isFree || cat.amountPaise <= 0) {
      return res.status(400).json({ error: 'This package is FREE — no payment is required.' });
    }

    const guestId = body.customerId && typeof body.customerId === 'string'
      ? String(body.customerId).slice(0, 64)
      : `guest_${crypto.randomUUID().slice(0, 12)}`;
    const prefix = cat.productType === 'mock-test' ? 'mt' : (cat.productType === 'online-exam' ? 'oe' : 'ts');
    const receipt = `pa_${prefix}_${crypto.randomUUID().slice(0, 12)}`;

    const notes = {
      guestId,
      packageSlug: cat.slug,
      package_id: cat.slug,
      packageName: String(cat.name || cat.slug).slice(0, 120),
      package_name: String(cat.name || cat.slug).slice(0, 120),
      productType: cat.productType,
      package_type: cat.productType,
      total_tests: cat.totalTests ? String(cat.totalTests) : '',
      access_type: 'lifetime',
      schemaVersion: String(SCHEMA_VERSION)
    };
    if (body.customerEmail && typeof body.customerEmail === 'string') {
      notes.customerEmail = body.customerEmail.trim().toLowerCase().slice(0, 120);
    }
    if (body.customerPhone && typeof body.customerPhone === 'string') {
      notes.customerPhone = body.customerPhone.replace(/[^\d+]/g, '').slice(0, 20);
    }

    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: makeRazorpayAuthHeader(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: cat.amountPaise,
        currency: 'INR',
        receipt,
        notes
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
      guestId,
      packageSlug: cat.slug,
      packageId: cat.slug,
      packageName: cat.name,
      productType: cat.productType
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
};
