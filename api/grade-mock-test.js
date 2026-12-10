'use strict';

/**
 * Vercel Serverless Function: /api/grade-mock-test
 * Authoritative server-side grading endpoint for IIT JAM Physics 2027 Mock Tests (01-10).
 * Answer keys reside strictly in private `api/_data/*-keys.json` files and are NEVER
 * returned to the client during or after examination submission.
 */

const MOCK_DATASETS = {
  'iit-jam-physics-mock-2027__mock-01': {
    questions: require('../data/iit-jam-physics-mock-01.json'),
    keys: require('./_data/iit-jam-physics-mock-01-keys.json')
  },
  'iit-jam-physics-mock-2027__mock-02': {
    questions: require('../data/iit-jam-physics-mock-02.json'),
    keys: require('./_data/iit-jam-physics-mock-02-keys.json')
  },
  'iit-jam-physics-mock-2027__mock-03': {
    questions: require('../data/iit-jam-physics-mock-03.json'),
    keys: require('./_data/iit-jam-physics-mock-03-keys.json')
  },
  'iit-jam-physics-mock-2027__mock-04': {
    questions: require('../data/iit-jam-physics-mock-04.json'),
    keys: require('./_data/iit-jam-physics-mock-04-keys.json')
  },
  'iit-jam-physics-mock-2027__mock-05': {
    questions: require('../data/iit-jam-physics-mock-05.json'),
    keys: require('./_data/iit-jam-physics-mock-05-keys.json')
  },
  'iit-jam-physics-mock-2027__mock-06': {
    questions: require('../data/iit-jam-physics-mock-06.json'),
    keys: require('./_data/iit-jam-physics-mock-06-keys.json')
  },
  'iit-jam-physics-mock-2027__mock-07': {
    questions: require('../data/iit-jam-physics-mock-07.json'),
    keys: require('./_data/iit-jam-physics-mock-07-keys.json')
  },
  'iit-jam-physics-mock-2027__mock-08': {
    questions: require('../data/iit-jam-physics-mock-08.json'),
    keys: require('./_data/iit-jam-physics-mock-08-keys.json')
  },
  'iit-jam-physics-mock-2027__mock-09': {
    questions: require('../data/iit-jam-physics-mock-09.json'),
    keys: require('./_data/iit-jam-physics-mock-09-keys.json')
  },
  'iit-jam-physics-mock-2027__mock-10': {
    questions: require('../data/iit-jam-physics-mock-10.json'),
    keys: require('./_data/iit-jam-physics-mock-10-keys.json')
  }
};

const LETTERS = ['A', 'B', 'C', 'D'];
const NUMERIC_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
}

function round2(n) {
  return Number(Number(n || 0).toFixed(2));
}

function gradeQuestionServer(keyEntry, resp) {
  if (!keyEntry) return { attempted: false, isCorrect: false };
  const type = String(keyEntry.type || 'MCQ').toUpperCase();

  if (type === 'NAT') {
    if (resp === undefined || resp === null) return { attempted: false, isCorrect: false };
    const cleaned = String(resp).trim().replace(/\u2212/g, '-').replace(/,/g, '');
    if (!cleaned) return { attempted: false, isCorrect: false };
    const u = NUMERIC_RE.test(cleaned) ? Number(cleaned) : NaN;
    if (!Number.isFinite(u)) return { attempted: true, isCorrect: false };

    const exp = Number(String(keyEntry.correctAnswer || '').trim().replace(/\u2212/g, '-'));
    if (!Number.isFinite(exp)) return { attempted: true, isCorrect: false };
    if (keyEntry.integerOnly && !Number.isInteger(u)) {
      return { attempted: true, isCorrect: false };
    }
    const tol = Number.isFinite(Number(keyEntry.tolerance)) ? Number(keyEntry.tolerance) : 0.01;
    return { attempted: true, isCorrect: Math.abs(u - exp) <= tol + 1e-9 };
  }

  if (type === 'MSQ') {
    if (!Array.isArray(resp) || resp.length === 0) return { attempted: false, isCorrect: false };
    const sel = Array.from(
      new Set(resp.map(Number).filter((v) => Number.isInteger(v) && v >= 0 && v <= 3))
    ).sort((a, b) => a - b);
    if (sel.length === 0) return { attempted: false, isCorrect: false };
    const ans = Array.isArray(keyEntry.correctIndices)
      ? Array.from(new Set(keyEntry.correctIndices.map(Number))).sort((a, b) => a - b)
      : [];
    const exact = ans.length > 0 && sel.length === ans.length && sel.every((v, i) => v === ans[i]);
    return { attempted: true, isCorrect: exact };
  }

  // MCQ
  if (resp === undefined || resp === null || String(resp).trim() === '') {
    return { attempted: false, isCorrect: false };
  }
  const choice = Number(resp);
  if (!Number.isInteger(choice) || choice < 0 || choice > 3) {
    return { attempted: false, isCorrect: false };
  }
  return { attempted: true, isCorrect: choice === Number(keyEntry.correctIndex) };
}

function formatSelectedDisplay(type, resp, attempted) {
  if (!attempted) return 'Not Answered';
  if (type === 'NAT') return String(resp).trim();
  if (type === 'MSQ') {
    const arr = Array.from(
      new Set((Array.isArray(resp) ? resp : []).map(Number).filter((v) => Number.isInteger(v) && v >= 0 && v <= 3))
    ).sort((a, b) => a - b);
    return arr.length ? arr.map((i) => `(${LETTERS[i]})`).join(', ') : 'Not Answered';
  }
  const idx = Number(resp);
  return Number.isInteger(idx) && idx >= 0 && idx <= 3 ? `(${LETTERS[idx]})` : 'Not Answered';
}

function evaluateMockAttempt(dataset, payload) {
  const qDoc = dataset.questions;
  const kDoc = dataset.keys;
  const questions = Array.isArray(qDoc.questions) ? qDoc.questions : [];
  const keysMap = kDoc.keys || {};
  const responses = payload.responses || {};
  const questionTimesSec = payload.questionTimesSec || {};
  const totalTimeSec = Math.max(0, Math.round(Number(payload.totalTimeSec || 0)));

  let attempted = 0;
  let correct = 0;
  let incorrect = 0;
  let unattempted = 0;
  let positiveThirds = 0;
  let negativeThirds = 0;

  const sectionMap = {};
  const topicMap = {};
  const diffMap = {};
  const perQuestion = [];

  questions.forEach((q, idx) => {
    const kEntry = keysMap[q.id];
    const resp = Object.prototype.hasOwnProperty.call(responses, idx)
      ? responses[idx]
      : responses[String(idx)];
    const timeSec = Math.max(0, Number(questionTimesSec[idx] || questionTimesSec[String(idx)] || 0));

    const sec = q.section || 'Physics';
    const topic = q.topic || 'General Physics';
    const subj = q.subject || topic;
    const diff = q.difficulty || 'Moderate';
    const posThirds = kEntry ? Number(kEntry.marksThirds || 0) : Number(q.marksThirds || 0);
    const negThirds = kEntry ? Number(kEntry.negThirds || 0) : Number(q.negThirds || 0);
    const maxQMarks = round2(posThirds / 3);

    if (!sectionMap[sec]) {
      sectionMap[sec] = {
        name: sec,
        correct: 0,
        incorrect: 0,
        unattempted: 0,
        total: 0,
        cap: 0,
        marksThirds: 0,
        maxThirds: 0
      };
    }
    if (!topicMap[topic]) {
      topicMap[topic] = {
        name: topic,
        subject: subj,
        correct: 0,
        incorrect: 0,
        attempted: 0,
        total: 0,
        marksThirds: 0,
        maxThirds: 0,
        timeSec: 0
      };
    }
    if (!diffMap[diff]) {
      diffMap[diff] = {
        name: diff,
        correct: 0,
        incorrect: 0,
        attempted: 0,
        total: 0,
        marksThirds: 0,
        maxThirds: 0
      };
    }

    sectionMap[sec].total++;
    sectionMap[sec].maxThirds += posThirds;
    topicMap[topic].total++;
    topicMap[topic].maxThirds += posThirds;
    topicMap[topic].timeSec += timeSec;
    diffMap[diff].total++;
    diffMap[diff].maxThirds += posThirds;

    const g = gradeQuestionServer(kEntry, resp);
    let deltaThirds = 0;

    if (g.attempted) {
      attempted++;
      topicMap[topic].attempted++;
      diffMap[diff].attempted++;
      if (g.isCorrect) {
        correct++;
        positiveThirds += posThirds;
        deltaThirds = posThirds;
        sectionMap[sec].correct++;
        topicMap[topic].correct++;
        diffMap[diff].correct++;
      } else {
        incorrect++;
        negativeThirds += negThirds;
        deltaThirds = -negThirds;
        sectionMap[sec].incorrect++;
        topicMap[topic].incorrect++;
        diffMap[diff].incorrect++;
      }
    } else {
      unattempted++;
      sectionMap[sec].unattempted++;
    }

    sectionMap[sec].marksThirds += deltaThirds;
    topicMap[topic].marksThirds += deltaThirds;
    diffMap[diff].marksThirds += deltaThirds;

    const qType = String(q.type || 'MCQ').toUpperCase();
    let correctDisplay = '—';
    if (kEntry) {
      if (qType === 'MCQ' && kEntry.correctIndex !== undefined && kEntry.correctIndex !== null) {
        correctDisplay = '(' + String.fromCharCode(65 + Number(kEntry.correctIndex)) + ')';
      } else if (qType === 'MSQ' && Array.isArray(kEntry.correctIndices)) {
        correctDisplay = kEntry.correctIndices.map((ci) => '(' + String.fromCharCode(65 + Number(ci)) + ')').join(', ');
      } else if (qType === 'NAT') {
        if (kEntry.natMin !== undefined && kEntry.natMax !== undefined && Number(kEntry.natMin) !== Number(kEntry.natMax)) {
          correctDisplay = `${kEntry.natMin} to ${kEntry.natMax}`;
        } else if (kEntry.natAnswer !== undefined && kEntry.natAnswer !== null) {
          correctDisplay = String(kEntry.natAnswer);
        }
      }
    }

    perQuestion.push({
      number: q.number || idx + 1,
      id: q.id,
      type: q.type || 'MCQ',
      section: sec,
      subject: subj,
      topic,
      subtopic: q.subtopic || 'General',
      difficulty: diff,
      status: !g.attempted ? 'unattempted' : (g.correct ? 'correct' : 'incorrect'),
      marksAwarded: round2(g.marksThirds / 3),
      maxMarks: maxQMarks,
      timeSpentSec: timeSec,
      question: q.question,
      options: Array.isArray(q.options) ? q.options : [],
      questionDiagramUrl: '',
      selectedResponse: g.attempted ? resp : null,
      selectedDisplay: formatSelectedDisplay(q.type || 'MCQ', resp, g.attempted),
      correctIndex: kEntry ? kEntry.correctIndex : undefined,
      correctIndices: kEntry ? kEntry.correctIndices : undefined,
      natAnswer: kEntry ? kEntry.natAnswer : undefined,
      natMin: kEntry ? kEntry.natMin : undefined,
      natMax: kEntry ? kEntry.natMax : undefined,
      correctDisplay,
      explanation: (kEntry && (kEntry.explanation || kEntry.solution)) || q.explanation || q.solution || ''
    });
  });

  const netThirds = positiveThirds - negativeThirds;
  const maxThirds = Number(kDoc.maxMarks || qDoc.maxMarks || 100) * 3;
  const totalQuestions = questions.length;
  const score = round2(netThirds / 3);
  const maxMarks = round2(maxThirds / 3);
  const positiveMarks = round2(positiveThirds / 3);
  const negativeMarks = round2(negativeThirds / 3);
  const accuracy = attempted > 0 ? round2((correct / attempted) * 100) : 0;
  const percentage = maxMarks > 0 ? round2((score / maxMarks) * 100) : 0;
  const avgTimePerQuestionSec = totalQuestions > 0 ? Number((totalTimeSec / totalQuestions).toFixed(1)) : 0;

  const sectionBreakdown = Object.values(sectionMap).map((s) => ({
    name: s.name,
    correct: s.correct,
    incorrect: s.incorrect,
    unattempted: s.unattempted,
    total: s.total,
    cap: s.cap,
    marksObtained: round2(s.marksThirds / 3),
    maxMarks: round2(s.maxThirds / 3)
  }));

  const topicBreakdown = Object.values(topicMap).map((t) => ({
    name: t.name,
    subject: t.subject,
    correct: t.correct,
    incorrect: t.incorrect,
    attempted: t.attempted,
    total: t.total,
    accuracy: t.attempted > 0 ? Number(((t.correct / t.attempted) * 100).toFixed(1)) : 0,
    marksObtained: round2(t.marksThirds / 3),
    maxMarks: round2(t.maxThirds / 3),
    timeSec: t.timeSec
  }));

  const difficultyBreakdown = Object.values(diffMap).map((d) => ({
    name: d.name,
    correct: d.correct,
    incorrect: d.incorrect,
    attempted: d.attempted,
    total: d.total,
    accuracy: d.attempted > 0 ? Number(((d.correct / d.attempted) * 100).toFixed(1)) : 0,
    marksObtained: round2(d.marksThirds / 3),
    maxMarks: round2(d.maxThirds / 3)
  }));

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
    score,
    maxMarks,
    percentage,
    accuracy,
    timeTakenSec: totalTimeSec,
    avgTimePerQuestionSec,
    sectionBreakdown,
    topicBreakdown,
    difficultyBreakdown,
    strongTopics,
    weakTopics,
    perQuestion
  };
}

module.exports = async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      body = body ? JSON.parse(body) : {};
    }
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Invalid request body' });
    }

    const slotId = String(body.slotId || '').trim();
    const dataset = MOCK_DATASETS[slotId];
    if (!dataset) {
      return res.status(404).json({ error: 'Unknown IIT JAM mock test slotId' });
    }

    const evaluation = evaluateMockAttempt(dataset, body);
    return res.status(200).json(evaluation);
  } catch (err) {
    console.error('grade-mock-test error:', err);
    return res.status(500).json({ error: err.message || 'Failed to grade mock test' });
  }
};
