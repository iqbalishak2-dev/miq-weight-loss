/* Pure logic: dates, units, progress, chart range, backup checks. No DOM, so it runs in Node tests too. */
(function (root) {
  const LB = 2.2046226218;
  const LIMITS = { kg: [25, 350], height: [100, 230], water: [0, 10000], steps: [0, 100000], exercise: [0, 1440], sleep: [0, 24], sun: [0, 600], lift: [0.5, 600] };
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const addDays = (s, n) => new Date((dayNum(s) + n) * 864e5).toISOString().slice(0, 10);
  const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && s >= '1900-01-01' && !isNaN(dayNum(s)) && addDays(s, 0) === s;
  const within = (v, [a, b]) => typeof v === 'number' && isFinite(v) && v >= a && v <= b;
  const toUnit = (kg, u) => u === 'lb' ? kg * LB : kg;
  const toKg = (v, u) => u === 'lb' ? v / LB : v;
  const fmt = (kg, u) => toUnit(kg, u).toFixed(1).replace(/^-0\.0$/, '0.0');
  const bmi = (kg, cm) => kg / (cm / 100) ** 2;
  const healthyMinKg = cm => 18.5 * (cm / 100) ** 2;

  const blank = () => ({
    v: 1, profile: null,
    settings: { unit: 'kg', waterGoal: 2500, stepGoal: 8000 },
    weights: [], days: {}, workouts: [], measures: [], reviews: {}, gym: { cond: null, lifts: [] }, lastBackup: null, reached: null
  });
  const sorted = w => [...w].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  const latest = s => s.weights.length ? sorted(s.weights).at(-1) : null;
  const currentKg = s => latest(s)?.kg ?? s.profile.startKg;

  /* One weight per day: saving the same date again replaces it. */
  const putWeight = (s, entry, oldDate) => {
    s.weights = sorted(s.weights.filter(w => w.date !== entry.date && w.date !== oldDate).concat(entry));
  };
  const lossProgress = s => {
    const { startKg, targetKg } = s.profile, total = startKg - targetKg;
    if (!(total > 0)) return 0;
    return Math.min(1, Math.max(0, (startKg - currentKg(s)) / total));
  };
  const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'], PARTS = ['waist', 'hips', 'chest', 'arm', 'thigh'];
  const TYPES = ['Strength', 'Taekwondo', 'Running', 'Walking', 'Swimming', 'Cycling', 'Other'];
  const mealCount = d => MEALS.filter(m => { const x = d?.meals?.[m]; return x && (x.text || x.kcal || x.pic); }).length;
  const dayFilled = d => !!d && (['water', 'steps', 'exercise', 'sleep', 'sun', 'mood', 'energy', 'note'].some(k => d[k]) || mealCount(d) > 0 || !!(d.ch && (d.ch.done || d.ch.n)));
  /* A day counts when anything was logged on it: a check-in, a weight or a workout. */
  const activeDays = s => new Set([...Object.keys(s.days).filter(k => dayFilled(s.days[k])), ...s.weights.map(w => w.date), ...s.workouts.map(w => w.date)]);
  const weekCheckins = (s, t) => { const a = activeDays(s); let n = 0; for (let i = 0; i < 7; i++) if (a.has(addDays(t, -i))) n++; return n; };
  const streak = (s, t) => {
    const a = activeDays(s); let now = 0, best = 0, run = 0, prev = null;
    for (let d = a.has(t) ? t : addDays(t, -1); a.has(d); d = addDays(d, -1)) now++;
    for (const d of [...a].sort()) { run = prev !== null && dayNum(d) - prev === 1 ? run + 1 : 1; prev = dayNum(d); best = Math.max(best, run); }
    return { now, best };
  };
  const exerciseMin = (s, d) => (s.days[d]?.exercise || 0) + s.workouts.reduce((n, w) => n + (w.date === d ? w.min : 0), 0);

  /* Challenges with val() fill themselves from what was logged. The others are counted by hand. */
  const CHALLENGES = [
    { id: 'steps', text: s => `Walk ${s.settings.stepGoal.toLocaleString('en')} steps`, goal: s => s.settings.stepGoal, unit: 'steps', val: (s, d) => s.days[d]?.steps || 0 },
    { id: 'squats', text: () => 'Do 50 squats', goal: () => 50, unit: 'squats', step: 10 },
    { id: 'water', text: () => 'Reach your water goal', goal: s => s.settings.waterGoal, unit: 'ml', val: (s, d) => s.days[d]?.water || 0 },
    { id: 'stretch', text: () => 'Stretch for 10 minutes', goal: () => 10, unit: 'min', step: 5 },
    { id: 'move', text: () => 'Move for 20 minutes', goal: () => 20, unit: 'min', val: (s, d) => exerciseMin(s, d) },
    { id: 'plank', text: () => 'Hold a plank for 2 minutes in total', goal: () => 120, unit: 'sec', step: 30 },
    { id: 'sleep', text: () => 'Sleep at least 7 hours', goal: () => 7, unit: 'hours', val: (s, d) => s.days[d]?.sleep || 0 },
    { id: 'meals', text: () => 'Log three meals', goal: () => 3, unit: 'meals', val: (s, d) => mealCount(s.days[d]) },
    { id: 'stairs', text: () => 'Take the stairs 3 times', goal: () => 3, unit: 'times', step: 1 },
    { id: 'note', text: () => 'Write a note about your day', goal: () => 1, unit: 'note', val: (s, d) => s.days[d]?.note?.trim() ? 1 : 0 },
    { id: 'kicks', text: () => 'Do 100 kicks, 50 on each leg', goal: () => 100, unit: 'kicks', step: 20, like: 'Taekwondo' },
    { id: 'tul', text: () => 'Practise one Tul 5 times', goal: () => 5, unit: 'rounds', step: 1, like: 'Taekwondo' },
    { id: 'run', text: () => 'Run or jog 2 km', goal: () => 2, unit: 'km', step: 0.5, like: 'Running' }
  ];
  const challenge = (s, d) => {
    const saved = s.days[d]?.ch, likes = s.profile?.likes || [], pool = CHALLENGES.filter(c => !c.like || likes.includes(c.like));
    const c = CHALLENGES.find(x => x.id === saved?.id) || pool[(dayNum(d) * 7 + 3) % pool.length], goal = c.goal(s), n = c.val ? c.val(s, d) : saved?.n || 0;
    return { id: c.id, text: c.text(s), unit: c.unit, step: c.step || 0, goal, n, done: n >= goal };
  };
  /* Keeps the stored result in line with what was logged that day. Returns true when it was just completed. */
  const syncChallenge = (s, d) => {
    const x = challenge(s, d), was = !!s.days[d]?.ch?.done;
    if (x.done) (s.days[d] ||= {}).ch = { id: x.id, n: x.n, done: true };
    else if (was) { if (x.step && x.n) s.days[d].ch = { id: x.id, n: x.n }; else delete s.days[d].ch; }
    return x.done && !was;
  };
  const challengesDone = s => Object.values(s.days).filter(d => d.ch?.done).length;

  const milestones = (s, t) => {
    const p = s.profile, best = streak(s, t).best, low = Math.min(p.startKg, ...s.weights.map(w => w.kg)), lost = p.startKg - low + 1e-6, W = s.workouts.length, C = challengesDone(s);
    const list = [['start', 'Go', 'Journey started', true]];
    if (p.goal === 'lose') {
      const total = p.startKg - p.targetKg;
      for (const k of [1, 3, 5, 10]) if (k < total) list.push(['kg' + k, k + ' kg', `Lost ${k} kg`, lost >= k]);
      if (p.targetKg >= healthyMinKg(p.height)) list.push(['target', 'Goal', 'Target reached', low <= p.targetKg]);
    }
    for (const n of [3, 7, 14, 30, 100]) list.push(['day' + n, n + ' d', `${n}-day streak`, best >= n]);
    for (const n of [1, 10, 50]) list.push(['wo' + n, n + '×', n === 1 ? 'First workout' : `${n} workouts`, W >= n]);
    for (const n of [5, 25]) list.push(['ch' + n, n + '×', `${n} challenges`, C >= n]);
    return list.map(([id, mark, label, ok]) => ({ id, mark, label, ok }));
  };

  /* What the shareable card may say. Never body weight itself, and no weight lost for someone under the healthy range. */
  const shareFacts = (s, t) => {
    const p = s.profile, kg = currentKg(s), lost = p.goal === 'lose' && bmi(kg, p.height) >= 18.5 ? p.startKg - kg : 0, W = s.workouts.length, best = streak(s, t).best;
    const min = [...new Set([...Object.keys(s.days), ...s.workouts.map(w => w.date)])].reduce((n, d) => n + exerciseMin(s, d), 0), n = (x, one, many) => x === 1 ? one : many;
    const all = [
      lost > .049 && { id: 'lost', pick: 'Weight lost', kg: lost }, best > 1 && { id: 'streak', pick: 'Best streak', n: best, label: 'day streak' }, W && { id: 'workouts', pick: 'Workouts', n: W, label: n(W, 'workout', 'workouts') },
      { id: 'day', pick: 'Day number', n: Math.max(1, dayNum(t) - dayNum(p.startDate) + 1) }
    ].filter(Boolean);
    return { all, min };
  };

  /* The belt shown on the character. It follows the best streak, so a missed day never takes it away. */
  const BELTS = [[0, 'White', '#F4F6FB'], [3, 'Yellow', '#F5C93B'], [7, 'Green', '#2F9E58'], [14, 'Blue', '#2F6FDB'], [30, 'Red', '#E02A3F'], [100, 'Black', '#20242F']];
  const belt = best => { const i = BELTS.findLastIndex(b => best >= b[0]), n = BELTS[i + 1]; return { name: BELTS[i][1], color: BELTS[i][2], next: n ? n[1] : null, at: n ? n[0] : null }; };

  /* Three tasks for the day. The choice depends only on earlier days and the challenge, so it stays put while you tick things off. */
  const plan = (s, t) => {
    const ch = challenge(s, t), d = s.days[t] || {}, before = sorted(s.weights).filter(w => w.date < t).at(-1), min = exerciseMin(s, t), out = [];
    if (!before || dayNum(t) - dayNum(before.date) >= 3) out.push({ id: 'weigh', text: 'Weigh in', n: s.weights.some(w => w.date === t) ? 1 : 0, goal: 1 });
    out.push({ ...ch, kind: ch.id, id: 'ch' });
    const more = [{ id: 'water', text: 'Drink water', n: d.water || 0, goal: s.settings.waterGoal }, { id: 'move', text: 'Move for 20 minutes', n: min, goal: 20 }, { id: 'sleep', text: 'Log your sleep', n: d.sleep ? 1 : 0, goal: 1 }];
    for (const m of more) if (out.length < 3 && m.id !== ch.id) out.push(m);
    return out.map(x => ({ ...x, done: x.n >= x.goal }));
  };

  /* Gym: each lift keeps a dated log, one weight per day. */
  /* Heavier wins. At the same weight more reps wins, but only when both entries have reps. */
  const beats = (a, b) => a.kg > b.kg + .04 || (Math.abs(a.kg - b.kg) <= .04 && !!b.reps && (a.reps || 0) > b.reps);
  const liftInfo = l => { const log = sorted(l.log), now = log.at(-1), prev = log.at(-2); return { now, best: log.reduce((m, x) => beats(x, m) ? x : m), change: prev ? now.kg - prev.kg : 0, reps: prev?.reps && now.reps ? now.reps - prev.reps : 0, n: log.length }; };
  const putLift = (l, entry) => { l.log = sorted(l.log.filter(x => x.date !== entry.date).concat(entry)); };

  const monday = d => addDays(d, -((dayNum(d) + 3) % 7));
  const weekStats = (s, m) => {
    const ds = Array.from({ length: 7 }, (_, i) => addDays(m, i)), a = activeDays(s), end = ds[6];
    const avg = k => { const v = ds.map(d => s.days[d]?.[k]).filter(Boolean); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
    const ws = sorted(s.weights), inW = ws.filter(w => w.date >= m && w.date <= end), before = ws.filter(w => w.date < m).at(-1), first = before || inW[0], last = inW.at(-1);
    return { days: ds, minutes: ds.map(d => exerciseMin(s, d)), workouts: s.workouts.filter(w => w.date >= m && w.date <= end).length, water: avg('water'), sleep: avg('sleep'), steps: avg('steps'), sun: ds.reduce((n, d) => n + (s.days[d]?.sun || 0), 0),
      challenges: ds.filter(d => s.days[d]?.ch?.done).length, active: ds.filter(d => a.has(d)).length, from: last && first ? first.kg : null, to: last ? last.kg : null };
  };

  /* Interval timer: work, rest, work ... with no rest after the last round. */
  const phaseAt = ({ work, rest, rounds }, sec) => {
    const total = rounds * work + (rounds - 1) * rest;
    if (sec >= total) return { done: true, total, round: rounds, name: 'Done', left: 0, len: work };
    const cyc = work + rest, i = Math.floor(sec / cyc), x = sec - i * cyc, on = x < work;
    return { done: false, total, round: i + 1, name: on ? 'Work' : 'Rest', left: on ? work - x : cyc - x, len: on ? work : rest };
  };
  const inRange = (weights, days, t) => days ? sorted(weights).filter(w => w.date > addDays(t, -days) && w.date <= t) : sorted(weights);
  const backupDue = (s, t) => {
    const records = s.weights.length + s.workouts.length + s.measures.length + s.gym.lifts.length + Object.values(s.days).filter(dayFilled).length;
    if (records < 3) return false;
    return !s.lastBackup || dayNum(t) - dayNum(s.lastBackup) >= 7;
  };

  /* Rebuilds a backup from known fields only. Returns {state} or {error}. */
  function readBackup(text) {
    let raw;
    try { raw = JSON.parse(text); } catch { return { error: 'This file is not a readable backup.' }; }
    const s = raw && raw.app === 'miq-weight-loss' ? raw.data : null;
    if (!s || typeof s !== 'object') return { error: 'This file was not made by this app, so it cannot be restored here.' };
    if (s.v !== 1) return { error: 'This backup comes from a newer version of the app. Refresh the app, then try again.' };
    const p = s.profile || {}, out = blank();
    if (!within(p.startKg, LIMITS.kg) || !within(p.height, LIMITS.height) || !isDate(p.startDate))
      return { error: 'This backup is damaged: the profile is incomplete.' };
    const goal = ['lose', 'maintain', 'fitness'].includes(p.goal) ? p.goal : 'fitness';
    if (goal === 'lose' && !(within(p.targetKg, LIMITS.kg) && p.targetKg < p.startKg))
      return { error: 'This backup is damaged: the target weight is not valid.' };
    out.profile = { name: String(p.name || '').slice(0, 40), height: p.height, startKg: p.startKg, startDate: p.startDate, goal, targetKg: goal === 'lose' ? p.targetKg : null, likes: TYPES.filter(t => Array.isArray(p.likes) && p.likes.includes(t)) };
    const g = s.settings || {};
    if (g.unit === 'lb') out.settings.unit = 'lb';
    if (within(g.waterGoal, [250, 10000])) out.settings.waterGoal = g.waterGoal;
    if (within(g.stepGoal, [500, 100000])) out.settings.stepGoal = g.stepGoal;
    if (g.mute === true) out.settings.mute = true;
    if (typeof g.tul === 'string' && /^[A-Za-z-]{1,20}$/.test(g.tul)) out.settings.tul = g.tul;
    let skipped = 0;
    for (const w of Array.isArray(s.weights) ? s.weights : []) {
      if (w && isDate(w.date) && within(w.kg, LIMITS.kg)) putWeight(out, { date: w.date, kg: w.kg, note: String(w.note || '').slice(0, 200) });
      else skipped++;
    }
    for (const [date, d] of Object.entries(s.days && typeof s.days === 'object' ? s.days : {})) {
      if (!isDate(date) || !d || typeof d !== 'object') { skipped++; continue; }
      const c = {};
      for (const k of ['water', 'steps', 'exercise', 'sleep', 'sun']) if (within(d[k], LIMITS[k])) c[k] = d[k];
      for (const [k, max] of [['mood', 5], ['energy', 3]]) if (Number.isInteger(d[k]) && d[k] >= 1 && d[k] <= max) c[k] = d[k];
      if (typeof d.note === 'string') c.note = d.note.slice(0, 1000);
      for (const m of MEALS) { const x = d.meals?.[m]; if (!x || typeof x !== 'object') continue; const o = { text: typeof x.text === 'string' ? x.text.slice(0, 300) : '', ...(within(x.kcal, [1, 10000]) ? { kcal: x.kcal } : {}), ...(Number.isInteger(x.pic) && within(x.pic, [1, 4]) ? { pic: x.pic } : {}) }; if (o.text || o.kcal || o.pic) (c.meals ||= {})[m] = o; }
      if (d.ch && CHALLENGES.some(x => x.id === d.ch.id)) c.ch = { id: d.ch.id, n: within(d.ch.n, [0, 1e6]) ? d.ch.n : 0, ...(d.ch.done === true ? { done: true } : {}) };
      out.days[date] = c;
    }
    const arr = x => Array.isArray(x) ? x : [], ids = new Set();
    for (const w of arr(s.workouts)) {
      if (!w || !isDate(w.date) || !within(w.min, [1, 1440])) { skipped++; continue; }
      let id = /^[\w-]{1,40}$/.test(w.id) ? w.id : 'w'; while (ids.has(id)) id += 'x'; ids.add(id);
      const o = { id, date: w.date, min: w.min, type: TYPES.includes(w.type) ? w.type : 'Other', name: String(w.name || '').slice(0, 60), note: String(w.note || '').slice(0, 500), ex: [] };
      if (/^[a-z]{1,20}$/.test(w.lib)) o.lib = w.lib;
      if (within(w.kcal, [1, 10000])) o.kcal = w.kcal;
      if (within(w.km, [0.01, 1000])) o.km = w.km;
      for (const e of arr(w.ex).slice(0, 60)) if (e && e.name) { const y = { name: String(e.name).slice(0, 60) }; for (const [k, m] of [['sets', 100], ['reps', 1000], ['kg', 1000]]) if (within(e[k], [0.01, m])) y[k] = e[k]; o.ex.push(y); }
      out.workouts.push(o);
    }
    for (const x of arr(s.measures)) {
      const o = { date: x?.date }; for (const k of PARTS) if (within(x?.[k], [10, 300])) o[k] = x[k];
      if (isDate(o.date) && Object.keys(o).length > 1) out.measures = sorted(out.measures.filter(y => y.date !== o.date).concat(o)); else skipped++;
    }
    for (const [k, x] of Object.entries(s.reviews && typeof s.reviews === 'object' ? s.reviews : {})) {
      if (!isDate(k) || monday(k) !== k || !x) { skipped++; continue; }
      const o = {}; for (const f of ['well', 'improve', 'next']) if (typeof x[f] === 'string' && x[f]) o[f] = x[f].slice(0, 1000); out.reviews[k] = o;
    }
    const gy = s.gym && typeof s.gym === 'object' ? s.gym : {}, gids = new Set();
    if (gy.cond && Number.isInteger(gy.cond.v) && gy.cond.v >= 1 && gy.cond.v <= 4 && isDate(gy.cond.date)) out.gym.cond = { v: gy.cond.v, date: gy.cond.date };
    for (const l of arr(gy.lifts)) {
      const log = arr(l?.log).filter(x => x && isDate(x.date) && within(x.kg, LIMITS.lift)), name = String(l?.name || '').trim().slice(0, 40);
      if (!name || !log.length) { skipped++; continue; }
      let id = /^[\w-]{1,40}$/.test(l.id) ? l.id : 'g'; while (gids.has(id)) id += 'x'; gids.add(id);
      const o = { id, name, side: l.side === true, log: [] }; log.forEach(x => putLift(o, { date: x.date, kg: x.kg, ...(Number.isInteger(x.reps) && within(x.reps, [1, 200]) ? { reps: x.reps } : {}) })); out.gym.lifts.push(o);
    }
    /* undefined = an older backup made before photos existed, so photos on the device are left alone. */
    let photos;
    if (Array.isArray(raw.photos)) { photos = []; for (const x of raw.photos) if (x && isDate(x.date) && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.data)) photos.push({ date: x.date, data: x.data, ...(MEALS.includes(x.meal) ? { meal: x.meal } : {}) }); else skipped++; }
    if (isDate(s.lastBackup)) out.lastBackup = s.lastBackup;
    if (typeof s.reached === 'number') out.reached = s.reached;
    return { state: out, skipped, photos };
  }
  const makeBackup = (s, photos = []) => JSON.stringify({ app: 'miq-weight-loss', exportedAt: new Date().toISOString(), data: s, photos }, null, 1);

  root.Core = { LB, LIMITS, iso, today, dayNum, addDays, isDate, within, toUnit, toKg, fmt, bmi, healthyMinKg, blank, sorted, latest, currentKg, putWeight, lossProgress, dayFilled, weekCheckins, inRange, MEALS, PARTS, TYPES, mealCount, activeDays, streak, exerciseMin, challenge, syncChallenge, challengesDone, milestones, shareFacts, beats, liftInfo, putLift, BELTS, belt, plan, monday, weekStats, phaseAt, backupDue, readBackup, makeBackup };
  if (typeof module !== 'undefined') module.exports = root.Core;
})(typeof window !== 'undefined' ? window : globalThis);
