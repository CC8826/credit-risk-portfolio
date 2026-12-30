const root = document.documentElement, $ = s => document.querySelector(s);
const theme = t => { root.dataset.theme = t; try { localStorage.kfTheme = t; } catch { } };
try { if (localStorage.kfTheme) root.dataset.theme = localStorage.kfTheme; } catch { }
$('#theme')?.addEventListener('click', () => theme(root.dataset.theme == 'light' ? 'dark' : 'light'));
$('#menu')?.addEventListener('click', e => { e.stopPropagation(); $('#side').classList.toggle('open'); });
document.addEventListener('click', e => { if (!e.target.closest('#side')) $('#side')?.classList.remove('open'); });
document.addEventListener('keydown', e => { if (e.key == 'Escape') $('#side')?.classList.remove('open'); });

// Ask before anything that is hard to take back
document.addEventListener('submit', e => {
  const f = e.target, m = e.submitter?.dataset.confirm || f.dataset.confirm, d = $('#ask');
  if (m && !f.dataset.sure) {
    e.preventDefault(); d.querySelector('p').textContent = m; d.showModal(); const by = e.submitter;
    d.querySelectorAll('button').forEach(b => b.onclick = () => { d.close(); if (b.value == 'yes') { f.dataset.sure = 1; f.requestSubmit(by || undefined); } }); return;
  }
  if (f.method == 'post') setTimeout(() => f.querySelectorAll('button').forEach(b => b.disabled = true));       // no double payments from a double click
});
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
document.querySelectorAll('[data-auto] select').forEach(s => s.addEventListener('change', () => s.form.requestSubmit()));
const tip = $('#tip'); document.addEventListener('pointermove', e => { const t = e.target.closest?.('[data-tip]'); if (!t) return tip && (tip.hidden = true); tip.textContent = t.dataset.tip; tip.hidden = false; tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = e.clientY - 44 + 'px'; });

const rm = (x, d = 0) => 'RM' + x.toLocaleString('en-MY', { minimumFractionDigits: d, maximumFractionDigits: d });
// Home page calculator
const calc = $('#calc'); if (calc) {
  const p = JSON.parse(calc.dataset.products), sel = $('#cp'), a = $('#ca'), t = $('#ct');
  const draw = () => { const k = p[sel.value], n = +t.value, r = k.rate / 1200, m = r ? a.value * r / (1 - (1 + r) ** -n) : a.value / n; $('#oa').textContent = rm(+a.value); $('#ot').textContent = n + ' months'; $('#cm').textContent = rm(m, 2); $('#cx').textContent = `${k.rate}% a year. Total to repay ${rm(m * n)}.`; };
  const pick = () => { const k = p[sel.value]; a.min = k.min; a.max = k.max; a.step = k.max > 20000 ? 500 : 100; a.value = (k.min + k.max) / 3; t.min = k.tmin; t.max = k.tmax; t.step = 6; t.value = Math.round((k.tmin + k.tmax) / 2); draw(); };
  sel.onchange = pick; a.oninput = t.oninput = draw; pick();
}
// Application form: the server works out the live estimate, so there is only one scoring engine
const af = $('#apply'); if (af) {
  let w, n = 0; const go = async () => { const me = ++n; try { const r = await fetch(af.dataset.estimate, { method: 'POST', body: new FormData(af) }), d = await r.json(); if (me == n) $('#est').innerHTML = d.html; } catch { if (me == n) $('#est').textContent = 'The estimate is not available right now. You can still send the form.'; } };
  af.addEventListener('input', () => { clearTimeout(w); w = setTimeout(go, 350); });
  const ps = $('#product_id'), lim = () => { const o = JSON.parse(af.dataset.products)[ps.value]; if (o) $('#plim').textContent = `${rm(o.min)} to ${rm(o.max)}, ${o.tmin} to ${o.tmax} months, ${o.rate}% a year.`; }; ps.addEventListener('change', lim); lim(); go();
}
// A little burst wherever a button or link is pressed
document.addEventListener('click', e => { if (!e.clientX || matchMedia('(prefers-reduced-motion:reduce)').matches || !e.target.closest('button,a')) return; const box = e.target.closest('dialog') || document.body; for (let i = 0; i < 12; i++) { const d = document.createElement('i'), a = i / 12 * 6.28, l = 40 + Math.random() * 55; d.className = 'bit'; d.style.cssText = `left:${e.clientX - 5}px;top:${e.clientY - 5}px;background:${['#ffd400', '#6b2bff', '#cdbcff'][i % 3]};--x:${Math.cos(a) * l}px;--y:${Math.sin(a) * l}px`; box.append(d); setTimeout(() => d.remove(), 720); } });
// Back keeps the filters of the list you came from
$('.back')?.addEventListener('click', e => { try { const a = new URL(document.referrer), b = new URL(e.currentTarget.href); if (a.origin == b.origin && a.pathname == b.pathname && a.search && a.pathname != location.pathname && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); history.back(); } } catch { } });
// Numbers count up when a page opens
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) document.querySelectorAll('.kpi strong,.hero .fig').forEach(el => { if (el.children.length) return; const t = el.textContent, m = /[\d,]*\.?\d+/.exec(t); if (!m || m[0].length < 2 || /[a-z]{3}/i.test(t)) return; const x = +m[0].replace(/,/g, ''), d = (m[0].split('.')[1] || '').length, z = performance.now(), f = n => { const k = Math.min(1, Math.max(0, (n - z) / 700)); el.textContent = k < 1 ? t.slice(0, m.index) + (x * (1 - (1 - k) ** 3)).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) + t.slice(m.index + m[0].length) : t; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
$('#print')?.addEventListener('click', () => print());
document.querySelectorAll('[data-login]').forEach(b => b.onclick = () => { $('#email').value = b.dataset.login; $('#password').value = b.dataset.pass; b.form ? 0 : 0; $('#login').requestSubmit(); });

// Moving light trails behind the home page
const c = $('#sky'); if (c) {
  const x = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let W, H, id;
  const size = () => { const d = Math.min(devicePixelRatio, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  const L = Array.from({ length: 16 }, (_, i) => ({ y: .24 + i * .04, a: 22 + i * 5, s: .16 + (i % 5) * .035, p: i * .5, c: ['107,43,255', '176,140,255', '255,212,0'][i % 7 == 3 ? 2 : i % 2] }));
  const draw = T => { x.clearRect(0, 0, W, H); for (const l of L) { x.beginPath(); for (let i = 0; i <= W; i += 16) { const y = l.y * H + Math.sin(i / 230 + T * l.s + l.p) * l.a + Math.sin(i / 97 - T * l.s * 1.4) * l.a * .3; i ? x.lineTo(i, y) : x.moveTo(i, y); } const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, `rgba(${l.c},0)`); g.addColorStop(.6, `rgba(${l.c},.5)`); g.addColorStop(1, `rgba(${l.c},.05)`); x.strokeStyle = g; x.lineWidth = 1.6; x.stroke(); } };
  const loop = t => { draw(t / 1000); id = requestAnimationFrame(loop); }; size(); addEventListener('resize', () => { size(); draw(1); }); still ? draw(1) : loop(0);
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(id); if (!document.hidden && !still) id = requestAnimationFrame(loop); });
}
