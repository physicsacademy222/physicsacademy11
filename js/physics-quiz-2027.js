/**
 * Physics Academy — New Year Physics Quiz 2027 Client Engine
 * Handles IST registration window, Razorpay ₹49 registration & verification,
 * token-based resume (works with optional empty email), 60-min CBT examination
 * with auto-save & refresh persistence, server-side evaluation (ZERO answer keys
 * exposed), Result view, A4 Landscape Certificate PDF & A4 Portrait Scorecard PDF.
 */
(function (global) {
  'use strict';

  const TOKEN_KEY = 'pa_quiz2027_token';
  const LOCAL_PROGRESS_PREFIX = 'pa_quiz2027_prog_';
  const LETTERS = ['A', 'B', 'C', 'D'];

  const state = {
    accessToken: '',
    registrationWindow: { state: 'open', isOpen: true },
    registration: null,
    attempt: null,
    result: null,
    questions: [],
    responses: {},      // { 1: 'D', ... }
    statuses: {},       // { 1: 'answered' | 'unanswered' | 'marked' | 'not_visited' }
    currentIndex: 0,    // 0..39
    expiresAtMs: 0,
    startedAtMs: 0,
    clockOffsetMs: 0,   // serverNow - clientNow
    timerHandle: null,
    saveTimerHandle: null,
    submitting: false,
    payInFlight: false,
    logoDataUrl: null,
    idempotencyKey: ''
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
      return fallback || 'Unable to connect to the payment server right now. Please check your internet connection and try again.';
    }
    return raw;
  }

  function apiBase() {
    const cfg = global.PA_PLATFORM_CONFIG || {};
    return String(cfg.paymentApiBaseUrl || (global.location ? global.location.origin : '')).replace(/\/+$/, '');
  }

  function getSavedToken() {
    try {
      return state.accessToken || localStorage.getItem(TOKEN_KEY) || '';
    } catch (e) {
      return state.accessToken || '';
    }
  }

  function saveToken(tok) {
    if (!tok || !String(tok).startsWith('q27.')) return;
    state.accessToken = tok;
    try { localStorage.setItem(TOKEN_KEY, tok); } catch (e) {}
  }

  function authHeaders(extra) {
    const h = Object.assign({}, extra || {});
    const tok = getSavedToken();
    if (tok) h.Authorization = `Bearer ${tok}`;
    return h;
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
    // Protect LaTeX blocks before escaping HTML
    text = text.replace(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g, (m) => {
      tokens.push(m);
      return `@@Q27M_${tokens.length - 1}@@`;
    });
    let safe = escapeHtml(text);
    // Paragraph formatting
    const paras = safe.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    safe = paras.length > 1
      ? paras.map((p) => `<p style="margin:0 0 10px;">${p.replace(/\n/g, '<br/>')}</p>`).join('')
      : safe.replace(/\n/g, '<br/>');
    return safe.replace(/@@Q27M_(\d+)@@/g, (_, idx) => tokens[Number(idx)] || '');
  }

  function renderMath(container) {
    if (!container) return;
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
    } else {
      // KaTeX auto-render loads deferred; retry shortly
      setTimeout(() => {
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
      }, 350);
    }
  }

  function showView(viewId) {
    ['q27LandingView', 'q27InstructionView', 'q27CbtView', 'q27ResultView'].forEach((id) => {
      const node = el(id);
      if (node) node.style.display = id === viewId ? 'block' : 'none';
    });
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

  // Fallback IST check before server response finishes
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
    if (el('q27InstTokenCode')) el('q27InstTokenCode').textContent = getSavedToken();
  }

  function copyAccessToken() {
    const tok = getSavedToken();
    if (!tok) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tok).then(() => {
        if (typeof global.showToast === 'function') global.showToast('Registration Access Token copied! Save it safely.', 'success');
      }).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = tok;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }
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

  // ── Registration & Razorpay Checkout ──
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
            saveToken(vData.accessToken);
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

  async function submitResumeToken(ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    const raw = (el('q27TokenInput').value || '').trim();
    const msg = el('q27ResumeMsg');
    if (!raw) return;
    msg.innerHTML = '<div class="q27-alert q27-alert-warn">Verifying token...</div>';
    try {
      const res = await fetch(`${apiBase()}/api/quiz-2027?route=session`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: raw })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.authenticated) {
        throw new Error(data.error || 'Could not verify token.');
      }
      saveToken(data.accessToken);
      state.registration = data.registration;
      state.attempt = data.attempt;
      state.result = data.result;
      closeResumeModal();
      routeAuthenticatedUser();
    } catch (err) {
      msg.innerHTML = `<div class="q27-alert q27-alert-err">${escapeHtml(friendlyError(err, 'Unable to verify your Registration Access Token right now. Please try again.'))}</div>`;
    }
  }

  // ── Session Loading & Routing ──
  async function loadSession() {
    try {
      const res = await fetch(`${apiBase()}/api/quiz-2027?route=session`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: authHeaders()
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.registrationWindow) applyRegistrationWindowUI(data.registrationWindow);
      if (data.authenticated) {
        if (data.accessToken) saveToken(data.accessToken);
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
          headers: authHeaders({ 'Content-Type': 'application/json' }),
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
        headers: authHeaders({ 'Content-Type': 'application/json' }),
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
      if (data.accessToken) saveToken(data.accessToken);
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
        cache: 'no-store',
        headers: authHeaders()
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
    if (state.statuses[q.number] !== 'marked') {
      state.statuses[q.number] = 'answered';
    }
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

  function nextQuestion() {
    if (state.currentIndex < 39) renderQuestion(state.currentIndex + 1);
  }

  function prevQuestion() {
    if (state.currentIndex > 0) renderQuestion(state.currentIndex - 1);
  }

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
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          responses: state.responses,
          autoSubmitted: Boolean(autoSubmitted)
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.result) {
        throw new Error(data.error || 'Could not submit examination.');
      }
      if (data.accessToken) saveToken(data.accessToken);
      state.result = data.result;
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

  // ── Result View (NO Answer Key / NO Answer Review!) ──
  function renderResultView() {
    const reg = state.registration || {};
    const r = state.result || {};
    const eligible = Boolean(r.certificateEligible && Number(r.totalMarks) >= 30);

    el('q27ResSub').textContent = `${reg.fullName || 'Candidate'} • ${reg.registrationId || ''}`;
    el('q27ResScoreBig').textContent = String(r.totalMarks !== undefined ? r.totalMarks : 0);
    el('q27ResPct').textContent = `${Number(r.percentage || 0).toFixed(2)}%`;
    el('q27ResAtt').textContent = `${r.attempted || 0} / ${r.totalQuestions || 40}`;
    el('q27ResCorr').textContent = String(r.correct || 0);
    el('q27ResInc').textContent = String(r.incorrect || 0);
    el('q27ResUnatt').textContent = String(r.unattempted || 0);
    el('q27ResTime').textContent = formatMMSS(r.timeTakenSec || 0);
    el('q27ResDate').textContent = r.examDate || '—';
    el('q27ResCertStatus').textContent = eligible ? 'Qualified ✓' : 'Not Qualified';
    el('q27ResCertStatus').style.color = eligible ? '#059669' : '#64748B';

    el('q27ResName').textContent = reg.fullName || '—';
    el('q27ResRegId').textContent = reg.registrationId || '—';
    el('q27ResQual').textContent = reg.qualification || '—';
    el('q27ResInst').textContent = reg.institution || 'Not Applicable';
    el('q27ResScorecardId').textContent = r.scorecardId || '—';

    const banner = el('q27ResEligBanner');
    const certBtn = el('q27DownloadCertBtn');
    const certRow = el('q27ResCertIdRow');
    if (eligible && r.certificateId) {
      banner.innerHTML = `<div class="q27-alert q27-alert-ok" style="text-align:center; padding:16px;">
        <div style="font-family:'Poppins',sans-serif; font-size:1.15rem; font-weight:900; color:#065F46; margin-bottom:4px;">CONGRATULATIONS!</div>
        You have successfully qualified for the Certificate of Excellence in the New Year Physics Quiz 2027 conducted by Physics Academy.
      </div>`;
      certBtn.style.display = 'inline-flex';
      certBtn.disabled = false;
      certRow.style.display = 'table-row';
      el('q27ResCertId').textContent = r.certificateId;
    } else {
      banner.innerHTML = `<div class="q27-alert" style="background:#F8FAFC; border:1px solid #CBD5E1; color:#334155; text-align:center; padding:16px;">
        Thank you for participating in the New Year Physics Quiz 2027. Continue strengthening your physics knowledge and preparing for future examinations.
      </div>`;
      certBtn.style.display = 'none';
      certBtn.disabled = true;
      certRow.style.display = 'none';
    }
  }

  // ── Logo Loader for Crisp PDF Embedding ──
  function loadLogoDataUrl() {
    if (state.logoDataUrl) return Promise.resolve(state.logoDataUrl);
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = img.naturalWidth || 512;
          c.height = img.naturalHeight || 512;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0);
          state.logoDataUrl = c.toDataURL('image/jpeg', 0.95);
          resolve(state.logoDataUrl);
        } catch (e) {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = '/images/physics-academy-logo.jpg';
    });
  }

  // ── Certificate of Excellence PDF (A4 Landscape: 297 × 210 mm) ──
  async function downloadCertificatePdf() {
    const r = state.result || {};
    const reg = state.registration || {};
    if (!r.certificateEligible || Number(r.totalMarks) < 30 || !r.certificateId) {
      if (typeof global.showToast === 'function') global.showToast('Certificate is only available for scores of 30/120 or above.', 'error');
      return;
    }
    if (!global.jspdf || !global.jspdf.jsPDF) {
      if (typeof global.showToast === 'function') global.showToast('PDF generator failed to load. Please refresh and try again.', 'error');
      return;
    }

    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = 297, H = 210;

    // Pure white background
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, H, 'F');

    // Elegant double golden border + royal blue accent frame
    doc.setDrawColor(197, 150, 31);
    doc.setLineWidth(2.4);
    doc.rect(8, 8, W - 16, H - 16);
    doc.setDrawColor(29, 78, 216);
    doc.setLineWidth(0.7);
    doc.rect(12, 12, W - 24, H - 24);
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.4);
    doc.rect(14.5, 14.5, W - 29, H - 29);

    // Subtle royal blue corner accents
    doc.setFillColor(29, 78, 216);
    doc.triangle(8, 8, 24, 8, 8, 24, 'F');
    doc.triangle(W - 8, 8, W - 24, 8, W - 8, 24, 'F');
    doc.triangle(8, H - 8, 24, H - 8, 8, H - 24, 'F');
    doc.triangle(W - 8, H - 8, W - 24, H - 8, W - 8, H - 24, 'F');

    // Physics Academy Logo
    const logo = await loadLogoDataUrl();
    if (logo) {
      doc.addImage(logo, 'JPEG', W / 2 - 14, 18, 28, 28);
    }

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

    // Candidate Full Name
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
    const wrapped1 = doc.splitTextToSize(body1, 210);
    doc.text(wrapped1, W / 2, 120, { align: 'center' });

    doc.text('The candidate has demonstrated knowledge and understanding of fundamental physics concepts.', W / 2, 134, { align: 'center' });

    // Golden score highlight pill
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.8);
    doc.roundedRect(W / 2 - 36, 141, 72, 13, 3, 3, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(30, 58, 138);
    doc.text(`Score: ${r.totalMarks} / 120`, W / 2, 149.5, { align: 'center' });

    // Metadata footer columns
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Certificate ID: ${r.certificateId}`, 28, 174);
    doc.text(`Registration ID: ${reg.registrationId || '-'}`, 28, 180);
    doc.text(`Examination Date: ${r.examDate || '-'}`, 28, 186);

    doc.text(`Date of Issue: ${r.issueDate || r.examDate || '-'}`, W / 2, 186, { align: 'center' });

    // Official signature area (right)
    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(0.5);
    doc.line(W - 88, 176, W - 28, 176);
    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.setTextColor(30, 58, 138);
    doc.text('Physics Academy', W - 58, 173, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('Physics Academy', W - 58, 182, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(100, 116, 139);
    doc.text('Academic Examination Board', W - 58, 187, { align: 'center' });

    doc.save(`Physics-Academy-Certificate-${reg.registrationId || 'NYQ2027'}.pdf`);
  }

  // ── Official Scorecard PDF (A4 Portrait: 210 × 297 mm) ──
  async function downloadScorecardPdf() {
    const r = state.result || {};
    const reg = state.registration || {};
    if (!global.jspdf || !global.jspdf.jsPDF) {
      if (typeof global.showToast === 'function') global.showToast('PDF generator failed to load. Please refresh and try again.', 'error');
      return;
    }

    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = 210, H = 297;
    const eligible = Boolean(r.certificateEligible && Number(r.totalMarks) >= 30);

    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, H, 'F');

    // Top border & header
    doc.setDrawColor(29, 78, 216);
    doc.setLineWidth(1.2);
    doc.rect(10, 10, W - 20, H - 20);

    doc.setFillColor(30, 58, 138);
    doc.rect(10, 10, W - 20, 40, 'F');

    const logo = await loadLogoDataUrl();
    if (logo) {
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(18, 17, 26, 26, 3, 3, 'F');
      doc.addImage(logo, 'JPEG', 19.5, 18.5, 23, 23);
    }

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text('PHYSICS ACADEMY', W / 2 + 10, 24, { align: 'center' });
    doc.setFontSize(12);
    doc.setTextColor(253, 230, 138);
    doc.text('NEW YEAR PHYSICS QUIZ 2027', W / 2 + 10, 33, { align: 'center' });
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text('OFFICIAL SCORECARD', W / 2 + 10, 42, { align: 'center' });

    // Score Summary Box
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(147, 197, 253);
    doc.setLineWidth(0.6);
    doc.roundedRect(20, 60, W - 40, 30, 3, 3, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('TOTAL MARKS OBTAINED', W / 2, 68, { align: 'center' });
    doc.setFontSize(26);
    doc.setTextColor(30, 58, 138);
    doc.text(`${r.totalMarks !== undefined ? r.totalMarks : 0} / ${r.maxMarks || 120}`, W / 2, 79, { align: 'center' });
    doc.setFontSize(11);
    doc.setTextColor(109, 40, 217);
    doc.text(`Percentage: ${Number(r.percentage || 0).toFixed(2)}%   |   ${eligible ? 'Certificate of Excellence: QUALIFIED' : 'Certificate Eligibility: Below 30/120'}`, W / 2, 86, { align: 'center' });

    // Structured Detail Table
    const rows = [
      ['Candidate Name', reg.fullName || '—'],
      ['Registration ID', reg.registrationId || '—'],
      ['Educational Qualification', reg.qualification || '—'],
      ['Institution Name', reg.institution || 'Not Applicable'],
      ['Examination Name', 'New Year Physics Quiz 2027'],
      ['Examination Date', r.examDate || '—'],
      ['Total Questions', String(r.totalQuestions || 40)],
      ['Attempted Questions', String(r.attempted || 0)],
      ['Unattempted Questions', String(r.unattempted || 0)],
      ['Correct Answers', String(r.correct || 0)],
      ['Incorrect Answers', String(r.incorrect || 0)],
      ['Maximum Marks', String(r.maxMarks || 120)],
      ['Marks Obtained', String(r.totalMarks !== undefined ? r.totalMarks : 0)],
      ['Percentage', `${Number(r.percentage || 0).toFixed(2)}%`],
      ['Time Taken', formatMMSS(r.timeTakenSec || 0)],
      ['Certificate Eligibility Status', eligible ? 'Qualified (Score >= 30/120)' : 'Not Qualified (Score < 30/120)'],
      ['Unique Scorecard ID', r.scorecardId || '—']
    ];
    if (eligible && r.certificateId) {
      rows.push(['Certificate ID', r.certificateId]);
    }

    let y = 100;
    const rowH = 9.2;
    rows.forEach(([k, v], i) => {
      if (i % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(20, y, W - 40, rowH, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.rect(20, y, W - 40, rowH);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 58, 138);
      doc.text(k, 24, y + 6.2);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      const valStr = String(v);
      doc.text(valStr.length > 52 ? valStr.slice(0, 52) + '...' : valStr, 92, y + 6.2);
      y += rowH;
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(100, 116, 139);
    doc.text('This scorecard is system-generated from server-verified evaluation records of Physics Academy.', W / 2, H - 22, { align: 'center' });
    doc.text('https://www.physicsacademy.online  |  New Year Physics Quiz 2027', W / 2, H - 17, { align: 'center' });

    doc.save(`Physics-Academy-Scorecard-${reg.registrationId || 'NYQ2027'}.pdf`);
  }

  // ── Init ──
  document.addEventListener('DOMContentLoaded', async () => {
    applyRegistrationWindowUI(getLocalIstWindow());
    const regForm = el('q27RegForm');
    if (regForm) regForm.addEventListener('submit', submitRegistration);
    const resumeForm = el('q27ResumeForm');
    if (resumeForm) resumeForm.addEventListener('submit', submitResumeToken);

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
    copyAccessToken,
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
    downloadCertificatePdf,
    downloadScorecardPdf
  };
})(window);
