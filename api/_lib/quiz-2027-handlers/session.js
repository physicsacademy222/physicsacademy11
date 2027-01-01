/**
 * Physics Academy — New Year Physics Quiz 2027
 * GET  /api/quiz-2027?route=session -> IST registration window + verified HttpOnly cookie session
 * POST /api/quiz-2027?route=session -> Secure registration recovery (NO exposed access tokens!)
 *   Supports:
 *     1) { registrationId, paymentId } verified LIVE against Razorpay Payments + Orders API
 *        (works even if Supabase is offline; accepts both ₹5 / 500 paise and legacy ₹49 / 4900 paise
 *         so existing paid candidates never have to pay again!)
 *     2) { registrationId, email } verified against Supabase when reachable
 *
 * SECURITY: Never returns raw access tokens or answer keys in JSON.
 */
'use strict';

const {
  QUIZ_2027_META,
  getRegistrationWindowStatus,
  readTokenFromRequest,
  setSessionCookie,
  supabaseRest,
  fetchRazorpayPayment,
  fetchRazorpayOrder,
  computeParticipationCertId,
  setCorsHeaders,
  parseJsonBody
} = require('../quiz-2027-auth.js');

async function hydrateFromSupabase(session) {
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
      paymentStatus: 'Payment Successful',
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

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const win = getRegistrationWindowStatus();

  if (req.method === 'POST') {
    try {
      const body = parseJsonBody(req);
      const regId = String(body.registrationId || '').trim().toUpperCase();
      const paymentId = String(body.paymentId || '').trim();
      const email = String(body.email || '').trim().toLowerCase();

      // Explicitly reject legacy raw-token paste attempts
      if (body.accessToken) {
        return res.status(410).json({
          error: 'Registration Access Tokens have been retired for security. Please recover your paid registration using your Registration ID with your Razorpay Payment ID or registered Email Address.'
        });
      }

      if (!/^PA-NYQ27-[A-F0-9]{8}$/.test(regId)) {
        return res.status(400).json({
          error: 'Please enter a valid Registration ID (format: PA-NYQ27-XXXXXXXX).'
        });
      }

      let recoveredSession = null;

      // Path 1: Live verification against Razorpay (Registration ID + Payment ID)
      if (paymentId) {
        if (!/^pay_[A-Za-z0-9]{8,30}$/.test(paymentId)) {
          return res.status(400).json({ error: 'Please enter a valid Razorpay Payment ID (starts with pay_).' });
        }
        const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
        if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
          return res.status(503).json({ error: 'Payment gateway is temporarily unavailable for recovery.' });
        }
        let payment;
        try {
          payment = await fetchRazorpayPayment(paymentId, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET);
        } catch (e) {
          return res.status(502).json({ error: 'Could not verify payment with Razorpay right now. Please try again shortly.' });
        }
        if (!payment || payment.status !== 'captured' || !payment.order_id) {
          return res.status(404).json({ error: 'No captured payment was found matching that Payment ID.' });
        }
        let order;
        try {
          order = await fetchRazorpayOrder(payment.order_id, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET);
        } catch (e) {
          return res.status(502).json({ error: 'Could not confirm order details with Razorpay right now. Please try again shortly.' });
        }
        const notes = (order && order.notes && typeof order.notes === 'object') ? order.notes : {};
        const productType = notes.productType || notes.product_type || '';
        const orderRegId = String(notes.registration_id || notes.registrationId || '').trim().toUpperCase();
        const validAmount = Number(payment.amount) === QUIZ_2027_META.feePaise
          || Number(payment.amount) === QUIZ_2027_META.legacyFeePaise;

        if (productType !== 'quiz-2027' || orderRegId !== regId || !validAmount) {
          return res.status(403).json({
            error: 'That Payment ID does not match the provided Quiz 2027 Registration ID.'
          });
        }
        const paidAt = payment.created_at
          ? new Date(Number(payment.created_at) * 1000).toISOString()
          : new Date().toISOString();

        recoveredSession = {
          regId: orderRegId,
          payId: payment.id,
          ordId: payment.order_id,
          name: String(notes.full_name || 'Candidate').trim().slice(0, 120),
          email: String(notes.email || payment.email || '').trim().toLowerCase().slice(0, 160),
          qual: String(notes.qualification || 'Physics Aspirant').trim().slice(0, 80),
          inst: String(notes.institution || 'Not Applicable').trim().slice(0, 160),
          paidAt,
          status: 'payment_successful'
        };
      } else if (email) {
        // Path 2: Supabase lookup (Registration ID + registered Email)
        const regRes = await supabaseRest(
          `/quiz_2027_registrations?registration_id=eq.${encodeURIComponent(regId)}&select=*`
        );
        if (regRes.unreachable) {
          return res.status(503).json({
            error: 'Email recovery is temporarily unavailable. Please recover using your Registration ID and Razorpay Payment ID (starts with pay_).'
          });
        }
        const row = (regRes.ok && Array.isArray(regRes.data) && regRes.data[0]) ? regRes.data[0] : null;
        if (!row || row.payment_status !== 'payment_successful') {
          return res.status(404).json({ error: 'No paid registration found matching those details.' });
        }
        if (!row.email || String(row.email).trim().toLowerCase() !== email) {
          return res.status(403).json({ error: 'Email address does not match this Registration ID.' });
        }
        const payRes = await supabaseRest(
          `/quiz_2027_payments?registration_id=eq.${encodeURIComponent(regId)}&status=eq.payment_successful&select=razorpay_order_id,razorpay_payment_id,paid_at`
        );
        const payRow = (payRes.ok && Array.isArray(payRes.data) && payRes.data[0]) ? payRes.data[0] : null;
        recoveredSession = {
          regId: row.registration_id,
          payId: payRow ? (payRow.razorpay_payment_id || '') : '',
          ordId: payRow ? (payRow.razorpay_order_id || '') : '',
          name: row.full_name,
          email: row.email || '',
          qual: row.qualification,
          inst: row.institution,
          paidAt: (payRow && payRow.paid_at) ? payRow.paid_at : row.updated_at,
          status: 'payment_successful'
        };
      } else {
        return res.status(400).json({
          error: 'Please enter your Razorpay Payment ID (or the email address used during registration) to recover your session.'
        });
      }

      setSessionCookie(req, res, recoveredSession);
      const hydrated = await hydrateFromSupabase(recoveredSession);
      return res.status(200).json(Object.assign({
        ok: true,
        authenticated: true,
        registrationWindow: win
      }, hydrated));
    } catch (err) {
      console.error('quiz-2027-session recovery error:', err);
      return res.status(500).json({ error: 'Could not verify your registration right now. Please try again.' });
    }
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
    registrationWindow: win
  }, hydrated));
};
