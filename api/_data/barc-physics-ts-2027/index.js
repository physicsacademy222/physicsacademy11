/**
 * Physics Academy — BARC Physics 2027 (OCES/DGFS) Lazy Test Series Registry
 *
 * Each test series (01–10) lives in its own separate server-only file so:
 *   1. Answer keys are NEVER shipped to the frontend before submission.
 *   2. Only the requested test series file is loaded into memory (lazy require).
 *   3. Future test series 04–10 can be added cleanly without bloating bundles
 *      or creating new Vercel Serverless Functions.
 */
'use strict';

const LOADERS = {
  'barc-physics-2027__test-01': () => require('./test-01.js'),
  'barc-physics-2027__test-02': () => require('./test-02.js'),
  'barc-physics-2027__test-03': () => require('./test-03.js'),
  'barc-physics-2027__test-04': () => require('./test-04.js'),
  'barc-physics-2027__test-05': () => require('./test-05.js'),
  'barc-physics-2027__test-06': () => require('./test-06.js'),
  'barc-physics-2027__test-07': () => require('./test-07.js'),
  'barc-physics-2027__test-08': () => require('./test-08.js'),
  'barc-physics-2027__test-09': () => require('./test-09.js'),
  'barc-physics-2027__test-10': () => require('./test-10.js')
};

const cache = {};

function hasBarcSlot(slotId) {
  return Boolean(slotId && Object.prototype.hasOwnProperty.call(LOADERS, slotId));
}

function getBarcSlot(slotId) {
  if (!hasBarcSlot(slotId)) return null;
  if (!cache[slotId]) {
    cache[slotId] = LOADERS[slotId]();
  }
  return cache[slotId];
}

function listAvailableBarcSlots() {
  return Object.keys(LOADERS);
}

module.exports = {
  hasBarcSlot,
  getBarcSlot,
  listAvailableBarcSlots
};
