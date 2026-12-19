/**
 * Physics Academy — Persistent Purchase Entitlement Reader (/api/purchases)
 *
 * Reads the HMAC-SHA256 signed `pa_purchases` HttpOnly cookie, verifies it,
 * silently refreshes its 400-day Max-Age so active students never lose access,
 * and returns all lifetime verified purchases without requiring login or a database.
 */
'use strict';

const {
  canonicalSlugFor,
  normalizeProductType,
  readPurchasesFromRequest,
  setPurchasesCookie,
  setCorsHeaders
} = require('./_lib/purchase-auth');

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'GET, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const state = readPurchasesFromRequest(req);
  const purchases = state.valid ? state.purchases : [];

  // Silently extend cookie lifetime on every visit for active students
  if (state.valid && purchases.length > 0) {
    setPurchasesCookie(req, res, purchases);
  }

  const querySlug = req.query && (req.query.packageSlug || req.query.packageId);
  const queryType = req.query && (req.query.productType || req.query.packageType);
  let hasAccess;
  if (querySlug) {
    const normType = normalizeProductType(queryType || 'test-series');
    const canonSlug = canonicalSlugFor(querySlug, normType);
    hasAccess = purchases.some((p) => p.package_type === normType && p.package_id === canonSlug);
  }

  return res.status(200).json({
    ok: true,
    cookieValid: Boolean(state.valid),
    purchases,
    ...(querySlug ? { hasAccess: Boolean(hasAccess) } : {})
  });
};
