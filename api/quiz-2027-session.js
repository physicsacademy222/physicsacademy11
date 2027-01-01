/**
 * Physics Academy — New Year Physics Quiz 2027
 * GET /api/quiz-2027-session  -> IST registration window + verified candidate session
 * POST /api/quiz-2027-session -> Resume paid registration using signed accessToken
 *
 * Works cleanly even when email is blank (optional). Never returns answer keys.
 */
'use strict';

const {
  getRegistrationWindowStatus,
  readTokenFromRequest,
  verifySessionToken,
  setSessionCookie,
  supabaseRest,
  setCorsHeaders,
  parseJsonBody
} = require('./_lib/quiz-2027-auth.js');

async function hydrateFromSupabase(session) {
  const out = {
    registration: {
      registrationId: session.regId,
      fullName: session.name,
      email: session.email || '',
      qualification: session.qual,
      institution: session.inst,
      paymentId: session.payId,
      orderId: session.ordId,
      paymentStatus: 'Payment Successful',
      paidAt: session.paidAt
    },
    attempt: session.startedAt ? {
      startedAt: session.startedAt,
      expiresAt: session.expiresAt,
      status: session.res ? 'submitted' : 'in_progress'
    } : null,
    result: session.res || null
  };

  const attRes = await supabaseRest(`/quiz_2027_attempts?registration_id=eq.${encodeURIComponent(session.regId)}&select=*`);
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

  const resDb = await supabaseRest(`/quiz_2027_results?registration_id=eq.${encodeURIComponent(session.regId)}&select=*`);
  if (resDb.ok && Array.isArray(resDb.data) && resDb.data[0]) {
    const r = resDb.data[0];
    const [certDb, scDb] = await Promise.all([
      supabaseRest(`/quiz_2027_certificates?registration_id=eq.${encodeURIComponent(session.regId)}&select=certificate_id,issue_date`),
      supabaseRest(`/quiz_2027_scorecards?registration_id=eq.${encodeURIComponent(session.regId)}&select=scorecard_id,issued_at`)
    ]);
    out.result = {
      totalQuestions: r.total_questions,
      attempted: r.attempted_questions,
      unattempted: r.unattempted_questions,
      correct: r.correct_answers,
      incorrect: r.incorrect_answers,
      totalMarks: r.total_marks,
      maxMarks: r.max_marks,
      percentage: Number(r.percentage),
      timeTakenSec: r.time_taken_sec,
      certificateEligible: Boolean(r.certificate_eligible),
      examDate: r.exam_date,
      certificateId: (certDb.ok && certDb.data && certDb.data[0]) ? certDb.data[0].certificate_id : null,
      issueDate: (certDb.ok && certDb.data && certDb.data[0]) ? certDb.data[0].issue_date : r.exam_date,
      scorecardId: (scDb.ok && scDb.data && scDb.data[0]) ? scDb.data[0].scorecard_id : null
    };
  }

  return out;
}

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const win = getRegistrationWindowStatus();

  if (req.method === 'POST') {
    const body = parseJsonBody(req);
    const rawToken = String(body.accessToken || '').trim();
    const verified = verifySessionToken(rawToken);
    if (!verified || verified.status !== 'payment_successful') {
      return res.status(401).json({
        error: 'Invalid or unrecognized Registration Access Token. Please copy the exact token issued after payment.'
      });
    }
    const reIssued = setSessionCookie(req, res, verified);
    const hydrated = await hydrateFromSupabase(verified);
    return res.status(200).json(Object.assign({
      ok: true,
      authenticated: true,
      accessToken: reIssued,
      registrationWindow: win
    }, hydrated));
  }

  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const found = readTokenFromRequest(req);
  if (!found || !found.session || found.session.status !== 'payment_successful') {
    return res.status(200).json({
      ok: true,
      authenticated: false,
      registrationWindow: win
    });
  }

  const hydrated = await hydrateFromSupabase(found.session);
  return res.status(200).json(Object.assign({
    ok: true,
    authenticated: true,
    accessToken: found.token,
    registrationWindow: win
  }, hydrated));
};
