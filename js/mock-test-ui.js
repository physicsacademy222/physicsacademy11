/**
 * Physics Academy — Full-Length Mock Test Series UI, Poster Graphics, Modals & 7-Chart Analytics
 * Preserves complete separation from Test Series enrollments while reusing KaTeX & visual helpers.
 */
(function (global) {
  'use strict';

  function mtMgr() {
    return global.MockTestManager;
  }

  function closeModal() {
    const root = document.getElementById('paMtModalRoot');
    if (root) root.innerHTML = '';
    document.body.style.overflow = '';
  }

  function renderModalShell(title, subtitle, bodyHtml, themeGrad) {
    let root = document.getElementById('paMtModalRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'paMtModalRoot';
      document.body.appendChild(root);
    }
    document.body.style.overflow = 'hidden';
    root.innerHTML = `
      <div class="ts-modal-backdrop" role="dialog" aria-modal="true" onclick="if(event.target===this)MockTestUI.closeModal()">
        <div class="ts-modal-card">
          <div class="ts-modal-header" style="background:${themeGrad || 'linear-gradient(135deg,#0F172A,#1D4ED8)'};">
            <div>
              <div class="ts-modal-sub">${mtMgr().escapeHtml(subtitle || 'Physics Academy Full-Length Mock Tests')}</div>
              <h3 class="ts-modal-title">${mtMgr().escapeHtml(title)}</h3>
            </div>
            <button type="button" class="ts-modal-close" aria-label="Close modal" onclick="MockTestUI.closeModal()">&times;</button>
          </div>
          <div class="ts-modal-body">${bodyHtml}</div>
        </div>
      </div>`;
    mtMgr().renderMathInContainer(root);
  }

  // Original Physics Academy Poster Artwork: CBT Laptop + Orbital Atom + Waveform Graphics
  function buildPosterIllustrationSvg(pkg) {
    const gold = pkg.goldColor || '#F59E0B';
    return `
      <svg viewBox="0 0 260 120" class="mt-poster-svg" aria-hidden="true" fill="none">
        <!-- Atomic orbitals background -->
        <ellipse cx="48" cy="58" rx="34" ry="12" stroke="rgba(255,255,255,0.28)" stroke-width="1.3" transform="rotate(-28 48 58)"/>
        <ellipse cx="48" cy="58" rx="34" ry="12" stroke="rgba(255,255,255,0.28)" stroke-width="1.3" transform="rotate(32 48 58)"/>
        <circle cx="48" cy="58" r="5" fill="${gold}" opacity="0.8"/>
        <!-- Waveform -->
        <path d="M10 98 Q32 76 54 98 T98 98 T142 98" stroke="rgba(255,255,255,0.24)" stroke-width="1.6"/>
        <!-- Laptop Online CBT Simulator -->
        <rect x="132" y="18" width="104" height="68" rx="7" fill="rgba(15,23,42,0.55)" stroke="rgba(255,255,255,0.72)" stroke-width="1.6"/>
        <rect x="139" y="25" width="90" height="52" rx="4" fill="rgba(255,255,255,0.94)"/>
        <!-- CBT screen mini header & timer -->
        <rect x="139" y="25" width="90" height="10" rx="3" fill="${pkg.accentColor}"/>
        <rect x="205" y="27.5" width="20" height="5" rx="2.5" fill="${gold}"/>
        <!-- Question bars + option bubbles -->
        <rect x="144" y="39" width="52" height="4" rx="2" fill="#1E293B"/>
        <rect x="144" y="46" width="42" height="3.5" rx="1.75" fill="#94A3B8"/>
        <circle cx="147" cy="56" r="2.5" fill="#10B981"/><rect x="152" y="54" width="28" height="3.5" rx="1.5" fill="#475569"/>
        <circle cx="147" cy="64" r="2.5" fill="#CBD5E1"/><rect x="152" y="62" width="24" height="3.5" rx="1.5" fill="#94A3B8"/>
        <!-- Question Palette Mini Matrix -->
        <rect x="200" y="39" width="6" height="6" rx="1.5" fill="#10B981"/>
        <rect x="208" y="39" width="6" height="6" rx="1.5" fill="#10B981"/>
        <rect x="216" y="39" width="6" height="6" rx="1.5" fill="#7C3AED"/>
        <rect x="200" y="47" width="6" height="6" rx="1.5" fill="#EF4444"/>
        <rect x="208" y="47" width="6" height="6" rx="1.5" fill="#94A3B8"/>
        <rect x="216" y="47" width="6" height="6" rx="1.5" fill="#10B981"/>
        <!-- Laptop base -->
        <path d="M122 88 H246 L239 96 H129 Z" fill="rgba(255,255,255,0.88)"/>
      </svg>`;
  }

  function openPatternSyllabusModal(packageSlug) {
    const mgr = mtMgr();
    const pkg = mgr.getPackageBySlug(packageSlug);
    if (!pkg) return;

    const enrolled = mgr.isUserEnrolled(pkg.slug);
    const stats = mgr.getPackageDynamicStats(pkg.slug);
    const unitsHtml = (pkg.syllabus || []).map((u, i) => `
      <div class="ts-syllabus-unit">
        <div class="ts-syllabus-unit-head">
          <span class="ts-unit-num" style="background:rgba(37,99,235,0.1); color:${pkg.accentColor};">${String(i + 1).padStart(2, '0')}</span>
          <strong>${mgr.escapeHtml(u.unit)}</strong>
        </div>
        <div class="ts-syllabus-unit-body">${mgr.formatMathHtml(u.details)}</div>
      </div>
    `).join('');

    const secRulesHtml = (pkg.defaultSections || []).map((sec) => `
      <li><strong>${mgr.escapeHtml(sec.name)}:</strong> +${sec.positiveMarks} / &minus;${sec.negativeMarks}
        ${sec.maxAttemptableQuestions > 0 ? ` &middot; Max Attemptable: ${sec.maxAttemptableQuestions}` : ''}
      </li>`).join('');

    const bodyHtml = `
      <div class="ts-modal-meta-strip">
        <div><span>Examination</span><strong>${mgr.escapeHtml(pkg.examination)}</strong></div>
        <div><span>Mock Count</span><strong>${pkg.totalTests} Full-Length Tests</strong></div>
        <div><span>Package Fee</span><strong>&#8377;${pkg.priceInr} INR</strong></div>
        <div><span>Question Types</span><strong>${mgr.escapeHtml(pkg.questionTypes)}</strong></div>
      </div>
      <div style="margin:14px 0; padding:12px 14px; border-radius:12px; background:#F8FAFC; border:1px solid #E2E8F0;">
        <div class="ts-subhead">Configurable Examination Pattern Rules</div>
        <ul style="margin:0; padding-left:18px; font-size:0.84rem; color:#334155; display:flex; flex-direction:column; gap:4px;">${secRulesHtml}</ul>
      </div>
      <div class="ts-subhead">Complete Examination Syllabus</div>
      <div class="ts-syllabus-list">${unitsHtml}</div>
      <div class="ts-modal-footer-actions">
        <a href="mock-test-detail.html?package=${encodeURIComponent(pkg.slug)}" class="btn-outline">View Mock Tests (01&ndash;10)</a>
        <button type="button" class="btn-primary" style="background:${pkg.posterGradient};"
          onclick="${enrolled ? `window.location.href='mock-test-detail.html?package=${encodeURIComponent(pkg.slug)}'` : `MockTestUI.handleEnrollClick('${mgr.escapeHtml(pkg.slug)}')`}">
          ${enrolled ? (stats.completedCount > 0 ? 'Continue Mock Tests' : 'Start Mock Tests') : `Enroll Now &ndash; &#8377;${pkg.priceInr}`}
        </button>
      </div>`;

    renderModalShell(`${pkg.title} — Pattern & Syllabus`, pkg.subtitle, bodyHtml, pkg.posterGradient);
  }

  function handleEnrollClick(packageSlug) {
    const mgr = mtMgr();
    const pkg = mgr.getPackageBySlug(packageSlug);
    if (!pkg) return;

    const user = mgr.getCurrentUser() || { name: 'Guest Student', email: 'guest@physicsacademy.online', role: 'guest' };

    if (mgr.isUserEnrolled(pkg.slug, user.email)) {
      if (typeof global.showToast === 'function') {
        global.showToast(`You already purchased ${pkg.title} Mock Test Series.`, 'info');
      }
      window.location.href = `mock-test-detail.html?package=${encodeURIComponent(pkg.slug)}`;
      return;
    }

    openCheckoutModal(pkg, user);
  }

  function openCheckoutModal(pkg, user) {
    const mgr = mtMgr();
    const diag = typeof global.getGatewayDiagnostics === 'function'
      ? global.getGatewayDiagnostics()
      : { isPaymentConfigured: false, missing: ['RAZORPAY_KEY_ID', 'PAYMENT_API_BASE_URL', 'SUPABASE_URL', 'SUPABASE_ANON_KEY'] };

    const noticeHtml = !diag.isPaymentConfigured
      ? `<div class="ts-gateway-warning" role="alert">
          <div class="ts-gw-title">Payment Gateway &amp; Server Verification Not Configured</div>
          <p>Paid Full-Length Mock Test Series packages require server-side Razorpay signature verification before creating a record in <code>mock_test_enrollments</code>. Because live gateway keys are not configured, checkout cannot be simulated and Mock Tests remain locked.</p>
          <p><strong>Separate Enrollment Rule:</strong> Mock Test purchases are strictly separate from Test Series packages; buying one never unlocks the other automatically.</p>
          <div class="ts-gw-missing"><strong>Missing Configuration:</strong><ul>${diag.missing.map((m) => `<li><code>${mgr.escapeHtml(m)}</code></li>`).join('')}<li>Server secrets: <code>RAZORPAY_KEY_SECRET</code> &amp; <code>SUPABASE_SERVICE_KEY</code></li></ul></div>
        </div>`
      : `<div class="ts-gateway-ready">
          <div class="ts-gw-title" style="color:#065F46;">Secure Server-Verified Razorpay Checkout Ready</div>
          <p>Supported methods: UPI, Debit/Credit Cards, NetBanking &amp; Wallets via Razorpay. Unlocks all 10 published mock tests in this package only.</p>
        </div>`;

    const bodyHtml = `
      <div class="ts-checkout-summary">
        <div class="ts-cs-row"><span>Mock Test Package</span><strong>${mgr.escapeHtml(pkg.title)} (${mgr.escapeHtml(pkg.subtitle)})</strong></div>
        <div class="ts-cs-row"><span>Examination &amp; Pattern</span><strong>${mgr.escapeHtml(pkg.examination)} &middot; ${mgr.escapeHtml(pkg.sectionsLabel)}</strong></div>
        <div class="ts-cs-row"><span>Included Mock Tests</span><strong>10 Full-Length Online CBT Mock Tests (Complete Package)</strong></div>
        <div class="ts-cs-row"><span>Student Account</span><strong>${mgr.escapeHtml(user.name)} (${mgr.escapeHtml(user.email)})</strong></div>
        <div class="ts-cs-row"><span>Validity</span><strong>${mgr.escapeHtml(pkg.validity)}</strong></div>
        <div class="ts-cs-total"><span>Total Complete Package Price (One-Time)</span><strong>&#8377;${pkg.priceInr} INR</strong></div>
      </div>
      ${noticeHtml}
      <div id="mtCheckoutStatusBox"></div>
      <div class="ts-modal-footer-actions">
        <button type="button" class="btn-outline" onclick="MockTestUI.closeModal()">Cancel</button>
        <button type="button" class="btn-primary" style="background:${pkg.posterGradient}; ${!diag.isPaymentConfigured ? 'opacity:0.65;' : ''}"
          onclick="MockTestUI.executeGatewayCheckout('${mgr.escapeHtml(pkg.slug)}')">
          ${diag.isPaymentConfigured ? `Pay &#8377;${pkg.priceInr} via Razorpay` : 'Payment Gateway Configuration Required'}
        </button>
      </div>`;

    renderModalShell(`Mock Test Checkout — ₹${pkg.priceInr}`, pkg.title, bodyHtml, pkg.posterGradient);
  }

  async function executeGatewayCheckout(packageSlug) {
    const mgr = mtMgr();
    const pkg = mgr.getPackageBySlug(packageSlug);
    const user = mgr.getCurrentUser();
    const statusBox = document.getElementById('mtCheckoutStatusBox');
    if (!pkg || !user) return;

    if (mgr.isUserEnrolled(pkg.slug, user.email)) {
      if (statusBox) statusBox.innerHTML = '<div class="ts-gateway-ready">Duplicate purchase prevented: you already own this Mock Test package.</div>';
      return;
    }

    const diag = typeof global.getGatewayDiagnostics === 'function' ? global.getGatewayDiagnostics() : { isPaymentConfigured: false };
    const cfg = global.PA_PLATFORM_CONFIG || {};
    if (!diag.isPaymentConfigured || typeof global.Razorpay !== 'function') {
      if (statusBox) {
        statusBox.innerHTML = `<div class="ts-gateway-warning" style="margin-top:12px;"><strong>Checkout Blocked:</strong> Live payment gateway &amp; server signature verification are not configured. Paid Mock Tests remain locked.</div>`;
      }
      if (typeof global.showToast === 'function') global.showToast('Payment gateway is not configured.', 'error');
      return;
    }

    try {
      const createRes = await fetch(`${cfg.paymentApiBaseUrl}${cfg.endpoints.createOrder}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageSlug: pkg.slug, productType: 'mock-test' })
      });
      const orderData = await createRes.json();
      if (!createRes.ok || !orderData.orderId) throw new Error(orderData.error || 'Could not create order.');

      const rzp = new global.Razorpay({
        key: orderData.keyId || cfg.razorpayKeyId,
        amount: orderData.amount,
        currency: 'INR',
        name: 'Physics Academy Mock Tests',
        description: `${pkg.title} (10 Full-Length Mock Tests)`,
        order_id: orderData.orderId,
        handler: async function (resp) {
          const vRes = await fetch(`${cfg.paymentApiBaseUrl}${cfg.endpoints.verifyPayment}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
              packageSlug: pkg.slug,
              productType: 'mock-test'
            })
          });
          const vData = await vRes.json().catch(() => ({}));
          if (!vRes.ok || !vData.verified) {
            if (typeof global.showToast === 'function') global.showToast(vData.error || 'Payment verification failed.', 'error');
            return;
          }
          mgr.recordVerifiedEnrollment({
            id: vData.accessCode || resp.razorpay_payment_id,
            packageSlug: pkg.slug,
            paymentId: resp.razorpay_payment_id,
            orderId: resp.razorpay_order_id,
            userEmail: user.email,
            userName: user.name,
            amountPaidInr: pkg.priceInr || 1,
            verificationSource: 'server',
            verifiedByServerOrAdmin: true
          });
          const destUrl = `mock-test-detail.html?package=${encodeURIComponent(pkg.slug)}`;
          if (statusBox) {
            statusBox.innerHTML = `<div class="ts-gateway-ready" style="padding:14px;">
              <div style="font-weight:700; color:#065F46; margin-bottom:6px;">Payment Successful!</div>
              <p style="margin:0 0 8px;"><strong>${mgr.escapeHtml(pkg.title)}</strong> is now unlocked. Access Code: <code>${mgr.escapeHtml(vData.accessCode || resp.razorpay_payment_id)}</code></p>
              <a href="${destUrl}" class="btn-primary" style="display:inline-block; padding:6px 14px; font-size:0.85rem;">Access My Mock Tests</a>
            </div>`;
          }
          setTimeout(() => { window.location.href = destUrl; }, 1800);
        }
      });
      rzp.open();
    } catch (err) {
      if (statusBox) statusBox.innerHTML = `<div class="ts-gateway-warning" style="margin-top:12px;">${mgr.escapeHtml(err.message)}</div>`;
    }
  }

  // Render full 7-chart Mock Test Analytics Dashboard (reuses TestSeriesUI chart cards + adds Section-Wise Marks Bar Chart)
  function renderMockAnalyticsHtml(attempt, allAttemptsForUser) {
    const mgr = mtMgr();
    const baseHtml = global.TestSeriesUI
      ? global.TestSeriesUI.renderAnalyticsDashboardHtml(attempt, allAttemptsForUser)
      : '';

    const secRows = (attempt.sectionBreakdown || []).map((s) => {
      const pct = s.maxMarks > 0 ? Math.max(0, Math.min(100, (s.marksObtained / s.maxMarks) * 100)) : 0;
      return `<div class="ts-hbar-row">
        <div class="ts-hbar-head">
          <span>${mgr.escapeHtml(s.name)} (${s.correct}/${s.total}${s.cap > 0 ? ', Cap ' + s.cap : ''})</span>
          <strong>${s.marksObtained} / ${s.maxMarks} Marks</strong>
        </div>
        <div class="ts-hbar-track"><div class="ts-hbar-fill" style="width:${pct.toFixed(1)}%; background:#2563EB;"></div></div>
      </div>`;
    }).join('');

    const extraBarCard = `
      <div class="ts-chart-card" style="margin-top:14px;">
        <div class="ts-chart-title">Section-Wise Marks Bar Chart (${attempt.percentage || 0}% Overall Score)</div>
        ${secRows || '<p class="ts-muted">No sections recorded.</p>'}
      </div>`;

    return `
      <div class="ts-comp-banner" style="margin-bottom:12px;">
        <strong>Percentage Score:</strong> ${attempt.percentage}% &middot;
        <strong>Section Rules Applied:</strong> Section attempt caps and configured negative marks enforced automatically.
      </div>
      ${baseHtml}
      ${extraBarCard}
    `;
  }

  function renderMockSolutionReviewHtml(attempt, containerId) {
    if (!attempt || attempt.hideAnswers || attempt.packageSlug === 'iit-jam-physics-mock-2027') {
      return '<div class="ts-empty-state" style="padding:18px;">Answer keys and detailed solutions are kept confidential on the server for IIT JAM Physics 2027 Mock Tests.</div>';
    }
    return global.TestSeriesUI
      ? global.TestSeriesUI.renderSolutionReviewHtml(attempt, containerId || 'mtSolutionReviewRoot')
      : '';
  }

  function openAttemptReportModal(attemptId) {
    const mgr = mtMgr();
    const attempt = mgr.getAttemptById(attemptId);
    if (!attempt) return;
    const hideAns = Boolean(attempt.hideAnswers || attempt.packageSlug === 'iit-jam-physics-mock-2027');
    const allForUser = mgr.getUserAttempts(attempt.userEmail);
    const html = `
      <div class="ts-report-tabs">
        <button type="button" class="ts-filter-chip active" onclick="MockTestUI.switchReportTab(this, 'analytics')">Performance Report &amp; 7 Charts</button>
        ${hideAns ? '' : `<button type="button" class="ts-filter-chip" onclick="MockTestUI.switchReportTab(this, 'solutions')">Detailed Solutions</button>`}
      </div>
      <div id="mtReportTabAnalytics">${renderMockAnalyticsHtml(attempt, allForUser)}</div>
      ${hideAns ? '' : `<div id="mtReportTabSolutions" style="display:none;">${renderMockSolutionReviewHtml(attempt, 'mtModalSolReview')}</div>`}
      <div class="ts-modal-footer-actions" style="margin-top:18px;">
        <a href="online-exam.html?mtSlot=${encodeURIComponent(attempt.slotId)}" class="btn-primary">Reattempt Mock Test</a>
        <button type="button" class="btn-outline" onclick="MockTestUI.closeModal()">Close</button>
      </div>`;
    renderModalShell(`${attempt.testTitle} — Attempt #${attempt.attemptNumber}`, `${attempt.dateLabel} · Score ${attempt.score}/${attempt.maxMarks} (${attempt.percentage}%)`, html);
  }

  function switchReportTab(btn, which) {
    const parent = btn ? btn.closest('.ts-modal-body') : document;
    if (!parent) return;
    parent.querySelectorAll('.ts-report-tabs .ts-filter-chip').forEach((b) => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const aEl = parent.querySelector('#mtReportTabAnalytics');
    const sEl = parent.querySelector('#mtReportTabSolutions');
    if (aEl) aEl.style.display = which === 'analytics' ? 'block' : 'none';
    if (sEl) sEl.style.display = which === 'solutions' ? 'block' : 'none';
    mtMgr().renderMathInContainer(parent);
  }

  global.MockTestUI = {
    closeModal,
    buildPosterIllustrationSvg,
    openPatternSyllabusModal,
    handleEnrollClick,
    openCheckoutModal,
    executeGatewayCheckout,
    renderMockAnalyticsHtml,
    renderMockSolutionReviewHtml,
    openAttemptReportModal,
    switchReportTab
  };
})(window);
