/**
 * Physics Academy — New Year Physics Quiz 2027
 * Shared Backend Helpers: IST Window, HMAC Tokens, Cookies, Supabase REST Client,
 * Server-Side Scoring & Certificate/Scorecard ID Generation.
 *
 * Environment variables (server-only, never exposed to client):
 *   - RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
 *   - SUPABASE_URL (defaults to existing project URL)
 *   - SUPABASE_SERVICE_KEY (service_role key for persistent DB writes & RLS bypass)
 *   - QUIZ_2027_SIGNING_SECRET (optional dedicated secret; falls back to PURCHASE_ACCESS_SIGNING_SECRET / RAZORPAY_KEY_SECRET)
 *   - QUIZ_2027_ADMIN_KEY (optional admin API key for Quiz 2027 admin endpoint)
 */
'use strict';

const crypto = require('crypto');
const { QUIZ_2027_META, QUIZ_2027_QUESTIONS } = require('../_data/quiz-2027-bank.js');
const { setCorsHeaders, parseJsonBody, verifyRazorpaySignature, fetchRazorpayPayment, fetchRazorpayOrder, makeRazorpayAuthHeader } = require('./purchase-auth.js');

const COOKIE_NAME = 'pa_quiz2027';
const COOKIE_MAX_AGE_SEC = 365 * 24 * 60 * 60;
const DEFAULT_SUPABASE_URL = 'https://pikgzmzxcutuywetrect.supabase.co';

const ALLOWED_QUALIFICATIONS = [
  'High School Student',
  'Undergraduate (UG) – Pursuing',
  'Undergraduate (UG) – Completed',
  'Postgraduate (PG) – Pursuing',
  'Postgraduate (PG) – Completed',
  'Physics Aspirant',
  'Others'
];

function getSigningSecret() {
  return (
    process.env.QUIZ_2027_SIGNING_SECRET ||
    process.env.PURCHASE_ACCESS_SIGNING_SECRET ||
    process.env.RAZORPAY_KEY_SECRET ||
    ''
  );
}

function getSupabaseConfig() {
  const url = String(process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).trim().replace(/\/+$/, '');
  const serviceKey = String(process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const anonKey = String(process.env.SUPABASE_ANON_KEY || '').trim();
  const validUrl = /^https?:\/\/[A-Za-z0-9.-]+(?::\d+)?(?:\/.*)?$/i.test(url);
  return {
    url: validUrl ? url : '',
    serviceKey,
    anonKey,
    configured: Boolean(validUrl && serviceKey)
  };
}

async function supabaseRest(path, options) {
  const cfg = getSupabaseConfig();
  if (!cfg.configured) return { ok: false, skipped: true, unreachable: false, status: 0, data: null };
  const opts = options || {};
  const headers = Object.assign({
    apikey: cfg.serviceKey,
    Authorization: `Bearer ${cfg.serviceKey}`,
    'Content-Type': 'application/json'
  }, opts.headers || {});
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
  try {
    const res = await fetch(`${cfg.url}/rest/v1${path}`, {
      method: opts.method || 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: controller ? controller.signal : undefined
    });
    const text = await res.text().catch(() => '');
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch (e) { data = text; }
    }
    return { ok: res.ok, skipped: false, unreachable: false, status: res.status, data };
  } catch (err) {
    const causeMsg = (err && err.cause && (err.cause.code || err.cause.message)) || '';
    console.error('quiz-2027 supabaseRest unreachable:', path, (err && err.message) || err, causeMsg);
    return {
      ok: false,
      skipped: false,
      unreachable: true,
      status: 0,
      error: causeMsg || (err && err.message) || 'Database unreachable',
      data: null
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function getRegistrationWindowStatus(nowMs) {
  const now = typeof nowMs === 'number' ? nowMs : Date.now();
  const openMs = Date.parse(QUIZ_2027_META.registrationOpenIso);
  const closeMs = Date.parse(QUIZ_2027_META.registrationCloseIso);
  let state = 'open';
  if (now < openMs) state = 'upcoming';
  else if (now > closeMs) state = 'closed';
  return {
    state,
    isOpen: state === 'open',
    opensAtIso: QUIZ_2027_META.registrationOpenIso,
    closesAtIso: QUIZ_2027_META.registrationCloseIso,
    serverNowIso: new Date(now).toISOString(),
    serverNowMs: now
  };
}

function timingSafeEqualStr(a, b) {
  const ba = Buffer.from(String(a || ''), 'utf8');
  const bb = Buffer.from(String(b || ''), 'utf8');
  if (!ba.length || ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function toBase64Url(str) {
  return Buffer.from(str, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const padded = String(b64 || '').replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(padded + '='.repeat((4 - (padded.length % 4)) % 4), 'base64').toString('utf8');
}

function getSessionSigningKey() {
  const base = getSigningSecret();
  if (!base) return '';
  // Distinct v2 signing key revokes all previously exposed v1 (`q27.*`) access tokens
  // without deleting any paid registrations in Razorpay or Supabase.
  return crypto.createHmac('sha256', base).update('pa-quiz2027-httponly-session-v2').digest();
}

function signSessionToken(payloadObj) {
  const key = getSessionSigningKey();
  if (!key || !payloadObj) return '';
  const payloadB64 = toBase64Url(JSON.stringify(Object.assign({ v: 2 }, payloadObj)));
  const sig = crypto.createHmac('sha256', key).update(`q27v2.${payloadB64}`).digest('base64url');
  return `q27v2.${payloadB64}.${sig}`;
}

function verifySessionToken(token) {
  const key = getSessionSigningKey();
  if (!token || !key) return null;
  const parts = String(token).trim().split('.');
  // Rejects all legacy exposed `q27.*` tokens strictly
  if (parts.length !== 3 || parts[0] !== 'q27v2') return null;
  const expected = crypto.createHmac('sha256', key).update(`q27v2.${parts[1]}`).digest('base64url');
  if (!timingSafeEqualStr(expected, parts[2])) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(parts[1]));
    if (!parsed || parsed.v !== 2 || !parsed.regId) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function readTokenFromRequest(req) {
  // Strictly authenticate via HttpOnly cookie only — never accept raw exposed Bearer tokens
  const cookieHeader = (req.headers && req.headers.cookie) || '';
  if (cookieHeader && typeof cookieHeader === 'string') {
    const parts = cookieHeader.split(';');
    for (const part of parts) {
      const idx = part.indexOf('=');
      if (idx <= 0) continue;
      if (part.slice(0, idx).trim() !== COOKIE_NAME) continue;
      let val = part.slice(idx + 1).trim();
      try { val = decodeURIComponent(val); } catch (e) {}
      const verified = verifySessionToken(val);
      if (verified) return { session: verified, token: val };
    }
  }
  return null;
}

function buildQuizSessionCookieHeader(req, token) {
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
  if (host === 'physicsacademy.online' || host.endsWith('.physicsacademy.online')) {
    attrs.push('Domain=.physicsacademy.online');
  }
  return attrs.join('; ');
}

function setSessionCookie(req, res, sessionObj) {
  const token = signSessionToken(sessionObj);
  if (!token) return '';
  if (token.length <= 3800) {
    res.setHeader('Set-Cookie', buildQuizSessionCookieHeader(req, token));
  }
  return token;
}

async function hydrateQuizSession(session) {
  const regId = session.regId;
  const out = {
    registration: {
      registrationId: regId,
      fullName: session.name,
      email: session.email || '',
      qualification: session.qual,
      institution: session.inst,
      paymentId: session.payId,
      orderId: session.ordId,
      paymentStatus: 'payment_successful',
      paidAt: session.paidAt
    },
    attempt: session.startedAt ? {
      startedAt: session.startedAt,
      expiresAt: session.expiresAt,
      status: session.res ? 'submitted' : 'in_progress'
    } : null,
    result: session.res ? Object.assign({}, session.res, {
      participationEligible: true,
      participationCertId: session.res.participationCertId || computeParticipationCertId(regId),
      ans: undefined
    }) : null
  };

  const attRes = await supabaseRest(`/quiz_2027_attempts?registration_id=eq.${encodeURIComponent(regId)}&select=*`);
  if (attRes.ok && Array.isArray(attRes.data) && attRes.data[0]) {
    const att = attRes.data[0];
    out.attempt = {
      attemptId: att.attempt_id,
      startedAt: Date.parse(att.started_at),
      expiresAt: Date.parse(att.expires_at),
      submittedAt: att.submitted_at,
      status: att.status,
      timeTakenSec: att.time_taken_sec
    };
  }

  const resDb = await supabaseRest(`/quiz_2027_results?registration_id=eq.${encodeURIComponent(regId)}&select=*`);
  if (resDb.ok && Array.isArray(resDb.data) && resDb.data[0]) {
    const r = resDb.data[0];
    const [certDb, scDb] = await Promise.all([
      supabaseRest(`/quiz_2027_certificates?registration_id=eq.${encodeURIComponent(regId)}&select=certificate_id,issue_date`),
      supabaseRest(`/quiz_2027_scorecards?registration_id=eq.${encodeURIComponent(regId)}&select=scorecard_id,issued_at`)
    ]);
    const totalMarks = Number(r.total_marks || 0);
    const eligible = Boolean(r.certificate_eligible && totalMarks >= QUIZ_2027_META.certificateMinMarks);
    out.result = {
      totalQuestions: r.total_questions,
      attempted: r.attempted_questions,
      unattempted: r.unattempted_questions,
      correct: r.correct_answers,
      incorrect: r.incorrect_answers,
      totalMarks,
      maxMarks: r.max_marks,
      percentage: Number(r.percentage),
      timeTakenSec: r.time_taken_sec,
      certificateEligible: eligible,
      participationEligible: true,
      participationCertId: computeParticipationCertId(regId),
      examDate: r.exam_date,
      certificateId: eligible && (certDb.ok && certDb.data && certDb.data[0]) ? certDb.data[0].certificate_id : null,
      issueDate: (certDb.ok && certDb.data && certDb.data[0]) ? certDb.data[0].issue_date : r.exam_date,
      scorecardId: (scDb.ok && scDb.data && scDb.data[0]) ? scDb.data[0].scorecard_id : null
    };
  }

  return out;
}

function hashToken(tok) {
  return crypto.createHash('sha256').update(String(tok || '')).digest('hex');
}

function generateRegistrationId() {
  return `PA-NYQ27-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

function computeCertificateId(regId, score) {
  const secret = getSigningSecret() || 'pa-nyq27-fallback';
  const digest = crypto.createHmac('sha256', secret).update(`cert:${regId}:${score}`).digest('hex').slice(0, 10).toUpperCase();
  return `PA-CERT-NYQ27-${digest}`;
}

function computeParticipationCertId(regId) {
  const secret = getSigningSecret() || 'pa-nyq27-fallback';
  const digest = crypto.createHmac('sha256', secret).update(`part:${regId}`).digest('hex').slice(0, 10).toUpperCase();
  return `PA-PART-NYQ27-${digest}`;
}

function computeScorecardId(regId, score) {
  const secret = getSigningSecret() || 'pa-nyq27-fallback';
  const digest = crypto.createHmac('sha256', secret).update(`sc:${regId}:${score}`).digest('hex').slice(0, 10).toUpperCase();
  return `PA-SC-NYQ27-${digest}`;
}

function encodeAnswersCompact(responsesObj) {
  const map = responsesObj && typeof responsesObj === 'object' ? responsesObj : {};
  let s = '';
  for (let n = 1; n <= QUIZ_2027_META.totalQuestions; n++) {
    const raw = map[n] !== undefined ? map[n] : map[String(n)];
    const sel = String(raw || '').trim().toUpperCase();
    s += ['A', 'B', 'C', 'D'].includes(sel) ? sel : '-';
  }
  return s;
}

function decodeAnswersCompact(compactStr) {
  const out = {};
  const s = String(compactStr || '');
  for (let n = 1; n <= Math.min(QUIZ_2027_META.totalQuestions, s.length); n++) {
    const ch = s[n - 1].toUpperCase();
    if (['A', 'B', 'C', 'D'].includes(ch)) out[n] = ch;
  }
  return out;
}

function isValidEmail(email) {
  const s = String(email || '').trim();
  if (!s) return true; // optional!
  return s.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}

/**
 * Authoritatively grade Q1–Q40 on the server.
 * STRICT: Returns aggregate counts & score ONLY — NEVER exposes answer keys!
 */
function gradeQuiz2027Responses(responsesObj) {
  const map = responsesObj && typeof responsesObj === 'object' ? responsesObj : {};
  let attempted = 0;
  let correct = 0;
  let incorrect = 0;

  QUIZ_2027_QUESTIONS.forEach((q) => {
    const raw = map[q.number] !== undefined ? map[q.number] : map[String(q.number)];
    const sel = String(raw || '').trim().toUpperCase();
    if (!['A', 'B', 'C', 'D'].includes(sel)) return;
    attempted++;
    if (sel === q.correctOption) correct++;
    else incorrect++;
  });

  const totalQuestions = QUIZ_2027_META.totalQuestions;
  const unattempted = totalQuestions - attempted;
  const totalMarks = correct * QUIZ_2027_META.marksPerCorrect;
  const maxMarks = QUIZ_2027_META.maxMarks;
  const percentage = Number(((totalMarks / maxMarks) * 100).toFixed(2));
  const certificateEligible = totalMarks >= QUIZ_2027_META.certificateMinMarks;

  return {
    totalQuestions,
    attempted,
    unattempted,
    correct,
    incorrect,
    totalMarks,
    maxMarks,
    percentage,
    certificateEligible
  };
}

function formatDateIst(isoOrMs) {
  const d = new Date(isoOrMs || Date.now());
  try {
    return d.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  } catch (e) {
    return d.toISOString().slice(0, 10);
  }
}

module.exports = {
  COOKIE_NAME,
  ALLOWED_QUALIFICATIONS,
  QUIZ_2027_META,
  getSigningSecret,
  getSupabaseConfig,
  supabaseRest,
  getRegistrationWindowStatus,
  timingSafeEqualStr,
  signSessionToken,
  verifySessionToken,
  readTokenFromRequest,
  buildQuizSessionCookieHeader,
  setSessionCookie,
  hydrateQuizSession,
  hashToken,
  generateRegistrationId,
  computeCertificateId,
  computeParticipationCertId,
  computeScorecardId,
  encodeAnswersCompact,
  decodeAnswersCompact,
  isValidEmail,
  gradeQuiz2027Responses,
  formatDateIst,
  setCorsHeaders,
  parseJsonBody,
  verifyRazorpaySignature,
  fetchRazorpayPayment,
  fetchRazorpayOrder,
  makeRazorpayAuthHeader
};
