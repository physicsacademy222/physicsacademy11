/**
 * Physics Academy — Shared Server-Side Package Catalogue, Razorpay API & Signed Cookie Helpers
 * Zero external database required: uses HMAC-SHA256 signed HttpOnly cookies + Razorpay persistent API.
 *
 * Environment variables used:
 *   - RAZORPAY_KEY_ID (required for Razorpay API calls & order creation)
 *   - RAZORPAY_KEY_SECRET (required for signature verification & Razorpay API calls)
 *   - PURCHASE_ACCESS_SIGNING_SECRET (optional dedicated secret; falls back to RAZORPAY_KEY_SECRET)
 *   - RAZORPAY_WEBHOOK_SECRET (required for /api/razorpay-webhook verification)
 */
'use strict';

const crypto = require('crypto');

const COOKIE_NAME = 'pa_purchases';
const COOKIE_MAX_AGE_SEC = 400 * 24 * 60 * 60; // 400 days (browser maximum; silently refreshed on visits)
const SCHEMA_VERSION = 1;

// Exact Unix timestamps of commits that enforced ₹69 (6900 paise) pricing
const LEGACY_PRICE_CUTOFF_MOCK_TEST = 1796984814; // 2026-12-11T15:56:54+05:30 (commit 226896d)
const LEGACY_PRICE_CUTOFF_TEST_SERIES = 1796985545; // 2026-12-11T16:09:05+05:30 (commit c45da1a)

/**
 * Authoritative package catalogue using existing permanent codebase slugs.
 * Never trust frontend-supplied prices.
 */
const PACKAGE_CATALOG = {
  // ── 6 Paid Mock Test Packages (productType: 'mock-test', ₹69 = 6900 paise) ──
  'mock-test::csir-net-physics-mock-dec-2026': {
    slug: 'csir-net-physics-mock-dec-2026',
    name: 'CSIR-NET Physical Science 2027 Mock Tests',
    productType: 'mock-test',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 10,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_MOCK_TEST
  },
  'mock-test::csir-net-ga-mock-dec-2026': {
    slug: 'csir-net-ga-mock-dec-2026',
    name: 'CSIR NET General Aptitude December 2026 Mock Tests',
    productType: 'mock-test',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 25,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_MOCK_TEST
  },
  'mock-test::tifr-physics-mock-2027': {
    slug: 'tifr-physics-mock-2027',
    name: 'TIFR Physics 2027 Mock Tests',
    productType: 'mock-test',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 10,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_MOCK_TEST
  },
  'mock-test::jest-physics-mock-2027': {
    slug: 'jest-physics-mock-2027',
    name: 'JEST Physics 2027 Mock Tests',
    productType: 'mock-test',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 10,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_MOCK_TEST
  },
  'mock-test::gate-ga-mock-2027': {
    slug: 'gate-ga-mock-2027',
    name: 'GATE General Aptitude 2027 Mock Tests',
    productType: 'mock-test',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 20,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_MOCK_TEST
  },
  'mock-test::iit-jam-physics-mock-2027': {
    slug: 'iit-jam-physics-mock-2027',
    name: 'IIT JAM Physics 2027 Mock Tests',
    productType: 'mock-test',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 10,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_MOCK_TEST
  },

  // ── 5 Paid Test Series Packages (productType: 'test-series', ₹69 = 6900 paise) ──
  'test-series::csir-net-physics-dec-2026': {
    slug: 'csir-net-physics-dec-2026',
    name: 'CSIR-NET Physical Science 2027 Test Series',
    productType: 'test-series',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 10,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_TEST_SERIES
  },
  'test-series::csir-net-ga-dec-2026': {
    slug: 'csir-net-ga-dec-2026',
    name: 'CSIR NET General Aptitude December 2026 Test Series',
    productType: 'test-series',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 20,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_TEST_SERIES
  },
  'test-series::tifr-physics-2027': {
    slug: 'tifr-physics-2027',
    name: 'TIFR Physics 2027 Test Series',
    productType: 'test-series',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 10,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_TEST_SERIES
  },
  'test-series::gate-ga-2027': {
    slug: 'gate-ga-2027',
    name: 'GATE General Aptitude 2027 Test Series',
    productType: 'test-series',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 20,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_TEST_SERIES
  },

  // ── 3 Free Test Series Packages (never billed through Razorpay) ──
  'test-series::csir-net-physics-free-2027': {
    slug: 'csir-net-physics-free-2027',
    name: 'Free Test Series – CSIR-NET Physical Science 2027',
    productType: 'test-series',
    priceInr: 0,
    amountPaise: 0,
    totalTests: 5,
    isFree: true
  },
  'test-series::csir-net-ga-free-2027': {
    slug: 'csir-net-ga-free-2027',
    name: 'Free Test Series – CSIR-NET General Aptitude 2027',
    productType: 'test-series',
    priceInr: 0,
    amountPaise: 0,
    totalTests: 5,
    isFree: true
  },
  'test-series::tifr-physics-free-2027': {
    slug: 'tifr-physics-free-2027',
    name: 'Free Test Series – TIFR Physics 2027',
    productType: 'test-series',
    priceInr: 0,
    amountPaise: 0,
    totalTests: 5,
    isFree: true
  },
  'test-series::iit-jam-physics-2027': {
    slug: 'iit-jam-physics-2027',
    name: 'IIT JAM Physics 2027 Test Series',
    productType: 'test-series',
    priceInr: 69,
    amountPaise: 6900,
    totalTests: 10,
    isFree: false,
    legacyCutoffUnix: LEGACY_PRICE_CUTOFF_TEST_SERIES
  },
  // ── GATE & BARC Physics 2027 Full-Length Test Series (₹5 = 500 paise, lifetime access) ──
  'test-series::gate_physics_test_series_2027': {
    slug: 'gate_physics_test_series_2027',
    name: 'GATE Physics 2027 Test Series',
    productType: 'test-series',
    priceInr: 5,
    amountPaise: 500,
    totalTests: 10,
    isFree: false,
    legacyCutoffUnix: 0
  },
  'test-series::barc_physics_test_series_2027': {
    slug: 'barc_physics_test_series_2027',
    name: 'BARC Physics 2027 Test Series',
    productType: 'test-series',
    priceInr: 5,
    amountPaise: 500,
    totalTests: 10,
    isFree: false,
    legacyCutoffUnix: 0
  },

  // ── 8 Paid Online Examinations (productType: 'online-exam', ₹49 = 4900 paise) ──
  'online-exam::csir-net-2027-mock1': {
    slug: 'csir-net-2027-mock1',
    name: 'CSIR NET Physical Science 2027 Online Exam',
    productType: 'online-exam',
    priceInr: 49,
    amountPaise: 4900,
    isFree: false,
    legacyCutoffUnix: 0
  },
  'online-exam::iit-jam-2027-paper1': {
    slug: 'iit-jam-2027-paper1',
    name: 'IIT JAM Physics 2027 Online Exam',
    productType: 'online-exam',
    priceInr: 49,
    amountPaise: 4900,
    isFree: false,
    legacyCutoffUnix: 0
  },
  'online-exam::gate-physics-2027-paper1': {
    slug: 'gate-physics-2027-paper1',
    name: 'GATE Physics 2027 Online Exam',
    productType: 'online-exam',
    priceInr: 49,
    amountPaise: 4900,
    isFree: false,
    legacyCutoffUnix: 0
  },
  'online-exam::tifr-physics-2027-paper1': {
    slug: 'tifr-physics-2027-paper1',
    name: 'TIFR Physics 2027 Online Exam',
    productType: 'online-exam',
    priceInr: 49,
    amountPaise: 4900,
    isFree: false,
    legacyCutoffUnix: 0
  },
  'online-exam::jest-physics-2027-paper1': {
    slug: 'jest-physics-2027-paper1',
    name: 'JEST Physics 2027 Online Exam',
    productType: 'online-exam',
    priceInr: 49,
    amountPaise: 4900,
    isFree: false,
    legacyCutoffUnix: 0
  },
  'online-exam::cuet-pg-2027-mock1': {
    slug: 'cuet-pg-2027-mock1',
    name: 'CUET PG Physics 2027 Online Exam',
    productType: 'online-exam',
    priceInr: 49,
    amountPaise: 4900,
    isFree: false,
    legacyCutoffUnix: 0
  },
  'online-exam::barc-physics-2027': {
    slug: 'barc-physics-2027',
    name: 'BARC Physics 2027 Online Exam',
    productType: 'online-exam',
    priceInr: 49,
    amountPaise: 4900,
    isFree: false,
    legacyCutoffUnix: 0
  },
  'online-exam::set-physics-2027': {
    slug: 'set-physics-2027',
    name: 'SET Physics 2027 Online Exam',
    productType: 'online-exam',
    priceInr: 49,
    amountPaise: 4900,
    isFree: false,
    legacyCutoffUnix: 0
  },

  // ── New Year Physics Quiz 2027 (₹49 current; preserves legacy ₹5 buyers) ──
  'quiz-2027::new-year-physics-quiz-2027': {
    slug: 'new-year-physics-quiz-2027',
    name: 'New Year Physics Quiz 2027',
    productType: 'quiz-2027',
    priceInr: 49,
    amountPaise: 4900,
    acceptedAmountsPaise: [500, 4900],
    isFree: false,
    legacyCutoffUnix: 0
  }
};

// Other existing products preserved unchanged (online exams & legacy slugs)
const LEGACY_OTHER_PRICES_INR = {
  'gate-physics-2027': 1,
  'cuet-pg-physics-2027': 1,
  'gate-physics-mock-2027': 69,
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

// Backward-compatible slug aliases for older orders / alternate IDs
const SLUG_ALIASES = {
  'mock-test::csir-net-physics-mock-2027': 'csir-net-physics-mock-dec-2026',
  'mock-test::csir-net-ga-mock-2027': 'csir-net-ga-mock-dec-2026',
  'mock-test::mock_iit_jam_2027': 'iit-jam-physics-mock-2027',
  'mock-test::mock_jest_2027': 'jest-physics-mock-2027',
  'mock-test::mock_tifr_2027': 'tifr-physics-mock-2027',
  'mock-test::mock_gate_ga_2027': 'gate-ga-mock-2027',
  'test-series::series_csir_physics_2027': 'csir-net-physics-dec-2026',
  'test-series::series_csir_ga_2026': 'csir-net-ga-dec-2026',
  'test-series::series_tifr_2027': 'tifr-physics-2027',
  'test-series::series_gate_ga_2027': 'gate-ga-2027',
  'test-series::test-series-iit-jam-physics-2027': 'iit-jam-physics-2027',
  'test-series::gate-physics-2027': 'gate_physics_test_series_2027',
  'test-series::barc-physics-2027': 'barc_physics_test_series_2027',
  'quiz-2027::new-year-physics-quiz-2027': 'new-year-physics-quiz-2027',
  'quiz-2027::quiz-2027': 'new-year-physics-quiz-2027',
  'quiz-2027::physics-quiz-2027': 'new-year-physics-quiz-2027',
  'quiz-2027::nyq27': 'new-year-physics-quiz-2027',
  'quiz-2027::nyq-2027': 'new-year-physics-quiz-2027'
};

function normalizeProductType(rawType) {
  const t = String(rawType || '').trim().toLowerCase();
  if (t === 'mock-test' || t === 'mock_test' || t === 'mock' || t === 'mt') return 'mock-test';
  if (t === 'online-exam' || t === 'online_exam' || t === 'oe') return 'online-exam';
  if (t === 'quiz-2027' || t === 'quiz_2027' || t === 'physics-quiz' || t === 'physics_quiz' || t === 'quiz' || t === 'qz') return 'quiz-2027';
  return 'test-series';
}

function canonicalSlugFor(slug, productType) {
  const raw = String(slug || '').trim().toLowerCase();
  const normType = normalizeProductType(productType);
  const alias = SLUG_ALIASES[`${normType}::${raw}`];
  return alias || raw;
}

function lookupCatalogEntry(rawSlug, rawProductType) {
  const normType = normalizeProductType(rawProductType);
  const slug = canonicalSlugFor(rawSlug, normType);
  if (!slug) return null;

  const exact = PACKAGE_CATALOG[`${normType}::${slug}`];
  if (exact) return exact;

  // Check legacy/other single-paper exams without crossing mock-test <-> test-series boundaries
  if (normType !== 'mock-test' && Object.prototype.hasOwnProperty.call(LEGACY_OTHER_PRICES_INR, slug)) {
    const priceInr = LEGACY_OTHER_PRICES_INR[slug];
    return {
      slug,
      name: slug,
      productType: normType,
      priceInr,
      amountPaise: Math.round(priceInr * 100),
      isFree: priceInr === 0,
      legacyCutoffUnix: 0
    };
  }
  if (normType === 'mock-test' && Object.prototype.hasOwnProperty.call(LEGACY_OTHER_PRICES_INR, slug)) {
    const priceInr = LEGACY_OTHER_PRICES_INR[slug];
    return {
      slug,
      name: slug,
      productType: 'mock-test',
      priceInr,
      amountPaise: Math.round(priceInr * 100),
      isFree: priceInr === 0,
      legacyCutoffUnix: LEGACY_PRICE_CUTOFF_MOCK_TEST
    };
  }

  return null;
}

function getSigningSecret() {
  return process.env.PURCHASE_ACCESS_SIGNING_SECRET || process.env.RAZORPAY_KEY_SECRET || '';
}

function timingSafeEqualHexOrStr(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyRazorpaySignature(orderId, paymentId, signature, secret) {
  if (!orderId || !paymentId || !signature || !secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return timingSafeEqualHexOrStr(expected, signature);
}

function verifyWebhookSignature(rawBody, signature, webhookSecret) {
  if (!rawBody || !signature || !webhookSecret) return false;
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');
  return timingSafeEqualHexOrStr(expected, signature);
}

function computeAccessCode(paymentId, packageSlug, productType) {
  return `PA-${crypto
    .createHash('sha256')
    .update(`${productType || ''}:${packageSlug || ''}:${paymentId || ''}`)
    .digest('hex')
    .slice(0, 10)
    .toUpperCase()}`;
}

function toBase64Url(str) {
  return Buffer.from(str, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const padded = String(b64 || '').replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

function shortTypeCode(productType) {
  const t = normalizeProductType(productType);
  if (t === 'mock-test') return 'mt';
  if (t === 'online-exam') return 'oe';
  if (t === 'quiz-2027') return 'qz';
  return 'ts';
}

function expandTypeCode(code) {
  if (code === 'mt' || code === 'mock-test') return 'mock-test';
  if (code === 'oe' || code === 'online-exam') return 'online-exam';
  if (code === 'qz' || code === 'quiz-2027') return 'quiz-2027';
  return 'test-series';
}

function toClientPurchaseRecord(entry) {
  const slug = entry.package_id || entry.packageSlug;
  const pType = normalizeProductType(entry.package_type || entry.productType);
  const cat = lookupCatalogEntry(slug, pType);
  const paymentId = entry.razorpay_payment_id || entry.paymentId || '';
  const orderId = entry.razorpay_order_id || entry.orderId || '';
  const amountPaise = Number(entry.amount || entry.amountPaise || (cat ? cat.amountPaise : 6900));
  const purchasedAt = entry.purchased_at || entry.purchasedAt || new Date().toISOString();
  return {
    package_id: slug,
    packageSlug: slug,
    package_name: entry.package_name || entry.packageName || (cat ? cat.name : slug),
    package_type: pType,
    productType: pType,
    razorpay_payment_id: paymentId,
    paymentId,
    razorpay_order_id: orderId,
    orderId,
    amount: amountPaise,
    amountInr: Math.round(amountPaise / 100),
    currency: entry.currency || 'INR',
    payment_status: 'captured',
    purchased_at: purchasedAt,
    access_status: 'unlocked',
    access_type: 'lifetime',
    expires_at: null,
    access_code: entry.access_code || entry.accessCode || computeAccessCode(paymentId, slug, pType),
    accessCode: entry.access_code || entry.accessCode || computeAccessCode(paymentId, slug, pType),
    legacy_price: Boolean(entry.legacy_price || entry.legacyPrice),
    schema_version: SCHEMA_VERSION,
    server_verified: true
  };
}

function signCookieToken(records, secret) {
  const useSecret = secret || getSigningSecret();
  if (!useSecret) return '';
  const compact = [];
  const seen = new Set();
  for (const raw of records || []) {
    const slug = raw.package_id || raw.packageSlug;
    const tCode = shortTypeCode(raw.package_type || raw.productType);
    if (!slug) continue;
    const key = `${tCode}::${slug}`;
    if (seen.has(key)) continue;
    seen.add(key);
    compact.push({
      s: slug,
      t: tCode,
      p: String(raw.razorpay_payment_id || raw.paymentId || ''),
      o: String(raw.razorpay_order_id || raw.orderId || ''),
      a: Number(raw.amount || raw.amountPaise || 6900),
      at: raw.purchased_at || raw.purchasedAt || new Date().toISOString(),
      lp: raw.legacy_price || raw.legacyPrice ? 1 : 0
    });
  }
  const payload = JSON.stringify({ v: SCHEMA_VERSION, items: compact });
  const payloadB64 = toBase64Url(payload);
  const sig = crypto.createHmac('sha256', useSecret).update(`v1.${payloadB64}`).digest('base64url');
  return `v1.${payloadB64}.${sig}`;
}

function verifyCookieToken(token, secret) {
  const useSecret = secret || getSigningSecret();
  if (!token || !useSecret) return { valid: false, purchases: [] };
  const parts = String(token).trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return { valid: false, purchases: [] };
  const payloadB64 = parts[1];
  const sigB64 = parts[2];
  const expectedSig = crypto.createHmac('sha256', useSecret).update(`v1.${payloadB64}`).digest('base64url');
  if (!timingSafeEqualHexOrStr(expectedSig, sigB64)) {
    return { valid: false, purchases: [] };
  }
  try {
    const parsed = JSON.parse(fromBase64Url(payloadB64));
    if (!parsed || !Array.isArray(parsed.items)) return { valid: false, purchases: [] };
    const purchases = parsed.items
      .filter((it) => it && it.s && it.p)
      .map((it) =>
        toClientPurchaseRecord({
          packageSlug: it.s,
          productType: expandTypeCode(it.t),
          paymentId: it.p,
          orderId: it.o,
          amountPaise: it.a,
          currency: 'INR',
          purchasedAt: it.at,
          legacyPrice: Boolean(it.lp)
        })
      );
    return { valid: true, purchases };
  } catch (e) {
    return { valid: false, purchases: [] };
  }
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return out;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx <= 0) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) return;
    try {
      out[key] = decodeURIComponent(val);
    } catch (e) {
      out[key] = val;
    }
  });
  return out;
}

function readPurchasesFromRequest(req) {
  const secret = getSigningSecret();
  if (!secret) return { valid: false, purchases: [], hasToken: false };
  const cookieHeader = (req.headers && req.headers.cookie) || '';
  const tokens = [];

  if (cookieHeader && typeof cookieHeader === 'string') {
    cookieHeader.split(';').forEach((part) => {
      const idx = part.indexOf('=');
      if (idx <= 0) return;
      const key = part.slice(0, idx).trim();
      if (key !== COOKIE_NAME) return;
      const rawVal = part.slice(idx + 1).trim();
      try {
        tokens.push(decodeURIComponent(rawVal));
      } catch (e) {
        tokens.push(rawVal);
      }
    });
  }

  // Optional Bearer token support (backup when cookies are restricted)
  const authHeader = (req.headers && (req.headers.authorization || req.headers.Authorization)) || '';
  if (authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) tokens.push(bearer);
  }

  if (tokens.length === 0) return { valid: false, purchases: [], hasToken: false };

  let anyValid = false;
  let merged = [];
  for (const tok of tokens) {
    const res = verifyCookieToken(tok, secret);
    if (res.valid) {
      anyValid = true;
      merged = mergePurchaseLists(merged, res.purchases);
    }
  }
  return { valid: anyValid, purchases: merged, hasToken: true };
}

function mergePurchaseLists(existingList, newEntries) {
  const map = new Map();
  const put = (raw) => {
    if (!raw) return;
    const norm = toClientPurchaseRecord(raw);
    if (!norm.package_id || !norm.razorpay_payment_id) return;
    const key = `${norm.package_type}::${norm.package_id}`;
    // Preserve original earliest purchased_at if already recorded
    if (map.has(key)) {
      const prev = map.get(key);
      map.set(key, Object.assign({}, prev, norm, {
        purchased_at: prev.purchased_at || norm.purchased_at
      }));
    } else {
      map.set(key, norm);
    }
  };
  (existingList || []).forEach(put);
  (newEntries || []).forEach(put);
  return Array.from(map.values());
}

function buildSetCookieHeader(req, token) {
  const host = String((req.headers && req.headers.host) || '').toLowerCase();
  const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  const proto = String((req.headers && req.headers['x-forwarded-proto']) || '');
  const isHttps = !isLocal || proto === 'https';

  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${COOKIE_MAX_AGE_SEC}`,
    'HttpOnly',
    'SameSite=Lax'
  ];
  if (isHttps) attrs.push('Secure');
  // Share seamlessly across physicsacademy.online and www.physicsacademy.online
  if (host === 'physicsacademy.online' || host.endsWith('.physicsacademy.online')) {
    attrs.push('Domain=.physicsacademy.online');
  }
  return attrs.join('; ');
}

function setPurchasesCookie(req, res, purchases) {
  const secret = getSigningSecret();
  if (!secret || !Array.isArray(purchases) || purchases.length === 0) return '';
  const token = signCookieToken(purchases, secret);
  if (!token) return '';
  if (token.length <= 3800) {
    res.setHeader('Set-Cookie', buildSetCookieHeader(req, token));
  }
  return token;
}

function setCorsHeaders(req, res, methods) {
  const origin = String((req.headers && req.headers.origin) || '');
  const host = String((req.headers && req.headers.host) || '').toLowerCase();
  const allowedExact = new Set([
    'https://physicsacademy.online',
    'https://www.physicsacademy.online'
  ]);
  let allowOrigin = '';
  if (origin) {
    if (allowedExact.has(origin)) {
      allowOrigin = origin;
    } else {
      try {
        const parsed = new URL(origin);
        if (
          parsed.host.toLowerCase() === host ||
          parsed.hostname === 'localhost' ||
          parsed.hostname === '127.0.0.1' ||
          parsed.hostname.endsWith('.physicsacademy.online')
        ) {
          allowOrigin = origin;
        }
      } catch (e) {}
    }
  }
  if (allowOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'https://www.physicsacademy.online');
  }
  res.setHeader('Access-Control-Allow-Methods', methods || 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');
}

function parseJsonBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body);
  } catch (e) {
    return {};
  }
}

function makeRazorpayAuthHeader(keyId, keySecret) {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
}

async function fetchRazorpayJson(path, keyId, keySecret) {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: 'GET',
    headers: {
      Authorization: makeRazorpayAuthHeader(keyId, keySecret)
    }
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const err = new Error(`Razorpay API error (${res.status})`);
    err.status = res.status;
    err.details = errText;
    throw err;
  }
  return res.json();
}

async function fetchRazorpayPayment(paymentId, keyId, keySecret) {
  return fetchRazorpayJson(`/payments/${encodeURIComponent(paymentId)}`, keyId, keySecret);
}

async function fetchRazorpayOrder(orderId, keyId, keySecret) {
  return fetchRazorpayJson(`/orders/${encodeURIComponent(orderId)}`, keyId, keySecret);
}

async function fetchRazorpayOrderPayments(orderId, keyId, keySecret) {
  return fetchRazorpayJson(`/orders/${encodeURIComponent(orderId)}/payments`, keyId, keySecret);
}

function extractPackageFromOrderOrPayment(payment, order) {
  const orderNotes = (order && order.notes && typeof order.notes === 'object') ? order.notes : {};
  const payNotes = (payment && payment.notes && typeof payment.notes === 'object') ? payment.notes : {};
  const receipt = String((order && order.receipt) || '');
  const rawType = orderNotes.productType || orderNotes.product_type || orderNotes.packageType || orderNotes.package_type || payNotes.productType || payNotes.product_type || payNotes.packageType || payNotes.package_type || '';
  const normRawType = String(rawType || '').trim().toLowerCase();

  // New Year Physics Quiz 2027 orders carry product_type='quiz-2027', quiz_id, registration_id, or receipt pa_nyq27_*
  if (
    normRawType === 'quiz-2027' ||
    normRawType === 'quiz_2027' ||
    normRawType === 'physics-quiz' ||
    normRawType === 'quiz' ||
    receipt.startsWith('pa_nyq27_') ||
    Boolean(orderNotes.quiz_id || payNotes.quiz_id)
  ) {
    const rawQuizSlug = orderNotes.quiz_id || payNotes.quiz_id || orderNotes.packageSlug || 'new-year-physics-quiz-2027';
    const cat = lookupCatalogEntry(rawQuizSlug, 'quiz-2027') || PACKAGE_CATALOG['quiz-2027::new-year-physics-quiz-2027'];
    return {
      slug: cat.slug,
      productType: 'quiz-2027',
      catalog: cat,
      registrationId: String(orderNotes.registration_id || orderNotes.registrationId || payNotes.registration_id || '').trim().toUpperCase(),
      notes: Object.assign({}, payNotes, orderNotes)
    };
  }

  const rawSlug = orderNotes.packageSlug || orderNotes.packageId || orderNotes.package_id || payNotes.packageSlug || payNotes.packageId || payNotes.package_id || '';
  if (!rawSlug) return null;

  let inferredType = rawType;
  if (!inferredType) {
    if (receipt.startsWith('pa_mt_')) inferredType = 'mock-test';
    else if (receipt.startsWith('pa_oe_')) inferredType = 'online-exam';
    else if (receipt.startsWith('pa_ts_')) inferredType = 'test-series';
    else if (String(rawSlug).includes('-mock-')) inferredType = 'mock-test';
    else inferredType = 'test-series';
  }
  const cat = lookupCatalogEntry(rawSlug, inferredType);
  return {
    slug: cat ? cat.slug : canonicalSlugFor(rawSlug, inferredType),
    productType: cat ? cat.productType : normalizeProductType(inferredType),
    catalog: cat,
    notes: Object.assign({}, payNotes, orderNotes)
  };
}

function normalizePhoneLast10(phone) {
  const digits = String(phone || '').replace(/\D+/g, '');
  if (digits.length < 10) return '';
  return digits.slice(-10);
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function verifyCustomerOwnership(payment, verificationContact, order) {
  const input = String(verificationContact || '').trim();
  if (!input || !payment) return false;
  const orderNotes = (order && order.notes && typeof order.notes === 'object') ? order.notes : {};
  const payNotes = (payment && payment.notes && typeof payment.notes === 'object') ? payment.notes : {};

  if (input.includes('@')) {
    const inEmail = normalizeEmail(input);
    if (!inEmail) return false;
    const candidates = [
      payment.email,
      orderNotes.email,
      orderNotes.customerEmail,
      payNotes.email,
      payNotes.customerEmail
    ].map(normalizeEmail).filter(Boolean);
    return candidates.some((c) => timingSafeEqualHexOrStr(inEmail, c));
  }

  const inPhone = normalizePhoneLast10(input);
  if (!inPhone) return false;
  const phoneCandidates = [
    payment.contact,
    orderNotes.customerPhone,
    orderNotes.phone,
    orderNotes.contact,
    payNotes.customerPhone,
    payNotes.phone,
    payNotes.contact
  ].map(normalizePhoneLast10).filter(Boolean);
  return phoneCandidates.some((c) => timingSafeEqualHexOrStr(inPhone, c));
}

function isPaymentRefunded(payment) {
  if (!payment) return false;
  if (String(payment.status || '').toLowerCase() === 'refunded') return true;
  if (String(payment.refund_status || '').toLowerCase() === 'full') return true;
  const amt = Number(payment.amount || 0);
  const refunded = Number(payment.amount_refunded || 0);
  return amt > 0 && refunded >= amt;
}

// Lightweight per-instance sliding-window rate limiter (no external DB required)
const _rateBuckets = new Map();

function getClientIp(req) {
  const fwd = String((req && req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip'])) || '');
  if (fwd) return fwd.split(',')[0].trim().slice(0, 64);
  return String((req && req.socket && req.socket.remoteAddress) || 'unknown').slice(0, 64);
}

function checkRateLimit(req, bucketName, maxHits, windowMs) {
  const limit = Number(maxHits || 15);
  const win = Number(windowMs || 5 * 60 * 1000);
  const now = Date.now();
  const key = `${bucketName}::${getClientIp(req)}`;
  // Prune stale buckets periodically when map grows
  if (_rateBuckets.size > 500) {
    for (const [k, arr] of _rateBuckets.entries()) {
      const kept = arr.filter((t) => now - t < win);
      if (kept.length === 0) _rateBuckets.delete(k);
      else _rateBuckets.set(k, kept);
    }
  }
  const existing = (_rateBuckets.get(key) || []).filter((t) => now - t < win);
  if (existing.length >= limit) {
    const oldest = existing[0];
    const retryAfterSec = Math.max(1, Math.ceil((win - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec };
  }
  existing.push(now);
  _rateBuckets.set(key, existing);
  return { allowed: true, retryAfterSec: 0 };
}

module.exports = {
  COOKIE_NAME,
  SCHEMA_VERSION,
  PACKAGE_CATALOG,
  LEGACY_PRICE_CUTOFF_MOCK_TEST,
  LEGACY_PRICE_CUTOFF_TEST_SERIES,
  normalizeProductType,
  canonicalSlugFor,
  lookupCatalogEntry,
  getSigningSecret,
  verifyRazorpaySignature,
  verifyWebhookSignature,
  computeAccessCode,
  toClientPurchaseRecord,
  signCookieToken,
  verifyCookieToken,
  readPurchasesFromRequest,
  mergePurchaseLists,
  buildSetCookieHeader,
  setPurchasesCookie,
  setCorsHeaders,
  parseJsonBody,
  makeRazorpayAuthHeader,
  fetchRazorpayPayment,
  fetchRazorpayOrder,
  fetchRazorpayOrderPayments,
  extractPackageFromOrderOrPayment,
  verifyCustomerOwnership,
  isPaymentRefunded,
  checkRateLimit
};
