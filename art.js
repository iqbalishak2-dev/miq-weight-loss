/* Original illustrations, drawn in code so they stay sharp, work offline and change with the user's day. */
(() => {
const SKIN = '#DDA274', SHADE = '#B4C0D6', CLOTH = '#F4F6FB', HAIR = '#141824';
/* Joints per pose: s = shoulders, h = hips, then arms and legs from body to tip. Back limbs are drawn first. */
const POSES = {
  ready: { head: [100, 52], s: [[81, 90], [119, 90]], h: [[88, 134], [112, 134]], back: [], front: [['leg', [91, 136], [83, 164], [79, 190]], ['leg', [109, 136], [117, 164], [121, 190]], ['arm', [80, 92], [62, 114], [84, 108]], ['arm', [120, 92], [138, 114], [116, 104]]], look: 0, mouth: 'smile' },
  kick: { head: [60, 62], s: [[60, 98], [88, 88]], h: [[88, 134], [108, 124]], back: [['arm', [64, 98], [44, 114], [40, 94]], ['leg', [94, 136], [97, 164], [92, 190]]], front: [['kick', [106, 128], [136, 110], [172, 92]], ['arm', [86, 92], [106, 98], [100, 78]]], look: 7, mouth: 'open' },
  rest: { head: [100, 82], s: [[81, 120], [119, 120]], h: [[87, 164], [113, 164]], back: [], front: [['leg', [92, 170], [54, 176], [100, 189]], ['leg', [108, 170], [146, 176], [104, 189]], ['arm', [80, 122], [62, 146], [60, 168]], ['arm', [120, 122], [138, 146], [140, 168]]], look: 0, mouth: 'smile', closed: true },
  proud: { head: [100, 54], s: [[81, 92], [119, 92]], h: [[88, 134], [112, 134]], back: [], front: [['leg', [91, 136], [80, 164], [74, 190]], ['leg', [109, 136], [120, 164], [126, 190]], ['arm', [81, 94], [56, 78], [58, 46]], ['arm', [119, 94], [144, 78], [142, 46]]], look: 0, mouth: 'open' }
};
const at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], xy = p => p.map(n => n.toFixed(1)).join(' ');
function limb([kind, a, b, c]) {
  const w = kind === 'arm' ? 16 : 20, d = `M${xy(a)}L${xy(b)}L${xy(at(b, c, .8))}`, ang = Math.atan2(c[1] - b[1], c[0] - b[0]) * 180 / Math.PI;
  const tip = kind === 'arm' ? `<circle cx="${c[0]}" cy="${c[1]}" r="8.5" fill="${SKIN}"/>` : kind === 'kick' ? `<ellipse cx="${c[0] + 3}" cy="${c[1] - 3}" rx="7.5" ry="13" fill="${SKIN}" transform="rotate(${ang + 6} ${c[0]} ${c[1]})"/>` : `<ellipse cx="${c[0] + (c[0] < 100 ? -4 : 4)}" cy="${c[1] + 2}" rx="13" ry="6.500" fill="${SKIN}"/>`;
  return `<g class="${kind}">${tip}<path d="${d}" stroke="${SHADE}" stroke-width="${w + 4}"/><path d="${d}" stroke="${CLOTH}" stroke-width="${w}"/></g>`;
}
function fighter(pose, belt = '#F4F6FB') {
  const p = POSES[pose], [x, y] = p.head, [s1, s2] = p.s, [h1, h2] = p.h, mid = at(s1, s2, .5), b1 = at(s1, h1, .74), b2 = at(s2, h2, .74), k = at(b1, b2, .5), f = p.look, neck = at(mid, k, .5);
  const body = `M${xy(s1)}L${xy(s2)}L${xy(h2)}L${xy(h1)}Z`;
  const eye = dx => p.closed ? `<path d="M${x + dx - 4 + f} ${y + 4}q4 4 8 0" stroke="${HAIR}" stroke-width="2.400"/>` : `<ellipse class="eye" cx="${x + dx + f}" cy="${y + 4}" rx="2.700" ry="3.500" fill="${HAIR}"/>`;
  return `<g class="fighter ${pose}" fill="none" stroke-linecap="round" stroke-linejoin="round">${p.back.map(limb).join('')}
    ${p.front.filter(l => l[0] !== 'arm').map(limb).join('')}
    <path d="M${xy(at(mid, p.head, .1))}L${xy(at(mid, p.head, .5))}" stroke="#C58A5D" stroke-width="14"/>
    <path d="${body}" stroke="${SHADE}" stroke-width="20"/><path d="${body}" fill="${CLOTH}" stroke="${CLOTH}" stroke-width="16"/>
    <path d="M${xy([mid[0] - 9, mid[1] - 8])}L${xy(neck)}L${xy([mid[0] + 9, mid[1] - 8])}Z" fill="${SKIN}" stroke="${HAIR}" stroke-width="3"/><path d="M${xy(neck)}L${xy(k)}" stroke="${SHADE}" stroke-width="2.500"/>
    <path d="M${xy(at(b1, b2, -.24))}L${xy(at(b1, b2, 1.24))}" stroke="${HAIR}" stroke-width="12"/>
    <g class="tails"><path d="M${xy(k)}l-7 21M${xy(k)}l9 19" stroke="${HAIR}" stroke-width="9.500"/><path d="M${xy(k)}l-7 21M${xy(k)}l9 19" stroke="${belt}" stroke-width="6"/></g>
    <path d="M${xy(at(b1, b2, -.24))}L${xy(at(b1, b2, 1.24))}" stroke="${belt}" stroke-width="8"/><circle cx="${k[0]}" cy="${k[1]}" r="5.500" fill="${belt}" stroke="${HAIR}" stroke-width="1.800"/>
    <g class="head"><circle cx="${x - 25}" cy="${y + 5}" r="5.500" fill="#C58A5D"/><circle cx="${x + 25}" cy="${y + 5}" r="5.500" fill="#C58A5D"/><circle cx="${x}" cy="${y}" r="26" fill="${SKIN}"/>
      <path d="M${x - 27} ${y + 1}C${x - 31} ${y - 40} ${x + 31} ${y - 40} ${x + 27} ${y + 1}C${x + 22} ${y - 5} ${x + 20} ${y - 9} ${x + 18} ${y - 13}C${x + 8} ${y - 6} ${x - 8} ${y - 7} ${x - 14} ${y - 14}C${x - 18} ${y - 8} ${x - 22} ${y - 4} ${x - 27} ${y + 1}Z" fill="${HAIR}"/>
      ${eye(-9)}${eye(9)}<circle cx="${x - 15 + f}" cy="${y + 12}" r="4" fill="#E0705F" opacity=".45"/><circle cx="${x + 15 + f * .5}" cy="${y + 12}" r="4" fill="#E0705F" opacity=".45"/>
      ${p.mouth === 'open' ? `<path d="M${x - 5.500 + f} ${y + 12}h11c0 8-11 8-11 0Z" fill="#7A1C22"/>` : `<path d="M${x - 5 + f} ${y + 13}q5 4.500 10 0" stroke="${HAIR}" stroke-width="2.400"/>`}</g>
    ${p.front.filter(l => l[0] === 'arm').map(limb).join('')}</g>`;
}
const disc = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#A3192E"/><circle cx="${x}" cy="${y}" r="${r * .74}" fill="#BC2038"/>`;
const floor = (x1, x2) => `<path d="M${x1} 199H${x2}" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>`;
const svg = (box, inner, cls = '') => `<svg class="art ${cls}" viewBox="${box}" aria-hidden="true">${inner}</svg>`;
window.Art = {
  scene: (pose, belt) => svg('0 0 200 206', `${disc(100, 104, 88)}${floor(14, 186)}${pose === 'kick' ? '<path class="whoosh" d="M130 160A70 70 0 0 0 186 112M120 176A92 92 0 0 0 196 128" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>' : ''}${pose === 'proud' ? '<path class="whoosh" d="M100 4v10M44 14l5 9M156 14l-5 9M14 52l9 4M186 52l-9 4" stroke="#fff" stroke-opacity=".75" stroke-width="3.500" stroke-linecap="round"/>' : ''}${fighter(pose, belt)}`),
  bag: belt => svg('0 0 260 206', `${disc(116, 104, 88)}${floor(20, 246)}<path d="M208 0V34" stroke="#A3ACBD" stroke-width="4"/><g class="bag"><rect x="182" y="32" width="52" height="124" rx="17" fill="#D81E34"/><rect x="182" y="58" width="52" height="11" fill="#0B0F17" opacity=".45"/><rect x="182" y="124" width="52" height="11" fill="#0B0F17" opacity=".45"/><rect x="191" y="42" width="7" height="102" rx="3.500" fill="#fff" opacity=".22"/></g>${fighter('kick', belt)}`),
  photos: belt => { const card = (x, r, pose, b) => `<g transform="translate(${x} 14) rotate(${r} 60 80)"><rect width="118" height="164" rx="12" fill="#F4F6FB"/><rect x="9" y="9" width="100" height="124" rx="6" fill="#A3192E"/><g transform="translate(9 14) scale(.5 .58)">${fighter(pose, b)}</g><rect x="32" y="144" width="54" height="7" rx="3.500" fill="#B4C0D6"/></g>`; return svg('0 0 270 200', card(12, -6, 'ready', '#F4F6FB') + card(142, 5, 'proud', belt)); },
  tape: belt => svg('0 0 270 206', `${disc(92, 104, 88)}${floor(6, 178)}<g transform="translate(-8 0)">${fighter('ready', belt)}</g>${[[100, 'Chest'], [122, 'Waist'], [140, 'Hips'], [160, 'Thigh']].map(([y, t]) => `<path d="M${y === 160 ? 120 : 132} ${y}H196" stroke="#FF7582" stroke-width="2.500" stroke-dasharray="3 5" stroke-linecap="round"/><circle cx="${y === 160 ? 118 : 130}" cy="${y}" r="3.500" fill="#FF7582"/><text x="203" y="${y + 5}" fill="#F4F6FB" font-size="15" font-weight="500">${t}</text>`).join('')}`),
  rest: belt => svg('0 0 200 206', `${disc(100, 116, 82)}${floor(20, 180)}${fighter('rest', belt)}`)
};
})();
