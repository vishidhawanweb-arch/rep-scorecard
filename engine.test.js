import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, importRows, reconcile, scorecard } from './engine.js';
import { FIRST_IMPORT, SECOND_IMPORT } from './samples.js';
const first = () => importRows(new Map(), parseCsv(FIRST_IMPORT));

test('importing the same file twice changes nothing', () => {
  const a = first(), b = importRows(a.store, parseCsv(FIRST_IMPORT));
  assert.equal(b.receipt.created, 0); assert.equal(b.receipt.updated, 0);
  assert.equal(b.receipt.unchanged, a.receipt.received); assert.deepEqual([...b.store], [...a.store]);
});
test('an overlapping file creates, updates and rejects the right rows', () => {
  const a = first(), b = importRows(a.store, parseCsv(SECOND_IMPORT)), r = b.receipt;
  assert.deepEqual([r.created, r.updated, r.unchanged, r.rejected.length], [2, 1, 20, 2]);
  assert.deepEqual(r.rejected.map(x => x.reason), ['unknown type "lunch"', 'invalid date "2026-02-31"']);
  assert.ok(reconcile(a.store, b.store, r));
});
test('import does not mutate the previous store', () => { const s = new Map(); importRows(s, parseCsv(FIRST_IMPORT)); assert.equal(s.size, 0); });
test('duplicates inside one file collapse to one record', () => {
  const row = { external_id: 'X', rep: 'R', type: 'call', date: '2026-01-01' }, r = importRows(new Map(), [row, row]);
  assert.equal(r.store.size, 1); assert.equal(r.receipt.unchanged, 1);
});
test('object property names are not accepted as activity types', () => {
  assert.equal(importRows(new Map(), [{ external_id: 'X', rep: 'R', type: 'constructor', date: '2026-01-01' }]).receipt.rejected.length, 1);
});
test('reconcile catches a lost row', () => { const a = first(); a.store.delete('A1001'); assert.equal(reconcile(new Map(), a.store, a.receipt), false); });
test('scores are weighted and date ranges are inclusive', () => {
  const rows = [['1', 'call', '2026-01-01'], ['2', 'won', '2026-01-31'], ['3', 'won', '2026-02-01']].map(([external_id, type, date]) => ({ external_id, rep: 'R', type, date }));
  assert.equal(scorecard(importRows(new Map(), rows).store, { from: '2026-01-01', to: '2026-01-31' })[0].points, 21);
});
