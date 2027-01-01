/**
 * Physics Academy — New Year Physics Quiz 2027
 * GET   /api/quiz-2027-exam  -> Load stripped Q1–Q40 & active timer state
 * POST  /api/quiz-2027-exam  -> Start 60-minute examination (idempotent: refresh never resets timer!)
 * PATCH /api/quiz-2027-exam  -> Auto-save candidate responses in Supabase
 *
 * SECURITY: Requires verified paid session. Answer keys are NEVER returned.
 */
'use strict';

const { QUIZ_2027_META, getStrippedQuestions } = require('../../_data/quiz-2027-bank.js');
const {
  readTokenFromRequest,
  setSessionCookie,
  supabaseRest,
  setCorsHeaders,
  parseJsonBody
} = require('../quiz-2027-auth.js');

async function getSavedAttemptAndResponses(regId) {
  const attDb = await supabaseRest(`/quiz_2027_attempts?registration_id=eq.${encodeURIComponent(regId)}&select=*`);
  const att = (attDb.ok && Array.isArray(attDb.data) && attDb.data[0]) ? attDb.data[0] : null;
  const savedResponses = {};
  const savedStatuses = {};
  if (att) {
    const respDb = await supabaseRest(`/quiz_2027_responses?attempt_id=eq.${encodeURIComponent(att.attempt_id)}&select=question_number,selected_option,marked_for_review,visited`);
    if (respDb.ok && Array.isArray(respDb.data)) {
      respDb.data.forEach((r) => {
        if (r.selected_option) savedResponses[r.question_number] = r.selected_option;
        if (r.marked_for_review) savedStatuses[r.question_number] = 'marked';
        else if (r.selected_option) savedStatuses[r.question_number] = 'answered';
        else if (r.visited) savedStatuses[r.question_number] = 'unanswered';
      });
    }
  }
  return { att, savedResponses, savedStatuses };
}

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'GET, POST, PATCH, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const auth = readTokenFromRequest(req);
  if (!auth || !auth.session || auth.session.status !== 'payment_successful') {
    return res.status(403).json({ error: 'Verified paid registration required to access the examination.' });
  }
  const session = auth.session;

  try {
    const { att, savedResponses, savedStatuses } = await getSavedAttemptAndResponses(session.regId);

    // Enforce single completed attempt per paid registration
    if ((att && att.status !== 'in_progress') || session.res) {
      const safeRes = session.res ? Object.assign({}, session.res, { ans: undefined }) : null;
      return res.status(409).json({
        alreadySubmitted: true,
        error: 'You have already completed New Year Physics Quiz 2027. Only one attempt is permitted per paid registration.',
        result: safeRes
      });
    }

    if (req.method === 'GET') {
      const startedAt = att ? Date.parse(att.started_at) : (session.startedAt || null);
      const expiresAt = att ? Date.parse(att.expires_at) : (session.expiresAt || null);
      if (!startedAt) {
        return res.status(200).json({ ok: true, started: false, serverNowMs: Date.now() });
      }
      return res.status(200).json({
        ok: true,
        started: true,
        startedAt,
        expiresAt,
        serverNowMs: Date.now(),
        questions: getStrippedQuestions(),
        savedResponses,
        savedStatuses
      });
    }

    if (req.method === 'POST') {
      const body = parseJsonBody(req);
      if (body.action && body.action !== 'start') {
        return res.status(400).json({ error: 'Unsupported action.' });
      }
      let startedAt = att ? Date.parse(att.started_at) : (session.startedAt || null);
      let expiresAt = att ? Date.parse(att.expires_at) : (session.expiresAt || null);

      if (!startedAt || !expiresAt) {
        startedAt = Date.now();
        expiresAt = startedAt + QUIZ_2027_META.durationMinutes * 60 * 1000;
        await supabaseRest('/quiz_2027_attempts', {
          method: 'POST',
          headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' },
          body: {
            registration_id: session.regId,
            started_at: new Date(startedAt).toISOString(),
            expires_at: new Date(expiresAt).toISOString(),
            status: 'in_progress'
          }
        });
      }

      const updatedSession = Object.assign({}, session, { startedAt, expiresAt });
      setSessionCookie(req, res, updatedSession);

      return res.status(200).json({
        ok: true,
        started: true,
        startedAt,
        expiresAt,
        serverNowMs: Date.now(),
        questions: getStrippedQuestions(),
        savedResponses,
        savedStatuses
      });
    }

    if (req.method === 'PATCH') {
      const startedAt = att ? Date.parse(att.started_at) : (session.startedAt || null);
      const expiresAt = att ? Date.parse(att.expires_at) : (session.expiresAt || null);
      if (!startedAt || !expiresAt) {
        return res.status(400).json({ error: 'Examination has not started yet.' });
      }
      if (Date.now() > expiresAt + 10000) {
        return res.status(409).json({ expired: true, error: 'Examination time has elapsed. Submitting automatically.' });
      }

      const body = parseJsonBody(req);
      const responses = body.responses && typeof body.responses === 'object' ? body.responses : {};
      const statuses = body.statuses && typeof body.statuses === 'object' ? body.statuses : {};

      if (att && att.attempt_id) {
        const rows = [];
        for (let n = 1; n <= QUIZ_2027_META.totalQuestions; n++) {
          const rawOpt = responses[n] !== undefined ? responses[n] : responses[String(n)];
          const opt = ['A', 'B', 'C', 'D'].includes(String(rawOpt || '').toUpperCase())
            ? String(rawOpt).toUpperCase()
            : null;
          const st = String(statuses[n] || statuses[String(n)] || 'not_visited');
          if (!opt && st === 'not_visited') continue;
          rows.push({
            attempt_id: att.attempt_id,
            question_number: n,
            selected_option: opt,
            marked_for_review: st === 'marked',
            visited: st !== 'not_visited',
            updated_at: new Date().toISOString()
          });
        }
        if (rows.length > 0) {
          await supabaseRest('/quiz_2027_responses?on_conflict=attempt_id,question_number', {
            method: 'POST',
            headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
            body: rows
          });
        }
      }

      return res.status(200).json({ ok: true, savedAt: Date.now() });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('quiz-2027-exam error:', err);
    return res.status(500).json({ error: err.message || 'Examination request failed.' });
  }
};
