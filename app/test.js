// Run with: node test.js
const C = require('./core.js'), assert = require('assert'), near = (a, b, t = .01) => assert(Math.abs(a - b) <= t, a + ' vs ' + b);
const { V, CONF } = require('./defaults.js');
const a = { amt: 12000, inc: 4500, debt: 650, hou: 700, bal: 3200, lim: 10000, his: 7, lat: 0, rate: 12, emp: 2, home_g: 2, purpose_g: 2, term_g: 0 };
let r = C.assess(a, V, CONF); assert.equal(r.score, 609); assert.equal(r.decision, 'Approve'); assert.equal(r.grade, 'C'); near(r.pd, .1461, .0001); near(r.pay, 398.57); near(r.el, 1139.7, .1);   // same as the Excel assessor
assert.equal(C.assess({ ...a, debt: 2500 }, V, CONF).decision, 'Decline'); assert.equal(C.assess({ ...a, final: 'Decline' }, V, CONF).decision, 'Decline');
assert.equal(C.assess({ ...a, his: 0, lim: 0, bal: 0 }, V, CONF).score, 609 - 6 + 12);
assert.equal(C.addMonths('2026-01-31', 1), '2026-02-28'); assert.equal(C.addMonths('2026-11-30', 3), '2027-02-28'); assert.equal(C.addMonths('2026-12-15', 1), '2027-01-15');
const L = { amt: 12000, rate: 12, term: 36, start: '2026-01-10', pays: [] };
let s = C.loan(L, '2026-02-10'); assert.equal(s.dpd, 0);                       // due today is not late
s = C.loan(L, '2026-02-11'); assert.equal(s.dpd, 1); near(s.arrears, 398.57); near(s.bal, 12000);
s = C.loan(L, '2026-05-20'); assert.equal(s.dpd, 99); assert.equal(s.status, '90+ days late'); near(s.arrears, 398.57 * 4);
const P = n => Array.from({ length: n }, (_, i) => ({ d: '2026-02-01', a: 398.57 }));
s = C.loan({ ...L, pays: P(1) }, '2026-02-11'); assert.equal(s.dpd, 0); near(s.bal, 12000 + 120 - 398.57);
s = C.loan({ ...L, pays: [...P(1), { d: '2026-02-02', a: 200 }] }, '2026-03-11'); assert.equal(s.dpd, 1); near(s.arrears, 198.57); assert(s.bal < 11721.43);
s = C.loan({ ...L, pays: P(36) }, '2026-03-11'); assert.equal(s.status, 'Paid off'); assert.equal(s.bal, 0);
s = C.loan({ ...L, rate: 0 }, '2026-02-11'); near(s.inst, 333.33); assert(C.schedule(L, '2026-03-20').filter(x => x.state == 'Late').length == 2);
const m = require('./defaults.js').COMPANIES[0], R = C.rate(m, CONF.bench); near(R.score, 8.95, .06); assert.equal(R.label, 'Strong');
near(R.rows.find(x => x.k == 'fc').v, 4.2606, .001); near(R.rows.find(x => x.k == 'nd').v, 1.0278, .001); near(R.rows.find(x => x.k == 'cr').v, 2.3291, .001); near(R.rows.find(x => x.k == 'fd').v, .9742, .001); near(R.rows.find(x => x.k == 'qr').prior, .6807, .001);
near(C.stress(m).cover, 1.9449, .001); near(C.stress({ ...m, s_rate: 5 }, 0, 0).cover, 3.6947, .001);                                    // same as the Excel stress test
const csv = C.toCSV(['a', 'b'], [['x, "y"\nz', '=1+1'], ['', -5]]); assert.deepEqual(C.fromCSV(csv), [['a', 'b'], ['x, "y"\nz', '=1+1'], ['', '-5']]);
console.log('All checks passed');
