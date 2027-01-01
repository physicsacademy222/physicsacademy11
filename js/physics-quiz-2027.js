/**
 * Physics Academy — New Year Physics Quiz 2027 Client Engine
 * Handles IST registration window, Razorpay ₹49 registration & verification,
 * internal HttpOnly cookie session + secure Registration ID recovery (NO exposed
 * access tokens!), 60-min CBT examination with movable/collapsible Scientific
 * Calculator & auto-save, server-side evaluation, post-submission Answer Review
 * with solutions, and three authorized PDF documents (Participation Certificate,
 * Excellence Certificate, Scorecard) embedding the official Manoj TM signature.
 */
(function (global) {
  'use strict';

  const LEGACY_TOKEN_KEY = 'pa_quiz2027_token';
  const LOCAL_PROGRESS_PREFIX = 'pa_quiz2027_prog_';
  const LETTERS = ['A', 'B', 'C', 'D'];
  const SIGNATURE_SRC = '/images/manoj-tm-signature.png';

  const state = {
    registrationWindow: { state: 'open', isOpen: true },
    registration: null,
    attempt: null,
    result: null,
    questions: [],
    responses: {},
    statuses: {},
    currentIndex: 0,
    expiresAtMs: 0,
    startedAtMs: 0,
    clockOffsetMs: 0,
    timerHandle: null,
    saveTimerHandle: null,
    submitting: false,
    payInFlight: false,
    logoImg: null,
    sigImg: null,
    idempotencyKey: '',
    reviewData: null,
    reviewFilter: 'all',
    reviewLoaded: false
  };

  // Client-side Scientific Calculator state (isolated from exam timer/state)
  const calc = {
    expr: '',
    lastAns: 0,
    isRad: false,
    justEvaluated: false,
    collapsed: false,
    open: false,
    dragBound: false
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function friendlyError(errOrMsg, fallback) {
    const raw = String((errOrMsg && errOrMsg.message) || errOrMsg || '').trim();
    if (!raw || /fetch failed|failed to fetch|load failed|networkerror|enotfound|econn|etimedout/i.test(raw)) {
      return fallback || 'Unable to connect to the server right now. Please check your internet connection and try again.';
    }
    return raw;
  }

  function apiBase() {
    const cfg = global.PA_PLATFORM_CONFIG || {};
    return String(cfg.paymentApiBaseUrl || (global.location ? global.location.origin : '')).replace(/\/+$/, '');
  }

  function purgeLegacyExposedToken() {
    try { localStorage.removeItem(LEGACY_TOKEN_KEY); } catch (e) {}
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(Number(sec || 0)));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function formatMathHtml(raw) {
    let text = String(raw || '');
    const tokens = [];
    text = text.replace(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g, (m) => {
      tokens.push(m);
      return `@@Q27M_${tokens.length - 1}@@`;
    });
    let safe = escapeHtml(text);
    const paras = safe.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    safe = paras.length > 1
      ? paras.map((p) => `<p style="margin:0 0 10px;">${p.replace(/\n/g, '<br/>')}</p>`).join('')
      : safe.replace(/\n/g, '<br/>');
    return safe.replace(/@@Q27M_(\d+)@@/g, (_, idx) => tokens[Number(idx)] || '');
  }

  function renderMath(container) {
    if (!container) return;
    const run = () => {
      if (typeof global.renderMathInElement === 'function') {
        try {
          global.renderMathInElement(container, {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '\\[', right: '\\]', display: true },
              { left: '$', right: '$', display: false },
              { left: '\\(', right: '\\)', display: false }
            ],
            throwOnError: false
          });
        } catch (e) {}
      }
    };
    if (typeof global.renderMathInElement === 'function') run();
    else setTimeout(run, 350);
  }

  function showView(viewId) {
    ['q27LandingView', 'q27InstructionView', 'q27CbtView', 'q27ResultView'].forEach((id) => {
      const node = el(id);
      if (node) node.style.display = id === viewId ? 'block' : 'none';
    });
    if (viewId !== 'q27CbtView' && calc.open) {
      calc.open = false;
      const p = el('q27CalcPopup');
      if (p) p.classList.remove('open');
    }
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      try { global.lucide.createIcons(); } catch (e) {}
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyRegistrationWindowUI(win) {
    if (!win) return;
    state.registrationWindow = win;
    const badge = el('q27RegStatusBadge');
    const topBtn = el('q27TopRegBtn');
    const botBtn = el('q27BottomRegBtn');
    const note = el('q27DeadlineText');

    if (win.state === 'open') {
      if (badge) {
        badge.className = 'q27-live-badge';
        badge.innerHTML = '<span class="q27-dot"></span> LIVE &ndash; REGISTRATION OPEN';
      }
      if (topBtn) { topBtn.disabled = false; topBtn.innerHTML = 'REGISTER NOW &ndash; &#8377;49'; }
      if (botBtn) { botBtn.disabled = false; botBtn.innerHTML = 'REGISTER NOW &ndash; &#8377;49'; }
      if (note) note.textContent = 'REGISTRATION OPEN — 01 January 2027 (12:00 AM IST) to 10 January 2027 (11:59 PM IST)';
    } else if (win.state === 'closed') {
      if (badge) {
        badge.className = 'q27-closed-badge';
        badge.textContent = 'REGISTRATION CLOSED';
      }
      if (topBtn) { topBtn.disabled = true; topBtn.textContent = 'REGISTRATION CLOSED'; }
      if (botBtn) { botBtn.disabled = true; botBtn.textContent = 'REGISTRATION CLOSED'; }
      if (note) note.textContent = 'Registration closed on 10 January 2027 at 11:59 PM IST. Registered & paid candidates can still resume access.';
    } else {
      if (badge) {
        badge.className = 'q27-closed-badge';
        badge.textContent = 'OPENING 01 JANUARY 2027';
      }
      if (topBtn) { topBtn.disabled = true; topBtn.textContent = 'OPENS 01 JAN 2027 (12:00 AM IST)'; }
      if (botBtn) { botBtn.disabled = true; botBtn.textContent = 'OPENS 01 JAN 2027 (12:00 AM IST)'; }
      if (note) note.textContent = 'Registration opens on 01 January 2027 at 12:00 AM IST and closes on 10 January 2027 at 11:59 PM IST.';
    }
  }

  function getLocalIstWindow() {
    const now = Date.now();
    const openMs = Date.parse('2027-01-01T00:00:00+05:30');
    const closeMs = Date.parse('2027-01-10T23:59:59+05:30');
    if (now < openMs) return { state: 'upcoming', isOpen: false };
    if (now > closeMs) return { state: 'closed', isOpen: false };
    return { state: 'open', isOpen: true };
  }

  function populateInstructionView() {
    const r = state.registration || {};
    if (el('q27InstName')) el('q27InstName').textContent = r.fullName || '—';
    if (el('q27InstRegId')) el('q27InstRegId').textContent = r.registrationId || '—';
    if (el('q27InstQual')) el('q27InstQual').textContent = r.qualification || '—';
    if (el('q27InstCollege')) el('q27InstCollege').textContent = r.institution || 'Not Applicable';
  }

  // ── Modals ──
  function openRegisterModal() {
    if (!state.registrationWindow.isOpen) {
      if (typeof global.showToast === 'function') global.showToast('Registration is currently closed.', 'error');
      return;
    }
    if (state.registration && state.registration.paymentStatus === 'payment_successful') {
      routeAuthenticatedUser();
      return;
    }
    if (!state.idempotencyKey) {
      state.idempotencyKey = 'nyq_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
    }
    const msg = el('q27RegMsg');
    if (msg) msg.innerHTML = '';
    const retry = el('q27RetryPayBtn');
    if (retry) retry.style.display = 'none';
    el('q27RegModal').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeRegisterModal() {
    el('q27RegModal').classList.remove('open');
    document.body.style.overflow = '';
  }

  function openResumeModal() {
    const msg = el('q27ResumeMsg');
    if (msg) msg.innerHTML = '';
    el('q27ResumeModal').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeResumeModal() {
    el('q27ResumeModal').classList.remove('open');
    document.body.style.overflow = '';
  }

  function openSubmitModal() {
    const counts = computePaletteCounts();
    el('q27SubTotal').textContent = '40';
    el('q27SubAns').textContent = String(counts.answered);
    el('q27SubUnans').textContent = String(40 - counts.answered);
    el('q27SubMark').textContent = String(counts.marked);
    el('q27SubmitErr').innerHTML = '';
    el('q27SubmitModal').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeSubmitModal() {
    el('q27SubmitModal').classList.remove('open');
    document.body.style.overflow = '';
  }

  // ── Registration & Razorpay Checkout (₹49 = 4900 paise) ──
  async function submitRegistration(ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    if (state.payInFlight) return;

    const fullName = (el('q27FullName').value || '').replace(/\s+/g, ' ').trim();
    const email = (el('q27Email').value || '').trim().toLowerCase();
    const qualification = (el('q27Qualification').value || '').trim();
    const institution = (el('q27Institution').value || '').replace(/\s+/g, ' ').trim() || 'Not Applicable';
    const confirmAccurate = Boolean(el('q27ConfirmAccurate').checked);
    const msgBox = el('q27RegMsg');
    const payBtn = el('q27PayBtn');
    const retryBtn = el('q27RetryPayBtn');

    if (fullName.length < 2) {
      msgBox.innerHTML = '<div class="q27-alert q27-alert-err">Please enter your full name exactly as it should appear on the certificate and scorecard.</div>';
      el('q27FullName').focus();
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      msgBox.innerHTML = '<div class="q27-alert q27-alert-err">Please enter a valid email address, or leave the optional email field blank.</div>';
      el('q27Email').focus();
      return;
    }
    if (!qualification) {
      msgBox.innerHTML = '<div class="q27-alert q27-alert-err">Please select your Educational Qualification / Current Academic Status.</div>';
      el('q27Qualification').focus();
      return;
    }
    if (!confirmAccurate) {
      msgBox.innerHTML = '<div class="q27-alert q27-alert-err">Please tick the confirmation checkbox before proceeding to payment.</div>';
      return;
    }
    if (typeof global.Razorpay !== 'function') {
      msgBox.innerHTML = '<div class="q27-alert q27-alert-err">Razorpay Checkout could not load. Please check your connection, refresh the page, and retry.</div>';
      return;
    }

    state.payInFlight = true;
    payBtn.disabled = true;
    payBtn.textContent = 'Opening Secure Payment...';
    retryBtn.style.display = 'none';
    msgBox.innerHTML = '<div class="q27-alert q27-alert-warn">Creating secure ₹49 Razorpay order...</div>';

    let paymentCompleted = false;
    try {
      const regRes = await fetch(`${apiBase()}/api/quiz-2027?route=register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          qualification,
          institution,
          confirmAccurate,
          idempotencyKey: state.idempotencyKey
        })
      });
      const orderData = await regRes.json().catch(() => ({}));
      if (regRes.status === 409 && orderData.alreadyRegistered) {
        await loadSession();
        closeRegisterModal();
        routeAuthenticatedUser();
        return;
      }
      if (!regRes.ok || !orderData.orderId) {
        throw new Error(orderData.error || 'Could not create registration order.');
      }
      if (Number(orderData.amount) !== 4900 || String(orderData.currency || 'INR').toUpperCase() !== 'INR') {
        throw new Error('Payment amount verification failed.');
      }

      const prefill = { name: fullName };
      if (email) prefill.email = email;

      const rzp = new global.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: 'INR',
        name: 'Physics Academy',
        description: 'New Year Physics Quiz 2027 — Registration Fee',
        order_id: orderData.orderId,
        prefill,
        theme: { color: '#1D4ED8' },
        modal: {
          ondismiss: function () {
            if (paymentCompleted) return;
            state.payInFlight = false;
            payBtn.disabled = false;
            payBtn.innerHTML = 'PAY &#8377;49 &amp; REGISTER';
            retryBtn.style.display = 'block';
            msgBox.innerHTML = '<div class="q27-alert q27-alert-err"><strong>Payment was not completed.</strong> Please try again to confirm your registration.</div>';
          }
        },
        handler: async function (response) {
          paymentCompleted = true;
          msgBox.innerHTML = '<div class="q27-alert q27-alert-warn">Verifying your payment securely with the server...</div>';
          try {
            const vRes = await fetch(`${apiBase()}/api/quiz-2027?route=verify`, {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                registrationId: orderData.registrationId,
                fullName,
                email,
                qualification,
                institution
              })
            });
            const vData = await vRes.json().catch(() => ({}));
            if (vRes.status === 202 && vData.pending) {
              state.payInFlight = false;
              payBtn.disabled = false;
              payBtn.innerHTML = 'PAY &#8377;49 &amp; REGISTER';
              msgBox.innerHTML = `<div class="q27-alert q27-alert-warn"><strong>Payment Authorized &ndash; Capture Pending:</strong> ${escapeHtml(vData.error)}<br/>Registration ID: <strong>${escapeHtml(orderData.registrationId)}</strong></div>`;
              return;
            }
            if (!vRes.ok || !vData.verified) {
              throw new Error(vData.error || 'Payment verification failed.');
            }
            state.registration = vData.registration;
            state.attempt = null;
            state.result = null;
            state.payInFlight = false;
            state.idempotencyKey = '';
            closeRegisterModal();
            populateInstructionView();
            showView('q27InstructionView');
            if (typeof global.showToast === 'function') {
              global.showToast('Registration Successful! Welcome to New Year Physics Quiz 2027.', 'success');
            }
          } catch (vErr) {
            state.payInFlight = false;
            payBtn.disabled = false;
            payBtn.innerHTML = 'PAY &#8377;49 &amp; REGISTER';
            retryBtn.style.display = 'block';
            const niceErr = friendlyError(vErr, 'We could not confirm payment right now. If money was debited, do not pay again — save your Payment ID and retry verification shortly.');
            msgBox.innerHTML = `<div class="q27-alert q27-alert-err"><strong>Verification Error:</strong> ${escapeHtml(niceErr)}<br/>If amount was deducted, save Payment ID: <code>${escapeHtml(response.razorpay_payment_id || '')}</code> before retrying.</div>`;
          }
        }
      });

      rzp.on('payment.failed', function () {
        if (paymentCompleted) return;
        state.payInFlight = false;
        payBtn.disabled = false;
        payBtn.innerHTML = 'PAY &#8377;49 &amp; REGISTER';
        retryBtn.style.display = 'block';
        msgBox.innerHTML = '<div class="q27-alert q27-alert-err"><strong>Payment was not completed.</strong> Please try again to confirm your registration.</div>';
      });

      rzp.open();
    } catch (err) {
      state.payInFlight = false;
      payBtn.disabled = false;
      payBtn.innerHTML = 'PAY &#8377;49 &amp; REGISTER';
      retryBtn.style.display = 'block';
      const niceErr = friendlyError(err, 'Could not connect to the payment gateway right now. Please check your internet connection and click Retry Payment.');
      msgBox.innerHTML = `<div class="q27-alert q27-alert-err"><strong>Payment was not completed.</strong> ${escapeHtml(niceErr)}</div>`;
    }
  }

  // ── Secure Registration Recovery (NO exposed access tokens) ──
  async function submitResumeRegistration(ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    const registrationId = (el('q27RecRegId').value || '').trim().toUpperCase();
    const paymentId = (el('q27RecPayId').value || '').trim();
    const email = (el('q27RecEmail').value || '').trim().toLowerCase();
    const msg = el('q27ResumeMsg');

    if (!registrationId) {
      msg.innerHTML = '<div class="q27-alert q27-alert-err">Please enter your Registration ID.</div>';
      return;
    }
    if (!paymentId && !email) {
      msg.innerHTML = '<div class="q27-alert q27-alert-err">Please enter your Razorpay Payment ID or the email address used during registration.</div>';
      return;
    }
    msg.innerHTML = '<div class="q27-alert q27-alert-warn">Verifying your registration securely...</div>';
    try {
      const res = await fetch(`${apiBase()}/api/quiz-2027?route=session`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId, paymentId, email })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.authenticated) {
        throw new Error(data.error || 'Could not verify registration details.');
      }
      state.registration = data.registration;
      state.attempt = data.attempt;
      state.result = data.result;
      closeResumeModal();
      routeAuthenticatedUser();
    } catch (err) {
      msg.innerHTML = `<div class="q27-alert q27-alert-err">${escapeHtml(friendlyError(err, 'Unable to verify your registration right now. Please try again.'))}</div>`;
    }
  }

  // ── Session Loading & Routing ──
  async function loadSession() {
    try {
      const res = await fetch(`${apiBase()}/api/quiz-2027?route=session`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store'
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.registrationWindow) applyRegistrationWindowUI(data.registrationWindow);
      if (data.authenticated) {
        state.registration = data.registration;
        state.attempt = data.attempt;
        state.result = data.result;
      }
    } catch (e) {
      applyRegistrationWindowUI(getLocalIstWindow());
    }
  }

  async function routeAuthenticatedUser() {
    if (state.result) {
      renderResultView();
      showView('q27ResultView');
      return;
    }
    if (state.attempt && state.attempt.startedAt) {
      await loadActiveExamState();
      return;
    }
    populateInstructionView();
    showView('q27InstructionView');
  }

  // ── CBT Exam Engine ──
  function localProgKey() {
    return LOCAL_PROGRESS_PREFIX + ((state.registration && state.registration.registrationId) || 'anon');
  }

  function saveLocalProgress() {
    try {
      localStorage.setItem(localProgKey(), JSON.stringify({
        responses: state.responses,
        statuses: state.statuses,
        currentIndex: state.currentIndex,
        expiresAtMs: state.expiresAtMs
      }));
    } catch (e) {}
  }

  function readLocalProgress() {
    try {
      const raw = localStorage.getItem(localProgKey());
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function clearLocalProgress() {
    try { localStorage.removeItem(localProgKey()); } catch (e) {}
  }

  function scheduleServerSave() {
    saveLocalProgress();
    const stEl = el('q27SaveStatus');
    if (stEl) stEl.textContent = 'Saving...';
    clearTimeout(state.saveTimerHandle);
    state.saveTimerHandle = setTimeout(async () => {
      try {
        const res = await fetch(`${apiBase()}/api/quiz-2027?route=exam`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            responses: state.responses,
            statuses: state.statuses,
            currentQuestion: state.currentIndex + 1
          })
        });
        if (stEl) stEl.textContent = res.ok ? 'Saved' : 'Saved locally';
      } catch (e) {
        if (stEl) stEl.textContent = 'Saved locally';
      }
    }, 350);
  }

  async function startExamination() {
    const agreed = Boolean(el('q27InstAgree') && el('q27InstAgree').checked);
    const msgBox = el('q27InstMsg');
    if (!agreed) {
      if (msgBox) msgBox.innerHTML = '<div class="q27-alert q27-alert-err" style="margin-bottom:14px;">Please tick the instruction confirmation checkbox before starting.</div>';
      return;
    }
    if (msgBox) msgBox.innerHTML = '';
    const btn = el('q27StartExamBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Starting Examination...'; }

    try {
      const res = await fetch(`${apiBase()}/api/quiz-2027?route=exam`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'start' })
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 409 && data.alreadySubmitted) {
        state.result = data.result;
        if (!state.result) await loadSession();
        renderResultView();
        showView('q27ResultView');
        return;
      }
      if (!res.ok || !Array.isArray(data.questions)) {
        throw new Error(data.error || 'Could not start examination.');
      }
      initCbtFromServerPayload(data);
    } catch (err) {
      if (btn) { btn.disabled = false; btn.textContent = 'START EXAMINATION'; }
      if (msgBox) msgBox.innerHTML = `<div class="q27-alert q27-alert-err" style="margin-bottom:14px;">${escapeHtml(friendlyError(err, 'Unable to start the examination right now. Please check your connection and try again.'))}</div>`;
    }
  }

  async function loadActiveExamState() {
    try {
      const res = await fetch(`${apiBase()}/api/quiz-2027?route=exam`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store'
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 409 && data.alreadySubmitted) {
        state.result = data.result;
        if (!state.result) await loadSession();
        renderResultView();
        showView('q27ResultView');
        return;
      }
      if (res.ok && data.started && Array.isArray(data.questions)) {
        initCbtFromServerPayload(data);
        return;
      }
    } catch (e) {}
    populateInstructionView();
    showView('q27InstructionView');
  }

  function initCbtFromServerPayload(data) {
    state.questions = data.questions;
    state.startedAtMs = Number(data.startedAt);
    state.expiresAtMs = Number(data.expiresAt);
    state.clockOffsetMs = Number(data.serverNowMs || Date.now()) - Date.now();

    const localProg = readLocalProgress();
    state.responses = Object.assign({}, (localProg && localProg.responses) || {}, data.savedResponses || {});
    state.statuses = {};
    for (let n = 1; n <= 40; n++) {
      state.statuses[n] = (data.savedStatuses && data.savedStatuses[n])
        || (localProg && localProg.statuses && localProg.statuses[n])
        || (state.responses[n] ? 'answered' : 'not_visited');
    }
    state.currentIndex = (localProg && Number.isInteger(localProg.currentIndex) && localProg.currentIndex >= 0 && localProg.currentIndex < 40)
      ? localProg.currentIndex
      : 0;

    if (el('q27CbtCandName')) el('q27CbtCandName').textContent = (state.registration && state.registration.fullName) || 'Candidate';
    showView('q27CbtView');
    renderQuestion(state.currentIndex);
    startTimerLoop();
    bindCalcDrag();
  }

  function startTimerLoop() {
    clearInterval(state.timerHandle);
    const tick = () => {
      const serverNow = Date.now() + state.clockOffsetMs;
      const remSec = Math.max(0, Math.floor((state.expiresAtMs - serverNow) / 1000));
      const timerEl = el('q27Timer');
      if (timerEl) {
        timerEl.textContent = formatMMSS(remSec);
        if (remSec < 300) timerEl.classList.add('danger');
        else timerEl.classList.remove('danger');
      }
      if (remSec <= 0) {
        clearInterval(state.timerHandle);
        submitExamination(true);
      }
    };
    tick();
    state.timerHandle = setInterval(tick, 1000);
  }

  function renderQuestion(idx) {
    if (!state.questions || !state.questions.length) return;
    state.currentIndex = Math.max(0, Math.min(state.questions.length - 1, idx));
    const q = state.questions[state.currentIndex];
    const num = q.number;

    if (state.statuses[num] === 'not_visited') {
      state.statuses[num] = state.responses[num] ? 'answered' : 'unanswered';
      saveLocalProgress();
    }

    el('q27QNumBadge').textContent = `Question ${num} of 40`;
    el('q27QSubjBadge').textContent = q.subject || 'Physics';

    const qtEl = el('q27QText');
    qtEl.innerHTML = formatMathHtml(q.question);

    const sel = state.responses[num] || '';
    const optCont = el('q27QOptions');
    optCont.innerHTML = (q.options || []).map((optText, i) => {
      const letter = LETTERS[i];
      const active = sel === letter;
      return `<button type="button" class="q27-opt ${active ? 'selected' : ''}" onclick="Quiz2027.selectOption('${letter}')">
        <span class="q27-opt-lbl">${letter}</span>
        <span class="q27-opt-body">${formatMathHtml(optText)}</span>
      </button>`;
    }).join('');

    renderMath(qtEl);
    renderMath(optCont);
    renderPalette();
  }

  function selectOption(letter) {
    const q = state.questions[state.currentIndex];
    if (!q) return;
    state.responses[q.number] = letter;
    if (state.statuses[q.number] !== 'marked') state.statuses[q.number] = 'answered';
    scheduleServerSave();
    renderQuestion(state.currentIndex);
  }

  function saveAndNext() {
    const q = state.questions[state.currentIndex];
    if (q) {
      state.statuses[q.number] = state.responses[q.number] ? 'answered' : 'unanswered';
      scheduleServerSave();
    }
    if (state.currentIndex < 39) renderQuestion(state.currentIndex + 1);
    else renderPalette();
  }

  function nextQuestion() { if (state.currentIndex < 39) renderQuestion(state.currentIndex + 1); }
  function prevQuestion() { if (state.currentIndex > 0) renderQuestion(state.currentIndex - 1); }

  function markForReview() {
    const q = state.questions[state.currentIndex];
    if (q) {
      state.statuses[q.number] = 'marked';
      scheduleServerSave();
    }
    renderPalette();
    if (state.currentIndex < 39) renderQuestion(state.currentIndex + 1);
  }

  function clearResponse() {
    const q = state.questions[state.currentIndex];
    if (q) {
      delete state.responses[q.number];
      state.statuses[q.number] = 'unanswered';
      scheduleServerSave();
    }
    renderQuestion(state.currentIndex);
  }

  function computePaletteCounts() {
    let answered = 0, unanswered = 0, marked = 0, notVisited = 0;
    for (let n = 1; n <= 40; n++) {
      const st = state.statuses[n] || 'not_visited';
      if (st === 'marked') marked++;
      else if (st === 'answered' || state.responses[n]) answered++;
      else if (st === 'unanswered') unanswered++;
      else notVisited++;
    }
    return { answered, unanswered, marked, notVisited };
  }

  function renderPalette() {
    const counts = computePaletteCounts();
    if (el('q27CntAns')) el('q27CntAns').textContent = String(counts.answered);
    if (el('q27CntUnans')) el('q27CntUnans').textContent = String(counts.unanswered);
    if (el('q27CntMark')) el('q27CntMark').textContent = String(counts.marked);
    if (el('q27CntNV')) el('q27CntNV').textContent = String(counts.notVisited);

    const grid = el('q27Palette');
    if (!grid) return;
    let html = '';
    for (let n = 1; n <= 40; n++) {
      const st = state.statuses[n] || 'not_visited';
      const cls = st === 'marked' ? 'st-marked' : (st === 'answered' ? 'st-answered' : (st === 'unanswered' ? 'st-unanswered' : ''));
      const cur = (n - 1) === state.currentIndex ? 'current' : '';
      html += `<button type="button" class="q27-pbtn ${cls} ${cur}" onclick="Quiz2027.jumpTo(${n - 1})">${n}</button>`;
    }
    grid.innerHTML = html;
  }

  function jumpTo(idx) {
    renderQuestion(idx);
  }

  // ── Client-Side Scientific Calculator (No eval(), Zero Serverless Functions) ──
  function safeCalcEval(rawExpr) {
    const s = String(rawExpr || '').trim().replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    if (!s) return 0;

    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }

      // Number literal including scientific notation (e.g. 1.5E-3 or 6.626E-34)
      if (/[0-9.]/.test(ch)) {
        let num = '';
        while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++];
        if (i < s.length && s[i] === 'E') {
          num += s[i++];
          if (i < s.length && (s[i] === '+' || s[i] === '-')) num += s[i++];
          let expDigits = '';
          while (i < s.length && /[0-9]/.test(s[i])) expDigits += s[i++];
          if (!expDigits) throw new Error('Invalid exponent');
          num += expDigits;
        }
        const parsed = Number(num);
        if (!Number.isFinite(parsed)) throw new Error('Invalid number');
        tokens.push({ type: 'NUM', value: parsed });
        continue;
      }

      if (ch === 'π') {
        tokens.push({ type: 'NUM', value: Math.PI });
        i++;
        continue;
      }

      if (/[a-zA-Z]/.test(ch)) {
        let id = '';
        while (i < s.length && /[a-zA-Z]/.test(s[i])) id += s[i++];
        const low = id.toLowerCase();
        if (low === 'pi') tokens.push({ type: 'NUM', value: Math.PI });
        else if (low === 'e') tokens.push({ type: 'NUM', value: Math.E });
        else tokens.push({ type: 'FN', value: low });
        continue;
      }

      if ('+-*/^()%'.indexOf(ch) !== -1) {
        tokens.push({ type: 'OP', value: ch });
        i++;
        continue;
      }
      throw new Error('Unexpected symbol');
    }

    // Insert implicit multiplication where mathematically unambiguous (e.g., 2π, 2(3), 3sin(30), (2)(3))
    const expanded = [];
    for (let k = 0; k < tokens.length; k++) {
      const prev = expanded[expanded.length - 1];
      const cur = tokens[k];
      if (prev) {
        const prevEndsVal = prev.type === 'NUM' || (prev.type === 'OP' && (prev.value === ')' || prev.value === '%'));
        const curStartsVal = cur.type === 'NUM' || cur.type === 'FN' || (cur.type === 'OP' && cur.value === '(');
        if (prevEndsVal && curStartsVal) expanded.push({ type: 'OP', value: '*' });
      }
      expanded.push(cur);
    }

    let pos = 0;
    const peek = () => expanded[pos];
    const consume = () => expanded[pos++];

    function parseExpr() {
      let val = parseTerm();
      while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const rhs = parseTerm();
        val = op === '+' ? val + rhs : val - rhs;
      }
      return val;
    }

    function parseTerm() {
      let val = parseUnary();
      while (peek() && peek().type === 'OP' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const rhs = parseUnary();
        if (op === '/') {
          if (rhs === 0) throw new Error('Division by zero');
          val = val / rhs;
        } else {
          val = val * rhs;
        }
      }
      return val;
    }

    function parseUnary() {
      if (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const v = parseUnary();
        return op === '-' ? -v : v;
      }
      return parsePower();
    }

    function parsePower() {
      let base = parsePostfix();
      if (peek() && peek().type === 'OP' && peek().value === '^') {
        consume();
        const exp = parseUnary(); // right-associative: 2^3^2 = 2^9 = 512, 2^-3 = 0.125
        const res = Math.pow(base, exp);
        if (!Number.isFinite(res)) throw new Error('Math error');
        return res;
      }
      return base;
    }

    function parsePostfix() {
      let v = parsePrimary();
      while (peek() && peek().type === 'OP' && peek().value === '%') {
        consume();
        v = v / 100;
      }
      return v;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error('Incomplete expression');
      if (tok.type === 'NUM') return consume().value;
      if (tok.type === 'OP' && tok.value === '(') {
        consume();
        const v = parseExpr();
        if (peek() && peek().type === 'OP' && peek().value === ')') consume();
        return v;
      }
      if (tok.type === 'FN') {
        const fn = consume().value;
        let arg;
        if (peek() && peek().type === 'OP' && peek().value === '(') {
          consume();
          arg = parseExpr();
          if (peek() && peek().type === 'OP' && peek().value === ')') consume();
        } else {
          arg = parseUnary();
        }
        const toRad = (d) => d * Math.PI / 180;
        const toDeg = (r) => r * 180 / Math.PI;
        switch (fn) {
          case 'sin': return Math.sin(calc.isRad ? arg : toRad(arg));
          case 'cos': return Math.cos(calc.isRad ? arg : toRad(arg));
          case 'tan': {
            if (!calc.isRad && Math.abs(((arg % 180) + 180) % 180 - 90) < 1e-12) throw new Error('Undefined');
            return Math.tan(calc.isRad ? arg : toRad(arg));
          }
          case 'asin': {
            if (arg < -1 || arg > 1) throw new Error('Domain error');
            const v = Math.asin(arg);
            return calc.isRad ? v : toDeg(v);
          }
          case 'acos': {
            if (arg < -1 || arg > 1) throw new Error('Domain error');
            const v = Math.acos(arg);
            return calc.isRad ? v : toDeg(v);
          }
          case 'atan': {
            const v = Math.atan(arg);
            return calc.isRad ? v : toDeg(v);
          }
          case 'ln':
            if (arg <= 0) throw new Error('Domain error');
            return Math.log(arg);
          case 'log':
            if (arg <= 0) throw new Error('Domain error');
            return Math.log10(arg);
          case 'sqrt':
            if (arg < 0) throw new Error('Domain error');
            return Math.sqrt(arg);
          case 'cbrt':
            return Math.cbrt(arg);
          case 'exp':
            return Math.exp(arg);
          default:
            throw new Error('Unknown function');
        }
      }
      throw new Error('Syntax error');
    }

    const out = parseExpr();
    if (pos < expanded.length) throw new Error('Syntax error');
    if (!Number.isFinite(out)) throw new Error('Math error');
    return out;
  }

  function formatCalcResult(val) {
    if (Object.is(val, -0) || Math.abs(val) < 1e-14) return '0';
    if (Math.abs(val) >= 1e10 || Math.abs(val) < 1e-5) {
      return Number(val).toExponential(8).replace(/\.?0+e/, 'e').replace('e', 'E');
    }
    return String(parseFloat(Number(val).toPrecision(10)));
  }

  function toggleCalculator() {
    const popup = el('q27CalcPopup');
    const btn = el('q27CalcToggleBtn');
    if (!popup) return;
    calc.open = !calc.open;
    if (calc.open) {
      calc.collapsed = false;
      popup.classList.remove('collapsed');
      popup.classList.add('open');
      if (el('q27CalcMinBtn')) el('q27CalcMinBtn').innerHTML = '&minus;';
      if (btn) btn.setAttribute('aria-expanded', 'true');
      bindCalcDrag();
    } else {
      popup.classList.remove('open');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  }

  function calcToggleCollapse() {
    const popup = el('q27CalcPopup');
    const minBtn = el('q27CalcMinBtn');
    if (!popup) return;
    calc.collapsed = !calc.collapsed;
    popup.classList.toggle('collapsed', calc.collapsed);
    if (minBtn) minBtn.innerHTML = calc.collapsed ? '+' : '&minus;';
  }

  function calcToggleMode() {
    calc.isRad = !calc.isRad;
    const modeBtn = el('q27CalcModeBtn');
    if (modeBtn) {
      modeBtn.textContent = calc.isRad ? 'RAD' : 'DEG';
      modeBtn.classList.toggle('rad-on', calc.isRad);
    }
  }

  function calcKey(k) {
    const disp = el('q27CalcDisplay');
    const exprEl = el('q27CalcExpr');
    if (!disp) return;

    if (k === 'C') {
      calc.expr = '';
      calc.justEvaluated = false;
      disp.value = '0';
      if (exprEl) exprEl.textContent = '';
      return;
    }
    if (k === 'RESET') {
      calc.expr = '';
      calc.lastAns = 0;
      calc.isRad = false;
      calc.justEvaluated = false;
      disp.value = '0';
      if (exprEl) exprEl.textContent = '';
      const modeBtn = el('q27CalcModeBtn');
      if (modeBtn) { modeBtn.textContent = 'DEG'; modeBtn.classList.remove('rad-on'); }
      return;
    }
    if (k === 'DEL') {
      if (calc.justEvaluated) { calc.expr = ''; calc.justEvaluated = false; }
      else calc.expr = calc.expr.slice(0, -1);
      disp.value = calc.expr || '0';
      return;
    }
    if (k === '=') {
      try {
        // Auto-close any open parentheses for user convenience
        const opens = (calc.expr.match(/\(/g) || []).length;
        const closes = (calc.expr.match(/\)/g) || []).length;
        const padded = calc.expr + ')'.repeat(Math.max(0, opens - closes));
        const val = safeCalcEval(padded);
        const formatted = formatCalcResult(val);
        if (exprEl) exprEl.textContent = `${padded} =`;
        disp.value = formatted;
        calc.lastAns = val;
        calc.expr = formatted;
        calc.justEvaluated = true;
      } catch (err) {
        if (exprEl) exprEl.textContent = calc.expr;
        disp.value = err.message || 'Error';
        calc.expr = '';
        calc.justEvaluated = false;
      }
      return;
    }

    const isContinuationOp = ['+', '-', '×', '÷', '^', 'pow', 'sq', 'cube', '%'].includes(k);
    if (calc.justEvaluated && !isContinuationOp) {
      calc.expr = '';
    }
    calc.justEvaluated = false;

    if (['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log', 'sqrt', 'cbrt', 'exp'].includes(k)) {
      calc.expr += k + '(';
    } else if (k === 'pow10') {
      calc.expr += '10^(';
    } else if (k === 'sq') {
      calc.expr = (calc.expr || '0') + '^2';
    } else if (k === 'cube') {
      calc.expr = (calc.expr || '0') + '^3';
    } else if (k === 'pow') {
      calc.expr = (calc.expr || '0') + '^';
    } else if (k === 'pi') {
      calc.expr += 'π';
    } else if (k === 'e') {
      calc.expr += 'e';
    } else if (k === 'ans') {
      const s = formatCalcResult(calc.lastAns);
      calc.expr += (calc.lastAns < 0 ? `(${s})` : s);
    } else if (k === 'neg') {
      if (calc.expr.startsWith('-')) calc.expr = calc.expr.slice(1);
      else calc.expr = '-' + (calc.expr || '');
    } else {
      calc.expr += k;
    }
    disp.value = calc.expr || '0';
  }

  function bindCalcDrag() {
    if (calc.dragBound) return;
    const header = el('q27CalcHeader');
    const popup = el('q27CalcPopup');
    if (!header || !popup) return;
    calc.dragBound = true;

    let dragging = false;
    let startX = 0, startY = 0, origLeft = 0, origTop = 0;

    header.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest('button')) return;
      dragging = true;
      const rect = popup.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = rect.left;
      origTop = rect.top;
      popup.style.right = 'auto';
      popup.style.bottom = 'auto';
      popup.style.left = origLeft + 'px';
      popup.style.top = origTop + 'px';
      if (header.setPointerCapture) {
        try { header.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });

    header.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const maxX = Math.max(8, window.innerWidth - popup.offsetWidth - 8);
      const maxY = Math.max(8, window.innerHeight - 48);
      const nx = Math.max(8, Math.min(maxX, origLeft + (e.clientX - startX)));
      const ny = Math.max(8, Math.min(maxY, origTop + (e.clientY - startY)));
      popup.style.left = nx + 'px';
      popup.style.top = ny + 'px';
    });

    const stopDrag = () => { dragging = false; };
    header.addEventListener('pointerup', stopDrag);
    header.addEventListener('pointercancel', stopDrag);
  }

  // ── Submit Examination ──
  async function submitExamination(autoSubmitted) {
    if (state.submitting) return;
    state.submitting = true;
    clearInterval(state.timerHandle);
    clearTimeout(state.saveTimerHandle);
    const btn = el('q27ConfirmSubmitBtn');
    const errEl = el('q27SubmitErr');
    if (btn) { btn.disabled = true; btn.textContent = 'Submitting...'; }
    if (errEl) errEl.innerHTML = '';

    try {
      const res = await fetch(`${apiBase()}/api/quiz-2027?route=submit`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          responses: state.responses,
          autoSubmitted: Boolean(autoSubmitted)
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.result) {
        throw new Error(data.error || 'Could not submit examination.');
      }
      state.result = data.result;
      state.reviewLoaded = false;
      state.reviewData = null;
      clearLocalProgress();
      closeSubmitModal();
      renderResultView();
      showView('q27ResultView');
    } catch (err) {
      state.submitting = false;
      if (btn) { btn.disabled = false; btn.textContent = 'Confirm Submission'; }
      if (errEl) errEl.innerHTML = `<div class="q27-alert q27-alert-err">${escapeHtml(friendlyError(err, 'Could not submit your answers right now. Your progress is saved — please retry.'))}</div>`;
      if (autoSubmitted && typeof global.showToast === 'function') {
        global.showToast('Auto-submission encountered a network issue. Click Submit Examination to retry.', 'error');
      }
    }
  }

  // ── Result View (3 Downloads + Answer Review, Separate Eligibility Statuses) ──
  function renderResultView() {
    const reg = state.registration || {};
    const r = state.result || {};
    const totalMarks = Number(r.totalMarks !== undefined ? r.totalMarks : 0);
    const excellenceEligible = Boolean(r.certificateEligible && totalMarks >= 30);

    el('q27ResSub').textContent = `${reg.fullName || 'Candidate'} • ${reg.registrationId || ''}`;
    el('q27ResScoreBig').textContent = String(totalMarks);
    el('q27ResPct').textContent = `${Number(r.percentage || 0).toFixed(2)}%`;
    el('q27ResAtt').textContent = `${r.attempted || 0} / ${r.totalQuestions || 40}`;
    el('q27ResCorr').textContent = String(r.correct || 0);
    el('q27ResInc').textContent = String(r.incorrect || 0);
    el('q27ResUnatt').textContent = String(r.unattempted || 0);
    el('q27ResTime').textContent = formatMMSS(r.timeTakenSec || 0);
    el('q27ResDate').textContent = r.examDate || '—';

    el('q27ResName').textContent = reg.fullName || '—';
    el('q27ResRegId').textContent = reg.registrationId || '—';
    el('q27ResQual').textContent = reg.qualification || '—';
    el('q27ResInst').textContent = reg.institution || 'Not Applicable';
    el('q27ResPartId').textContent = r.participationCertId ? `Eligible (${r.participationCertId})` : 'Eligible';
    el('q27ResScorecardId').textContent = r.scorecardId || '—';

    const excStatusCell = el('q27ResExcStatus');
    const certBtn = el('q27DownloadCertBtn');
    const excNote = el('q27ExcNote');
    const certRow = el('q27ResCertIdRow');
    const banner = el('q27ResEligBanner');

    const partCard = `<div class="q27-elig-card ok">
      <strong>&#10003; Certificate of Participation: Eligible</strong>
      Available to all candidates who complete and submit the examination, regardless of score.
    </div>`;

    if (excellenceEligible) {
      if (excStatusCell) {
        excStatusCell.textContent = 'Qualified ✓ (Score ≥ 30 / 120)';
        excStatusCell.style.color = '#B45309';
      }
      banner.innerHTML = partCard + `<div class="q27-elig-card gold">
        <strong>&#127942; Certificate of Excellence: Qualified</strong>
        Congratulations! You scored ${totalMarks} / 120 (minimum 30 required) and unlocked your Certificate of Excellence.
      </div>`;
      if (certBtn) {
        certBtn.disabled = false;
        certBtn.classList.remove('is-disabled');
      }
      if (excNote) excNote.style.display = 'none';
      if (certRow && r.certificateId) {
        certRow.style.display = 'table-row';
        el('q27ResCertId').textContent = r.certificateId;
      }
    } else {
      if (excStatusCell) {
        excStatusCell.textContent = 'Not Eligible (Minimum 30 marks required)';
        excStatusCell.style.color = '#64748B';
      }
      banner.innerHTML = partCard + `<div class="q27-elig-card muted">
        <strong>Certificate of Excellence: Minimum 30 marks required</strong>
        You scored ${totalMarks} / 120. Keep practising &mdash; your Participation Certificate, Official Scorecard and full Answer Review are ready below.
      </div>`;
      if (certBtn) {
        certBtn.disabled = true;
        certBtn.classList.add('is-disabled');
      }
      if (excNote) excNote.style.display = 'block';
      if (certRow) certRow.style.display = 'none';
    }
  }

  // ── Answer Review (Post-Submission Only, Server-Gated) ──
  async function toggleAnswerReview() {
    const sec = el('q27ReviewSection');
    if (!sec) return;
    if (sec.style.display === 'block' && state.reviewLoaded) {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    sec.style.display = 'block';
    const list = el('q27RevList');
    if (!state.reviewLoaded) {
      if (list) list.innerHTML = '<div class="q27-alert q27-alert-warn">Loading all 40 questions, correct answers and solutions...</div>';
      try {
        const res = await fetch(`${apiBase()}/api/quiz-2027?route=review`, {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store'
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !Array.isArray(data.questions)) {
          throw new Error(data.error || 'Could not load Answer Review.');
        }
        state.reviewData = data;
        state.reviewLoaded = true;
      } catch (err) {
        if (list) list.innerHTML = `<div class="q27-alert q27-alert-err">${escapeHtml(friendlyError(err, 'Unable to load Answer Review right now. Please retry.'))}</div>`;
        return;
      }
    }
    renderReviewFilters();
    renderReviewList();
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function closeAnswerReview() {
    const sec = el('q27ReviewSection');
    if (sec) sec.style.display = 'none';
  }

  function setReviewFilter(f) {
    state.reviewFilter = f;
    renderReviewFilters();
    renderReviewList();
  }

  function renderReviewFilters() {
    const cont = el('q27RevFilters');
    const sum = (state.reviewData && state.reviewData.summary) || { totalQuestions: 40, correct: 0, incorrect: 0, unattempted: 0 };
    if (!cont) return;
    const tabs = [
      ['all', `All (${sum.totalQuestions})`],
      ['correct', `Correct (${sum.correct})`],
      ['incorrect', `Incorrect (${sum.incorrect})`],
      ['unattempted', `Unattempted (${sum.unattempted})`]
    ];
    cont.innerHTML = tabs.map(([key, label]) =>
      `<button type="button" class="q27-rev-filter ${state.reviewFilter === key ? 'active' : ''}" onclick="Quiz2027.setReviewFilter('${key}')">${label}</button>`
    ).join('');
  }

  function renderReviewList() {
    const list = el('q27RevList');
    if (!list || !state.reviewData) return;
    const items = (state.reviewData.questions || []).filter((it) =>
      state.reviewFilter === 'all' ? true : it.status === state.reviewFilter
    );
    if (!items.length) {
      list.innerHTML = '<div class="q27-alert" style="background:#F8FAFC; border:1px solid #E2E8F0; color:#475569;">No questions match this filter.</div>';
      return;
    }

    list.innerHTML = items.map((q) => {
      const cardCls = q.status === 'correct' ? 'is-correct' : (q.status === 'incorrect' ? 'is-incorrect' : 'is-unattempted');
      const statusLabel = q.status === 'correct' ? 'Correct' : (q.status === 'incorrect' ? 'Incorrect' : 'Unattempted');
      const optsHtml = (q.options || []).map((optText, i) => {
        const letter = LETTERS[i];
        const isCorrect = letter === q.correctOption;
        const isPicked = letter === q.selectedOption;
        let cls = '';
        let tag = '';
        if (isCorrect) {
          cls = 'opt-correct';
          tag = isPicked ? 'Your Answer • Correct' : 'Correct Answer';
        } else if (isPicked) {
          cls = 'opt-wrong';
          tag = 'Your Answer';
        }
        return `<div class="q27-rev-opt ${cls}">
          <strong style="flex-shrink:0;">(${letter})</strong>
          <span style="flex:1; min-width:0;">${formatMathHtml(optText)}</span>
          ${tag ? `<span class="q27-rev-opt-tag">${tag}</span>` : ''}
        </div>`;
      }).join('');

      const yourAnsText = q.selectedOption ? `Option (${q.selectedOption})` : 'Not Attempted';
      const explHtml = q.explanation
        ? `<div class="q27-rev-expl"><strong>Solution:</strong> ${formatMathHtml(q.explanation)}</div>`
        : '';

      return `<div class="q27-rev-card ${cardCls}">
        <div class="q27-rev-meta">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="color:#0F172A; font-size:0.92rem;">Q${q.number}.</strong>
            <span style="font-size:0.74rem; color:#6D28D9; font-weight:700;">${escapeHtml(q.subject)}</span>
            <span class="q27-rev-badge ${q.status}">${statusLabel}</span>
          </div>
          <strong style="font-size:0.82rem; color:${q.marksObtained > 0 ? '#15803D' : '#64748B'};">Marks: +${q.marksObtained} / ${q.maxMarks}</strong>
        </div>
        <div class="q27-rev-qtext">${formatMathHtml(q.question)}</div>
        <div class="q27-rev-opts">${optsHtml}</div>
        <div class="q27-rev-ansline">
          <span>Your Answer: <strong>${yourAnsText}</strong></span>
          <span>Correct Answer: <strong style="color:#15803D;">Option (${q.correctOption})</strong></span>
        </div>
        ${explHtml}
      </div>`;
    }).join('');

    renderMath(list);
  }

  // ── Image Loading & Aspect-Ratio-Preserving PDF Placement ──
  function loadImageAsset(src, format) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const w = img.naturalWidth || 1;
          const h = img.naturalHeight || 1;
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          if (format === 'JPEG') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, w, h);
          }
          ctx.drawImage(img, 0, 0);
          const mime = format === 'PNG' ? 'image/png' : 'image/jpeg';
          const dataUrl = format === 'PNG' ? c.toDataURL(mime) : c.toDataURL(mime, 0.96);
          resolve({ dataUrl, format, natW: w, natH: h });
        } catch (e) {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function ensurePdfAssets() {
    if (!state.logoImg) state.logoImg = await loadImageAsset('/images/physics-academy-logo.jpg', 'JPEG');
    if (!state.sigImg) state.sigImg = await loadImageAsset(SIGNATURE_SRC, 'PNG');
    return { logo: state.logoImg, sig: state.sigImg };
  }

  function drawImageContain(doc, asset, boxX, boxY, boxW, boxH, alignBottom) {
    if (!asset || !asset.dataUrl || !asset.natW || !asset.natH) return false;
    const ratio = asset.natW / asset.natH;
    let w = boxW;
    let h = w / ratio;
    if (h > boxH) { h = boxH; w = h * ratio; }
    const x = boxX + (boxW - w) / 2;
    const y = alignBottom ? (boxY + boxH - h) : (boxY + (boxH - h) / 2);
    doc.addImage(asset.dataUrl, asset.format, x, y, w, h);
    return true;
  }

  function drawSignatoryBlock(doc, sigAsset, centerX, lineY) {
    // Signature neatly above line & designation, preserving original aspect ratio and black ink
    drawImageContain(doc, sigAsset, centerX - 28, lineY - 17, 56, 15.5, true);
    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(0.45);
    doc.line(centerX - 30, lineY, centerX + 30, lineY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('Manoj TM', centerX, lineY + 5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(71, 85, 105);
    doc.text('Authorized Signatory', centerX, lineY + 9.2, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(30, 58, 138);
    doc.text('Physics Academy', centerX, lineY + 13.4, { align: 'center' });
  }

  async function authorizeDocument(type) {
    const res = await fetch(`${apiBase()}/api/quiz-2027?route=certificate&type=${encodeURIComponent(type)}`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.authorized) {
      throw new Error(data.error || 'Document authorization failed.');
    }
    return data;
  }

  function notify(msg, type) {
    if (typeof global.showToast === 'function') global.showToast(msg, type || 'info');
  }

  // ── 1. Certificate of Participation PDF (A4 Landscape: ALL submitted candidates) ──
  async function downloadParticipationCertificatePdf() {
    if (!global.jspdf || !global.jspdf.jsPDF) {
      notify('PDF generator failed to load. Please refresh and try again.', 'error');
      return;
    }
    let authData;
    try {
      authData = await authorizeDocument('participation');
    } catch (err) {
      notify(friendlyError(err, 'Could not authorize Participation Certificate.'), 'error');
      return;
    }
    const { logo, sig } = await ensurePdfAssets();
    if (!sig) {
      notify('Official signature image could not load. Please retry in a moment.', 'error');
      return;
    }

    const reg = authData.candidate;
    const r = authData.result;
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = 297, H = 210;

    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, H, 'F');

    // Emerald & royal blue double academic frame
    doc.setDrawColor(5, 150, 105);
    doc.setLineWidth(2.4);
    doc.rect(8, 8, W - 16, H - 16);
    doc.setDrawColor(29, 78, 216);
    doc.setLineWidth(0.7);
    doc.rect(12, 12, W - 24, H - 24);
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.4);
    doc.rect(14.5, 14.5, W - 29, H - 29);

    doc.setFillColor(5, 150, 105);
    doc.triangle(8, 8, 24, 8, 8, 24, 'F');
    doc.triangle(W - 8, 8, W - 24, 8, W - 8, 24, 'F');
    doc.triangle(8, H - 8, 24, H - 8, 8, H - 24, 'F');
    doc.triangle(W - 8, H - 8, W - 24, H - 8, W - 8, H - 24, 'F');

    if (logo) drawImageContain(doc, logo, W / 2 - 15, 18, 30, 28, false);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(30, 58, 138);
    doc.text('PHYSICS ACADEMY', W / 2, 53, { align: 'center' });

    doc.setDrawColor(5, 150, 105);
    doc.setLineWidth(0.8);
    doc.line(W / 2 - 48, 56, W / 2 + 48, 56);

    doc.setFont('times', 'bold');
    doc.setFontSize(27);
    doc.setTextColor(4, 120, 87);
    doc.text('CERTIFICATE OF PARTICIPATION', W / 2, 69, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(109, 40, 217);
    doc.text('NEW YEAR PHYSICS QUIZ 2027', W / 2, 78, { align: 'center' });

    doc.setFont('times', 'italic');
    doc.setFontSize(13);
    doc.setTextColor(71, 85, 105);
    doc.text('This certificate is proudly presented to', W / 2, 93, { align: 'center' });

    const candName = String(reg.fullName || 'Candidate').trim();
    doc.setFont('times', 'bold');
    doc.setFontSize(candName.length > 32 ? 22 : 28);
    doc.setTextColor(15, 23, 42);
    doc.text(candName, W / 2, 109, { align: 'center' });

    doc.setDrawColor(5, 150, 105);
    doc.setLineWidth(0.7);
    doc.line(W / 2 - 75, 113, W / 2 + 75, 113);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11.5);
    doc.setTextColor(51, 65, 85);
    const bodyText = 'For actively participating in and successfully completing the New Year Physics Quiz 2027 conducted by Physics Academy, based on the syllabus of IIT JAM Physics and CSIR NET Physical Science.';
    doc.text(doc.splitTextToSize(bodyText, 212), W / 2, 125, { align: 'center' });

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10.5);
    doc.setTextColor(100, 116, 139);
    doc.text('We commend your dedication to strengthening your concepts in Physics and wish you continued success.', W / 2, 141, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Certificate ID: ${r.participationCertId}`, 28, 171);
    doc.text(`Registration ID: ${reg.registrationId || '-'}`, 28, 177.5);
    doc.text(`Examination Date: ${r.examDate || '-'}`, 28, 184);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(29, 78, 216);
    doc.text('https://www.physicsacademy.online', W / 2, 184, { align: 'center' });

    drawSignatoryBlock(doc, sig, W - 58, 175);

    doc.save(`Physics-Academy-Participation-Certificate-${reg.registrationId || 'NYQ2027'}.pdf`);
  }

  // ── 2. Certificate of Excellence PDF (A4 Landscape: STRICTLY >= 30 / 120) ──
  async function downloadCertificatePdf() {
    if (!global.jspdf || !global.jspdf.jsPDF) {
      notify('PDF generator failed to load. Please refresh and try again.', 'error');
      return;
    }
    let authData;
    try {
      authData = await authorizeDocument('excellence');
    } catch (err) {
      notify(friendlyError(err, 'Minimum 30 marks required to receive the Certificate of Excellence.'), 'error');
      return;
    }
    const { logo, sig } = await ensurePdfAssets();
    if (!sig) {
      notify('Official signature image could not load. Please retry in a moment.', 'error');
      return;
    }

    const reg = authData.candidate;
    const r = authData.result;
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = 297, H = 210;

    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, H, 'F');

    doc.setDrawColor(197, 150, 31);
    doc.setLineWidth(2.4);
    doc.rect(8, 8, W - 16, H - 16);
    doc.setDrawColor(29, 78, 216);
    doc.setLineWidth(0.7);
    doc.rect(12, 12, W - 24, H - 24);
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.4);
    doc.rect(14.5, 14.5, W - 29, H - 29);

    doc.setFillColor(29, 78, 216);
    doc.triangle(8, 8, 24, 8, 8, 24, 'F');
    doc.triangle(W - 8, 8, W - 24, 8, W - 8, 24, 'F');
    doc.triangle(8, H - 8, 24, H - 8, 8, H - 24, 'F');
    doc.triangle(W - 8, H - 8, W - 24, H - 8, W - 8, H - 24, 'F');

    if (logo) drawImageContain(doc, logo, W / 2 - 15, 18, 30, 28, false);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(30, 58, 138);
    doc.text('PHYSICS ACADEMY', W / 2, 53, { align: 'center' });

    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.8);
    doc.line(W / 2 - 48, 56, W / 2 + 48, 56);

    doc.setFont('times', 'bold');
    doc.setFontSize(28);
    doc.setTextColor(180, 83, 9);
    doc.text('CERTIFICATE OF EXCELLENCE', W / 2, 69, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(109, 40, 217);
    doc.text('NEW YEAR PHYSICS QUIZ 2027', W / 2, 78, { align: 'center' });

    doc.setFont('times', 'italic');
    doc.setFontSize(13);
    doc.setTextColor(71, 85, 105);
    doc.text('This certificate is proudly presented to', W / 2, 91, { align: 'center' });

    const candName = String(reg.fullName || 'Candidate').trim();
    doc.setFont('times', 'bold');
    doc.setFontSize(candName.length > 32 ? 22 : 28);
    doc.setTextColor(15, 23, 42);
    doc.text(candName, W / 2, 106, { align: 'center' });

    doc.setDrawColor(197, 150, 31);
    doc.setLineWidth(0.7);
    doc.line(W / 2 - 75, 110, W / 2 + 75, 110);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(51, 65, 85);
    const body1 = 'In recognition of successfully qualifying in the New Year Physics Quiz 2027 conducted by Physics Academy, based on the syllabus of IIT JAM Physics and CSIR NET Physical Science.';
    doc.text(doc.splitTextToSize(body1, 210), W / 2, 120, { align: 'center' });
    doc.text('The candidate has demonstrated strong knowledge and understanding of fundamental physics concepts.', W / 2, 134, { align: 'center' });

    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.8);
    doc.roundedRect(W / 2 - 36, 140, 72, 13, 3, 3, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(30, 58, 138);
    doc.text(`Score: ${r.totalMarks} / 120`, W / 2, 148.5, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Certificate ID: ${r.certificateId}`, 28, 171);
    doc.text(`Registration ID: ${reg.registrationId || '-'}`, 28, 177.5);
    doc.text(`Examination Date: ${r.examDate || '-'}`, 28, 184);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(29, 78, 216);
    doc.text('https://www.physicsacademy.online', W / 2, 184, { align: 'center' });

    drawSignatoryBlock(doc, sig, W - 58, 175);

    doc.save(`Physics-Academy-Certificate-Excellence-${reg.registrationId || 'NYQ2027'}.pdf`);
  }

  // ── 3. Official Scorecard PDF (A4 Portrait: ALL submitted candidates) ──
  async function downloadScorecardPdf() {
    if (!global.jspdf || !global.jspdf.jsPDF) {
      notify('PDF generator failed to load. Please refresh and try again.', 'error');
      return;
    }
    let authData;
    try {
      authData = await authorizeDocument('scorecard');
    } catch (err) {
      notify(friendlyError(err, 'Could not authorize Scorecard download.'), 'error');
      return;
    }
    const { logo, sig } = await ensurePdfAssets();
    if (!sig) {
      notify('Official signature image could not load. Please retry in a moment.', 'error');
      return;
    }

    const reg = authData.candidate;
    const r = authData.result;
    const eligible = Boolean(r.certificateEligible && Number(r.totalMarks) >= 30);

    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = 210, H = 297;

    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, H, 'F');

    doc.setDrawColor(29, 78, 216);
    doc.setLineWidth(1.2);
    doc.rect(10, 10, W - 20, H - 20);

    doc.setFillColor(30, 58, 138);
    doc.rect(10, 10, W - 20, 38, 'F');

    if (logo) {
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(18, 16, 26, 26, 3, 3, 'F');
      drawImageContain(doc, logo, 19.5, 17.5, 23, 23, false);
    }

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text('PHYSICS ACADEMY', W / 2 + 10, 23, { align: 'center' });
    doc.setFontSize(12);
    doc.setTextColor(253, 230, 138);
    doc.text('NEW YEAR PHYSICS QUIZ 2027', W / 2 + 10, 32, { align: 'center' });
    doc.setFontSize(10.5);
    doc.setTextColor(255, 255, 255);
    doc.text('OFFICIAL SCORECARD', W / 2 + 10, 40.5, { align: 'center' });

    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(147, 197, 253);
    doc.setLineWidth(0.6);
    doc.roundedRect(20, 56, W - 40, 27, 3, 3, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('TOTAL MARKS OBTAINED', W / 2, 63, { align: 'center' });
    doc.setFontSize(23);
    doc.setTextColor(30, 58, 138);
    doc.text(`${r.totalMarks !== undefined ? r.totalMarks : 0} / ${r.maxMarks || 120}`, W / 2, 73, { align: 'center' });
    doc.setFontSize(9.8);
    doc.setTextColor(109, 40, 217);
    doc.text(`Percentage: ${Number(r.percentage || 0).toFixed(2)}%   |   ${eligible ? 'Excellence Certificate: QUALIFIED' : 'Excellence Certificate: Min. 30 Marks Required'}`, W / 2, 79.5, { align: 'center' });

    const rows = [
      ['Candidate Full Name', reg.fullName || '-'],
      ['Registration ID', reg.registrationId || '-'],
      ['Educational Qualification', reg.qualification || '-'],
      ['Institution Name', reg.institution || 'Not Applicable'],
      ['Examination Name', 'New Year Physics Quiz 2027'],
      ['Examination Date', r.examDate || '-'],
      ['Total Questions', String(r.totalQuestions || 40)],
      ['Attempted Questions', String(r.attempted || 0)],
      ['Correct Answers', String(r.correct || 0)],
      ['Incorrect Answers', String(r.incorrect || 0)],
      ['Unattempted Questions', String(r.unattempted || 0)],
      ['Maximum Marks', String(r.maxMarks || 120)],
      ['Marks Obtained', String(r.totalMarks !== undefined ? r.totalMarks : 0)],
      ['Percentage', `${Number(r.percentage || 0).toFixed(2)}%`],
      ['Time Taken', formatMMSS(r.timeTakenSec || 0)],
      ['Certificate of Participation', `Eligible (${r.participationCertId || '-'})`],
      ['Certificate of Excellence', eligible ? `Qualified (${r.certificateId || '-'})` : 'Not Eligible (Min. 30 marks required)'],
      ['Unique Scorecard ID', r.scorecardId || '-']
    ];

    let y = 90;
    const rowH = 8.1;
    rows.forEach(([k, v], i) => {
      if (i % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(20, y, W - 40, rowH, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.rect(20, y, W - 40, rowH);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(30, 58, 138);
      doc.text(k, 24, y + 5.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      const valStr = String(v);
      doc.text(valStr.length > 52 ? valStr.slice(0, 52) + '...' : valStr, 88, y + 5.5);
      y += rowH;
    });

    // Official Signatory Block (bottom right)
    drawSignatoryBlock(doc, sig, W - 52, 260);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('System-generated from server-verified records.', 22, 266);
    doc.text('Official Website:', 22, 271);
    doc.setTextColor(29, 78, 216);
    doc.text('https://www.physicsacademy.online', 22, 275.5);

    doc.save(`Physics-Academy-Scorecard-${reg.registrationId || 'NYQ2027'}.pdf`);
  }

  function openSamplePreview(src, title, subtitle) {
    const modal = el('q27SampleModal');
    const img = el('q27SampleImg');
    if (!modal || !img) return;
    img.src = src;
    img.alt = title || 'Sample preview';
    if (el('q27SampleTitle')) el('q27SampleTitle').textContent = title || 'Sample Preview';
    if (el('q27SampleSub')) el('q27SampleSub').textContent = subtitle || '';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeSamplePreview() {
    const modal = el('q27SampleModal');
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ── Init ──
  document.addEventListener('DOMContentLoaded', async () => {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSamplePreview();
    });
    purgeLegacyExposedToken();
    applyRegistrationWindowUI(getLocalIstWindow());

    const regForm = el('q27RegForm');
    if (regForm) regForm.addEventListener('submit', submitRegistration);
    const resumeForm = el('q27ResumeForm');
    if (resumeForm) resumeForm.addEventListener('submit', submitResumeRegistration);

    await loadSession();
    if (state.registration && state.registration.paymentStatus === 'payment_successful') {
      await routeAuthenticatedUser();
    } else {
      showView('q27LandingView');
    }
  });

  global.Quiz2027 = {
    openRegisterModal,
    closeRegisterModal,
    submitRegistration,
    openResumeModal,
    closeResumeModal,
    startExamination,
    selectOption,
    saveAndNext,
    nextQuestion,
    prevQuestion,
    markForReview,
    clearResponse,
    jumpTo,
    openSubmitModal,
    closeSubmitModal,
    submitExamination,
    toggleCalculator,
    calcToggleCollapse,
    calcToggleMode,
    calcKey,
    toggleAnswerReview,
    closeAnswerReview,
    setReviewFilter,
    downloadParticipationCertificatePdf,
    downloadCertificatePdf,
    downloadScorecardPdf,
    openSamplePreview,
    closeSamplePreview
  };
})(window);
