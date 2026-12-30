/* Wishah. Drawn, see art/wishah.json. An architect, and made of rubber: his hands and feet go out to wherever you are and come back like a tape measure. Nobody is out of reach, but what has gone out has to come back in, and that is when to get him. */
export default {
  id: 'wishah', name: 'WISHAH', role: 'ON SITE', tall: 1.801, stats: [3, 3, 5],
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
  /* he draws a line in the air, and the whole street is a drawing of his. His punch goes straight past them. It goes round London, up through the clouds and over the moon, and while he straightens his glasses it comes back up the street behind them.
     What is here first is how it goes without the drawings, or against somebody who hasn't got his own yet */
  ending: {
    name: 'THE LONG WAY ROUND', len: 320, calm: 1, pivot: .85,
    a: [[0, 'idle', 0, 1], [40, 'roar', 0, .7], [130, 'hook', 0, .4], [150, 'lunge', 0, .4], [172, 'lunge', 6, .2], [220, 'toss', 25, .3]],
    v: [[0, 'daze', 0, 1], [160, 'hit', 1, .3], [166, 'down', 1, .4], [200, 'down', 'land', .8]],
    ax: [[0, 0, 0], [320, 0, 0]], vx: [[0, 1.7, 0], [160, 1.7, 0], [200, 3, 0], [320, 3, 0]],
    ev: [[50, 'breath'], [138, 'whip', .4], [162, 'blast', 1.2, 1.3], [196, 'crash', 3, 0], [230, 'cheer', 0]],
    shots: [[0, .9, [.7, 1.1, 3.7, 0], [.55, 1.2, 3.2, .01], [.6, 1.08], [.4, 1.2], 36], [128, .8, [.6, .8, 3.8, -.04], [1.4, .7, 4.4, 0], [.7, 1.1], [1.6, .8], 38]],
    drawn: {
      /* Around the World, every cut on a beat: the singing comes in as his arm leaves (3.35), nothing while he sees to his glasses (8.04), and a new line of the song on the blow (12) */
      song: { beats: [[0, 0], [170, 2.603], [286, 4.582], [326, 5.077], [410, 6.561], [494, 8.045], [664, 11.013], [720, 12.002], [762, 12.992], [846, 14.476], [902, 15.465], [1000, 16.949], [1040, 17.939], [1180, 19.917]] },
      len: 1180, mid: .5, calm: 0, vr: null,
      part: 'g', holes: {}, stand: { come: { pose: 'idle', from: 't', size: 700, y: .13, wash: 'rgba(20,24,50,.12)' }, blow: { pose: 'hit', size: 780, y: .3, pick: [0, .7], turn: [.05, -.2], wash: 'rgba(20,24,50,.12)' } },
      reel: { to: 1000, cuts: [
        ['draw', 170, { time: [[0, 0], [1, 1]], bars: [[0, 0], [1, .05]] }],
        ['miss', 116, { time: [[0, 0], [.3, .34], [1, .8]], look: [[0, 1.56, .37, .45], [.3, 1.56, .37, .45], [1, 1.7, .39, .43]], quake: [[0, .004], [.28, .03], [.6, .006], [1, .004]], lines: [[0, 0], [.25, .5], [.6, .1], [1, 0]], bars: [[0, .05]] }],
        ['nose', 40, { v: 'n', flip: 1, time: [[0, 0], [1, .9]], look: [[0, 1.3, .6, .42], [1, 1.5, .6, .4]], bars: [[0, .05]] }],
        ['city', 84, { time: [[0, 0], [1, 1]], quake: [[0, .006], [1, .012]], bars: [[0, .05]] }],
        ['moon', 84, { time: [[0, 0], [1, 1]], quake: [[0, .016], [.35, .02], [.45, 0]], bars: [[0, .05]] }],
        /* nothing at all, but for his glasses, and what is in them */
        ['lens', 170, { time: [[0, 0], [1, 1]], look: [[0, 1, .5, .5], [.6, 1.06, .5, .45], [1, 1.3, .5, .42]], bars: [[0, .05], [1, .12]], drain: [[0, 0], [.6, .25], [1, .6]] }],
        ['come', 56, { time: [[0, 0], [1, .9]], look: [[0, 1.05, .5, .55], [1, 1.45, .5, .6]], drain: [[0, .6], [1, .85]], dark: [[0, .15], [1, .6]], bars: [[0, .12], [1, .2]], quake: [[0, .002], [1, .014]], black: 46 }],
        ['blow', 42, { struck: 1, time: [[0, 0], [.35, .3], [1, 1]], look: [[0, 1.05, .5, .55], [.3, 1.08, .5, .5], [1, 1.5, .5, .42]], quake: [[0, .12], [.4, .04], [1, .06]], blur: [[0, .08], [.25, .006], [1, .012]], lines: [[0, 1], [1, .6]], cracks: [26, 41, .5, .42], smash: 1 }],
        ['street', 84, { time: [[0, 0], [1, 1]], look: [[0, 1.3, .5, .6], [.2, 1, .5, .5], [1, 1.08, .5, .55]], quake: [[0, .07], [.4, .03], [1, .004]] }],
        ['sky', 56, { v: 'v', time: [[0, .1], [1, 1]], look: [[0, 1.5, .5, .45], [1, 1.05, .5, .5]], lines: [[0, .8], [1, 1]], quake: [[0, .012], [1, .035]], blur: [[0, .02], [1, .035]] }],
        ['crater', 98, { v: 'v', time: [[0, .02], [.12, .4], [1, 1]], look: [[0, 1.9, .5, .5], [.14, 1.05, .5, .5], [1, 1.16, .5, .5]], quake: [[0, .12], [.35, .025], [1, 0]], blur: [[0, .09], [.2, 0]], spin: .1 }],
      ].map(([shot, ticks, { v, ...o }]) => ({ part: v || 'g', by: v ? 'v' : 0, shot, for: ticks, push: .02, ...o })) },
      a: [[0, 'idle', 0, .8], [1040, 'roar', 0, .7]], v: [[0, 'down', 'lie', 0]],
      ax: [[0, -.1, 0], [1180, -.1, 0]], vx: [[0, 1.6, 0], [1180, 1.6, 0]],
      ev: [[6, 'breath'], [60, 'draw'], [104, 'deep', 'ring', .8], [150, 'whip', 0], [196, 'swoosh', 0], [204, 'whip', 1], [208, 'gust', 0, 1], [288, 'touch', 1], [326, 'swoosh', 0], [366, 'whip', 0], [412, 'swoosh', 0], [440, 'deep', 'ring', 1], [474, 'whip', 0],
        [496, 'quiet'], [496, 'hush', .1], [560, 'touch', 0], [604, 'beat'], [634, 'beat'], [652, 'beat'], [664, 'deep', 'suck', 1.1], [676, 'beat'],
        [720, 'hush', 1], [720, 'doom', 1, 1.3], [722, 'crash', 1, 1], [762, 'through', 1], [776, 'coins', 0], [796, 'coins', 1], [812, 'coins', 2], [846, 'swoosh', 1], [902, 'slam', 1.6], [904, 'crash', 1.6, 1], [1004, 'whip', 0], [1012, 'touch', 0], [1040, 'roar'], [1060, 'cheer', 0]],
      shots: [[0, 1, [.7, 1.1, 3.7, 0], [.6, 1.12, 3.3, .01], [.52, 1.08], [.5, 1.1], 36], [1000, .9, [.8, .6, 4.3, .02], [.4, .9, 3.6, 0], [.7, .8], [.3, 1.0], 38]],
    },
  },
};
