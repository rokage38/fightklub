/* Wishah. Drawn, see art/wishah.json. An architect, and made of rubber: his hands and feet go out to wherever you are and come back like a tape measure. Nobody is out of reach, but what has gone out has to come back in, and that is when to get him. Still locked: hidden here, a name on the special characters row in world.js */
export default {
  id: 'wishah', name: 'WISHAH', role: 'ON SITE', tall: 1.801, stats: [3, 3, 5], hidden: 1,
  good: 'Reaches you from right across the street, and grabs from there too.', bad: 'Miss, and it all has to come back in. Get close and stay there.',
  weight: 1, mass: .92, might: .52, bare: 1.7, stride: 1,
  /* both arms out as far as they go, humming like a ruler on the edge of a desk */
  power: { name: 'EXTENSION', secs: 7, speed: 1.2, dmg: 1.15, colour: '#7fd4ff', pose: 'roar' },
  special: { name: 'BUILT TO SCALE', by: [['jab', { dmg: 3 }], ['cross', { dmg: 4, rate: 1.2 }], ['hook', { dmg: 4, rate: 1.2 }], ['upper', { dmg: 5, rate: 1.2 }], ['lunge', { dmg: 9, end: 'floor' }]] },
  code: 'LHLGH',
  call: 'RRLUDR',
  grabs: { f: ['RIGHT OF WAY', 'lunge'], u: ['LIFT SHAFT', 'upper'], d: ['GROUND FLOOR', 'sweep'] },
  combos: {
    'L L L': ['hook'], 'L L L H': ['kick', { end: 'floor', name: 'CANTILEVER' }], 'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'EXTRA STOREY' }], 'L dL': ['low'], 'L dL H': ['upper', { end: 'launch', name: 'LOFT CONVERSION' }],
    'fL L': ['hook'], 'fL L H': ['kick', { end: 'push', name: 'PARTY WALL' }], 'L L fH': ['lunge', { end: 'push', name: 'KNOCK THROUGH' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'LOAD BEARING' }],
  },
  /* takes hold with one hand, pulls them in, winds both arms up right behind him and brings them over the top. Then he straightens his glasses and frames the shot */
  toss: {
    start: 14, end: 104, pace: [[14, .6], [17, 3.6], [38, .55], [43, .7], [47, .45], [51, .7], [54, .8], [72, 1.2], [96, 1.6]], ev: [[17, 'grab'], [44, 'swing'], [51, 'swing'], [54, 'slam']], free: [54, 104], behind: [[45, 51]],
    keys: [[17, 1.02, 1.42, 'reel', 'collar', 0], [38, .6, 1.42, 'reel', 'collar', 0], [42, .58, 1.42, 'reel', 'collar', -4], [43, .6, 1.62, 'reel', 'collar', -8], [44, .3, 2.2, 'curl', 'waist', 20], [45, 0, 2.3, 'curl', 'waist', 50], [46, -.7, 2.1, 'curl', 'waist', 95], [47, -.95, 1.6, 'curl', 'waist', 120], [48, -.95, 1.45, 'curl', 'waist', 125], [50, -.85, 1.65, 'curl', 'waist', 115], [51, -.8, 1.85, 'curl', 'waist', 105], [52, .1, 2.3, 'curl', 'waist', 40], [53, 1.1, 1.8, 'curl', 'waist', -20], [54, 1.5, .256, 'flat', 'waist', 0], [118, 1.5, .256, 'flat', 'waist', 0]],
    pics: [14, 16, 17, 38, 40, 42, 43, 44, 45, 46, 47, 48, 50, 51, 52, 53, 54, 56, 58, 60, 62, 64, 66, 68, 70, 72, 75, 78, 81, 84, 87, 90, 93, 96, 105, 111, 114, 117],
  },
  kneel: 22,
  /* only a stand-in: his own finisher is still to be chosen */
  ending: {
    name: 'SIGNED OFF', len: 320, calm: 1, pivot: .85,
    a: [[0, 'idle', 0, 1], [40, 'roar', 0, .7], [130, 'hook', 0, .4], [150, 'lunge', 0, .4], [172, 'lunge', 6, .2], [220, 'toss', 25, .3]],
    v: [[0, 'daze', 0, 1], [160, 'hit', 1, .3], [166, 'down', 1, .4], [200, 'down', 'land', .8]],
    ax: [[0, 0, 0], [320, 0, 0]], vx: [[0, 1.7, 0], [160, 1.7, 0], [200, 3, 0], [320, 3, 0]],
    ev: [[50, 'breath'], [138, 'whip', .4], [162, 'blast', 1.2, 1.3], [196, 'crash', 3, 0], [230, 'cheer', 0]],
    shots: [[0, .9, [.7, 1.1, 3.7, 0], [.55, 1.2, 3.2, .01], [.6, 1.08], [.4, 1.2], 36], [128, .8, [.6, .8, 3.8, -.04], [1.4, .7, 4.4, 0], [.7, 1.1], [1.6, .8], 38]],
  },
};
