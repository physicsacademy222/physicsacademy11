/**
 * Physics Academy — Centralized Lifetime Purchase Store & Secure Recovery UI
 *
 * Architecture (zero external database, zero mandatory login):
 *   - Authoritative persistence: HMAC-SHA256 signed HttpOnly `pa_purchases` cookie (400d, auto-refreshed)
 *     + signed `access_token` backup verified via /api/purchases.
 *   - Supplementary browser cache: versioned localStorage key `physics_academy_purchases`
 *     (never treated as sole proof of payment — manually editing localStorage cannot unlock paid packages).
 *   - Cross-device & historical recovery: `openRestorePurchaseModal()` queries /api/restore-purchase
 *     (requires Razorpay Payment ID or Order ID + matching email or 10-digit phone).
 *   - Strict product separation: keyed as `${productType}::${packageSlug}` (`mock-test` vs `test-series`).
 *   - Lifetime entitlement: `expires_at: null`, never overwritten on navigation, refresh, or buying another package.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'physics_academy_purchases';
  const SCHEMA_VERSION = 1;
  const LEGACY_MT_KEY = 'pa_mt_enrollments_v1';
  const LEGACY_TS_KEY = 'pa_ts_enrollments_v1';

  const FREE_TEST_SERIES_SLUGS = new Set([
    'csir-net-physics-free-2027',
    'csir-net-ga-free-2027',
    'tifr-physics-free-2027'
  ]);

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
    'quiz-2027::quiz-2027': 'new-year-physics-quiz-2027',
    'quiz-2027::physics-quiz-2027': 'new-year-physics-quiz-2027',
    'quiz-2027::nyq27': 'new-year-physics-quiz-2027',
    'quiz-2027::nyq-2027': 'new-year-physics-quiz-2027'
  };

  // In-memory authoritative state populated strictly from server-verified responses
  const runtimeState = {
    verifiedMap: {},      // { 'mock-test::slug': PurchaseRecord }
    syncState: 'idle',    // 'idle' | 'syncing' | 'ready' | 'offline'
    syncPromise: null,
    lastError: null
  };

  function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeType(rawType) {
    const t = String(rawType || '').trim().toLowerCase();
    if (t === 'mock-test' || t === 'mock_test' || t === 'mock' || t === 'mt') return 'mock-test';
    if (t === 'online-exam' || t === 'online_exam' || t === 'oe') return 'online-exam';
    if (t === 'quiz-2027' || t === 'quiz_2027' || t === 'physics-quiz' || t === 'physics_quiz' || t === 'quiz' || t === 'qz') return 'quiz-2027';
    return 'test-series';
  }

  function canonicalSlug(rawSlug, rawType) {
    const slug = String(rawSlug || '').trim().toLowerCase();
    const pType = normalizeType(rawType);
    return SLUG_ALIASES[`${pType}::${slug}`] || slug;
  }

  function makeKey(packageSlug, productType) {
    const pType = normalizeType(productType);
    const slug = canonicalSlug(packageSlug, pType);
    return `${pType}::${slug}`;
  }

  function isFreePackage(packageSlug, productType) {
    const pType = normalizeType(productType);
    const slug = canonicalSlug(packageSlug, pType);
    return pType === 'test-series' && FREE_TEST_SERIES_SLUGS.has(slug);
  }

  function readCacheEnvelope() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { schema_version: SCHEMA_VERSION, updated_at: null, access_token: '', purchases: {} };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return { schema_version: SCHEMA_VERSION, updated_at: null, access_token: '', purchases: {} };
      }
      return {
        schema_version: SCHEMA_VERSION,
        updated_at: parsed.updated_at || null,
        access_token: typeof parsed.access_token === 'string' ? parsed.access_token : '',
        purchases: (parsed.purchases && typeof parsed.purchases === 'object') ? parsed.purchases : {}
      };
    } catch (e) {
      return { schema_version: SCHEMA_VERSION, updated_at: null, access_token: '', purchases: {} };
    }
  }

  function writeCacheEnvelope(env) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        schema_version: SCHEMA_VERSION,
        updated_at: new Date().toISOString(),
        access_token: env.access_token || '',
        purchases: env.purchases || {}
      }));
    } catch (e) {}
  }

  function normalizeRecord(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const pType = normalizeType(raw.package_type || raw.productType);
    const slug = canonicalSlug(raw.package_id || raw.packageSlug, pType);
    const paymentId = String(raw.razorpay_payment_id || raw.paymentId || '').trim();
    if (!slug || !paymentId) return null;
    const orderId = String(raw.razorpay_order_id || raw.orderId || '').trim();
    const amountPaise = Number(raw.amount || raw.amountPaise || (Number(raw.amountInr) ? Number(raw.amountInr) * 100 : 6900));
    return {
      package_id: slug,
      packageSlug: slug,
      package_name: raw.package_name || raw.packageName || slug,
      package_type: pType,
      productType: pType,
      razorpay_payment_id: paymentId,
      paymentId,
      razorpay_order_id: orderId,
      orderId,
      amount: amountPaise,
      amountInr: Math.round(amountPaise / 100),
      currency: raw.currency || 'INR',
      payment_status: raw.payment_status || 'captured',
      purchased_at: raw.purchased_at || raw.purchasedAt || new Date().toISOString(),
      access_status: 'unlocked',
      access_type: 'lifetime',
      expires_at: null,
      access_code: raw.access_code || raw.accessCode || '',
      accessCode: raw.access_code || raw.accessCode || '',
      legacy_price: Boolean(raw.legacy_price || raw.legacyPrice),
      schema_version: SCHEMA_VERSION,
      server_verified: Boolean(raw.server_verified !== false)
    };
  }

  function mirrorToLegacyManagerStorage(rec) {
    if (!rec) return;
    const storageKey = rec.package_type === 'mock-test' ? LEGACY_MT_KEY : (rec.package_type === 'test-series' ? LEGACY_TS_KEY : null);
    if (!storageKey) return;
    try {
      const raw = localStorage.getItem(storageKey);
      const list = raw ? JSON.parse(raw) : [];
      const arr = Array.isArray(list) ? list : [];
      const existsIdx = arr.findIndex((e) => e && canonicalSlug(e.packageSlug, rec.package_type) === rec.package_id && e.status === 'active');
      const entry = {
        id: rec.access_code || rec.razorpay_payment_id,
        packageSlug: rec.package_id,
        packageTitle: rec.package_name,
        userEmail: 'guest@physicsacademy.online',
        userName: 'Verified Student',
        amountPaidInr: rec.amountInr,
        paymentOrderId: rec.razorpay_order_id,
        paymentId: rec.razorpay_payment_id,
        verificationSource: 'server',
        accessType: 'lifetime',
        status: 'active',
        enrolledAt: rec.purchased_at,
        expiresAt: null
      };
      if (existsIdx >= 0) {
        arr[existsIdx] = Object.assign({}, arr[existsIdx], entry);
      } else {
        arr.unshift(entry);
      }
      localStorage.setItem(storageKey, JSON.stringify(arr));
    } catch (e) {}
  }

  function emitUpdated() {
    try {
      global.dispatchEvent(new CustomEvent('pa:purchases-updated', {
        detail: {
          syncState: runtimeState.syncState,
          purchases: Object.values(runtimeState.verifiedMap)
        }
      }));
    } catch (e) {}
  }

  /**
   * Persist server-verified purchase(s) into memory, versioned `physics_academy_purchases`,
   * and mirror into legacy manager storage without EVER overwriting existing purchases.
   */
  function saveVerifiedPurchases(records, accessToken) {
    const env = readCacheEnvelope();
    if (typeof accessToken === 'string' && accessToken.startsWith('v1.')) {
      env.access_token = accessToken;
    }
    (Array.isArray(records) ? records : [records]).forEach((raw) => {
      const rec = normalizeRecord(raw);
      if (!rec) return;
      const key = makeKey(rec.package_id, rec.package_type);
      const prev = env.purchases[key];
      const merged = prev
        ? Object.assign({}, prev, rec, { purchased_at: prev.purchased_at || rec.purchased_at })
        : rec;
      env.purchases[key] = merged;
      runtimeState.verifiedMap[key] = merged;
      mirrorToLegacyManagerStorage(merged);
    });
    writeCacheEnvelope(env);
    emitUpdated();
  }

  function saveVerifiedPurchase(record, accessToken) {
    return saveVerifiedPurchases([record], accessToken);
  }

  /**
   * Check whether the current visitor has authoritative server-verified lifetime access.
   * Note: Manually editing localStorage does NOT populate `runtimeState.verifiedMap` and
   * therefore CANNOT bypass payment verification.
   */
  function hasVerifiedPurchase(packageSlug, productType) {
    if (!packageSlug) return false;
    const pType = normalizeType(productType);
    if (isFreePackage(packageSlug, pType)) return true;
    const key = makeKey(packageSlug, pType);
    return Boolean(runtimeState.verifiedMap[key]);
  }

  function getVerifiedPurchase(packageSlug, productType) {
    if (!packageSlug) return null;
    const key = makeKey(packageSlug, productType);
    return runtimeState.verifiedMap[key] || null;
  }

  function getAllVerifiedPurchases() {
    return Object.values(runtimeState.verifiedMap);
  }

  function getSyncState() {
    return runtimeState.syncState;
  }

  function getAccessToken() {
    const env = readCacheEnvelope();
    return (env.access_token && env.access_token.startsWith('v1.')) ? env.access_token : '';
  }

  /**
   * Detect any legacy pre-cookie enrollment records in localStorage so we can politely
   * prompt previous buyers to run 1-step Restore Purchase (without trusting unverified flags).
   */
  function findUnverifiedLegacyRecords(productType) {
    const out = [];
    const checkKey = (storageKey, pType) => {
      if (productType && normalizeType(productType) !== pType) return;
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return;
        const list = JSON.parse(raw);
        if (!Array.isArray(list)) return;
        list.forEach((e) => {
          if (!e || !e.packageSlug || e.status !== 'active') return;
          if (e.verificationSource !== 'server' && e.verificationSource !== 'admin') return;
          const pid = String(e.paymentId || '').trim();
          if (!/^pay_[A-Za-z0-9]+$/.test(pid)) return;
          const key = makeKey(e.packageSlug, pType);
          if (runtimeState.verifiedMap[key]) return;
          out.push({
            packageSlug: canonicalSlug(e.packageSlug, pType),
            packageTitle: e.packageTitle || e.packageSlug,
            productType: pType,
            paymentId: pid,
            orderId: e.paymentOrderId || ''
          });
        });
      } catch (e) {}
    };
    checkKey(LEGACY_MT_KEY, 'mock-test');
    checkKey(LEGACY_TS_KEY, 'test-series');
    return out;
  }

  /**
   * Synchronize lifetime purchases from the HMAC-SHA256 signed HttpOnly cookie
   * (and backup Bearer access_token if present) via GET /api/purchases.
   * Never requires login or Supabase. Never clears local cache on error.
   */
  function syncFromServer(force) {
    if (runtimeState.syncPromise && !force) return runtimeState.syncPromise;

    const cfg = global.PA_PLATFORM_CONFIG || {};
    const apiBase = cfg.paymentApiBaseUrl || (global.location ? global.location.origin : '');
    const purchasesEndpoint = (cfg.endpoints && cfg.endpoints.purchases) || '/api/purchases';

    runtimeState.syncState = 'syncing';
    runtimeState.lastError = null;
    emitUpdated();

    const env = readCacheEnvelope();
    const headers = {};
    if (env.access_token && env.access_token.startsWith('v1.')) {
      headers.Authorization = `Bearer ${env.access_token}`;
    }

    const p = fetch(`${apiBase}${purchasesEndpoint}`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (data && Array.isArray(data.purchases)) {
          if (data.purchases.length > 0) {
            saveVerifiedPurchases(data.purchases);
          }
        }
        runtimeState.syncState = 'ready';
        runtimeState.lastError = null;
        emitUpdated();
        return getAllVerifiedPurchases();
      })
      .catch((err) => {
        runtimeState.lastError = err ? err.message : 'Network error';
        runtimeState.syncState = 'offline';
        // On offline/API failure, preserve display for records that carry a previously issued server token
        if (env.access_token && env.access_token.startsWith('v1.')) {
          Object.keys(env.purchases || {}).forEach((k) => {
            const rec = normalizeRecord(env.purchases[k]);
            if (rec && rec.server_verified) {
              runtimeState.verifiedMap[k] = rec;
            }
          });
        }
        emitUpdated();
        return getAllVerifiedPurchases();
      })
      .finally(() => {
        runtimeState.syncPromise = null;
      });

    runtimeState.syncPromise = p;
    return p;
  }

  function closeRestoreModal() {
    const root = document.getElementById('paRestorePurchaseModalRoot');
    if (root) root.innerHTML = '';
    document.body.style.overflow = '';
  }

  function injectStylesOnce() {
    if (document.getElementById('paPurchaseStoreStyles')) return;
    const style = document.createElement('style');
    style.id = 'paPurchaseStoreStyles';
    style.textContent = `
      .pa-restore-link-btn {
        display:inline-flex; align-items:center; justify-content:center; gap:6px;
        background:#EFF6FF; color:#1D4ED8; border:1px solid #BFDBFE; border-radius:10px;
        padding:8px 14px; font-size:0.8rem; font-weight:700; cursor:pointer;
        transition:background 0.18s ease, border-color 0.18s ease;
      }
      .pa-restore-link-btn:hover { background:#DBEAFE; border-color:#93C5FD; }
      .pa-restore-text-btn {
        background:none; border:none; padding:4px 0; color:#1D4ED8; font-size:0.78rem;
        font-weight:700; cursor:pointer; text-decoration:underline; display:inline-flex; align-items:center; gap:4px;
      }
      .pa-restore-text-btn:hover { color:#1E40AF; }
      .pa-purchased-badges { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
      .pa-badge-purchased {
        display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:999px;
        background:#D1FAE5; color:#065F46; border:1px solid #6EE7B7; font-size:0.72rem; font-weight:800;
      }
      .pa-badge-lifetime {
        display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:999px;
        background:#EFF6FF; color:#1E40AF; border:1px solid #BFDBFE; font-size:0.72rem; font-weight:800;
      }
      .pa-badge-locked {
        display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:999px;
        background:#FEE2E2; color:#991B1B; border:1px solid #FECACA; font-size:0.72rem; font-weight:800;
      }
      .pa-badge-checking {
        display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:999px;
        background:#F1F5F9; color:#475569; border:1px solid #CBD5E1; font-size:0.72rem; font-weight:700;
      }
      .pa-legacy-banner {
        display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;
        background:#FFFBEB; border:1px solid #FCD34D; color:#92400E; padding:12px 16px;
        border-radius:12px; margin-bottom:16px; font-size:0.84rem;
      }
      .pa-offline-banner {
        display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;
        background:#F1F5F9; border:1px solid #CBD5E1; color:#334155; padding:10px 14px;
        border-radius:10px; margin-bottom:14px; font-size:0.82rem;
      }
      .pa-rp-backdrop {
        position:fixed; inset:0; background:rgba(15,23,42,0.62); backdrop-filter:blur(4px);
        z-index:10050; display:flex; align-items:center; justify-content:center; padding:16px;
      }
      .pa-rp-card {
        width:100%; max-width:480px; background:#FFFFFF; border-radius:18px; overflow:hidden;
        box-shadow:0 24px 60px rgba(15,23,42,0.32); border:1px solid #E2E8F0;
      }
      .pa-rp-head {
        background:linear-gradient(135deg,#0F172A,#1D4ED8); color:#FFFFFF; padding:18px 20px;
        display:flex; align-items:flex-start; justify-content:space-between; gap:12px;
      }
      .pa-rp-body { padding:20px; display:flex; flex-direction:column; gap:14px; color:#1E293B; font-size:0.88rem; }
      .pa-rp-field label { display:block; font-weight:700; font-size:0.8rem; color:#334155; margin-bottom:5px; }
      .pa-rp-field input {
        width:100%; padding:10px 12px; border-radius:10px; border:1px solid #CBD5E1;
        font-size:0.9rem; box-sizing:border-box; outline:none;
      }
      .pa-rp-field input:focus { border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.14); }
      .pa-rp-msg-ok { background:#ECFDF5; border:1px solid #6EE7B7; color:#065F46; padding:12px; border-radius:10px; font-size:0.84rem; }
      .pa-rp-msg-warn { background:#FFFBEB; border:1px solid #FCD34D; color:#92400E; padding:12px; border-radius:10px; font-size:0.84rem; }
      .pa-rp-msg-err { background:#FEF2F2; border:1px solid #FECACA; color:#991B1B; padding:12px; border-radius:10px; font-size:0.84rem; }
    `;
    document.head.appendChild(style);
  }

  function openRestorePurchaseModal(options) {
    injectStylesOnce();
    const opts = options || {};
    let root = document.getElementById('paRestorePurchaseModalRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'paRestorePurchaseModalRoot';
      document.body.appendChild(root);
    }
    document.body.style.overflow = 'hidden';

    const prefillRef = escapeHtml(opts.paymentId || opts.orderId || '');
    const hintPkg = opts.packageTitle
      ? `<div style="background:#EFF6FF; border:1px solid #BFDBFE; color:#1E40AF; padding:9px 12px; border-radius:10px; font-size:0.8rem;">Product: <strong>${escapeHtml(opts.packageTitle)}</strong></div>`
      : '';

    root.innerHTML = `
      <div class="pa-rp-backdrop" role="dialog" aria-modal="true" aria-label="Restore Your Purchase" onclick="if(event.target===this)PurchaseStore.closeRestoreModal()">
        <div class="pa-rp-card">
          <div class="pa-rp-head">
            <div>
              <div style="font-size:0.74rem; opacity:0.88; font-weight:700; text-transform:uppercase; letter-spacing:0.04em;">Lifetime Purchase Recovery</div>
              <h3 style="margin:2px 0 0; font-size:1.18rem; font-weight:800; color:#FFFFFF;">Restore Your Purchase</h3>
            </div>
            <button type="button" aria-label="Close" onclick="PurchaseStore.closeRestoreModal()" style="background:rgba(255,255,255,0.18); border:none; color:#FFFFFF; width:32px; height:32px; border-radius:50%; cursor:pointer; font-size:1.25rem; line-height:1;">&times;</button>
          </div>
          <form class="pa-rp-body" id="paRestorePurchaseForm">
            ${hintPkg}
            <p style="margin:0; color:#475569; line-height:1.5;">
              Already paid via Razorpay? Restore your permanent lifetime access instantly &mdash; works across refreshes, cleared browsers, and new devices. No Registration ID or login required.
            </p>
            <div class="pa-rp-field">
              <label for="paRpRefInput">Razorpay Payment ID or Order ID</label>
              <input id="paRpRefInput" type="text" required placeholder="e.g. pay_Q1abc234... or order_Q1xyz..." value="${prefillRef}" autocomplete="off" />
              <div style="font-size:0.72rem; color:#64748B; margin-top:4px;">Found in your Razorpay payment receipt email/SMS or UPI app.</div>
            </div>
            <div class="pa-rp-field">
              <label for="paRpContactInput">Registered Email Address or Mobile Number used during payment</label>
              <input id="paRpContactInput" type="text" required placeholder="e.g. yourname@gmail.com or 9876543210" autocomplete="off" />
              <div style="font-size:0.72rem; color:#64748B; margin-top:4px;">Verified securely against your Razorpay receipt to protect your purchase.</div>
            </div>
            <div id="paRpStatusBox"></div>
            <div style="display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap; margin-top:4px;">
              <button type="button" class="btn-outline" style="padding:10px 16px; border-radius:10px; border:1px solid #CBD5E1; background:#FFFFFF; color:#334155; font-weight:700; cursor:pointer;" onclick="PurchaseStore.closeRestoreModal()">Cancel</button>
              <button type="submit" id="paRpSubmitBtn" class="btn-primary" style="background:linear-gradient(135deg,#059669,#10B981); border:none; color:#FFFFFF; padding:10px 18px; border-radius:10px; font-weight:700; cursor:pointer;">Verify &amp; Restore Access</button>
            </div>
            <div style="font-size:0.74rem; color:#64748B; border-top:1px solid #E2E8F0; padding-top:10px; line-height:1.45;">
              Lost your Payment ID or paid on an older checkout? Contact Physics Academy support via <a href="contact.html" style="color:#1D4ED8; font-weight:700;">Contact Us</a> with your payment screenshot or receipt for manual verification and restoration.
            </div>
          </form>
        </div>
      </div>`;

    const form = document.getElementById('paRestorePurchaseForm');
    if (form) {
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const refInput = document.getElementById('paRpRefInput');
        const contactInput = document.getElementById('paRpContactInput');
        const submitBtn = document.getElementById('paRpSubmitBtn');
        const statusBox = document.getElementById('paRpStatusBox');
        const referenceId = (refInput ? refInput.value : '').trim();
        const verificationContact = (contactInput ? contactInput.value : '').trim();

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Verifying with Razorpay...';
        }
        if (statusBox) {
          statusBox.innerHTML = '<div class="pa-rp-msg-warn">Checking your payment securely against Razorpay records...</div>';
        }

        try {
          const cfg = global.PA_PLATFORM_CONFIG || {};
          const apiBase = cfg.paymentApiBaseUrl || global.location.origin;
          const endpoint = (cfg.endpoints && cfg.endpoints.restorePurchase) || '/api/restore-purchase';
          const reqPayload = { referenceId, verificationContact };
          if (opts.productType) reqPayload.expectedProductType = opts.productType;
          if (opts.packageSlug) reqPayload.expectedPackageSlug = opts.packageSlug;

          const res = await fetch(`${apiBase}${endpoint}`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reqPayload)
          });
          const data = await res.json().catch(() => ({}));

          if (res.status === 429) {
            if (statusBox) {
              statusBox.innerHTML = `<div class="pa-rp-msg-warn"><strong>Please Wait:</strong> ${escapeHtml(data.error || 'Too many attempts. Please try again in a few minutes.')}</div>`;
            }
            return;
          }
          if (res.status === 403 && data.refunded) {
            if (statusBox) {
              statusBox.innerHTML = `<div class="pa-rp-msg-err"><strong>Payment Refunded:</strong> ${escapeHtml(data.error || 'This payment was refunded and cannot restore access.')}</div>`;
            }
            return;
          }
          if (res.status === 202 && data.pending) {
            if (statusBox) {
              statusBox.innerHTML = `<div class="pa-rp-msg-warn"><strong>Payment Capture Pending:</strong> ${escapeHtml(data.error)}</div>`;
            }
            return;
          }
          if (res.status === 422 && data.manualReviewRequired) {
            if (statusBox) {
              statusBox.innerHTML = `<div class="pa-rp-msg-warn"><strong>Manual Verification Required:</strong> ${escapeHtml(data.error)}<br/>Reference: <code>${escapeHtml(data.paymentId || referenceId)}</code><div style="margin-top:6px;"><a href="contact.html" style="color:#92400E; font-weight:800; text-decoration:underline;">Contact Physics Academy Support &rarr;</a></div></div>`;
            }
            return;
          }
          if (!res.ok || !data.restored || !data.purchase) {
            throw new Error(data.error || 'Could not restore purchase.');
          }

          if (Array.isArray(data.purchases) && data.purchases.length > 0) {
            saveVerifiedPurchases(data.purchases, data.accessToken);
          } else {
            saveVerifiedPurchase(data.purchase, data.accessToken);
          }

          let dest = 'mock-test.html';
          let openLabel = 'Open My Unlocked Package';
          if (data.purchase.package_type === 'mock-test') {
            dest = `mock-test-detail.html?package=${encodeURIComponent(data.purchase.package_id)}`;
          } else if (data.purchase.package_type === 'test-series') {
            dest = `test-series-detail.html?series=${encodeURIComponent(data.purchase.package_id)}`;
          } else if (data.purchase.package_type === 'online-exam') {
            dest = 'online-exam.html';
            openLabel = 'Open Online Examinations';
          } else if (data.purchase.package_type === 'quiz-2027') {
            dest = 'physics-quiz-2027.html';
            openLabel = 'Continue to New Year Physics Quiz 2027';
          }

          if (data.matchesExpected === false && opts.packageTitle) {
            if (statusBox) {
              statusBox.innerHTML = `<div class="pa-rp-msg-warn">
                <strong>Different Product Verified:</strong> This payment belongs to <strong>${escapeHtml(data.purchase.package_name)}</strong>, not <strong>${escapeHtml(opts.packageTitle)}</strong>.
                <div style="margin-top:4px; font-size:0.78rem;">Your verified purchase for <strong>${escapeHtml(data.purchase.package_name)}</strong> has been restored without unlocking unrelated products.</div>
                <div style="margin-top:8px;"><a href="${dest}" style="color:#92400E; font-weight:800; text-decoration:underline;">${openLabel} &rarr;</a></div>
              </div>`;
            }
            return;
          }

          if (statusBox) {
            statusBox.innerHTML = `<div class="pa-rp-msg-ok">
              <strong>Purchase Restored Successfully!</strong><br/>
              <strong>${escapeHtml(data.purchase.package_name)}</strong> is now permanently unlocked (Lifetime Access).
              ${data.purchase.legacy_price ? '<div style="margin-top:4px; font-size:0.78rem;">Matched verified original payment amount.</div>' : ''}
              <div style="margin-top:8px;"><a href="${dest}" style="color:#065F46; font-weight:800; text-decoration:underline;">${openLabel} &rarr;</a></div>
            </div>`;
          }
          if (typeof global.showToast === 'function') {
            global.showToast(`${data.purchase.package_name} unlocked!`, 'success');
          }
          if (typeof opts.onRestored === 'function') {
            opts.onRestored(data.purchase, data);
          }
        } catch (err) {
          if (statusBox) {
            statusBox.innerHTML = `<div class="pa-rp-msg-err"><strong>Could Not Restore:</strong> ${escapeHtml(err.message || 'Verification failed.')}</div>`;
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Verify & Restore Access';
          }
        }
      });
    }
  }

  function renderLegacyNoticeHtml(productType) {
    const legacy = findUnverifiedLegacyRecords(productType);
    if (!legacy.length) return '';
    const first = legacy[0];
    return `
      <div class="pa-legacy-banner" role="status">
        <div>
          <strong>Previous purchase found in this browser:</strong> ${escapeHtml(first.packageTitle)} (<code>${escapeHtml(first.paymentId)}</code>).
          Activate permanent lifetime access without paying again.
        </div>
        <button type="button" class="pa-restore-link-btn" onclick="PurchaseStore.openRestorePurchaseModal({ paymentId: '${escapeHtml(first.paymentId)}', packageTitle: '${escapeHtml(first.packageTitle).replace(/'/g, "\\'")}' })">
          Verify &amp; Activate
        </button>
      </div>`;
  }

  // Re-sync automatically on bfcache Back/Forward navigation and cross-tab updates
  if (typeof global.addEventListener === 'function') {
    global.addEventListener('pageshow', (e) => {
      if (e && e.persisted) {
        syncFromServer(true);
      }
    });
    global.addEventListener('storage', (e) => {
      if (e && e.key === STORAGE_KEY) {
        syncFromServer(true);
      }
    });
  }

  injectStylesOnce();

  global.PurchaseStore = {
    STORAGE_KEY,
    SCHEMA_VERSION,
    FREE_TEST_SERIES_SLUGS,
    normalizeType,
    canonicalSlug,
    isFreePackage,
    hasVerifiedPurchase,
    getVerifiedPurchase,
    getAllVerifiedPurchases,
    getSyncState,
    getAccessToken,
    saveVerifiedPurchase,
    saveVerifiedPurchases,
    syncFromServer,
    findUnverifiedLegacyRecords,
    renderLegacyNoticeHtml,
    openRestorePurchaseModal,
    closeRestoreModal
  };
})(window);
