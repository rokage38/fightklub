/* Scribz. Drawn, see art/scribz.json. Drunken style: he looks like he is about to fall over, and that is the punch. Never spills his cup. */
export default {
  id: 'scribz', name: 'SCRIBZ', role: 'STILL OUT', tall: 1.811, stats: [4, 4, 3],
  /* what to know about them, in the moves list */
  good: 'Hits hard, and a drink brings health back.', bad: 'Slow feet and short kicks.',
  weight: 1, mass: 1, might: .88, stride: 1.25,
  /* a long drink: he feels less of it, and keeps getting a bit back */
  power: { name: 'ONE FOR THE ROAD', secs: 7, soft: .62, heal: 2.2, speed: 1.08, colour: '#ff9a4d', pose: 'roar' },
  special: { name: 'LOOSE LEGS', by: [['jab', { dmg: 3 }], ['hook', { dmg: 3, rate: 1.2 }], ['cross', { dmg: 4, rate: 1.3 }], ['knee', { dmg: 3, rate: 1.2 }], ['upper', { dmg: 4, end: 'launch' }], ['kick', { dmg: 8, end: 'floor' }]] },
  code: 'LHLGH',
  call: 'LDRULD',
  grabs: { f: ['LAST ORDERS', 'lunge'], u: ['BOTTOMS UP', 'knee'], d: ['UNDER THE TABLE', 'sweep'] },
  combos: {
    'L L L': ['cross'], 'L L L H': ['kick', { end: 'floor', name: 'LAST ORDERS' }], 'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'BOTTOMS UP' }], 'L dL': ['low'], 'L dL H': ['upper', { end: 'launch', name: 'DROPPED SOMETHING' }],
    'fL L': ['hook'], 'fL L H': ['kick', { end: 'push', name: 'MIND THE STEP' }], 'L L fH': ['lunge', { end: 'push', name: 'TIMBER' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'WHOOPS' }],
  },
  /* an arm round their neck like an old friend, a sway one way and the other, and over his shoulder they go */
  toss: {
    start: 8, end: 80, pace: [[8, .9], [16, 1.7], [44, .9], [52, .8], [58, 1.3]], ev: [[12, 'grab'], [48, 'swing'], [52, 'kick'], [58, 'slam']], free: [52, 99], behind: [[11, 47]],
    keys: [[12, .84, 1.42, 'reel', 'collar', 0], [14, .66, 1.42, 'reel', 'collar', 0], [16, .52, 1.42, 'reel', 'collar', 0], [20, .5, 1.42, 'reel', 'collar', 4], [24, .4, 1.42, 'reel', 'collar', -8], [28, .5, 1.42, 'reel', 'collar', 0], [32, .7, 1.38, 'reel', 'collar', 9], [36, .7, 1.38, 'reel', 'collar', 9], [40, .5, 1.42, 'reel', 'collar', 0], [44, .32, 1.42, 'reel', 'collar', -8], [46, .34, 1.5, 'curl', 'waist', 40], [48, .16, 1.7, 'curl', 'waist', 62], [50, .22, 1.84, 'curl', 'waist', 48], [52, .95, 1.42, 'curl', 'waist', -15], [54, 1.45, .8, 'curl', 'waist', -45], [56, 1.75, .42, 'flat', 'waist', -10], [58, 1.85, .256, 'flat', 'waist', 0], [92, 1.85, .256, 'flat', 'waist', 0]],
    pics: [6, 8, 10, 12, 14, ...Array.from({ length: 39 }, (_, i) => 16 + i * 2)]
  },
  bent: ['jolt', 1],
  kneel: 18,
  /* they throw everything they have left at him and he sways round all of it with the cup in his hand. Then he stops swaying. Elbows and palms, twice round, the last of his drink, and one headbutt. Then once round on one leg: he nearly goes over, catches himself, comes up drinking, and stands there swaying a little until the next bell. art/scribz-fin: sway, mad, cup, butt and loll */
  ending: {
    name: 'DRUNKEN MASTER', len: 760, calm: 1, art: 'scribz-fin', pivot: .85,
    a: [[0, 'idle', 0, 1], [26, 'sway', 0, .83], [44, 'sway', 6, .28], [64, 'sway', 8, .45], [88, 'sway', 12, .2], [106, 'sway', 13, .48], [132, 'sway', 18, .12], [152, 'sway', 19, .3], [168, 'sway', 21, .12],
      [212, 'mad', 0, 1.6], [248, 'mad', 1, 1.7], [280, 'mad', 21, .5], [300, 'cup', 0, .7], [316, 'cup', 5, .25], [358, 'cup', 9, .7], [370, 'cup', 13, .5], [382, 'butt', 0, .32], [408, 'butt', 3, 0], [416, 'butt', 4, 1.2], [420, 'butt', 6, .3], [492, 'butt', 14, .42], [574, 'loll', 0, .92], [655, 'loll', 0, .75], [686, 'loll', 9, .22], [704, 'loll', 10, -.7], [718, 'loll', 6, .5], [732, 'loll', 8, -1.4], [746, 'butt', 8, .6], [772, 'roar', 0, .35], [836, 'roar', 11, .45], [866, 'idle', 0, 1]],
    v: [[0, 'daze', 0, 1], [18, 'jab', 0, .8], [44, 'jab', 'hit'], [52, 'idle', 0, 1], [62, 'cross', 0, .8], [86, 'cross', 'hit'], [96, 'idle', 0, 1], [102, 'kick', 0, .9], [132, 'kick', 'hit'], [142, 'idle', 0, 1],
      [217, 'hit', 1, .5], [223, 'hit', 3, .5], [231, 'hit', 1, .5], [239, 'hit', 4, .5], [245, 'hit', 2, .5], [251, 'hit', 1, .5], [257, 'hit', 3, .5], [264, 'hit', 1, .5], [271, 'hit', 4, .5], [277, 'hit', 1, .1], [306, 'daze', 0, .8], [418, 'down', 1, .3], [462, 'down', 'land', .8]],
    ax: [[0, 0, 0], [212, 0, 0], [217, .16, 0], [224, .06, 0], [231, .24, 0], [245, .14, 0], [251, .3, 0], [264, .34, 0], [278, .22, 0], [382, .22, 0], [412, .16, 0], [418, .3, 0], [573.9, .3, 0], [574, .1, 0], [760, .1, 0]],
    vx: [[0, 1.12, 0], [30, 1.12, 0], [44, 1.0, 0], [60, 1.1, 0], [86, .98, 0], [102, 1.2, 0], [132, 1.12, 0], [150, 1.2, 0], [212, 1.1, 0], [217, 1.0, 0], [245, 1.12, 0], [277, 1.28, 0], [306, 1.24, 0], [412, 1.18, 0], [418, 1.16, 0], [434, 2.1, .75], [448, 2.75, .6], [462, 3.2, 0], [640, 3.3, 0]],
    vr: [[0, 0], [418, 0], [430, -.5], [448, -.8], [462, 0], [640, 0]],
    ev: [[40, 'whip', .8], [82, 'whip', .8], [104, 'hey', 0], [128, 'swoosh', .9], [160, 'out'], [180, 'beat'], [200, 'beat'],
      [217, 'jab', .86, 1.45], [223, 'jab', 1.05, 1.42], [231, 'jab', .9, 1.5], [239, 'jab', .95, 1.38], [245, 'jab', 1.05, 1.42], [251, 'jab', .95, 1.45], [257, 'jab', 1.1, 1.42], [264, 'jab', 1.0, 1.5], [271, 'jab', 1.05, 1.38], [277, 'hard', 1.15, 1.42], [280, 'hey', 0],
      [318, 'breath'], [340, 'beat'], [365, 'tap', .1], [392, 'beat'], [406, 'beat'], [417, 'blast', 1.05, 1.5], [418, 'kick', 1.05, 1.5], [462, 'crash', 3.2, 0], [512, 'hey', 0], [540, 'cheer', 0], [556, 'roar']],
    shots: [
      [0, .9, [.7, 1.1, 3.7, 0], [.6, 1.12, 3.3, .01], [.52, 1.08], [.5, 1.1], 36],
      [56, .85, [.9, .8, 3.0, -.04], [.8, .75, 2.8, -.02], [.5, 1.0], [.5, .95], 38],
      [100, .7, [.2, 1.15, 3.2, .05], [.35, 1.05, 2.9, .07], [.5, 1.15], [.5, 1.2], 38],
      [154, .75, [.75, 1.42, 2.1, .02], [.5, 1.5, 1.35, .04], [.15, 1.45], [.1, 1.55], 34],
      [210, .7, [1.15, 1.2, 3.0, -.05], [.95, 1.25, 2.7, -.03], [.62, 1.22], [.66, 1.25], 36],
      [247, .7, [.1, .85, 2.9, .06], [.35, .9, 2.6, .08], [.7, 1.2], [.75, 1.25], 38],
      [296, .8, [.2, 1.5, 2.3, 0], [.35, 1.52, 1.8, -.02], [.5, 1.42], [.42, 1.5], 36],
      [378, .7, [.9, 1.05, 3.0, -.03], [.8, 1.15, 2.6, -.05], [.65, 1.2], [.65, 1.28], 36],
      [414, .3, [.9, 1.2, 2.7, .06], [1.1, 1.15, 3.0, .08], [.8, 1.35], [1.1, 1.35], 38],
      [430, .7, [1.4, .75, 4.6, -.04], [2.0, .6, 4.3, 0], [1.5, 1.1], [2.2, .75], 40],
      [486, .8, [1.0, .8, 3.4, -.04], [.75, 1.15, 2.7, 0], [.5, 1.1], [.35, 1.3], 36],
      [574, .9, [.55, .7, 4.3, .03], [.35, .95, 3.9, -.02], [.3, 1.0], [.16, 1.0], 36],
    ],
  },
};
