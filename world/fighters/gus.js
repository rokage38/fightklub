/* Gus, the banker. Drawn, see art/gus.json. He should have gone pro: volleys, headers, a slide tackle, and a shot from anywhere. */
export default {
  id: 'gus', name: 'GUS', role: 'THE BANKER', tall: 1.81, stats: [4, 4, 5],
  weight: 1, mass: 1, might: .62,
  /* every light one pays out twice */
  power: { name: 'COMPOUND INTEREST', secs: 7, twice: 1, kick: 1.25, colour: '#45d69a', pose: 'roar' },
  /* takes the ball off them, a header, up with the punt, and the volley before they come down */
  special: { name: 'TOP BINS', by: [['lunge', { dmg: 4, hold: 5 }], ['sweep', { dmg: 3, end: 'hit' }], ['hook', { dmg: 3 }], ['upper', { dmg: 4, end: 'launch' }], ['kick', { dmg: 12, end: 'floor' }]] },
  code: 'LHLLH',
  combos: {
    'L L L': ['hook'], 'L L L H': ['kick', { end: 'floor', name: 'FRONT POST' }], 'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'ROW Z' }], 'L dL': ['low'], 'L dL H': ['kick', { end: 'floor', name: 'SECOND BALL' }],
    'fL L': ['hook'], 'fL L H': ['upper', { end: 'launch', name: 'GOAL KICK' }], 'L L fH': ['teep', { end: 'push', name: 'STUDS UP' }], 'dL H': ['knee', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'FROM DISTANCE' }],
  },
  /* forward and kick: a ball on the floor, and he shoots. hand: where the ball is in each picture until his foot meets it. See engine/thrown.js */
  throws: { things: ['ball'], hand: [[.62, .02], [.62, .02], [.62, .02], [.62, .02], [.62, .02], [.66, .06]] },
  /* held up by the shirt like a ball out of the keeper's hands, let go, and punted */
  toss: {
    start: 10, end: 62, pace: [[10, .8], [24, .6], [34, .8], [43, .8], [50, 1]], ev: [[14, 'grab'], [23, 'swing'], [44, 'kick'], [60, 'slam']], free: [44, 99], hoist: [25, 37],
    keys: [[14, .8, 1.32, 'hang', 'collar', 0], [22, .74, 1.34, 'hang', 'collar', 0], [25, .5, 1.72, 'hang', 'collar', -6], [32, .48, 1.74, 'hang', 'collar', 4], [35, .55, 1.68, 'hang', 'collar', 0], [40, .84, 1.42, 'hang', 'collar', 0], [44, 1.2, 1.3, 'curl', 'waist', 0], [49, 1.65, 1.5, 'curl', 'waist', -25], [55, 2.15, 1.1, 'curl', 'waist', -30], [59, 2.45, .5, 'flat', 'waist', -20], [60, 2.5, .256, 'flat', 'waist', 0], [70, 2.5, .256, 'flat', 'waist', 0]],
    over: [[14, 22, [[.5, 1.3, .74, 1.34, .1]]], [23, 34, [[.16, 1.6, .3, 1.8, .11]]]],
    pics: [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62]
  },
  kneel: 27,
  /* flicks them up like a loose ball, overhead kick, straight into the vault of his bank, and the door shuts. art/gus-fin: bike. The bank is engine/vault.js, 40 up */
  ending: {
    name: 'BANKED', len: 430, art: 'gus-fin', pivot: .85,
    vault: { from: 128, to: 246, shut: 184, open: [[0, 1], [158, 1], [176, .12], [182, 0], [430, 0]], spin: [[0, 0], [188, 0], [226, 1.7], [430, 1.7]], bolts: [[0, 0], [200, 0], [222, 1], [430, 1]] },
    vr: [[0, 0], [50, 0], [58, -.5], [103, -1.5], [105, -1.5], [128, -7], [129, -1.2], [158, -6.45], [430, -6.45]],
    a: [[0, 'idle', 0, 1], [30, 'bike', 0, .5], [76, 'bike', 9, .37], [103, 'bike', 13, .12], [112, 'bike', 14, .4], [246, 'bike', 20, .5], [284, 'bike', 28, .5], [300, 'roar', 0, .7]],
    v: [[0, 'daze', 0, 1], [50, 'down', 1, .2], [103, 'down', 3, .02]],
    ax: [[0, 0, 0], [430, 0, 0]], vx: [[0, 1.05, 0], [50, 1.02, 0], [66, .75, 1.75], [84, .3, 2.35], [103, -.5, 1.45], [106, -.7, 1.5], [128, -6.5, 2.7], [129, 3.4, 41.1], [152, -2.3, 40.65], [158, -2.5, 40.02], [430, -2.5, 40.02]],
    ev: [[24, 'breath'], [49, 'whip', .9], [50, 'hit', .95, .7], [51, 'gust', .9, .6], [76, 'swoosh', 0], [103, 'kick', -.5, 2.2], [104, 'gust', -.8, 2.2], [130, 'whip', 0], [153, 'coins', 0], [160, 'chain', 0], [181, 'iron', 0], [184, 'say', 'DEPOSITED'], [190, 'chain', 0], [212, 'chain', 0], [224, 'clap', 0], [262, 'clap', 0], [306, 'cheer', 0], [322, 'roar']],
    shots: [
      [0, .9, [.55, 1.2, 3.8, 0], [.55, 1.15, 3.4, 0], [.5, 1.1], [.5, 1.05], 36],
      [44, .7, [.9, .5, 4.3, -.05], [.4, .7, 4.7, -.03], [.4, 1.5], [.1, 1.8], 42],
      [96, .5, [-.3, 1.3, 3.3, .06], [-.7, 1.5, 4.2, .1], [-.2, 1.9], [-.7, 1.95], 42],
      [128, .7, [.7, 41.3, 5.4, 0], [.2, 41.35, 4.8, .03], [-.5, 41.4], [-.75, 41.4], 42],
      [184, .8, [.3, 41.3, 3.6, .03], [.05, 41.35, 3.0, 0], [-1.1, 41.42], [-1.2, 41.42], 40],
      [246, .8, [.5, .8, 4.2, -.04], [.4, .9, 3.9, 0], [.1, .9], [.1, 1.05], 38],
      [300, .8, [.6, .75, 3.5, -.05], [.3, .95, 3.0, 0], [.3, 1.05], [.12, 1.2], 36],
    ],
  },
};
