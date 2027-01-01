/**
 * Physics Academy — New Year Physics Quiz 2027
 * POST /api/quiz-2027-register
 * Validates candidate details + IST registration window (01 Jan – 10 Jan 2027),
 * creates a Razorpay order for strictly ₹49 (4900 paise), and stores a pending
 * registration record in Supabase when configured.
 */
'use strict';

const {
  ALLOWED_QUALIFICATIONS,
  QUIZ_2027_META,
  getRegistrationWindowStatus,
  readTokenFromRequest,
  generateRegistrationId,
  isValidEmail,
  supabaseRest,
  setCorsHeaders,
  parseJsonBody,
  makeRazorpayAuthHeader
} = require('../quiz-2027-auth.js');

// Lightweight in-instance dedupe map against rapid double-clicks (15s TTL)
const recentOrderGuard = new Map();

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const win = getRegistrationWindowStatus();
  if (!win.isOpen) {
    return res.status(403).json({
      error: win.state === 'upcoming'
        ? 'Registration opens on 01 January 2027 at 12:00 AM IST.'
        : 'REGISTRATION CLOSED — The registration deadline (10 January 2027, 11:59 PM IST) has passed.',
      registrationWindow: win
    });
  }

  // Block duplicate registration if browser already holds a verified paid session
  const existing = readTokenFromRequest(req);
  if (existing && existing.session && existing.session.status === 'payment_successful') {
    return res.status(409).json({
      alreadyRegistered: true,
      error: 'You are already registered and paid for New Year Physics Quiz 2027.',
      registrationId: existing.session.regId
    });
  }

  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return res.status(503).json({
      error: 'Payment gateway credentials are not configured on the server.'
    });
  }

  try {
    const body = parseJsonBody(req);
    const fullName = String(body.fullName || '').replace(/\s+/g, ' ').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const qualification = String(body.qualification || '').trim();
    const rawInst = String(body.institution || '').replace(/\s+/g, ' ').trim();
    const institution = rawInst ? rawInst.slice(0, 160) : 'Not Applicable';
    const confirmAccurate = body.confirmAccurate === true;

    if (fullName.length < 2 || fullName.length > 120) {
      return res.status(400).json({ error: 'Please enter your full name (2–120 characters) as it should appear on the certificate and scorecard.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address, or leave the optional email field blank.' });
    }
    if (!ALLOWED_QUALIFICATIONS.includes(qualification)) {
      return res.status(400).json({ error: 'Please select your Educational Qualification / Current Academic Status.' });
    }
    if (!confirmAccurate) {
      return res.status(400).json({ error: 'Please confirm that the information provided is correct.' });
    }

    // Short-window idempotency guard against repeated button clicks
    const guardKey = `${String(body.idempotencyKey || '').slice(0, 64)}::${fullName.toLowerCase()}::${email}`;
    const nowMs = Date.now();
    for (const [k, v] of recentOrderGuard.entries()) {
      if (nowMs - v.ts > 20000) recentOrderGuard.delete(k);
    }
    if (body.idempotencyKey && recentOrderGuard.has(guardKey)) {
      return res.status(200).json(recentOrderGuard.get(guardKey).payload);
    }

    const registrationId = generateRegistrationId();
    const receipt = `pa_nyq27_${registrationId.slice(-8).toLowerCase()}`;

    let rzpRes;
    try {
      rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: makeRazorpayAuthHeader(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: QUIZ_2027_META.feePaise, // Strictly ₹49 = 4900 paise
          currency: 'INR',
          receipt,
          notes: {
            product_type: 'quiz-2027',
            productType: 'quiz-2027',
            quiz_id: QUIZ_2027_META.id,
            registration_id: registrationId,
            full_name: fullName.slice(0, 120),
            qualification: qualification.slice(0, 80),
            institution: institution.slice(0, 120),
            email: email.slice(0, 120)
          }
        })
      });
    } catch (netErr) {
      console.error('quiz-2027-register Razorpay network error:', netErr);
      return res.status(502).json({
        error: 'Unable to reach Razorpay payment gateway right now. Please try again in a moment.'
      });
    }

    if (!rzpRes.ok) {
      const errText = await rzpRes.text().catch(() => '');
      return res.status(502).json({ error: 'Could not create Razorpay payment order.', details: errText.slice(0, 200) });
    }

    const order = await rzpRes.json();

    // Persist pending registration + order in Supabase (if SUPABASE_SERVICE_KEY is set)
    const regDb = await supabaseRest('/quiz_2027_registrations', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: {
        registration_id: registrationId,
        full_name: fullName,
        email: email || null,
        qualification,
        institution,
        amount_paise: QUIZ_2027_META.feePaise,
        currency: 'INR',
        payment_status: 'pending'
      }
    });
    if (regDb.ok) {
      await supabaseRest('/quiz_2027_payments', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: {
          registration_id: registrationId,
          razorpay_order_id: order.id,
          amount_paise: QUIZ_2027_META.feePaise,
          currency: 'INR',
          status: 'pending',
          raw_status: order.status || 'created'
        }
      });
    }

    const payload = {
      ok: true,
      registrationId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency || 'INR',
      keyId: RAZORPAY_KEY_ID,
      fullName,
      email,
      qualification,
      institution,
      supabaseSynced: Boolean(regDb.ok),
      supabaseStatus: regDb.ok ? 'synced' : (regDb.unreachable ? 'unreachable' : (regDb.skipped ? 'not_configured' : `http_${regDb.status}`))
    };
    if (body.idempotencyKey) {
      recentOrderGuard.set(guardKey, { ts: nowMs, payload });
    }
    return res.status(200).json(payload);
  } catch (err) {
    console.error('quiz-2027-register error:', err);
    const rawMsg = String((err && err.message) || '');
    const friendly = /fetch failed|ECONN|ENOTFOUND|ETIMEDOUT|abort/i.test(rawMsg)
      ? 'Could not connect to the payment server right now. Please try again in a moment.'
      : (rawMsg || 'Registration could not be initiated. Please try again.');
    return res.status(500).json({ error: friendly });
  }
};
