import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sample,
  assess,
  compare,
  prioritize,
  resolve,
  brief,
} from './model.mjs';
const start = sample[0];
test('unresolved friction overrides expansion', () => {
  assert.equal(assess(start).lane, 'Recover');
  assert.equal(assess(start).ready, true);
});
test('activation moves a single cohort without inventing revenue', () => {
  const next = resolve(start);
  assert.equal(next.active, 98);
  assert.equal(next.arr, start.arr);
  assert.equal(assess(next).owner, 'Sales');
  assert.equal(start.stuck, 6);
});
test('both expansion thresholds are inclusive', () => {
  const edge = { ...start, active: 90, growth: 5, stuck: 0 };
  assert.equal(assess(edge).lane, 'Expand');
  for (const below of [{ active: 89 }, { growth: 4 }])
    assert.equal(assess({ ...edge, ...below }).lane, 'Monitor');
});
test('clearing a blocker alone is not a sales signal', () =>
  assert.equal(assess(resolve(sample[2])).lane, 'Monitor'));
test('invalid capacity and missing values rejected', () => {
  for (const a of [
    { active: 99 },
    { seats: 0 },
    { stuck: -1 },
    { growth: null },
    { active: NaN },
  ])
    assert.throws(() => assess({ ...start, ...a }), RangeError);
});
test('queue order is deterministic and non-mutating', () => {
  assert.deepEqual(
    prioritize(sample).map((a) => a.id),
    [0, 2, 7, 1, 4, 3, 5, 6],
  );
  assert.equal(sample[1].id, 1);
});
test('handoff uses updated signals', () => {
  assert.match(brief(start), /Support/);
  assert.match(brief(resolve(start)), /98\/100 active seats, 0 invited/);
});
test('changing priority does not invent pipeline or confuse every blocked account with a sales lead', () => {
  const { candidates, paused, eligible } = compare(sample);
  assert.equal(candidates.length, 3);
  assert.equal(eligible, 2);
  assert.deepEqual(paused, [sample[0]]);
  assert.equal(compare(sample.map(resolve)).paused.length, 0);
});
