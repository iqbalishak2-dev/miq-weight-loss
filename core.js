/* Pure logic: dates, units, progress, chart range, backup checks. No DOM, so it runs in Node tests too. */
(function (root) {
  const LB = 2.2046226218;
  const LIMITS = { kg: [25, 350], height: [100, 230], water: [0, 10000], steps: [0, 100000], exercise: [0, 1440], sleep: [0, 24] };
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
    weights: [], days: {}, lastBackup: null, reached: null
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
  const dayFilled = d => !!d && ['water', 'steps', 'exercise', 'sleep', 'mood', 'energy', 'note'].some(k => d[k]);
  const weekCheckins = (s, t) => { let n = 0; for (let i = 0; i < 7; i++) if (dayFilled(s.days[addDays(t, -i)])) n++; return n; };
  const inRange = (weights, days, t) => days ? sorted(weights).filter(w => w.date > addDays(t, -days) && w.date <= t) : sorted(weights);
  const backupDue = (s, t) => {
    const records = s.weights.length + Object.values(s.days).filter(dayFilled).length;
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
    out.profile = { name: String(p.name || '').slice(0, 40), height: p.height, startKg: p.startKg, startDate: p.startDate, goal, targetKg: goal === 'lose' ? p.targetKg : null };
    const g = s.settings || {};
    if (g.unit === 'lb') out.settings.unit = 'lb';
    if (within(g.waterGoal, [250, 10000])) out.settings.waterGoal = g.waterGoal;
    if (within(g.stepGoal, [500, 100000])) out.settings.stepGoal = g.stepGoal;
    let skipped = 0;
    for (const w of Array.isArray(s.weights) ? s.weights : []) {
      if (w && isDate(w.date) && within(w.kg, LIMITS.kg)) putWeight(out, { date: w.date, kg: w.kg, note: String(w.note || '').slice(0, 200) });
      else skipped++;
    }
    for (const [date, d] of Object.entries(s.days && typeof s.days === 'object' ? s.days : {})) {
      if (!isDate(date) || !d || typeof d !== 'object') { skipped++; continue; }
      const c = {};
      for (const k of ['water', 'steps', 'exercise', 'sleep']) if (within(d[k], LIMITS[k])) c[k] = d[k];
      for (const [k, max] of [['mood', 5], ['energy', 3]]) if (Number.isInteger(d[k]) && d[k] >= 1 && d[k] <= max) c[k] = d[k];
      if (typeof d.note === 'string') c.note = d.note.slice(0, 1000);
      out.days[date] = c;
    }
    if (isDate(s.lastBackup)) out.lastBackup = s.lastBackup;
    if (typeof s.reached === 'number') out.reached = s.reached;
    return { state: out, skipped };
  }
  const makeBackup = s => JSON.stringify({ app: 'miq-weight-loss', exportedAt: new Date().toISOString(), data: s }, null, 2);

  root.Core = { LB, LIMITS, iso, today, dayNum, addDays, isDate, within, toUnit, toKg, fmt, bmi, healthyMinKg, blank, sorted, latest, currentKg, putWeight, lossProgress, dayFilled, weekCheckins, inRange, backupDue, readBackup, makeBackup };
  if (typeof module !== 'undefined') module.exports = root.Core;
})(typeof window !== 'undefined' ? window : globalThis);
