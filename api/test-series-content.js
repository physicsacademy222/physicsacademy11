/**
 * Physics Academy — Test Series Content Endpoint (/api/test-series-content)
 *
 * Reused unified endpoint (zero extra Vercel Serverless Functions):
 *   1. Paid `iit-jam-physics-2027` slots (01–10): strictly gated behind HMAC-SHA256
 *      signed `pa_purchases` HttpOnly cookie (403 Forbidden if unpaid).
 *   2. Paid `barc_physics_test_series_2027` slots (`barc-physics-2027__01..10`, ₹5):
 *      strictly gated behind signed `pa_purchases` cookie (403 Forbidden if unpaid).
 *   3. Paid `gate_physics_test_series_2027` slots (`gate-physics-2027__01..10`, ₹5):
 *      strictly gated behind signed `pa_purchases` cookie (403 Forbidden if unpaid).
 *
 * SECURITY: Answer keys and solutions are ALWAYS stripped before returning.
 */
'use strict';

const {
  readPurchasesFromRequest,
  canonicalSlugFor,
  setCorsHeaders
} = require('./_lib/purchase-auth');
const { hasBarcSlot, getBarcSlot } = require('./_data/barc-physics-ts-2027/index.js');
const { hasGateSlot, getGateSlot } = require('./_data/gate-physics-ts-2027/index.js');

const PROTECTED_PACKAGE_SLUG = 'iit-jam-physics-2027';
const BARC_PACKAGE_SLUG = 'barc_physics_test_series_2027';
const GATE_PACKAGE_SLUG = 'gate_physics_test_series_2027';
const PROTECTED_PACKAGE_TYPE = 'test-series';

let cachedData = null;
function loadDataset() {
  if (!cachedData) {
    cachedData = require('./_data/iit-jam-physics-ts-2027.js');
  }
  return cachedData;
}

function stripQuestionForExam(q, idx) {
  const {
    ans,
    correctOption,
    correctIndex,
    correctIndices,
    correctAnswer,
    tolerance,
    rangeMin,
    rangeMax,
    conceptualExplanation,
    relevantFormulas,
    stepwiseSolution,
    solutionDiagramUrl,
    ...rest
  } = q || {};

  const num = q.number !== undefined
    ? q.number
    : (q.questionNumber !== undefined ? q.questionNumber : (idx + 1));

  return Object.assign({}, rest, {
    number: num,
    id: q.id || ('q' + num),
    question: q.question || q.questionText || '',
    marks: q.positiveMarks !== undefined ? Number(q.positiveMarks) : Number(q.marks !== undefined ? q.marks : 1),
    negMarks: q.negativeMarks !== undefined ? Number(q.negativeMarks) : Number(q.negMarks !== undefined ? q.negMarks : 0)
  });
}

function hasValidPackageAccess(req, targetSlug) {
  const state = readPurchasesFromRequest(req);
  if (!state || !state.valid || !Array.isArray(state.purchases)) return false;
  const canonicalTarget = canonicalSlugFor(targetSlug || PROTECTED_PACKAGE_SLUG, PROTECTED_PACKAGE_TYPE);
  return state.purchases.some(
    (p) =>
      p &&
      p.package_type === PROTECTED_PACKAGE_TYPE &&
      canonicalSlugFor(p.package_id, PROTECTED_PACKAGE_TYPE) === canonicalTarget
  );
}

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'GET, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const slotId = String((req.query && req.query.slotId) || '').trim();
    if (!slotId) {
      return res.status(400).json({ error: 'slotId query parameter is required.' });
    }

    // ── Branch A: BARC Physics 2027 (OCES/DGFS) — strictly purchase-gated (₹5, lifetime) ──
    if (slotId.startsWith('barc-physics-2027__')) {
      if (!hasValidPackageAccess(req, BARC_PACKAGE_SLUG)) {
        return res.status(403).json({
          error: 'Purchase required to access BARC Physics 2027 Test Series (₹5 one-time, lifetime access).',
          locked: true,
          packageSlug: BARC_PACKAGE_SLUG,
          priceInr: 5
        });
      }
      if (!hasBarcSlot(slotId)) {
        return res.status(404).json({
          error: 'This BARC Physics 2027 test series is coming soon — questions are not yet uploaded.',
          comingSoon: true,
          packageSlug: 'barc-physics-2027'
        });
      }
      const entry = getBarcSlot(slotId);
      const questions = entry.questions.map((q, idx) => stripQuestionForExam(q, idx));
      return res.status(200).json({
        ok: true,
        slotId,
        packageSlug: 'barc-physics-2027',
        title: entry.title || slotId,
        durationMinutes: Number(entry.durationMinutes || 120),
        totalMarks: Number(entry.totalMarks || 300),
        questions
      });
    }

    // ── Branch A2: GATE Physics 2027 (Live Test Series) — strictly purchase-gated (₹5, lifetime) ──
    if (slotId.startsWith('gate-physics-2027__')) {
      if (!hasValidPackageAccess(req, GATE_PACKAGE_SLUG)) {
        return res.status(403).json({
          error: 'Purchase required to access GATE Physics 2027 Test Series (₹5 one-time, lifetime access).',
          locked: true,
          packageSlug: GATE_PACKAGE_SLUG,
          priceInr: 5
        });
      }
      if (!hasGateSlot(slotId)) {
        return res.status(404).json({
          error: 'This GATE Physics 2027 test series is coming soon — questions have not yet been published.',
          comingSoon: true,
          packageSlug: 'gate-physics-2027'
        });
      }
      const entry = getGateSlot(slotId);
      const questions = entry.questions.map((q, idx) => stripQuestionForExam(q, idx));
      return res.status(200).json({
        ok: true,
        slotId,
        packageSlug: 'gate-physics-2027',
        title: entry.title || slotId,
        durationMinutes: Number(entry.durationMinutes || 180),
        totalMarks: Number(entry.totalMarks || 100),
        questions
      });
    }

    // ── Branch B: Paid IIT JAM Physics 2027 — strictly purchase-gated ──
    if (!hasValidPackageAccess(req, PROTECTED_PACKAGE_SLUG)) {
      return res.status(403).json({
        error: 'Purchase required to access IIT JAM Physics 2027 Test Series.',
        locked: true,
        packageSlug: PROTECTED_PACKAGE_SLUG
      });
    }

    const data = loadDataset();
    const entry = data && Object.prototype.hasOwnProperty.call(data, slotId) ? data[slotId] : null;
    if (!entry || !Array.isArray(entry.questions)) {
      return res.status(404).json({ error: 'Requested Test Series slot was not found.' });
    }

    const questions = entry.questions.map((q, idx) => stripQuestionForExam(q, idx));
    const computedMax = questions.reduce((sum, q) => sum + Number(q.marks || 0), 0);

    return res.status(200).json({
      ok: true,
      slotId,
      packageSlug: PROTECTED_PACKAGE_SLUG,
      title: entry.title || slotId,
      durationMinutes: Number(entry.durationMinutes || 180),
      totalMarks: Number(entry.totalMarks || computedMax || 100),
      questions
    });
  } catch (err) {
    console.error('test-series-content error:', err);
    return res.status(500).json({ error: 'Failed to load Test Series content.' });
  }
};
