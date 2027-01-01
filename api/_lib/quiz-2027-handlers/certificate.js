/**
 * Physics Academy — New Year Physics Quiz 2027
 * GET /api/quiz-2027?route=certificate&type=participation|excellence|scorecard
 *
 * Server-side authorization & authoritative document metadata endpoint.
 * Enforces:
 *  - Verified paid HttpOnly session cookie (q27v2).
 *  - Examination must be completed and submitted.
 *  - Participation Certificate: ALL submitted candidates (even 0 marks).
 *  - Scorecard: ALL submitted candidates (even 0 marks).
 *  - Certificate of Excellence: STRICTLY score >= 30 / 120 (else HTTP 403).
 */
'use strict';

const { QUIZ_2027_META } = require('../../_data/quiz-2027-bank.js');
const {
  readTokenFromRequest,
  supabaseRest,
  computeCertificateId,
  computeParticipationCertId,
  computeScorecardId,
  formatDateIst,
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
  const docType = String((req.query && req.query.type) || 'scorecard').trim().toLowerCase();
  if (!['participation', 'excellence', 'scorecard'].includes(docType)) {
    return res.status(400).json({ error: 'Invalid document type.' });
  }

  try {
    const resDb = await supabaseRest(
      `/quiz_2027_results?registration_id=eq.${encodeURIComponent(session.regId)}&select=*`
    );
    const dbRow = (resDb.ok && Array.isArray(resDb.data) && resDb.data[0]) ? resDb.data[0] : null;
    const resultSrc = dbRow ? {
      totalQuestions: dbRow.total_questions,
      attempted: dbRow.attempted_questions,
      unattempted: dbRow.unattempted_questions,
      correct: dbRow.correct_answers,
      incorrect: dbRow.incorrect_answers,
      totalMarks: Number(dbRow.total_marks || 0),
      maxMarks: dbRow.max_marks,
      percentage: Number(dbRow.percentage),
      timeTakenSec: dbRow.time_taken_sec,
      examDate: dbRow.exam_date,
      issueDate: dbRow.exam_date
    } : (session.res ? {
      totalQuestions: session.res.totalQuestions,
      attempted: session.res.attempted,
      unattempted: session.res.unattempted,
      correct: session.res.correct,
      incorrect: session.res.incorrect,
      totalMarks: Number(session.res.totalMarks || 0),
      maxMarks: session.res.maxMarks,
      percentage: Number(session.res.percentage),
      timeTakenSec: session.res.timeTakenSec,
      examDate: session.res.examDate || formatDateIst(),
      issueDate: session.res.issueDate || session.res.examDate || formatDateIst()
    } : null);

    if (!resultSrc) {
      return res.status(403).json({
        error: 'Please complete and submit the examination before downloading documents.'
      });
    }

    const excellenceEligible = resultSrc.totalMarks >= QUIZ_2027_META.certificateMinMarks;
    if (docType === 'excellence' && !excellenceEligible) {
      return res.status(403).json({
        eligible: false,
        error: 'Minimum 30 marks required to receive the Certificate of Excellence.'
      });
    }

    const participationCertId = computeParticipationCertId(session.regId);
    const excellenceCertId = excellenceEligible ? computeCertificateId(session.regId, resultSrc.totalMarks) : null;
    const scorecardId = computeScorecardId(session.regId, resultSrc.totalMarks);

    return res.status(200).json({
      ok: true,
      authorized: true,
      documentType: docType,
      candidate: {
        registrationId: session.regId,
        fullName: session.name,
        qualification: session.qual,
        institution: session.inst
      },
      result: Object.assign({}, resultSrc, {
        participationEligible: true,
        participationCertId,
        certificateEligible: excellenceEligible,
        certificateId: excellenceCertId,
        scorecardId
      })
    });
  } catch (err) {
    console.error('quiz-2027-certificate error:', err);
    return res.status(500).json({ error: 'Unable to verify document eligibility right now. Please try again.' });
  }
};
