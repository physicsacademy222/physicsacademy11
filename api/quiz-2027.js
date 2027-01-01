/**
 * Physics Academy — Unified New Year Physics Quiz 2027 Serverless Router
 * Endpoint: /api/quiz-2027?route=register|verify|session|exam|submit|review|certificate|admin
 *
 * Consolidates all 6 Quiz 2027 backend endpoints into ONE Vercel Serverless Function
 * so the project stays comfortably under the Vercel Hobby 12-function limit (total: 9).
 * Also mapped from legacy /api/quiz-2027-* URLs via vercel.json rewrites.
 */
'use strict';

const { setCorsHeaders } = require('./_lib/quiz-2027-auth.js');

const HANDLERS = {
  register: require('./_lib/quiz-2027-handlers/register.js'),
  verify: require('./_lib/quiz-2027-handlers/verify.js'),
  session: require('./_lib/quiz-2027-handlers/session.js'),
  exam: require('./_lib/quiz-2027-handlers/exam.js'),
  submit: require('./_lib/quiz-2027-handlers/submit.js'),
  review: require('./_lib/quiz-2027-handlers/review.js'),
  certificate: require('./_lib/quiz-2027-handlers/certificate.js'),
  admin: require('./_lib/quiz-2027-handlers/admin.js')
};

function resolveRoute(req) {
  const fromQuery = req && req.query && req.query.route ? String(req.query.route).trim().toLowerCase() : '';
  if (fromQuery && Object.prototype.hasOwnProperty.call(HANDLERS, fromQuery)) {
    return fromQuery;
  }
  const rawUrl = String((req && req.url) || '');
  const m = rawUrl.match(/\/api\/quiz-2027-(register|verify|session|exam|submit|admin)(?:[/?#]|$)/i);
  if (m && m[1]) {
    const key = m[1].toLowerCase();
    if (Object.prototype.hasOwnProperty.call(HANDLERS, key)) return key;
  }
  return '';
}

module.exports = async function handler(req, res) {
  const route = resolveRoute(req);
  if (!route) {
    setCorsHeaders(req, res, 'GET, POST, PATCH, OPTIONS');
    if (req.method === 'OPTIONS') return res.status(200).end();
    return res.status(404).json({
      error: 'Unknown Quiz 2027 route. Valid routes: register, verify, session, exam, submit, review, certificate, admin.'
    });
  }
  return HANDLERS[route](req, res);
};
