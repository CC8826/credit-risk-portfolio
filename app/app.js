{
const $ = i => document.getElementById(i), main = $('main'), dlg = $('dlg'), body = $('dbody');
const h = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const nf = (x, d) => (d = typeof d == 'number' ? d : 0, isFinite(x)) ? Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : 'n/a';
const rm = (x, d) => 'RM' + nf(x, d), pc = (x, d = 1) => isFinite(x) ? (x * 100).toFixed(d) + '%' : 'n/a';
const dt = s => s ? new Date(s + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const clone = x => JSON.parse(JSON.stringify(x)), EDU = ['Graduate school', 'University', 'High school', 'Other / unknown'];
const kp = a => '<dl class="k">' + a.map(([t, v, c]) => `<div><dt>${h(t)}</dt><dd${c ? ' class="hot"' : ''}>${h(v)}</dd></div>`).join('') + '</dl>';
const bars = (rows, max, f = pc) => rows.map(([l, sub, v]) => `<div class="b"><span>${h(l)}<small>${h(sub)}</small></span><span><i style="width:${max ? Math.min(100, (v || 0) / max * 100) : 0}%"></i></span><b>${h(f(v))}</b></div>`).join('');
const stacks = (rows, max) => rows.map(([l, a, b]) => `<div class="b"><span>${h(l)}</span><span class="st"><i style="width:${a / max * 100 || 0}%"></i><i style="width:${b / max * 100 || 0}%"></i></span><b>${pc(a + b)}</b></div>`).join('');

const HUE = ['#cdbcff', '#e6dbff', '#b79aff'];
const av = n => { const w = String(n || '?').replace(/[^\p{L}\p{N} ]/gu, '').trim().split(/\s+/), t = (w[0]?.[0] || '?') + (w[1]?.[0] || ''); return `<span class="av" aria-hidden="true" style="background:${HUE[[...String(n)].reduce((s, c) => s + c.charCodeAt(0), 0) % HUE.length]}">${h(t.toUpperCase())}</span>`; };
const donut = (parts, mid, sub) => { const T = parts.reduce((s, p) => s + p[1], 0) || 1, R = 64, C = 2 * Math.PI * R; let at = 0; return `<svg viewBox="0 0 168 168" role="img" aria-label="${h(parts.map(p => p[0] + ' ' + pc(p[1] / T)).join(', '))}"><circle cx="84" cy="84" r="${R}" fill="none" stroke="#ffffff26" stroke-width="22"/>${parts.filter(p => p[1] > 0).map(p => { const l = p[1] / T * C, g = l > 6 && l < C - 6 ? 3 : 0, o = `<circle cx="84" cy="84" r="${R}" fill="none" stroke="${p[2]}" stroke-width="22" stroke-dasharray="${l - g} ${C - l + g}" stroke-dashoffset="${-at}" transform="rotate(-90 84 84)"><title>${h(p[0])}: ${h(rm(p[1]))}</title></circle>`; at += l; return o; }).join('')}<text x="84" y="86" text-anchor="middle" font-size="32" font-weight="800" fill="#fff">${h(mid)}</text><text x="84" y="106" text-anchor="middle" font-size="13" fill="#dfe3ff">${h(sub)}</text></svg>`; };
const cols = rows => { const m = Math.max(.01, ...rows.map(r => r[1] + r[2])); return `<div class="cols">${rows.map(([l, x, y]) => `<div title="${h(l)}: ${pc(x)} up to 30 days, ${pc(y)} over 30 days"><b>${pc(x + y, 0)}</b><i style="height:${y / m * 118}px"></i><i class="a" style="height:${x / m * 118}px"></i><span>${h(l)}</span></div>`).join('')}</div>`; };
const dial = (score, P) => { const lo = 460, hi = 690, pt = (s, R) => { const t = Math.PI * (1 - (Math.max(lo, Math.min(hi, s)) - lo) / (hi - lo)); return (110 + R * Math.cos(t)).toFixed(1) + ' ' + (108 - R * Math.sin(t)).toFixed(1); }, e = [lo, P.gD, P.gC, P.gB, P.gA, hi], c = ['#ff5b45', '#ffb3a7', '#d9c8ff', '#a67fff', '#6b2bff'];
  return `<svg viewBox="0 0 220 124" role="img" aria-label="Credit score ${score}">${c.map((k, i) => `<path d="M${pt(e[i] + (i ? 1.5 : 0), 88)}A88 88 0 0 1 ${pt(e[i + 1] - (i < 4 ? 1.5 : 0), 88)}" fill="none" stroke="${k}" stroke-width="20"/>`).join('')}<path d="M${pt(score, 74)}L${pt(score, 102)}" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><text x="110" y="98" text-anchor="middle" font-size="42" font-weight="800" fill="var(--ink)">${score}</text><text x="110" y="118" text-anchor="middle" font-size="13" fill="var(--ink)">Credit score</text></svg>`; };

/* Records. Samples ship with the app; everything you change is stored on top of them, so samples can always be brought back. */
const TODAY = Core.today(), NAMES = ['Aiman Rosli', 'Tan Mei Ling', 'Priya Nair', 'Hafiz Ismail', 'Siti Aminah', 'Jason Lim', 'Kavitha Raj', 'Farah Zulkifli', 'Daniel Wong', 'Nurul Izzah', 'Ganesh Kumar', 'Chong Wei Jie', 'Amirah Hassan', 'Bryan Lee'];
const SAMPLES = (() => {
  const q = [[12000, 4500, 650, 700, 3200, 10000, 7, 0, 12, 2, 2, 2, 0], [8000, 6200, 400, 900, 900, 15000, 12, 0, 10, 2, 0, 0, 0], [30000, 3800, 900, 800, 7600, 8000, 4, 1, 16, 2, 2, 2, 1], [5000, 3200, 200, 500, 500, 5000, 5, 0, 11, 2, 2, 3, 0], [20000, 7500, 1100, 1500, 6000, 20000, 15, 0, 11, 2, 0, 2, 0], [45000, 5200, 1500, 1200, 11000, 12000, 6, 3, 18, 1, 2, 5, 1], [10000, 5000, 700, 600, 2500, 9000, 9, 0, 12, 2, 1, 1, 0], [15000, 4100, 800, 700, 5100, 7000, 8, 0, 14, 2, 2, 2, 0], [6000, 2800, 150, 450, 300, 4000, 3, 0, 13, 1, 2, 4, 0], [25000, 9000, 1200, 2000, 4000, 30000, 18, 0, 9, 2, 0, 3, 0], [18000, 4800, 950, 800, 6800, 9000, 10, 1, 15, 2, 2, 2, 1], [7000, 1400, 100, 300, 0, 0, 1, 0, 14, 0, 2, 4, 0], [22000, 6800, 1300, 1000, 9000, 16000, 11, 0, 13, 2, 0, 1, 0], [9000, 3900, 350, 650, 1800, 6000, 6, 0, 12, 2, 2, 0, 0]];
  const K = ['amt', 'inc', 'debt', 'hou', 'bal', 'lim', 'his', 'lat', 'rate', 'emp', 'home_g', 'purpose_g', 'term_g'];
  const ago = [11, 10, 9, 9, 8, 7, 7, 6, 5, 4, 3, 1, 0, 0];
  const apps = q.map((r, i) => ({ id: 'A-' + (1001 + i), name: NAMES[i], date: Core.addMonths(TODAY, -ago[i]), ...Object.fromEntries(K.map((k, j) => [k, r[j]])), final: '', why: '', note: '' }));
  for (const i of [11, 12, 13]) apps[i].sent = 1;                  // three are waiting for the analyst
  Object.assign(apps[7], { final: 'Approve', why: 'Same employer for nine years, payslips checked' });
  const miss = { 0: 0, 1: 0, 3: 1, 4: 0, 6: 0, 7: 3, 8: 0, 9: 0, 10: 5 }, loans = [];
  for (const i in miss) {
    const a = apps[i]; if (i == 10) Object.assign(a, { final: 'Approve', why: 'Guarantor provided' });
    const s = Core.assess(a, V, CONF), l = { id: 'L-' + (2001 + loans.length), name: a.name, app: a.id, amt: a.amt, rate: a.rate, term: s.term, start: Core.addMonths(TODAY, -Math.max(1, ago[i] + (i == 10 ? 4 : 0))), pd: Math.round(s.pd * 1000) / 10, pays: [], off: '', note: '' };
    if (i == 10) a.date = l.start;
    const st = Core.loan(l), n = Math.max(0, st.due - miss[i]);
    for (let j = 1; j <= n; j++) l.pays.push({ id: 'p' + j, d: Core.addMonths(l.start, j), a: st.inst, n: '' });
    loans.push(l);
  }
  return { apps, loans, companies: COMPANIES };
})();
let CARDS = null;                                                  // the 30,000 real accounts, loaded when that section opens
const COLL = ['apps', 'loans', 'companies', 'cards', 'main'], ov = Object.fromEntries(COLL.map(c => [c, {}]));
const main_ = id => ov.main[id]?.v, conf = () => { const c = main_('conf') || {}; return { ...CONF, policy: { ...CONF.policy, ...c.policy }, pts: { ...CONF.pts, ...c.pts }, bench: { ...CONF.bench, ...c.bench } }; };
const flags = () => main_('flags') || {}, base = c => c == 'cards' ? CARDS || [] : c == 'main' || flags().noSamples ? [] : SAMPLES[c];
function rows(c) { const o = ov[c], seen = new Set(), out = []; for (const r of base(c)) { const x = o[r.id]; seen.add(String(r.id)); if (!x) out.push(r); else if (x.v) out.push(x.v); } for (const id in o) if (!seen.has(id) && o[id].v) out.push(o[id].v); return out; }
const find = (c, id) => rows(c).find(r => String(r.id) == String(id)), isBase = (c, id) => base(c).some(r => String(r.id) == String(id));
const nextId = (c, p) => p + (Math.max(p == 'A-' ? 1000 : p == 'L-' ? 2000 : 0, ...rows(c).map(r => +String(r.id).replace(/\D/g, '') || 0), ...Object.keys(ov[c]).map(i => +i.replace(/\D/g, '') || 0)) + 1);

/* Saving: everything stays in this browser (localStorage). */
let ready = false, undoStack = [], q = Promise.resolve(), waiting = 0, LS = 'credit-workspace-1';
const say = t => $('saved').textContent = t;
const place = () => 'Saved in this browser only';
const lsSave = () => { try { localStorage.setItem(LS, JSON.stringify(ov)); return true; } catch { return false; } };
async function send() { if (!lsSave()) throw { code: 'local' }; }
const setOv = (c, id, e) => { if (e) ov[c][id] = e; else delete ov[c][id]; };
function commit(label, changes, isUndo) {
  if (!ready) { toast('Still loading your saved records. Try again in a moment.'); return false; }
  const log = [{ t: new Date().toISOString(), m: label, by: role }, ...(main_('log')?.items || [])].slice(0, 200);
  const all = [...changes, ['main', 'log', { v: { items: log } }]], before = all.map(([c, id]) => [c, id, ov[c][id]]);
  all.forEach(x => setOv(...x)); if (!isUndo) { undoStack.push({ label, prev: before.slice(0, -1) }); if (undoStack.length > 50) undoStack.shift(); }
  const entry = undoStack[undoStack.length - 1]; $('undo').disabled = !undoStack.length; render(); toast(label, !isUndo);
  waiting++; say('Saving');
  q = q.then(send).catch(() => {
    before.forEach(b => setOv(...b)); if (!isUndo) undoStack = undoStack.filter(e => e != entry); $('undo').disabled = !undoStack.length;
    render(); toast('Not saved. Storage is full. Delete some records first.');
  }).finally(() => { if (!--waiting) say(place()); });
  return true;
}
function undo() { const u = undoStack.pop(); if (!u) return; dlg.close(); commit('Undid: ' + u.label, u.prev.map(([c, id, e]) => [c, id, e]), true); }
const put = (c, r, label) => commit(label, [[c, String(r.id), { v: clone(r) }]]), gone = (c, id) => [c, String(id), isBase(c, id) ? { gone: true } : undefined];
let tt; function toast(m, u) { const t = $('toast'); t.firstChild.textContent = m; t.lastChild.hidden = !u; t.hidden = false; (dlg.open ? dlg : document.body).append(t); clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 7000); }
$('toast').lastChild.onclick = $('undo').onclick = undo;
function boot() {
  try { Object.assign(ov, JSON.parse(localStorage.getItem(LS) || '{}')); } catch { }
  ready = true; say(place()); render();
}

/* Forms */
const num = (k, l, o = {}) => ({ k, l, t: 'number', min: 0, ...o }), F = {
  apps: { one: 'application', pre: 'A-', name: r => r.name, f: [{ k: 'name', l: 'Applicant name', req: 1 }, { k: 'date', l: 'Application date', t: 'date', req: 1 }, num('amt', 'Loan amount (RM)', { req: 1, min: 1 }), { k: 'term_g', l: 'Loan term', opt: V[7].labels }, num('rate', 'Interest rate per year (%)', { max: 100 }), { k: 'purpose_g', l: 'Loan purpose', opt: V[5].labels },
    num('inc', 'Monthly gross income (RM)', { req: 1, min: 1 }), num('debt', 'Monthly debt payments, no housing (RM)'), num('hou', 'Monthly rent or mortgage (RM)'), num('bal', 'Card balance owed (RM)'), num('lim', 'Total card limit (RM)'), num('his', 'Years since first credit account', { max: 80 }), num('lat', 'Late payments, past 2 years', { int: 1 }), { k: 'emp', l: 'Employment length', opt: V[4].labels }, { k: 'home_g', l: 'Home status', opt: V[6].labels },
    { k: 'final', l: 'Your decision', opt: { '': 'Follow the system', Approve: 'Approve', Decline: 'Decline' } }, { k: 'why', l: 'Reason, needed if you overrule the system (10 characters or more)', w: 1 }, { k: 'note', l: 'Notes', t: 'textarea', w: 1 }],
    def: () => ({ date: Core.today(), rate: 12, debt: 0, hou: 0, bal: 0, lim: 0, his: 5, lat: 0, emp: 2, home_g: 2, purpose_g: 2, term_g: 0, final: '', why: '', note: '' }),
    check: r => { const a = Core.assess({ ...r, final: '' }, V, conf()); return r.final && r.final != a.system && !goodReason(r.why) ? { why: askWhy(a.system) } : {}; },
    live: r => { if (!(r.amt > 0 && r.inc > 0)) return 'Enter a loan amount and income to see the score.'; const a = Core.assess(r, V, conf()); return `<b>${h(word(a.decision))}</b> Score ${a.score}, grade ${a.grade}. Chance of going bad ${pc(a.pd)}. Instalment ${rm(a.pay)}. ${a.failed ? a.failed + ' policy check' + (a.failed > 1 ? 's' : '') + ' failed.' : 'All policy checks passed.'}`; } },
  loans: { one: 'loan', pre: 'L-', name: r => r.name, f: [{ k: 'name', l: 'Borrower name', req: 1 }, { k: 'app', l: 'Application number' }, num('amt', 'Loan amount (RM)', { req: 1, min: 1 }), num('rate', 'Interest rate per year (%)', { max: 100 }), num('term', 'Term (months)', { req: 1, min: 1, max: 480, int: 1 }), { k: 'start', l: 'Date paid out', t: 'date', req: 1 }, num('pd', 'Chance of going bad (%)', { max: 100 }), { k: 'off', l: 'Written off on (leave blank if active)', t: 'date' }, { k: 'note', l: 'Notes', t: 'textarea', w: 1 }],
    def: () => ({ app: '', rate: 12, term: 36, start: Core.today(), pd: 15, off: '', note: '', pays: [] }), check: r => r.off && r.off < r.start ? { off: 'This is before the loan was paid out.' } : {},
    live: r => r.amt > 0 && r.term > 0 ? `Instalment <b>${rm(Core.pmt(r.amt, r.rate, r.term), 2)}</b> a month for ${h(r.term)} months.` : 'Enter an amount and term to see the instalment.' },
  cards: { one: 'card account', pre: '', name: r => 'account ' + r.id, f: [num('lim', 'Credit limit (NT$)', { req: 1, min: 1 }), num('bal', 'September balance (NT$)', { min: -1e9, none: 1 }), { k: 'edu', l: 'Education', opt: EDU }, num('age', 'Age', { req: 1, min: 18, max: 120, int: 1 }), ...['April', 'May', 'June', 'July', 'August', 'September'].map((m, i) => num('s' + (i + 1), m + ' status', { min: -2, max: 9, int: 1 })), { k: 'y', l: 'Defaulted in October', opt: ['No', 'Yes'] }],
    def: () => ({ lim: 50000, bal: 0, edu: 1, age: 30, s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, y: 0 }), live: () => 'Status is the number of months late. 0 or below means up to date.' },
  companies: { one: 'company', pre: 'C-', name: r => r.name, f: [{ k: 'name', l: 'Company name', req: 1, w: 1 }, ...['a', 'b'].flatMap(p => [{ h: p == 'a' ? 'Latest year' : 'Year before' }, { k: 'y' + p, l: 'Year', req: p == 'a' }, ...[['rev', 'Revenue'], ['cos', 'Cost of sales'], ['ebit', 'Operating profit', 1], ['da', 'Depreciation and amortisation'], ['int', 'Interest expense'], ['lease', 'Lease principal paid'], ['fcf', 'Free cash after leases and interest', 1], ['div', 'Dividends paid'], ['cash', 'Cash'], ['inv', 'Stock'], ['rec', 'Other current assets'], ['cl', 'Current liabilities'], ['debt', 'Bank borrowings'], ['ll', 'Lease liabilities'], ['eq', 'Total equity', 1]].map(([k, l, neg]) => num(p + '_' + k, l, neg ? { min: -1e12 } : k == 'rev' && p == 'a' ? { req: 1, min: 1 } : {}))]),
    { h: 'Stress test' }, num('s_loan', 'New loan amount'), num('s_rate', 'Loan rate (%)', { max: 100 }), num('s_yrs', 'Loan term (years)', { min: 1, max: 50, req: 1 }), num('s_rev', 'Revenue change (%)', { min: -100, max: 500 }), num('s_mar', 'Gross margin change (points)', { min: -100, max: 100 }), num('s_flex', 'Costs that fall with sales (%)', { max: 100 }), { k: 'note', l: 'Notes and source', t: 'textarea', w: 1 }],
    def: () => ({ ya: String(+TODAY.slice(0, 4) - 1), yb: String(+TODAY.slice(0, 4) - 2), s_loan: 0, s_rate: 6, s_yrs: 5, s_rev: -20, s_mar: -5, s_flex: 30, note: '' }), live: () => 'Use the same unit for every amount, for example RM thousand. Enter costs and payments as positive numbers.' }
};
// Deciding against the system, or on a case it refers to a person, needs a real reason
function goodReason(t) { return String(t || '').trim().length >= 10; }
function askWhy(sys) { return (sys == 'Refer' ? 'This one needs a person’s judgement.' : 'The system says ' + sys.toLowerCase() + '.') + ' Give a reason of at least 10 characters.'; }
const word = d => ({ Approve: 'Approve.', Decline: 'Decline.', Refer: 'Refer to an analyst.' })[d];
const field = (f, v) => f.h ? `<h3>${h(f.h)}</h3>` : `<label class="${f.w ? 'w' : ''}" for="f_${f.k}">${h(f.l)}${f.opt ? `<select id="f_${f.k}">${Object.entries(f.opt).map(([a, b]) => `<option value="${h(a)}"${String(v ?? '') === a ? ' selected' : ''}>${h(b)}</option>`).join('')}</select>` : f.t == 'textarea' ? `<textarea id="f_${f.k}" rows="3">${h(v)}</textarea>` : `<input id="f_${f.k}" type="${f.t || 'text'}" value="${h(v)}"${f.t == 'number' ? ` step="any" inputmode="${f.min < 0 ? 'text' : 'decimal'}"` : ''}>`}<span class="err" id="e_${f.k}"></span></label>`;
function read(fs) { const o = {}; for (const f of fs) if (f.k) { const v = $('f_' + f.k).value.trim(); o[f.k] = f.t == 'number' ? v === '' ? (f.none ? '' : 0) : +v : f.opt && Array.isArray(f.opt) ? +v : v; } return o; }
function faults(fs, r, blank = () => false) {
  const e = {}; for (const f of fs) if (f.k) {
    const v = r[f.k];
    if (f.req && (v === '' || v == null || f.t == 'number' && blank(f.k))) e[f.k] = 'Fill this in.';
    else if (f.t == 'number') { if (!isFinite(v)) e[f.k] = 'Enter a number.'; else if (v < f.min) e[f.k] = f.min <= -1e9 ? 'Too small.' : 'Must be ' + f.min + ' or more.'; else if (f.max != null && v > f.max) e[f.k] = 'Must be ' + f.max + ' or less.'; else if (f.int && v % 1) e[f.k] = 'Use a whole number.'; }
    else if (f.t == 'date' && v && !/^\d{4}-\d\d-\d\d$/.test(v)) e[f.k] = 'Enter a date.';
    else if (f.opt && !(String(v) in f.opt)) e[f.k] = 'Pick one from the list.';
  } return e;
}
let open_ = null;                                                  // what the dialog shows, so an update to the page can bring it back
function show(title, html, state) { $('dt').textContent = title; body.innerHTML = html; open_ = state || null; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
dlg.addEventListener('close', () => { open_ = null; document.body.append($('toast')); }); $('dx').onclick = () => dlg.close();
function form(title, fs, v, save, live, extra, state) {
  show(title, `<form novalidate><div class="ff">${fs.map(f => field(f, v[f.k])).join('')}</div><div class="sum" id="live" aria-live="polite"></div><div class="row"><button class="pri" type="submit">Save</button><button type="button" id="fc">Cancel</button></div></form>`, state);
  const fm = body.firstChild, upd = () => { const r = { ...v, ...read(fs) }; if (open_) open_.v = r; $('live').innerHTML = live ? live(r) : ''; $('live').hidden = !live; };
  upd(); fm.oninput = upd; $('fc').onclick = () => extra ? extra() : dlg.close();
  fm.onsubmit = ev => { ev.preventDefault(); const r = { ...v, ...read(fs) }, bad = [...fm.elements].filter(x => x.validity?.badInput).map(x => x.id.slice(2)); let e = faults(fs, r, k => $('f_' + k).value === ''); bad.forEach(k => e[k] = 'Enter a number.'); if (!Object.keys(e).length && save.check) e = save.check(r) || {};
    fs.forEach(f => f.k && ($('e_' + f.k).textContent = e[f.k] || '')); const first = fs.find(f => e[f.k]); if (first) return $('f_' + first.k).focus(); save.go(r); };
}
function edit(c, id, draftV) {
  const S = F[c], old = id != null && find(c, id), v = draftV || clone(old || S.def());
  form(old ? 'Edit ' + S.name(old) : 'New ' + S.one, S.f, v, { check: S.check, go: r => { if (!old) r.id = c == 'cards' ? +nextId(c, '') : nextId(c, S.pre); if (put(c, r, (old ? 'Edited ' : 'Added ') + S.name(r))) { S.view && c != 'cards' ? view(c, r.id) : dlg.close(); } } }, S.live, old && S.view ? () => view(c, id) : null, { c, id: old ? id : null, edit: 1 });
}
function del(c, ids) { const n = ids.length, one = n == 1 && find(c, ids[0]); if (commit('Deleted ' + (one ? F[c].name(one) : n + ' records'), ids.map(i => gone(c, i)))) { dlg.close(); ids.forEach(i => state(c).sel.delete(String(i))); render(); } }
function copy(c, id) { const r = clone(find(c, id)); r.id = c == 'cards' ? +nextId(c, '') : nextId(c, F[c].pre); if (r.name) r.name += ' (copy)'; if (c == 'loans') { r.pays = []; r.off = ''; } put(c, r, 'Copied ' + F[c].name(find(c, id))); }
const acts = (c, r) => `<div class="row gap"><button data-do="edit" data-c="${c}" data-id="${h(r.id)}">Edit</button><button data-do="copy" data-c="${c}" data-id="${h(r.id)}">Duplicate</button><button class="del" data-do="del" data-c="${c}" data-id="${h(r.id)}">Delete</button></div>`;

/* Record views */
const view = (c, id) => { const r = find(c, id); if (!r) return dlg.close(); F[c].view(r); };
F.apps.view = r => {
  const a = Core.assess(r, V, conf()), l = rows('loans').find(x => x.app == r.id), lost = a.items.map(i => [i.name, i.band, i.best - i.pts]).filter(i => i[2] > 0).sort((x, y) => y[2] - x[2]);
  show(r.name + ', ' + r.id, acts('apps', r) + `<div class="ver${a.decision == 'Approve' ? '' : a.decision == 'Refer' ? ' mid' : ' bad'}">${dial(a.score, conf().policy)}<div><h2>${waits(r) ? 'The system says ' + h(a.system == 'Refer' ? 'ask a person' : a.system.toLowerCase()) : h(word(a.decision).replace('.', ''))}</h2><p>${r.final ? `Your decision. The system says ${h(a.system.toLowerCase())}. ${h(r.why)}` : a.failed ? 'At least one policy check failed.' : `The score is ${a.system == 'Approve' ? 'at or above the pass mark' : a.system == 'Refer' ? 'between the two cut-offs, so a person should decide' : 'below the lower cut-off'}.`}</p></div></div>`
    + (waits(r) ? `<div class="decide"><h3>Your decision</h3><label for="dwhy">Reason<textarea id="dwhy" rows="2" placeholder="${a.system == 'Refer' ? 'Needed either way, at least 10 characters' : 'Needed if you go against the system, at least 10 characters'}"></textarea></label><span class="err" id="derr" role="alert"></span><div class="row" style="margin-top:12px"><button class="pri" data-do="decide" data-v="Approve" data-id="${h(r.id)}">Approve</button><button data-do="decide" data-v="Decline" data-id="${h(r.id)}">Decline</button></div></div>` : r.sent && !l ? `<div class="decide"><div class="row" style="justify-content:space-between"><b>${a.decision == 'Approve' ? 'Waiting for the borrower to accept.' : 'The borrower can see this decision now.'}</b><button class="pri" data-do="as" data-r="borrower">See it as the borrower</button></div></div>` : '')
    + kp([['Risk grade', a.grade], ['Chance of going bad', pc(a.pd)], ['Monthly instalment', rm(a.pay)], ['Expected loss', rm(a.el)]]) + `<div class="g" style="margin-top:22px"><div><h3>Policy checks</h3><table>${a.checks.map(c => `<tr><td>${h(c.name)}</td><td class="n">${h(c.val)}</td><td class="n"><span class="pill${c.ok ? '' : ' bad'}">${c.ok ? 'Pass' : 'Fail'}</span></td></tr>`).join('')}</table></div><div><h3>Points lost against the best answer</h3>${bars(lost, 62, x => nf(x)) || '<p>None.</p>'}</div></div>`
    + (r.note ? `<h3 style="margin-top:16px">Notes</h3><p>${h(r.note)}</p>` : '') + `<div class="row" style="margin-top:18px">${l ? `<button class="pri" data-do="view" data-c="loans" data-id="${h(l.id)}">Open loan ${h(l.id)}</button>` : a.decision == 'Approve' && !r.sent ? `<button class="pri" data-do="payout" data-id="${h(r.id)}">Create the loan</button>` : ''}</div>`, { c: 'apps', id: r.id });
};
F.loans.view = r => {
  const s = Core.loan(r), pays = [...(r.pays || [])].sort((a, b) => a.d < b.d ? 1 : -1);
  show(r.name + ', ' + r.id, acts('loans', r) + kp([['Status', s.status, s.dpd > 0 || s.off], ['Still owed', rm(s.bal)], ['Days late', s.dpd, s.dpd > 0], ['Amount overdue', rm(s.off ? 0 : s.arrears, 2)], ['Instalment', rm(s.inst, 2)], ['Paid so far', rm(s.paid)]])
    + `<div class="row" style="margin:20px 0"><button class="pri" data-do="pay" data-id="${h(r.id)}"${s.closed || s.off ? ' disabled' : ''}>Record a payment</button><button data-do="off" data-id="${h(r.id)}"${s.closed ? ' disabled' : ''}>${r.off ? 'Reverse the write-off' : 'Write off'}</button>${find('apps', r.app) ? `<button data-do="view" data-c="apps" data-id="${h(r.app)}">Open application</button>` : ''}</div>`
    + `<div class="g"><div><h3>Payments</h3>${pays.length ? `<table>${pays.map(p => `<tr><td>${dt(p.d)}${p.n ? `<br><span class="mut">${h(p.n)}</span>` : ''}</td><td class="n">${rm(p.a, 2)}</td><td><div class="row"><button data-do="pay" data-id="${h(r.id)}" data-p="${h(p.id)}">Edit</button><button class="del" data-do="unpay" data-id="${h(r.id)}" data-p="${h(p.id)}">Delete</button></div></td></tr>`).join('')}</table>` : '<p>No payments yet.</p>'}</div><div><h3>Schedule</h3><div style="max-height:420px;overflow:auto"><table><thead><tr><th>No.</th><th>Due</th><th class="n">Amount</th><th>State</th></tr></thead>${Core.schedule(r).map(x => `<tr><td>${x.n}</td><td>${dt(x.due)}</td><td class="n">${rm(x.amt, 2)}</td><td><span class="pill${/Late/.test(x.state) ? ' bad' : x.state == 'Paid' ? '' : ' mid'}">${x.state}</span></td></tr>`).join('')}</table></div></div></div>` + (r.note ? `<h3 style="margin-top:16px">Notes</h3><p>${h(r.note)}</p>` : ''), { c: 'loans', id: r.id });
};
function pay(id, pid) {
  const l = find('loans', id), p = (l.pays || []).find(x => x.id == pid), rest = Core.loan({ ...l, pays: (l.pays || []).filter(x => x.id != pid) }, '9999-12-31'), s = Core.loan(l);
  const fs = [{ k: 'd', l: 'Payment date', t: 'date', req: 1 }, num('a', 'Amount (RM)', { req: 1, min: .01 }), { k: 'n', l: 'Note', w: 1 }];
  form((p ? 'Edit payment, ' : 'Record payment, ') + l.name, fs, p || { d: Core.today(), a: Core.cents(Math.min(rest.left, s.arrears > 0 ? s.arrears : s.inst)), n: '' }, {
    check: r => r.d < l.start ? { d: 'This is before the loan was paid out.' } : r.d > Core.today() ? { d: 'This date is in the future.' } : r.a > rest.left + .005 ? { a: 'More than is left to pay (' + rm(rest.left, 2) + ').' } : {},
    go: r => { r.a = Core.cents(r.a); const n = clone(l); n.pays = n.pays || []; if (p) n.pays[n.pays.findIndex(x => x.id == pid)] = { ...r, id: pid }; else n.pays.push({ ...r, id: 'p' + Date.now().toString(36) }); if (put('loans', n, (p ? 'Edited payment for ' : 'Recorded payment for ') + l.name)) view('loans', id); }
  }, () => `Overdue ${rm(s.arrears, 2)}. Left to pay ${rm(rest.left, 2)}.`, () => view('loans', id));
}
const fx = (v, u) => v === Infinity ? 'No cost' : isNaN(v) ? 'n/a' : u == '%' ? nf(v, 1) + '%' : u == 'x' ? nf(v, 2) + 'x' : nf(v);
F.companies.view = r => {
  const R = Core.rate(r, conf().bench), eb = p => (r[p + '_ebit'] || 0) + (r[p + '_da'] || 0);
  show(r.name, acts('companies', r) + kp([['Internal rating', R.label, 1], ['Score out of 10', nf(R.score, 1)], ['Revenue', nf(r.a_rev)], ['Revenue growth', pc(r.b_rev ? r.a_rev / r.b_rev - 1 : NaN)], ['EBITDA', nf(eb('a'))]])
    + `<div class="g" style="margin-top:22px"><div><h3>Ratios</h3><table><thead><tr><th>Ratio</th><th class="n">${h(r.ya || 'Latest')}</th><th class="n">${h(r.yb || 'Before')}</th><th class="n">Score</th></tr></thead>${R.rows.map(x => `<tr><td>${h(x.name)}</td><td class="n">${fx(x.v, x.u)}</td><td class="n">${fx(x.prior, x.u)}</td><td class="n tag${x.sc < 4 ? ' bad' : ''}">${nf(x.sc, 1)}</td></tr>`).join('')}</table></div>
    <div><h3>Stress test</h3><label for="srev">Revenue change <b></b><input type="range" id="srev" min="-60" max="20" value="${h(r.s_rev)}"></label><label for="smar">Gross margin change <b></b><input type="range" id="smar" min="-20" max="10" step="0.5" value="${h(r.s_mar)}"></label><div id="sres" aria-live="polite" style="margin-top:12px"></div><p class="sm mut" style="margin-top:12px">New loan of ${nf(r.s_loan)} at ${h(r.s_rate)}% over ${h(r.s_yrs)} years.</p><button id="ssave">Save this stress case</button></div></div>${r.note ? `<h3 style="margin-top:16px">Notes and source</h3><p>${h(r.note)}</p>` : ''}`, { c: 'companies', id: r.id });
  const go = () => { const a = +$('srev').value, b = +$('smar').value, s = Core.stress(r, a, b); $('srev').previousElementSibling.textContent = a + '%'; $('smar').previousElementSibling.textContent = b + ' points'; $('sres').innerHTML = kp([['EBITDA', nf(s.ebitda)], ['Fixed charges', nf(s.fixed)], ['Cover', s.cover === Infinity ? 'No cost' : nf(s.cover, 2) + 'x', 1], ['Verdict', s.verdict]]); };
  $('srev').oninput = $('smar').oninput = go; go(); $('ssave').onclick = () => put('companies', { ...r, s_rev: +$('srev').value, s_mar: +$('smar').value }, 'Saved stress case for ' + r.name) && view('companies', r.id);
};

/* Lists: search, filter, sort, pages, tick boxes */
const LS_ = {}, state = c => LS_[c] ||= { q: '', f: '', s: 0, d: 1, p: 0, sel: new Set() };
const late6 = r => r.s6 > 0, L = {
  apps: { filters: { Approve: 'Approve', Refer: 'Refer', Decline: 'Decline', over: 'Overruled by you', noloan: 'Approved, no loan yet', wait: 'Waiting for you' }, map: rs => { const C = conf(), has = new Set(rows('loans').map(l => l.app)); return rs.map(r => { const a = Core.assess(r, V, C); return { r, a: waits(r) ? { ...a, decision: 'Refer' } : a, has: has.has(r.id) }; }); }, pass: (x, f) => f == 'wait' ? waits(x.r) : f == 'over' ? !!x.r.final && x.r.final != x.a.system : f == 'noloan' ? x.a.decision == 'Approve' && !x.has : x.a.decision == f,
    cols: [['Applicant', x => x.r.name], ['Number', x => x.r.id], ['Date', x => x.r.date, dt], ['Amount', x => x.r.amt, rm, 1], ['Score', x => x.a.score, nf, 1], ['Grade', x => x.a.grade], ['Decision', x => x.a.decision, (v, x) => waits(x.r) ? 'Waiting for you' : v + (x.r.final ? ' (yours)' : ''), 0, x => x.a.decision == 'Decline' || x.a.decision == 'Refer' && 'mid']] },
  loans: { filters: { late: 'Late', p30: 'More than 30 days late', ok: 'Up to date', done: 'Paid off', off: 'Written off' }, map: rs => rs.map(r => ({ r, a: Core.loan(r) })), pass: (x, f) => ({ late: x.a.dpd > 0, p30: x.a.dpd > 30, ok: x.a.status == 'Up to date', done: x.a.closed && !x.a.off, off: x.a.off })[f],
    cols: [['Borrower', x => x.r.name], ['Number', x => x.r.id], ['Loan', x => x.r.amt, rm, 1], ['Still owed', x => x.a.off ? 0 : x.a.bal, rm, 1], ['Overdue', x => x.a.off ? 0 : x.a.arrears, rm, 1], ['Next due', x => x.a.next, dt], ['Days late', x => x.a.dpd, nf, 1], ['Status', x => x.a.status, 0, 0, x => x.a.dpd > 30 || x.a.off || x.a.dpd > 0 && 'mid']] },
  cards: { filters: { late: 'Late in September', l3: '3 or more months late', y: 'Defaulted', hi: 'Over 90% of limit used', ed0: EDU[0], ed1: EDU[1], ed2: EDU[2], ed3: EDU[3], mine: 'Added or edited by you' }, map: rs => rs.map(r => ({ r })), pass: ({ r }, f) => f == 'late' ? r.s6 > 0 : f == 'l3' ? r.s6 > 2 : f == 'y' ? r.y == 1 : f == 'hi' ? r.bal / r.lim > .9 : f == 'mine' ? !!ov.cards[r.id] : r.edu == f[2],
    cols: [['Account', x => +x.r.id, v => v], ['Limit (NT$)', x => x.r.lim, nf, 1], ['Balance (NT$)', x => x.r.bal, v => v === '' ? 'None' : nf(v), 1], ['Limit used', x => x.r.bal / x.r.lim, v => pc(v, 0), 1], ['Education', x => EDU[x.r.edu]], ['Age', x => x.r.age, nf, 1], ['September', x => x.r.s6, v => v > 0 ? v + (v == 1 ? ' month late' : ' months late') : 'Up to date', 0, late6x => late6x.r.s6 > 0], ['October', x => x.r.y, v => v ? 'Defaulted' : 'Paid', 0, x => x.r.y == 1]] },
  companies: { filters: { Strong: 'Strong', Good: 'Good', Fair: 'Fair', Weak: 'Weak' }, map: rs => { const B = conf().bench; return rs.map(r => ({ r, a: Core.rate(r, B), s: Core.stress(r) })); }, pass: (x, f) => x.a.label == f,
    cols: [['Company', x => x.r.name], ['Year', x => x.r.ya], ['Revenue', x => x.r.a_rev, nf, 1], ['Score', x => x.a.score, v => nf(v, 1), 1], ['Rating', x => x.a.label, 0, 0, x => x.a.label == 'Weak' || x.a.label == 'Fair' && 'mid'], ['Stressed cover', x => x.s.cover, v => fx(v, 'x'), 1], ['Stress verdict', x => x.s.verdict, 0, 0, x => x.s.verdict == 'Not covered' || x.s.verdict == 'Tight' && 'mid']] }
};
function got(c) { const S = state(c), D = L[c]; let xs = D.map(rows(c)); const w = S.q.toLowerCase().trim(); if (w) xs = xs.filter(x => [x.r.id, x.r.name, x.r.app, x.r.note].some(v => v != null && String(v).toLowerCase().includes(w))); if (S.f) xs = xs.filter(x => D.pass(x, S.f)); const g = D.cols[S.s][1]; return xs.sort((a, b) => { const p = g(a), t = g(b); return (typeof p == 'string' && typeof t == 'string' ? p.localeCompare(t) : (p > t) - (p < t)) * S.d; }); }
function listHTML(c) { const S = state(c); return `<div class="pan" id="list_${c}"><div class="row gap"><button class="pri" data-do="edit" data-c="${c}">Add ${F[c].one}</button><button data-do="csv" data-c="${c}">Export CSV</button><button data-do="imp" data-c="${c}">Import CSV</button></div><div class="ff"><label for="q_${c}">Search<input id="q_${c}" type="search" value="${h(S.q)}" placeholder="${c == 'cards' ? 'Account number' : 'Name or number'}"></label><label for="v_${c}">Show<select id="v_${c}"><option value="">All</option>${Object.entries(L[c].filters).map(([a, b]) => `<option value="${a}"${S.f == a ? ' selected' : ''}>${h(b)}</option>`).join('')}</select></label><label for="s_${c}">Sort by<select id="s_${c}">${L[c].cols.map((x, i) => [1, -1].map(d => `<option value="${i},${d}"${S.s == i && S.d == d ? ' selected' : ''}>${h(x[0])}, ${d > 0 ? 'low to high' : 'high to low'}</option>`).join('')).join('')}</select></label></div><div data-tb="${c}"></div></div>`; }
function table(c) {
  const box = main.querySelector(`[data-tb="${c}"]`); if (!box) return; const S = state(c), D = L[c], xs = got(c), N = 25, pages = Math.max(1, Math.ceil(xs.length / N)); S.p = Math.min(S.p, pages - 1); const pg = xs.slice(S.p * N, S.p * N + N), n = S.sel.size;
  box.innerHTML = `<div class="row" style="justify-content:space-between"><span>${nf(xs.length)} ${xs.length == 1 ? 'record' : 'records'}</span>${n ? `<span class="row"><span>${n} ticked</span><button class="del" data-do="bulk" data-c="${c}">Delete ticked</button><button data-do="untick" data-c="${c}">Clear</button></span>` : ''}</div>` + (pg.length ? `<div class="scroll"><table class="stack"><thead><tr><th><input type="checkbox" data-all="${c}" aria-label="Tick everything on this page"${pg.every(x => S.sel.has(String(x.r.id))) ? ' checked' : ''}></th>${D.cols.map((k, i) => `<th class="${k[3] ? 'n' : ''}"${S.s == i ? ` aria-sort="${S.d > 0 ? 'ascending' : 'descending'}"` : ''}><button data-do="sort" data-c="${c}" data-i="${i}">${h(k[0])}${S.s == i ? S.d > 0 ? ' ↑' : ' ↓' : ''}</button></th>`).join('')}<th></th></tr></thead><tbody>${pg.map(x => `<tr><td data-l="Tick"><input type="checkbox" data-tick="${c}" value="${h(x.r.id)}" aria-label="Tick ${h(F[c].name(x.r))}"${S.sel.has(String(x.r.id)) ? ' checked' : ''}></td>${D.cols.map((k, i) => { const v = k[1](x), t = h(k[2] ? k[2](v, x) : v); return `<td data-l="${h(k[0])}" class="${k[3] ? 'n' : ''}${k[4] ? ' tag' + (t4 => t4 === true ? ' bad' : t4 ? ' ' + t4 : '')(k[4](x)) : ''}">${i == 0 && F[c].view ? `<button class="lnk" data-do="view" data-c="${c}" data-id="${h(x.r.id)}">${av(x.r.name)}${t}</button>` : `<span>${t}</span>`}</td>`; }).join('')}<td class="act"><div class="row"><button data-do="edit" data-c="${c}" data-id="${h(x.r.id)}">Edit</button><button class="del" data-do="del" data-c="${c}" data-id="${h(x.r.id)}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>` : `<p style="padding:24px 0">${S.q || S.f ? 'Nothing matches. Clear the search or the filter.' : 'No records yet. Add one, or import a CSV file.'}</p>`)
    + (pages > 1 ? `<div class="row" style="margin-top:14px"><button data-do="page" data-c="${c}" data-i="-1"${S.p ? '' : ' disabled'}>Previous</button><span>Page ${S.p + 1} of ${nf(pages)}</span><button data-do="page" data-c="${c}" data-i="1"${S.p < pages - 1 ? '' : ' disabled'}>Next</button></div>` : '');
}

/* Sections */
const PAGES = {
  overview() {
    const C = conf(), ls = L.loans.map(rows('loans')).filter(x => x.a.begun), as = L.apps.map(rows('apps')), act = ls.filter(x => !x.a.closed && !x.a.off), owed = act.reduce((s, x) => s + x.a.bal, 0), sum = f => act.filter(f).reduce((s, x) => s + x.a.bal, 0), p30 = sum(x => x.a.dpd > 30), dec = as.filter(x => x.a.decision != 'Refer'), ap = as.filter(x => x.a.decision == 'Approve').length;
    const el = act.reduce((s, x) => s + (x.r.pd || 0) / 100 * C.policy.lgd / 100 * x.a.bal, 0), month = Core.today().slice(0, 7), got = ls.reduce((s, x) => s + (x.r.pays || []).filter(p => p.d.startsWith(month)).reduce((a, p) => a + p.a, 0), 0), bad = act.filter(x => x.a.dpd > 0).sort((a, b) => b.a.dpd - a.a.dpd);
    const bk = ['Up to date', '1 to 30 days late', '31 to 60 days late', '61 to 90 days late', '90+ days late'].map(s => { const z = act.filter(x => x.a.status == s); return [s, z.length + (z.length == 1 ? ' loan' : ' loans'), z.reduce((a, x) => a + x.a.bal, 0)]; });
    const tr = [-5, -4, -3, -2, -1, 0].map(m => { const [y, mo] = Core.today().split('-').map(Number), d = m ? new Date(y, mo + m, 0) : new Date(), on = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), z = rows('loans').map(l => Core.loan(l, on)).filter(s => s.begun && !s.closed && !s.off), n = z.length; return [m ? d.toLocaleDateString('en-GB', { month: 'short' }) : 'Now', n ? z.filter(s => s.dpd > 0 && s.dpd <= 30).length / n : 0, n ? z.filter(s => s.dpd > 30).length / n : 0]; });
    const gr = ['A', 'B', 'C', 'D', 'E'].map(g => { const z = as.filter(x => x.a.grade == g); return ['Grade ' + g, z.length + (z.length == 1 ? ' application' : ' applications'), z.length ? z.filter(x => x.a.decision == 'Approve').length / z.length : NaN]; });
    const PAL = ['#ffffff', '#cdbcff', '#ffb3a7', '#ff5b45', '#b3200f'], pt = bk.map((b, i) => [b[0], b[2], PAL[i]]);
    main.innerHTML = `<section class="hero"><div><p>Still owed to you</p><p class="big">${rm(owed)}</p><h2>${act.length ? `<b>${pc(owed ? p30 / owed : 0)}</b> of it is more than 30 days late` : 'No active loans yet. Add an application to start.'}</h2><p style="margin-top:12px">${flags().noSamples ? 'Worked out live from your records.' : 'Worked out live from your records. The sample people are made up.'}</p></div><div class="dn">${donut(pt, String(act.length), act.length == 1 ? 'active loan' : 'active loans')}<ul>${pt.map((p, i) => `<li style="--c:${p[2]}">${h(p[0])}<b>${rm(p[1])}</b></li>`).join('')}</ul></div></section>
    <div class="pan">${kp([['More than 30 days late', rm(p30), p30 > 0], ['Expected loss', rm(el)], ['Collected this month', rm(got)], ['Approved, of those decided', pc(dec.length ? ap / dec.length : NaN)]])}</div>
    <div class="pan"><h3>Loans to chase</h3>${bad.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Borrower</th><th class="n">Days late</th><th class="n">Overdue</th><th class="n">Still owed</th><th></th></tr></thead><tbody>${bad.slice(0, 8).map(x => `<tr><td data-l="Borrower"><button class="lnk" data-do="view" data-c="loans" data-id="${h(x.r.id)}">${av(x.r.name)}${h(x.r.name)}</button></td><td class="n tag${x.a.dpd > 30 ? ' bad' : ' mid'}" data-l="Days late"><span>${x.a.dpd} days</span></td><td class="n" data-l="Overdue">${rm(x.a.arrears, 2)}</td><td class="n" data-l="Still owed">${rm(x.a.bal)}</td><td class="act"><button data-do="pay" data-id="${h(x.r.id)}">Record a payment</button></td></tr>`).join('')}</tbody></table></div>` : '<p>Nobody is late.</p>'}</div>
    <div class="g"><div class="pan"><h3>Share of active loans that were late</h3><div class="key"><span style="--c:var(--ac2)">1 to 30 days</span><span style="--c:var(--coral)">Over 30 days</span></div>${cols(tr)}</div><div class="pan"><h3>Approval rate by risk grade</h3>${bars(gr, 1)}</div></div>`;
  },
  applications() { main.innerHTML = '<h2>Loan applications</h2><p>Open one to see its score, checks and decision. You can overrule the system, with a reason.</p>' + listHTML('apps'); table('apps'); },
  loans() { main.innerHTML = '<h2>Loans and payments</h2><p>Open a loan to record payments, see the schedule or write it off. Late days update by themselves.</p>' + listHTML('loans'); table('loans'); },
  companies() { main.innerHTML = '<h2>Company credit</h2><p>Enter two years of accounts and get ratios, a rating and a stress test.</p>' + listHTML('companies'); table('companies'); },
  cards() {
    if (!CARDS) { main.innerHTML = '<h2>Card accounts</h2><p id="cl">Loading 30,000 accounts</p>'; return loadCards(); }
    const rs = rows('cards'), n = rs.length, M = ['April', 'May', 'June', 'July', 'August', 'September'], lt = [0, 0, 0, 0, 0, 0].map(() => [0, 0]), st = [0, 1, 2, 3].map(() => [0, 0]), ub = [0, 1, 2, 3, 4].map(() => [0, 0]), roll = [0, 1, 2].map(() => [0, 0, 0]), B = s => s <= 0 ? 0 : s < 3 ? 1 : 2; let bal = 0, lim = 0, y = 0;
    for (const r of rs) { const s = [r.s1, r.s2, r.s3, r.s4, r.s5, r.s6]; bal += +r.bal || 0; lim += r.lim; y += r.y; for (let i = 0; i < 6; i++) { const b = B(s[i]); if (b) lt[i][b - 1]++; if (i) roll[B(s[i - 1])][b]++; } const a = st[Math.max(0, Math.min(3, r.s6))]; a[0]++; a[1] += r.y; if (r.bal !== '') { const u = r.bal / r.lim, z = ub[u <= 0 ? 0 : u <= .3 ? 1 : u <= .6 ? 2 : u <= .9 ? 3 : 4]; z[0]++; z[1] += r.y; } }
    const N = ['Up to date', '1 to 2 late', '3+ late'], z = (a, l) => a.map((x, i) => [l[i], nf(x[0]) + ' accounts', x[1] / x[0]]);
    main.innerHTML = `<h2>Card accounts</h2><p>Real accounts from a Taiwan bank in 2005. Change any of them and the charts follow.</p><div class="pan">${kp([['Accounts', nf(n)], ['Balance owed', 'NT$' + nf(bal / 1e6) + 'm'], ['Limit used', pc(bal / lim)], ['Late in September', pc((lt[5][0] + lt[5][1]) / n)], ['Defaulted in October', pc(y / n), 1]])}</div>${listHTML('cards')}
    <div class="g"><div class="pan"><h3>Default rate by September status</h3>${bars(z(st, ['Up to date', '1 month late', '2 months late', '3+ months late']), 1)}</div><div class="pan"><h3>Share of accounts paying late</h3><div class="key"><span style="--c:var(--ac2)">1 to 2 months</span><span style="--c:var(--ac)">3 or more</span></div>${stacks(lt.map((x, i) => [M[i], x[0] / n, x[1] / n]), .3)}</div><div class="pan"><h3>Default rate by share of limit used</h3>${bars(z(ub, ['Zero or in credit', 'Up to 30%', '30% to 60%', '60% to 90%', 'Over 90%']), .5)}</div><div class="pan"><h3>Where accounts move next month</h3><table><tr><th>From</th>${N.map(x => `<th class="n">${x}</th>`).join('')}</tr>${roll.map((r, i) => { const s = r[0] + r[1] + r[2]; return `<tr><th>${N[i]}</th>${r.map(v => `<td class="n" style="background:color-mix(in srgb,var(--ac) ${s ? v / s * 45 : 0}%,transparent)">${pc(v / s)}</td>`).join('')}</tr>`; }).join('')}</table></div></div>`; table('cards');
  },
  policy() {
    const C = conf(), P = C.policy, inp = (id, v, l) => `<input id="${id}" type="number" step="any" value="${h(v)}" aria-label="${h(l)}" style="max-width:110px">`, lab = { approve: 'Approve at or above this score', decline: 'Decline below this score', dsr: 'Most debt payments, % of income', late: 'Most late payments in 2 years', inc: 'Lowest monthly income (RM)', lgd: 'Money lost if a loan goes bad (%)', gA: 'Grade A from score', gB: 'Grade B from score', gC: 'Grade C from score', gD: 'Grade D from score' };
    const same = JSON.stringify(C.pts) == JSON.stringify(CONF.pts);
    main.innerHTML = `<h2>Policy and scorecard</h2><p>Change the rules, then save. Every application, loan and company updates at once. These limits are illustrations, not any lender’s or regulator’s rules.</p><form id="pf" novalidate><div class="pan"><h3>Credit policy</h3><div class="ff">${Object.entries(lab).map(([k, l]) => `<label for="p_${k}">${h(l)}<input id="p_${k}" type="number" step="any" value="${h(P[k])}"></label>`).join('')}</div><div class="sum" id="ptest" aria-live="polite"></div></div>
    <div class="pan"><h3>Scorecard points</h3><p class="sm mut">A higher total means lower risk.</p><div class="g">${V.map(v => `<div><h3>${h(v.name)}</h3><table>${v.labels.map((l, i) => `<tr><td>${h(l)}</td><td class="n">${inp('t_' + v.id + '_' + i, C.pts[v.id][i], v.name + ', ' + l + ', points')}</td></tr>`).join('')}</table></div>`).join('')}</div></div>
    <div class="pan"><h3>Company rating benchmarks</h3><div class="scroll"><table><thead><tr><th>Ratio</th><th class="n">Weak at</th><th class="n">Strong at</th><th class="n">Weight</th></tr></thead>${Core.RATIOS.map(([k, n]) => `<tr><td>${h(n)}</td>${C.bench[k].map((x, i) => `<td class="n">${inp('b_' + k + '_' + i, x, n + ', ' + ['weak', 'strong', 'weight'][i])}</td>`).join('')}</tr>`).join('')}</table></div></div><p class="err" id="perr" role="alert"></p><div class="row"><button class="pri" type="submit">Save changes</button><button type="button" data-do="resetconf">Back to the original settings</button></div></form>`;
    const val = i => { const v = $(i).value; return v === '' ? NaN : +v; }, tst = () => { const a = val('p_approve'), t = TEST.cut.reduce((x, y) => Math.abs(y[0] - a) < Math.abs(x[0] - a) ? y : x); $('ptest').innerHTML = !same ? 'You changed the points, so the original test results no longer apply to this scorecard.' : `On 49,139 past loans, a pass mark of <b>${t[0]}</b> would approve <b>${pc(t[1] / TEST.n)}</b>. Of those, <b>${pc(t[2] / t[1])}</b> went bad, and <b>${pc(1 - (t[1] - t[2]) / (TEST.n - TEST.bad))}</b> of good payers would be refused.`; };
    $('p_approve').oninput = tst; tst();
    $('pf').onsubmit = e => { e.preventDefault(); const pol = Object.fromEntries(Object.keys(lab).map(k => [k, val('p_' + k)])), pts = Object.fromEntries(V.map(v => [v.id, v.labels.map((_, i) => val('t_' + v.id + '_' + i))])), bench = Object.fromEntries(Core.RATIOS.map(([k]) => [k, [0, 1, 2].map(i => val('b_' + k + '_' + i))]));
      const er = [...Object.values(pol), ...Object.values(pts).flat(), ...Object.values(bench).flat()].some(x => !isFinite(x)) ? 'Fill in every box with a number.' : pol.decline > pol.approve ? 'The decline score must not be above the approve score.' : !(pol.gA > pol.gB && pol.gB > pol.gC && pol.gC > pol.gD) ? 'Grade scores must go down from A to D.' : pol.lgd < 0 || pol.lgd > 100 ? 'Money lost must be between 0 and 100%.' : Object.values(bench).some(b => b[0] == b[1] || b[2] < 0) ? 'Weak and strong must differ, and weights can’t be negative.' : !Object.values(bench).some(b => b[2] > 0) ? 'At least one weight must be above zero.' : '';
      $('perr').textContent = er; if (!er) { dirty = false; put('main', { id: 'conf', policy: pol, pts, bench }, 'Changed policy or scorecard'); } };
  },
  data() {
    const log = main_('log')?.items || [];
    main.innerHTML = `<h2>Data and history</h2><div class="g"><div class="pan"><h3>Backup</h3><p>Saves all your changes, settings and history in one file. Restoring replaces what is here now.</p><div class="row"><button class="pri" data-do="backup">Download backup</button><button data-do="restore">Restore from backup</button></div></div><div class="pan"><h3>Start again</h3><p>Clear everything to enter your own records, or bring the samples back. You can undo either one.</p><div class="row"><button class="del" data-do="empty">Delete all records</button><button data-do="samples">Restore samples</button><button data-do="cardreset">Undo all card account changes</button></div></div></div>
    <div class="pan" style="margin-top:14px"><h3>History</h3>${log.length ? `<table>${log.map(e => `<tr><td>${h(e.m)}${e.by ? `<br><span class="mut">${h(ROLES[e.by]?.[0] || '')}</span>` : ''}</td><td class="n">${h(new Date(e.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</td></tr>`).join('')}</table>` : '<p>No changes yet. Everything you add, edit or delete is listed here.</p>'}</div>
    <div class="pan"><h3>Sources</h3><p class="sm">Card accounts: Default of Credit Card Clients, I-Cheng Yeh, UCI Machine Learning Repository, CC BY 4.0. Scorecard: built from 163,794 LendingClub loans published by H2O.ai, US borrowers, so treat scores as a demonstration. MR D.I.Y.: unaudited fourth quarter 2025 report. Applicants, borrowers and Example Bakery are made up. Don’t enter real people’s personal or financial details here.</p></div>`;
  }
};
let dirty = false; main.addEventListener('input', e => { if (e.target.closest('#pf')) dirty = true; });
const page = () => { const p = location.hash.slice(1); return ROLES[role].slice(1).includes(p) ? p : homePage(); };
let was = '', trail = [];
// Back button on every section, numbers that count up, and tiles that lead somewhere
const GOTO = { 'More than 30 days late': 'loans', 'Expected loss': 'loans', 'Collected this month': 'loans', 'Approved, of those decided': 'applications' };
function lively(p, fresh) {
  if (fresh && was) { if (trail.at(-1) == p) trail.pop(); else trail.push(was); }
  if (p != homePage()) { const to = trail.at(-1) || homePage(), name = [...document.querySelectorAll('nav a')].find(a => a.hash == '#' + to).childNodes[1].textContent; main.insertAdjacentHTML('afterbegin', `<a class="back" href="#${to}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>Back to ${name.toLowerCase()}</a>`); }
  else if (p == 'overview') main.querySelectorAll('.k div').forEach(d => { const to = GOTO[d.querySelector('dt')?.textContent]; if (to) { d.classList.add('go'); d.tabIndex = 0; d.setAttribute('role', 'link'); d.onclick = () => location.hash = to; d.onkeydown = e => { if (e.key == 'Enter') d.onclick(); }; } });
  if (fresh && !matchMedia('(prefers-reduced-motion:reduce)').matches) main.querySelectorAll('.hero .big,.k dd').forEach(el => {
    if (el.children.length) el = el.children.length == 1 ? el.firstElementChild : null; if (!el || el.children.length) return;
    const t = el.textContent, m = /[\d,]*\.?\d+/.exec(t); if (!m) return; const x = +m[0].replace(/,/g, ''), d = (m[0].split('.')[1] || '').length, z = performance.now();
    const step = n => { if (!el.isConnected) return; const k = Math.min(1, (n - z) / 750); el.textContent = k < 1 ? t.slice(0, m.index) + (x * (1 - (1 - k) ** 3)).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) + t.slice(m.index + m[0].length) : t; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  });
}
function render() {
  const p = page(), a = document.activeElement, keep = a && main.contains(a) && a.id, pos = keep && a.type == 'search' ? a.selectionStart : null;
  if (was == p && p == 'policy' && dirty) return;                  // never wipe settings being typed
  if (was != p) { dirty = false; main.classList.remove('fresh'); void main.offsetWidth; main.classList.add('fresh'); setTimeout(() => main.classList.remove('fresh'), 1200); } const fresh = was != p; dressUp(); PAGES[p](); lively(p, fresh); was = p;
  document.querySelectorAll('nav a').forEach(x => x.hash == '#' + p ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  if (keep && $(keep)) { $(keep).focus(); if (pos != null) $(keep).setSelectionRange(pos, pos); }
}
addEventListener('hashchange', () => { if (dlg.open) dlg.close(); stamp(); render(); scrollTo(0, 0); });
async function loadCards() {
  try {
    const r = await fetch('cards.csv'); if (!r.ok) throw 0; const rd = r.body.getReader(), parts = []; let n = 0;
    for (; ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; if ($('cl')) $('cl').textContent = `Loading 30,000 accounts, ${nf(n / 1024)} KB received`; }
    const t = await new Blob(parts).text(), [hd, ...ls] = t.trim().split('\n'), K = hd.trim().split(',');
    CARDS = ls.map(l => { const o = {}, c = l.trim().split(','); K.forEach((k, i) => o[k] = c[i] === '' ? '' : +c[i]); return o; });
    if (page() == 'cards') render();
  } catch { if ($('cl')) $('cl').textContent = location.protocol == 'file:' ? 'Browsers block this data when the page is opened as a file. Open it through a web address, such as GitHub Pages.' : 'The accounts could not be loaded. Check your connection and open this section again.'; }
}

/* Files in and out */
function saveFile(name, data) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function pick(accept, go) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = async () => { if (i.files[0]) go(await i.files[0].text()); }; i.click(); }
const fcols = c => ['id', ...F[c].f.filter(f => f.k).map(f => f.k), ...(c == 'loans' ? ['pays'] : [])];
function exportCSV(c) { const K = fcols(c), S = Object.fromEntries(F[c].f.map(f => [f.k, f])); saveFile(c + '.csv', Core.toCSV(K, got(c).map(({ r }) => K.map(k => k == 'pays' ? JSON.stringify(r.pays || []) : Array.isArray(S[k]?.opt) ? S[k].opt[r[k]] : r[k])))); }
const okPays = p => Array.isArray(p) && p.every(x => x && /^\d{4}-\d\d-\d\d$/.test(x.d) && typeof x.a == 'number' && x.a > 0);
function importCSV(c, t) {
  const [hd, ...ls] = Core.fromCSV(t), fs = F[c].f.filter(f => f.k), out = [], bad = []; if (!hd) return toast('That file is empty.');
  const H = hd.map(x => x.trim()), miss = fs.filter(f => f.req && !H.includes(f.k) && !H.includes(f.l)).map(f => f.k); if (miss.length) return show('Import stopped', `<p>The first row must name the columns. Missing: ${h(miss.join(', '))}.</p><p>Export a CSV first and use it as your template.</p>`);
  if (ls.length > 500) return show('Import stopped', `<p>This file has ${nf(ls.length)} rows. Import up to 500 at a time.</p>`);
  const used = new Set(); let hi = +nextId(c, F[c].pre).toString().replace(/\D/g, '');
  ls.forEach((l, i) => {
    const o = {}; H.forEach((k, j) => o[k] = (l[j] ?? '').trim()); const old = o.id && find(c, o.id), r = old ? clone(old) : { ...F[c].def() }; let e = '';
    for (const f of fs) { const v = o[f.k] ?? o[f.l]; if (v === undefined) continue; if (f.t == 'number') r[f.k] = v === '' ? (f.req ? NaN : f.none ? '' : 0) : +v.replace(/,/g, ''); else if (Array.isArray(f.opt)) { const j = f.opt.findIndex(x => x.toLowerCase() == v.toLowerCase()); r[f.k] = j >= 0 ? j : v === '' ? r[f.k] : /^\d+$/.test(v) ? +v : v; } else r[f.k] = v; }
    if (c == 'loans' && o.pays) try { const p = JSON.parse(o.pays); if (!okPays(p)) throw 0; r.pays = p.map((x, j) => ({ id: String(x.id || 'p' + j), d: x.d, a: x.a, n: String(x.n || '') })); } catch { e = 'pays is not a valid payment list'; }
    if (o.id && !/^[\w.~:@+-]{1,60}$/.test(o.id)) e = 'id has characters that are not allowed';
    const fe = { ...faults(fs, r), ...(F[c].check && r.amt > 0 && (c != 'apps' || r.inc > 0) ? F[c].check(r) : {}) }, k = Object.keys(fe)[0]; if (!e && k) e = k + ': ' + fe[k];
    r.id = o.id ? (c == 'cards' ? +o.id : o.id) : c == 'cards' ? hi++ : F[c].pre + hi++; if (c == 'cards' && !Number.isInteger(r.id)) e = 'id must be a whole number'; if (used.has(String(r.id))) e = 'id appears twice'; used.add(String(r.id));
    e ? bad.push(`Row ${i + 2}, ${e}`) : out.push(r);
  });
  const upd = out.filter(r => find(c, r.id)).length;
  show('Import ' + out.length + (out.length == 1 ? ' record' : ' records'), `<p>${out.length - upd} new and ${upd} that replace existing records.</p>${bad.length ? `<p class="hot">${bad.length} rows will be skipped:</p><ul>${bad.slice(0, 20).map(b => `<li>${h(b)}</li>`).join('')}</ul>` : ''}<div class="row"><button class="pri" id="ig"${out.length ? '' : ' disabled'}>Import</button><button id="ic">Cancel</button></div>`);
  $('ic').onclick = () => dlg.close(); $('ig').onclick = () => { if (commit('Imported ' + out.length + ' records', out.map(r => [c, String(r.id), { v: r }]))) dlg.close(); };
}
function ask(title, text, yes, go) { show(title, `<p>${h(text)}</p><div class="row"><button class="del" id="ay">${h(yes)}</button><button id="an">Cancel</button></div>`); $('an').onclick = () => dlg.close(); $('ay').onclick = () => { dlg.close(); go(); }; }
const clearAll = cs => cs.flatMap(c => Object.keys(ov[c]).map(id => [c, id, undefined]));

const DO = {
  view: d => view(d.c, d.id), edit: d => edit(d.c, d.id), copy: d => { copy(d.c, d.id); dlg.close(); }, del: d => del(d.c, [d.id]), pay: d => pay(d.id, d.p),
  unpay: d => { const l = clone(find('loans', d.id)); l.pays = l.pays.filter(p => p.id != d.p); if (put('loans', l, 'Deleted a payment for ' + l.name)) view('loans', d.id); },
  off: d => { const l = clone(find('loans', d.id)); l.off = l.off ? '' : Core.today(); if (put('loans', l, (l.off ? 'Wrote off loan for ' : 'Reversed write-off for ') + l.name)) view('loans', d.id); },
  payout: d => { const a = find('apps', d.id), s = Core.assess(a, V, conf()); edit('loans', null, { ...F.loans.def(), name: a.name, app: a.id, amt: a.amt, rate: a.rate, term: s.term, pd: Math.round(s.pd * 1000) / 10 }); },
  bulk: d => { const s = [...state(d.c).sel].filter(i => find(d.c, i)); ask('Delete ' + s.length + (s.length == 1 ? ' record?' : ' records?'), 'You can undo this until you close the page.', 'Delete', () => del(d.c, s)); },
  untick: d => { state(d.c).sel.clear(); table(d.c); }, page: d => { state(d.c).p += +d.i; table(d.c); $('list_' + d.c).scrollIntoView(); },
  sort: d => { const S = state(d.c); if (S.s == d.i) S.d *= -1; else { S.s = +d.i; S.d = 1; } S.p = 0; $('s_' + d.c).value = S.s + ',' + S.d; table(d.c); },
  csv: d => exportCSV(d.c), imp: d => pick('.csv,text/csv', t => importCSV(d.c, t)),
  resetconf: () => { dirty = false; commit('Went back to the original settings', [['main', 'conf', undefined]]); },
  backup: () => saveFile('credit-workspace-backup.json', JSON.stringify({ app: 'credit-workspace', version: 1, saved: new Date().toISOString(), records: ov })),
  restore: () => pick('.json,application/json', t => {
    let b; try { b = JSON.parse(t); if (b.app != 'credit-workspace' || typeof b.records != 'object') throw 0; for (const c of COLL) for (const [id, e] of Object.entries(b.records[c] || {})) { if (!/^[\w.~:@+-]{1,60}$/.test(id) || !(e.gone === true || e.v && typeof e.v == 'object')) throw 0; if (F[c] && e.v) { e.v.id = c == 'cards' ? +id : id; if (Object.keys(faults(F[c].f, e.v)).length || c == 'loans' && !okPays(e.v.pays || [])) throw 0; } } const s = b.records.main?.conf?.v; if (s && !V.every(v => v.labels.every((_, i) => isFinite(s.pts?.[v.id]?.[i])))) throw 0; } catch { return toast('That is not a valid backup from this app.'); }
    ask('Restore this backup?', 'It replaces the records and settings here now. You can undo this until you close the page.', 'Restore', () => { const now = clearAll(COLL).filter(([c, i]) => c != 'main' || i != 'log'), add = COLL.flatMap(c => Object.entries(b.records[c] || {}).filter(([i]) => c != 'main' || i != 'log').map(([i, e]) => [c, i, e])), keys = new Set(add.map(x => x[0] + '/' + x[1])); commit('Restored a backup', [...now.filter(x => !keys.has(x[0] + '/' + x[1])), ...add]); });
  }),
  empty: () => ask('Delete all records?', 'This removes every application, loan and company, samples included. Card accounts and settings stay. You can undo this until you close the page.', 'Delete all', () => commit('Deleted all records', [...clearAll(['apps', 'loans', 'companies']), ['main', 'flags', { v: { noSamples: true } }]])),
  samples: () => commit('Restored the samples', [...['apps', 'loans', 'companies'].flatMap(c => SAMPLES[c].filter(r => ov[c][r.id]).map(r => [c, r.id, undefined])), ['main', 'flags', { v: { noSamples: false } }]]),
  cardreset: () => { const n = clearAll(['cards']); n.length ? ask('Undo all card changes?', nf(n.length) + ' changed accounts go back to the original data.', 'Undo card changes', () => commit('Reset card accounts', n)) : toast('You haven’t changed any card accounts.'); }
};
/* Three users in one app. The address says who you are, for example ?as=borrower */
const ROLES = { borrower: ['Borrower', 'my', 'apply'], analyst: ['Analyst', 'overview', 'applications', 'loans', 'companies', 'cards'], admin: ['Admin', 'overview', 'applications', 'loans', 'companies', 'cards', 'policy', 'data'] };
const ME = 'Hafiz Ismail', ADMIN_ONLY = ['del', 'bulk', 'imp', 'unpay', 'resetconf', 'backup', 'restore', 'empty', 'samples', 'cardreset'], MINE = ['myapply', 'mypay', 'myloan', 'withdraw', 'accept', 'as', 'sort'];
let role = new URLSearchParams(location.search).get('as'); if (!Object.hasOwn(ROLES, role)) role = 'admin';
const homePage = () => ROLES[role][1], can = d => role == 'admin' ? true : role == 'analyst' ? !ADMIN_ONLY.includes(d) : MINE.includes(d);
const stamp = () => { try { const u = new URL(location.href); u.searchParams.set('as', role); history.replaceState(null, '', u); } catch { } };
const waits = r => !!r.sent && !r.final;
function setRole(r, go) {
  if (dlg.open) dlg.close(); if (dirty && !confirmLeave()) return; role = r; dirty = false; trail = []; was = ''; undoStack = []; $('undo').disabled = true; $('toast').hidden = true; stamp();
  const to = '#' + (go || homePage()); if (location.hash == to) render(); else location.hash = to; scrollTo(0, 0);
}
const confirmLeave = () => { toast('Save your policy changes first, or go back to the original settings.'); return false; };
$('seats').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.r != role) setRole(b.dataset.r); };
function dressUp() {
  document.body.dataset.role = role; document.querySelectorAll('#seats button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r == role));
  const n = role == 'borrower' ? 0 : rows('apps').filter(waits).length;
  document.querySelectorAll('nav a').forEach(a => { a.hidden = !ROLES[role].slice(1).includes(a.hash.slice(1)); if (a.hash == '#applications') { a.querySelector('em')?.remove(); if (n) a.insertAdjacentHTML('beforeend', `<em aria-label="${n} waiting">${n}</em>`); } });
}
const reasons = r => Core.assess(r, V, conf()).items.map(i => [i.name, i.band, i.best - i.pts]).filter(i => i[2] > 0).sort((x, y) => y[2] - x[2]);
const myApps = () => rows('apps').filter(r => r.name == ME).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1), myLoans = () => rows('loans').filter(r => r.name == ME);
PAGES.my = () => {
  const loans = myLoans().map(r => ({ r, s: Core.loan(r) })), act = loans.filter(x => !x.s.closed && !x.s.off).sort((a, b) => b.s.dpd - a.s.dpd), x = act[0], apps = myApps();
  const hero = x ? `<section class="hero"><div><p>${x.s.arrears > .005 ? 'Overdue now' : 'Your next payment'}</p><p class="big">${rm(x.s.arrears > .005 ? x.s.arrears : Math.min(x.s.inst, x.s.left), 2)}</p><h2>${x.s.arrears > .005 ? `<b>${x.s.dpd} days late</b> Pay now to get back on track` : `<b>${x.s.next ? 'Due ' + dt(x.s.next) : 'Up to date'}</b> You are up to date`}</h2><div class="row" style="margin-top:20px"><button class="sun" data-do="mypay" data-id="${h(x.r.id)}">Pay now</button><button data-do="myloan" data-id="${h(x.r.id)}">See my schedule</button></div></div><div class="dn">${donut([['Paid', x.s.paid, '#ffd400'], ['Left to pay', x.s.left, '#ffffff']], pc(x.s.paid / (x.s.paid + x.s.left), 0), 'paid off')}<ul><li style="--c:#ffd400">Paid<b>${rm(x.s.paid)}</b></li><li style="--c:#fff">Left to pay<b>${rm(x.s.left)}</b></li></ul></div></section>`
    : `<section class="hero"><div><p>Hello, ${h(ME.split(' ')[0])}</p><h2 class="big" style="font-size:clamp(30px,4vw,50px)">Need a hand with something?</h2><p>Apply and watch your score change as you type.</p><div class="row" style="margin-top:20px"><button class="sun" data-do="myapply">Apply for a loan</button></div></div></section>`;
  const st = r => { const a = Core.assess(r, V, conf()), l = rows('loans').find(l => l.app == r.id), d = waits(r) || a.decision == 'Refer' ? 'wait' : a.decision == 'Approve' ? l ? 'open' : 'yes' : 'no';
    const say = { wait: ['Waiting for a decision', ' mid', 'A credit analyst will look at it.'], yes: ['Approved', '', `Your offer: ${rm(a.pay, 2)} a month for ${a.term} months.`], open: ['Loan opened', '', 'The money has been paid out.'], no: ['Declined', ' bad', a.failed && !r.why ? 'It failed: ' + a.checks.filter(c => !c.ok).map(c => c.name).join(', ') + '.' : r.why ? 'Reason: ' + r.why : 'The score was too low.'] }[d];
    const btn = d == 'wait' ? (r.sent ? `<button class="pri" data-do="as" data-r="analyst" data-id="${h(r.id)}">Decide it as the analyst</button><button data-do="withdraw" data-id="${h(r.id)}">Withdraw</button>` : '') : d == 'yes' ? `<button class="pri" data-do="accept" data-id="${h(r.id)}">Accept the loan</button>` : d == 'open' ? `<button data-do="myloan" data-id="${h(l.id)}">See the loan</button>` : '<button data-do="myapply">Try again</button>';
    return `<div class="myapp"><div><strong>${rm(r.amt)}</strong> <span class="pill${say[1]}">${say[0]}</span><p class="mut">${h(V[5].labels[r.purpose_g])}, sent ${dt(r.date)}</p><p>${h(say[2])}</p>${d == 'no' ? `<p class="mut">What cost you the most points: ${h(reasons(r).slice(0, 2).map(i => i[0].toLowerCase()).join(' and '))}.</p>` : ''}</div><div class="row">${btn}</div></div>`; };
  main.innerHTML = hero + `<div class="pan"><div class="row" style="justify-content:space-between;margin-bottom:8px"><h3 style="margin:0">My applications</h3>${x ? '<button data-do="myapply">Apply for another loan</button>' : ''}</div>${apps.map(st).join('') || '<p>None yet.</p>'}</div>${loans.length > 1 ? `<div class="pan"><h3>All my loans</h3>${loans.map(({ r, s }) => `<div class="myapp"><div><strong>${rm(r.amt)}</strong> <span class="pill${s.dpd > 30 || s.off ? ' bad' : s.dpd > 0 ? ' mid' : ''}">${h(s.status)}</span><p class="mut">${rm(s.left, 2)} left to pay</p></div><div class="row">${s.closed || s.off ? '' : `<button data-do="mypay" data-id="${h(r.id)}">Pay</button>`}<button data-do="myloan" data-id="${h(r.id)}">See the loan</button></div></div>`).join('')}</div>` : ''}<p class="sm mut">You are ${h(ME)}, a made-up customer. No real money moves.</p>`;
};
let typed = null;
PAGES.apply = () => {
  const old = myApps()[0], fs = F.apps.f.filter(f => !['name', 'date', 'rate', 'final', 'why', 'note'].includes(f.k)), v = typed || { ...F.apps.def(), ...(old || { inc: 3200 }), amt: 6000, final: '', why: '', note: '', rate: 12 };
  main.innerHTML = `<h2>Apply for a loan</h2><p>Change any answer and watch the score move.</p><form id="af" novalidate class="ap"><div class="pan"><div class="ff">${fs.map(f => field(f, v[f.k])).join('')}</div><div class="row"><button class="pri" type="submit">Send application</button></div></div><div class="pan" id="est" aria-live="polite"></div></form>`;
  const fm = $('af'), up = () => { const r = { ...v, ...read(fs) }; typed = r; if (!(r.amt > 0 && r.inc > 0)) return $('est').innerHTML = '<p>Enter a loan amount and income to see your score.</p>'; const a = Core.assess({ ...r, final: '' }, V, conf());
    $('est').innerHTML = `<h3>Your score right now</h3><div class="mydial">${dial(a.score, conf().policy)}</div><p><b>${a.decision == 'Approve' ? 'Looking good.' : a.decision == 'Refer' ? 'Close. A person would decide.' : 'Likely to be declined.'}</b> ${rm(a.pay, 2)} a month for ${a.term} months at 12% a year.</p><table>${a.checks.map(c => `<tr><td>${h(c.name)}</td><td class="n"><span class="pill${c.ok ? '' : ' bad'}">${c.ok ? 'Pass' : 'Fail'}</span></td></tr>`).join('')}</table><h3 style="margin-top:18px">What is holding it back</h3>${bars(reasons({ ...r, final: '' }).slice(0, 3), 62, x => '−' + nf(x)) || '<p>Nothing.</p>'}`; };
  up(); fm.oninput = up;
  fm.onsubmit = e => { e.preventDefault(); const r = { ...v, ...read(fs) }, er = faults(fs, r, k => $('f_' + k).value === ''); fs.forEach(f => $('e_' + f.k).textContent = er[f.k] || ''); const bad = fs.find(f => er[f.k]); if (bad) return $('f_' + bad.k).focus();
    Object.assign(r, { id: nextId('apps', 'A-'), name: ME, date: Core.today(), rate: 12, final: '', why: '', note: '', sent: 1 }); typed = null; if (put('apps', r, 'Sent application ' + r.id + ' for ' + rm(r.amt))) location.hash = 'my'; };
};
function myLoan(id) { const r = find('loans', id), s = Core.loan(r); show('Loan ' + r.id, kp([['Left to pay', rm(s.left, 2)], ['Each month', rm(s.inst, 2)], ['Paid so far', rm(s.paid, 2)], ['Overdue', rm(s.off ? 0 : s.arrears, 2), s.arrears > .005]]) + `<div class="row" style="margin:18px 0">${s.closed || s.off ? '' : `<button class="pri" data-do="mypay" data-id="${h(id)}">Pay now</button>`}</div><h3>Schedule</h3><div style="max-height:380px;overflow:auto"><table><thead><tr><th>No.</th><th>Due</th><th class="n">Amount</th><th>State</th></tr></thead>${Core.schedule(r).map(x => `<tr><td>${x.n}</td><td>${dt(x.due)}</td><td class="n">${rm(x.amt, 2)}</td><td><span class="pill${/Late/.test(x.state) ? ' bad' : x.state == 'Paid' ? '' : ' mid'}">${x.state}</span></td></tr>`).join('')}</table></div>`); }
function myPay(id) { const l = find('loans', id), s = Core.loan(l), fs = [num('a', 'Amount (RM)', { req: 1, min: .01 }), { k: 'n', l: 'Pay with', opt: { 'FPX online banking': 'FPX online banking', 'E-wallet': 'E-wallet', 'Debit card': 'Debit card' } }];
  form('Make a payment', fs, { a: Core.cents(Math.min(s.left, s.arrears > .005 ? s.arrears : s.inst)), n: 'FPX online banking' }, { check: r => r.a > s.left + .005 ? { a: 'More than is left to pay (' + rm(s.left, 2) + ').' } : {}, go: r => { const n = clone(l); (n.pays ||= []).push({ id: 'p' + Date.now().toString(36), d: Core.today(), a: Core.cents(r.a), n: r.n }); if (put('loans', n, 'Paid ' + rm(r.a, 2) + ' on loan ' + id)) dlg.close(); } }, () => `${rm(s.left, 2)} left to pay. This is a pretend payment. No money moves.`); }
Object.assign(DO, {
  myapply: () => location.hash = 'apply', myloan: d => myLoan(d.id), mypay: d => myPay(d.id),
  withdraw: d => commit('Withdrew application ' + d.id, [gone('apps', d.id)]),
  accept: d => { const a = find('apps', d.id), s = Core.assess(a, V, conf()), id = nextId('loans', 'L-'); put('loans', { ...F.loans.def(), id, name: a.name, app: a.id, amt: a.amt, rate: a.rate, term: s.term, pd: Math.round(s.pd * 1000) / 10 }, 'Accepted the offer. ' + rm(a.amt) + ' paid out'); },
  as: d => { setRole(d.r, d.r == 'analyst' ? 'applications' : 'my'); if (d.r == 'analyst' && d.id) setTimeout(() => view('apps', d.id), 60); },
  decide: d => { const r = clone(find('apps', d.id)), sys = Core.assess({ ...r, final: '' }, V, conf()).system, why = $('dwhy').value.trim(); if (d.v != sys && !goodReason(why)) { $('derr').textContent = askWhy(sys); return $('dwhy').focus(); } r.final = d.v; r.why = why; if (put('apps', r, (d.v == 'Approve' ? 'Approved ' : 'Declined ') + r.name + ', ' + r.id)) view('apps', r.id); }
});

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.addEventListener('click', e => { if (calm || !e.clientX || !e.target.closest('button,nav a')) return; const box = dlg.open ? dlg : document.body; for (let i = 0; i < 12; i++) { const d = document.createElement('i'), a = i / 12 * 6.28, l = 40 + Math.random() * 55; d.className = 'bit'; d.style.cssText = `left:${e.clientX - 5}px;top:${e.clientY - 5}px;background:${['#ffd400', '#6b2bff', '#cdbcff'][i % 3]};--x:${Math.cos(a) * l}px;--y:${Math.sin(a) * l}px`; box.append(d); setTimeout(() => d.remove(), 720); } }, true);
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled && can(b.dataset.do)) DO[b.dataset.do]({ ...b.dataset }); });
main.addEventListener('input', e => { const i = e.target.id || '', c = i.slice(2); if (i.startsWith('q_')) { state(c).q = e.target.value; state(c).p = 0; table(c); } });
main.addEventListener('change', e => { const t = e.target, i = t.id || '', c = i.slice(2);
  if (i.startsWith('v_')) { state(c).f = t.value; state(c).p = 0; table(c); } else if (i.startsWith('s_')) { [state(c).s, state(c).d] = t.value.split(',').map(Number); state(c).p = 0; table(c); }
  else if (t.dataset.tick) { const S = state(t.dataset.tick).sel; t.checked ? S.add(t.value) : S.delete(t.value); table(t.dataset.tick); } else if (t.dataset.all) { const c = t.dataset.all, S = state(c); main.querySelectorAll(`[data-tick="${c}"]`).forEach(x => t.checked ? S.sel.add(x.value) : S.sel.delete(x.value)); table(c); } });

render(); boot();
}
