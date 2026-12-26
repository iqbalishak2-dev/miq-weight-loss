const assert = require('assert'), C = require('./core.js');
assert.equal(C.addDays('2026-12-31', 1), '2027-01-01');
assert.equal(C.addDays('2028-02-28', 1), '2028-02-29');
assert(!C.isDate('2026-02-30') && !C.isDate('x') && C.isDate('2026-12-26'));
assert.equal(C.fmt(80, 'lb'), '176.4');
assert(Math.abs(C.toKg(C.toUnit(81.3, 'lb'), 'lb') - 81.3) < 1e-9);
const s = C.blank();
s.profile = { name: 'T', height: 170, startKg: 80, targetKg: 75, startDate: '2026-12-01', goal: 'lose' };
assert.equal(C.currentKg(s), 80); assert.equal(C.lossProgress(s), 0);
C.putWeight(s, { date: '2026-12-10', kg: 78 }); C.putWeight(s, { date: '2026-12-05', kg: 79 });
assert.equal(C.currentKg(s), 78); assert.equal(C.lossProgress(s), 0.4);
C.putWeight(s, { date: '2026-12-10', kg: 77.5 }); assert.equal(s.weights.length, 2); assert.equal(C.lossProgress(s), 0.5);
C.putWeight(s, { date: '2026-12-11', kg: 77.5 }, '2026-12-10'); assert.deepEqual(s.weights.map(w => w.date), ['2026-12-05', '2026-12-11']);
C.putWeight(s, { date: '2026-12-12', kg: 90 }); assert.equal(C.lossProgress(s), 0);
C.putWeight(s, { date: '2026-12-12', kg: 70 }); assert.equal(C.lossProgress(s), 1);
assert.equal(C.inRange(s.weights, 7, '2026-12-12').length, 2);
s.days['2026-12-12'] = { water: 500 }; s.days['2026-12-11'] = {}; s.days['2026-12-01'] = { mood: 3 };
assert.equal(C.weekCheckins(s, '2026-12-12'), 2); // weights on the 11th and 12th count too
assert(C.backupDue(s, '2026-12-12')); s.lastBackup = '2026-12-10'; assert(!C.backupDue(s, '2026-12-12')); assert(C.backupDue(s, '2026-12-17'));
const r = C.readBackup(C.makeBackup(s)); assert.equal(r.skipped, 0); assert.deepEqual(r.state.weights.map(w => w.kg), s.weights.map(w => w.kg)); assert.equal(r.state.days['2026-12-12'].water, 500);
assert(C.readBackup('nope').error); assert(C.readBackup('{}').error); assert(C.readBackup('null').error);
const bad = JSON.parse(C.makeBackup(s)); bad.data.weights.push({ date: '2026-99-01', kg: 70 }, { date: '2026-12-13', kg: 'x' }, null);
const b = C.readBackup(JSON.stringify(bad)); assert.equal(b.skipped, 3); assert.equal(b.state.weights.length, 3);
bad.data.profile.startKg = '80'; assert(C.readBackup(JSON.stringify(bad)).error);
// Version 1
const v = C.blank(); v.profile = { ...s.profile, likes: [] }; const T0 = '2026-12-26';
assert.deepEqual(C.streak(v, T0), { now: 0, best: 0 });
for (const d of ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-24', '2026-12-25']) v.days[d] = { mood: 3 };
assert.deepEqual(C.streak(v, T0), { now: 2, best: 3 });
v.workouts.push({ id: 'a', date: T0, min: 30, type: 'Other', name: '', note: '', ex: [] }); assert.deepEqual(C.streak(v, T0), { now: 3, best: 3 });
v.days[T0] = { exercise: 10 }; assert.equal(C.exerciseMin(v, T0), 40);
assert.equal(C.monday('2026-12-26'), '2026-12-21'); assert.equal(C.monday('2026-12-21'), '2026-12-21'); assert.equal(C.monday('2026-12-27'), '2026-12-21');
const wk = C.weekStats(v, '2026-12-21'); assert.equal(wk.minutes[5], 40); assert.equal(wk.active, 5); assert.equal(wk.from, null);
const iv = { work: 120, rest: 60, rounds: 2 };
assert.deepEqual([0, 119, 120, 179, 180, 299].map(x => C.phaseAt(iv, x)).map(p => p.name[0] + p.round), ['W1', 'W1', 'R1', 'R1', 'W2', 'W2']);
assert(C.phaseAt(iv, 300).done); assert.equal(C.phaseAt(iv, 130).left, 50); assert.equal(C.phaseAt({ work: 10, rest: 0, rounds: 3 }, 10).round, 2);
for (const likes of [[], ['Taekwondo'], ['Running'], ['Taekwondo', 'Running']]) { v.profile.likes = likes; const ids = new Set(); for (let i = 0; i < 13; i++) ids.add(C.challenge(v, C.addDays('2027-01-01', i)).id); assert.equal(ids.size, 10 + likes.length + (likes.includes('Taekwondo') ? 1 : 0)); }
v.days[T0].ch = { id: 'squats', n: 50 }; assert(C.syncChallenge(v, T0)); assert(!C.syncChallenge(v, T0)); v.days[T0].ch.n = 40; C.syncChallenge(v, T0); assert(!v.days[T0].ch.done && v.days[T0].ch.n === 40);
v.days[T0].ch = { id: 'move', n: 40, done: true }; v.workouts = []; C.syncChallenge(v, T0); assert(!v.days[T0].ch);
v.workouts = [{ id: 'a"b', date: T0, min: 30, type: 'Zumba', name: 'x', ex: [{ name: 'Squat', sets: 3, reps: 10, kg: 40 }, {}] }, { id: 'q', date: 'bad', min: 3 }];
v.measures = [{ date: T0, waist: 90 }, { date: T0 }]; v.reviews = { '2026-12-21': { well: 'ok' }, '2026-12-22': { well: 'no' } }; v.days[T0].meals = { lunch: { text: 'Rice', kcal: 500 }, junk: { text: 'x' } };
const q = C.readBackup(C.makeBackup(v, [{ date: T0, data: 'data:image/jpeg;base64,AAAA' }, { date: T0, data: 'data:text/html;base64,AAAA' }]));
assert.equal(q.skipped, 4); assert.equal(q.state.workouts[0].type, 'Other'); assert.equal(q.state.workouts[0].id, 'w'); assert.equal(q.state.workouts[0].ex.length, 1); assert.equal(q.photos.length, 1); assert.deepEqual(Object.keys(q.state.days[T0].meals), ['lunch']); assert.deepEqual(Object.keys(q.state.reviews), ['2026-12-21']);
const oldFile = JSON.stringify({ app: 'miq-weight-loss', data: { v: 1, profile: { name: 'T', height: 170, startKg: 80, targetKg: 75, startDate: '2026-12-01', goal: 'lose' }, settings: {}, weights: [], days: {} } });
assert.equal(C.readBackup(oldFile).photos, undefined); assert.deepEqual(C.readBackup(oldFile).state.workouts, []);
// Belt and daily plan
assert.deepEqual([0, 2, 3, 7, 29, 30, 100, 400].map(n => C.belt(n).name), ['White', 'White', 'Yellow', 'Green', 'Blue', 'Red', 'Black', 'Black']); assert.equal(C.belt(100).next, null);
const z = C.blank(); z.profile = { ...s.profile, likes: ['Taekwondo', 'Running'] }; z.weights = [{ date: '2027-01-01', kg: 80 }];
for (let i = 0; i < 26; i++) {
  const day = C.addDays('2027-01-02', i), a1 = C.plan(z, day), ids = x => x.map(y => y.id + (y.kind || '')).join();
  assert.equal(a1.length, 3); assert.equal(a1.some(x => x.id === 'weigh'), i >= 2); assert(!a1.some(x => x.id === a1.find(y => y.id === 'ch').kind));
  z.weights.push({ date: day, kg: 79 }); z.days[day] = { water: 3000, sleep: 8, exercise: 30 }; assert.equal(ids(C.plan(z, day)), ids(a1)); assert(C.plan(z, day).filter(x => x.id !== 'ch').every(x => x.done)); z.weights.pop(); delete z.days[day];
}
// Sunning
const sn = C.blank(); sn.profile = { ...s.profile }; sn.days = { '2026-12-22': { sun: 15 }, '2026-12-23': { sun: 20 } };
assert.equal(C.weekStats(sn, '2026-12-21').sun, 35); assert.equal(C.streak(sn, '2026-12-23').now, 2);
assert.equal(C.readBackup(C.makeBackup(sn)).state.days['2026-12-22'].sun, 15); sn.days['2026-12-22'].sun = 9999; assert.equal(C.readBackup(C.makeBackup(sn)).state.days['2026-12-22'].sun, undefined);

// Gym
const gy = C.blank(); gy.profile = { ...s.profile }; const lf = { id: 'g1', name: 'Test', side: true, log: [] }; gy.gym.lifts.push(lf); gy.gym.cond = { v: 3, date: '2026-12-26' };
C.putLift(lf, { date: '2026-12-20', kg: 50 }); C.putLift(lf, { date: '2026-12-10', kg: 60 }); C.putLift(lf, { date: '2026-12-26', kg: 55 }); C.putLift(lf, { date: '2026-12-26', kg: 57 });
const li = C.liftInfo(lf); assert.equal(li.now.kg, 57); assert.equal(li.best.kg, 60); assert.equal(li.change, 7); assert.equal(li.n, 3);
assert.deepEqual(C.readBackup(C.makeBackup(gy)).state.gym, gy.gym); assert.deepEqual(C.readBackup(oldFile).state.gym, { cond: null, lifts: [] });
gy.gym.lifts.push({ name: 'x', log: [{ date: 'bad', kg: 5 }] }, { name: '', log: [{ date: '2026-12-26', kg: 5 }] }, null); gy.gym.cond.v = 9;
const gb = C.readBackup(C.makeBackup(gy)); assert.equal(gb.skipped, 3); assert.equal(gb.state.gym.lifts.length, 1); assert.equal(gb.state.gym.cond, null);

// Reps and exercise list
assert(C.beats({ kg: 70, reps: 8 }, { kg: 70, reps: 6 }) && C.beats({ kg: 71 }, { kg: 70, reps: 9 }) && !C.beats({ kg: 70, reps: 8 }, { kg: 70 }) && !C.beats({ kg: 60, reps: 20 }, { kg: 70, reps: 1 }) && !C.beats({ kg: 70 }, { kg: 70, reps: 5 }));
gy.gym.lifts = [{ id: 'r', name: 'R', side: false, log: [{ date: '2026-12-20', kg: 70, reps: 6 }, { date: '2026-12-26', kg: 70, reps: 8 }] }];
assert.equal(C.liftInfo(gy.gym.lifts[0]).reps, 2); assert.deepEqual(C.readBackup(C.makeBackup(gy)).state.gym.lifts, gy.gym.lifts);
gy.gym.lifts[0].log[1].reps = 2.5; assert.equal(C.readBackup(C.makeBackup(gy)).state.gym.lifts[0].log[1].reps, undefined);
const all = Object.values(require('./library.js').GYM).flat(); assert.equal(new Set(all).size, all.length); assert(all.every(n => n.length <= 40)); console.log(all.length, 'gym exercises');

// Meal photos
const mp = C.blank(); mp.profile = { ...s.profile }; mp.days = { '2026-12-26': { meals: { lunch: { text: '', pic: 2 }, dinner: { text: '', kcal: 500 }, snacks: { text: '' }, breakfast: { text: 'x', pic: 99 } } } };
const mb = C.readBackup(C.makeBackup(mp, [{ date: '2026-12-26', meal: 'lunch', data: 'data:image/jpeg;base64,AAAA' }, { date: '2026-12-26', meal: 'junk', data: 'data:image/jpeg;base64,AAAA' }]));
assert.deepEqual(mb.photos.map(p => p.meal), ['lunch', undefined]); assert.deepEqual(mb.state.days['2026-12-26'].meals, { breakfast: { text: 'x' }, lunch: { text: '', pic: 2 }, dinner: { text: '', kcal: 500 } }); assert.equal(C.mealCount(mb.state.days['2026-12-26']), 3);

// Share card
const sf = C.blank(); sf.profile = { ...s.profile, startDate: '2026-12-26' }; let F = C.shareFacts(sf, '2026-12-26'); assert.deepEqual(F, { all: [{ id: 'day', pick: 'Day number', n: 1 }], min: 0 });
sf.weights = [{ date: '2026-12-26', kg: 78 }]; sf.workouts = [{ id: 'a', date: '2026-12-26', min: 30, type: 'Other', name: '', note: '', ex: [] }]; sf.days = { '2026-12-25': { exercise: 15, mood: 3 }, '2026-12-26': { exercise: 5 } };
F = C.shareFacts(sf, '2026-12-28'); assert.deepEqual(F.all.map(x => x.id), ['lost', 'streak', 'workouts', 'day']); assert.equal(F.all[0].kg, 2); assert.equal(F.all[3].n, 3); assert.equal(F.min, 50);
sf.weights[0].kg = 81; assert(!C.shareFacts(sf, '2026-12-28').all.some(x => x.id === 'lost')); sf.weights[0].kg = 50; assert(!C.shareFacts(sf, '2026-12-28').all.some(x => x.id === 'lost'));

// Library
const L = require('./library.js'), moves = [...require('fs').readFileSync('./art.js', 'utf8').matchAll(/^  (\w+): \[\[/gm)].map(m => m[1]);
assert.equal(L.SESSIONS.length, 12); assert.equal(new Set(L.SESSIONS.map(s => s.id)).size, 12);
for (const s of L.SESSIONS) assert(L.COLOR[s.type]);
for (const id of Object.keys(L.EX)) assert(moves.includes(id), 'no drawing for ' + id);
for (const s of L.SESSIONS) {
  assert(L.EX[s.art] && L.LOG_AS[s.type] && L.GROUPS.includes(s.type)); const tl = L.timeline(s, 2, 'Do-San');
  tl.forEach((x, i) => { assert.equal(x.kind, i % 2 ? 'work' : 'rest'); if (i % 2) assert.equal(tl[i - 1].name, x.name); }); assert(tl[0].first);
  for (const id of new Set(tl.filter(x => x.side).map(x => x.id))) { const w = tl.filter(x => x.id === id && x.kind === 'work'); assert.equal(w.filter(x => x.mirror).length * 2, w.length); }
  assert(L.minutes(s) >= 4 && L.minutes(s) <= 15); if (s.tul) assert(tl.some(x => x.name === 'Do-San'));
}
const kb = L.timeline(L.SESSIONS.find(s => s.id === 'kettlebell'), 1); assert(kb.some(x => x.id === 'kbcarry' && x.side === 'Left hand') && kb.some(x => x.id === 'kbcarry' && x.side === 'Right hand')); assert(L.timeline(L.SESSIONS[0], 1).some(x => x.side === 'Left leg'));
assert.deepEqual(L.TUL.map(x => x[1]), [19, 21, 24, 28, 38, 32, 37, 29, 30]);
for (let i = 0; i < 40; i++) assert(L.pick(i, ['Taekwondo']) && L.pick(i));
console.log('All checks passed');
