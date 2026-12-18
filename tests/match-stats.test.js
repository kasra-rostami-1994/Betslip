'use strict';
// Regression coverage for verified ESPN live and halftime statistics.

const test = require('node:test');
const assert = require('node:assert/strict');
const { _internals: stats } = require('../api/match-stats');

test('recognizes ESPN halftime only from explicit halftime status text', () => {
  assert.equal(stats.isHalftime({ status: { type: { name: 'STATUS_HALFTIME', shortDetail: 'Halftime' } } }), true);
  assert.equal(stats.isHalftime({ status: { type: { name: 'STATUS_IN_PROGRESS', shortDetail: '1st Half' } } }), false);
});

test('recognizes second half from ESPN period number or status text', () => {
  assert.equal(stats.isSecondHalf({ status: { period: 2 } }), true);
  assert.equal(stats.isSecondHalf({ status: { type: { detail: '45:00 - 2nd Half' } } }), true);
  assert.equal(stats.isSecondHalf({ status: { period: 1 } }), false);
});

test('derives second-half counting stats and goals from a halftime snapshot', () => {
  const current = {
    corners: { H: 8, A: 5, T: 13 },
    shots: { H: 12, A: 7, T: 19 },
    possession: { H: 54, A: 46, T: 100 }
  };
  const snapshot = {
    stats: {
      corners: { H: 3, A: 2, T: 5 },
      shots: { H: 4, A: 3, T: 7 },
      possession: { H: 51, A: 49, T: 100 }
    },
    score: { H: 1, A: 0 }
  };
  assert.deepEqual(stats.buildPeriodStats(current, snapshot, { H: 2, A: 1 }), {
    corners: { H: 5, A: 3, T: 8 },
    shots: { H: 8, A: 4, T: 12 },
    goals: { H: 1, A: 1, T: 2 }
  });
});

test('does not fabricate period values when snapshots are missing or provider corrections make deltas negative', () => {
  assert.deepEqual(stats.buildPeriodStats({}, { stats: {}, score: null }, null), {});
  assert.deepEqual(stats.buildPeriodStats(
    { corners: { H: 2, A: 4, T: 6 } },
    { stats: { corners: { H: 3, A: 1, T: 4 } }, score: null },
    null
  ), {});
});

test('does not sum possession into a misleading total or period delta', () => {
  assert.deepEqual(stats.buildPeriodStats(
    { possession: { H: 55, A: 45, T: 100 } },
    { stats: { possession: { H: 50, A: 50, T: 100 } }, score: null },
    null
  ), {});
});

test('numeric parser preserves missing values as null', () => {
  assert.equal(stats.numeric('1,234'), 1234);
  assert.equal(stats.numeric('—'), null);
  assert.equal(stats.numeric(null), null);
});
