// Pure calculations: no page code here, so they can be tested on their own.
const Core = (() => {
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => iso(new Date());
  const addMonths = (s, n) => {
    const [y, m, d] = s.split('-').map(Number), last = new Date(y, m + n, 0).getDate();
    return iso(new Date(y, m - 1 + n, Math.min(d, last)));
  };
  const days = (a, b) => Math.round((Date.UTC(...ymd(b)) - Date.UTC(...ymd(a))) / 864e5);
  const ymd = s => { const [y, m, d] = s.split('-').map(Number); return [y, m - 1, d]; };
  const cents = x => Math.round(x * 100) / 100;
  const pmt = (amt, ratePct, n) => { const r = ratePct / 1200; return r ? amt * r / (1 - (1 + r) ** -n) : amt / n; };

  // Loan application: score, checks and decision
  function assess(a, V, C) {
    const P = C.policy, term = a.term_g == 1 ? 60 : 36, pay = pmt(a.amt, a.rate, term);
    const util = a.lim > 0 ? a.bal / a.lim : (a.bal > 0 ? 9 : 0), dsr = (a.debt + a.hou + pay) / a.inc;
    const x = { lti: a.amt / (a.inc * 12), dti: a.debt / a.inc * 100, revol_util: util * 100, longest_credit_length: a.his };
    const items = V.map(v => {
      const j = v.id in x ? v.cuts.filter(c => x[v.id] >= c).length : +a[v.id], p = C.pts[v.id];
      return { name: v.name.replace(/ \((%|years)\)/, ''), band: v.labels[j], pts: p[j], best: Math.max(...p) };
    });
    const score = items.reduce((s, i) => s + i.pts, 0), pd = 1 / (1 + Math.exp((score - C.off) / C.fac));
    const checks = [
      { name: 'Debt payments within ' + P.dsr + '% of income', ok: dsr * 100 <= P.dsr, val: (dsr * 100).toFixed(1) + '%' },
      { name: 'No more than ' + P.late + ' late payments', ok: a.lat <= P.late, val: String(a.lat) },
      { name: 'Income at least RM' + P.inc.toLocaleString('en-US'), ok: a.inc >= P.inc, val: 'RM' + Math.round(a.inc).toLocaleString('en-US') },
      { name: 'Card balance within its limit', ok: util <= 1, val: a.lim > 0 ? Math.round(util * 100) + '%' : (a.bal > 0 ? 'No limit' : 'No card') }];
    const failed = checks.filter(c => !c.ok).length;
    const system = score < P.decline || failed ? 'Decline' : score < P.approve ? 'Refer' : 'Approve';
    return { term, pay, util, dsr, items, score, pd, checks, failed, system, grade: grade(score, P), decision: a.final || system, el: pd * P.lgd / 100 * a.amt };
  }
  const grade = (s, P) => s >= P.gA ? 'A' : s >= P.gB ? 'B' : s >= P.gC ? 'C' : s >= P.gD ? 'D' : 'E';

  // Loan position on any date, from its payments
  function loan(l, on = today()) {
    const inst = cents(pmt(l.amt, l.rate, l.term)), total = cents(inst * l.term), r = l.rate / 1200;
    const paid = cents((l.pays || []).filter(p => p.d <= on).reduce((s, p) => s + p.a, 0));
    const k = Math.min(l.term, Math.floor((paid + .005) / inst));
    let due = 0; while (due < l.term && addMonths(l.start, due + 1) < on) due++;     // instalments whose due date has passed
    const arrears = Math.max(0, cents(due * inst - paid)), late = k < due;
    const dpd = late ? days(addMonths(l.start, k + 1), on) : 0;
    const at = n => r ? l.amt * (1 + r) ** n - inst * ((1 + r) ** n - 1) / r : l.amt - inst * n;
    const part = paid - k * inst, closed = paid >= total - .005 || k >= l.term;
    let bal = closed ? 0 : Math.max(0, at(k) - Math.max(0, part - at(k) * r));
    const off = !!(l.off && l.off <= on);
    return { inst, total, paid, k, due, arrears, dpd: closed || off ? 0 : dpd, bal: cents(bal), left: Math.max(0, cents(total - paid)), closed, off, begun: l.start <= on,
      next: closed ? '' : addMonths(l.start, k + 1),
      status: off ? 'Written off' : closed ? 'Paid off' : dpd > 90 ? '90+ days late' : dpd > 60 ? '61 to 90 days late' : dpd > 30 ? '31 to 60 days late' : dpd > 0 ? '1 to 30 days late' : 'Up to date' };
  }
  function schedule(l, on = today()) {
    const s = loan(l, on);
    return Array.from({ length: l.term }, (_, i) => {
      const due = addMonths(l.start, i + 1), part = s.paid - i * s.inst;
      return { n: i + 1, due, amt: s.inst, state: part >= s.inst - .005 ? 'Paid' : (due < on ? 'Late' : 'Upcoming') + (part > .005 ? ', part paid' : '') };
    });
  }

  // Company: ratios for one year (p = 'a' latest, 'b' prior), rating and stress test
  const RATIOS = [
    ['gm', 'Gross margin', '%'], ['em', 'EBITDA margin', '%'], ['ic', 'Interest cover', 'x'], ['fc', 'Fixed-charge cover', 'x'], ['nd', 'Net debt with leases ÷ EBITDA', 'x'],
    ['nb', 'Net bank debt ÷ equity', '%'], ['cr', 'Current ratio', 'x'], ['qr', 'Quick ratio, no stock', 'x'], ['ds', 'Days of stock', 'd'], ['fd', 'Free cash ÷ dividends', 'x']];
  function ratios(c, p) {
    const g = k => +c[p + '_' + k] || 0, d = (a, b) => b ? a / b : NaN, eb = g('ebit') + g('da'), cost = g('int') + g('lease'), sure = (a, b) => b ? a / b : a > 0 ? Infinity : NaN;
    return { gm: d(g('rev') - g('cos'), g('rev')) * 100, em: d(eb, g('rev')) * 100, ic: sure(g('ebit'), g('int')), fc: sure(eb, cost),
      nd: eb > 0 ? (g('debt') + g('ll') - g('cash')) / eb : NaN, nb: g('eq') > 0 ? (g('debt') - g('cash')) / g('eq') * 100 : NaN,
      cr: sure(g('inv') + g('rec') + g('cash'), g('cl')), qr: sure(g('rec') + g('cash'), g('cl')), ds: g('cos') ? g('inv') / g('cos') * 365 : 0, fd: sure(g('fcf'), g('div')) };
  }
  function rate(c, B) {
    const r = ratios(c, 'a'); let s = 0, w = 0;
    const rows = RATIOS.map(([k, name, u]) => {
      const [weak, strong, wt] = B[k], v = r[k], t = v === Infinity ? 1 : isNaN(v) ? 0 : (v - weak) / (strong - weak), sc = Math.max(0, Math.min(1, t)) * 10;
      s += sc * wt; w += wt; return { k, name, u, v, prior: ratios(c, 'b')[k], sc, wt };
    });
    const score = w ? s / w : 0;
    return { rows, score, label: score >= 8 ? 'Strong' : score >= 6 ? 'Good' : score >= 4 ? 'Fair' : 'Weak' };
  }
  function stress(c, dr = +c.s_rev, dm = +c.s_mar) {
    const g = k => +c['a_' + k] || 0, rev = g('rev'), gp = rev - g('cos'), eb = g('ebit') + g('da'), cost = gp - eb;
    const e = rev ? rev * (1 + dr / 100) * (gp / rev + dm / 100) - cost * (1 + c.s_flex / 100 * dr / 100) : 0;
    const n = c.s_yrs || 1, i = c.s_rate / 100, loanPay = c.s_loan ? (i ? c.s_loan * i / (1 - (1 + i) ** -n) : c.s_loan / n) : 0, fixed = g('int') + g('lease') + loanPay, cover = fixed ? e / fixed : Infinity;
    return { ebitda: e, fixed, loanPay, cover, verdict: cover >= 1.5 ? 'Comfortable' : cover >= 1.1 ? 'Tight' : 'Not covered' };
  }

  // CSV that survives commas, quotes and line breaks
  const cell = v => { let s = v == null ? '' : String(v); if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const toCSV = (head, rows) => [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n');
  function fromCSV(t) {
    const out = []; let row = [], s = '', q = false; t = t.replace(/^\ufeff/, '');
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) { if (c == '"') { if (t[i + 1] == '"') { s += '"'; i++; } else q = false; } else s += c; }
      else if (c == '"') q = true; else if (c == ',') { row.push(s); s = ''; }
      else if (c == '\n') { row.push(s); out.push(row); row = []; s = ''; } else if (c != '\r') s += c;
    }
    if (s || row.length) { row.push(s); out.push(row); }
    return out.filter(r => r.some(x => x !== '')).map(r => r.map(x => /^'[=+\-@]/.test(x) ? x.slice(1) : x));
  }
  return { today, addMonths, days, cents, pmt, assess, grade, loan, schedule, RATIOS, ratios, rate, stress, toCSV, fromCSV };
})();
if (typeof module !== 'undefined') module.exports = Core;
