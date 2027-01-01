/**
 * Physics Academy — New Year Physics Quiz 2027
 * GET /api/quiz-2027?route=review
 *
 * SECURITY:
 *  - Requires a verified paid HttpOnly session cookie (q27v2).
 *  - Strictly verifies the candidate has COMPLETED & SUBMITTED the examination
 *    (via Supabase result/attempt status OR HMAC-signed session.res).
 *  - Returns HTTP 403 if the exam has NOT been submitted yet.
 *  - Read-only: cannot modify answers or restart the attempt.
 */
'use strict';

const { QUIZ_2027_META, getReviewQuestions } = require('../../_data/quiz-2027-bank.js');
const {
  readTokenFromRequest,
  supabaseRest,
  decodeAnswersCompact,
  setCorsHeaders
} = require('../quiz-2027-auth.js');

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const auth = readTokenFromRequest(req);
  if (!auth || !auth.session || auth.session.status !== 'payment_successful') {
    return res.status(403).json({ error: 'Verified paid registration required.' });
  }
  const session = auth.session;

  try {
    const [resDb, attDb] = await Promise.all([
      supabaseRest(`/quiz_2027_results?registration_id=eq.${encodeURIComponent(session.regId)}&select=total_marks,attempt_id`),
      supabaseRest(`/quiz_2027_attempts?registration_id=eq.${encodeURIComponent(session.regId)}&select=attempt_id,status`)
    ]);

    const dbResult = (resDb.ok && Array.isArray(resDb.data) && resDb.data[0]) ? resDb.data[0] : null;
    const dbAttempt = (attDb.ok && Array.isArray(attDb.data) && attDb.data[0]) ? attDb.data[0] : null;
    const hasSubmitted = Boolean(
      dbResult ||
      (dbAttempt && dbAttempt.status && dbAttempt.status !== 'in_progress') ||
      session.res
    );

    if (!hasSubmitted) {
      return res.status(403).json({
        error: 'Answer review is locked until you complete and submit the examination.'
      });
    }

    let responsesMap = session.res && session.res.ans ? decodeAnswersCompact(session.res.ans) : {};
    const attemptId = (dbResult && dbResult.attempt_id) || (dbAttempt && dbAttempt.attempt_id) || null;
    if (attemptId) {
      const respDb = await supabaseRest(
        `/quiz_2027_responses?attempt_id=eq.${encodeURIComponent(attemptId)}&select=question_number,selected_option`
      );
      if (respDb.ok && Array.isArray(respDb.data) && respDb.data.length > 0) {
        const dbMap = {};
        respDb.data.forEach((row) => {
          if (row.selected_option) dbMap[row.question_number] = row.selected_option;
        });
        responsesMap = dbMap;
      }
    }

    const items = getReviewQuestions(responsesMap);
    const summary = {
      totalQuestions: QUIZ_2027_META.totalQuestions,
      correct: items.filter((i) => i.status === 'correct').length,
      incorrect: items.filter((i) => i.status === 'incorrect').length,
      unattempted: items.filter((i) => i.status === 'unattempted').length,
      totalMarks: items.reduce((s, i) => s + i.marksObtained, 0),
      maxMarks: QUIZ_2027_META.maxMarks
    };

    return res.status(200).json({
      ok: true,
      summary,
      questions: items
    });
  } catch (err) {
    console.error('quiz-2027-review error:', err);
    return res.status(500).json({ error: 'Unable to load Answer Review right now. Please try again.' });
  }
};
