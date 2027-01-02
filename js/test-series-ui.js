/**
 * Physics Academy — Shared Test Series UI Components, Modals, SVG Charts & Review Renderer
 * Reused across test-series.html, test-series-detail.html, online-exam.html, and dashboard.html.
 */
(function (global) {
  'use strict';

  function tsMgr() {
    return global.TestSeriesManager;
  }

  function ensureModalRoot() {
    let root = document.getElementById('paTsModalRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'paTsModalRoot';
      document.body.appendChild(root);
    }
    return root;
  }

  function closeTsModal() {
    const root = document.getElementById('paTsModalRoot');
    if (root) root.innerHTML = '';
    document.body.style.overflow = '';
  }

  function renderModalShell(title, subtitle, bodyHtml, themeGrad) {
    const root = ensureModalRoot();
    document.body.style.overflow = 'hidden';
    root.innerHTML = `
      <div class="ts-modal-backdrop" role="dialog" aria-modal="true" onclick="if(event.target===this)TestSeriesUI.closeModal()">
        <div class="ts-modal-card">
          <div class="ts-modal-header" style="background:${themeGrad || 'linear-gradient(135deg,#2563EB,#7C3AED)'};">
            <div>
              <div class="ts-modal-sub">${tsMgr().escapeHtml(subtitle || 'Physics Academy Online Test Series')}</div>
              <h3 class="ts-modal-title">${tsMgr().escapeHtml(title)}</h3>
            </div>
            <button type="button" class="ts-modal-close" aria-label="Close modal" onclick="TestSeriesUI.closeModal()">&times;</button>
          </div>
          <div class="ts-modal-body">${bodyHtml}</div>
        </div>
      </div>`;
    tsMgr().renderMathInContainer(root);
  }

  // ══════════════════════════════════════════
  // SYLLABUS MODAL
  // ══════════════════════════════════════════
  function openSyllabusModal(packageSlug) {
    const mgr = tsMgr();
    const pkg = mgr.getPackageBySlug(packageSlug);
    if (!pkg) return;

    const isFreePkg = Boolean(pkg.isFreeSeries || Number(pkg.priceInr) === 0);
    const isFiveRupeeTenTest = Number(pkg.priceInr) === 5 && Number(pkg.totalTests) === 10;
    const enrolled = isFreePkg ? true : mgr.isUserEnrolled(pkg.slug);
    const stats = mgr.getPackageDynamicStats(pkg.slug);
    const primaryCtaLabel = isFreePkg
      ? 'Access Free Test Series'
      : (enrolled
        ? (isFiveRupeeTenTest ? 'Access All 10 Tests' : (stats.completedCount > 0 ? 'Continue Test Series' : 'Access Test Series'))
        : (isFiveRupeeTenTest ? `Unlock All 10 Tests &ndash; &#8377;${pkg.priceInr}` : `Enroll Now &ndash; &#8377;${pkg.priceInr}`));

    const unitsHtml = (pkg.syllabus || []).map((u, idx) => `
      <div class="ts-syllabus-unit">
        <div class="ts-syllabus-unit-head">
          <span class="ts-unit-num" style="background:${pkg.softBg}; color:${pkg.accentColor};">${String(idx + 1).padStart(2, '0')}</span>
          <strong>${mgr.escapeHtml(u.unit)}</strong>
        </div>
        <div class="ts-syllabus-unit-body">${mgr.formatMathHtml(u.details)}</div>
      </div>
    `).join('');

    const topicsHtml = (pkg.topics || []).map((t) => `<span class="ts-topic-chip">${mgr.escapeHtml(t)}</span>`).join('');

    const bodyHtml = `
      <div class="ts-modal-meta-strip">
        <div><span>Examination</span><strong>${mgr.escapeHtml(pkg.examination)}</strong></div>
        <div><span>Pattern</span><strong>${mgr.escapeHtml(pkg.testPattern)}</strong></div>
        <div><span>Total Tests</span><strong>${pkg.totalTests} Tests</strong></div>
        <div><span>Price</span><strong>${isFreePkg ? 'FREE' : `&#8377;${pkg.priceInr} INR (Lifetime)`}</strong></div>
      </div>
      <div style="margin:14px 0;">
        <div class="ts-subhead">Topics Included (${(pkg.topics || []).length})</div>
        <div class="ts-topics-wrap">${topicsHtml}</div>
      </div>
      <div style="margin:16px 0;">
        <div class="ts-subhead">Detailed Examination Syllabus</div>
        <div class="ts-syllabus-list">${unitsHtml}</div>
      </div>
      <div class="ts-modal-footer-actions">
        <a href="test-series-detail.html?series=${encodeURIComponent(pkg.slug)}" class="btn-outline" style="justify-content:center;">View Test Schedule</a>
        <button type="button" class="btn-primary" style="background:${pkg.gradient}; justify-content:center;" onclick="${enrolled ? `window.location.href='test-series-detail.html?series=${encodeURIComponent(pkg.slug)}'` : `TestSeriesUI.handleEnrollClick('${pkg.slug}')`}">
          ${primaryCtaLabel}
        </button>
      </div>
    `;

    renderModalShell(`${pkg.title} — Syllabus`, pkg.examination, bodyHtml, pkg.gradient);
  }

  // ══════════════════════════════════════════
  // ENROLLMENT & SERVER-VERIFIED CHECKOUT FLOW
  // ══════════════════════════════════════════
  function handleEnrollClick(packageSlug) {
    const mgr = tsMgr();
    const pkg = mgr.getPackageBySlug(packageSlug);
    if (!pkg) return;

    const user = mgr.getCurrentUser() || { name: 'Guest Student', email: 'guest@physicsacademy.online', role: 'guest' };

    if (mgr.isUserEnrolled(pkg.slug, user.email)) {
      if (typeof global.showToast === 'function') {
        global.showToast(`You are already enrolled in ${pkg.title}. Opening your test series.`, 'info');
      }
      window.location.href = `test-series-detail.html?series=${encodeURIComponent(pkg.slug)}`;
      return;
    }

    executeGatewayCheckout(pkg.slug);
  }

  function openCheckoutModal(pkg, user) {
    const mgr = tsMgr();
    const diag = typeof global.getGatewayDiagnostics === 'function'
      ? global.getGatewayDiagnostics()
      : { isPaymentConfigured: false, missing: ['RAZORPAY_KEY_ID', 'PAYMENT_API_BASE_URL', 'SUPABASE_URL', 'SUPABASE_ANON_KEY'] };

    const gatewayNotice = !diag.isPaymentConfigured
      ? `<div class="ts-gateway-warning" role="alert">
          <div class="ts-gw-title">Payment Gateway &amp; Server Verification Not Configured</div>
          <p>Paid test series access is enforced strictly via server-side signature verification and database enrollment records. Because live Razorpay &amp; backend verification credentials are not configured in this static deployment, checkout cannot proceed and paid tests will remain locked.</p>
          <div class="ts-gw-missing">
            <strong>Missing Configuration:</strong>
            <ul>${diag.missing.map((m) => `<li><code>${mgr.escapeHtml(m)}</code></li>`).join('')}
            <li>Server secrets: <code>RAZORPAY_KEY_SECRET</code> &amp; <code>SUPABASE_SERVICE_KEY</code></li></ul>
          </div>
          <p class="ts-gw-foot">Once configured via <code>js/platform-config.js</code> and deployed API routes (<code>/api/create-order</code>, <code>/api/verify-payment</code>), students can complete UPI, card or netbanking payments seamlessly and unlock this package automatically.</p>
        </div>`
      : `<div class="ts-gateway-ready">
          <div class="ts-gw-title" style="color:#065F46;">Secure Server-Verified Razorpay Checkout Ready</div>
          <p>Supported payment methods: UPI, Credit/Debit Cards, NetBanking &amp; Wallets via Razorpay. Enrollment unlocks immediately after HMAC-SHA256 server signature verification.</p>
        </div>`;

    const bodyHtml = `
      <div class="ts-checkout-summary">
        <div class="ts-cs-row"><span>Package</span><strong>${mgr.escapeHtml(pkg.title)}</strong></div>
        <div class="ts-cs-row"><span>Examination</span><strong>${mgr.escapeHtml(pkg.examination)}</strong></div>
        <div class="ts-cs-row"><span>Included Tests</span><strong>${pkg.totalTests} Complete Online CBT Tests</strong></div>
        <div class="ts-cs-row"><span>Student Account</span><strong>${mgr.escapeHtml(user.name)} (${mgr.escapeHtml(user.email)})</strong></div>
        <div class="ts-cs-row"><span>Validity</span><strong>${mgr.escapeHtml(pkg.validity)}</strong></div>
        <div class="ts-cs-total">
          <span>Complete Package Price (One-Time)</span>
          <strong>&#8377;${pkg.priceInr} INR</strong>
        </div>
      </div>

      ${gatewayNotice}

      <div id="tsCheckoutStatusBox"></div>

      <div class="ts-modal-footer-actions">
        <button type="button" class="btn-outline" onclick="TestSeriesUI.closeModal()">Cancel</button>
        <button type="button" id="tsProceedPayBtn" class="btn-primary" style="background:${pkg.gradient}; ${!diag.isPaymentConfigured ? 'opacity:0.65;' : ''}"
          onclick="TestSeriesUI.executeGatewayCheckout('${mgr.escapeHtml(pkg.slug)}')">
          ${diag.isPaymentConfigured ? `Pay &#8377;${pkg.priceInr} via Razorpay` : 'Payment Gateway Configuration Required'}
        </button>
      </div>
    `;

    renderModalShell(`Complete Enrollment — ₹${pkg.priceInr}`, pkg.title, bodyHtml, pkg.gradient);
  }

  let tsCheckoutInFlight = false;

  async function executeGatewayCheckout(packageSlug) {
    const mgr = tsMgr();
    const pkg = mgr.getPackageBySlug(packageSlug);
    const user = mgr.getCurrentUser() || { name: 'Guest Student', email: 'guest@physicsacademy.online', role: 'guest' };
    const statusBox = document.getElementById('tsCheckoutStatusBox');
    if (!pkg || tsCheckoutInFlight) return;

    if (mgr.isUserEnrolled(pkg.slug, user.email)) {
      if (statusBox) statusBox.innerHTML = '<div class="ts-gateway-ready">Package already purchased. Duplicate payment blocked.</div>';
      if (typeof global.showToast === 'function') global.showToast('You already have lifetime access to this package.', 'info');
      window.location.href = `test-series-detail.html?series=${encodeURIComponent(pkg.slug)}`;
      return;
    }

    const diag = typeof global.getGatewayDiagnostics === 'function' ? global.getGatewayDiagnostics() : { isPaymentConfigured: false };
    const cfg = global.PA_PLATFORM_CONFIG || {};
    if (!diag.isPaymentConfigured || typeof global.Razorpay !== 'function') {
      const reason = !diag.isPaymentConfigured
        ? `Cannot initiate checkout: ${diag.missing.join(', ')} missing.`
        : 'Razorpay Checkout SDK script (checkout.razorpay.com/v1/checkout.js) failed to load. Please refresh and retry.';
      if (statusBox) {
        statusBox.innerHTML = `<div class="ts-gateway-warning" style="margin-top:12px;"><strong>Checkout Blocked:</strong> ${mgr.escapeHtml(reason)}</div>`;
      }
      if (typeof global.showToast === 'function') {
        global.showToast(reason, 'error');
      }
      return;
    }

    const triggerBtns = Array.from(document.querySelectorAll(`button[data-ts-enroll="${pkg.slug}"]`));
    const savedLabels = triggerBtns.map((b) => b.innerHTML);
    const setBtnsBusy = (busy, label) => {
      tsCheckoutInFlight = busy;
      triggerBtns.forEach((b, i) => {
        b.disabled = busy;
        b.innerHTML = busy ? label : savedLabels[i];
      });
    };

    setBtnsBusy(true, 'Opening Razorpay...');
    if (typeof global.showToast === 'function') {
      global.showToast(`Opening secure ₹${pkg.priceInr} Razorpay Checkout for ${pkg.title}...`, 'info');
    }

    let paymentCompleted = false;
    try {
      const apiSlug = pkg.razorpayPackageId || pkg.slug;
      if (statusBox) statusBox.innerHTML = '<div class="ts-gateway-ready">Creating verified payment order...</div>';
      const apiBase = cfg.paymentApiBaseUrl || global.location.origin;
      const createRes = await fetch(`${apiBase}${cfg.endpoints.createOrder}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageSlug: apiSlug, productType: 'test-series' })
      });
      const orderData = await createRes.json().catch(() => ({}));
      if (!createRes.ok || !orderData.orderId) {
        throw new Error(orderData.error || 'Could not create order on server.');
      }
      const expectedPaise = Math.round(Number(pkg.priceInr || 69) * 100);
      if (Number(orderData.amount) !== expectedPaise || String(orderData.currency || 'INR').toUpperCase() !== 'INR') {
        throw new Error(`Order amount mismatch (expected ₹${pkg.priceInr}, got ₹${(Number(orderData.amount || 0) / 100).toFixed(2)}).`);
      }

      const rzp = new global.Razorpay({
        key: orderData.keyId || cfg.razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'Physics Academy',
        description: `${pkg.title} (${pkg.totalTests} Tests)`,
        order_id: orderData.orderId,
        modal: {
          ondismiss: function () {
            if (paymentCompleted) return;
            setBtnsBusy(false);
            if (statusBox) {
              statusBox.innerHTML = '<div class="ts-gateway-warning" style="margin-top:12px;"><strong>Payment Cancelled.</strong> Your Test Series remains locked.</div>';
            }
            if (typeof global.showToast === 'function') {
              global.showToast('Payment Cancelled. Your Test Series Remains Locked.', 'info');
            }
          }
        },
        handler: async function (response) {
          paymentCompleted = true;
          if (typeof global.showToast === 'function') {
            global.showToast('Verifying payment securely with server...', 'info');
          }
          try {
            const verifyRes = await fetch(`${apiBase}${cfg.endpoints.verifyPayment}`, {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                packageSlug: pkg.razorpayPackageId || pkg.slug,
                productType: 'test-series'
              })
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (verifyRes.status === 202 && verifyData.pending) {
              setBtnsBusy(false);
              if (statusBox) {
                statusBox.innerHTML = `<div class="ts-gateway-warning" style="margin-top:12px;"><strong>Payment verification is pending.</strong> Please check your payment status or use Restore Purchase before making another payment.<br/>Payment ID: <code>${mgr.escapeHtml(response.razorpay_payment_id)}</code></div>`;
              }
              if (typeof global.showToast === 'function') {
                global.showToast('Payment verification is pending. Please check your payment status or use Restore Purchase before making another payment.', 'info');
              }
              return;
            }
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || 'Server payment verification failed.');
            }
            if (global.PurchaseStore) {
              const list = Array.isArray(verifyData.purchases) && verifyData.purchases.length ? verifyData.purchases : (verifyData.purchase ? [verifyData.purchase] : [{
                package_id: pkg.slug,
                package_name: pkg.title,
                package_type: 'test-series',
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                amount: expectedPaise,
                currency: 'INR',
                access_code: verifyData.accessCode,
                server_verified: true
              }]);
              global.PurchaseStore.saveVerifiedPurchases(list, verifyData.accessToken);
            }
            mgr.recordVerifiedEnrollment({
              id: verifyData.accessCode || response.razorpay_payment_id,
              packageSlug: pkg.slug,
              userEmail: user.email,
              userName: user.name,
              amountPaidInr: Number(pkg.priceInr || 69),
              paymentOrderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              verificationSource: 'server',
              verifiedByServerOrAdmin: true,
              expiresAt: null
            });
            const destUrl = `test-series-detail.html?series=${encodeURIComponent(pkg.slug)}`;
            if (statusBox) {
              statusBox.innerHTML = `<div class="ts-gateway-ready" style="padding:14px;">
                <div style="font-weight:800; color:#065F46; margin-bottom:6px;">Payment Successful!</div>
                <p style="margin:0 0 8px;">Your <strong>${mgr.escapeHtml(pkg.title)}</strong> package has been unlocked successfully. You now have <strong>lifetime access</strong> to all ${pkg.totalTests} Test Series. No additional payment is required.<br/>Payment ID: <code>${mgr.escapeHtml(response.razorpay_payment_id)}</code> &middot; Access Code: <code>${mgr.escapeHtml(verifyData.accessCode || response.razorpay_payment_id)}</code></p>
                <a href="${destUrl}" class="btn-primary" style="display:inline-block; padding:7px 14px; font-size:0.85rem; background:linear-gradient(135deg,#059669,#10B981); color:#FFFFFF;">Access All ${pkg.totalTests} Tests &rarr;</a>
              </div>`;
            }
            if (typeof global.showToast === 'function') {
              global.showToast(`Payment Successful! Lifetime access unlocked for all ${pkg.totalTests} tests.`, 'success');
            }
            tsCheckoutInFlight = false;
            setTimeout(() => { window.location.href = destUrl; }, 1600);
          } catch (vErr) {
            setBtnsBusy(false);
            if (statusBox) {
              statusBox.innerHTML = `<div class="ts-gateway-warning"><strong>Verification Error:</strong> ${mgr.escapeHtml(vErr.message)}<br/>Save Payment ID: <code>${mgr.escapeHtml(response.razorpay_payment_id || '')}</code> — do not pay again. Use Restore Purchase if debited.</div>`;
            }
            if (typeof global.showToast === 'function') {
              global.showToast(vErr.message || 'Payment verification failed.', 'error');
            }
          }
        }
      });

      rzp.on('payment.failed', function (resp) {
        if (paymentCompleted) return;
        setBtnsBusy(false);
        const reason = (resp && resp.error && (resp.error.description || resp.error.reason)) || 'Transaction was declined.';
        if (statusBox) {
          statusBox.innerHTML = `<div class="ts-gateway-warning" style="margin-top:12px;"><strong>Payment Unsuccessful. Your package remains locked. Please try again.</strong><br/>${mgr.escapeHtml(reason)}</div>`;
        }
        if (typeof global.showToast === 'function') {
          global.showToast('Payment Unsuccessful. Your package remains locked. Please try again.', 'error');
        }
      });

      rzp.open();
    } catch (err) {
      setBtnsBusy(false);
      if (statusBox) {
        statusBox.innerHTML = `<div class="ts-gateway-warning" style="margin-top:12px;"><strong>Order Failed:</strong> ${mgr.escapeHtml(err.message)}</div>`;
      }
      if (typeof global.showToast === 'function') {
        global.showToast(err.message || 'Could not open Razorpay Checkout.', 'error');
      }
    }
  }

  // ══════════════════════════════════════════
  // INTERACTIVE SVG ANALYTICS CHARTS
  // ══════════════════════════════════════════
  function buildAccuracyDonutSvg(correct, incorrect, unattempted) {
    const total = Math.max(1, correct + incorrect + unattempted);
    const cPct = (correct / total) * 100;
    const iPct = (incorrect / total) * 100;
    const uPct = (unattempted / total) * 100;
    const r = 42;
    const circ = 2 * Math.PI * r;
    const cLen = (cPct / 100) * circ;
    const iLen = (iPct / 100) * circ;
    const uLen = (uPct / 100) * circ;

    return `
      <div class="ts-chart-card">
        <div class="ts-chart-title">Question Outcome Breakdown</div>
        <div class="ts-donut-wrap">
          <svg viewBox="0 0 120 120" width="136" height="136" aria-label="Correct, Incorrect and Unattempted chart">
            <circle cx="60" cy="60" r="${r}" fill="none" stroke="#E2E8F0" stroke-width="14"/>
            <circle cx="60" cy="60" r="${r}" fill="none" stroke="#10B981" stroke-width="14"
              stroke-dasharray="${cLen.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="0" transform="rotate(-90 60 60)">
              <title>Correct: ${correct} (${cPct.toFixed(1)}%)</title>
            </circle>
            <circle cx="60" cy="60" r="${r}" fill="none" stroke="#EF4444" stroke-width="14"
              stroke-dasharray="${iLen.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-cLen).toFixed(2)}" transform="rotate(-90 60 60)">
              <title>Incorrect: ${incorrect} (${iPct.toFixed(1)}%)</title>
            </circle>
            <circle cx="60" cy="60" r="${r}" fill="none" stroke="#94A3B8" stroke-width="14"
              stroke-dasharray="${uLen.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-(cLen + iLen)).toFixed(2)}" transform="rotate(-90 60 60)">
              <title>Unattempted: ${unattempted} (${uPct.toFixed(1)}%)</title>
            </circle>
            <text x="60" y="57" text-anchor="middle" font-size="14" font-weight="800" fill="#0F172A">${total}</text>
            <text x="60" y="72" text-anchor="middle" font-size="9" font-weight="600" fill="#64748B">QUESTIONS</text>
          </svg>
          <div class="ts-chart-legend">
            <div><span class="ts-dot" style="background:#10B981;"></span>Correct: <strong>${correct}</strong></div>
            <div><span class="ts-dot" style="background:#EF4444;"></span>Incorrect: <strong>${incorrect}</strong></div>
            <div><span class="ts-dot" style="background:#94A3B8;"></span>Unattempted: <strong>${unattempted}</strong></div>
          </div>
        </div>
      </div>`;
  }

  function buildHorizontalBarsCard(title, rows, valueKey, suffix, maxValOverride) {
    const mgr = tsMgr();
    if (!rows || !rows.length) {
      return `<div class="ts-chart-card"><div class="ts-chart-title">${mgr.escapeHtml(title)}</div><p class="ts-muted">No topic breakdown recorded.</p></div>`;
    }
    const maxV = maxValOverride || Math.max(1, ...rows.map((r) => Math.max(Number(r.maxMarks || 0), Number(r[valueKey] || 0))));
    const barsHtml = rows.map((r) => {
      const val = Number(r[valueKey] || 0);
      const den = maxValOverride || Number(r.maxMarks || maxV) || 1;
      const wPct = Math.max(0, Math.min(100, (val / den) * 100));
      const color = val / den >= 0.7 ? '#10B981' : (val / den >= 0.4 ? '#F59E0B' : '#EF4444');
      return `
        <div class="ts-hbar-row" title="${mgr.escapeHtml(r.name)}: ${val}${suffix}">
          <div class="ts-hbar-head">
            <span>${mgr.escapeHtml(r.name)}</span>
            <strong>${val}${suffix}${!maxValOverride && r.maxMarks ? ' / ' + r.maxMarks : ''}</strong>
          </div>
          <div class="ts-hbar-track">
            <div class="ts-hbar-fill" style="width:${wPct.toFixed(1)}%; background:${color};"></div>
          </div>
        </div>`;
    }).join('');
    return `<div class="ts-chart-card"><div class="ts-chart-title">${mgr.escapeHtml(title)}</div>${barsHtml}</div>`;
  }

  function buildTimePerQuestionSvg(perQuestion) {
    const mgr = tsMgr();
    if (!perQuestion || !perQuestion.length) return '';
    const maxSec = Math.max(10, ...perQuestion.map((q) => Number(q.timeSpentSec || 0)));
    const visible = perQuestion.slice(0, 40);
    const colW = Math.max(12, Math.floor(320 / visible.length));
    const width = Math.max(300, visible.length * colW + 24);
    const bars = visible.map((q, idx) => {
      const s = Number(q.timeSpentSec || 0);
      const h = Math.max(4, Math.round((s / maxSec) * 86));
      const x = 14 + idx * colW;
      const y = 100 - h;
      const fill = q.status === 'correct' ? '#10B981' : (q.status === 'incorrect' ? '#EF4444' : '#94A3B8');
      return `<g>
        <rect x="${x}" y="${y}" width="${Math.max(6, colW - 4)}" height="${h}" rx="2" fill="${fill}">
          <title>Q${q.number}: ${s}s (${q.status})</title>
        </rect>
        ${visible.length <= 20 || idx % 5 === 0 ? `<text x="${x + Math.max(3, (colW - 4) / 2)}" y="114" font-size="8" text-anchor="middle" fill="#64748B">Q${q.number}</text>` : ''}
      </g>`;
    }).join('');

    return `
      <div class="ts-chart-card">
        <div class="ts-chart-title">Time Spent Per Question (Seconds)</div>
        <div style="overflow-x:auto;">
          <svg viewBox="0 0 ${width} 122" style="width:100%; min-width:260px; height:132px;">
            <line x1="10" y1="100" x2="${width - 8}" y2="100" stroke="#CBD5E1" stroke-width="1"/>
            ${bars}
          </svg>
        </div>
        <div class="ts-chart-note">Hover bars for per-question seconds (${mgr.escapeHtml(String(perQuestion.length))} questions).</div>
      </div>`;
  }

  function buildProgressionLineSvg(title, series, color, suffix) {
    const mgr = tsMgr();
    if (!series || series.length === 0) return '';
    const w = 300;
    const h = 110;
    const padX = 24;
    const padY = 16;
    const minV = Math.min(0, ...series.map((s) => s.value));
    const maxV = Math.max(10, ...series.map((s) => s.value));
    const span = Math.max(1, maxV - minV);
    const pts = series.map((s, idx) => {
      const x = series.length === 1 ? w / 2 : padX + (idx / (series.length - 1)) * (w - padX * 2);
      const y = h - padY - ((s.value - minV) / span) * (h - padY * 2);
      return { x, y, label: s.label, value: s.value };
    });
    const polyline = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const dots = pts.map((p) => `
      <g>
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${color}" stroke="#FFFFFF" stroke-width="2">
          <title>${mgr.escapeHtml(p.label)}: ${p.value}${suffix}</title>
        </circle>
        <text x="${p.x.toFixed(1)}" y="${Math.max(11, p.y - 8).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1E293B">${p.value}${suffix}</text>
        <text x="${p.x.toFixed(1)}" y="${h - 2}" text-anchor="middle" font-size="8" fill="#64748B">${mgr.escapeHtml(p.label)}</text>
      </g>`).join('');

    return `
      <div class="ts-chart-card">
        <div class="ts-chart-title">${mgr.escapeHtml(title)}</div>
        <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:130px;">
          <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="#CBD5E1" stroke-width="1"/>
          ${pts.length > 1 ? `<polyline fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polyline}"/>` : ''}
          ${dots}
        </svg>
      </div>`;
  }

  function renderAnalyticsDashboardHtml(attempt, previousAttemptsForUser) {
    const mgr = tsMgr();
    const prevList = (previousAttemptsForUser || []).slice().reverse(); // oldest -> newest
    const slotHistory = prevList.filter((a) => a.slotId === attempt.slotId);
    const compPrev = slotHistory.length >= 2 ? slotHistory[slotHistory.length - 2] : (prevList.length >= 2 ? prevList[prevList.length - 2] : null);

    const scoreSeries = prevList.slice(-8).map((a, idx) => ({
      label: a.slotId === attempt.slotId ? `#${a.attemptNumber}` : `T${idx + 1}`,
      value: Number(a.score || 0)
    }));
    const accSeries = prevList.slice(-8).map((a, idx) => ({
      label: a.slotId === attempt.slotId ? `#${a.attemptNumber}` : `T${idx + 1}`,
      value: Number(a.accuracy || 0)
    }));

    // Subject marks aggregated from topicBreakdown
    const subjMap = {};
    (attempt.topicBreakdown || []).forEach((t) => {
      const s = t.subject || t.name || 'Physics';
      if (!subjMap[s]) subjMap[s] = { name: s, marksObtained: 0, maxMarks: 0 };
      subjMap[s].marksObtained += Number(t.marksObtained || 0);
      subjMap[s].maxMarks += Number(t.maxMarks || 0);
    });
    const subjectRows = Object.values(subjMap).map((s) => ({
      name: s.name,
      marksObtained: Number(s.marksObtained.toFixed(2)),
      maxMarks: Number(s.maxMarks.toFixed(2))
    }));

    const diffHtml = (attempt.difficultyBreakdown || []).map((d) => `
      <div class="ts-diff-row">
        <span>${mgr.escapeHtml(d.name)}</span>
        <span>${d.correct}/${d.total} correct</span>
        <span>${d.accuracy}% acc</span>
        <strong>${d.marksObtained} / ${d.maxMarks}</strong>
      </div>`).join('');

    const secKpisHtml = (attempt.sectionBreakdown || []).map((s) => `
      <div class="ts-kpi-box"><span>${mgr.escapeHtml(s.name)} Score</span><strong>${Number(s.marksObtained || 0).toFixed(2)} / ${Number(s.maxMarks || 0).toFixed(0)}</strong></div>`).join('');

    const remSec = attempt.remainingTimeSec !== undefined
      ? Math.max(0, Number(attempt.remainingTimeSec))
      : null;

    const qTypeRows = Array.isArray(attempt.questionTypeBreakdown) && attempt.questionTypeBreakdown.length
      ? attempt.questionTypeBreakdown
      : (() => {
          const m = {};
          (attempt.perQuestion || []).forEach((q) => {
            const t = String(q.type || 'MCQ').toUpperCase();
            if (!m[t]) m[t] = { name: t, correct: 0, incorrect: 0, unattempted: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0 };
            m[t].total++;
            m[t].maxMarks += Number(q.maxMarks || 0);
            if (q.status === 'correct') { m[t].correct++; m[t].attempted++; }
            else if (q.status === 'incorrect') { m[t].incorrect++; m[t].attempted++; }
            else { m[t].unattempted++; }
            m[t].marksObtained += Number(q.marksObtained || 0);
          });
          return Object.values(m).map((x) => Object.assign(x, {
            accuracy: x.attempted > 0 ? Number(((x.correct / x.attempted) * 100).toFixed(1)) : 0,
            marksObtained: Number(x.marksObtained.toFixed(2)),
            maxMarks: Number(x.maxMarks.toFixed(2))
          }));
        })();

    const qTypeHtml = qTypeRows.map((qt) => `
      <div class="ts-diff-row">
        <span><strong>${mgr.escapeHtml(qt.name)}</strong> (${qt.total} Qs)</span>
        <span>${qt.correct} &#10003; / ${qt.incorrect} &#10007; / ${qt.unattempted} skip</span>
        <span>${qt.accuracy}% acc</span>
        <strong>${qt.marksObtained} / ${qt.maxMarks}</strong>
      </div>`).join('');

    const historyRowsHtml = slotHistory.length > 0
      ? slotHistory.slice().reverse().map((ha) => `
        <div class="ts-diff-row">
          <span>Attempt #${ha.attemptNumber} &middot; ${mgr.escapeHtml(ha.dateLabel || '')}</span>
          <span>${ha.correct}&#10003; / ${ha.incorrect}&#10007; / ${ha.unattempted} skip</span>
          <span>${ha.accuracy}% acc</span>
          <strong>${Number(ha.score || 0).toFixed(2)} / ${Number(ha.maxMarks || 0).toFixed(0)}</strong>
        </div>`).join('')
      : '';

    const comparisonHtml = compPrev
      ? (() => {
          const sDelta = Number((attempt.score - compPrev.score).toFixed(2));
          const aDelta = Number((attempt.accuracy - compPrev.accuracy).toFixed(1));
          return `<div class="ts-comp-banner">
            <strong>Improvement vs Previous Attempt (${mgr.escapeHtml(compPrev.dateLabel || '')}):</strong>
            Score delta <span style="color:${sDelta >= 0 ? '#059669' : '#DC2626'}; font-weight:700;">${sDelta >= 0 ? '+' : ''}${sDelta}</span> &middot;
            Accuracy delta <span style="color:${aDelta >= 0 ? '#059669' : '#DC2626'}; font-weight:700;">${aDelta >= 0 ? '+' : ''}${aDelta}%</span>
          </div>`;
        })()
      : '<div class="ts-comp-banner">First recorded attempt for comparison. Attempt another test or reattempt to track score &amp; accuracy progression.</div>';

    return `
      <div class="ts-analytics-wrap">
        <div class="ts-kpi-grid-ext">
          <div class="ts-kpi-box"><span>Total Score</span><strong>${Number(attempt.score || 0).toFixed(2)} / ${attempt.maxMarks}</strong></div>
          <div class="ts-kpi-box"><span>Marks Percentage</span><strong style="color:#1D4ED8;">${Number(attempt.maxMarks > 0 ? (attempt.score / attempt.maxMarks) * 100 : 0).toFixed(2)}%</strong></div>
          ${secKpisHtml}
          <div class="ts-kpi-box"><span>Positive Marks</span><strong style="color:#059669;">+${Number(attempt.positiveMarks || 0).toFixed(2)}</strong></div>
          <div class="ts-kpi-box"><span>Negative Marks</span><strong style="color:#DC2626;">&minus;${Number(attempt.negativeMarks || 0).toFixed(2)}</strong></div>
          <div class="ts-kpi-box"><span>Accuracy</span><strong>${attempt.accuracy}%</strong></div>
          <div class="ts-kpi-box"><span>Correct / Incorrect / Unattempted</span><strong>${attempt.correct} / ${attempt.incorrect} / ${attempt.unattempted}</strong></div>
          <div class="ts-kpi-box"><span>Time Taken / Avg per Q</span><strong>${mgr.formatDurationMMSS(attempt.timeTakenSec)} (${attempt.avgTimePerQuestionSec}s)</strong></div>
          ${remSec !== null ? `<div class="ts-kpi-box"><span>Remaining Time</span><strong>${mgr.formatDurationMMSS(remSec)}</strong></div>` : ''}
        </div>

        ${comparisonHtml}

        <div class="ts-strengths-row">
          <div class="ts-strength-card">
            <div class="ts-subhead" style="color:#059669;">Strong Topics (&ge; 70% Accuracy)</div>
            <div>${(attempt.strongTopics && attempt.strongTopics.length) ? attempt.strongTopics.map((t) => `<span class="ts-badge-strong">${mgr.escapeHtml(t)}</span>`).join('') : '<span class="ts-muted">None identified above 70% in this attempt yet.</span>'}</div>
          </div>
          <div class="ts-strength-card">
            <div class="ts-subhead" style="color:#DC2626;">Weak Topics (&lt; 50% Accuracy)</div>
            <div>${(attempt.weakTopics && attempt.weakTopics.length) ? attempt.weakTopics.map((t) => `<span class="ts-badge-weak">${mgr.escapeHtml(t)}</span>`).join('') : '<span class="ts-muted">No weak topics below 50% flagged in this attempt.</span>'}</div>
          </div>
        </div>

        <div class="ts-charts-grid">
          ${buildAccuracyDonutSvg(attempt.correct, attempt.incorrect, attempt.unattempted)}
          ${buildHorizontalBarsCard('Topic-Wise Accuracy (%)', attempt.topicBreakdown || [], 'accuracy', '%', 100)}
          ${buildHorizontalBarsCard('Subject-Wise Marks', subjectRows, 'marksObtained', '', null)}
          ${buildTimePerQuestionSvg(attempt.perQuestion || [])}
          ${buildProgressionLineSvg('Test Score Progression', scoreSeries, '#2563EB', '')}
          ${buildProgressionLineSvg('Accuracy Progression (%)', accSeries, '#10B981', '%')}
        </div>

        ${qTypeHtml ? `
          <div class="ts-chart-card" style="margin-top:14px;">
            <div class="ts-chart-title">Question-Type Performance (MCQ / MSQ / NAT)</div>
            <div class="ts-diff-list">${qTypeHtml}</div>
          </div>` : ''}

        ${(attempt.difficultyBreakdown && attempt.difficultyBreakdown.length) ? `
          <div class="ts-chart-card" style="margin-top:14px;">
            <div class="ts-chart-title">Difficulty-Wise Analysis</div>
            <div class="ts-diff-list">${diffHtml}</div>
          </div>` : ''}

        ${historyRowsHtml ? `
          <div class="ts-chart-card" style="margin-top:14px;">
            <div class="ts-chart-title">Previous Attempt History (${slotHistory.length} Attempt${slotHistory.length === 1 ? '' : 's'})</div>
            <div class="ts-diff-list">${historyRowsHtml}</div>
          </div>` : ''}

        <div class="ts-percentile-note">
          Percentile, rank and leaderboard are displayed only when sufficient verified multi-student attempt records exist on the server cohort database.
        </div>
      </div>
    `;
  }

  // ══════════════════════════════════════════
  // DETAILED POST-SUBMISSION SOLUTION REVIEW
  // ══════════════════════════════════════════
  function renderSolutionReviewHtml(attempt, containerId) {
    const mgr = tsMgr();
    const list = attempt.perQuestion || [];
    if (!list.length) return '<p class="ts-muted">No question items recorded for this attempt.</p>';

    const cardsHtml = list.map((d) => {
      const badgeCls = d.status === 'correct' ? 'ts-rev-ok' : (d.status === 'incorrect' ? 'ts-rev-bad' : 'ts-rev-skip');
      const statusText = d.status === 'correct' ? 'Correct' : (d.status === 'incorrect' ? 'Incorrect' : 'Unattempted');
      const deltaStr = d.marksObtained > 0 ? `+${d.marksObtained}` : String(d.marksObtained);
      const qImg = mgr.sanitizeAssetUrl(d.questionDiagramUrl);
      const sImg = mgr.sanitizeAssetUrl(d.solutionDiagramUrl);

      const inlineMath = (txt) => mgr.formatMathHtml(txt === undefined || txt === null ? '' : String(txt)).replace(/^<p>([\s\S]*)<\/p>$/, '$1');
      let optionsHtml = '';
      if (d.type !== 'NAT' && Array.isArray(d.options) && d.options.length) {
        const letters = ['A', 'B', 'C', 'D'];
        const hasValidCorrIdx = d.correctIndex !== undefined && d.correctIndex !== null && d.correctIndex !== '' && Number.isInteger(Number(d.correctIndex));
        optionsHtml = `<div class="ts-rev-options">${d.options.map((opt, oi) => {
          const isCorrOpt = d.type === 'MSQ'
            ? (Array.isArray(d.correctIndices) && d.correctIndices.map(Number).includes(oi))
            : (hasValidCorrIdx && Number(d.correctIndex) === oi);
          const isSelOpt = d.type === 'MSQ'
            ? (Array.isArray(d.selectedResponse) && d.selectedResponse.map(Number).includes(oi))
            : (d.selectedResponse !== undefined && d.selectedResponse !== null && d.selectedResponse !== '' && Number(d.selectedResponse) === oi);

          let cls = 'ts-rev-opt';
          if (isCorrOpt) cls += ' is-correct';
          else if (isSelOpt) cls += ' is-wrong';

          let tagsHtml = '';
          if (isCorrOpt && isSelOpt) {
            tagsHtml = '<span class="ts-rev-tag mine">Your Answer</span><span class="ts-rev-tag ok">Correct Answer</span>';
          } else if (isCorrOpt) {
            tagsHtml = '<span class="ts-rev-tag ok">Correct Answer</span>';
          } else if (isSelOpt) {
            tagsHtml = '<span class="ts-rev-tag bad">Your Answer</span>';
          }

          return `<div class="${cls}">
            <span class="ts-rev-opt-lbl">(${letters[oi]})</span>
            <div class="ts-rev-opt-body">${inlineMath(opt)}</div>
            <div class="ts-rev-tags">${tagsHtml}</div>
          </div>`;
        }).join('')}</div>`;
      }

      return `
        <div class="ts-sol-item" data-rev-status="${d.status}">
          <div class="ts-sol-head">
            <div class="ts-sol-meta">
              <strong>Q${d.number}.</strong>
              <span class="ts-pill">${mgr.escapeHtml(d.type)}</span>
              <span class="ts-pill">${mgr.escapeHtml(d.topic || d.subject)}</span>
              <span class="ts-rev-badge ${badgeCls}">${statusText}</span>
            </div>
            <div class="ts-sol-scores">
              <span>Time: <strong>${d.timeSpentSec}s</strong></span>
              <span>Marks: <strong>${deltaStr} / ${d.maxMarks}</strong></span>
            </div>
          </div>

          <div class="ts-sol-stem">${mgr.formatMathHtml(d.question)}</div>
          ${qImg ? `<div class="ts-diagram-box"><img src="${mgr.escapeHtml(qImg)}" alt="Question ${d.number} illustration"/></div>` : ''}
          ${optionsHtml}

          <div class="ts-sol-answer-strip">
            <div>Your Response: <strong>${inlineMath(d.selectedDisplay)}</strong></div>
            <div>Correct Answer: <strong style="color:#059669;">${inlineMath(d.correctDisplay)}</strong></div>
          </div>

          <div class="ts-sol-explanation">
            ${d.conceptualExplanation ? `<div class="ts-sol-block"><strong>Conceptual Explanation</strong>${mgr.formatMathHtml(d.conceptualExplanation)}</div>` : ''}
            ${d.relevantFormulas ? `<div class="ts-sol-block"><strong>Relevant Formulas</strong>${mgr.formatMathHtml(d.relevantFormulas)}</div>` : ''}
            ${d.stepwiseSolution ? `<div class="ts-sol-block"><strong>Stepwise Mathematical Solution</strong>${mgr.formatMathHtml(d.stepwiseSolution)}</div>` : ''}
            ${sImg ? `<div class="ts-diagram-box"><img src="${mgr.escapeHtml(sImg)}" alt="Solution ${d.number} diagram"/></div>` : ''}
            ${(!d.conceptualExplanation && !d.relevantFormulas && !d.stepwiseSolution)
              ? '<div class="ts-muted">No written explanation was attached by the author for this question yet.</div>' : ''}
          </div>
        </div>`;
    }).join('');

    return `
      <div class="ts-sol-review-wrap" id="${containerId || 'tsSolutionReviewRoot'}">
        <div class="ts-rev-filters">
          <button type="button" class="ts-filter-chip active" onclick="TestSeriesUI.filterReviewCards(this, 'all')">All (${list.length})</button>
          <button type="button" class="ts-filter-chip" onclick="TestSeriesUI.filterReviewCards(this, 'correct')">Correct (${attempt.correct})</button>
          <button type="button" class="ts-filter-chip" onclick="TestSeriesUI.filterReviewCards(this, 'incorrect')">Incorrect (${attempt.incorrect})</button>
          <button type="button" class="ts-filter-chip" onclick="TestSeriesUI.filterReviewCards(this, 'unattempted')">Unattempted (${attempt.unattempted})</button>
        </div>
        <div class="ts-sol-list">${cardsHtml}</div>
      </div>`;
  }

  function filterReviewCards(btn, status) {
    const wrap = btn ? btn.closest('.ts-sol-review-wrap') : document;
    if (!wrap) return;
    wrap.querySelectorAll('.ts-filter-chip').forEach((b) => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    wrap.querySelectorAll('.ts-sol-item').forEach((card) => {
      const st = card.getAttribute('data-rev-status');
      card.style.display = (status === 'all' || st === status) ? 'block' : 'none';
    });
  }

  function openAttemptReportModal(attemptId) {
    const mgr = tsMgr();
    const attempt = mgr.getAttemptById(attemptId);
    if (!attempt) return;
    const allForUser = mgr.getUserAttempts(attempt.userEmail);
    const html = `
      <div class="ts-report-tabs">
        <button type="button" class="ts-filter-chip active" onclick="TestSeriesUI.switchReportTab(this, 'analytics')">Performance Analysis &amp; Charts</button>
        <button type="button" class="ts-filter-chip" onclick="TestSeriesUI.switchReportTab(this, 'solutions')">View Detailed Solutions</button>
      </div>
      <div id="tsReportTabAnalytics">${renderAnalyticsDashboardHtml(attempt, allForUser)}</div>
      <div id="tsReportTabSolutions" style="display:none;">${renderSolutionReviewHtml(attempt)}</div>
      <div class="ts-modal-footer-actions" style="margin-top:18px;">
        <a href="online-exam.html?tsSlot=${encodeURIComponent(attempt.slotId)}" class="btn-primary">Reattempt Test</a>
        <button type="button" class="btn-outline" onclick="TestSeriesUI.closeModal()">Close</button>
      </div>
    `;
    renderModalShell(`${attempt.testTitle} — Attempt #${attempt.attemptNumber}`, `${attempt.dateLabel} · Score ${attempt.score}/${attempt.maxMarks}`, html);
  }

  function switchReportTab(btn, which) {
    const parent = btn ? btn.closest('.ts-modal-body') : document;
    if (!parent) return;
    parent.querySelectorAll('.ts-report-tabs .ts-filter-chip').forEach((b) => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const aEl = parent.querySelector('#tsReportTabAnalytics');
    const sEl = parent.querySelector('#tsReportTabSolutions');
    if (aEl) aEl.style.display = which === 'analytics' ? 'block' : 'none';
    if (sEl) sEl.style.display = which === 'solutions' ? 'block' : 'none';
    tsMgr().renderMathInContainer(parent);
  }

  global.TestSeriesUI = {
    closeModal: closeTsModal,
    openSyllabusModal,
    handleEnrollClick,
    openCheckoutModal,
    executeGatewayCheckout,
    renderAnalyticsDashboardHtml,
    renderSolutionReviewHtml,
    filterReviewCards,
    openAttemptReportModal,
    switchReportTab
  };
})(window);
