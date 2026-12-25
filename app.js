(() => {
const C = window.Core, KEY = 'miq-weight-loss:v1';
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const view = $('#view'), nav = $('#nav'), sheet = $('#sheet');

/* ---------- state ---------- */
let S = load(), tab = 'home', range = 30, ciDate = C.today(), shownKg = null, step = 0, draft = null, pending = null;
function load() {
  try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && r.v === 1) return Object.assign(C.blank(), r); } catch {}
  return C.blank();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch { toast('Could not save. Your browser is blocking storage or it is full.'); return false; }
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
  save: '<path d="M12 4v11m-4.500-4L12 15.500 16.500 11M5 19.500h14"/>', up: '<path d="M12 15.500V4.500M7.500 9 12 4.500 16.500 9M5 19.500h14"/>',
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
  const col = ['#FF3B4E', '#FF7582', '#D81E34', '#F4F6FB'];
  const ps = Array.from({ length: n }, (_, i) => { const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 8;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, w: 4 + Math.random() * 5, h: 2 + Math.random() * 3, r: a, s: (Math.random() - .5) * .3, c: col[i % 4] }; });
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
  (sheet.open ? sheet : document.body).append(t);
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
  if (!pts.length) { box.innerHTML = `<div class="empty"><p>No weight logged in this period.</p><button type="button" class="btn ghost" data-act="add">Log weight</button></div>`; return; }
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
const VIEWS = {
  home() {
    const p = S.profile, t = C.today(), d = day(t), kg = C.currentKg(S), lose = p.goal === 'lose';
    const wk = C.weekCheckins(S, t), frac = lose ? C.lossProgress(S) : wk / 7, left = lose ? Math.max(0, kg - p.targetKg) : 0;
    const change = kg - p.startKg;
    const hero = `<p class="lbl">Current weight</p><p class="huge"><span id="kg">${W(shownKg ?? p.startKg)}</span><small>${U()}</small></p><p class="sub">${lose ? (left ? `${Math.round(frac * 100)}% of the way` : 'Target reached') : `${wk} of 7 days checked in`}</p>`;
    const stats = lose ? [['Start', W(p.startKg)], ['Target', W(p.targetKg)], ['To go', W(left)]] : [['Start', W(p.startKg)], ['Change', (change > .049 ? '+' : '') + W(change)], ['Goal', p.goal === 'maintain' ? 'Maintain' : 'Fitness']];
    const tile = (ic, name, val, unit, pct) => `<button type="button" class="card tile" data-act="tab" data-v="checkin" aria-label="${name}: ${val}${unit ? ' ' + unit : ''}"><span class="tile-top">${I(ic)}<span>${name}</span></span><span class="tile-val">${val}<small>${unit}</small></span><span class="bar"><i style="--p:${Math.min(1, pct || 0)}"></i></span></button>`;
    return `<header class="top"><div><h1>${greeting()}${p.name ? `, ${esc(p.name)}` : ''}</h1><p>${nice(t, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div><span class="mark" aria-hidden="true">MIQ</span></header>
      <section class="card hero">${dial(frac, hero)}<dl class="stats">${stats.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
      ${C.backupDue(S, t) ? `<section class="card note">${I('save')}<p>${S.lastBackup ? 'It has been a week since your last backup.' : 'Your records exist only on this phone.'}</p><button type="button" class="btn ghost" data-act="backup">Back up</button></section>` : ''}
      ${chartCard()}
      <h2 class="out">Today</h2><div class="tiles">
      ${tile('drop', 'Water', litres(d.water || 0), `/ ${litres(S.settings.waterGoal)} L`, waterPct(t) / 100)}
      ${tile('steps', 'Steps', (d.steps || 0).toLocaleString('en'), `/ ${S.settings.stepGoal.toLocaleString('en')}`, (d.steps || 0) / S.settings.stepGoal)}
      ${tile('moon', 'Sleep', d.sleep || '–', d.sleep ? 'h' : '', (d.sleep || 0) / 8)}
      ${tile('move', 'Exercise', d.exercise || 0, 'min', (d.exercise || 0) / 30)}</div>`;
  },
  weight() {
    const p = S.profile, kg = C.currentKg(S), list = C.sorted(S.weights).reverse(), b = C.bmi(kg, p.height), ch = kg - p.startKg;
    return `<header class="top"><div><h1>Weight</h1><p>${list.length} ${list.length === 1 ? 'entry' : 'entries'}</p></div><button type="button" class="btn" data-act="add">${I('plus')}Log weight</button></header>
      <section class="card"><dl class="stats flat"><div><dt>Current</dt><dd>${W(kg)}</dd></div><div><dt>Since start</dt><dd>${ch > .049 ? '+' : ''}${W(ch)}</dd></div><div><dt>BMI</dt><dd>${b.toFixed(1)}</dd></div></dl><p class="hint">The healthy BMI range for adults is 18.5 to 24.9. It does not account for muscle.</p></section>
      ${chartCard()}
      <h2 class="out">History</h2>${list.length ? `<ul class="card list">${list.map((w, i) => { const pr = list[i + 1], df = pr ? w.kg - pr.kg : 0;
        return `<li><button type="button" data-act="edit" data-v="${w.date}"><span><b>${nice(w.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</b>${w.note ? `<em>${esc(w.note)}</em>` : ''}</span><span class="num">${W(w.kg)}<small>${pr ? (Math.abs(df) < .05 ? 'same' : `${df > 0 ? '▲' : '▼'} ${W(Math.abs(df))}`) : 'first'}</small></span></button></li>`; }).join('')}</ul>` : `<div class="card empty"><p>Your entries will appear here.</p><button type="button" class="btn" data-act="add">Log weight</button></div>`}`;
  },
  checkin() {
    const d = day(ciDate), t = C.today();
    return `<header class="top"><div><h1>Check-in</h1><p>Saves as you go</p></div></header>
      <div class="datebar"><button type="button" class="icon" data-act="day" data-v="-1" aria-label="Previous day">${I('left')}</button><b>${dayName(ciDate)}</b><button type="button" class="icon" data-act="day" data-v="1" aria-label="Next day" ${ciDate >= t ? 'disabled' : ''}>${I('right')}</button></div>
      <section class="card water"><div class="glass" aria-hidden="true"><div class="fill" id="fill" style="--l:0%"><i></i><i></i></div></div>
        <div class="w-body"><h2>Water</h2><p class="mid"><span id="ml">${litres(d.water || 0)}</span><small>/ ${litres(S.settings.waterGoal)} L</small></p><div class="pair"><button type="button" class="icon" data-act="water" data-v="-250" aria-label="Remove 250 ml">${I('minus')}</button><button type="button" class="btn grow" data-act="water" data-v="250">${I('plus')}250 ml</button></div></div></section>
      <section class="card two"><label>Steps<input id="steps" type="number" inputmode="numeric" min="0" max="100000" step="1" placeholder="0" value="${d.steps || ''}"></label><label>Exercise (min)<input id="exercise" type="number" inputmode="numeric" min="0" max="1440" step="1" placeholder="0" value="${d.exercise || ''}"></label></section>
      <section class="card"><div class="row"><h2><label for="sleep">Sleep</label></h2><p class="mid s" id="sleepv">${d.sleep ? `${d.sleep}<small>hours</small>` : '<small>Not set</small>'}</p></div><input id="sleep" type="range" min="0" max="14" step="0.5" value="${d.sleep || 0}" style="--p:${(d.sleep || 0) / 14}"></section>
      <section class="card"><h2>Mood</h2><div class="opts faces" role="group" aria-label="Mood">${MOODS.map((m, i) => `<button type="button" data-act="pick" data-k="mood" data-v="${i + 1}" aria-pressed="${d.mood === i + 1}">${face(i + 1)}<span>${m}</span></button>`).join('')}</div>
        <h2 class="gap">Energy</h2><div class="opts" role="group" aria-label="Energy">${ENERGY.map((m, i) => `<button type="button" data-act="pick" data-k="energy" data-v="${i + 1}" aria-pressed="${d.energy === i + 1}">${m}</button>`).join('')}</div></section>
      <section class="card"><label>Note<textarea id="note" rows="3" maxlength="1000" placeholder="How did the day go?">${esc(d.note)}</textarea></label></section>`;
  },
  profile() {
    const p = S.profile, s = S.settings;
    return `<header class="top"><div><h1>Profile</h1><p>Stored only on this device</p></div></header>
      <form class="card form" id="pform" novalidate>${profileFields({ ...p, unit: U() })}${goalFields({ ...p, unit: U() })}<p class="err" role="alert"></p><button class="btn wide">Save changes</button></form>
      <section class="card form"><h2>Units and daily goals</h2><div class="row"><span>Weight unit</span><div class="seg" role="group" aria-label="Weight unit">${['kg', 'lb'].map(u => `<button type="button" data-act="unit" data-v="${u}" aria-pressed="${U() === u}">${u}</button>`).join('')}</div></div>
        <div class="two"><label>Water (L)<input id="waterGoal" type="number" inputmode="decimal" step="0.25" min="0.25" max="10" value="${s.waterGoal / 1000}"></label><label>Steps<input id="stepGoal" type="number" inputmode="numeric" step="500" min="500" max="100000" value="${s.stepGoal}"></label></div></section>
      <section class="card form"><h2>Your data</h2><p class="hint">${S.lastBackup ? `Last backup: ${nice(S.lastBackup, { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'No backup yet.'} Clearing browser data or changing phones removes your records, so keep a backup file somewhere safe.</p>
        <button type="button" class="btn wide" data-act="backup">${I('save')}Back up now</button><button type="button" class="btn ghost wide" data-act="restore">${I('up')}Restore from a backup</button><button type="button" class="btn text wide" data-act="wipe">Delete all my data</button></section>
      <p class="hint center">This app records your progress. It does not give medical advice.</p>`;
  }
};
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
function onboard() {
  nav.hidden = true; draft ??= { unit: 'kg', goal: 'lose', startDate: C.today() };
  const back = `<button type="button" class="icon" data-act="ob-back" aria-label="Back">${I('left')}</button><div class="prog" aria-label="Step ${step} of 3">${[1, 2, 3].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  const cur = draft.currentKg ?? draft.startKg;
  view.className = 'ob';
  view.innerHTML = [
    () => `<div class="welcome"><div class="logo"><span>MIQ</span></div><h1>MIQ Weight Loss Journey</h1><p>Discipline. Healthier you. Stronger tomorrow.</p></div><div class="foot"><button type="button" class="btn wide big" data-act="ob-next">Start my journey</button><button type="button" class="btn text wide" data-act="restore">I have a backup file</button></div>`,
    () => `<div class="ob-top">${back}</div><h1>Your details</h1><p class="lead">Nothing you enter leaves this device.</p><form id="obform" class="form" novalidate><div class="row"><span>Weight unit</span><div class="seg" role="group" aria-label="Weight unit">${['kg', 'lb'].map(u => `<button type="button" data-act="ob-unit" data-v="${u}" aria-pressed="${draft.unit === u}">${u}</button>`).join('')}</div></div>${profileFields(draft)}<label>Current weight (${draft.unit})<input name="current" type="number" inputmode="decimal" step="any" value="${val(cur, draft.unit)}"></label><p class="err" role="alert"></p><button class="btn wide big">Continue</button></form>`,
    () => `<div class="ob-top">${back}</div><h1>What are you aiming for?</h1><p class="lead">You can change this later.</p><form id="obform" class="form" novalidate>${goalFields(draft)}<p class="err" role="alert"></p><button class="btn wide big">Continue</button></form>`,
    () => `<div class="ob-top">${back}</div>${dial(draft.goal === 'lose' ? Math.max(0, Math.min(1, (draft.startKg - draft.currentKg) / (draft.startKg - draft.targetKg))) : 0, `<p class="lbl">Today</p><p class="huge">${C.fmt(draft.currentKg, draft.unit)}<small>${draft.unit}</small></p><p class="sub">${draft.goal === 'lose' ? `Target ${C.fmt(draft.targetKg, draft.unit)}` : draft.goal === 'maintain' ? 'Maintain weight' : 'Improve fitness'}</p>`)}<div class="center"><h1>Your journey starts today</h1><p class="lead">Log your weight and check in. One day at a time.</p></div><div class="foot"><button type="button" class="btn wide big" data-act="ob-done">Open my dashboard</button></div>`
  ][step]();
  const f = $('#obform'); if (f && step === 2) lowCheck(f, draft.height, draft.unit);
  playDial(); scrollTo(0, 0);
}
function finish() {
  const { unit, currentKg, ...p } = draft;
  S = C.blank(); S.settings.unit = unit;
  S.profile = { name: p.name, height: p.height, startKg: p.startKg, targetKg: p.targetKg, startDate: p.startDate, goal: p.goal };
  if (p.startDate < C.today()) C.putWeight(S, { date: p.startDate, kg: p.startKg, note: '' });
  C.putWeight(S, { date: C.today(), kg: currentKg, note: '' });
  if (p.goal === 'lose' && currentKg <= p.targetKg) S.reached = p.targetKg;
  if (!save()) return;
  draft = null; step = 0; tab = 'home'; navigator.storage?.persist?.().catch(() => {});
  render();
}

/* ---------- render ---------- */
const TABS = [['home', 'Home', 'home'], ['weight', 'Weight', 'scale'], null, ['checkin', 'Check-in', 'check'], ['profile', 'Profile', 'user']];
function render(keep) {
  if (!S.profile) return onboard();
  const y = scrollY;
  nav.hidden = false; view.className = keep ? 'still' : 'enter'; view.innerHTML = VIEWS[tab]();
  if (!nav.firstChild) nav.innerHTML = `<i class="pill"></i>` + TABS.map(t => t ? `<button type="button" data-act="tab" data-v="${t[0]}">${I(t[2])}<span>${t[1]}</span></button>` : `<button type="button" class="fab" data-act="add" aria-label="Log weight">${I('plus')}</button>`).join('');
  $$('[data-act=tab]', nav).forEach(b => b.dataset.v === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  nav.style.setProperty('--at', TABS.findIndex(t => t && t[0] === tab));
  if (tab === 'home') { const kg = C.currentKg(S); count($('#kg'), C.toUnit(shownKg ?? S.profile.startKg, U()), C.toUnit(kg, U())); shownKg = kg; playDial(); }
  if (tab === 'checkin') requestAnimationFrame(() => $('#fill')?.style.setProperty('--l', waterPct(ciDate) + '%'));
  drawChart(); scrollTo(0, keep ? y : 0);
}
function go(t) { if (t === 'checkin' && tab !== t) ciDate = C.today(); if (location.hash.slice(1) === t || (!location.hash && t === 'home')) { tab = t; render(); } else location.hash = t; }
addEventListener('hashchange', () => { if (sheet.open) sheet.close(); const t = location.hash.slice(1); tab = VIEWS[t] ? t : 'home'; if (S.profile) render(); });

/* ---------- weight sheet ---------- */
function openSheet(html) { sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); }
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
function setDay(k, v) {
  const d = S.days[ciDate] ||= {}; if (v) d[k] = v; else delete d[k];
  if (!Object.keys(d).length) delete S.days[ciDate];
  return save();
}

/* ---------- backup ---------- */
async function backup() {
  const prev = S.lastBackup; S.lastBackup = C.today();
  const name = `miq-journey-backup-${C.today()}.json`, text = C.makeBackup(S), file = new File([text], name, { type: 'application/json' });
  try {
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else throw 0;
  } catch (e) {
    if (e?.name === 'AbortError') { S.lastBackup = prev; return toast('Backup cancelled'); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
  }
  save(); render(true); toast('Backup file created. Check that you can find it.');
}
function restore() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    if (f.size > 2e7) return toast('This file is too large to be a backup.');
    const r = C.readBackup(await f.text()); if (r.error) return toast(r.error);
    pending = r.state; const n = r.state.weights.length, d = Object.keys(r.state.days).length;
    openSheet(`${head('Restore this backup?')}<dl class="stats flat"><div><dt>Weights</dt><dd>${n}</dd></div><div><dt>Check-ins</dt><dd>${d}</dd></div><div><dt>Latest</dt><dd>${n ? nice(C.latest(r.state).date) : '–'}</dd></div></dl>${r.skipped ? `<p class="hint">${r.skipped} unreadable ${r.skipped === 1 ? 'record' : 'records'} will be skipped.</p>` : ''}<p class="hint">${S.profile ? 'This replaces everything in the app now. You can undo it straight after.' : 'Your records will be loaded onto this device.'}</p><div class="form"><button type="button" class="btn wide big" data-act="do-restore">Restore</button><button type="button" class="btn text wide" data-act="close">Cancel</button></div>`);
  };
  inp.click();
}
function swap(next, msg) {
  const old = S; S = next; if (!save()) { S = old; return; }
  sheet.close(); draft = null; step = 0; shownKg = null; tab = 'home'; if (location.hash) history.replaceState(null, '', location.pathname + location.search); render();
  toast(msg, old.profile ? 'Undo' : '', () => { S = old; save(); shownKg = null; render(); });
}

/* ---------- events ---------- */
const ACT = {
  tab: b => go(b.dataset.v), add: () => weightSheet(), edit: b => weightSheet(b.dataset.v), close: () => sheet.close(), backup, restore,
  range: b => { range = +b.dataset.v; $$('[data-act=range]').forEach(x => x.setAttribute('aria-pressed', x === b)); drawChart(); },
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
  'do-restore': () => { const n = pending; pending = null; if (n) swap(n, 'Backup restored'); },
  wipe: () => openSheet(`${head('Delete all my data?')}<p class="hint">This removes your profile, ${S.weights.length} ${S.weights.length === 1 ? 'weight' : 'weights'} and every check-in from this device. Without a backup file they cannot be recovered later.</p><div class="form"><button type="button" class="btn wide" data-act="backup-first">Back up first</button><button type="button" class="btn ghost wide" data-act="do-wipe">Delete everything</button><button type="button" class="btn text wide" data-act="close">Cancel</button></div>`),
  'backup-first': () => { sheet.close(); backup(); }, 'do-wipe': () => swap(C.blank(), 'All data deleted')
};
document.addEventListener('click', e => { if (e.target === sheet) return sheet.close(); const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act]?.(b); });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'wform') return saveWeight(f);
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
});
document.addEventListener('change', e => {
  const t = e.target, g = t.id === 'waterGoal' ? [250, 10000, Math.round(parseFloat(t.value) * 1000)] : t.id === 'stepGoal' ? [500, 100000, Math.round(parseFloat(t.value))] : null;
  if ((t.id === 'steps' || t.id === 'exercise') && t.getAttribute('aria-invalid') === 'true') { t.value = day(ciDate)[t.id] || ''; t.removeAttribute('aria-invalid'); toast('That number is out of range, so it was not saved.'); }
  if (g) { if (C.within(g[2], [g[0], g[1]])) { S.settings[t.id] = g[2]; if (save()) toast('Goal saved'); } else { t.value = t.id === 'waterGoal' ? S.settings.waterGoal / 1000 : S.settings.stepGoal; toast('That goal is out of range, so it was not saved.'); } }
});
sheet.addEventListener('close', () => document.body.append($('#toast')));
/* Another tab changed the data, or the phone was left open past midnight. */
addEventListener('storage', e => { if (e.key === KEY) { S = load(); if (sheet.open) sheet.close(); render(true); } });
let seen = C.today();
document.addEventListener('visibilitychange', () => { if (!document.hidden && seen !== C.today()) { if (ciDate === seen) ciDate = C.today(); seen = C.today(); if (S.profile && !sheet.open) render(true); } });
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; drawChart(); } });

const h0 = location.hash.slice(1); if (VIEWS[h0]) tab = h0;
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
