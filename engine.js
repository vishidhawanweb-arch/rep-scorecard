// Scoring and import logic. Pure functions, no DOM.
export const WEIGHTS = { call: 1, email: 1, meeting: 5, proposal: 8, won: 20 };

/** Parse a simple CSV (no quoted commas): external_id,rep,type,date */
export function parseCsv(text) {
  const [head, ...lines] = text.trim().split(/\r?\n/);
  const keys = head.split(',').map(s => s.trim());
  return lines.filter(l => l.trim()).map(l => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v.trim()])));
}

const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

/**
 * Idempotent import. external_id is the unique key, so the same file can be
 * loaded twice without creating duplicates. Returns a new Map and a receipt.
 */
export function importRows(store, rows) {
  const next = new Map(store), receipt = { received: rows.length, created: 0, updated: 0, unchanged: 0, rejected: [] };
  rows.forEach((r, i) => {
    const reason = !r.external_id ? 'missing external_id' : !r.rep ? 'missing rep' : !Object.hasOwn(WEIGHTS, r.type) ? `unknown type "${r.type}"` : !validDate(r.date) ? `invalid date "${r.date}"` : null;
    if (reason) return receipt.rejected.push({ row: i + 2, reason });
    const clean = { external_id: r.external_id, rep: r.rep, type: r.type, date: r.date }, old = next.get(r.external_id);
    if (!old) receipt.created++;
    else if (JSON.stringify(old) === JSON.stringify(clean)) return receipt.unchanged++;
    else receipt.updated++;
    next.set(r.external_id, clean);
  });
  return { store: next, receipt };
}

/** Every received row must be accounted for, and the store must have grown by exactly the created count. */
export function reconcile(before, after, r) {
  return r.created + r.updated + r.unchanged + r.rejected.length === r.received && after.size - before.size === r.created;
}

/** Rank reps by weighted points between two ISO dates, inclusive. */
export function scorecard(store, { from = '0000-01-01', to = '9999-12-31', target = 60 } = {}) {
  const reps = new Map();
  for (const a of store.values()) {
    if (a.date < from || a.date > to) continue;
    if (!reps.has(a.rep)) reps.set(a.rep, { rep: a.rep, points: 0, counts: Object.fromEntries(Object.keys(WEIGHTS).map(k => [k, 0])) });
    const r = reps.get(a.rep);
    r.counts[a.type]++; r.points += WEIGHTS[a.type];
  }
  return [...reps.values()].map(r => ({ ...r, attainment: r.points / target })).sort((a, b) => b.points - a.points || a.rep.localeCompare(b.rep));
}
