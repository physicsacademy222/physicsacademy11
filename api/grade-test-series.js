/**
 * Physics Academy — Protected Test Series Server-Side Grading (/api/grade-test-series)
 *
 * Authoritative grading & post-submission Answer Review endpoint for paid
 * IIT JAM Physics 2027 Test Series (01–10).
 *
 * Security:
 *   - Verifies HMAC-SHA256 signed `pa_purchases` HttpOnly cookie (or Bearer token).
 *   - Returns 403 Forbidden for unpaid visitors or purchases of other packages.
 *   - Answer keys live exclusively in private `api/_data/iit-jam-physics-ts-2027.js`.
 */
'use strict';

const {
  readPurchasesFromRequest,
  canonicalSlugFor,
  setCorsHeaders,
  parseJsonBody
} = require('./_lib/purchase-auth');

const { hasBarcSlot, getBarcSlot } = require('./_data/barc-physics-ts-2027/index.js');
const { hasGateSlot, getGateSlot } = require('./_data/gate-physics-ts-2027/index.js');
const PROTECTED_PACKAGE_SLUG = 'iit-jam-physics-2027';
const BARC_PACKAGE_SLUG = 'barc_physics_test_series_2027';
const GATE_PACKAGE_SLUG = 'gate_physics_test_series_2027';
const PROTECTED_PACKAGE_TYPE = 'test-series';
const LETTERS = ['A', 'B', 'C', 'D'];
const NUMERIC_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

let cachedData = null;
function loadDataset() {
  if (!cachedData) {
    cachedData = require('./_data/iit-jam-physics-ts-2027.js');
  }
  return cachedData;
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

function normalizeOptIdx(v) {
  if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < LETTERS.length) return v;
  const s = String(v === undefined || v === null ? '' : v).trim().toUpperCase();
  if (/^[0-3]$/.test(s)) return Number(s);
  return LETTERS.indexOf(s);
}

function buildKeyObject(q) {
  const type = String(q.type || 'MCQ').toUpperCase();
  if (type === 'NAT') {
    const raw = q.correctOption !== undefined && q.correctOption !== null
      ? q.correctOption
      : q.correctAnswer;
    return {
      correctAnswer: raw !== undefined && raw !== null ? String(raw).trim() : '',
      tolerance: q.tolerance,
      rangeMin: q.rangeMin,
      rangeMax: q.rangeMax
    };
  }
  if (type === 'MSQ') {
    const src = Array.isArray(q.correctOption)
      ? q.correctOption
      : (Array.isArray(q.correctIndices) ? q.correctIndices : []);
    const indices = Array.from(
      new Set(src.map(normalizeOptIdx).filter((i) => i >= 0 && i < LETTERS.length))
    ).sort((a, b) => a - b);
    return { correctIndices: indices };
  }
  const rawIdx = q.correctOption !== undefined && q.correctOption !== null ? q.correctOption : q.correctIndex;
  const idxNorm = normalizeOptIdx(rawIdx);
  return { correctIndex: idxNorm >= 0 ? idxNorm : -1 };
}

function hasValidResponse(resp) {
  if (resp === undefined || resp === null) return false;
  if (Array.isArray(resp)) return resp.length > 0;
  if (typeof resp === 'string') return resp.trim() !== '';
  return true;
}

function parseNumericValue(raw) {
  const cleaned = String(raw == null ? '' : raw).trim().replace(/\u2212/g, '-').replace(/,/g, '');
  if (!cleaned || !NUMERIC_RE.test(cleaned)) return NaN;
  return Number(cleaned);
}

function gradeQuestion(q, k, resp) {
  if (!hasValidResponse(resp)) return { attempted: false, isCorrect: false };
  const type = String(q.type || 'MCQ').toUpperCase();

  if (type === 'NAT') {
    const userNum = parseNumericValue(resp);
    if (!Number.isFinite(userNum)) return { attempted: true, isCorrect: false };
    const hasRange = k.rangeMin !== undefined && k.rangeMin !== null && k.rangeMin !== '' &&
      k.rangeMax !== undefined && k.rangeMax !== null && k.rangeMax !== '' &&
      Number.isFinite(Number(k.rangeMin)) && Number.isFinite(Number(k.rangeMax));
    if (hasRange) {
      return { attempted: true, isCorrect: userNum >= Number(k.rangeMin) && userNum <= Number(k.rangeMax) };
    }
    const expected = parseNumericValue(k.correctAnswer);
    const tol = (k.tolerance !== undefined && k.tolerance !== null && k.tolerance !== '' && Number.isFinite(Number(k.tolerance)))
      ? Number(k.tolerance)
      : 0.01;
    return { attempted: true, isCorrect: Number.isFinite(expected) && Math.abs(userNum - expected) <= tol + 1e-9 };
  }

  if (type === 'MSQ') {
    const sel = Array.isArray(resp)
      ? Array.from(new Set(resp.map(Number).filter((v) => Number.isInteger(v) && v >= 0 && v < LETTERS.length))).sort((a, b) => a - b)
      : [];
    const ans = Array.isArray(k.correctIndices) ? k.correctIndices : [];
    const exact = ans.length > 0 && sel.length === ans.length && sel.every((v, i) => v === ans[i]);
    return { attempted: sel.length > 0, isCorrect: exact };
  }

  const cIdx = (k.correctIndex !== undefined && k.correctIndex !== null && k.correctIndex !== '') ? Number(k.correctIndex) : NaN;
  return { attempted: true, isCorrect: Number.isInteger(cIdx) && cIdx >= 0 && Number(resp) === cIdx };
}

function evaluateProtectedTest(entry, body) {
  const questions = Array.isArray(entry.questions) ? entry.questions : [];
  const responses = body.responses && typeof body.responses === 'object' ? body.responses : {};
  const questionTimesSec = body.questionTimesSec && typeof body.questionTimesSec === 'object' ? body.questionTimesSec : {};
  const totalTimeSec = Math.max(0, Math.round(Number(body.totalTimeSec || 0)));

  const totalQuestions = questions.length;
  let attempted = 0;
  let correct = 0;
  let incorrect = 0;
  let unattempted = 0;
  let positiveMarks = 0;
  let negativeMarks = 0;
  let maxMarks = 0;

  const sectionMap = {};
  const topicMap = {};
  const diffMap = {};
  const typeMap = {
    MCQ: { name: 'MCQ', correct: 0, incorrect: 0, unattempted: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0 },
    MSQ: { name: 'MSQ', correct: 0, incorrect: 0, unattempted: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0 },
    NAT: { name: 'NAT', correct: 0, incorrect: 0, unattempted: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0 }
  };
  const perQuestion = [];

  questions.forEach((q, idx) => {
    const qNum = q.number !== undefined ? q.number : (q.questionNumber !== undefined ? q.questionNumber : (idx + 1));
    const qId = q.id || ('q' + qNum);
    const qType = String(q.type || 'MCQ').toUpperCase();
    const qText = q.question || q.questionText || '';
    const optsList = Array.isArray(q.options) ? q.options : [];
    const qKey = buildKeyObject(q);
    const resp = responses[idx] !== undefined ? responses[idx] : responses[String(idx)];

    const posM = Number(q.positiveMarks !== undefined ? q.positiveMarks : (q.marks !== undefined ? q.marks : 1));
    const negM = Number(q.negativeMarks !== undefined ? q.negativeMarks : (q.negMarks !== undefined ? q.negMarks : 0));
    maxMarks += posM;

    const sec = q.section || q.part || 'Physics';
    const topic = q.topic || q.subj || 'General Physics';
    const subj = q.subj || q.subject || topic;
    const diff = q.difficulty || 'Examination-oriented';
    const timeSec = Number(questionTimesSec[idx] || questionTimesSec[String(idx)] || 0);

    if (!sectionMap[sec]) sectionMap[sec] = { name: sec, correct: 0, incorrect: 0, unattempted: 0, total: 0, marksObtained: 0, maxMarks: 0 };
    if (!topicMap[topic]) topicMap[topic] = { name: topic, subject: subj, correct: 0, incorrect: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0, timeSec: 0 };
    if (!diffMap[diff]) diffMap[diff] = { name: diff, correct: 0, incorrect: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0 };

    sectionMap[sec].total++;
    sectionMap[sec].maxMarks += posM;
    topicMap[topic].total++;
    topicMap[topic].maxMarks += posM;
    topicMap[topic].timeSec += timeSec;
    diffMap[diff].total++;
    diffMap[diff].maxMarks += posM;
    if (!typeMap[qType]) typeMap[qType] = { name: qType, correct: 0, incorrect: 0, unattempted: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0 };
    typeMap[qType].total++;
    typeMap[qType].maxMarks += posM;

    const g = gradeQuestion(q, qKey, resp);
    let status = 'unattempted';
    let delta = 0;

    if (g.attempted) {
      attempted++;
      topicMap[topic].attempted++;
      diffMap[diff].attempted++;
      typeMap[qType].attempted++;
      if (g.isCorrect) {
        correct++;
        positiveMarks += posM;
        delta = posM;
        status = 'correct';
        sectionMap[sec].correct++;
        topicMap[topic].correct++;
        diffMap[diff].correct++;
        typeMap[qType].correct++;
      } else {
        incorrect++;
        negativeMarks += negM;
        delta = -negM;
        status = 'incorrect';
        sectionMap[sec].incorrect++;
        topicMap[topic].incorrect++;
        diffMap[diff].incorrect++;
        typeMap[qType].incorrect++;
      }
    } else {
      unattempted++;
      sectionMap[sec].unattempted++;
      typeMap[qType].unattempted++;
    }

    sectionMap[sec].marksObtained += delta;
    topicMap[topic].marksObtained += delta;
    diffMap[diff].marksObtained += delta;
    typeMap[qType].marksObtained += delta;

    let selectedDisplay = 'Not Answered';
    let correctDisplay = 'Not Available';
    if (qType === 'NAT') {
      selectedDisplay = g.attempted ? String(resp).trim() : 'Not Answered';
      const hasRange = qKey.rangeMin !== undefined && qKey.rangeMin !== null && qKey.rangeMin !== '' &&
        qKey.rangeMax !== undefined && qKey.rangeMax !== null && qKey.rangeMax !== '' &&
        Number.isFinite(Number(qKey.rangeMin)) && Number.isFinite(Number(qKey.rangeMax));
      if (hasRange) {
        correctDisplay = `${qKey.rangeMin} to ${qKey.rangeMax}`;
      } else if (qKey.correctAnswer !== undefined && qKey.correctAnswer !== null && String(qKey.correctAnswer).trim() !== '') {
        correctDisplay = String(qKey.correctAnswer).trim();
      }
    } else if (qType === 'MSQ') {
      const sArr = Array.isArray(resp)
        ? Array.from(new Set(resp.map(Number).filter((i) => Number.isInteger(i) && i >= 0 && i < LETTERS.length))).sort((a, b) => a - b)
        : [];
      const cArr = Array.isArray(qKey.correctIndices) ? qKey.correctIndices : [];
      selectedDisplay = sArr.length ? sArr.map((i) => `(${LETTERS[i]})`).join(', ') : 'Not Answered';
      correctDisplay = cArr.length ? cArr.map((i) => `(${LETTERS[i]})`).join(', ') : 'Not Available';
    } else {
      const sIdx = (g.attempted && resp !== undefined && resp !== null && resp !== '') ? Number(resp) : -1;
      const cIdx = (qKey.correctIndex !== undefined && qKey.correctIndex !== null && qKey.correctIndex !== '') ? Number(qKey.correctIndex) : -1;
      selectedDisplay = (Number.isInteger(sIdx) && sIdx >= 0 && sIdx < LETTERS.length)
        ? (optsList[sIdx] !== undefined ? `(${LETTERS[sIdx]}) — ${String(optsList[sIdx]).trim()}` : `(${LETTERS[sIdx]})`)
        : 'Not Answered';
      correctDisplay = (Number.isInteger(cIdx) && cIdx >= 0 && cIdx < LETTERS.length)
        ? (optsList[cIdx] !== undefined ? `(${LETTERS[cIdx]}) — ${String(optsList[cIdx]).trim()}` : `(${LETTERS[cIdx]})`)
        : 'Not Available';
    }

    perQuestion.push({
      number: qNum,
      id: qId,
      type: qType,
      section: sec,
      subject: subj,
      topic,
      difficulty: diff,
      status,
      marksObtained: Number(delta.toFixed(2)),
      maxMarks: Number(posM.toFixed(2)),
      timeSpentSec: timeSec,
      question: qText,
      options: optsList,
      questionDiagramUrl: q.questionDiagramUrl || '',
      selectedResponse: resp,
      selectedDisplay,
      correctIndex: qKey.correctIndex,
      correctIndices: qKey.correctIndices,
      correctAnswer: qKey.correctAnswer,
      correctDisplay,
      conceptualExplanation: q.conceptualExplanation || '',
      relevantFormulas: q.relevantFormulas || '',
      stepwiseSolution: q.stepwiseSolution || '',
      solutionDiagramUrl: q.solutionDiagramUrl || ''
    });
  });

  const netScore = Number((positiveMarks - negativeMarks).toFixed(2));
  positiveMarks = Number(positiveMarks.toFixed(2));
  negativeMarks = Number(negativeMarks.toFixed(2));
  maxMarks = Number(maxMarks.toFixed(2));
  const accuracy = attempted > 0 ? Number(((correct / attempted) * 100).toFixed(2)) : 0;
  const avgTimePerQuestionSec = totalQuestions > 0 ? Number((totalTimeSec / totalQuestions).toFixed(1)) : 0;

  const sectionBreakdown = Object.values(sectionMap).map((s) => Object.assign({}, s, {
    marksObtained: Number(s.marksObtained.toFixed(2)),
    maxMarks: Number(s.maxMarks.toFixed(2))
  }));

  const topicBreakdown = Object.values(topicMap).map((t) => ({
    name: t.name,
    subject: t.subject,
    correct: t.correct,
    incorrect: t.incorrect,
    attempted: t.attempted,
    total: t.total,
    accuracy: t.attempted > 0 ? Number(((t.correct / t.attempted) * 100).toFixed(1)) : 0,
    marksObtained: Number(t.marksObtained.toFixed(2)),
    maxMarks: Number(t.maxMarks.toFixed(2)),
    timeSec: t.timeSec
  }));

  const difficultyBreakdown = Object.values(diffMap).map((d) => ({
    name: d.name,
    correct: d.correct,
    incorrect: d.incorrect,
    attempted: d.attempted,
    total: d.total,
    accuracy: d.attempted > 0 ? Number(((d.correct / d.attempted) * 100).toFixed(1)) : 0,
    marksObtained: Number(d.marksObtained.toFixed(2)),
    maxMarks: Number(d.maxMarks.toFixed(2))
  }));

  const questionTypeBreakdown = Object.values(typeMap)
    .filter((t) => t.total > 0)
    .map((t) => ({
      name: t.name,
      correct: t.correct,
      incorrect: t.incorrect,
      unattempted: t.unattempted,
      attempted: t.attempted,
      total: t.total,
      accuracy: t.attempted > 0 ? Number(((t.correct / t.attempted) * 100).toFixed(1)) : 0,
      marksObtained: Number(t.marksObtained.toFixed(2)),
      maxMarks: Number(t.maxMarks.toFixed(2))
    }));

  const durationSecTotal = Math.max(0, Number(entry.durationMinutes || 180) * 60);
  const remainingTimeSec = Math.max(0, durationSecTotal - totalTimeSec);

  const strongTopics = topicBreakdown.filter((t) => t.attempted > 0 && t.accuracy >= 70).map((t) => t.name);
  const weakTopics = topicBreakdown.filter((t) => t.attempted > 0 && t.accuracy < 50).map((t) => t.name);

  return {
    hideAnswers: false,
    totalQuestions,
    attempted,
    correct,
    incorrect,
    unattempted,
    positiveMarks,
    negativeMarks,
    score: netScore,
    maxMarks,
    percentage: maxMarks > 0 ? Number(((netScore / maxMarks) * 100).toFixed(2)) : 0,
    accuracy,
    timeTakenSec: totalTimeSec,
    remainingTimeSec,
    avgTimePerQuestionSec,
    sectionBreakdown,
    topicBreakdown,
    difficultyBreakdown,
    questionTypeBreakdown,
    strongTopics,
    weakTopics,
    perQuestion
  };
}

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = parseJsonBody(req);
    const slotId = String(body.slotId || '').trim();

    // ── Branch A: BARC Physics 2027 (OCES/DGFS) — strictly purchase-gated (₹5, +3 / -1 / 0, 300 max) ──
    if (slotId.startsWith('barc-physics-2027__')) {
      if (!hasValidPackageAccess(req, BARC_PACKAGE_SLUG)) {
        return res.status(403).json({
          error: 'Purchase required to submit and grade BARC Physics 2027 Test Series (₹5 one-time, lifetime access).',
          locked: true,
          packageSlug: BARC_PACKAGE_SLUG,
          priceInr: 5
        });
      }
      if (!hasBarcSlot(slotId)) {
        return res.status(404).json({ error: 'BARC Physics 2027 test series slot not yet uploaded.' });
      }
      const barcEntry = getBarcSlot(slotId);
      const evaluation = evaluateProtectedTest(barcEntry, body);
      return res.status(200).json(evaluation);
    }

    // ── Branch A2: GATE Physics 2027 (Live Test Series) — strictly purchase-gated (₹5, 100 max) ──
    if (slotId.startsWith('gate-physics-2027__')) {
      if (!hasValidPackageAccess(req, GATE_PACKAGE_SLUG)) {
        return res.status(403).json({
          error: 'Purchase required to submit and grade GATE Physics 2027 Test Series (₹5 one-time, lifetime access).',
          locked: true,
          packageSlug: GATE_PACKAGE_SLUG,
          priceInr: 5
        });
      }
      if (!hasGateSlot(slotId)) {
        return res.status(404).json({ error: 'GATE Physics 2027 test series slot is not yet published.' });
      }
      const gateEntry = getGateSlot(slotId);
      const evaluation = evaluateProtectedTest(gateEntry, body);
      return res.status(200).json(evaluation);
    }

    // ── Branch B: Paid IIT JAM Physics 2027 — strictly purchase-gated ──
    if (!hasValidPackageAccess(req, PROTECTED_PACKAGE_SLUG)) {
      return res.status(403).json({
        error: 'Purchase required to submit and grade IIT JAM Physics 2027 Test Series.',
        locked: true,
        packageSlug: PROTECTED_PACKAGE_SLUG
      });
    }

    const data = loadDataset();
    const entry = data && Object.prototype.hasOwnProperty.call(data, slotId) ? data[slotId] : null;
    if (!entry) {
      return res.status(404).json({ error: 'Unknown IIT JAM Test Series slotId.' });
    }

    const evaluation = evaluateProtectedTest(entry, body);
    return res.status(200).json(evaluation);
  } catch (err) {
    console.error('grade-test-series error:', err);
    return res.status(500).json({ error: err.message || 'Failed to grade Test Series.' });
  }
};
