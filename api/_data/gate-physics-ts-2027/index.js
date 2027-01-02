/**
 * Physics Academy — GATE Physics 2027 (Live Test Series) Lazy Registry
 *
 * Each test series (01–10) lives in its own separate server-only file so:
 *   1. Answer keys & solutions are NEVER shipped to the frontend before submission.
 *   2. Only the requested test series file is loaded into memory (lazy require).
 *   3. All 10 GATE Physics 2027 test series (01–10) are live & server-backed.
 */
'use strict';

const LOADERS = {
  'gate-physics-2027__test-01': () => require('./test-01.js'),
  'gate-physics-2027__test-02': () => require('./test-02.js'),
  'gate-physics-2027__test-03': () => require('./test-03.js'),
  'gate-physics-2027__test-04': () => require('./test-04.js'),
  'gate-physics-2027__test-05': () => require('./test-05.js'),
  'gate-physics-2027__test-06': () => require('./test-06.js'),
  'gate-physics-2027__test-07': () => require('./test-07.js'),
  'gate-physics-2027__test-08': () => require('./test-08.js'),
  'gate-physics-2027__test-09': () => require('./test-09.js'),
  'gate-physics-2027__test-10': () => require('./test-10.js')
};

const cache = {};

function hasGateSlot(slotId) {
  return Boolean(slotId && Object.prototype.hasOwnProperty.call(LOADERS, slotId));
}

function getGateSlot(slotId) {
  if (!hasGateSlot(slotId)) return null;
  if (!cache[slotId]) {
    cache[slotId] = LOADERS[slotId]();
  }
  return cache[slotId];
}

function listAvailableGateSlots() {
  return Object.keys(LOADERS);
}

module.exports = {
  hasGateSlot,
  getGateSlot,
  listAvailableGateSlots
};
