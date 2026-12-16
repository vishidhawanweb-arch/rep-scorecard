import { WEIGHTS, parseCsv, importRows, reconcile, scorecard } from './engine.js';
import { FIRST_IMPORT, SECOND_IMPORT } from './samples.js';
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? '', className: cls ?? '' });
let store = new Map();
function load(text, name) {
  const { store: next, receipt: r } = importRows(store, parseCsv(text)), ok = reconcile(store, next, r);
  store = next;
  $('receipt').replaceChildren(el('p', `${name}: ${r.received} rows received, ${r.created} created, ${r.updated} updated, ${r.unchanged} unchanged, ${r.rejected.length} rejected.`),
    el('p', ok ? 'Reconciled: every row is accounted for.' : 'Counts do not reconcile. Check this import.', ok ? 'ok' : 'bad'));
  if (r.rejected.length) { const ul = el('ul'); r.rejected.forEach(x => ul.append(el('li', `Row ${x.row}: ${x.reason}`))); $('receipt').append(ul); }
  render();
}
function render() {
  const rows = scorecard(store, { from: $('from').value || undefined, to: $('to').value || undefined, target: Number($('target').value) || 60 });
  $('body').replaceChildren(...rows.map((r, i) => {
    const tr = el('tr'); tr.append(el('td', i + 1), el('td', r.rep));
    Object.keys(WEIGHTS).forEach(k => tr.append(el('td', r.counts[k], 'n')));
    tr.append(el('td', r.points, 'n'), el('td', `${Math.round(r.attainment * 100)}%`, 'n ' + (r.attainment >= 1 ? 'ok' : r.attainment >= .7 ? 'warn' : 'bad'))); return tr; }));
  if (!rows.length) { const td = el('td', 'No activity in this date range.'); td.colSpan = 9; const tr = el('tr'); tr.append(td); $('body').append(tr); }
}
['from', 'to', 'target'].forEach(id => $(id).oninput = render);
$('first').onclick = () => load(FIRST_IMPORT, 'First file');
$('second').onclick = () => load(SECOND_IMPORT, 'Overlapping file');
$('reset').onclick = () => { store = new Map(); $('receipt').replaceChildren(el('p', 'Nothing imported yet.')); render(); };
$('file').onchange = async e => { const f = e.target.files[0]; if (f) load(await f.text(), f.name); e.target.value = ''; };
load(FIRST_IMPORT, 'First file');
