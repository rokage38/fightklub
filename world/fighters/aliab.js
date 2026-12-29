/* Ali AB. Not the other Ali. Drawn, see art/aliab.json. Black tuxedo, two fingers on the temple, and has worked out what you are about to do before you have. Every blow is straight, exact and only as hard as it needs to be */
export default {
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
  /* breaks into the game and deletes whoever is in it. Ro's idea. For a moment it should look as if the game itself has crashed: see engine/hack.js */
  ending: {
    name: 'DELETED', len: 1010, calm: 1,
    a: [[0, 'idle', 0, 1], [14, 'roar', 0, 1.1], [80, 'jab', 0, 1], [98, 'idle', 0, .5], [800, 'toss', 21, .5], [866, 'toss', 24, .2], [950, 'toss', 27, .7], [990, 'idle', 0, 1]],
    v: [[0, 'daze', 0, 1]],
    ax: [[0, 0, 0], [1010, 0, 0]], vx: [[0, 1.45, 0], [1010, 1.45, 0]],
    hack: { name: [92, 236], gone: [118, 240], fall: 300, stick: 410, tear: 446, dark: 486, type: 590, back: 800, say: 'TANGENTS MALWARE ACTIVATED', lines: [['FIGHTER *', 'DELETED'], ['HEALTH BARS', 'DELETED'], ['CLOCK', 'DELETED'], ['WINNER', '*']] },
    ev: [[16, 'snd', 'draw', .5], [60, 'beat'], [85, 'snd', 'tick', 2.4], [92, 'snd', 'scratch', .7], [118, 'snd', 'buzz', .8], [136, 'snd', 'scratch', .5], [150, 'snd', 'tick', 2], [160, 'snd', 'tick', 2], [170, 'snd', 'tick', 2], [178, 'snd', 'scratch', .8], [186, 'snd', 'tick', 2], [194, 'snd', 'tick', 2], [202, 'snd', 'tick', 2], [210, 'snd', 'tick', 2], [218, 'snd', 'tick', 2], [226, 'snd', 'tick', 2], [240, 'snd', 'lamp', 1.2], [262, 'snd', 'ooh', .8], [300, 'snd', 'iron', .7], [316, 'snd', 'chain', .7], [334, 'snd', 'plate', .8], [372, 'snd', 'clatter', 1], [386, 'snd', 'crunch', .7], [410, 'stuck', .6], [446, 'off'],
      [588, 'on'], [589, 'stuck', .01], [590, 'snd', 'tick', 2], [600, 'snd', 'tick', 2], [610, 'snd', 'tick', 2], [620, 'snd', 'tick', 2], [630, 'snd', 'tick', 2], [640, 'snd', 'boom', .8], [656, 'snd', 'ui', 1.4], [671, 'snd', 'ui', 1.4], [686, 'snd', 'ui', 1.4], [701, 'snd', 'right', 1], [800, 'on'], [801, 'snd', 'lamp', 1.2], [860, 'tap', .2], [890, 'tap', .2], [940, 'roar']],
    shots: [
      [0, 1, [.75, 1.3, 5.2, 0], [.75, 1.28, 5.0, 0], [.75, 1.02], [.75, 1.02], 32],
      [26, 1, [.35, 1.5, 2.2, .02], [.22, 1.54, 1.6, .03], [.06, 1.5], [.04, 1.55], 32],
      [78, 1, [.75, 1.28, 5.0, 0], [.75, 1.22, 4.4, 0], [.75, 1.02], [.78, 1.0], 32],
      [410, 1, [.75, 1.22, 4.4, 0], [.75, 1.22, 4.4, 0], [.78, 1.0], [.78, 1.0], 32],
      [800, .85, [1.0, 1.3, 3.2, .02], [.7, 1.4, 2.2, 0], [.5, 1.2], [.3, 1.32], 34],
    ],
  },
};
