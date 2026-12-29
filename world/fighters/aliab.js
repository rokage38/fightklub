/* Ali AB. Not the other Ali. Drawn, see art/aliab.json. Black tuxedo, two fingers on the temple, and has worked out what you are about to do before you have. Every blow is straight, exact and only as hard as it needs to be */
export default {
  hidden: 1,      // not to be picked yet, see world/world.js
  id: 'aliab', name: 'ALI AB', role: 'ONE STEP AHEAD', tall: 1.751, stats: [4, 3, 3],
  /* what to know about them, in the moves list */
  good: 'Straight, quick and exact. With the power on, every kick is your own last move, but harder.', bad: 'No weight behind it. Get in close and keep hitting.',
  weight: .96, mass: .97, might: .82, stride: 1.15,
  /* two fingers on the temple, eyes shut, thinks it over, and they open bright gold. From then on a kick from standing is the last blow the other one threw, harder and through a guard, and a blow he blocks goes straight back where it came from. See learn above POWERS in engine/sim.js */
  power: { name: 'LEARNS FAST', secs: 8, learn: 1.5, colour: '#ffd873', pose: 'roar' },
  special: { name: 'SOLVED', by: [['jab', { dmg: 3, hold: 8 }], ['cross', { dmg: 3, rate: 1.4 }], ['hook', { dmg: 4, rate: 1.4 }], ['knee', { dmg: 4, rate: 1.3 }], ['upper', { dmg: 5, rate: 1.2 }], ['lunge', { dmg: 9, end: 'floor' }]] },
  code: 'LLHGL',
  call: 'UDLRUL',
  grabs: { f: ['NEXT QUESTION', 'lunge'], u: ['CARRY THE ONE', 'upper'], d: ['ROUND DOWN', 'sweep'] },
  combos: {
    'L L L': ['cross'], 'L L L H': ['kick', { end: 'floor', name: 'QUICK MATHS' }], 'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'UPDATE AVAILABLE' }], 'L dL': ['low'], 'L dL H': ['upper', { end: 'launch', name: 'SHOW YOUR WORKING' }],
    'fL L': ['hook'], 'fL L H': ['kick', { end: 'push', name: 'AUTOCORRECT' }], 'L L fH': ['lunge', { end: 'push', name: 'STRAIGHT TO THE POINT' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'FINAL ANSWER' }],
  },
  /* catches the wrist, turns under it and lets their own weight do the rest. Then the bow tie */
  toss: {
    start: 22, end: 107, pace: [[22, 1.1], [30, 1.1], [36, .9], [42, .8], [46, .9], [52, 1], [62, 1.5], [72, 1.2], [96, 1.8]], ev: [[30, 'grab'], [42, 'swing'], [47, 'swing'], [52, 'slam']], free: [52, 98], behind: [[39, 47]],
    keys: [[30, .9, 1.42, 'reel', 'collar', 0], [34, .84, 1.42, 'reel', 'collar', 0], [37, .5, 1.36, 'reel', 'collar', -8], [40, .3, 1.24, 'reel', 'collar', -18], [42, .05, 1.2, 'curl', 'waist', 56], [44, .15, 1.45, 'curl', 'waist', 42], [46, .5, 1.6, 'curl', 'waist', 15], [48, .95, 1.3, 'curl', 'waist', -18], [50, 1.25, .8, 'curl', 'waist', -40], [51, 1.42, .45, 'flat', 'waist', -10], [52, 1.47, .256, 'flat', 'waist', 0], [112, 1.47, .256, 'flat', 'waist', 0]],
    pics: [22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 57, 60, 62, 64, 66, 69, 72, 76, 80, 84, 88, 92, 96, 99, 102, 105, 108],
  },
  kneel: 21,
  /* a stand-in, all from moves already drawn, until a finisher of their own is made: thinks, one straight step, and the bow tie */
  ending: {
    name: 'WORKED IT OUT', len: 560, calm: 1, pivot: .85,
    a: [[0, 'idle', 0, 1], [30, 'roar', 0, .8], [190, 'lunge', 0, .5], [214, 'lunge', 3, .9], [232, 'lunge', 5, .25], [300, 'lunge', 7, .8], [330, 'toss', 21, .5], [400, 'toss', 24, .18], [500, 'toss', 27, .7]],
    v: [[0, 'daze', 0, 1], [120, 'daze', 0, .6], [214, 'hit', 1, .3], [226, 'down', 1, .3], [262, 'down', 'land', .8]],
    ax: [[0, 0, 0], [190, 0, 0], [214, .5, 0], [560, .7, 0]], vx: [[0, 1.4, 0], [214, 1.3, 0], [226, 1.5, 0], [246, 2.7, .7], [262, 3.3, 0], [560, 3.4, 0]], vr: [[0, 0], [226, 0], [240, -.5], [256, -.6], [262, 0], [560, 0]],
    ev: [[40, 'breath'], [90, 'beat'], [120, 'beat'], [150, 'beat'], [196, 'whip', .4], [221, 'blast', 1.2, 1.3], [222, 'kick', 1.2, 1.3], [262, 'crash', 3.3, 0], [300, 'cheer', 0], [410, 'tap', .2], [440, 'tap', .2], [500, 'roar']],
    shots: [
      [0, .9, [.7, 1.1, 3.7, 0], [.55, 1.2, 3.2, .01], [.6, 1.08], [.4, 1.2], 36],
      [90, .8, [.3, 1.5, 1.9, .03], [.2, 1.55, 1.35, .04], [.05, 1.5], [.03, 1.55], 34],
      [186, .7, [.6, .8, 3.4, -.05], [1.0, .9, 3.0, -.03], [.7, 1.1], [1.0, 1.15], 38],
      [240, .7, [1.4, .7, 4.8, -.03], [2.0, .6, 4.5, 0], [1.6, 1.0], [2.2, .7], 40],
      [330, .85, [1.1, 1.3, 3.0, .02], [.8, 1.4, 2.2, 0], [.75, 1.2], [.65, 1.3], 34],
    ],
  },
};
