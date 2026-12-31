import test from 'node:test';
import assert from 'node:assert/strict';
import { add, back, clean, first, key, total } from '../site/js/logic.js';

test('adding and removing never goes below zero', () => {
  let c = add({}, '2026-12-31', 1);
  c = add(c, '2026-12-31', 1);
  assert.deepEqual(c, { '2026-12-31': 2 });
  c = add(add(add(c, '2026-12-31', -1), '2026-12-31', -1), '2026-12-31', -1);
  assert.deepEqual(c, {});
});
test('total and first date', () => {
  const c = { '2027-01-02': 3, '2026-12-31': 2 };
  assert.equal(total(c), 5);
  assert.equal(first(c), '2026-12-31');
});
test('days back cross years and clock changes', () => {
  assert.equal(back('2027-01-01', 1), '2026-12-31');
  assert.equal(back('2026-03-09', 1), '2026-03-08');
  assert.equal(key(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
});
test('bad data is dropped', () => {
  assert.deepEqual(clean({ '2026-12-31': 2, '2026-02-31': 1, x: 4, '2026-12-30': -1, '2026-12-29': '3' }), { '2026-12-31': 2 });
  assert.deepEqual(clean(null), {});
  assert.deepEqual(clean([1]), {});
});
