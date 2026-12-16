// Invented people and activity. No real CRM data.
const plan = { 'Asha Rao': [22, 18, 5, 2, 1], 'Ben Ortiz': [30, 24, 2, 1, 0], 'Chloe Martin': [12, 15, 6, 3, 1], 'Dev Nair': [9, 10, 1, 0, 0] };
const types = ['call', 'email', 'meeting', 'proposal', 'won'];
let id = 1000;
const rows = Object.entries(plan).flatMap(([rep, counts]) => counts.flatMap((n, t) => Array.from({ length: n }, (_, i) => `A${++id},${rep},${types[t]},2026-03-${String(2 + (i * 3 + t) % 26).padStart(2, '0')}`)));
const header = 'external_id,rep,type,date\n';
export const FIRST_IMPORT = header + rows.join('\n');
// Overlaps the first file, changes one row, adds two, and includes two bad rows.
export const SECOND_IMPORT = header + [...rows.slice(0, 20), rows[20].replace(',call,', ',meeting,'), 'B1,Dev Nair,won,2026-03-28', 'B2,Dev Nair,proposal,2026-03-27', 'B3,Dev Nair,lunch,2026-03-27', 'B4,Ben Ortiz,call,2026-02-31'].join('\n');
