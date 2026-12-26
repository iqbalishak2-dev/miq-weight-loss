/* Original illustrations, drawn in code so they stay sharp, work offline and change with the user's day. */
(() => {
const SHADE = '#B4C0D6', CLOTH = '#F4F6FB', HAIR = '#141824';
/* Joints per pose. s = shoulders, h = hips. al/ar = arms and ll/lr = legs on the left/right of the picture, each from body to tip.
   fl/fr = feet as [dx, dy, angle]. t = head tilt, look = where the face points. back = limbs drawn behind the body. */
const BASE = { head: [100, 52], s: [[81, 90], [119, 90]], h: [[88, 134], [112, 134]], al: [[80, 92], [62, 114], [84, 108]], ar: [[120, 92], [138, 114], [116, 104]], ll: [[91, 136], [83, 164], [79, 190]], lr: [[109, 136], [117, 164], [121, 190]], fl: [-4, 2, 0], fr: [4, 2, 0], look: 0, t: 0 };
const pose = (o, from = BASE) => ({ ...from, ...o });
/* Move whole parts at once: every joint shifted by dx, dy. */
const shift = (p, dx, dy, keys = ['head', 's', 'h', 'al', 'ar']) => { const f = x => typeof x[0] === 'number' ? [x[0] + dx, x[1] + dy] : x.map(f), o = { ...p }; for (const k of keys) o[k] = f(p[k]); return o; };
const POSES = {
  ready: BASE,
  kick: pose({ head: [60, 62], s: [[60, 98], [88, 88]], h: [[88, 134], [108, 124]], al: [[64, 98], [44, 114], [40, 94]], ll: [[94, 136], [97, 164], [92, 190]], lr: [[106, 128], [136, 110], [172, 92]], ar: [[86, 92], [106, 98], [100, 78]], fr: [3, -3, 70], look: 7, open: true, back: ['al', 'll'] }),
  rest: pose({ head: [100, 82], s: [[81, 120], [119, 120]], h: [[87, 164], [113, 164]], ll: [[92, 170], [54, 176], [100, 189]], lr: [[108, 170], [146, 176], [104, 189]], al: [[80, 122], [62, 146], [60, 168]], ar: [[120, 122], [138, 146], [140, 168]], closed: true }),
  proud: pose({ head: [100, 54], s: [[81, 92], [119, 92]], ll: [[91, 136], [80, 164], [74, 190]], lr: [[109, 136], [120, 164], [126, 190]], al: [[81, 94], [56, 78], [58, 46]], ar: [[119, 94], [144, 78], [142, 46]], open: true })
};
/* Working poses for the exercise library. Pictures face the viewer, so the picture's right leg is the character's left. */
const down = { al: [[80, 92], [68, 116], [66, 138]], ar: [[120, 92], [132, 116], [134, 138]] };
const guard = pose({ head: [94, 54], s: [[77, 92], [109, 92]], h: [[84, 136], [106, 136]], ll: [[88, 138], [76, 164], [66, 190]], lr: [[102, 138], [118, 162], [122, 190]], fl: [5, 2, 0], fr: [5, 2, 0], al: [[77, 94], [68, 116], [92, 108]], ar: [[109, 94], [128, 112], [120, 88]], look: 6, back: ['ll'] });
const stand = pose({ ...down, ll: [[93, 136], [91, 164], [90, 190]], lr: [[107, 136], [109, 164], [110, 190]] });
const horse = pose({ head: [100, 66], s: [[81, 104], [119, 104]], h: [[88, 146], [112, 146]], ll: [[90, 148], [58, 160], [54, 190]], lr: [[110, 148], [142, 160], [146, 190]], al: [[80, 106], [62, 124], [78, 142]], ar: [[120, 106], [138, 124], [122, 142]] });
const squat = pose({ head: [100, 82], s: [[82, 120], [118, 120]], h: [[88, 160], [112, 160]], ll: [[90, 162], [60, 164], [68, 190]], lr: [[110, 162], [140, 164], [132, 190]], al: [[82, 122], [68, 138], [94, 130]], ar: [[118, 122], [132, 138], [106, 130]] });
const push = pose({ head: [44, 108], s: [[68, 124], [72, 138]], h: [[112, 140], [112, 154]], al: [[72, 134], [70, 160], [66, 186]], ar: [[72, 134], [76, 160], [74, 186]], ll: [[116, 148], [146, 166], [174, 184]], lr: [[116, 148], [144, 170], [170, 188]], fl: [2, 4, 80], fr: [2, 2, 80], look: -5, t: -14, back: ['ar', 'll'] });
const lie = pose({ head: [38, 168], s: [[62, 172], [66, 186]], h: [[106, 174], [106, 188]], al: [[66, 176], [56, 150], [32, 146]], ar: [[66, 180], [62, 152], [40, 144]], ll: [[108, 180], [138, 150], [156, 188]], lr: [[108, 182], [144, 154], [164, 190]], fl: [6, 2, 0], fr: [6, 2, 0], look: 0, t: -62, back: ['al', 'ar', 'll'] });
const sit = pose({ head: [70, 92], s: [[62, 126], [80, 128]], h: [[62, 170], [80, 172]], ll: [[72, 178], [108, 182], [146, 186]], lr: [[72, 180], [112, 184], [150, 188]], al: [[66, 130], [80, 150], [104, 160]], ar: [[78, 130], [94, 150], [112, 162]], fl: [4, -6, 82], fr: [5, -6, 82], look: 7, back: ['ll', 'al'] });
/* Kettlebell moves. kb = [x, y, angle] of the handle; kbBack draws it behind the body. */
const legL = { ll: [[91, 134], [80, 122], [83, 154]], fl: [-2, 3, 10] }, legR = { lr: [[109, 134], [120, 122], [117, 154]], fr: [2, 3, -10] }, stepL = { ll: [[92, 136], [84, 160], [86, 180]], fl: [-2, 3, 8] }, stepR = { lr: [[108, 136], [116, 160], [114, 180]], fr: [2, 3, -8] };
const suit = pose({ al: [[80, 92], [66, 114], [58, 134]], ar: [[120, 92], [137, 114], [146, 136]], kb: [146, 138, 0] }, stand);
const over = pose({ al: [[80, 92], [64, 112], [52, 130]], ar: [[119, 92], [135, 64], [136, 32]], kb: [136, 30, -62] }, stand);
const high = pose({ al: [[78, 96], [112, 104], [138, 78]], ar: [[108, 94], [128, 104], [146, 78]], ll: [[88, 138], [86, 164], [84, 190]], lr: [[102, 138], [104, 164], [104, 190]], kb: [143, 76, 180], back: ['ll', 'al'] }, guard);
/* Knee moves, seen from the side. prop is what the body leans on or sits on. */
const PROP = '#2B3446', EDGE = '#8D98AD';
const PROPS = { wall: `<path d="M44 24H58V191H44Z" fill="${PROP}" stroke="${EDGE}" stroke-width="2"/>`, hold: `<path d="M160 24H174V191H160Z" fill="${PROP}" stroke="${EDGE}" stroke-width="2"/>`, box: `<path d="M56 166H106V191H56Z" fill="${PROP}" stroke="${EDGE}" stroke-width="2"/><path d="M56 173H106" stroke="${EDGE}" stroke-width="1.500"/>` };
const wallUp = pose({ prop: 'wall', head: [84, 54], s: [[71, 92], [95, 92]], h: [[73, 136], [91, 136]], al: [[73, 95], [72, 118], [80, 136]], ar: [[94, 95], [102, 116], [104, 136]], ll: [[80, 138], [94, 164], [108, 190]], lr: [[88, 138], [106, 162], [120, 190]], fl: [5, 2, 0], fr: [5, 2, 0] }, guard);
const seat = pose({ prop: 'box', head: [86, 72], s: [[73, 110], [97, 110]], h: [[75, 151], [91, 151]], al: [[75, 113], [62, 134], [66, 156]], ar: [[95, 113], [102, 134], [92, 154]], ll: [[82, 153], [118, 156], [118, 190]], lr: [[90, 153], [126, 155], [127, 190]], fl: [5, 2, 0], fr: [5, 2, 0] }, guard);
const curl = pose({ prop: 'hold', al: [[79, 95], [112, 104], [150, 94]], ar: [[109, 95], [130, 108], [152, 98]], ll: [[90, 138], [92, 164], [92, 190]], lr: [[102, 138], [104, 164], [102, 190]], back: ['ll', 'al'] }, guard);
const flat = pose({ al: [[66, 180], [82, 189], [100, 190]], ar: [[66, 180], [84, 188], [104, 190]], back: ['ar', 'll'] }, lie);
const V = 60;
/* frames: [pose, ms to reach it, ms to hold]. */
const MOVES = {
  jacks: [[stand, 260, 40], [shift(pose({ ll: [[91, 136], [74, 162], [62, 186]], lr: [[109, 136], [126, 162], [138, 186]], al: [[81, 92], [58, 70], [70, 36]], ar: [[119, 92], [142, 70], [130, 36]], open: true }), 0, -5), 260, 40]],
  squat: [[pose({ ll: [[91, 136], [78, 164], [70, 190]], lr: [[109, 136], [122, 164], [130, 190]], al: [[80, 92], [68, 114], [94, 104]], ar: [[120, 92], [132, 114], [106, 104]] }), 800, 200], [squat, 1000, 250]],
  hold: [[horse, 1200, 200], [shift(horse, 0, 2), 1200, 200]],
  punch: [[pose({ al: [[80, 106], [66, 120], [97, 108]], ar: [[120, 106], [140, 126], [122, 142]], fist: 'al' }, horse), 170, 520], [pose({ al: [[80, 106], [60, 126], [78, 142]], ar: [[120, 106], [134, 120], [103, 108]], fist: 'ar' }, horse), 170, 520]],
  block: [[pose({ al: [[80, 106], [64, 122], [104, 100]], ar: [[120, 106], [138, 126], [122, 142]] }, horse), 380, 80], [pose({ al: [[80, 106], [56, 122], [44, 146]], ar: [[120, 106], [138, 126], [122, 142]] }, horse), 190, 480], [pose({ al: [[80, 106], [60, 126], [78, 142]], ar: [[120, 106], [136, 122], [96, 100]] }, horse), 380, 80], [pose({ al: [[80, 106], [60, 126], [78, 142]], ar: [[120, 106], [144, 122], [156, 146]] }, horse), 190, 480]],
  front: [[guard, 380, 380], [pose({ lr: [[104, 134], [138, 124], [126, 154]], fr: [5, 2, 30], back: ['ll'] }, guard), 240, V], [pose({ head: [84, 56], s: [[70, 94], [100, 90]], al: [[70, 96], [58, 116], [82, 110]], ar: [[100, 92], [116, 112], [108, 88]], ll: [[90, 138], [90, 164], [82, 190]], lr: [[104, 132], [140, 118], [176, 100]], fr: [4, -4, 62] }, guard), 130, 260], [pose({ lr: [[104, 134], [138, 124], [126, 154]], fr: [5, 2, 30] }, guard), 180, V]],
  turning: [[guard, 380, 380], [pose({ head: [82, 56], s: [[70, 96], [100, 90]], al: [[70, 98], [54, 114], [74, 108]], ar: [[100, 94], [118, 108], [110, 86]], ll: [[92, 138], [94, 164], [88, 190]], lr: [[106, 130], [142, 114], [122, 140]], fr: [2, 4, 40] }, guard), 280, V], [pose({ head: [66, 60], s: [[60, 98], [90, 88]], h: [[86, 136], [108, 126]], al: [[62, 100], [44, 116], [44, 96]], ar: [[88, 92], [106, 102], [100, 80]], ll: [[92, 138], [97, 164], [90, 190]], lr: [[106, 128], [142, 102], [178, 78]], fr: [4, -4, 58], open: true }, guard), 130, 260], [pose({ head: [82, 56], ll: [[92, 138], [94, 164], [88, 190]], lr: [[106, 130], [142, 114], [122, 140]], fr: [2, 4, 40] }, guard), 180, V]],
  side: [[guard, 380, 380], [pose({ head: [80, 56], s: [[68, 96], [98, 90]], al: [[68, 98], [52, 114], [70, 106]], ar: [[98, 94], [116, 106], [106, 84]], ll: [[92, 138], [95, 164], [90, 190]], lr: [[106, 130], [130, 100], [120, 134]], fr: [4, 2, 70] }, guard), 280, V], [pose({}, POSES.kick), 140, 420], [pose({ head: [80, 56], ll: [[92, 138], [95, 164], [90, 190]], lr: [[106, 130], [130, 100], [120, 134]], fr: [4, 2, 70] }, guard), 200, V]],
  downward: [[guard, 380, 380], [pose({ head: [82, 56], s: [[70, 96], [100, 92]], al: [[70, 98], [54, 116], [76, 110]], ar: [[100, 94], [112, 114], [96, 98]], ll: [[92, 138], [93, 164], [86, 190]], lr: [[104, 132], [130, 92], [152, 50]], fr: [2, -5, 32] }, guard), 300, 120], [pose({ head: [90, 55], ll: [[90, 138], [90, 164], [82, 190]], lr: [[104, 134], [138, 148], [162, 172]], fr: [5, 0, -30] }, guard), 180, 240]],
  knees: [[pose({ ll: [[91, 134], [80, 120], [84, 152]], fl: [-2, 3, 10], lr: [[107, 136], [109, 164], [110, 190]], al: [[80, 92], [66, 112], [70, 132]], ar: [[120, 92], [136, 108], [122, 88]] }), 210, 60], [pose({ ll: [[93, 136], [91, 164], [90, 190]], lr: [[109, 134], [120, 120], [116, 152]], fr: [2, 3, -10], al: [[80, 92], [64, 108], [78, 88]], ar: [[120, 92], [134, 112], [130, 132]] }), 210, 60]],
  lunge: [[pose({ ll: [[90, 138], [88, 164], [86, 190]], lr: [[100, 138], [104, 164], [102, 190]] }, guard), 700, 200], [pose({ head: [96, 80], s: [[80, 118], [112, 118]], h: [[86, 158], [108, 158]], al: [[80, 120], [72, 142], [94, 134]], ar: [[112, 120], [130, 138], [122, 116]], ll: [[90, 162], [66, 184], [34, 188]], fl: [-2, 0, 50], lr: [[104, 160], [140, 158], [140, 190]] }, guard), 800, 250]],
  pushup: [[push, 800, 150], [pose({ head: [40, 146], s: [[66, 156], [70, 170]], h: [[112, 158], [112, 172]], al: [[70, 166], [94, 158], [66, 186]], ar: [[70, 166], [96, 164], [74, 186]], ll: [[116, 166], [146, 176], [174, 186]], lr: [[116, 166], [144, 178], [170, 189]] }, push), 900, 150]],
  plank: [[pose({ head: [42, 132], s: [[66, 146], [70, 160]], h: [[112, 152], [112, 166]], al: [[70, 156], [70, 186], [44, 188]], ar: [[70, 156], [74, 186], [50, 188]], ll: [[116, 160], [146, 172], [174, 184]], lr: [[116, 160], [144, 174], [170, 188]] }, push), 1200, 300], [pose({ head: [42, 134], s: [[66, 148], [70, 162]], h: [[112, 154], [112, 168]], al: [[70, 158], [70, 186], [44, 188]], ar: [[70, 158], [74, 186], [50, 188]], ll: [[116, 162], [146, 173], [174, 184]], lr: [[116, 162], [144, 175], [170, 188]] }, push), 1200, 300]],
  climber: [[pose({ ll: [[114, 148], [92, 168], [116, 184]], fl: [2, 3, 60] }, push), 240, 80], [pose({ lr: [[114, 150], [90, 170], [114, 186]], fr: [2, 2, 60] }, push), 240, 80]],
  crunch: [[lie, 900, 200], [pose({ head: [56, 128], s: [[72, 146], [84, 156]], al: [[78, 150], [88, 122], [64, 100]], ar: [[80, 150], [96, 126], [70, 98]], t: -22, look: 5 }, lie), 800, 250]],
  bridge: [[pose({ al: [[66, 180], [82, 189], [100, 190]], ar: [[66, 180], [84, 188], [104, 190]], back: ['ar', 'll'] }, lie), 900, 200], [pose({ h: [[106, 140], [112, 153]], ll: [[110, 146], [142, 144], [156, 188]], lr: [[110, 148], [148, 148], [164, 190]], al: [[66, 180], [82, 189], [100, 190]], ar: [[66, 180], [84, 188], [104, 190]], back: ['ar', 'll'] }, lie), 800, 400]],
  bend: [[pose({ head: [78, 60], s: [[64, 100], [100, 88]], al: [[64, 102], [62, 124], [76, 140]], ar: [[100, 88], [104, 54], [66, 30]], ll: [[91, 136], [78, 164], [70, 190]], lr: [[109, 136], [122, 164], [130, 190]], closed: true, back: ['ar'] }), 1100, 1300], [pose({ head: [122, 60], s: [[100, 88], [136, 100]], al: [[100, 88], [96, 54], [134, 30]], ar: [[136, 102], [138, 124], [124, 140]], ll: [[91, 136], [78, 164], [70, 190]], lr: [[109, 136], [122, 164], [130, 190]], closed: true, back: ['al'] }), 1100, 1300]],
  fold: [[pose({ ll: [[88, 138], [88, 164], [88, 190]], lr: [[100, 138], [102, 164], [102, 190]], al: [[77, 94], [84, 66], [92, 34]], ar: [[109, 94], [110, 66], [106, 34]], back: ['ll', 'al', 'ar'] }, guard), 1300, 500], [pose({ head: [136, 148], s: [[118, 118], [130, 128]], h: [[84, 124], [92, 140]], al: [[122, 124], [120, 152], [116, 180]], ar: [[126, 126], [130, 154], [126, 182]], ll: [[88, 134], [90, 162], [88, 190]], lr: [[90, 134], [100, 162], [102, 190]], t: 96, look: 4, closed: true, back: ['ll', 'al', 'ar'] }, guard), 1500, 1800]],
  reach: [[sit, 1200, 600], [pose({ head: [106, 112], s: [[88, 134], [98, 146]], al: [[94, 140], [118, 154], [144, 164]], ar: [[96, 142], [122, 160], [150, 168]], t: 34, closed: true }, sit), 1500, 1800]],
  butterfly: [[pose({ al: [[80, 122], [70, 150], [94, 182]], ar: [[120, 122], [130, 150], [106, 182]], ll: [[92, 168], [52, 170], [96, 188]], lr: [[108, 168], [148, 170], [104, 188]], closed: true }, POSES.rest), 1000, 300], [pose({ head: [100, 90], s: [[81, 127], [119, 127]], al: [[80, 129], [68, 154], [94, 182]], ar: [[120, 129], [132, 154], [106, 182]], ll: [[92, 170], [54, 182], [96, 188]], lr: [[108, 170], [146, 182], [104, 188]], closed: true }, POSES.rest), 1200, 1200]],
  circles: [[pose({ al: [[81, 92], [64, 66], [70, 36]], ar: [[119, 92], [136, 66], [130, 36]] }, stand), 420, 0], [pose({ al: [[81, 92], [54, 90], [28, 86]], ar: [[119, 92], [146, 90], [172, 86]] }, stand), 420, 0], [pose({}, stand), 420, 0], [pose({ al: [[81, 92], [76, 118], [94, 134]], ar: [[119, 92], [124, 118], [106, 134]] }, stand), 420, 0]],
  breathe: [[POSES.rest, 2600, 500], [pose({ head: [100, 79], s: [[80, 116], [120, 116]], al: [[79, 119], [60, 145], [60, 168]], ar: [[121, 119], [140, 145], [140, 168]] }, POSES.rest), 2600, 700]],
  kbdead: [[suit, 900, 300], [pose({ head: [102, 84], s: [[84, 122], [120, 122]], h: [[86, 160], [110, 160]], ll: [[88, 162], [62, 166], [72, 190]], lr: [[108, 162], [132, 166], [124, 190]], al: [[84, 124], [66, 142], [56, 160]], ar: [[120, 124], [144, 142], [157, 162]], kb: [157, 164, 0] }, suit), 900, 250]],
  kbmarch: [[suit, 380, 80], [pose(legL, suit), 420, 320], [suit, 380, 80], [pose(legR, suit), 420, 320]],
  kbaround: [[pose({ al: [[80, 92], [70, 116], [94, 132]], ar: [[120, 92], [130, 116], [106, 132]], kb: [100, 134, 0] }, stand), 380, 60], [pose({ kb: [152, 132, -8], ar: [[120, 92], [140, 110], [152, 130]] }, stand), 380, 0], [pose({ al: [[80, 92], [66, 116], [92, 134]], ar: [[120, 92], [134, 116], [108, 134]], kb: [100, 134, 0], back: ['al', 'ar'], kbBack: true }, stand), 380, 60], [pose({ kb: [48, 132, 8], al: [[80, 92], [60, 110], [48, 130]] }, stand), 380, 0]],
  kbdrag: [[pose({ kb: [116, 158, 0], kbBack: true }, push), 500, 150], [pose({ al: [[72, 134], [92, 150], [114, 158]], kb: [116, 158, 0], kbBack: true }, push), 420, 120], [pose({ al: [[72, 134], [84, 154], [94, 164]], kb: [94, 166, 0] }, push), 700, 200], [pose({ kb: [94, 166, 0] }, push), 380, 250], [pose({ ar: [[72, 134], [88, 150], [94, 162]], kb: [94, 166, 0], back: ['ll'] }, push), 420, 120], [pose({ ar: [[72, 134], [94, 148], [114, 156]], kb: [116, 158, 0], kbBack: true }, push), 700, 200]],
  kbhigh: [[high, 380, 80], [pose({ lr: [[104, 134], [136, 126], [126, 156]], fr: [5, 2, 20] }, high), 420, 320], [high, 380, 80], [pose({ ll: [[90, 134], [124, 126], [114, 156]], fl: [5, 2, 20] }, high), 420, 320]],
  kbcarry: [[pose(stepL, over), 420, 60], [shift(pose({ kb: [136, 28, -62] }, over), 0, -2), 240, 0], [pose(stepR, over), 420, 60], [shift(pose({ kb: [136, 28, -62] }, over), 0, -2), 240, 0]],
  wallsit: [[wallUp, 900, 250], [pose({ head: [84, 72], s: [[71, 110], [95, 110]], h: [[73, 152], [91, 152]], al: [[73, 113], [80, 134], [102, 146]], ar: [[94, 113], [102, 134], [120, 144]], ll: [[80, 153], [114, 156], [112, 190]], lr: [[88, 153], [124, 154], [124, 190]] }, wallUp), 1100, 2600]],
  legext: [[seat, 900, 300], [pose({ lr: [[90, 153], [128, 151], [166, 146]], fr: [4, -5, -78] }, seat), 900, 900]],
  sitstand: [[pose({ head: [116, 54], s: [[99, 92], [125, 92]], h: [[102, 136], [120, 136]], al: [[101, 95], [104, 118], [112, 136]], ar: [[124, 95], [132, 116], [130, 136]], ll: [[106, 138], [112, 164], [114, 190]], lr: [[116, 138], [122, 164], [127, 190]] }, seat), 900, 300], [pose({ head: [98, 72], s: [[80, 110], [104, 112]], al: [[82, 114], [114, 118], [142, 112]], ar: [[103, 115], [126, 120], [150, 114]] }, seat), 1200, 250]],
  legraise: [[pose({ lr: [[110, 176], [144, 182], [174, 184]], fr: [4, -4, 80] }, flat), 900, 300], [pose({ lr: [[110, 176], [142, 156], [168, 138]], fr: [1, -6, 48] }, flat), 900, 900]],
  hamcurl: [[curl, 800, 300], [pose({ lr: [[102, 138], [102, 164], [70, 162]], fr: [-4, 1, 88] }, curl), 800, 800]],
  tul: [[pose({ al: [[80, 92], [64, 114], [92, 124]], ar: [[120, 92], [136, 114], [108, 124]] }), 600, 700], [pose({ head: [96, 60], s: [[79, 98], [113, 98]], h: [[86, 140], [108, 140]], al: [[79, 100], [62, 118], [80, 136]], ar: [[113, 100], [126, 112], [86, 96]], ll: [[90, 142], [70, 166], [48, 190]], lr: [[104, 142], [138, 154], [142, 190]] }, guard), 480, 60], [pose({ head: [96, 60], s: [[79, 98], [113, 98]], h: [[86, 140], [108, 140]], al: [[79, 100], [62, 118], [80, 136]], ar: [[113, 100], [134, 120], [152, 142]], ll: [[90, 142], [70, 166], [48, 190]], lr: [[104, 142], [138, 154], [142, 190]] }, guard), 200, 600], [pose({ head: [96, 60], s: [[79, 98], [113, 98]], h: [[86, 140], [108, 140]], al: [[79, 100], [112, 106], [150, 102]], ar: [[113, 100], [122, 122], [104, 136]], ll: [[90, 142], [70, 166], [48, 190]], lr: [[104, 142], [138, 154], [142, 190]], open: true }, guard), 200, 700]]
};
const at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], xy = p => p.map(n => n.toFixed(1)).join(' ');
const mix = (a, b, t) => Array.isArray(a) ? a.map((x, i) => mix(x, b[i], t)) : typeof a === 'number' ? a + (b - a) * t : t < .5 ? a : b;
const blend = (a, b, t) => { const o = {}; for (const k of ['head', 's', 'h', 'al', 'ar', 'll', 'lr', 'fl', 'fr', 'look', 't']) o[k] = mix(a[k], b[k], t); const n = t < .5 ? a : b; return { ...o, open: n.open, closed: n.closed, back: n.back, fist: n.fist, kb: a.kb && b.kb && mix(a.kb, b.kb, t), kbBack: n.kbBack, prop: n.prop }; };
const bell = ([x, y, r]) => `<g class="kb" transform="translate(${xy([x, y])}) rotate(${r.toFixed(1)})"><path d="M-8 14L-9 2Q-8 -3 0 -3T9 2L8 14" stroke="#8D98AD" stroke-width="5"/><circle cy="21" r="13.500" fill="#232B3B" stroke="#8D98AD" stroke-width="2"/><path d="M-8 17a9 9 0 0 1 5 -5" stroke="#fff" stroke-opacity=".45" stroke-width="2.500"/></g>`;
const TOP = '#1B1E27', TIGHT = '#444B5A', RIM = '#8391AC', FACE = '#EDB98A', LINE = '#12141B';
/* Tae, kwon, do. */
const HANGUL = ['M0 -2H-2.200V2H0M-2.200 0H-.2M1 -2.500V2.500M2.500 -2.500V2.500M1 0H2.500', 'M-2 -2.500H.8V-1.200M-2.500 -.2H1.300M-.6 -.2V.9M2.300 -2.500V1M-1.600 1.200V2.500H2.300', 'M1.800 -2H-1.700V.2H1.800M0 .2V2M-2.500 2H2.500'];
const off = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[1] - a[1]) / l * d, y = -(b[0] - a[0]) / l * d; return [[a[0] + x, a[1] + y], [b[0] + x, b[1] + y]]; };
function limb(p, key, cls, trim, dobok, flip) {
  const [a, b, c] = p[key], arm = key[0] === 'a', w = arm ? 16 : 17, e = at(b, c, .8), d = `M${xy(a)}L${xy(b)}L${xy(e)}`, f = key === 'll' ? p.fl : p.fr;
  if (dobok) {
    const W2 = arm ? 17 : 22, near = p.fist === key, [q1, q2] = [off(e, c, W2 / 2)[0], off(e, c, -W2 / 2)[0]];
    const tip = arm ? `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${near ? 12 : 8.5}" fill="${FACE}" stroke="#A86B42" stroke-width="1.5"/>` : `<ellipse rx="13" ry="7" fill="${FACE}" stroke="#A86B42" stroke-width="1.2" transform="translate(${xy([c[0] + f[0], c[1] + f[1]])}) rotate(${f[2].toFixed(1)})"/>`;
    /* Small patch on the character's right sleeve, upright lettering down the outside of each trouser leg. */
    let mark = '';
    if (arm) { if (key === (flip ? 'ar' : 'al')) { const m = at(a, b, .55), n = at(a, b, .82), [m1, n1] = off(m, n, key === 'ar' ? 4 : -4); mark = `<path d="M${xy(m1)}L${xy(n1)}" stroke="${HAIR}" stroke-width="5" stroke-linecap="butt"/><path d="M${xy(at(m1, n1, .3))}L${xy(at(m1, n1, .7))}" stroke="#4BA3E3" stroke-width="2.4" stroke-linecap="butt"/>`; } }
    else { const [m1, n1] = off(at(a, b, .62), at(b, c, .25), key === 'lr' ? 7 : -7); const turn = Math.atan2(n1[1] - m1[1], n1[0] - m1[0]) * 180 / Math.PI - 90; mark = HANGUL.map((g, i) => `<path transform="translate(${xy(at(m1, n1, .08 + i * .42))}) rotate(${turn.toFixed(1)}) scale(${flip ? -1.25 : 1.25} 1.25)" d="${g}" stroke="${HAIR}" stroke-width=".9"/>`).join(''); }
    return `<g class="${cls}">${near ? '' : tip}<path d="${d}" stroke="${SHADE}" stroke-width="${W2 + 4}"/><path d="${d}" stroke="${CLOTH}" stroke-width="${W2}"/><path d="M${xy(q1)}L${xy(q2)}" stroke="${SHADE}" stroke-width="1.4"/>${mark}${near ? tip : ''}</g>`;
  }
  if (arm) {
    const k = key === 'ar' ? 5.2 : -5.2, [s1, s2] = off(a, b, k), [s3, s4] = off(b, at(b, c, .66), k);
    const tip = `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${p.fist === key ? 11 : 8}" fill="${FACE}" stroke="#A86B42" stroke-width="1.5"/>`, near = p.fist === key;
    return `<g class="${cls}">${near ? '' : tip}<path d="${d}" stroke="${RIM}" stroke-width="${w + 3}"/><path d="${d}" stroke="${TOP}" stroke-width="${w}"/><path d="M${xy(s1)}L${xy(at(s2, s3, .5))}L${xy(s4)}" stroke="${trim}" stroke-width="2.8"/><path d="M${xy(off(at(b, c, .72), c, 7)[0])}L${xy(off(at(b, c, .72), c, -7)[0])}" stroke="${RIM}" stroke-width="1.3"/>${near ? tip : ''}</g>`;
  }
  const knee = at(a, b, .8), leg = `M${xy(a)}L${xy(knee)}`, h = off(knee, b, 1), hem = off(at(a, b, .98), b, 11)[0], hem2 = off(at(a, b, .98), b, -11)[0], x = c[0] + f[0], y = c[1] + f[1];
  const shoe = `<g transform="translate(${xy([x, y])}) rotate(${f[2].toFixed(1)})"><ellipse rx="13.500" ry="7.500" fill="#F7F9FC" stroke="#8793A8" stroke-width="1.5"/><path d="M-12 3.500Q0 9.500 12 3.500" stroke="#A9B3C4" stroke-width="2.400"/></g>`;
  return `<g class="${cls}">${shoe}<path d="${d}" stroke="${RIM}" stroke-width="${w + 3}"/><path d="${d}" stroke="${TIGHT}" stroke-width="${w}"/>
    <path d="${leg}" stroke="${RIM}" stroke-width="25" stroke-linecap="butt"/><path d="M${xy(a)}L${xy(at(a, b, .77))}" stroke="${TOP}" stroke-width="22" stroke-linecap="butt"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="11" fill="${TOP}"/></g>`;
}
/* suit 'dobok' = the ITF uniform, anything else = the training top. The belt colour becomes the zip and stripes there, gold for black so it shows. */
function figure(p, belt = '#F4F6FB', name = '', flip, suit) {
  const [x, y] = p.head, [s1, s2] = p.s, [h1, h2] = p.h, back = p.back || [], mid = at(s1, s2, .5), hipm = at(h1, h2, .5), f = p.look, dobok = suit === 'dobok', dan = belt === '#20242F', trim = dan ? '#F5C93B' : belt;
  const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, u = unit(mid, hipm), v = unit(s1, s2), hv = unit(h1, h2);
  const on = (o, a, b) => [o[0] + v[0] * a + u[0] * b, o[1] + v[1] * a + u[1] * b];
  const b1 = at(s1, h1, .86), b2 = at(s2, h2, .86), k = at(b1, b2, .5), e1 = [b1[0] - hv[0] * 7, b1[1] - hv[1] * 7], e2 = [b2[0] + hv[0] * 7, b2[1] + hv[1] * 7];
  const body = `M${xy(s1)}L${xy(s2)}L${xy(h2)}L${xy(h1)}Z`, cls = key => name === 'kick' && key === 'lr' ? 'kick' : key, L = key => limb(p, key, cls(key), trim, dobok, flip);
  const ang = Math.atan2(v[1], v[0]) * 180 / Math.PI, wide = Math.min(1, Math.hypot(s2[0] - s1[0], s2[1] - s1[1]) / 34), lg = on(mid, (flip ? -10 : 10) * wide, 13);
  const mark = (o, q) => `<g transform="translate(${xy(o)}) rotate(${ang.toFixed(1)}) scale(${flip ? -q : q} ${q})"><path d="M-7.500 -4.500H8L7 4.500H-8.500Z" fill="#D81E34"/><path d="M-5.800 2.500V-2.300L-3.700 .600L-1.600 -2.300V2.500M.8 -2.300V2.500M3 -1.200Q3 -2.300 4.200 -2.300T5.600 -1.200V1.200Q5.600 2.300 4.300 2.300T3 1.200ZM4.700 1.200L6.200 3" stroke="#fff" stroke-width="1.250"/></g>`;
  const logo = wide < .7 ? '' : mark(lg, .9);
  const eye = dx => p.closed ? `<path d="M${dx - 4 + f} 2q4 4 8 0" stroke="${LINE}" stroke-width="2.2"/>` : `<g class="eye"><ellipse cx="${dx + f}" cy="1.500" rx="3.500" ry="4.200" fill="${LINE}"/><circle cx="${dx + f + 1.2}" cy="-.2" r="1.200" fill="#fff"/></g>`;
  /* ITF (Vienna) jacket as made by Daedo: wide white lapels in a deep V, straight front, crest with ITF above it on the left chest. Black edging below the belt is for black belts only. */
  const jacket = () => {
    const c1 = at(s1, h1, .72), c2 = at(s2, h2, .72), c = at(c1, c2, .5), g1 = [c1[0] - hv[0] * 7, c1[1] - hv[1] * 7], g2 = [c2[0] + hv[0] * 7, c2[1] + hv[1] * 7], dn = unit(c, hipm), low = (q, m, w) => [q[0] + dn[0] * m + hv[0] * w, q[1] + dn[1] * m + hv[1] * w];
    const len = Math.hypot(hipm[0] - c[0], hipm[1] - c[1]) + 12, k1 = low(c1, len, -11), k2 = low(c2, len, 11), kc = at(k1, k2, .5), edge = dan ? HAIR : SHADE, ew = dan ? 3.6 : 1.6, ends = dan ? '#5A6478' : HAIR, side = flip ? -1 : 1;
    const vee = on(mid, 1.5 * side, 16), n1 = on(mid, -9, -8), n2 = on(mid, 9, -8), v = `M${xy(n1)}L${xy(vee)}L${xy(n2)}`, crest = on(mid, 10.5 * side * wide, 18), t1 = [c[0] + (dan ? -11 : -10), c[1] + 30], t2 = [c[0] + 12, c[1] + 28];
    return `<path d="${body}" stroke="${SHADE}" stroke-width="20"/><path d="${body}" fill="${CLOTH}" stroke="${CLOTH}" stroke-width="16"/>
    <path d="M${xy(g1)}L${xy(k1)}L${xy(k2)}L${xy(g2)}Z" fill="${CLOTH}" stroke="${SHADE}" stroke-width="2"/><path d="M${xy(g1)}L${xy(k1)}L${xy(k2)}L${xy(g2)}M${xy(c)}L${xy(kc)}" stroke="${edge}" stroke-width="${ew}"/>${dan ? '' : `<path d="M${xy(at(c, kc, .7))}L${xy(at(c, kc, .9))}" stroke="${HAIR}" stroke-width="4" stroke-linecap="butt"/>`}
    <path d="${v}Z" fill="${FACE}"/><path d="${v}" stroke="${SHADE}" stroke-width="9"/><path d="${v}" stroke="${CLOTH}" stroke-width="6.4"/><path d="M${xy(on(vee, -2.4, 3))}L${xy(low(c, 0, -2.4))}M${xy(on(vee, 2.4, 3))}L${xy(low(c, 0, 2.4))}" stroke="${SHADE}" stroke-width="1.200"/>
    ${wide < .7 ? '' : `<g transform="translate(${xy(crest)}) rotate(${ang.toFixed(1)}) scale(${side} 1)"><path d="M-4 -8.600V-5.400M-2.300 -8.600H.7M-.8 -8.600V-5.400M2.300 -5.400V-8.600H4.300M2.300 -7.100H3.900" stroke="${HAIR}" stroke-width="1.100"/><circle r="4.200" fill="#fff" stroke="${HAIR}" stroke-width="1"/><circle r="2.900" fill="#3D8FD1"/><circle r="1.200" fill="#F5C93B"/></g>`}
    <path d="M${xy(g1)}L${xy(g2)}" stroke="${ends}" stroke-width="9.500"/><g class="tails"><path d="M${xy(c)}L${xy(t1)}M${xy(c)}L${xy(t2)}" stroke="${ends}" stroke-width="7.400"/><path d="M${xy(c)}L${xy(t1)}M${xy(c)}L${xy(t2)}" stroke="${belt}" stroke-width="4.800"/>${dan ? `<path d="M${xy(at(c, t1, .6))}L${xy(at(c, t1, .95))}M${xy(at(c, t2, .6))}L${xy(at(c, t2, .95))}" stroke="#F5C93B" stroke-width="1.600" stroke-dasharray="2 2.600"/>` : ''}</g>
    <path d="M${xy(g1)}L${xy(g2)}" stroke="${belt}" stroke-width="6.600"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="4.600" fill="${belt}" stroke="${ends}" stroke-width="1.500"/>`;
  };
  const top = dobok ? jacket() : `<path d="${body}" stroke="${RIM}" stroke-width="19"/><path d="${body}" fill="${TOP}" stroke="${TOP}" stroke-width="16"/>
    <path d="M${xy(e1)}L${xy(e2)}" stroke="${RIM}" stroke-width="1.6"/><path d="M${xy(k)}l-2.500 1l-1 9M${xy(k)}l2.500 1l1 8" stroke="#F4F6FB" stroke-width="2.4"/>
    <path d="M${xy(on(mid, -10, -8))}L${xy(on(mid, -9, -2))}L${xy(on(mid, 0, 4))}L${xy(on(mid, 9, -2))}L${xy(on(mid, 10, -8))}" stroke="${RIM}" stroke-width="9.5"/><path d="M${xy(on(mid, -10, -8))}L${xy(on(mid, -9, -2))}L${xy(on(mid, 0, 4))}L${xy(on(mid, 9, -2))}L${xy(on(mid, 10, -8))}" stroke="${TOP}" stroke-width="7"/>
    <path d="M${xy(on(mid, 0, 2))}L${xy(on(mid, 0, 19))}" stroke="${trim}" stroke-width="3"/>${logo}`;
  const kb = p.kb ? bell(p.kb) : '', m = f * .8;
  return `${PROPS[p.prop] || ''}${p.kbBack ? kb : ''}${back.map(L).join('')}${['ll', 'lr'].filter(q => !back.includes(q)).map(L).join('')}
    <path d="M${xy(at(mid, p.head, .05))}L${xy(at(mid, p.head, .55))}" stroke="#D29A6B" stroke-width="13"/>
    ${top}
    <g class="head" transform="translate(${xy([x, y])}) rotate(${p.t.toFixed(1)}) scale(.9)">
      <ellipse cx="-24.500" cy="3" rx="5" ry="6.500" fill="#D99F70" stroke="${LINE}" stroke-width="1.2"/><ellipse cx="24.500" cy="3" rx="5" ry="6.500" fill="#D99F70" stroke="${LINE}" stroke-width="1.2"/>
      <path d="M-24 -8C-24 -34 24 -34 24 -8V6C24 18 12 27 0 27S-24 18 -24 6Z" fill="${FACE}"/>
      <path d="M-24 2C-23 11 -19 17 -13 19C-9 20 -8 18 -6 20.500C-4 22 -2 20 0 20S4 22 6 20.500C8 18 9 20 13 19C19 17 23 11 24 2V6C24 18 12 27.500 0 27.500S-24 18 -24 6Z" fill="${LINE}"/>
      <path d="M-25 4C-27 -4 -28 -12 -25 -19C-21 -31 -6 -36 6 -34C19 -33 28 -25 27 -13C27 -6 26 0 25 4C23 0 22 -6 21 -12C15 -17 5 -18 -3 -17C-11 -17 -17 -15 -21 -11C-22 -6 -23 0 -25 4Z" fill="${LINE}"/>
      <path d="M-19 -17C-14 -25 -4 -29 7 -28M-9 -19C-3 -24 6 -26 15 -24M6 -20C11 -21 17 -21 21 -18" stroke="#4A5164" stroke-width="1.800"/>
      <path d="M${-15 + f} -6.500q5 -3.200 10 -.8M${5 + f} -7.300q5 -2.400 10 .8" stroke="${LINE}" stroke-width="3"/>${eye(-10)}${eye(10)}
      <circle cx="${-16 + f}" cy="9" r="3" fill="#E0705F" opacity=".35"/><circle cx="${16 + f * .5}" cy="9" r="3" fill="#E0705F" opacity=".35"/><path d="M${-1.5 + f} 7.500q1.500 1.200 3 0" stroke="#B97A4C" stroke-width="1.500"/>
      <path d="M${-7.5 + m} 11.200Q${-4 + m} 11.600 ${m} 11.200Q${4 + m} 11.600 ${7.5 + m} 11.200" stroke="${LINE}" stroke-width="2.600"/>
      ${p.open ? `<path d="M${-5 + m} 14.500h10c0 6.500-10 6.500-10 0Z" fill="#7A1C22"/>` : `<path d="M${-5.500 + m} 14.200q5.500 4.600 11 0" stroke="#9C4A34" stroke-width="2"/>`}</g>${p.kbBack ? '' : kb}
    ${['al', 'ar'].filter(q => !back.includes(q)).map(L).join('')}`;
}
const group = (inner, cls = '', attr = '') => `<g class="fighter ${cls}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${attr}>${inner}</g>`;
const fighter = (name, belt, suit) => group(figure(POSES[name], belt, name, 0, suit), name);
/* The frame that shows an exercise best when it stands still. */
const KEY = { front: 2, turning: 2, side: 2, downward: 1, squat: 1, lunge: 1, jacks: 1, crunch: 1, bridge: 1, fold: 1, reach: 1, tul: 3, block: 1, circles: 1, kbdead: 1, kbmarch: 1, kbdrag: 2, kbhigh: 1, wallsit: 1, legext: 1, sitstand: 1, legraise: 1, hamcurl: 1 };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function frameAt(id, ms) {
  const fr = MOVES[id], total = fr.reduce((n, f) => n + f[1] + f[2], 0); let t = ms % total;
  for (let i = 0; i < fr.length; i++) { const [p, go, stay] = fr[i], prev = fr[(i + fr.length - 1) % fr.length][0]; if (t < go) { const q = t / go; return blend(prev, p, q * q * (3 - 2 * q)); } t -= go; if (t < stay) return p; t -= stay; }
  return fr[0][0];
}
const disc = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:var(--d1,#A3192E)"/><circle cx="${x}" cy="${y}" r="${r * .74}" style="fill:var(--d2,#BC2038)"/>`;
const floor = (x1, x2) => `<path d="M${x1} 199H${x2}" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>`;
const svg = (box, inner, cls = '') => `<svg class="art ${cls}" viewBox="${box}" aria-hidden="true">${inner}</svg>`;
window.Art = {
  scene: (pose, belt, suit) => svg('0 0 200 206', `${disc(100, 104, 88)}${floor(14, 186)}${pose === 'kick' ? '<path class="whoosh" d="M130 160A70 70 0 0 0 186 112M120 176A92 92 0 0 0 196 128" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>' : ''}${pose === 'proud' ? '<path class="whoosh" d="M100 4v10M44 14l5 9M156 14l-5 9M14 52l9 4M186 52l-9 4" stroke="#fff" stroke-opacity=".75" stroke-width="3.500" stroke-linecap="round"/>' : ''}${fighter(pose, belt, suit)}`),
  bag: belt => svg('0 0 260 206', `${disc(116, 104, 88)}${floor(20, 246)}<path d="M208 0V34" stroke="#A3ACBD" stroke-width="4"/><g class="bag"><rect x="182" y="32" width="52" height="124" rx="17" fill="#D81E34"/><rect x="182" y="58" width="52" height="11" fill="#0B0F17" opacity=".45"/><rect x="182" y="124" width="52" height="11" fill="#0B0F17" opacity=".45"/><rect x="191" y="42" width="7" height="102" rx="3.500" fill="#fff" opacity=".22"/></g>${fighter('kick', belt)}`),
  photos: belt => { const card = (x, r, pose, b) => `<g transform="translate(${x} 14) rotate(${r} 60 80)"><rect width="118" height="164" rx="12" fill="#F4F6FB"/><rect x="9" y="9" width="100" height="124" rx="6" fill="#A3192E"/><g transform="translate(9 14) scale(.5 .58)">${fighter(pose, b)}</g><rect x="32" y="144" width="54" height="7" rx="3.500" fill="#B4C0D6"/></g>`; return svg('0 0 270 200', card(12, -6, 'ready', '#F4F6FB') + card(142, 5, 'proud', belt)); },
  tape: belt => svg('0 0 270 206', `${disc(92, 104, 88)}${floor(6, 178)}<g transform="translate(-8 0)">${fighter('ready', belt)}</g>${[[100, 'Chest'], [122, 'Waist'], [140, 'Hips'], [160, 'Thigh']].map(([y, t]) => `<path d="M${y === 160 ? 120 : 132} ${y}H196" stroke="#FF7582" stroke-width="2.500" stroke-dasharray="3 5" stroke-linecap="round"/><circle cx="${y === 160 ? 118 : 130}" cy="${y}" r="3.500" fill="#FF7582"/><text x="203" y="${y + 5}" fill="#F4F6FB" font-size="15" font-weight="500">${t}</text>`).join('')}`),
  moves: Object.keys(MOVES),
  /* A still picture of one exercise. mirror swaps left and right. */
  still: (id, belt, mirror, suit) => svg('0 0 200 206', `${disc(100, 104, 88)}${floor(8, 192)}${group(figure(MOVES[id][KEY[id] || 0][0], belt, '', mirror, suit), 'still', mirror ? 'transform="translate(200 0) scale(-1 1)"' : '')}`),
  /* The same picture, moving. It stops by itself once its element leaves the page, and holds still while the box has data-hold. */
  play(box, id, belt, mirror, suit) {
    box.innerHTML = Art.still(id, belt, mirror, suit); if (calm.matches) return;
    const g = box.querySelector('.fighter'); let t = 0, last = performance.now(), drawn = 0;
    const step = now => { if (!g.isConnected) return; if (!('hold' in box.dataset)) t += Math.min(100, now - last); last = now; if (now - drawn > 30) { drawn = now; g.innerHTML = figure(frameAt(id, t), belt, '', mirror, suit); } requestAnimationFrame(step); };
    requestAnimationFrame(step);
  },
  frame: (id, i) => group(figure(MOVES[id][i][0], '#F5C93B'), 'still'), count: id => MOVES[id].length,
  rest: (belt, suit) => svg('0 0 200 206', `${disc(100, 116, 82)}${floor(20, 180)}${fighter('rest', belt, suit)}`)
};
})();
