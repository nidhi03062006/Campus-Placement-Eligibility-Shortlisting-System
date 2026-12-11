'use strict';
const KEY = 'placementSystemV1';
const SAMPLE = [
  [101, 'Rahul', 'CSE', 8.5, 80, 90, 75], [102, 'Priya', 'ECE', 7.2, 70, 65, 80],
  [103, 'Arjun', 'CSM', 6.8, 85, 90, 85], [104, 'Sneha', 'CSE', 9.1, 90, 95, 90],
  [105, 'Kiran', 'IT', 7.5, 55, 80, 70], [106, 'Meena', 'ECE', 7.8, 75, 60, 65]
].map(([id, name, dept, cgpa, apt, cod, com]) => ({ id: String(id), name, dept, cgpa, apt, cod, com }));

// ---------- State (LocalStorage) ----------
let S = { students: [], c: { cgpa: 7, apt: 60, cod: 50, com: 50 }, limit: 0, sl: [] };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* ignore */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { msg('Could not save data.', 'warning'); } };
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function msg(text, type = 'success') {
  $('msg').innerHTML = `<div class="alert alert-${type} py-2">${esc(text)}</div>`;
  clearTimeout(msg.t); msg.t = setTimeout(() => { $('msg').innerHTML = ''; }, 3500);
}

// ---------- Business logic ----------
// A student must pass all four conditions first; only then is the score calculated.
function evaluate(s) {
  const c = S.c, reasons = [];
  if (s.cgpa < c.cgpa) reasons.push(`CGPA below ${c.cgpa.toFixed(1)}`);
  if (s.apt < c.apt) reasons.push(`Aptitude below ${c.apt}`);
  if (s.cod < c.cod) reasons.push(`Coding below ${c.cod}`);
  if (s.com < c.com) reasons.push(`Communication below ${c.com}`);
  const eligible = reasons.length === 0;
  const score = eligible ? s.apt * 0.30 + s.cod * 0.40 + s.com * 0.30 : null;
  return { ...s, eligible, reasons, score };
}

function analyse() {
  const all = S.students.map(evaluate);
  const eligible = all.filter(s => s.eligible)
    .sort((a, b) => b.score - a.score || b.cgpa - a.cgpa)
    .map((s, i) => ({ ...s, rank: i + 1 }));
  const notEligible = all.filter(s => !s.eligible);
  return { all, eligible, notEligible };
}

// Surprise change: keep only the best-ranked students when a limit applies.
function enforceLimit() {
  const { eligible } = analyse();
  const eligibleIds = eligible.map(s => s.id);
  S.sl = S.sl.filter(id => eligibleIds.includes(id));        // drop anyone no longer eligible
  if (S.limit > 0 && S.sl.length > S.limit) {
    S.sl = eligibleIds.filter(id => S.sl.includes(id)).slice(0, S.limit); // top-ranked survive
  }
}

function toggleShortlist(id) {
  const s = analyse().eligible.find(x => x.id === id);
  if (!s) return msg('Ineligible students cannot be shortlisted.', 'danger');
  if (S.sl.includes(id)) { S.sl = S.sl.filter(x => x !== id); msg(`${s.name} removed from shortlist.`, 'info'); }
  else {
    if (S.limit > 0 && S.sl.length >= S.limit) return msg(`Shortlist limit of ${S.limit} reached.`, 'danger');
    S.sl.push(id); msg(`${s.name} shortlisted.`);
  }
  save(); render();
}

// ---------- Rendering ----------
function render() {
  const { all, eligible, notEligible } = analyse();
  const q = $('search').value.trim().toLowerCase(), dept = $('deptFilter').value;
  const match = s => (!dept || s.dept === dept) && (!q || s.id.toLowerCase().includes(q) || s.name.toLowerCase().includes(q));

  $('sTotal').textContent = all.length; $('sElig').textContent = eligible.length;
  $('sNot').textContent = notEligible.length; $('sShort').textContent = S.sl.length + (S.limit ? ` / ${S.limit}` : '');

  // department dropdown (keeps selection)
  const depts = [...new Set(all.map(s => s.dept))].sort();
  $('deptFilter').innerHTML = '<option value="">All departments</option>' +
    depts.map(d => `<option ${d === dept ? 'selected' : ''}>${esc(d)}</option>`).join('');

  const e = eligible.filter(match);
  $('eligBody').innerHTML = e.length ? e.map(s => {
    const on = S.sl.includes(s.id);
    return `<tr class="${on ? 'is-short' : ''}"><td class="rank">${s.rank}</td><td>${esc(s.id)}</td><td>${esc(s.name)}</td><td>${esc(s.dept)}</td>
      <td>${s.score.toFixed(2)}</td><td>${on ? '<span class="badge badge-short">Shortlisted</span>' : 'Eligible'}</td>
      <td><button class="btn btn-sm ${on ? 'btn-outline-secondary' : 'btn-outline-success'}" data-sl="${esc(s.id)}">${on ? 'Remove' : 'Shortlist'}</button></td></tr>`;
  }).join('') : '<tr><td colspan="7" class="text-muted">No eligible students to show.</td></tr>';

  const n = notEligible.filter(match);
  $('notBody').innerHTML = n.length ? n.map(s =>
    `<tr><td>${esc(s.id)}</td><td>${esc(s.name)}</td><td>${esc(s.dept)}</td><td class="text-danger">${esc(s.reasons.join('; '))}</td>
     <td><button class="btn btn-sm btn-outline-danger" data-del="${esc(s.id)}">Delete</button></td></tr>`).join('')
    : '<tr><td colspan="5" class="text-muted">No ineligible students to show.</td></tr>';

  // department statistics (reduce)
  const stats = all.reduce((acc, s) => {
    acc[s.dept] = acc[s.dept] || { e: 0, n: 0 };
    s.eligible ? acc[s.dept].e++ : acc[s.dept].n++;
    return acc;
  }, {});
  $('deptBody').innerHTML = Object.entries(stats).map(([d, v]) =>
    `<tr><td>${esc(d)}</td><td>${v.e}</td><td>${v.n}</td></tr>`).join('') || '<tr><td colspan="3" class="text-muted">No data yet.</td></tr>';

  // keep criteria inputs in sync
  $('cCgpa').value = S.c.cgpa; $('cApt').value = S.c.apt; $('cCod').value = S.c.cod;
  $('cCom').value = S.c.com; $('cLimit').value = S.limit;
}

// ---------- Events ----------
const inRange = (v, lo, hi) => v !== '' && !isNaN(v) && +v >= lo && +v <= hi;

$('studentForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const v = { id: $('fId').value.trim(), name: $('fName').value.trim(), dept: $('fDept').value,
    cgpa: $('fCgpa').value, apt: $('fApt').value, cod: $('fCod').value, com: $('fCom').value };
  if (!v.id || !v.name || !v.dept) return msg('ID, name and department are required.', 'danger');
  if (!/^[A-Za-z ]+$/.test(v.name)) return msg('Name must contain letters only.', 'danger');
  if (S.students.some(s => s.id.toLowerCase() === v.id.toLowerCase())) return msg(`Student ID ${v.id} already exists.`, 'danger');
  if (!inRange(v.cgpa, 0, 10)) return msg('CGPA must be between 0 and 10.', 'danger');
  if (![v.apt, v.cod, v.com].every(x => inRange(x, 0, 100))) return msg('Aptitude, coding and communication must be 0-100.', 'danger');
  S.students.push({ id: v.id, name: v.name, dept: v.dept, cgpa: +v.cgpa, apt: +v.apt, cod: +v.cod, com: +v.com });
  save(); ev.target.reset(); render(); msg(`${v.name} added.`);
});

$('criteriaForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const c = { cgpa: $('cCgpa').value, apt: $('cApt').value, cod: $('cCod').value, com: $('cCom').value };
  if (!inRange(c.cgpa, 0, 10) || ![c.apt, c.cod, c.com].every(x => inRange(x, 0, 100)))
    return msg('Enter valid criteria: CGPA 0-10, scores 0-100.', 'danger');
  const lim = $('cLimit').value;
  if (lim === '' || isNaN(lim) || +lim < 0 || !Number.isInteger(+lim)) return msg('Shortlist limit must be 0 or a positive whole number.', 'danger');
  S.c = { cgpa: +c.cgpa, apt: +c.apt, cod: +c.cod, com: +c.com }; S.limit = +lim;
  enforceLimit(); save(); render(); msg('Criteria applied. Students re-ranked.');
});

$('btnAuto').addEventListener('click', () => {
  if (!S.limit) return msg('Set a maximum shortlist limit first.', 'danger');
  S.sl = analyse().eligible.slice(0, S.limit).map(s => s.id);
  save(); render(); msg(`Top ${S.sl.length} eligible students shortlisted.`);
});

$('btnSample').addEventListener('click', () => {
  S.students = SAMPLE.map(s => ({ ...s })); S.sl = []; save(); render(); msg('Sample data loaded.');
});

$('btnClear').addEventListener('click', () => {
  if (!confirm('Delete all students and the shortlist?')) return;
  S.students = []; S.sl = []; save(); render(); msg('All data cleared.', 'info');
});

document.addEventListener('click', ev => {
  const sl = ev.target.closest('[data-sl]'), del = ev.target.closest('[data-del]');
  if (sl) toggleShortlist(sl.dataset.sl);
  if (del) { S.students = S.students.filter(s => s.id !== del.dataset.del); enforceLimit(); save(); render(); msg('Student deleted.', 'info'); }
});

$('search').addEventListener('input', render);
$('deptFilter').addEventListener('change', render);

enforceLimit(); render();
