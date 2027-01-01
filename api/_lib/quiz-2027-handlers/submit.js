/**
 * Physics Academy — New Year Physics Quiz 2027
 * POST /api/quiz-2027?route=submit
 * Authoritatively grades all 40 MCQs on the server (+3 correct, 0 wrong, 0 unattempted),
 * enforces single completed attempt per paid registration, records both Participation
 * (all submitted candidates) and Excellence (Score >= 30 / 120) eligibility, persists
 * result/certificate/scorecard records in Supabase, and stores a compact 40-char answer
 * vector in the HttpOnly cookie so Answer Review works even if Supabase is unreachable.
 *
 * SECURITY: Never returns answer keys or raw access tokens in this response.
 */
'use strict';

const { QUIZ_2027_META } = require('../../_data/quiz-2027-bank.js');
const {
  readTokenFromRequest,
  setSessionCookie,
  supabaseRest,
  gradeQuiz2027Responses,
  computeCertificateId,
  computeParticipationCertId,
  computeScorecardId,
  encodeAnswersCompact,
  formatDateIst,
  setCorsHeaders,
  parseJsonBody
} = require('../quiz-2027-auth.js');

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const auth = readTokenFromRequest(req);
  if (!auth || !auth.session || auth.session.status !== 'payment_successful') {
    return res.status(403).json({ error: 'Verified paid registration required.' });
  }
  const session = auth.session;

  try {
    // Idempotent check: return existing submitted result if already graded
    const existingRes = await supabaseRest(`/quiz_2027_results?registration_id=eq.${encodeURIComponent(session.regId)}&select=*`);
    if (existingRes.ok && Array.isArray(existingRes.data) && existingRes.data[0]) {
      const r = existingRes.data[0];
      const [certDb, scDb] = await Promise.all([
        supabaseRest(`/quiz_2027_certificates?registration_id=eq.${encodeURIComponent(session.regId)}&select=certificate_id,issue_date`),
        supabaseRest(`/quiz_2027_scorecards?registration_id=eq.${encodeURIComponent(session.regId)}&select=scorecard_id,issued_at`)
      ]);
      const totalMarks = Number(r.total_marks || 0);
      const eligible = Boolean(r.certificate_eligible && totalMarks >= QUIZ_2027_META.certificateMinMarks);
      const participationCertId = computeParticipationCertId(session.regId);
      const resultObj = {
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
        participationCertId,
        examDate: r.exam_date,
        certificateId: eligible && (certDb.ok && certDb.data && certDb.data[0]) ? certDb.data[0].certificate_id : (eligible ? computeCertificateId(session.regId, totalMarks) : null),
        issueDate: (certDb.ok && certDb.data && certDb.data[0]) ? certDb.data[0].issue_date : r.exam_date,
        scorecardId: (scDb.ok && scDb.data && scDb.data[0]) ? scDb.data[0].scorecard_id : computeScorecardId(session.regId, totalMarks)
      };
      const cookieRes = Object.assign({}, resultObj, { ans: session.res && session.res.ans ? session.res.ans : undefined });
      setSessionCookie(req, res, Object.assign({}, session, { res: cookieRes }));
      return res.status(200).json({ ok: true, alreadySubmitted: true, result: resultObj });
    }

    if (session.res) {
      const publicRes = Object.assign({}, session.res, {
        participationEligible: true,
        participationCertId: session.res.participationCertId || computeParticipationCertId(session.regId),
        ans: undefined
      });
      return res.status(200).json({ ok: true, alreadySubmitted: true, result: publicRes });
    }

    const body = parseJsonBody(req);
    const submittedResponses = body.responses && typeof body.responses === 'object' ? body.responses : {};
    const autoSubmitted = body.autoSubmitted === true;

    const attDb = await supabaseRest(`/quiz_2027_attempts?registration_id=eq.${encodeURIComponent(session.regId)}&select=*`);
    const att = (attDb.ok && Array.isArray(attDb.data) && attDb.data[0]) ? attDb.data[0] : null;

    // Merge server auto-saved responses as fallback so no saved answer is lost on flaky submit
    const mergedResponses = Object.assign({}, submittedResponses);
    if (att && att.attempt_id) {
      const savedDb = await supabaseRest(`/quiz_2027_responses?attempt_id=eq.${encodeURIComponent(att.attempt_id)}&select=question_number,selected_option`);
      if (savedDb.ok && Array.isArray(savedDb.data)) {
        savedDb.data.forEach((row) => {
          if (row.selected_option && mergedResponses[row.question_number] === undefined && mergedResponses[String(row.question_number)] === undefined) {
            mergedResponses[row.question_number] = row.selected_option;
          }
        });
      }
    }

    const nowMs = Date.now();
    const startedAtMs = att ? Date.parse(att.started_at) : (session.startedAt || (nowMs - 60000));
    const maxSec = QUIZ_2027_META.durationMinutes * 60;
    const timeTakenSec = Math.max(1, Math.min(maxSec, Math.floor((nowMs - startedAtMs) / 1000)));
    const examDate = formatDateIst(nowMs);
    const graded = gradeQuiz2027Responses(mergedResponses);

    const scorecardId = computeScorecardId(session.regId, graded.totalMarks);
    const participationCertId = computeParticipationCertId(session.regId);
    const certificateId = graded.certificateEligible
      ? computeCertificateId(session.regId, graded.totalMarks)
      : null;

    const publicResult = Object.assign({}, graded, {
      timeTakenSec,
      examDate,
      issueDate: examDate,
      certificateId,
      participationEligible: true,
      participationCertId,
      scorecardId
    });

    // Persist in Supabase when configured and reachable
    let supabaseSynced = false;
    if (att && att.attempt_id) {
      await supabaseRest(`/quiz_2027_attempts?attempt_id=eq.${encodeURIComponent(att.attempt_id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: {
          submitted_at: new Date(nowMs).toISOString(),
          status: autoSubmitted ? 'auto_submitted' : 'submitted',
          time_taken_sec: timeTakenSec
        }
      });

      const finalRows = [];
      for (let n = 1; n <= QUIZ_2027_META.totalQuestions; n++) {
        const rawOpt = mergedResponses[n] !== undefined ? mergedResponses[n] : mergedResponses[String(n)];
        const opt = ['A', 'B', 'C', 'D'].includes(String(rawOpt || '').toUpperCase())
          ? String(rawOpt).toUpperCase()
          : null;
        if (!opt) continue;
        finalRows.push({
          attempt_id: att.attempt_id,
          question_number: n,
          selected_option: opt,
          visited: true,
          updated_at: new Date(nowMs).toISOString()
        });
      }
      if (finalRows.length > 0) {
        await supabaseRest('/quiz_2027_responses?on_conflict=attempt_id,question_number', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: finalRows
        });
      }

      const insRes = await supabaseRest('/quiz_2027_results', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: {
          registration_id: session.regId,
          attempt_id: att.attempt_id,
          total_questions: graded.totalQuestions,
          attempted_questions: graded.attempted,
          unattempted_questions: graded.unattempted,
          correct_answers: graded.correct,
          incorrect_answers: graded.incorrect,
          total_marks: graded.totalMarks,
          max_marks: graded.maxMarks,
          percentage: graded.percentage,
          time_taken_sec: timeTakenSec,
          certificate_eligible: graded.certificateEligible,
          exam_date: examDate
        }
      });

      if (insRes.ok && Array.isArray(insRes.data) && insRes.data[0]) {
        supabaseSynced = true;
        const resultId = insRes.data[0].result_id;
        await supabaseRest('/quiz_2027_scorecards', {
          method: 'POST',
          headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' },
          body: {
            scorecard_id: scorecardId,
            registration_id: session.regId,
            result_id: resultId
          }
        });
        if (graded.certificateEligible && certificateId) {
          await supabaseRest('/quiz_2027_certificates', {
            method: 'POST',
            headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' },
            body: {
              certificate_id: certificateId,
              registration_id: session.regId,
              result_id: resultId,
              candidate_name: session.name,
              score: graded.totalMarks,
              issue_date: examDate
            }
          });
        }
      }
    }

    const cookieResult = Object.assign({}, publicResult, {
      ans: encodeAnswersCompact(mergedResponses)
    });
    const updatedSession = Object.assign({}, session, { res: cookieResult });
    setSessionCookie(req, res, updatedSession);

    return res.status(200).json({
      ok: true,
      result: publicResult,
      supabaseSynced
    });
  } catch (err) {
    console.error('quiz-2027-submit error:', err);
    return res.status(500).json({ error: 'Submission could not be processed right now. Please try again.' });
  }
};
