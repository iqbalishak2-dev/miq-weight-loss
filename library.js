/* The training library: exercises, ready-made sessions and the timeline the player follows. Data and pure functions only. */
(function (root) {
  /* move = the drawing in art.js. sides = done on the left, then on the right: 1 for legs, 'hand' for the hand that holds the weight. */
  const EX = {
    jacks: ['Jumping jacks', 'Land softly on the balls of your feet.'], circles: ['Arm circles', 'Big, slow circles from the shoulder.'], knees: ['High knees', 'Lift each knee to belt height.'],
    squat: ['Squats', 'Hips back, heels down, chest up.'], lunge: ['Lunges', 'Front knee over the foot, back straight.', 1], pushup: ['Push-ups', 'Body in one line. Knees down if you need to.'],
    plank: ['Plank', 'Squeeze your stomach and keep breathing.'], climber: ['Mountain climbers', 'Hands under shoulders, quick feet.'], crunch: ['Crunches', 'Lift your shoulders, not your neck.'], bridge: ['Glute bridge', 'Push through your heels and pause at the top.'],
    hold: ['Sitting stance hold', 'Annun Sogi. Knees out, back straight.'], punch: ['Sitting stance punches', 'Annun So Jirugi. Pull the other fist to your hip.'], block: ['Low blocks', 'Najunde Makgi. Alternate sides, finish sharp.'],
    front: ['Front snap kick', 'Apcha Busigi. Knee up first, then snap.', 1], turning: ['Turning kick', 'Dollyo Chagi. Turn the standing foot.', 1], side: ['Side piercing kick', 'Yopcha Jirugi. Chamber high, push the heel out.', 1], downward: ['Downward kick', 'Naeryo Chagi. Leg up high, control it down.', 1],
    tul: ['Tul', 'Steady breathing and clear stances.'], bend: ['Side bend', 'Reach over, keep both feet flat.'], fold: ['Forward fold', 'Soft knees. Let your head hang.'], reach: ['Seated reach', 'Reach for your toes. Do not bounce.', 1], butterfly: ['Butterfly stretch', 'Soles together, sit tall, lean in.'], breathe: ['Slow breathing', 'In through the nose, out slowly.'],
    kbdead: ['Suitcase deadlift', 'Hips back, flat back, shoulders level.', 'hand'], kbmarch: ['Suitcase march', 'Stand tall. Do not lean to the weight.', 'hand'], kbaround: ['Around the body', 'Pass it hand to hand, hips still. Change direction halfway.'],
    kbdrag: ['Plank drag', 'Pull it across under your chest, then swap hands.'], kbhigh: ['High-hold march', 'Hold it up in front, ribs down, slow knees.'], kbcarry: ['Overhead carry', 'Start light. Arm straight, walk slowly.', 'hand'],
    wallsit: ['Wall sit', 'Back flat on the wall. Only as low as feels good.'], legext: ['Seated leg extension', 'Sit tall. Straighten slowly, hold, lower slowly.', 1], sitstand: ['Sit to stand', 'Sit down slowly, knees in line with your toes, then push up.'],
    legraise: ['Straight leg raise', 'Tighten the thigh first. Lift only to the height of the other knee.', 1], hamcurl: ['Standing hamstring curl', 'Hold the wall. Heel up behind you, knees together.', 1]
  };
  /* ITF colour-belt patterns with their number of movements. */
  const TUL = [['Chon-Ji', 19], ['Dan-Gun', 21], ['Do-San', 24], ['Won-Hyo', 28], ['Yul-Gok', 38], ['Joong-Gun', 32], ['Toi-Gye', 37], ['Hwa-Rang', 29], ['Choong-Moo', 30]];
  /* warm and cool run once, main repeats. Each step is [exercise, seconds, optional name]. */
  const SESSIONS = [
    { id: 'kicks', name: 'Kick basics', type: 'Taekwondo', level: 'Easy', why: 'Clean front, turning and side kicks at an easy pace.', art: 'side', warm: [['knees', 40], ['circles', 30]], main: [['front', 30], ['turning', 30], ['side', 30]], rounds: 1, rest: 15, cool: [['reach', 25]] },
    { id: 'tul', name: 'Tul practice', type: 'Taekwondo', level: 'Easy', why: 'One pattern, three ways: slow, with power, then as if you were grading.', art: 'tul', tul: true, warm: [['circles', 30], ['hold', 30]], main: [['tul', 90, 'Slowly, check each stance'], ['tul', 75, 'Full power'], ['tul', 75, 'As if grading']], rounds: 1, rest: 25, cool: [['breathe', 40]] },
    { id: 'power', name: 'Kicking power', type: 'Taekwondo', level: 'Hard', why: 'Higher, faster kicks with squats to load your legs.', art: 'downward', warm: [['jacks', 40], ['knees', 40]], main: [['turning', 30], ['downward', 30], ['squat', 35], ['side', 30]], rounds: 2, rest: 15, cool: [['fold', 40]] },
    { id: 'hands', name: 'Stance and hands', type: 'Taekwondo', level: 'Medium', why: 'Punches and blocks from a low, steady sitting stance.', art: 'punch', warm: [['circles', 40]], main: [['punch', 45], ['block', 45], ['hold', 30]], rounds: 3, rest: 15, cool: [['bend', 40]] },
    { id: 'strength', name: 'Strength at home', type: 'Strength', level: 'Medium', why: 'Legs, chest and core with no equipment.', art: 'pushup', warm: [['jacks', 40]], main: [['squat', 40], ['pushup', 30], ['lunge', 30], ['plank', 30]], rounds: 2, rest: 20, cool: [['fold', 40]] },
    { id: 'core', name: 'Strong core', type: 'Strength', level: 'Medium', why: 'A strong middle keeps your kicks balanced.', art: 'plank', warm: [['knees', 30]], main: [['crunch', 35], ['plank', 30], ['bridge', 35], ['climber', 25]], rounds: 2, rest: 15, cool: [['butterfly', 40]] },
    { id: 'kettlebell', name: 'Kettlebell core', type: 'Strength', level: 'Medium', why: 'Six moves that make your middle fight to stay straight. You need one kettlebell and a little space.', art: 'kbmarch', warm: [['circles', 30], ['knees', 30]], main: [['kbdead', 25], ['kbmarch', 25], ['kbaround', 30], ['kbdrag', 25], ['kbhigh', 25], ['kbcarry', 20]], rounds: 2, rest: 15, cool: [['bend', 40]] },
    { id: 'knees', name: 'Knee strength', type: 'Strength', level: 'Easy', why: 'Five gentle moves for the muscles that hold your knees steady. You need a chair and a wall. Stop if a knee hurts.', art: 'wallsit', warm: [['circles', 30], ['bend', 30]], main: [['wallsit', 25], ['legext', 25], ['sitstand', 35], ['legraise', 25], ['hamcurl', 25]], rounds: 1, rest: 15, cool: [['reach', 25]] },
    { id: 'cardio', name: 'Cardio burst', type: 'Cardio', level: 'Hard', why: 'Short, quick efforts that raise your heart rate.', art: 'jacks', warm: [['circles', 30]], main: [['jacks', 40], ['knees', 30], ['climber', 30], ['squat', 30]], rounds: 3, rest: 15, cool: [['fold', 40]] },
    { id: 'wake', name: 'Morning wake-up', type: 'Cardio', level: 'Easy', why: 'Five gentle minutes to get you moving.', art: 'knees', warm: [['breathe', 30]], main: [['circles', 40], ['bend', 40], ['squat', 40], ['knees', 40]], rounds: 1, rest: 10, cool: [['fold', 30]] },
    { id: 'flex', name: 'Stretch for higher kicks', type: 'Stretch', level: 'Easy', why: 'Hips and hamstrings, held long enough to matter.', art: 'butterfly', warm: [['knees', 40]], main: [['butterfly', 50], ['reach', 45], ['fold', 45], ['lunge', 35]], rounds: 1, rest: 10, cool: [['breathe', 40]] },
    { id: 'night', name: 'Evening wind-down', type: 'Stretch', level: 'Easy', why: 'Slow stretches and breathing before bed.', art: 'breathe', warm: [['bend', 40]], main: [['fold', 45], ['butterfly', 50], ['reach', 40]], rounds: 1, rest: 10, cool: [['breathe', 60]] }
  ];
  const GROUPS = ['All', 'Taekwondo', 'Strength', 'Cardio', 'Stretch'];
  /* One colour per kind of training. The k- classes in styles.css hold the shades. */
  const COLOR = { Taekwondo: 'red', Strength: 'blue', Cardio: 'gold', Stretch: 'green' };
  /* Gym exercises to pick from. A star marks ones usually counted per side, such as dumbbells. */
  const GYM = {
    Chest: ['Bench press', 'Incline bench press', 'Dumbbell press*', 'Chest fly*', 'Machine chest press'],
    Back: ['Deadlift', 'Lat pulldown', 'Barbell row', 'Seated cable row', 'Dumbbell row*'],
    Legs: ['Squat', 'Leg press', 'Romanian deadlift', 'Leg extension', 'Leg curl', 'Hip thrust', 'Calf raise'],
    Shoulders: ['Overhead press', 'Dumbbell shoulder press*', 'Lateral raise*', 'Face pull'],
    Arms: ['Bicep curl*', 'Hammer curl*', 'Preacher curl', 'Triceps pushdown', 'Skull crusher'],
    Core: ['Cable crunch', 'Weighted sit-up', 'Russian twist'],
    Kettlebell: ['Kettlebell swing', 'Goblet squat', 'Suitcase deadlift*', 'Suitcase march*', 'Around the body', 'Plank drag', 'High-hold march', 'Overhead carry*']
  };
  /* What a finished session is saved as in the workout history. */
  const LOG_AS = { Taekwondo: 'Taekwondo', Strength: 'Strength', Cardio: 'Other', Stretch: 'Other' };

  /* Drawings face the viewer, so an unmirrored kick is the character's left leg and mirror shows the right. */
  function timeline(s, rounds = s.rounds, tul = 'Chon-Ji') {
    const work = [], add = ([id, sec, note], round) => { const [name, tip, sides] = EX[id], title = id === 'tul' ? tul : name;
      for (const side of sides ? ['Left', 'Right'] : ['']) work.push({ kind: 'work', id, name: title, side: side && `${side} ${sides === 'hand' ? 'hand' : 'leg'}`, mirror: side === 'Right', tip: note || tip, sec, round }); };
    s.warm.forEach(x => add(x, 0)); for (let r = 1; r <= rounds; r++) s.main.forEach(x => add(x, r)); s.cool.forEach(x => add(x, 0));
    const out = [];
    work.forEach((w, i) => { const swap = i && work[i - 1].id === w.id && w.mirror, sec = i ? (swap ? 6 : s.rest) : 10; out.push({ ...w, kind: 'rest', first: !i, sec }, w); });
    return out;
  }
  const seconds = (s, rounds) => timeline(s, rounds).reduce((n, x) => n + x.sec, 0);
  const minutes = (s, rounds) => Math.max(1, Math.round(seconds(s, rounds) / 60));
  /* One suggestion a day, rotating, with the user's favourites first when they have some. */
  const pick = (dayNum, likes = []) => { const fav = SESSIONS.filter(s => likes.includes(s.type)), pool = fav.length && dayNum % 3 !== 2 ? fav : SESSIONS; return pool[dayNum % pool.length]; };
  root.Lib = { EX, TUL, SESSIONS, GROUPS, GYM, COLOR, LOG_AS, timeline, seconds, minutes, pick };
  if (typeof module !== 'undefined') module.exports = root.Lib;
})(typeof window !== 'undefined' ? window : globalThis);
