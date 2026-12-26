(() => {
const C = window.Core, KEY = 'miq-weight-loss:v1';
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
/* These float above whichever dialog is open. park() brings them home before a dialog's contents are replaced. */
const FLOAT = [$('#toast'), $('#medal'), $('#fx')], park = () => document.body.append(...FLOAT), host = () => PL ? player : sheet.open ? sheet : document.body;
const view = $('#view'), nav = $('#nav'), sheet = $('#sheet');

/* ---------- state ---------- */
let S = load(), known = new Set(), PH = [], MP = { date: '', list: [] }, wtab = 'lib', week = C.monday(C.today()), tab = 'home', range = 30, ciDate = C.today(), shownKg = null, step = 0, draft = null, pending = null;
function load() {
  try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && r.v === 1) return Object.assign(C.blank(), r); } catch {}
  return C.blank();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch { toast('Could not save. Your browser is blocking storage or it is full.'); return false; }
  const fresh = earned().filter(m => !known.has(m.id)); fresh.forEach(m => known.add(m.id));
  if (fresh.length) medal(fresh.at(-1));
  return true;
}
/* Badge colour by kind: weight gold, workouts blue, challenges green, streaks red. */
const badge = id => `k-${/^(kg|target)/.test(id) ? 'gold' : id.startsWith('wo') ? 'blue' : id.startsWith('ch') ? 'green' : 'red'}`;
const earned = () => S.profile ? C.milestones(S, C.today()).filter(m => m.ok) : [];
const meet = () => { known = new Set(earned().map(m => m.id)); };
let medalT;
function medal(m) {
  const el = $('#medal'); el.innerHTML = `<span class="coin on ${badge(m.id)}">${m.mark}</span><span><small>Milestone</small><b>${m.label}</b></span>`;
  host().append(el); clearTimeout(medalT); medalT = setTimeout(() => { el.classList.add('on'); buzz([15, 60, 25]); medalT = setTimeout(() => el.classList.remove('on'), 4200); }, 700);
}
const U = () => S.settings.unit, W = kg => C.fmt(kg, U());
const day = d => S.days[d] || {};
const nice = (d, o = { day: 'numeric', month: 'short' }) => new Date(C.dayNum(d) * 864e5).toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
const dayName = d => d === C.today() ? 'Today' : d === C.addDays(C.today(), -1) ? 'Yesterday' : nice(d, { weekday: 'long', day: 'numeric', month: 'short' });

/* ---------- icons ---------- */
const P = {
  home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  scale: '<rect x="3.5" y="4" width="17" height="16" rx="4"/><path d="M8 11a4.5 4.5 0 0 1 8 0zM12 11l1.5-2.5"/>',
  check: '<rect x="5" y="4.5" width="14" height="16" rx="3"/><path d="M9 4.5h6M8.8 13l2.3 2.3 4.2-4.6"/>',
  user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.8 20c.8-3.8 3.6-5.6 7.200-5.600s6.400 1.800 7.200 5.600"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  drop: '<path d="M12 3.500c3.600 4.200 6 7.200 6 10.300a6 6 0 0 1-12 0c0-3.100 2.400-6.100 6-10.300z"/>',
  steps: '<path d="M8.500 4c1.800 0 2.700 1.900 2.500 4.200-.2 1.900-.6 3-.7 4.300H6.700C6.500 11 5.500 9.700 5.500 7.500 5.500 5.400 6.800 4 8.500 4zM6.900 15h3.300c0 1.600-.5 2.500-1.700 2.500S6.900 16.500 6.900 15zM15.800 7c1.700 0 2.800 1.400 2.800 3.500 0 2.100-.9 3.400-1.100 4.800h-3.600c-.1-1.200-.5-2.300-.6-4.100C13.200 9 14.100 7 15.800 7zM14 17.800h3.300c0 1.500-.5 2.500-1.600 2.500-1.200 0-1.700-1-1.700-2.500z"/>',
  moon: '<path d="M19.500 14.200A8 8 0 0 1 9.800 4.500a8 8 0 1 0 9.700 9.700z"/>',
  move: '<path d="M3 12h4l2.500-7 5 14 2.500-7h4"/>',
  left: '<path d="m14.500 5-7 7 7 7"/>', right: '<path d="m9.500 5 7 7-7 7"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
  tick: '<path d="m6 12.500 4 4 8-9"/>',
  save: '<path d="M12 4v11m-4.500-4L12 15.500 16.500 11M5 19.500h14"/>', share: '<circle cx="6.500" cy="12" r="2.500"/><circle cx="17" cy="6" r="2.500"/><circle cx="17" cy="18" r="2.500"/><path d="m8.800 10.800 6-3.500M8.800 13.200l6 3.500"/>', up: '<path d="M12 15.500V4.500M7.500 9 12 4.500 16.500 9M5 19.500h14"/>',
  flame: '<path d="M12 3.500c.5 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2.200-4.600.3 1.500 1 2.300 1.900 2.600-.4-3.500.2-6.500 1.400-8.500z"/>',
  gym: '<path d="M8 12h8M8 7.500v9M16 7.500v9M4.500 9.500v5M19.500 9.500v5"/>', trend: '<path d="m4 16 5.500-5.500 3.500 3.500L20 7M15 7h5v5"/>',
  meal: '<path d="M7 4v16M4.500 4v4.500a2.500 2.500 0 0 0 5 0V4M17 20v-6.500M17 13.500c-2 0-3-1.700-3-4.500s1.200-5 3-5z"/>', clock: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 3h5"/>',
  tape: '<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 8v3M11 8v4M15 8v3M19 8v0"/>', cam: '<path d="M4 8.500h3.500L9 6h6l1.500 2.500H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.500a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.500" r="3.300"/>',
  cal: '<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>',
  sound: '<path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
  alert: '<path d="M12 4 2.800 19.500h18.400zM12 10v4.500M12 17v.1"/>'
};
const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const face = n => { const m = ['M8 17c1.200-2.200 6.800-2.200 8 0', 'M8.500 16c1.500-1 5.500-1 7 0', 'M8.500 15.500h7', 'M8.500 14.500c1.500 1.400 5.500 1.400 7 0', 'M7.800 13.800c.8 4 7.600 4 8.400 0z'][n - 1];
  return `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9.500v.6M15 9.500v.6"/><path d="${m}"/></svg>`; };
const MOODS = ['Rough', 'Low', 'Okay', 'Good', 'Great'], ENERGY = ['Low', 'Medium', 'High'];

/* ---------- motion helpers ---------- */
function count(el, from, to, dec = 1, ms = 900) {
  if (!el) return;
  if (calm.matches || from === to) { el.textContent = to.toFixed(dec); return; }
  const t0 = performance.now();
  const f = t => { if (!el.isConnected) return; const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 4; el.textContent = (from + (to - from) * e).toFixed(dec); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
function burst(x, y, n = 40) {
  if (calm.matches) return;
  const c = $('#fx'), g = c.getContext('2d'), r = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * r; c.height = innerHeight * r; c.style.display = 'block';
  const col = ['#FF3B4E', '#FFC83D', '#4F93FF', '#3CCB7F', '#F4F6FB'];
  const ps = Array.from({ length: n }, (_, i) => { const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 8;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, w: 4 + Math.random() * 5, h: 2 + Math.random() * 3, r: a, s: (Math.random() - .5) * .3, c: col[i % col.length] }; });
  const run = burst.id = (burst.id || 0) + 1, t0 = performance.now(); let last = t0;
  (function f(t) {
    if (run !== burst.id) return;
    const k = Math.min(3, Math.max(0, (t - last) / 16.7)), age = (t - t0) / 1600; last = t;
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
    if (age >= 1) { c.style.display = 'none'; return; }
    for (const p of ps) { p.vy += .28 * k; p.vx *= .985 ** k; p.x += p.vx * k; p.y += p.vy * k; p.r += p.s * k;
      g.save(); g.globalAlpha = Math.min(1, (1 - age) * 2); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); }
    requestAnimationFrame(f);
  })(t0);
}
const burstAt = (el, n) => { const b = el.getBoundingClientRect(); burst(b.x + b.width / 2, b.y + b.height / 2, n); };
let toastT;
function toast(msg, label, fn) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${label ? `<button type="button">${esc(label)}</button>` : ''}`;
  if (label) $('button', t).onclick = () => { t.classList.remove('on'); fn(); };
  host().append(t);
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), label ? 7000 : 3500);
}

/* ---------- shared pieces ---------- */
/* The dial borrows from an analogue bathroom scale: 270 degrees of ticks with the arc showing progress. */
function dial(frac, inner) {
  const N = 54, ticks = Array.from({ length: N + 1 }, (_, i) => {
    const a = (135 + i * 270 / N) * Math.PI / 180, big = i % 9 === 0, r1 = big ? 119 : 123, c = Math.cos(a), s = Math.sin(a);
    return `<line x1="${(150 + c * r1).toFixed(1)}" y1="${(150 + s * r1).toFixed(1)}" x2="${(150 + c * 131).toFixed(1)}" y2="${(150 + s * 131).toFixed(1)}" class="${big ? 'big' : ''}" style="transition-delay:${i * 14}ms" data-on="${i / N <= frac && frac > 0 ? 1 : 0}"/>`; }).join('');
  const arc = 'M50.300 249.700A141 141 0 1 1 249.700 249.700';
  return `<div class="dial"><svg viewBox="0 0 300 268" aria-hidden="true"><path class="track" d="${arc}"/><path class="arc" d="${arc}" pathLength="100" data-to="${(frac * 100).toFixed(2)}"/>${ticks}</svg><div class="dial-in">${inner}</div></div>`;
}
function playDial() {
  const a = $('.arc'); if (!a) return;
  const go = () => { a.style.strokeDasharray = `${a.dataset.to} 200`; a.style.opacity = +a.dataset.to > 0 ? 1 : 0; $$('.dial line').forEach(l => l.classList.toggle('on', l.dataset.on === '1')); };
  calm.matches ? go() : requestAnimationFrame(() => requestAnimationFrame(go));
}
const RANGES = [[7, '7D'], [30, '30D'], [90, '3M'], [0, 'All']];
const chartCard = () => `<section class="card chart-card"><div class="row"><h2>Weight trend</h2><div class="seg small" role="group" aria-label="Chart range">${RANGES.map(([d, l]) => `<button type="button" data-act="range" data-v="${d}" aria-pressed="${range === d}">${l}</button>`).join('')}</div></div><div id="chart"></div></section>`;
function drawChart() {
  const box = $('#chart'); if (!box) return;
  const pts = C.inRange(S.weights, range, C.today());
  if (pts.length < 2) {
    const older = S.weights.length > 1, log = '<button type="button" class="btn" data-act="add">Log weight</button>';
    box.innerHTML = ghost(older ? 'Not enough entries in this period to draw a line.' : S.weights.length ? `First entry saved: ${W(S.weights[0].kg)} ${U()}. Your line starts with the next one.` : 'Log your weight twice and your line starts here.', older ? '<button type="button" class="btn ghost" data-act="range" data-v="0">Show all entries</button>' : log); return;
  }
  const w = Math.max(260, box.clientWidth), h = 190, L = 40, R = 14, T = 16, B = 26;
  const v = pts.map(p => C.toUnit(p.kg, U())); let lo = Math.min(...v), hi = Math.max(...v);
  const gap = Math.max(.5, (hi - lo) * .18); lo -= gap; hi += gap;
  const tk = S.profile.goal === 'lose' ? C.toUnit(S.profile.targetKg, U()) : null;
  const near = tk !== null && tk > lo - (hi - lo) * .6 && tk < hi; if (near && tk <= lo) lo = tk - gap * .4;
  const d0 = C.dayNum(pts[0].date), d1 = C.dayNum(pts.at(-1).date);
  const X = i => d1 === d0 ? (L + w - R) / 2 : L + (C.dayNum(pts[i].date) - d0) / (d1 - d0) * (w - L - R), Y = n => T + (hi - n) / (hi - lo) * (h - T - B);
  const line = pts.map((_, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v[i]).toFixed(1)}`).join('');
  const grid = [hi - (hi - lo) * .08, (hi + lo) / 2, lo + (hi - lo) * .08].map(n => `<line class="grid" x1="${L}" x2="${w - R}" y1="${Y(n)}" y2="${Y(n)}"/><text x="${L - 8}" y="${Y(n) + 4}" text-anchor="end">${n.toFixed(1)}</text>`).join('');
  const last = pts.length - 1;
  box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Weight from ${W(pts[0].kg)} to ${W(pts[last].kg)} ${U()}, ${nice(pts[0].date)} to ${nice(pts[last].date)}">
    <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF3B4E" stop-opacity=".3"/><stop offset="1" stop-color="#FF3B4E" stop-opacity="0"/></linearGradient></defs>
    ${grid}${near ? `<line class="goal" x1="${L}" x2="${w - R}" y1="${Y(tk)}" y2="${Y(tk)}"/><text x="${L + 4}" y="${Y(tk) - 6}">Target ${tk.toFixed(1)}</text>` : ''}
    ${last ? `<path class="area" d="${line}L${X(last)} ${h - B}L${X(0)} ${h - B}Z"/><path class="line" pathLength="1" d="${line}"/>` : ''}
    <line class="scrub" y1="${T}" y2="${h - B}" hidden/><circle class="dot" cx="${X(last)}" cy="${Y(v[last])}" r="5"/>
    <text x="${last ? L : X(0)}" y="${h - 6}" ${last ? '' : 'text-anchor="middle"'}>${nice(pts[0].date)}</text>${last ? `<text x="${w - R}" y="${h - 6}" text-anchor="end">${nice(pts[last].date)}</text>` : ''}</svg>
    <p class="read" aria-hidden="true"><b>${v[last].toFixed(1)}</b> ${U()} · ${nice(pts[last].date)}</p>`;
  const svg = $('svg', box), dot = $('.dot', box), scrub = $('.scrub', box), read = $('.read', box);
  const at = e => { const x = (e.clientX - svg.getBoundingClientRect().left) * w / svg.clientWidth; let b = 0; pts.forEach((_, i) => { if (Math.abs(X(i) - x) < Math.abs(X(b) - x)) b = i; });
    dot.setAttribute('cx', X(b)); dot.setAttribute('cy', Y(v[b])); scrub.setAttribute('x1', X(b)); scrub.setAttribute('x2', X(b)); scrub.removeAttribute('hidden');
    if (at.b !== b) { if (at.b !== undefined) buzz(4); at.b = b; } read.innerHTML = `<b>${v[b].toFixed(1)}</b> ${U()} · ${nice(pts[b].date)}`; };
  svg.onpointerdown = svg.onpointermove = at;
  svg.onpointerleave = () => scrub.setAttribute('hidden', '');
}

/* ---------- screens ---------- */
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const waterPct = d => Math.min(100, (day(d).water || 0) / S.settings.waterGoal * 100);
const litres = ml => (ml / 1000).toFixed(2).replace(/0$/, '');
const cap = s => s[0].toUpperCase() + s.slice(1), backBtn = to => `<button type="button" class="icon" data-act="tab" data-v="${to}" aria-label="Back">${I('left')}</button>`;
let openMeal = '';
const num = n => (+n.toFixed(1)).toLocaleString('en');
const myBelt = () => C.belt(C.streak(S, C.today()).best);
const HI = { ready: ['Ready when you are.', 'Pick one thing and start.'], rest: ['Well rested.', 'Good sleep counts too.'], kick: ['Strong work today.', 'That one landed!'], proud: ['All done for today!', 'Enjoy the rest of your day.'] };
function poseNow() {
  const t = C.today(), pl = C.plan(S, t);
  return pl.every(x => x.done) ? 'proud' : pl.find(x => x.id === 'ch').done || S.workouts.some(w => w.date === t) || C.exerciseMin(S, t) >= 20 ? 'kick' : day(t).sleep ? 'rest' : 'ready';
}
function sceneView(pose = poseNow(), alt = 0) {
  const k = C.streak(S, C.today()), b = C.belt(k.best);
  return `<div class="scene" id="scene"><div class="say"><h2>${HI[pose][alt]}</h2><p class="streak">${I('flame')}${k.now}-day streak</p><p class="belt"><i style="background:${b.color}"></i>${b.name} belt</p><p class="hint">${b.next ? `${b.next} belt at a ${b.at}-day streak` : 'Top belt reached'}</p></div><button type="button" class="hero-btn" data-act="poke" aria-label="Say hello">${Art.scene(pose, b.color)}</button></div>`;
}
const PCOLOR = { weigh: 'gold', ch: 'red', water: 'blue', move: 'green', sleep: 'green' };
const PICON = { weigh: 'scale', ch: 'flame', water: 'drop', move: 'move', sleep: 'moon' };
function planCard() {
  const t = C.today(), pl = C.plan(S, t), n = pl.filter(x => x.done).length, a = C.activeDays(S), m = C.monday(t);
  const row = x => {
    const sub = x.id === 'ch' ? `Challenge${x.goal > 1 || x.step ? ` · ${x.kind === 'water' ? `${litres(x.n)} / ${litres(x.goal)} L` : `${num(Math.min(x.n, x.goal))} / ${num(x.goal)} ${x.unit}`}` : ''}` : x.id === 'water' ? `${litres(x.n)} / ${litres(x.goal)} L` : x.id === 'move' ? `${x.n} / 20 min` : x.id === 'weigh' ? (x.done ? `${W(C.currentKg(S))} ${U()}` : S.weights.length ? `Last: ${nice(C.latest(S).date)}` : 'First entry') : x.done ? `${day(t).sleep} hours` : 'How long did you sleep?';
    const btn = (act, v, l, ic = 'plus', cls = '') => `<button type="button" class="icon ${cls}" data-act="${act}" data-v="${v}" aria-label="${l}">${I(ic)}</button>`;
    const water = x.id === 'water' || x.kind === 'water';
    const act = water ? btn('p-water', 250, 'Add 250 ml of water') : x.step ? (x.n ? btn('ch', -x.step, `Take back ${x.step} ${x.unit}`, 'minus') : '') + (x.done ? '' : btn('ch', x.step, `Add ${x.step} ${x.unit}`)) : x.done ? '' : x.id === 'weigh' ? btn('add', '', 'Log weight') : x.id === 'move' || x.kind === 'move' ? btn('p-train', '', 'Choose a session', 'right') : btn('p-check', x.id === 'sleep' ? 'sleep' : { steps: 'steps', sleep: 'sleep', note: 'note', meals: 'meals' }[x.kind], 'Open check-in', 'right');
    const p = Math.min(1, x.n / x.goal);
    return `<li class="k-${PCOLOR[x.id]} ${x.done ? 'done' : ''}" data-task="${x.id}"><span class="ring"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle cx="24" cy="24" r="21" pathLength="100" class="p" style="stroke-dasharray:${(p * 100).toFixed(1)} 200;opacity:${p ? 1 : 0}"/></svg>${I(x.done ? 'tick' : PICON[x.id])}</span><span class="t"><b>${x.text}</b><em>${sub}</em><span class="sr">${x.done ? 'Done' : ''}</span></span>${act}</li>`;
  };
  return `<section class="card plan" id="plan"><div class="row"><h2>Today's plan</h2><span class="hint">${n} of ${pl.length} done</span></div><ul>${pl.map(row).join('')}</ul>
    <div class="week" aria-hidden="true">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => { const d = C.addDays(m, i); return `<span class="${a.has(d) ? 'on' : ''} ${d === t ? 'now' : ''}"><i>${a.has(d) ? I('tick') : ''}</i>${l}</span>`; }).join('')}</div></section>`;
}
/* Updates the plan and the character in place, so the rest of Home does not replay its animations. */
function refreshHome() {
  if (!$('#plan')) return;
  const was = {}, focus = document.activeElement?.closest?.('[data-task]')?.dataset.task; $$('[data-task]').forEach(l => { was[l.dataset.task] = [$('.p', l).style.strokeDasharray, l.classList.contains('done')]; });
  const pose = $('.fighter').classList[1]; $('#plan').outerHTML = planCard(); if (pose !== poseNow() || !$('#scene .streak').textContent.startsWith(C.streak(S, C.today()).now + '-')) $('#scene').outerHTML = sceneView();
  for (const l of $$('[data-task]')) { const o = was[l.dataset.task], p = $('.p', l); if (!o) continue;
    if (!calm.matches && o[0] !== p.style.strokeDasharray) p.animate([{ strokeDasharray: o[0], opacity: 1 }, { strokeDasharray: p.style.strokeDasharray, opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (!o[1] && l.classList.contains('done')) { l.classList.add('fresh'); burstAt($('.ring', l), 26); } }
  if (focus) ($(`[data-task=${focus}] button:last-child`) || $('#plan')).focus?.({ preventScroll: true });
}
const ghost = (msg, btn) => `<div class="sample"><svg viewBox="0 0 320 170" preserveAspectRatio="none" aria-hidden="true"><path d="M10 28 60 46 110 40 160 74 210 88 260 116 310 132V170H10Z" fill="#FF3B4E" fill-opacity=".07"/><path d="M10 28 60 46 110 40 160 74 210 88 260 116 310 132" fill="none" stroke="#FF3B4E" stroke-opacity=".38" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><span class="tag">Example</span><div><p>${msg}</p>${btn}</div></div>`;
const blankArt = (art, title, text, btns = '') => `<div class="blank">${art}<h3>${title}</h3><p>${text}</p>${btns}</div>`;
/* One ray for every 5 minutes, so a full sun is an hour. */
const sunArt = min => `<svg class="sunny" viewBox="0 0 100 100" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<path d="M50 5v13" transform="rotate(${i * 30} 50 50)" class="${i < Math.round(min / 5) ? 'on' : ''}"/>`).join('')}<circle cx="50" cy="50" r="24"/></svg>`;
const VIEWS = {
  training() {
    const m = C.monday(C.today()), wk = C.weekStats(S, m), list = [...S.workouts].sort((x, y) => x.date < y.date ? 1 : x.date > y.date ? -1 : 0);
    const head = `<header class="top"><div><h1>Training</h1><p>${wk.workouts} ${wk.workouts === 1 ? 'workout' : 'workouts'} this week</p></div>${wtab === 'log' ? `<button type="button" class="btn" data-act="workout">${I('plus')}Workout</button>` : ''}</header><div class="seg full" role="group" aria-label="Training view">${[['lib', 'Library'], ['log', 'History'], ['gym', 'Gym'], ['timer', 'Timer']].map(([k, l]) => `<button type="button" data-act="wtab" data-v="${k}" aria-pressed="${wtab === k}">${l}</button>`).join('')}</div>`;
    if (wtab === 'timer') return head + timerView();
    if (wtab === 'lib') return head + libraryView();
    if (wtab === 'gym') return head + gymView();
    return head + `<section class="card"><h2>This week</h2>${bars(wk)}</section>
      <h2 class="out">History</h2>${list.length ? `<ul class="card list">${list.map(w => `<li><button type="button" data-act="ed-workout" data-v="${w.id}"><span><b>${esc(w.name || w.type)}</b><em>${nice(w.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}${w.name ? ` · ${w.type}` : ''}${w.ex.length ? ` · ${w.ex.length} ${w.ex.length === 1 ? 'exercise' : 'exercises'}` : ''}</em></span><span class="num">${w.min}<small>${w.km ? `min · ${num(w.km)} km` : 'min'}</small></span></button></li>`).join('')}</ul>` : `<div class="card">${blankArt(Art.bag(myBelt().color), 'Your first session starts here', 'Follow one from the library, or log one you have done.', '<div class="pair"><button type="button" class="btn grow" data-act="wtab" data-v="lib">Open library</button><button type="button" class="btn ghost grow" data-act="workout">Log a workout</button></div>')}</div>`}`;
  },
  progress() {
    const ms = C.milestones(S, C.today()), got = ms.filter(m => m.ok).length, M = S.measures, first = M[0], last = M.at(-1);
    const link = (v, ic, t, s) => `<button type="button" class="card go" data-act="tab" data-v="${v}">${I(ic)}<span><b>${t}</b><em>${s}</em></span>${I('right')}</button>`;
    const latest = k => M.filter(x => x[k]).at(-1)?.[k], start = k => M.find(x => x[k])?.[k];
    return `<header class="top"><div><h1>Progress</h1><p>See how far you have come</p></div></header>
      ${link('weight', 'scale', 'Weight history', `${W(C.currentKg(S))} ${U()} now, ${S.weights.length} ${S.weights.length === 1 ? 'entry' : 'entries'}`)}
      ${link('review', 'cal', 'Weekly review', 'Your week in numbers, and what comes next')}
      <button type="button" class="card go" data-act="share">${I('share')}<span><b>Share my progress</b><em>Make a picture to send or post</em></span>${I('right')}</button>
      <section class="card"><div class="row"><h2>Milestones</h2><span class="hint">${got} of ${ms.length}</span></div><ul class="coins">${ms.map(m => `<li class="${m.ok ? 'on' : ''}"><span class="coin ${badge(m.id)} ${m.ok ? 'on' : ''}">${m.mark}</span>${m.label}<span class="sr">${m.ok ? ', earned' : ', not yet'}</span></li>`).join('')}</ul></section>
      <section class="card"><div class="row"><h2>Before and after</h2><button type="button" class="btn ghost" data-act="photo">${I('cam')}Add photo</button></div>${photoView()}</section>
      <section class="card"><div class="row"><h2>Measurements</h2><button type="button" class="btn ghost" data-act="measure">${I('plus')}Add</button></div>${M.length ? `<dl class="parts">${C.PARTS.filter(latest).map(k => { const df = latest(k) - start(k); return `<div><dt>${cap(k)}</dt><dd>${num(latest(k))}<small>cm</small></dd><span class="hint">${Math.abs(df) < .05 ? (M.filter(x => x[k]).length > 1 ? 'no change' : 'first entry') : `${df > 0 ? '▲' : '▼'} ${num(Math.abs(df))} since ${nice(M.find(x => x[k]).date)}`}</span></div>`; }).join('')}</dl><div class="chips">${[...M].reverse().map(x => `<button type="button" data-act="ed-measure" data-v="${x.date}">${nice(x.date, { day: 'numeric', month: 'short', year: '2-digit' })}</button>`).join('')}</div>` : blankArt(Art.tape(myBelt().color), 'The scale is not the whole story', 'Weight can stay the same while your shape changes. Once a month is enough.')}</section>`;
  },
  review() {
    const w = C.weekStats(S, week), r = S.reviews[week] || {}, now = C.monday(C.today()), ch = w.to !== null ? w.to - w.from : null;
    const box = (a, b, c = '') => `<div><dt>${a}</dt><dd>${b}<small>${c}</small></dd></div>`;
    return `<header class="top">${backBtn('progress')}<div class="grow"><h1>Weekly review</h1><p>Look back, then pick one next step</p></div></header>
      <div class="datebar"><button type="button" class="icon" data-act="week" data-v="-7" aria-label="Previous week">${I('left')}</button><b>${week === now ? 'This week' : `${nice(week)} – ${nice(C.addDays(week, 6))}`}</b><button type="button" class="icon" data-act="week" data-v="7" aria-label="Next week" ${week >= now ? 'disabled' : ''}>${I('right')}</button></div>
      ${w.active ? '' : `<section class="card">${blankArt(Art.rest(myBelt().color), week === now ? 'A fresh week' : 'A quiet week', week === now ? 'Log anything today and your week starts to fill in.' : 'Nothing was logged. That happens.')}</section>`}
      <section class="card" ${w.active ? '' : 'hidden'}><dl class="stats six">${box('Weight', w.to === null ? '–' : W(w.to), w.to === null ? '' : U())}${box('Change', ch === null ? '–' : (ch > .049 ? '+' : '') + W(ch), ch === null ? '' : U())}${box('Days logged', w.active, '/ 7')}${box('Workouts', w.workouts)}${box('Avg water', w.water ? litres(w.water) : '–', w.water ? 'L' : '')}${box('Avg sleep', w.sleep ? num(w.sleep) : '–', w.sleep ? 'h' : '')}</dl>${w.sun ? `<p class="sun-w k-gold">${I('sun')}Sunning <b>${w.sun} min</b></p>` : ''}</section>
      <section class="card" ${w.active ? '' : 'hidden'}><h2>Exercise</h2>${bars(w)}</section>
      <section class="card form">${[['well', 'What went well?', 'One win from this week'], ['improve', 'What would you do differently?', 'One thing to adjust'], ['next', 'Your goal for next week', 'Small and specific']].map(([k, l, p]) => `<label>${l}<textarea data-rev="${k}" rows="2" maxlength="1000" placeholder="${p}">${esc(r[k])}</textarea></label>`).join('')}<p class="hint">Saves as you type.</p></section>`;
  },
  home() {
    const p = S.profile, t = C.today(), kg = C.currentKg(S), lose = p.goal === 'lose';
    const wk = C.weekCheckins(S, t), frac = lose ? C.lossProgress(S) : wk / 7, left = lose ? Math.max(0, kg - p.targetKg) : 0;
    const change = kg - p.startKg;
    const hero = `<p class="huge"><span id="kg">${W(shownKg ?? p.startKg)}</span></p><p class="lbl">${U()}</p>`;
    const stats = lose ? [['Start', W(p.startKg)], ['Target', W(p.targetKg)], ['To go', W(left)]] : [['Start', W(p.startKg)], ['Change', (change > .049 ? '+' : '') + W(change)], ['Goal', p.goal === 'maintain' ? 'Maintain' : 'Fitness']];
    return `<header class="top"><div><h1>${greeting()}${p.name ? `, ${esc(p.name)}` : ''}</h1><p>${nice(t, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div><button type="button" class="icon" data-act="tab" data-v="profile" aria-label="Profile and settings">${I('user')}</button></header>
      <section class="card hero">${sceneView()}<div class="weigh">${dial(frac, hero)}<div><p class="sub">${lose ? (left ? (S.weights.length < 2 ? 'Day one' : `${Math.round(frac * 100)}% of the way`) : 'Target reached') : `${wk} of the last 7 days logged`}</p><dl>${stats.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div></section>
      ${planCard()}
      ${C.backupDue(S, t) ? `<section class="card note">${I('save')}<p>${S.lastBackup ? 'It has been a week since your last backup.' : 'Your records exist only on this phone.'}</p><button type="button" class="btn ghost" data-act="backup">Back up</button></section>` : ''}
      ${chartCard()}`;
  },
  weight() {
    const p = S.profile, kg = C.currentKg(S), list = C.sorted(S.weights).reverse(), b = C.bmi(kg, p.height), ch = kg - p.startKg;
    return `<header class="top">${backBtn('progress')}<div class="grow"><h1>Weight</h1><p>${list.length} ${list.length === 1 ? 'entry' : 'entries'}</p></div><button type="button" class="btn" data-act="add">${I('plus')}Log weight</button></header>
      <section class="card"><dl class="stats flat"><div><dt>Current</dt><dd>${W(kg)}</dd></div><div><dt>Since start</dt><dd>${ch > .049 ? '+' : ''}${W(ch)}</dd></div><div><dt>BMI</dt><dd>${b.toFixed(1)}</dd></div></dl><p class="hint">The healthy BMI range for adults is 18.5 to 24.9. It does not account for muscle.</p></section>
      ${chartCard()}
      <h2 class="out">History</h2>${list.length ? `<ul class="card list">${list.map((w, i) => { const pr = list[i + 1], df = pr ? w.kg - pr.kg : 0;
        return `<li><button type="button" data-act="edit" data-v="${w.date}"><span><b>${nice(w.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</b>${w.note ? `<em>${esc(w.note)}</em>` : ''}</span><span class="num">${W(w.kg)}<small>${pr ? (Math.abs(df) < .05 ? 'same' : `${df > 0 ? '▲' : '▼'} ${W(Math.abs(df))}`) : 'first'}</small></span></button></li>`; }).join('')}</ul>` : `<div class="card empty"><p>Your entries will appear here.</p><button type="button" class="btn" data-act="add">Log weight</button></div>`}`;
  },
  checkin() {
    const d = day(ciDate), t = C.today();
    return `<header class="top"><div><h1>Check-in</h1><p>Saves as you go</p></div></header>
      <div class="datebar"><button type="button" class="icon" data-act="day" data-v="-1" aria-label="Previous day">${I('left')}</button><b>${dayName(ciDate)}</b><button type="button" class="icon" data-act="day" data-v="1" aria-label="Next day" ${ciDate >= t ? 'disabled' : ''}>${I('right')}</button></div>
      <section class="card water k-blue"><div class="glass" aria-hidden="true"><div class="fill" id="fill" style="--l:0%"><i></i><i></i></div></div>
        <div class="w-body"><h2>Water</h2><p class="mid"><span id="ml">${litres(d.water || 0)}</span><small>/ ${litres(S.settings.waterGoal)} L</small></p><div class="pair"><button type="button" class="icon" data-act="water" data-v="-250" aria-label="Remove 250 ml">${I('minus')}</button><button type="button" class="btn grow" data-act="water" data-v="250">${I('plus')}250 ml</button></div></div></section>
      <section class="card water k-gold" id="sun" tabindex="-1">${sunArt(d.sun || 0)}<div class="w-body"><h2>Sunning</h2><p class="mid"><span id="sunv">${d.sun || 0}</span><small>min</small></p><div class="pair"><button type="button" class="icon" data-act="sun" data-v="-5" aria-label="Remove 5 minutes">${I('minus')}</button><button type="button" class="btn grow" data-act="sun" data-v="5">${I('plus')}5 min</button></div></div><p class="hint">The sun is strongest from about 10 am to 4 pm. Go earlier or later, and protect your skin.</p></section>
      <section class="card two"><label>Steps<input id="steps" type="number" inputmode="numeric" min="0" max="100000" step="1" placeholder="0" value="${d.steps || ''}"></label><label>${C.exerciseMin(S, ciDate) > (d.exercise || 0) ? 'Other exercise (min)' : 'Exercise (min)'}<input id="exercise" type="number" inputmode="numeric" min="0" max="1440" step="1" placeholder="0" value="${d.exercise || ''}"></label>${C.exerciseMin(S, ciDate) > (d.exercise || 0) ? `<p class="hint span">Your workouts that day already add ${C.exerciseMin(S, ciDate) - (d.exercise || 0)} min.</p>` : ''}</section>
      <section class="card"><div class="row"><h2><label for="sleep">Sleep</label></h2><p class="mid s" id="sleepv">${d.sleep ? `${d.sleep}<small>hours</small>` : '<small>Not set</small>'}</p></div><input id="sleep" type="range" min="0" max="14" step="0.5" value="${d.sleep || 0}" style="--p:${(d.sleep || 0) / 14}"></section>
      <section class="card"><h2>Mood</h2><div class="opts faces" role="group" aria-label="Mood">${MOODS.map((m, i) => `<button type="button" data-act="pick" data-k="mood" data-v="${i + 1}" aria-pressed="${d.mood === i + 1}">${face(i + 1)}<span>${m}</span></button>`).join('')}</div>
        <h2 class="gap">Energy</h2><div class="opts" role="group" aria-label="Energy">${ENERGY.map((m, i) => `<button type="button" data-act="pick" data-k="energy" data-v="${i + 1}" aria-pressed="${d.energy === i + 1}">${m}</button>`).join('')}</div></section>
      <section class="card meals"><h2>Meals</h2>${C.MEALS.map(m => { const x = d.meals?.[m] || {}; return `<details name="meal" ${openMeal === m ? 'open' : ''}><summary><b>${cap(m)}</b><span class="m-r"><i data-thumb="${m}"></i><span data-sum="${m}">${esc(mealSum(x))}</span></span></summary><div class="meal"><label>What did you eat?<input data-meal="${m}" data-f="text" maxlength="300" value="${esc(x.text)}"></label><label>Calories (optional)<input data-meal="${m}" data-f="kcal" type="number" inputmode="numeric" min="1" max="10000" value="${x.kcal || ''}"></label><div class="mpics" data-pics="${m}"></div></div></details>`; }).join('')}</section>
      <section class="card"><label>Note<textarea id="note" rows="3" maxlength="1000" placeholder="How did the day go?">${esc(d.note)}</textarea></label></section>`;
  },
  profile() {
    const p = S.profile, s = S.settings;
    return `<header class="top">${backBtn('home')}<div class="grow"><h1>Profile</h1><p>Stored only on this device</p></div></header>
      <form class="card form" id="pform" novalidate>${profileFields({ ...p, unit: U() })}${goalFields({ ...p, unit: U() })}<p class="err" role="alert"></p><button class="btn wide">Save changes</button></form>
      <section class="card form"><h2>Units and daily goals</h2><div class="row"><span>Weight unit</span><div class="seg" role="group" aria-label="Weight unit">${['kg', 'lb'].map(u => `<button type="button" data-act="unit" data-v="${u}" aria-pressed="${U() === u}">${u}</button>`).join('')}</div></div>
        <div class="two"><label>Water (L)<input id="waterGoal" type="number" inputmode="decimal" step="0.25" min="0.25" max="10" value="${s.waterGoal / 1000}"></label><label>Steps<input id="stepGoal" type="number" inputmode="numeric" step="500" min="500" max="100000" value="${s.stepGoal}"></label></div></section>
      <section class="card"><h2>What do you enjoy?</h2><p class="hint">This shapes your daily challenges and workout list.</p>${likeChips(p.likes || [])}</section>
      <section class="card form"><h2>Your data</h2><p class="hint">${S.lastBackup ? `Last backup: ${nice(S.lastBackup, { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'No backup yet.'} Clearing browser data or changing phones removes your records, so keep a backup file somewhere safe. Photos are included in the file.</p>
        <button type="button" class="btn wide" data-act="backup">${I('save')}Back up now</button><button type="button" class="btn ghost wide" data-act="restore">${I('up')}Restore from a backup</button><button type="button" class="btn text wide" data-act="wipe">Delete all my data</button></section>
      <p class="hint center">This app records your progress. It does not give medical advice.</p>`;
  }
};
const likeChips = l => `<div class="chips wrap" role="group" aria-label="Activities you enjoy">${C.TYPES.slice(0, -1).map(t => `<button type="button" data-act="like" data-v="${t}" aria-pressed="${l.includes(t)}">${t}</button>`).join('')}</div>`;
const val = (kg, u) => kg ? +C.toUnit(kg, u).toFixed(1) : '';
const profileFields = p => `<label>Name<input name="name" maxlength="40" autocomplete="given-name" value="${esc(p.name)}"></label>
  <div class="two"><label>Height (cm)<input name="height" type="number" inputmode="decimal" step="any" value="${p.height || ''}"></label><label>Date started<input name="startDate" type="date" max="${C.today()}" value="${p.startDate || C.today()}"></label></div>
  <label>Starting weight (${p.unit})<input name="start" type="number" inputmode="decimal" step="any" value="${val(p.startKg, p.unit)}"></label>`;
const goalFields = p => `<fieldset><legend>Goal</legend><div class="opts col">${[['lose', 'Lose weight'], ['maintain', 'Maintain weight'], ['fitness', 'Improve fitness']].map(([k, l]) => `<label class="opt"><input type="radio" name="goal" value="${k}" ${p.goal === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
  <label class="target" ${p.goal === 'lose' ? '' : 'hidden'}>Target weight (${p.unit})<input name="target" type="number" inputmode="decimal" step="any" value="${val(p.targetKg, p.unit)}"></label><p class="hint warn" id="low" hidden></p>`;

function readProfile(f, u, prev = {}) {
  const x = new FormData(f), n = k => parseFloat(x.get(k)), rng = `${C.fmt(C.LIMITS.kg[0], u)} and ${C.fmt(C.LIMITS.kg[1], u)} ${u}`, p = {};
  /* An untouched field keeps its exact stored kilograms, so lb rounding never drifts. */
  const kg = (k, old) => old && n(k) === val(old, u) ? old : C.toKg(n(k), u);
  if (x.has('height')) {
    p.name = x.get('name').trim(); p.height = n('height'); p.startDate = x.get('startDate'); p.startKg = kg('start', prev.startKg);
    if (!C.within(p.height, C.LIMITS.height)) return { error: 'Enter a height between 100 and 230 cm.', at: 'height' };
    if (!C.isDate(p.startDate) || p.startDate > C.today()) return { error: 'Choose a start date that is not in the future.', at: 'startDate' };
    if (!C.within(p.startKg, C.LIMITS.kg)) return { error: `Enter a starting weight between ${rng}.`, at: 'start' };
    if (x.has('current')) { p.currentKg = kg('current', prev.currentKg); if (!C.within(p.currentKg, C.LIMITS.kg)) return { error: `Enter a current weight between ${rng}.`, at: 'current' }; }
  }
  if (x.has('goal')) {
    p.goal = x.get('goal'); p.targetKg = null; const start = p.startKg ?? prev.startKg;
    if (p.goal === 'lose') { p.targetKg = kg('target', prev.targetKg);
      if (!C.within(p.targetKg, C.LIMITS.kg)) return { error: `Enter a target weight between ${rng}.`, at: 'target' };
      if (p.targetKg >= start) return { error: `Your target must be lower than your starting weight of ${C.fmt(start, u)} ${u}.`, at: 'target' }; }
  } else if (f.id !== 'pform' && !p.height) return { error: 'Choose a goal.' };
  return { p };
}
function showErr(f, r) { $('.err', f).textContent = r.error; const el = r.at && f.elements[r.at]; if (el) el.focus(); buzz([20, 40, 20]); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
function lowCheck(f, height, u) {
  const el = $('#low', f); if (!el) return;
  const goal = new FormData(f).get('goal'), t = C.toKg(parseFloat(f.elements.target.value), u), min = C.healthyMinKg(height);
  $('.target', f).hidden = goal !== 'lose';
  const low = goal === 'lose' && t >= 25 && t < min; el.hidden = !low;
  if (low) el.innerHTML = `${I('alert')}<span>This is below the healthy adult range for your height, which starts at about ${C.fmt(min, u)} ${u}. Please talk to a doctor before aiming for it.</span>`;
}

/* ---------- setup ---------- */
const LEVELS = [['Mostly sitting', 'Desk work, short walks', 5000], ['Lightly active', 'On your feet some of the day', 7000], ['Moderately active', 'Regular exercise', 8000], ['Very active', 'Training most days', 10000]];
function onboard() {
  nav.hidden = true; draft ??= { unit: 'kg', goal: 'lose', startDate: C.today(), likes: [], level: 1 };
  const back = `<button type="button" class="icon" data-act="ob-back" aria-label="Back">${I('left')}</button><div class="prog" aria-label="Step ${step} of 4">${[1, 2, 3, 4].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  const cur = draft.currentKg ?? draft.startKg;
  view.className = 'ob';
  view.innerHTML = [
    () => `<div class="welcome"><div class="logo"><span>MIQ</span></div><h1>MIQ Weight Loss Journey</h1><p>Discipline. Healthier you. Stronger tomorrow.</p></div><div class="foot"><button type="button" class="btn wide big" data-act="ob-next">Start my journey</button><button type="button" class="btn text wide" data-act="restore">I have a backup file</button></div>`,
    () => `<div class="ob-top">${back}</div><h1>Your details</h1><p class="lead">Nothing you enter leaves this device.</p><form id="obform" class="form" novalidate><div class="row"><span>Weight unit</span><div class="seg" role="group" aria-label="Weight unit">${['kg', 'lb'].map(u => `<button type="button" data-act="ob-unit" data-v="${u}" aria-pressed="${draft.unit === u}">${u}</button>`).join('')}</div></div>${profileFields(draft)}<label>Current weight (${draft.unit})<input name="current" type="number" inputmode="decimal" step="any" value="${val(cur, draft.unit)}"></label><p class="err" role="alert"></p><button class="btn wide big">Continue</button></form>`,
    () => `<div class="ob-top">${back}</div><h1>What are you aiming for?</h1><p class="lead">You can change this later.</p><form id="obform" class="form" novalidate>${goalFields(draft)}<p class="err" role="alert"></p><button class="btn wide big">Continue</button></form>`,
    () => `<div class="ob-top">${back}</div><h1>How active are you?</h1><p class="lead">This sets your first daily step goal.</p><div class="opts col lv">${LEVELS.map(([l, d, n], i) => `<button type="button" data-act="level" data-v="${i}" aria-pressed="${draft.level === i}"><span><b>${l}</b><em>${d}</em></span><span class="num">${n.toLocaleString('en')}</span></button>`).join('')}</div><h2>What do you enjoy?</h2>${likeChips(draft.likes)}<button type="button" class="btn wide big" data-act="ob-next3">Continue</button>`,
    () => `<div class="ob-top">${back}</div>${dial(draft.goal === 'lose' ? Math.max(0, Math.min(1, (draft.startKg - draft.currentKg) / (draft.startKg - draft.targetKg))) : 0, `<p class="lbl">Today</p><p class="huge">${C.fmt(draft.currentKg, draft.unit)}<small>${draft.unit}</small></p><p class="sub">${draft.goal === 'lose' ? `Target ${C.fmt(draft.targetKg, draft.unit)}` : draft.goal === 'maintain' ? 'Maintain weight' : 'Improve fitness'}</p>`)}<div class="center"><h1>Your journey starts today</h1><p class="lead">Log your weight and check in. One day at a time.</p></div><div class="foot"><button type="button" class="btn wide big" data-act="ob-done">Open my dashboard</button></div>`
  ][step]();
  const f = $('#obform'); if (f && step === 2) lowCheck(f, draft.height, draft.unit);
  playDial(); scrollTo(0, 0);
}
function finish() {
  const { unit, currentKg, ...p } = draft;
  S = C.blank(); S.settings.unit = unit;
  S.profile = { name: p.name, height: p.height, startKg: p.startKg, targetKg: p.targetKg, startDate: p.startDate, goal: p.goal, likes: p.likes };
  S.settings.stepGoal = LEVELS[p.level][2];
  if (p.startDate < C.today()) C.putWeight(S, { date: p.startDate, kg: p.startKg, note: '' });
  C.putWeight(S, { date: C.today(), kg: currentKg, note: '' });
  if (p.goal === 'lose' && currentKg <= p.targetKg) S.reached = p.targetKg;
  meet(); if (!save()) return;
  draft = null; step = 0; tab = 'home'; navigator.storage?.persist?.().catch(() => {});
  render();
}

/* ---------- render ---------- */
const TABS = [['home', 'Home', 'home'], ['training', 'Training', 'gym'], null, ['checkin', 'Check-in', 'check'], ['progress', 'Progress', 'trend']];
const PARENT = { weight: 'progress', review: 'progress' };
function render(keep) {
  if (!S.profile) return onboard();
  const y = scrollY;
  nav.hidden = false; view.className = keep ? 'still' : 'enter'; view.innerHTML = VIEWS[tab]();
  if (!nav.firstChild) nav.innerHTML = `<i class="pill"></i>` + TABS.map(t => t ? `<button type="button" data-act="tab" data-v="${t[0]}">${I(t[2])}<span>${t[1]}</span></button>` : `<button type="button" class="fab" data-act="quick" aria-label="Log something">${I('plus')}</button>`).join('');
  const on = PARENT[tab] || tab; $$('[data-act=tab]', nav).forEach(b => b.dataset.v === on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const at = TABS.findIndex(t => t && t[0] === on); $('.pill', nav).hidden = at < 0; if (at >= 0) nav.style.setProperty('--at', at);
  if (tab === 'home') { const kg = C.currentKg(S); count($('#kg'), C.toUnit(shownKg ?? S.profile.startKg, U()), C.toUnit(kg, U())); shownKg = kg; playDial(); }
  if (tab === 'checkin') requestAnimationFrame(() => $('#fill')?.style.setProperty('--l', waterPct(ciDate) + '%'));
  if (tab === 'checkin') showMealPics();
  if (tab === 'training') paintTimer(true);
  paintNavTimer(); drawChart(); scrollTo(0, keep ? y : 0);
}
function go(t) { if (t === 'checkin' && tab !== t) ciDate = C.today(); if (t === 'review' && tab !== t) week = C.monday(C.today()); if (location.hash.slice(1) === t || (!location.hash && t === 'home')) { tab = t; render(); } else location.hash = t; }
addEventListener('hashchange', () => { if (sheet.open) sheet.close(); const t = location.hash.slice(1); tab = VIEWS[t] ? t : 'home'; if (S.profile) render(); });

/* ---------- weight sheet ---------- */
function openSheet(html) { park(); sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); }
const head = t => `<div class="row"><h2 id="sheet-title">${t}</h2><button type="button" class="icon" data-act="close" aria-label="Close">${I('x')}</button></div>`;
function weightSheet(date) {
  const old = date && S.weights.find(w => w.date === date), u = U(), kg = old ? old.kg : C.currentKg(S);
  const lo = Math.ceil(C.toUnit(C.LIMITS.kg[0], u)), hi = Math.floor(C.toUnit(C.LIMITS.kg[1], u)), PX = 10;
  openSheet(`${head(old ? 'Edit weight' : 'Log weight')}<form id="wform" novalidate data-old="${old ? date : ''}">
    <div class="w-num"><button type="button" class="icon" data-act="nudge" data-v="-0.1" aria-label="Down 0.1">${I('minus')}</button><label><input name="kg" type="number" inputmode="decimal" step="any" aria-label="Weight in ${u}" value="${C.toUnit(kg, u).toFixed(1)}"><small>${u}</small></label><button type="button" class="icon" data-act="nudge" data-v="0.1" aria-label="Up 0.1">${I('plus')}</button></div>
    <div class="ruler" aria-hidden="true"><div class="strip" style="width:${(hi - lo) * 10 * PX + 1}px">${Array.from({ length: hi - lo + 1 }, (_, i) => `<span style="left:${i * 10 * PX}px">${lo + i}</span>`).join('')}</div></div>
    <div class="form"><label>Date<input name="date" type="date" max="${C.today()}" value="${old ? date : C.today()}"></label><label>Note (optional)<input name="note" maxlength="200" value="${esc(old?.note)}"></label><p class="err" role="alert"></p><button class="btn wide big">Save weight</button>${old ? '<button type="button" class="btn text wide" data-act="del">Delete this entry</button>' : ''}</div></form>`);
  const r = $('.ruler', sheet), inp = $('[name=kg]', sheet); let mute = true, prev = null;
  const place = () => { const v = parseFloat(inp.value); if (v >= lo && v <= hi) { mute = true; r.scrollLeft = (v - lo) * 10 * PX; } };
  r.onscroll = () => { if (mute) return; const v = (lo + Math.round(r.scrollLeft / PX) / 10).toFixed(1); if (v !== prev) { if (prev !== null) buzz(3); prev = v; inp.value = v; } };
  r.onpointerdown = r.ontouchstart = r.onwheel = () => { mute = false; if (document.activeElement === inp) inp.blur(); };
  /* A mouse has no native drag-to-scroll, so provide it. */
  r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; const x = e.clientX, s = r.scrollLeft; r.setPointerCapture(e.pointerId); r.onpointermove = m => { r.scrollLeft = s - (m.clientX - x); }; r.onpointerup = r.onpointercancel = () => { r.onpointermove = null; }; });
  inp.oninput = place; sheet.place = place; place(); requestAnimationFrame(place); $('h2', sheet).tabIndex = -1; $('h2', sheet).focus();
}
function saveWeight(f) {
  const u = U(), v = parseFloat(f.elements.kg.value), old = f.dataset.old, date = f.elements.date.value, orig = old && S.weights.find(w => w.date === old);
  const kg = orig && C.toUnit(orig.kg, u).toFixed(1) === v.toFixed(1) ? orig.kg : C.toKg(v, u);
  if (!C.within(kg, C.LIMITS.kg)) return showErr(f, { error: `Enter a weight between ${C.fmt(C.LIMITS.kg[0], u)} and ${C.fmt(C.LIMITS.kg[1], u)} ${u}.`, at: 'kg' });
  if (!C.isDate(date) || date > C.today()) return showErr(f, { error: 'Choose a date that is not in the future.', at: 'date' });
  const before = structuredClone(S.weights), reachedBefore = S.reached, replaced = date !== old && S.weights.some(w => w.date === date), p = S.profile;
  const bestBefore = Math.min(p.startKg, ...S.weights.filter(w => w.date !== old).map(w => w.kg));
  C.putWeight(S, { date, kg, note: f.elements.note.value.trim() }, old || undefined);
  const now = C.currentKg(S), isNow = C.latest(S).date === date, hit = p.goal === 'lose' && isNow && now <= p.targetKg && S.reached !== p.targetKg;
  if (hit) S.reached = p.targetKg;
  if (!save()) { S.weights = before; S.reached = reachedBefore; return; }
  const undo = () => { S.weights = before; S.reached = reachedBefore; save(); render(true); };
  sheet.close(); buzz(18); tab === 'home' || tab === 'weight' ? render(true) : go('home'); if (tab === 'home') scrollTo({ top: 0 });
  const healthy = kg >= C.healthyMinKg(p.height), spot = () => $('.dial') || $('.top') || view;
  if (hit && healthy) { setTimeout(() => burstAt(spot(), 130), 500); toast('Target reached. Well done!', 'Undo', undo); }
  else if (p.goal === 'lose' && isNow && healthy && kg < bestBefore - .049) { setTimeout(() => burstAt(spot(), 36), 500); toast('New lowest weight', 'Undo', undo); }
  else toast(replaced ? 'Replaced the entry for that day' : 'Weight saved', 'Undo', undo);
}

/* ---------- check-in ---------- */
function dayChanged(date) {
  const won = C.syncChallenge(S, date);
  if (S.days[date] && !Object.keys(S.days[date]).length) delete S.days[date];
  const ok = save(); if (ok && won && date === C.today()) toast('Challenge completed');
  return ok;
}
function setDay(k, v) {
  const d = S.days[ciDate] ||= {}; if (v) d[k] = v; else delete d[k];
  return dayChanged(ciDate);
}

/* ---------- backup ---------- */
/* Phones get the share menu. Everything else downloads. Returns false when the user backs out. */
async function sendFile(file) {
  try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return 'shared'; } }
  catch (e) { if (e?.name === 'AbortError') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); return 'saved';
}
async function backup() {
  const prev = S.lastBackup; S.lastBackup = C.today();
  const name = `miq-journey-backup-${C.today()}.json`, text = C.makeBackup(S, await Promise.all((await allPhotos().catch(() => PH)).map(async p => ({ date: p.date, ...(p.meal && { meal: p.meal }), data: await toData(p.blob) })))), file = new File([text], name, { type: 'application/json' });
  if (!await sendFile(file)) { S.lastBackup = prev; return toast('Backup cancelled'); }
  save(); render(true); toast('Backup file created. Check that you can find it.');
}
function restore() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    if (f.size > 3e8) return toast('This file is too large to be a backup.');
    const r = C.readBackup(await f.text()); if (r.error) return toast(r.error);
    pending = r; const n = r.state.weights.length, d = Object.keys(r.state.days).length;
    openSheet(`${head('Restore this backup?')}<dl class="stats flat"><div><dt>Weights</dt><dd>${n}</dd></div><div><dt>Check-ins</dt><dd>${d}</dd></div><div><dt>Latest</dt><dd>${n ? nice(C.latest(r.state).date) : '–'}</dd></div></dl>${r.skipped ? `<p class="hint">${r.skipped} unreadable ${r.skipped === 1 ? 'record' : 'records'} will be skipped.</p>` : ''}<p class="hint">${r.photos ? `${r.photos.length} ${r.photos.length === 1 ? 'photo' : 'photos'} and ` : ''}${r.state.workouts.length} ${r.state.workouts.length === 1 ? 'workout' : 'workouts'} included.</p><p class="hint">${S.profile ? 'This replaces everything in the app now. You can undo it straight after.' : 'Your records will be loaded onto this device.'}</p><div class="form"><button type="button" class="btn wide big" data-act="do-restore">Restore</button><button type="button" class="btn text wide" data-act="close">Cancel</button></div>`);
  };
  inp.click();
}
async function swap(next, msg, photos) {
  const old = S, oldKnown = known, oldPh = photos ? await allPhotos().catch(() => []) : [];
  if (photos && !photos.length && !oldPh.length) photos = null;
  if (photos) { try { await setPhotos(photos); } catch { return toast('The photos could not be stored, so nothing was changed.'); } }
  S = next; meet(); if (!save()) { S = old; known = oldKnown; if (photos) await setPhotos(oldPh).catch(() => {}); return; }
  const home = () => { shownKg = null; tab = 'home'; if (location.hash) history.replaceState(null, '', location.pathname + location.search); render(); };
  if (sheet.open) sheet.close(); draft = null; step = 0; timerReset(); home();
  toast(msg, old.profile ? 'Undo' : '', async () => { if (photos) await setPhotos(oldPh).catch(() => {}); S = old; meet(); save(); home(); });
}

/* ---------- meals and quick log ---------- */
const mealSum = x => x?.text || (x?.kcal ? `${x.kcal} kcal` : x?.pic ? 'Photo' : 'Add');
function setMeal(t) {
  const d = S.days[ciDate] ||= {}, all = d.meals ||= {}, m = t.dataset.meal, x = { ...all[m] }, box = t.closest('.meal');
  x.text = $('[data-f=text]', box).value.trim(); const k = Math.round(parseFloat($('[data-f=kcal]', box).value)); if (k >= 1 && k <= 10000) x.kcal = k; else delete x.kcal;
  if (x.text || x.kcal || x.pic) all[m] = x; else delete all[m];
  if (!Object.keys(all).length) delete d.meals;
  $(`[data-sum=${m}]`).textContent = mealSum(x); dayChanged(ciDate);
}
function quickSheet() {
  const b = (act, ic, t, s, k = 'red') => `<button type="button" class="card tile k-${k}" data-act="${act}"><span class="tile-top">${I(ic)}</span><b>${t}</b><span class="hint">${s}</span></button>`;
  openSheet(`${head('Log something')}<div class="tiles quick">${b('add', 'scale', 'Weight', `Last: ${W(C.currentKg(S))} ${U()}`, 'gold')}${b('workout', 'gym', 'Workout', `${C.exerciseMin(S, C.today())} min today`)}${b('q-meal', 'meal', 'Meal', `${C.mealCount(day(C.today()))} logged today`)}${b('q-water', 'drop', 'Water, 250 ml', `${litres(day(C.today()).water || 0)} L today`, 'blue')}${b('q-sun', 'sun', 'Sunning', `${day(C.today()).sun || 0} min today`, 'gold')}</div>`);
}

/* ---------- workouts ---------- */
const DIST = ['Running', 'Walking', 'Swimming', 'Cycling'];
const GHOST = [.45, .7, .3, .85, .5, 1, .25];
const bars = w => { const none = !w.minutes.some(Boolean), mx = Math.max(30, ...w.minutes), sum = w.minutes.reduce((a, b) => a + b, 0); return `${none ? '<p class="hint">Your training days fill these bars.</p>' : `<p class="mid s">${sum}<small>min of exercise</small></p>`}<div class="bars ${none ? 'none' : ''}" role="img" aria-label="Minutes by day: ${w.minutes.map((n, i) => `${nice(w.days[i], { weekday: 'long' })} ${n}`).join(', ')}">${w.minutes.map((n, i) => `<div class="${w.days[i] === C.today() ? 'now' : ''}"><span>${n || ''}</span><i style="--h:${none ? GHOST[i] : n / mx};animation-delay:${i * 45}ms"></i>${nice(w.days[i], { weekday: 'short' })[0]}</div>`).join('')}</div>`; };
const exRow = (e = {}) => `<div class="ex"><input data-e="name" maxlength="60" placeholder="Exercise" aria-label="Exercise name" value="${esc(e.name)}"><button type="button" class="icon" data-act="ex-del" aria-label="Remove exercise">${I('x')}</button><label>Sets<input data-e="sets" type="number" inputmode="numeric" value="${e.sets || ''}"></label><label>Reps<input data-e="reps" type="number" inputmode="numeric" value="${e.reps || ''}"></label><label>${cap(U())}<input data-e="kg" type="number" inputmode="decimal" step="any" data-kg="${e.kg || ''}" value="${val(e.kg, U())}"></label></div>`;
function workoutSheet(id, preset) {
  const old = id && S.workouts.find(w => w.id === id), likes = S.profile.likes || [], types = [...C.TYPES].sort((a, b) => likes.includes(b) - likes.includes(a));
  const w = old || { type: types[0], date: C.today(), ex: [], ...preset };
  openSheet(`${head(old ? 'Edit workout' : 'Log workout')}<form id="woform" class="form" novalidate data-id="${old ? id : ''}">
    <fieldset><legend>Type</legend><div class="chips wrap">${types.map(t => `<label class="opt"><input type="radio" name="type" value="${t}" ${w.type === t ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
    <div class="two"><label>Duration (min)<input name="min" type="number" inputmode="numeric" value="${w.min || ''}"></label><label>Date<input name="date" type="date" max="${C.today()}" value="${w.date}"></label></div>
    <label id="km">Distance (km, optional)<input name="km" type="number" inputmode="decimal" step="any" value="${w.km || ''}"></label>
    <div id="exs"><h2>Exercises</h2><div class="exl">${w.ex.map(exRow).join('')}</div><button type="button" class="btn ghost wide" data-act="ex-add">${I('plus')}Add exercise</button></div>
    <details class="extra" ${w.name || w.note || w.kcal ? 'open' : ''}><summary>Name, calories and notes</summary><div class="form"><label>Name<input name="name" maxlength="60" placeholder="Leg day" value="${esc(w.name)}"></label><label>Calories<input name="kcal" type="number" inputmode="numeric" value="${w.kcal || ''}"></label><label>Notes<textarea name="note" rows="2" maxlength="500">${esc(w.note)}</textarea></label></div></details>
    <p class="err" role="alert"></p><button class="btn wide big">Save workout</button>${old ? `<button type="button" class="btn ghost wide" data-act="again">Do this again today</button><button type="button" class="btn text wide" data-act="wo-del">Delete this workout</button>` : ''}</form>`);
  const f = $('#woform'), show = () => { const d = DIST.includes(new FormData(f).get('type')); $('#km').hidden = !d; $('#exs').hidden = d; };
  f.addEventListener('change', show); show(); sheet.scrollTop = 0;
}
const setWorkouts = (list, dates) => { S.workouts = list; let won = false; for (const d of new Set(dates)) { if (C.syncChallenge(S, d) && d === C.today()) won = true; if (S.days[d] && !Object.keys(S.days[d]).length) delete S.days[d]; } return save() ? { won } : null; };
/* Snapshot and restore for undo, covering anything a change may touch. */
const snap = () => { const c = structuredClone(S); return () => { S = c; meet(); save(); render(true); }; };
function saveWorkout(f) {
  const x = new FormData(f), n = k => parseFloat(x.get(k)), type = x.get('type'), min = Math.round(n('min')), date = x.get('date'), id = f.dataset.id, old = S.workouts.find(w => w.id === id);
  if (!C.within(min, [1, 1440])) return showErr(f, { error: 'Enter a duration between 1 and 1440 minutes.', at: 'min' });
  if (!C.isDate(date) || date > C.today()) return showErr(f, { error: 'Choose a date that is not in the future.', at: 'date' });
  const w = { ...(old?.lib && { lib: old.lib }), id: id || 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date, type, min, name: x.get('name').trim(), note: x.get('note').trim(), ex: [] };
  if (DIST.includes(type)) { if (x.get('km')) { if (!C.within(n('km'), [.01, 1000])) return showErr(f, { error: 'Enter a distance between 0.01 and 1000 km.', at: 'km' }); w.km = n('km'); } }
  else for (const r of $$('.ex', f)) {
    const g = k => $(`[data-e=${k}]`, r), e = { name: g('name').value.trim() }, any = ['sets', 'reps', 'kg'].some(k => g(k).value);
    if (!e.name) { if (any) { showErr(f, { error: 'Name each exercise, or remove the empty row.' }); g('name').focus(); return; } continue; }
    for (const [k, m] of [['sets', 100], ['reps', 1000], ['kg', 1000]]) { if (!g(k).value) continue; let v = parseFloat(g(k).value); if (k === 'kg') v = v === val(+g(k).dataset.kg, U()) ? +g(k).dataset.kg : C.toKg(v, U()); else v = Math.round(v);
      if (!C.within(v, [.01, m])) { showErr(f, { error: `Check the ${k === 'kg' ? 'weight' : k} for ${e.name}.` }); g(k).focus(); return; } e[k] = v; }
    w.ex.push(e);
  }
  if (x.get('kcal')) { if (!C.within(n('kcal'), [1, 10000])) return showErr(f, { error: 'Enter calories between 1 and 10,000, or leave it empty.', at: 'kcal' }); w.kcal = Math.round(n('kcal')); }
  const undo = snap(), r = setWorkouts(S.workouts.filter(y => y.id !== id).concat(w), [date, old?.date].filter(Boolean));
  if (!r) return undo();
  sheet.close(); buzz(18); wtab = 'log'; tab === 'training' || tab === 'home' ? render(true) : go('training');
  setTimeout(() => burstAt($('.bars') || $('.top'), 30), 250); toast(r.won ? 'Workout saved. Challenge completed!' : 'Workout saved', 'Undo', undo);
}

/* ---------- timer ---------- */
const TKEY = KEY + ':timer', TDEF = { mode: 'stopwatch', run: false, at: 0, acc: 0, cd: 300, iv: { work: 120, rest: 60, rounds: 2 } };
const PRESETS = [['Sparring', 120, 60, 2], ['HIIT', 40, 20, 8], ['Tabata', 20, 10, 8]];
let T = { ...TDEF }, tick, audio, lock, cue = '';
const elapsed = () => (T.acc + (T.run ? Date.now() - T.at : 0)) / 1000;
const mmss = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), p = n => String(n).padStart(2, '0'); return (h ? h + ':' : '') + p(Math.floor(s / 60) % 60) + ':' + p(s % 60); };
const keepT = () => { try { localStorage.setItem(TKEY, JSON.stringify(T)); } catch {} };
function beep(f = 880, ms = 160) { if (!audio) return; try { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.frequency.value = f; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + ms / 1000); } catch {} }
async function awake(on) { try { if (on) { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen'); if (!T.run) awake(false); } else { const l = lock; lock = null; await l?.release(); } } catch {} }
/* Everything is worked out from the clock, so a paused or hidden tab never drifts. */
function tstate() {
  const e = elapsed();
  if (T.mode === 'stopwatch') return { show: mmss(e), label: T.run ? 'Running' : e ? 'Paused' : 'Ready', frac: (e % 60) / 60, left: 99, key: 'sw', total: Infinity };
  if (T.mode === 'countdown') { const l = Math.max(0, T.cd - e); return { show: mmss(Math.ceil(l)), label: l ? (T.run ? 'Running' : e ? 'Paused' : 'Ready') : 'Done', frac: T.cd ? l / T.cd : 0, left: l, key: l ? 'cd' : 'done', done: !l, total: T.cd }; }
  const p = C.phaseAt(T.iv, e); return { show: mmss(Math.ceil(p.left)), label: p.done ? 'Done' : `${p.name} · round ${p.round} of ${T.iv.rounds}`, frac: p.done ? 0 : p.left / p.len, left: p.left, key: p.done ? 'done' : p.name + p.round, done: p.done, total: p.total, rest: p.name === 'Rest' };
}
function timerView() {
  const s = tstate(), idle = !T.run && !T.acc, st = (k, l, v, step) => `<div class="stepper"><span>${l}</span><button type="button" class="icon" data-act="t-set" data-k="${k}" data-v="${-step}" aria-label="Less ${l.toLowerCase()}">${I('minus')}</button><b>${v}</b><button type="button" class="icon" data-act="t-set" data-k="${k}" data-v="${step}" aria-label="More ${l.toLowerCase()}">${I('plus')}</button></div>`;
  return `<section class="card timer"><div class="seg full" role="group" aria-label="Timer type">${['stopwatch', 'countdown', 'interval'].map(m => `<button type="button" data-act="t-mode" data-v="${m}" aria-pressed="${T.mode === m}" ${idle || T.mode === m ? '' : 'disabled'}>${cap(m)}</button>`).join('')}</div>
    ${dial(s.frac, `<p class="huge" id="tclock" role="timer">${s.show}</p><p class="sub" id="tlabel">${s.label}</p>`)}
    <div class="pair t-btns">${s.done ? '' : `<button type="button" class="btn big grow" data-act="t-go">${T.run ? 'Pause' : T.acc ? 'Resume' : 'Start'}</button>`}${idle ? '' : `<button type="button" class="btn big ghost ${s.done ? 'grow' : ''}" data-act="t-reset">Reset</button>`}</div>
    ${!T.run && elapsed() >= 30 ? `<button type="button" class="btn ghost wide" data-act="t-save">Save as a workout</button>` : ''}
    ${idle && T.mode === 'countdown' ? st('cd', 'Time', mmss(T.cd), 30) : ''}
    ${idle && T.mode === 'interval' ? `<div class="chips wrap">${PRESETS.map(([n, w, r, k], i) => `<button type="button" data-act="t-pre" data-v="${i}" aria-pressed="${T.iv.work === w && T.iv.rest === r && T.iv.rounds === k}">${n}</button>`).join('')}</div>${st('work', 'Work', mmss(T.iv.work), 5)}${st('rest', 'Rest', mmss(T.iv.rest), 5)}${st('rounds', 'Rounds', T.iv.rounds, 1)}<p class="hint center">Total ${mmss(s.total)}</p>` : ''}
    <p class="hint center">Keep the screen on to hear the beeps.</p></section>`;
}
function paintNavTimer() { const b = $('[data-v=training] span', nav); if (b) b.textContent = T.run && tab !== 'training' ? tstate().show : 'Training'; }
function paintTimer(first) {
  const c = $('#tclock'); if (!c) return; const s = tstate(), a = $('.timer .arc');
  if (c.textContent !== s.show) c.textContent = s.show; $('#tlabel').textContent = s.label; c.classList.toggle('long', s.show.length > 5);
  $('.timer').classList.toggle('rest', !!s.rest); a.style.strokeDasharray = `${(s.frac * 100).toFixed(2)} 200`; a.style.opacity = s.frac > .002 ? 1 : 0;
  const on = Math.floor(s.frac * 54); $$('.timer .dial line').forEach((l, i) => { l.style.transitionDelay = '0s'; l.classList.toggle('on', s.frac > 0 && i <= on); });
}
function timerTick() {
  const s = tstate();
  if (s.key !== cue) { if (cue) { beep(s.rest ? 520 : 1040, s.done ? 700 : 350); buzz(s.done ? [120, 80, 120, 80, 250] : 160); } cue = s.key; timerTick.n = 0; }
  else if (s.left <= 3 && T.mode !== 'stopwatch') { const n = Math.ceil(s.left); if (n !== timerTick.n) { timerTick.n = n; beep(700, 90); } }
  if (s.done) { T.acc = s.total * 1000; T.run = false; keepT(); clearInterval(tick); awake(false); if (tab === 'training' && wtab === 'timer') render(true); else toast('Timer finished', 'Open', () => { wtab = 'timer'; go('training'); }); if ($('.timer')) burstAt($('.timer .dial'), 40); }
  paintTimer(); paintNavTimer();
}
function timerGo() {
  if (T.run) { T.acc = elapsed() * 1000; T.run = false; clearInterval(tick); awake(false); }
  else { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} if (!T.acc) beep(1040, 250); T.at = Date.now(); T.run = true; cue = tstate().key; clearInterval(tick); tick = setInterval(timerTick, 200); awake(true); }
  buzz(12); keepT(); render(true);
}
function timerReset() { clearInterval(tick); awake(false); T = { ...T, run: false, acc: 0, at: 0 }; cue = ''; keepT(); paintNavTimer(); }
function timerBoot() {
  try { const t = JSON.parse(localStorage.getItem(TKEY)), n = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
    if (t && ['stopwatch', 'countdown', 'interval'].includes(t.mode) && n(t.cd, 5, 10800) && n(t.iv?.work, 5, 3600) && n(t.iv?.rest, 0, 3600) && n(t.iv?.rounds, 1, 50) && n(t.acc, 0, 1e9) && n(t.at, 0, 1e14)) T = { ...TDEF, ...t, run: t.run === true }; } catch {}
  if (T.run) { cue = tstate().key; tick = setInterval(timerTick, 200); awake(true); }
  if (tab === 'training') render(true); else paintNavTimer();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && T.run) { awake(true); timerTick(); } });

/* ---------- shareable card ---------- */
const CARD = { lost: ['red', '#A3192E', '#C9243D', '#FF5C6C', '255,59,78'], streak: ['gold', '#A86A00', '#D18B0C', '#FFC83D', '255,200,61'], workouts: ['blue', '#17479E', '#2563CF', '#6EA8FF', '63,128,238'], day: ['green', '#0F6B3E', '#1A9155', '#4FD68C', '40,168,102'] };
let SC = null;
function shareSheet() {
  const f = C.shareFacts(S, C.today()); SC = { f, id: f.all[0].id, name: !!S.profile.name, file: null, turn: 0 };
  openSheet(`${head('Share my progress')}<div class="ses share"><canvas width="1080" height="1350" role="img"></canvas>
    ${f.all.length > 1 ? `<fieldset><legend>Big number</legend><div class="chips wrap">${f.all.map(x => `<button type="button" data-act="sc-pick" data-v="${x.id}" aria-pressed="${x.id === SC.id}">${x.pick}</button>`).join('')}</div></fieldset>` : ''}
    ${S.profile.name ? `<div class="row"><span>Show my name</span><div class="seg" role="group" aria-label="Show my name">${[['1', 'Yes'], ['', 'No']].map(([v, t]) => `<button type="button" data-act="sc-name" data-v="${v}" aria-pressed="${!!v === SC.name}">${t}</button>`).join('')}</div></div>` : ''}
    <button type="button" class="btn wide big" data-act="sc-send" disabled>${I('share')}Share picture</button><p class="hint">${f.all[0].id === 'lost' ? 'Weight lost shows only when you pick it. ' : ''}Your body weight is never on the card. Nothing leaves your phone until you share it.</p></div>`);
  paintCard();
}
async function paintCard() {
  const my = ++SC.turn, cv = $('.share canvas', sheet), btn = $('[data-act=sc-send]', sheet), { f, id } = SC, [, d1, d2, k, glow] = CARD[id]; btn.disabled = true;
  const val = x => x.id === 'lost' ? [W(x.kg), `${U()} lost`] : x.id === 'day' ? [`Day ${x.n.toLocaleString('en')}`, 'of my journey'] : [x.n.toLocaleString('en'), x.label], main = f.all.find(x => x.id === id), [big, label] = val(main);
  const rest = f.all.filter(x => x.id !== id && x.id !== 'lost').map(val); if (f.min) rest.push(f.min < 100 ? [String(f.min), 'min of exercise'] : [num(f.min / 60), 'hours of exercise']);
  const art = new Image(); art.src = 'data:image/svg+xml,' + encodeURIComponent(Art.scene('proud', myBelt().color).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="824" ').replaceAll('var(--d1,#A3192E)', d1).replaceAll('var(--d2,#BC2038)', d2));
  try { await Promise.all([art.decode(), ...['700 200px "Barlow Condensed"', '600 50px Barlow', '500 40px Barlow'].map(x => document.fonts.load(x))]); } catch {}
  if (!SC || my !== SC.turn || !cv.isConnected) return;
  const g = cv.getContext('2d'), mid = 540, text = (s, x, y, font, fill, max) => { g.font = font; g.fillStyle = fill; g.fillText(s, x, y, max); };
  g.fillStyle = '#0B0F17'; g.fillRect(0, 0, 1080, 1350);
  for (const [x, y, r, a] of [[120, -60, 1000, .34], [1000, 1400, 800, .2]]) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${glow},${a})`); gr.addColorStop(1, `rgba(${glow},0)`); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1350); }
  g.fillStyle = '#D81E34'; g.beginPath(); g.arc(118, 118, 54, 0, 7); g.fill(); g.textAlign = 'center'; text('MIQ', 118, 135, '700 47px "Barlow Condensed"', '#fff');
  g.textAlign = 'left'; const who = SC.name ? `${S.profile.name.trim()}’s journey` : 'My journey'; let title = who; g.font = '600 46px Barlow';
  if (g.measureText(title).width > 800) { while (g.measureText(title + '…').width > 800) title = title.slice(0, -1); title += '…'; }
  text(title, 200, 112, '600 46px Barlow', '#F4F6FB'); text(nice(C.today(), { day: 'numeric', month: 'long', year: 'numeric' }), 200, 162, '500 34px Barlow', '#A3ACBD');
  if (art.naturalWidth) g.drawImage(art, 230, 208, 620, 638);
  g.textAlign = 'center'; g.shadowColor = `rgba(${glow},.55)`; g.shadowBlur = 50; text(big.toUpperCase(), mid, 1040, '700 230px "Barlow Condensed"', '#F4F6FB', 960); g.shadowBlur = 0; text(label, mid, 1104, '600 50px Barlow', k);
  const col = 960 / Math.max(1, rest.length);
  if (rest.length) { g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.roundRect ? g.roundRect(60, 1150, 960, 150, 36) : g.rect(60, 1150, 960, 150); g.fill(); }
  rest.forEach(([a, b], i) => { const x = 60 + col * (i + .5); text(a, x, 1227, '700 70px "Barlow Condensed"', '#F4F6FB', col - 30); text(b, x, 1272, '500 29px Barlow', '#A3ACBD', col - 30); });
  cv.setAttribute('aria-label', `Card preview: ${title}. ${big} ${label}.${rest.map(r => ` ${r.join(' ')}.`).join('')}`);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (!SC || my !== SC.turn || !blob) return;
  SC.file = new File([blob], `miq-progress-${C.today()}.png`, { type: 'image/png' }); btn.disabled = false;
}
const SHARE = {
  share: shareSheet,
  'sc-pick': b => { SC.id = b.dataset.v; $$('[data-act=sc-pick]').forEach(x => x.setAttribute('aria-pressed', x === b)); buzz(8); paintCard(); },
  'sc-name': b => { SC.name = !!b.dataset.v; $$('[data-act=sc-name]').forEach(x => x.setAttribute('aria-pressed', x === b)); buzz(8); paintCard(); },
  'sc-send': async () => { if (await sendFile(SC.file) === 'saved') toast('Picture saved to your downloads'); }
};

/* ---------- library and guided player ---------- */
let group = 'All', PL = null, plTick;
const player = $('#player');
/* Taekwondo sessions are done in the dobok, everything else in training clothes. */
const suit = s => s.type === 'Taekwondo' ? 'dobok' : '';
const thumb = (id, s) => Art.still(id, myBelt().color, 0, suit(s));
function libraryView() {
  const top = Lib.pick(C.dayNum(C.today()), S.profile.likes), list = Lib.SESSIONS.filter(s => group === 'All' || s.type === group), did = id => S.workouts.filter(w => w.lib === id).length;
  return `<button type="button" class="card feature k-${Lib.COLOR[top.type]}" data-act="lib-open" data-v="${top.id}"><span class="f-art">${thumb(top.art, top)}</span><span class="f-txt"><em>Suggested today</em><b>${top.name}</b><span>${Lib.minutes(top)} min · ${top.level}</span></span></button>
    <div class="chips" role="group" aria-label="Filter sessions">${Lib.GROUPS.map(g => `<button type="button" data-act="lib-group" data-v="${g}" aria-pressed="${group === g}">${Lib.COLOR[g] ? `<i class="kd k-${Lib.COLOR[g]}"></i>` : ''}${g}</button>`).join('')}</div>
    <div class="lib">${list.map(s => `<button type="button" class="card lib-i k-${Lib.COLOR[s.type]}" data-act="lib-open" data-v="${s.id}">${thumb(s.art, s)}<b>${s.name}</b><span class="hint">${Lib.minutes(s)} min · ${s.level}</span>${did(s.id) ? `<span class="did">${I('tick')}${did(s.id)}×</span>` : ''}</button>`).join('')}</div>`;
}
let LS = null;
function sessionSheet(id) {
  const s = Lib.SESSIONS.find(x => x.id === id); LS = { s, rounds: s.rounds, tul: S.settings.tul || 'Chon-Ji' };
  openSheet(`${head(s.name)}<div class="ses k-${Lib.COLOR[s.type]}"><div class="stage"></div><p class="cap" aria-live="polite"></p><p>${s.why}</p>
    ${s.tul ? `<fieldset><legend>Pattern</legend><div class="chips wrap">${Lib.TUL.map(([n, m]) => `<button type="button" data-act="lib-tul" data-v="${n}" aria-pressed="${LS.tul === n}">${n}<small>${m}</small></button>`).join('')}</div><p class="hint">The number is how many movements it has.</p></fieldset>` : ''}
    <div class="stepper"><span>Rounds</span><button type="button" class="icon" data-act="lib-round" data-v="-1" aria-label="Fewer rounds">${I('minus')}</button><b id="l-r"></b><button type="button" class="icon" data-act="lib-round" data-v="1" aria-label="More rounds">${I('plus')}</button></div>
    <button type="button" class="btn wide big" data-act="lib-start"></button><ol class="steps"></ol><p class="hint">Move at your own pace. Stop if anything hurts, and check with a doctor first if you have an injury or a health condition.</p></div>`);
  paintSession(); sheet.scrollTop = 0;
}
function paintSession() {
  const { s, rounds, tul } = LS, name = x => x[0] === 'tul' ? tul : Lib.EX[x[0]][0], li = x => `<li><button type="button" data-act="lib-see" data-v="${x[0]}">${thumb(x[0], s)}<span><b>${name(x)}</b><em>${x[2] || (Lib.EX[x[0]][2] ? `${x[1]} sec each ${Lib.EX[x[0]][2] === 'hand' ? 'hand' : 'leg'}` : `${x[1]} sec`)}</em></span></button></li>`;
  $('#l-r').textContent = rounds; $('[data-act=lib-start]', sheet).textContent = `Start · ${Lib.minutes(s, rounds)} min`;
  $('.steps', sheet).innerHTML = `<li class="part">Warm up</li>${s.warm.map(li).join('')}<li class="part">Main${rounds > 1 ? `, ${rounds} rounds` : ''}</li>${s.main.map(li).join('')}<li class="part">Cool down</li>${s.cool.map(li).join('')}`;
  if (!LS.see) seeMove(s.art);
}
function seeMove(id) { LS.see = id; Art.play($('.stage', sheet), id, myBelt().color, 0, suit(LS.s)); $('.cap', sheet).innerHTML = `<b>${id === 'tul' ? LS.tul : Lib.EX[id][0]}</b> ${Lib.EX[id][1]}`; }

/* Only voices built into the device are used, so nothing is sent anywhere. */
const sayIt = t => { if (S.settings.mute) return; try { const v = speechSynthesis.getVoices().find(x => x.localService && x.lang.startsWith('en')); if (!v) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; speechSynthesis.speak(u); } catch {} };
const ding = (f, ms) => { if (!S.settings.mute) beep(f, ms); };
function startSession() {
  const { s, rounds, tul } = LS; if (T.run) timerGo();
  if (s.tul && S.settings.tul !== tul) { S.settings.tul = tul; save(); }
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); speechSynthesis?.getVoices(); } catch {}
  PL = { s, tul, segs: Lib.timeline(s, rounds, tul), i: 0, acc: 0, at: Date.now(), run: true, spent: 0, state: 'go' };
  sheet.close(); player.showModal(); showSeg(); clearInterval(plTick); plTick = setInterval(playerTick, 150); awake(true);
}
const segTime = () => PL.acc + (PL.run ? (Date.now() - PL.at) / 1000 : 0);
/* Time counted towards the saved workout: everything except pauses and skipped parts. */
const bank = () => { PL.spent += Math.min(segTime(), PL.segs[PL.i].sec); };
function showSeg() {
  const { segs, i } = PL, g = segs[i], rest = g.kind === 'rest', n = segs.filter(x => x.kind === 'work').length, k = segs.slice(0, i + 1).filter(x => x.kind === 'work').length, next = segs.slice(i + 1).find(x => x.kind === 'work');
  const total = segs.reduce((a, x) => a + x.sec, 0);
  park(); player.className = `k-${Lib.COLOR[PL.s.type]}${rest ? ' rest' : ''}`; player.innerHTML = `<div class="p-top"><button type="button" class="icon" data-act="pl-quit" aria-label="End session">${I('x')}</button><span>${PL.s.name}</span><button type="button" class="icon" data-act="pl-mute" aria-pressed="${!!S.settings.mute}" aria-label="Mute sounds">${I(S.settings.mute ? 'mute' : 'sound')}</button></div>
    <div class="p-bar" aria-hidden="true">${segs.map((x, j) => x.kind === 'work' ? `<i style="flex:${x.sec}" class="${j < i ? 'on' : j === i || (rest && j === i + 1) ? 'now' : ''}"></i>` : '').join('')}</div>
    <div class="stage" ${PL.run ? '' : 'data-hold'}></div>
    <div class="p-info" aria-live="polite"><p class="hint">${rest ? (g.first ? 'Get ready' : 'Rest. Next up') : `${k} of ${n}${g.round ? ` · round ${g.round}` : ''}`}</p><h2 id="p-name">${g.name}</h2>${g.side ? `<p class="side">${g.side}</p>` : ''}<p class="tip">${g.tip}</p></div>
    <p class="p-clock" role="timer"></p><div class="p-ring"><i></i></div>
    <div class="p-btns"><button type="button" class="icon" data-act="pl-prev" aria-label="Previous" ${i < 2 ? 'disabled' : ''}>${I('left')}</button><button type="button" class="btn big" data-act="pl-go">${PL.run ? 'Pause' : 'Resume'}</button><button type="button" class="icon" data-act="pl-next" aria-label="Skip">${I('right')}</button></div><p class="hint center p-next">${rest ? '' : next ? `Next: ${next.name}${next.side ? `, ${next.side.toLowerCase()}` : ''}` : 'Last one'}</p>`;
  player.setAttribute('aria-label', PL.s.name); Art.play($('.stage', player), g.id, myBelt().color, g.mirror, suit(PL.s)); PL.cue = 0; paintPlayer();
  if (rest) sayIt(`${g.first ? 'Get ready.' : 'Rest. Next,'} ${g.name}${g.side ? `, ${g.side}` : ''}`);
}
function paintPlayer() { const g = PL.segs[PL.i], t = segTime(); $('.p-clock', player).textContent = mmss(Math.ceil(Math.max(0, g.sec - t))); $('.p-ring i', player).style.transform = `scaleX(${Math.max(0, 1 - t / g.sec)})`; }
function playerTick() {
  if (!PL || PL.state !== 'go' || !PL.run) return; const g = PL.segs[PL.i], left = g.sec - segTime();
  if (left <= 0) return step1(1, true);
  const n = Math.ceil(left); if (n <= 3 && n !== PL.cue) { PL.cue = n; ding(700, 90); } paintPlayer();
}
function step1(d, natural) {
  bank(); let i = PL.i + d; if (d < 0) { i = PL.i - 1; while (i > 0 && PL.segs[i].kind !== 'rest') i--; if (PL.segs[PL.i].kind === 'work' && i === PL.i - 1 && i > 0) { i--; while (i > 0 && PL.segs[i].kind !== 'rest') i--; } }
  if (i >= PL.segs.length) return endSession(true);
  PL.i = Math.max(0, i); PL.acc = 0; PL.at = Date.now(); if (natural) { ding(PL.segs[PL.i].kind === 'work' ? 1040 : 520, 350); buzz(160); } showSeg();
}
function holdSession(run) {
  if (PL.run === run) return; if (run) PL.at = Date.now(); else PL.acc = segTime(); PL.run = run; awake(run);
  const st = $('.stage', player), b = $('[data-act=pl-go]', player); if (st) run ? delete st.dataset.hold : st.dataset.hold = ''; if (b) b.textContent = run ? 'Pause' : 'Resume';
}
function askQuit() {
  if (PL.state === 'done') return closeSession(); if (PL.state === 'quit') return; holdSession(false); PL.state = 'quit'; const min = Math.floor((PL.spent + Math.min(PL.acc, PL.segs[PL.i].sec)) / 60);
  park(); player.className = 'end'; player.innerHTML = `<div class="blank">${Art.rest(myBelt().color, suit(PL.s))}<h3>Stop here?</h3><p>${min ? `You have done ${min} min. That still counts.` : 'You have only just started. Sessions under a minute are not saved.'}</p></div><div class="form"><button type="button" class="btn wide big" data-act="pl-back">Keep going</button>${min ? '<button type="button" class="btn ghost wide" data-act="pl-save">Save and finish</button>' : ''}<button type="button" class="btn text wide" data-act="pl-leave">Leave without saving</button></div>`;
}
function endSession(full) {
  clearInterval(plTick); awake(false); if (!full) PL.spent += Math.min(PL.acc, PL.segs[PL.i].sec);
  const min = Math.round(PL.spent / 60), s = PL.s; PL.state = 'done'; PL.run = false; let won = false;
  if (min >= 1) { const w = { id: 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: C.today(), type: Lib.LOG_AS[s.type], min, name: s.tul ? `${s.name}: ${PL.tul}` : s.name, note: '', ex: [], lib: s.id }; PL.undo = snap(); const r = setWorkouts(S.workouts.concat(w), [w.date]); if (!r) { PL.undo(); PL.undo = null; PL.failed = true; } else won = r.won; }
  const saved = min >= 1 && !PL.failed;
  park(); player.className = 'end'; player.innerHTML = `<div class="blank">${Art.scene(saved ? 'proud' : 'ready', myBelt().color, suit(s))}<h3>${full ? 'Session complete' : 'Good work'}</h3><p>${saved ? `${s.name}, ${min} min. Saved to your workouts.${won ? ' Challenge completed!' : ''}` : PL.failed ? 'It could not be saved because storage is full or blocked.' : 'That was under a minute, so it was not saved.'}</p></div><div class="form"><button type="button" class="btn wide big" data-act="pl-done">Done</button>${saved ? '<button type="button" class="btn text wide" data-act="pl-undo">Remove from my workouts</button>' : ''}</div>`;
  if (saved) { player.append(...FLOAT); ding(1040, 600); buzz([120, 80, 250]); sayIt('Session complete. Well done.'); setTimeout(() => $('.art', player) && burstAt($('.art', player), 90), 250); }
}
function closeSession() { clearInterval(plTick); awake(false); try { speechSynthesis?.cancel(); } catch {} PL = null; park(); player.close(); player.innerHTML = ''; render(true); }
player.addEventListener('cancel', e => { e.preventDefault(); if (PL) askQuit(); });
/* Some browsers close a dialog on a second Back press without asking. */
player.addEventListener('close', () => { if (PL) { if (PL.state === 'done') closeSession(); else { player.showModal(); askQuit(); } } });
document.addEventListener('visibilitychange', () => { if (document.hidden && PL?.state === 'go' && PL.run) holdSession(false); });
addEventListener('hashchange', () => { if (PL) closeSession(); });
const PLAY = {
  'lib-group': b => { group = b.dataset.v; const x = $('.chips').scrollLeft; render(true); $('.chips').scrollLeft = x; $(`[data-act=lib-group][data-v=${group}]`).focus({ preventScroll: true }); }, 'lib-open': b => sessionSheet(b.dataset.v), 'lib-see': b => { seeMove(b.dataset.v); sheet.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); },
  'lib-tul': b => { LS.tul = b.dataset.v; $$('[data-act=lib-tul]').forEach(x => x.setAttribute('aria-pressed', x === b)); buzz(8); paintSession(); if (LS.see === 'tul') seeMove('tul'); },
  'lib-round': b => { LS.rounds = Math.min(6, Math.max(1, LS.rounds + +b.dataset.v)); buzz(5); paintSession(); }, 'lib-start': startSession,
  'pl-go': () => { buzz(10); holdSession(!PL.run); }, 'pl-next': () => step1(1), 'pl-prev': () => step1(-1), 'pl-quit': askQuit, 'pl-back': () => { PL.state = 'go'; PL.run = false; showSeg(); holdSession(true); },
  'pl-save': () => endSession(false), 'pl-leave': closeSession, 'pl-done': () => { wtab = 'lib'; closeSession(); }, 'pl-undo': () => { PL.undo(); closeSession(); toast('Removed from your workouts'); },
  'pl-mute': b => { S.settings.mute = !S.settings.mute; save(); if (S.settings.mute) try { speechSynthesis.cancel(); } catch {} b.innerHTML = I(S.settings.mute ? 'mute' : 'sound'); b.setAttribute('aria-pressed', S.settings.mute); },
  'p-train': () => { wtab = 'lib'; go('training'); }
};

/* ---------- gym: the user's own lifts ---------- */
const CONDS = ['Tired', 'Okay', 'Strong', 'Peak'], shortDay = d => nice(d, { day: 'numeric', month: 'short' });
const lw = e => `${W(e.kg)} ${U()}${e.reps ? ` × ${e.reps}` : ''}`;
let part = 'Chest';
const pickers = () => { const have = S.gym.lifts.map(l => l.name.toLowerCase()), left = Lib.GYM[part].filter(n => !have.includes(n.replace('*', '').toLowerCase()));
  return `<div class="chips" role="group" aria-label="Body part">${Object.keys(Lib.GYM).map(g => `<button type="button" data-act="gym-part" data-v="${g}" aria-pressed="${g === part}">${g}</button>`).join('')}</div><div class="picks">${left.map(n => `<button type="button" data-act="gym-pick" data-v="${n}">${n.replace('*', '')}</button>`).join('') || '<p class="hint">You have added all of these.</p>'}</div>`; };
function gymView() {
  const g = S.gym, info = g.lifts.map(l => [l, C.liftInfo(l)]), top = Math.max(1, ...info.map(x => x[1].now.kg));
  return `<section class="card k-blue gym"><div class="row"><h2>Current condition</h2>${g.cond ? `<span class="hint">Set ${g.cond.date === C.today() ? 'today' : shortDay(g.cond.date)}</span>` : ''}</div><div class="opts" role="group" aria-label="Current condition">${CONDS.map((t, i) => `<button type="button" data-act="cond" data-v="${i + 1}" aria-pressed="${g.cond?.v === i + 1}">${t}</button>`).join('')}</div></section>
    ${info.length ? `<div class="row out"><h2>My lifts</h2><button type="button" class="btn" data-act="lift">${I('plus')}Add lift</button></div><ul class="card list k-blue lifts">${info.map(([l, x]) => `<li><button type="button" data-act="ed-lift" data-v="${l.id}"><span><b>${esc(l.name)}</b><em>${l.side ? 'Each side · ' : ''}${C.beats(x.best, x.now) ? `Best ${lw(x.best)}` : `Updated ${shortDay(x.now.date)}`}</em><i class="bar"><i style="--p:${x.now.kg / top}"></i></i></span><span class="num">${W(x.now.kg)}<small>${U()}${x.now.reps ? ` × ${x.now.reps}` : ''}</small>${Math.abs(x.change) > .04 ? `<small>${x.change > 0 ? '▲' : '▼'} ${W(Math.abs(x.change))} ${U()}</small>` : x.reps ? `<small>${x.reps > 0 ? '▲' : '▼'} ${Math.abs(x.reps)} ${Math.abs(x.reps) === 1 ? 'rep' : 'reps'}</small>` : ''}</span></button></li>`).join('')}</ul>`
    : `<div class="card k-blue">${blankArt(Art.still('squat', myBelt().color), 'Track your own lifts', 'Add any exercise and the weight you lift. Update it as you get stronger.', `<button type="button" class="btn" data-act="lift">${I('plus')}Add your first lift</button>`)}</div>`}`;
}
function liftSheet(id) {
  const l = id && S.gym.lifts.find(x => x.id === id), x = l && C.liftInfo(l);
  openSheet(`${head(l ? 'Update lift' : 'Add lift')}<form id="gform" class="form" novalidate data-id="${l ? id : ''}"><label>Exercise<input name="name" maxlength="40" autocomplete="off" placeholder="Name of the exercise" value="${esc(l?.name)}"></label>
    ${l ? '' : `<div id="pickers" class="k-blue">${pickers()}</div>`}
    <div class="two"><label>Weight (${U()})<input name="kg" type="number" inputmode="decimal" step="any" value="${x ? val(x.now.kg, U()) : ''}"></label><label>Reps (optional)<input name="reps" type="number" inputmode="numeric" value="${x?.now.reps || ''}"></label></div>
    <label>Date<input name="date" type="date" max="${C.today()}" value="${C.today()}"></label>
    <fieldset><legend>This weight is</legend><div class="opts two">${[['', 'Total'], ['1', 'Each side']].map(([v, t]) => `<label class="opt"><input type="radio" name="side" value="${v}" ${!!l?.side === !!v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
    <p class="err" role="alert"></p><button class="btn wide big">Save lift</button>
    ${l ? `<div><h2>History</h2><ul class="glog">${[...l.log].reverse().map(e => `<li><span>${nice(e.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span><b>${lw(e)}</b>${l.log.length > 1 ? `<button type="button" class="icon" data-act="lift-rm" data-v="${e.date}" aria-label="Remove ${nice(e.date)}">${I('x')}</button>` : ''}</li>`).join('')}</ul></div><button type="button" class="btn text wide" data-act="lift-del">Delete this lift</button>` : ''}</form>`);
  sheet.scrollTop = 0;
}
function saveLift(f) {
  const x = new FormData(f), id = f.dataset.id, name = x.get('name').trim(), v = parseFloat(x.get('kg')), date = x.get('date'), u = U(), old = S.gym.lifts.find(l => l.id === id), was = old && C.liftInfo(old);
  const kg = was && v === val(was.now.kg, u) ? was.now.kg : C.toKg(v, u);
  if (!name) return showErr(f, { error: 'Enter the name of the exercise.', at: 'name' });
  if (S.gym.lifts.some(l => l.id !== id && l.name.toLowerCase() === name.toLowerCase())) return showErr(f, { error: 'You already have a lift with this name. Open it to update the weight.', at: 'name' });
  if (!C.within(kg, C.LIMITS.lift)) return showErr(f, { error: `Enter a weight between ${C.fmt(C.LIMITS.lift[0], u)} and ${C.fmt(C.LIMITS.lift[1], u)} ${u}.`, at: 'kg' });
  if (!C.isDate(date) || date > C.today()) return showErr(f, { error: 'Choose a date that is not in the future.', at: 'date' });
  const reps = x.get('reps') ? parseFloat(x.get('reps')) : 0;
  if (reps && !(Number.isInteger(reps) && C.within(reps, [1, 200])) || (x.get('reps') && !reps)) return showErr(f, { error: 'Enter reps as a whole number from 1 to 200, or leave it empty.', at: 'reps' });
  const entry = { date, kg, ...(reps && { reps }) };
  const undo = snap(), l = old || { id: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), log: [] };
  /* Renaming alone should not add a new entry to the log. */
  const same = was && kg === was.now.kg && reps === (was.now.reps || 0) && date === C.today() && !!x.get('side') === old.side && name !== old.name;
  l.name = name; l.side = !!x.get('side'); if (!same) C.putLift(l, entry); if (!old) S.gym.lifts.push(l);
  if (!save()) return undo();
  const best = was && C.beats(entry, was.best); sheet.close(); buzz(18); render(true); if (best) setTimeout(() => burstAt($('.lifts') || view, 60), 250); toast(best ? 'New personal best!' : 'Lift saved', 'Undo', undo);
}
const GYM = {
  'gym-part': b => { part = b.dataset.v; const s = $('#pickers .chips').scrollLeft; $('#pickers').innerHTML = pickers(); $('#pickers .chips').scrollLeft = s; $(`[data-act=gym-part][data-v=${part}]`).focus({ preventScroll: true }); },
  'gym-pick': b => { const f = $('#gform'), n = b.dataset.v; f.elements.name.value = n.replace('*', ''); f.elements.side.value = n.endsWith('*') ? '1' : ''; $('.err', f).textContent = ''; $$('[data-act=gym-pick]').forEach(x => x.classList.toggle('on', x === b)); buzz(8); f.elements.kg.focus(); },
  lift: () => liftSheet(), 'ed-lift': b => liftSheet(b.dataset.v),
  cond: b => { const v = +b.dataset.v; S.gym.cond = S.gym.cond?.v === v && S.gym.cond.date === C.today() ? null : { v, date: C.today() }; if (!save()) return; buzz(8); render(true); $(`[data-act=cond][data-v="${v}"]`)?.focus({ preventScroll: true }); },
  'lift-rm': b => { const undo = snap(), id = $('#gform').dataset.id, l = S.gym.lifts.find(x => x.id === id); l.log = l.log.filter(e => e.date !== b.dataset.v); if (!save()) return undo(); render(true); liftSheet(id); toast('Entry removed', 'Undo', () => { undo(); if (sheet.open) sheet.close(); }); },
  'lift-del': () => { const undo = snap(), id = $('#gform').dataset.id; S.gym.lifts = S.gym.lifts.filter(x => x.id !== id); if (!save()) return undo(); sheet.close(); render(true); toast('Lift deleted', 'Undo', undo); }
};

/* ---------- measurements ---------- */
function measureSheet(date) {
  const old = date && S.measures.find(x => x.date === date);
  openSheet(`${head(old ? 'Edit measurements' : 'Add measurements')}<form id="mform" class="form" novalidate data-old="${old ? date : ''}"><p class="hint">In centimetres. Fill in only the ones you want.</p><div class="two">${C.PARTS.map(k => `<label>${cap(k)}<input name="${k}" type="number" inputmode="decimal" step="any" value="${old?.[k] || ''}"></label>`).join('')}<label>Date<input name="date" type="date" max="${C.today()}" value="${old ? date : C.today()}"></label></div><p class="err" role="alert"></p><button class="btn wide big">Save measurements</button>${old ? '<button type="button" class="btn text wide" data-act="m-del">Delete this entry</button>' : ''}</form>`);
}
function saveMeasure(f) {
  const x = new FormData(f), o = { date: x.get('date') };
  for (const k of C.PARTS) if (x.get(k)) { const v = parseFloat(x.get(k)); if (!C.within(v, [10, 300])) return showErr(f, { error: `Enter ${k} between 10 and 300 cm.`, at: k }); o[k] = v; }
  if (!C.isDate(o.date) || o.date > C.today()) return showErr(f, { error: 'Choose a date that is not in the future.', at: 'date' });
  if (Object.keys(o).length < 2) return showErr(f, { error: 'Fill in at least one measurement.', at: 'waist' });
  const undo = snap(), same = S.measures.find(y => y.date === o.date && y.date !== f.dataset.old);
  S.measures = C.sorted(S.measures.filter(y => y.date !== o.date && y.date !== f.dataset.old).concat({ ...same, ...o }));
  if (!save()) return undo(); sheet.close(); buzz(18); render(true); toast('Measurements saved', 'Undo', undo);
}

/* ---------- photos: kept in IndexedDB, resized before saving ---------- */
let dbp, draftPhoto;
/* Two stores: photos (before and after) and meals. Meal photos are read one day at a time, so a year of them never fills the memory. */
const idb = () => dbp ||= new Promise((ok, no) => {
  const r = indexedDB.open('miq-weight-loss', 2);
  r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('photos')) d.createObjectStore('photos', { keyPath: 'id', autoIncrement: true }); if (!d.objectStoreNames.contains('meals')) d.createObjectStore('meals', { keyPath: 'id', autoIncrement: true }).createIndex('date', 'date'); };
  r.onblocked = () => toast('Close other tabs with this app to see your photos.');
  r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); dbp = null; }; ok(r.result); }; r.onerror = () => { dbp = null; no(r.error); };
});
const photoTx = async (fn, store = 'photos') => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction(store, 'readwrite'), r = fn(t.objectStore(store), t); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
/* Stored as plain bytes, because some iPhone versions lose Blobs kept in IndexedDB. */
const bytes = async p => ({ date: p.date, ...(p.meal && { meal: p.meal }), buf: await p.blob.arrayBuffer() });
const jpeg = p => new Blob([p.buf], { type: 'image/jpeg' });
const allPhotos = async () => [...await photoTx(s => s.getAll()), ...await photoTx(s => s.getAll(), 'meals')].map(p => ({ date: p.date, meal: p.meal, blob: jpeg(p) }));
async function loadPhotos(quiet) {
  try { const all = await photoTx(s => s.getAll()); PH.forEach(p => URL.revokeObjectURL(p.url)); PH = C.sorted(all.map(p => { const blob = new Blob([p.buf], { type: 'image/jpeg' }); return { id: p.id, date: p.date, blob, url: URL.createObjectURL(blob) }; })); } catch { PH = []; }
  if (!quiet && tab === 'progress' && S.profile) render(true);
}
async function setPhotos(list) {
  const rows = await Promise.all(list.map(bytes)), d = await idb();
  await new Promise((ok, no) => { const t = d.transaction(['photos', 'meals'], 'readwrite'), a = t.objectStore('photos'), b = t.objectStore('meals'); a.clear(); b.clear(); rows.forEach(r => (r.meal ? b : a).add(r)); t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); });
  MP.date = ''; await loadPhotos(true);
}
const toData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
const toBlob = d => new Blob([Uint8Array.from(atob(d.split(',')[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' });
function photoView() {
  if (!PH.length) return blankArt(Art.photos(myBelt().color), 'Start with one photo', 'Your next one appears beside it, with a slider to compare. Photos stay on this device.');
  const a = PH[0], b = PH.at(-1), lab = p => nice(p.date, { day: 'numeric', month: 'short', year: 'numeric' });
  return `${PH.length > 1 ? `<div class="cmp" style="--x:50%"><img src="${a.url}" alt="Before, ${lab(a)}"><img src="${b.url}" alt="After, ${lab(b)}"><span>${lab(a)}</span><span>${lab(b)}</span><i>${I('left')}${I('right')}</i><input id="cmp" type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div>` : '<p class="hint pad">Add one more photo to compare.</p>'}<div class="shots">${[...PH].reverse().map(p => `<button type="button" data-act="ph-open" data-v="${p.id}" aria-label="Photo from ${lab(p)}"><img src="${p.url}" alt="" loading="lazy">${nice(p.date)}</button>`).join('')}</div>`;
}
/* Opens the camera or gallery and hands back a smaller JPEG. */
function choosePhoto(max, quality, done) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return; const url = URL.createObjectURL(f); let blob;
    try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); blob = await new Promise(r => c.toBlob(r, 'image/jpeg', quality)); if (!blob) throw 0;
    } catch { return toast('This picture could not be opened. Try a JPG or PNG.'); } finally { URL.revokeObjectURL(url); }
    done(blob);
  };
  inp.click();
}
const pickPhoto = () => choosePhoto(1280, .82, b => { draftPhoto = b; photoSheet(); });

/* ---------- meal photos ---------- */
const MAXPICS = 4;
async function showMealPics(force) {
  const date = ciDate;
  if (force || MP.date !== date) {
    let rows = []; try { rows = await photoTx(s => s.index('date').getAll(date), 'meals'); } catch {}
    if (date !== ciDate) return; MP.list.forEach(p => URL.revokeObjectURL(p.url)); MP = { date, list: rows.map(p => ({ id: p.id, meal: p.meal, url: URL.createObjectURL(jpeg(p)) })) };
  }
  for (const box of $$('[data-pics]')) {
    const m = box.dataset.pics, l = MP.list.filter(p => p.meal === m), t = $(`[data-thumb=${m}]`);
    box.innerHTML = l.map((p, i) => `<button type="button" data-act="mp-open" data-v="${p.id}" aria-label="Open ${m} photo ${i + 1}"><img src="${p.url}" alt=""></button>`).join('') + (l.length < MAXPICS ? `<button type="button" class="add ${l.length ? '' : 'wide'}" data-act="mp-add" data-v="${m}" aria-label="Add ${m} photo">${I('cam')}${l.length ? '' : 'Add photo'}</button>` : '');
    t.innerHTML = l.length ? `<img src="${l[0].url}" alt="">` : '';
  }
}
/* Keeps the number of photos with the meal, so a photo alone counts as a logged meal. */
function countPics(date, m, n) {
  const d = S.days[date] ||= {}, all = d.meals ||= {}, x = { text: '', ...all[m] }; if (n) x.pic = n; else delete x.pic;
  if (x.text || x.kcal || x.pic) all[m] = x; else delete all[m]; if (!Object.keys(all).length) delete d.meals;
  const ok = dayChanged(date), s = date === ciDate && $(`[data-sum=${m}]`); if (s) s.textContent = mealSum(x); return ok;
}
const picCount = async (date, m) => (await photoTx(s => s.index('date').getAll(date), 'meals')).filter(p => p.meal === m).length;
async function putMealPic(row) { await photoTx(s => s.add(row), 'meals'); countPics(row.date, row.meal, await picCount(row.date, row.meal)); if (tab === 'checkin') await showMealPics(true); }
const MEALPIC = {
  'mp-add': b => { const date = ciDate, meal = b.dataset.v; choosePhoto(960, .74, async blob => { try { await putMealPic(await bytes({ date, meal, blob })); } catch { return toast('The photo could not be saved. Your storage may be full.'); } buzz(18); toast('Photo added'); }); },
  'mp-open': b => { const p = MP.list.find(x => x.id === +b.dataset.v); openSheet(`${head(cap(p.meal))}<div class="form m-view"><img class="big-ph" src="${p.url}" alt="${cap(p.meal)} on ${nice(MP.date)}"><button type="button" class="btn text wide" data-act="mp-del" data-v="${p.id}">Delete this photo</button></div>`); },
  'mp-del': async b => { const id = +b.dataset.v, date = MP.date; let row; try { row = await photoTx(s => s.get(id), 'meals'); await photoTx(s => s.delete(id), 'meals'); countPics(date, row.meal, await picCount(date, row.meal)); } catch { return toast('The photo could not be deleted. Try again.'); }
    sheet.close(); if (tab === 'checkin') await showMealPics(true); const { id: _, ...keep } = row; toast('Photo deleted', 'Undo', () => putMealPic(keep).catch(() => toast('The photo could not be restored.'))); }
};
let sheetUrl;
function photoSheet(id) {
  const p = id && PH.find(x => x.id === id); URL.revokeObjectURL(sheetUrl); sheetUrl = p ? '' : URL.createObjectURL(draftPhoto);
  openSheet(`${head(p ? 'Photo' : 'Add photo')}<form id="phform" class="form" novalidate data-id="${p ? id : ''}"><img class="big-ph" src="${p ? p.url : sheetUrl}" alt="Selected photo"><label>Date taken<input name="date" type="date" max="${C.today()}" value="${p ? p.date : C.today()}"></label><p class="err" role="alert"></p><button class="btn wide big">${p ? 'Save date' : 'Save photo'}</button>${p ? '<button type="button" class="btn text wide" data-act="ph-del">Delete this photo</button>' : ''}</form>`);
}
async function savePhoto(f) {
  const date = f.elements.date.value, id = +f.dataset.id; if (!C.isDate(date) || date > C.today()) return showErr(f, { error: 'Choose a date that is not in the future.', at: 'date' });
  const old = PH.find(p => p.id === id), btn = $('.btn.big', f); btn.disabled = true;
  try { const r = await bytes({ date, blob: old ? old.blob : draftPhoto }); await photoTx(s => old ? s.put({ ...r, id }) : s.add(r)); } catch { btn.disabled = false; return showErr(f, { error: 'The photo could not be saved. Your storage may be full.' }); }
  sheet.close(); buzz(18); await loadPhotos(); toast(old ? 'Date saved' : 'Photo saved on this device');
}

const FORMS = { woform: saveWorkout, mform: saveMeasure, phform: savePhoto, gform: saveLift };
const MORE = {
  quick: quickSheet, workout: () => workoutSheet(), 'ed-workout': b => workoutSheet(b.dataset.v), measure: () => measureSheet(), 'ed-measure': b => measureSheet(b.dataset.v), photo: pickPhoto, 'ph-open': b => photoSheet(+b.dataset.v),
  'q-meal': () => { sheet.close(); const h = new Date().getHours(); openMeal = h < 11 ? 'breakfast' : h < 16 ? 'lunch' : h < 22 ? 'dinner' : 'snacks'; go('checkin'); setTimeout(() => { const i = $(`[data-meal=${openMeal}]`); openMeal = ''; i?.scrollIntoView({ block: 'center' }); i?.focus(); }, 80); },
  'q-sun': () => { sheet.close(); MORE['p-check']({ dataset: { v: 'sun' } }); },
  sun: b => { const was = day(ciDate).sun || 0, n = Math.min(600, Math.max(0, was + +b.dataset.v)); if (n === was || !setDay('sun', n)) return; buzz(10); $('#sunv').textContent = n; $$('.sunny path').forEach((p, i) => p.classList.toggle('on', i < Math.round(n / 5))); },
  'q-water': () => { const t = C.today(), undo = snap(); (S.days[t] ||= {}).water = Math.min(10000, (day(t).water || 0) + 250); const won = C.syncChallenge(S, t); if (!save()) return undo(); sheet.close(); buzz(12); if (tab === 'home' || tab === 'checkin') render(true); toast(won ? 'Water logged. Challenge completed!' : `Water: ${litres(day(t).water)} L today`, 'Undo', undo); },
  ch: b => { const t = C.today(), c = C.challenge(S, t), n = Math.max(0, Math.min(c.goal, c.n + +b.dataset.v)); (S.days[t] ||= {}).ch = n ? { id: c.id, n, ...(c.done && { done: true }) } : undefined; if (!n) delete S.days[t].ch; buzz(10); dayChanged(t); refreshHome(); },
  'p-water': () => { const t = C.today(), ml = Math.min(10000, (day(t).water || 0) + 250); (S.days[t] ||= {}).water = ml; buzz(10); dayChanged(t); refreshHome(); },
  'p-check': b => { const id = b.dataset.v; go('checkin'); setTimeout(() => { const el = id === 'meals' ? $('.meals') : $('#' + id); el?.scrollIntoView({ block: 'center' }); if (id !== 'meals') el?.focus({ preventScroll: true }); }, 80); },
  poke: () => { const was = poseNow(); buzz(12); clearTimeout(MORE.pokeT); $('#scene').outerHTML = sceneView(was === 'kick' ? 'proud' : 'kick', 0); $('#scene h2').textContent = HI[was][1]; $('.hero-btn').focus({ preventScroll: true }); MORE.pokeT = setTimeout(() => { if ($('#scene')) { const f = document.activeElement === $('.hero-btn'); $('#scene').outerHTML = sceneView(); if (f) $('.hero-btn').focus({ preventScroll: true }); } }, 2200); },
  like: b => { const o = S.profile || draft, l = o.likes ||= [], v = b.dataset.v, on = !l.includes(v); o.likes = on ? [...l, v] : l.filter(x => x !== v); b.setAttribute('aria-pressed', on); buzz(8); if (S.profile) save(); },
  level: b => { draft.level = +b.dataset.v; $$('[data-act=level]').forEach(x => x.setAttribute('aria-pressed', x === b)); buzz(8); }, 'ob-next3': () => { step = 4; onboard(); },
  week: b => { const n = C.addDays(week, +b.dataset.v); if (n <= C.monday(C.today())) { week = n; render(true); } }, wtab: b => { wtab = b.dataset.v; render(); },
  'ex-add': () => { $('.exl').insertAdjacentHTML('beforeend', exRow()); $('.ex:last-child input').focus(); }, 'ex-del': b => b.closest('.ex').remove(),
  again: () => { const w = S.workouts.find(x => x.id === $('#woform').dataset.id); workoutSheet(null, { ...structuredClone(w), id: undefined, date: C.today() }); toast('Copied. Change anything, then save.'); },
  'wo-del': () => { const id = $('#woform').dataset.id, undo = snap(), w = S.workouts.find(x => x.id === id); if (!setWorkouts(S.workouts.filter(x => x.id !== id), [w.date])) return undo(); sheet.close(); render(true); toast('Workout deleted', 'Undo', undo); },
  'm-del': () => { const undo = snap(), d = $('#mform').dataset.old; S.measures = S.measures.filter(x => x.date !== d); if (!save()) return undo(); sheet.close(); render(true); toast('Entry deleted', 'Undo', undo); },
  'ph-del': async () => { const p = PH.find(x => x.id === +$('#phform').dataset.id), keep = await bytes(p); await photoTx(s => s.delete(p.id)); sheet.close(); await loadPhotos(); toast('Photo deleted', 'Undo', async () => { await photoTx(s => s.add(keep)); loadPhotos(); }); },
  't-go': timerGo, 't-reset': () => { timerReset(); render(true); }, 't-mode': b => { timerReset(); T.mode = b.dataset.v; keepT(); render(true); },
  't-pre': b => { const [, work, rest, rounds] = PRESETS[+b.dataset.v]; T.iv = { work, rest, rounds }; keepT(); render(true); },
  't-set': b => { const k = b.dataset.k, v = +b.dataset.v, lim = { cd: [30, 10800], work: [5, 3600], rest: [0, 3600], rounds: [1, 50] }[k], o = k === 'cd' ? T : T.iv, sel = `[data-k=${k}][data-v="${v}"]`; T.iv = { ...T.iv }; (k === 'cd' ? T : T.iv)[k] = Math.min(lim[1], Math.max(lim[0], o[k] + v)); buzz(5); keepT(); render(true); $(sel)?.focus({ preventScroll: true }); },
  't-save': () => workoutSheet(null, { min: Math.max(1, Math.round(elapsed() / 60)) })
};

/* ---------- events ---------- */
const ACT = {
  tab: b => go(b.dataset.v), add: () => weightSheet(), edit: b => weightSheet(b.dataset.v), close: () => sheet.close(), backup, restore,
  range: b => { range = +b.dataset.v; $$('.chart-card .seg [data-act=range]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.v === range)); drawChart(); },
  nudge: b => { const i = $('[name=kg]', sheet), v = parseFloat(i.value) || C.toUnit(C.currentKg(S), U()); i.value = (v + +b.dataset.v).toFixed(1); sheet.place(); buzz(5); },
  del: () => { const d = $('#wform').dataset.old, before = structuredClone(S.weights); S.weights = S.weights.filter(w => w.date !== d); save(); sheet.close(); render(true); toast('Entry deleted', 'Undo', () => { S.weights = before; save(); render(true); }); },
  day: b => { const n = C.addDays(ciDate, +b.dataset.v); if (n <= C.today()) { ciDate = n; render(true); } },
  water: b => { const was = day(ciDate).water || 0, ml = Math.min(10000, Math.max(0, was + +b.dataset.v)); if (ml === was || !setDay('water', ml)) return;
    $('#ml').textContent = litres(ml); $('#fill').style.setProperty('--l', waterPct(ciDate) + '%'); buzz(10);
    const g = $('.glass'); if (ml > was && !calm.matches) g.animate([{ transform: 'none' }, { transform: 'scale(1.05,.96)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
    if (was < S.settings.waterGoal && ml >= S.settings.waterGoal) { burstAt(g, 36); toast('Water goal reached'); } },
  pick: b => { const k = b.dataset.k, v = +b.dataset.v, nv = day(ciDate)[k] === v ? 0 : v; if (!setDay(k, nv)) return; buzz(8); $$(`[data-k=${k}]`).forEach(x => x.setAttribute('aria-pressed', +x.dataset.v === nv)); },
  unit: b => { S.settings.unit = b.dataset.v; save(); render(true); },
  'ob-next': () => { step = 1; onboard(); }, 'ob-back': () => { step--; onboard(); }, 'ob-done': finish,
  'ob-unit': b => { const f = $('#obform'), u = draft.unit, x = new FormData(f), kg = k => { const n = parseFloat(x.get(k)); return isNaN(n) ? undefined : C.toKg(n, u); };
    Object.assign(draft, { name: x.get('name'), height: x.get('height'), startDate: x.get('startDate'), startKg: kg('start'), currentKg: kg('current'), unit: b.dataset.v }); onboard(); },
  'do-restore': async () => { const r = pending; pending = null; if (r) swap(r.state, 'Backup restored', r.photos && await Promise.all(r.photos.map(async p => ({ date: p.date, meal: p.meal, blob: toBlob(p.data) })))); },
  wipe: () => openSheet(`${head('Delete all my data?')}<p class="hint">This removes your profile, weights, workouts, photos and every check-in from this device. Without a backup file they cannot be recovered later.</p><div class="form"><button type="button" class="btn wide" data-act="backup-first">Back up first</button><button type="button" class="btn ghost wide" data-act="do-wipe">Delete everything</button><button type="button" class="btn text wide" data-act="close">Cancel</button></div>`),
  'backup-first': () => { sheet.close(); backup(); }, 'do-wipe': () => swap(C.blank(), 'All data deleted', []),
  ...MORE, ...PLAY, ...GYM, ...MEALPIC, ...SHARE
};
document.addEventListener('click', e => { if (e.target === sheet) return sheet.close(); const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act]?.(b); });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'wform') return saveWeight(f);
  if (FORMS[f.id]) return FORMS[f.id](f);
  if (f.id === 'obform') { const r = readProfile(f, draft.unit, draft); if (r.error) return showErr(f, r); Object.assign(draft, r.p); step++; return onboard(); }
  if (f.id === 'pform') { const r = readProfile(f, U(), S.profile); if (r.error) return showErr(f, r); if (r.p.targetKg !== S.profile.targetKg) S.reached = r.p.targetKg && C.latest(S) && C.currentKg(S) <= r.p.targetKg ? r.p.targetKg : null; S.profile = { ...S.profile, ...r.p }; if (save()) { buzz(12); render(true); toast('Changes saved'); } }
});
document.addEventListener('input', e => {
  const t = e.target, f = t.form;
  if (f) { const er = $('.err', f); if (er) er.textContent = ''; }
  if (f && (f.id === 'pform' || (f.id === 'obform' && step === 2))) lowCheck(f, f.id === 'pform' ? parseFloat(f.elements.height.value) : draft.height, f.id === 'pform' ? U() : draft.unit);
  if (f?.id === 'obform' && t.name === 'start' && !f.elements.current.dataset.own) f.elements.current.value = t.value;
  if (t.name === 'current') t.dataset.own = 1;
  if (t.id === 'steps' || t.id === 'exercise') { const n = Math.round(parseFloat(t.value) || 0), ok = C.within(n, C.LIMITS[t.id]); t.setAttribute('aria-invalid', !ok); if (ok) setDay(t.id, n); }
  if (t.id === 'sleep') { const n = +t.value; t.style.setProperty('--p', n / 14); $('#sleepv').innerHTML = n ? `${n}<small>hours</small>` : '<small>Not set</small>'; setDay('sleep', n); buzz(3); }
  if (t.id === 'note') setDay('note', t.value);
  if (t.dataset.meal) setMeal(t);
  if (t.dataset.rev) { const r = S.reviews[week] ||= {}; if (t.value.trim()) r[t.dataset.rev] = t.value; else delete r[t.dataset.rev]; if (!Object.keys(r).length) delete S.reviews[week]; save(); }
  if (t.id === 'cmp') t.parentNode.style.setProperty('--x', t.value + '%');
});
document.addEventListener('change', e => {
  const t = e.target, g = t.id === 'waterGoal' ? [250, 10000, Math.round(parseFloat(t.value) * 1000)] : t.id === 'stepGoal' ? [500, 100000, Math.round(parseFloat(t.value))] : null;
  if ((t.id === 'steps' || t.id === 'exercise') && t.getAttribute('aria-invalid') === 'true') { t.value = day(ciDate)[t.id] || ''; t.removeAttribute('aria-invalid'); toast('That number is out of range, so it was not saved.'); }
  if (g) { if (C.within(g[2], [g[0], g[1]])) { S.settings[t.id] = g[2]; if (save()) toast('Goal saved'); } else { t.value = t.id === 'waterGoal' ? S.settings.waterGoal / 1000 : S.settings.stepGoal; toast('That goal is out of range, so it was not saved.'); } }
});
sheet.addEventListener('close', () => $('.stage', sheet)?.replaceChildren());
sheet.addEventListener('close', () => PL || park());
/* Another tab changed the data, or the phone was left open past midnight. */
addEventListener('storage', e => { if (e.key === KEY) { S = load(); meet(); loadPhotos(); if (sheet.open) sheet.close(); render(true); } });
let seen = C.today();
document.addEventListener('visibilitychange', () => { if (!document.hidden && seen !== C.today()) { if (ciDate === seen) ciDate = C.today(); seen = C.today(); if (S.profile && !sheet.open) render(true); } });
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; drawChart(); } });

const h0 = location.hash.slice(1); if (VIEWS[h0]) tab = h0;
meet(); render(); loadPhotos(); timerBoot();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
