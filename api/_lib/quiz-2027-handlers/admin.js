/**
 * Physics Academy — New Year Physics Quiz 2027
 * GET /api/quiz-2027-admin?format=json|csv&type=registrations|results
 *
 * Authorization (strict):
 *   1. Header `X-Admin-Key` matching `process.env.QUIZ_2027_ADMIN_KEY`, OR
 *   2. Header `Authorization: Bearer <supabase_jwt>` for a user with `profiles.role = 'admin'`.
 */
'use strict';

const {
  getSupabaseConfig,
  supabaseRest,
  timingSafeEqualStr,
  setCorsHeaders
} = require('../quiz-2027-auth.js');

async function verifyAdmin(req) {
  const envKey = String(process.env.QUIZ_2027_ADMIN_KEY || '').trim();
  const reqKey = String((req.headers && (req.headers['x-admin-key'] || req.headers['X-Admin-Key'])) || '').trim();
  if (envKey && reqKey && timingSafeEqualStr(envKey, reqKey)) {
    return { ok: true, via: 'admin_key' };
  }

  const authHeader = String((req.headers && (req.headers.authorization || req.headers.Authorization)) || '');
  if (authHeader.startsWith('Bearer ')) {
    const jwt = authHeader.slice(7).trim();
    const cfg = getSupabaseConfig();
    if (jwt && cfg.configured) {
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 4000) : null;
      const uRes = await fetch(`${cfg.url}/auth/v1/user`, {
        headers: { apikey: cfg.serviceKey, Authorization: `Bearer ${jwt}` },
        signal: controller ? controller.signal : undefined
      }).catch(() => null).finally(() => { if (timer) clearTimeout(timer); });
      if (uRes && uRes.ok) {
        const user = await uRes.json().catch(() => null);
        if (user && user.id) {
          const pRes = await supabaseRest(`/profiles?id=eq.${encodeURIComponent(user.id)}&select=role`);
          if (pRes.ok && Array.isArray(pRes.data) && pRes.data[0] && pRes.data[0].role === 'admin') {
            return { ok: true, via: 'supabase_admin' };
          }
        }
      }
    }
  }
  return { ok: false };
}

function csvCell(v) {
  const s = String(v === undefined || v === null ? '' : v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Key');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const admin = await verifyAdmin(req);
  if (!admin.ok) {
    return res.status(403).json({
      error: 'Administrator authorization required. Sign in as a Supabase admin or provide a valid QUIZ_2027_ADMIN_KEY.'
    });
  }

  const cfg = getSupabaseConfig();
  if (!cfg.configured) {
    return res.status(503).json({
      error: 'SUPABASE_SERVICE_KEY is not configured in Vercel environment variables yet.'
    });
  }

  try {
    const [regs, pays, atts, ress, certs, scs] = await Promise.all([
      supabaseRest('/quiz_2027_registrations?select=*&order=created_at.desc'),
      supabaseRest('/quiz_2027_payments?select=*'),
      supabaseRest('/quiz_2027_attempts?select=*'),
      supabaseRest('/quiz_2027_results?select=*'),
      supabaseRest('/quiz_2027_certificates?select=*'),
      supabaseRest('/quiz_2027_scorecards?select=*')
    ]);

    if (regs.unreachable) {
      return res.status(503).json({
        error: 'Supabase database host is currently unreachable (verify SUPABASE_URL points to an active Supabase project and is not paused or deleted).'
      });
    }

    const regRows = (regs.ok && Array.isArray(regs.data)) ? regs.data : [];
    const payMap = {}; ((pays.ok && Array.isArray(pays.data)) ? pays.data : []).forEach((p) => { payMap[p.registration_id] = p; });
    const attMap = {}; ((atts.ok && Array.isArray(atts.data)) ? atts.data : []).forEach((a) => { attMap[a.registration_id] = a; });
    const resMap = {}; ((ress.ok && Array.isArray(ress.data)) ? ress.data : []).forEach((r) => { resMap[r.registration_id] = r; });
    const certMap = {}; ((certs.ok && Array.isArray(certs.data)) ? certs.data : []).forEach((c) => { certMap[c.registration_id] = c; });
    const scMap = {}; ((scs.ok && Array.isArray(scs.data)) ? scs.data : []).forEach((s) => { scMap[s.registration_id] = s; });

    const records = regRows.map((reg) => {
      const p = payMap[reg.registration_id] || null;
      const a = attMap[reg.registration_id] || null;
      const r = resMap[reg.registration_id] || null;
      const c = certMap[reg.registration_id] || null;
      const s = scMap[reg.registration_id] || null;
      return {
        registrationId: reg.registration_id,
        fullName: reg.full_name,
        email: reg.email || '',
        qualification: reg.qualification,
        institution: reg.institution,
        paymentStatus: reg.payment_status,
        amountInr: Math.round(Number(reg.amount_paise || 4900) / 100),
        razorpayOrderId: p ? p.razorpay_order_id : '',
        razorpayPaymentId: p ? (p.razorpay_payment_id || '') : '',
        paidAt: p ? (p.paid_at || '') : '',
        registeredAt: reg.created_at,
        attemptStatus: a ? a.status : 'not_started',
        startedAt: a ? a.started_at : '',
        submittedAt: a ? (a.submitted_at || '') : '',
        attempted: r ? r.attempted_questions : '',
        correct: r ? r.correct_answers : '',
        incorrect: r ? r.incorrect_answers : '',
        unattempted: r ? r.unattempted_questions : '',
        score: r ? r.total_marks : '',
        percentage: r ? Number(r.percentage) : '',
        timeTakenSec: r ? r.time_taken_sec : '',
        certificateEligible: r ? Boolean(r.certificate_eligible) : false,
        certificateId: c ? c.certificate_id : '',
        scorecardId: s ? s.scorecard_id : ''
      };
    });

    const summary = {
      totalRegistrations: regRows.length,
      successfulPayments: regRows.filter((r) => r.payment_status === 'payment_successful').length,
      pendingPayments: regRows.filter((r) => r.payment_status === 'pending').length,
      failedPayments: regRows.filter((r) => r.payment_status === 'failed' || r.payment_status === 'cancelled').length,
      totalRevenueInr: records
        .filter((r) => r.paymentStatus === 'payment_successful')
        .reduce((sum, r) => sum + Number(r.amountInr || 49), 0),
      startedCount: Object.keys(attMap).length,
      completedCount: Object.keys(resMap).length,
      certificateQualifiedCount: Object.values(resMap).filter((r) => r.certificate_eligible).length,
      certificatesCount: Object.keys(certMap).length,
      scorecardsCount: Object.keys(scMap).length
    };

    const format = String((req.query && req.query.format) || 'json').toLowerCase();
    if (format === 'csv') {
      const type = String((req.query && req.query.type) || 'registrations').toLowerCase();
      let cols;
      let rows;
      if (type === 'results') {
        cols = ['registrationId', 'fullName', 'email', 'qualification', 'institution', 'attemptStatus', 'attempted', 'unattempted', 'correct', 'incorrect', 'score', 'percentage', 'timeTakenSec', 'certificateEligible', 'certificateId', 'scorecardId', 'submittedAt'];
        rows = records.filter((r) => r.score !== '');
      } else {
        cols = ['registrationId', 'fullName', 'email', 'qualification', 'institution', 'paymentStatus', 'amountInr', 'razorpayOrderId', 'razorpayPaymentId', 'paidAt', 'registeredAt', 'attemptStatus', 'score', 'certificateId', 'scorecardId'];
        rows = records;
      }
      const csv = [cols.join(',')]
        .concat(rows.map((r) => cols.map((k) => csvCell(r[k])).join(',')))
        .join('\r\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="physics-quiz-2027-${type}.csv"`);
      return res.status(200).send(csv);
    }

    return res.status(200).json({ ok: true, summary, records });
  } catch (err) {
    console.error('quiz-2027-admin error:', err);
    return res.status(500).json({ error: err.message || 'Failed to load Quiz 2027 admin records.' });
  }
};
