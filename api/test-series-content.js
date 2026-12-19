/**
 * Physics Academy — Protected Test Series Content Endpoint (/api/test-series-content)
 *
 * Serves stripped question payloads (ZERO answer keys, ZERO solutions) for paid
 * IIT JAM Physics 2027 Test Series slots ONLY after verifying the HMAC-SHA256 signed
 * `pa_purchases` HttpOnly cookie (or Bearer access token).
 *
 * Unauthorized requests receive 403 Forbidden so paid datasets cannot be scraped
 * or bypassed via direct URLs / modified localStorage.
 */
'use strict';

const {
  readPurchasesFromRequest,
  setCorsHeaders
} = require('./_lib/purchase-auth');

const PROTECTED_PACKAGE_SLUG = 'iit-jam-physics-2027';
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

function hasValidPackageAccess(req) {
  const state = readPurchasesFromRequest(req);
  if (!state || !state.valid || !Array.isArray(state.purchases)) return false;
  return state.purchases.some(
    (p) => p && p.package_type === PROTECTED_PACKAGE_TYPE && p.package_id === PROTECTED_PACKAGE_SLUG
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

  if (!hasValidPackageAccess(req)) {
    return res.status(403).json({
      error: 'Purchase required to access IIT JAM Physics 2027 Test Series.',
      locked: true,
      packageSlug: PROTECTED_PACKAGE_SLUG
    });
  }

  try {
    const slotId = String((req.query && req.query.slotId) || '').trim();
    if (!slotId) {
      return res.status(400).json({ error: 'slotId query parameter is required.' });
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
