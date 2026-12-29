/* Security. Drawn, see art/guard.json. Not somebody you can pick (hidden: 1): only there when a fight asks for him by name. A torch, a boot, and all night. */
export default {
  id: 'guard', name: 'SECURITY', role: 'ON SHIFT', tall: 1.91, stats: [1, 5, 4], hidden: 1,
  good: 'Hits hard and reaches a long way with that torch.', bad: 'Slow to turn, slow to get going.',
  weight: 1.12, mass: 1.25, might: .8, stride: 1.2,
  power: { name: 'CODE RED', secs: 6, dmg: 1.12, colour: '#ffe9a8', pose: 'roar' },
  special: { name: 'EVERYBODY OUT', by: [['jab', { dmg: 4 }], ['hook', { dmg: 5 }], ['cross', { dmg: 5 }], ['kick', { dmg: 9, end: 'floor' }]] },
  code: 'LHGLH',
  call: 'LRUDLR',
  grabs: { f: ['MOVE ALONG', 'lunge'], u: ['HANDS OFF', 'upper'], d: ['WET FLOOR', 'sweep'] },
  combos: {
    'L L L': ['cross'], 'L L L H': ['kick', { end: 'floor', name: 'WE ARE CLOSED' }], 'L H': ['cross'], 'L H L': ['hook'], 'L H L H': ['kick', { end: 'floor', name: 'MIND THE STEP' }], 'L dL': ['low'], 'L dL H': ['upper', { end: 'launch', name: 'LIGHTS ON' }],
    'fL L': ['hook'], 'fL L H': ['kick', { end: 'push', name: 'USE THE OTHER DOOR' }], 'L L fH': ['lunge', { end: 'push', name: 'COMING THROUGH' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'BARRED' }],
  },
  /* a fist full of collar, winds up, and slings them down at his feet */
  toss: {
    start: 74, end: 116, pace: [[74, 1], [86, .8], [94, .9], [100, 1.1]], ev: [[78, 'grab'], [95, 'swing'], [99, 'slam']], free: [99, 118],
    keys: [[77, .9, 1.46, 'reel', 'collar', 0], [84, .9, 1.46, 'reel', 'collar', 0], [88, .5, 1.42, 'reel', 'collar', -5], [93, .42, 1.44, 'reel', 'collar', -9], [96, .62, 1.6, 'curl', 'waist', -30], [98, 1.05, .85, 'curl', 'waist', -40], [99, 1.3, .256, 'flat', 'waist', 0], [118, 1.3, .256, 'flat', 'waist', 0]],
    pics: Array.from({ length: 24 }, (_, i) => 72 + i * 2),
  },
  kneel: 24,
  ending: {
    name: 'CLOSING TIME', len: 300, calm: 1, pivot: .85,
    a: [[0, 'idle', 0, 1], [40, 'roar', 0, .7], [130, 'upper', 0, .5], [160, 'upper', 4, .4], [220, 'idle', 0, 1]],
    v: [[0, 'daze', 0, 1], [150, 'hit', 1, .3], [156, 'down', 1, .4], [190, 'down', 'land', .8]],
    ax: [[0, 0, 0], [300, 0, 0]], vx: [[0, 1.2, 0], [150, 1.2, 0], [190, 2, 0], [300, 2, 0]],
    ev: [[50, 'breath'], [130, 'whip', .4], [152, 'blast', 1.2, 1.3], [186, 'crash', 2, 0], [220, 'cheer', 0]],
    shots: [[0, .9, [.7, 1.1, 3.7, 0], [.55, 1.2, 3.2, .01], [.6, 1.08], [.4, 1.2], 36], [128, .8, [.6, .8, 3.8, -.04], [1.2, .7, 4.2, 0], [.7, 1.1], [1.4, .8], 38]],
  },
};
