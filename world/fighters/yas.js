/* Yas, the maniac. Drawn, see art/yas.json. The smallest of them and the last one you want to be locked in with: headbutts, flying knees, and he laughs while he does it. */
export default {
  id: 'yas', name: 'YAS', role: 'THE MANIAC', tall: 1.632, stats: [5, 4, 2],
  /* what to know about them, in the moves list */
  good: 'The fastest hands here, and hot coals from across the street.', bad: 'The lightest here, so the first over the rails.',
  weight: .9, mass: .82, might: .855, stride: 1.15,
  /* light blows don't stop him any more, but every one of them hurts him more */
  power: { name: 'UNHINGED', secs: 7, armour: 1, soft: 1.1, speed: 1.28, dmg: 1.5, colour: '#a97dff', pose: 'roar' },
  special: { name: 'NO OFF SWITCH', by: [['jab', { dmg: 2, rate: 1.3 }], ['hook', { dmg: 2, rate: 1.4 }], ['low', { dmg: 2, rate: 1.4 }], ['knee', { dmg: 2, rate: 1.4 }], ['cross', { dmg: 2, rate: 1.5 }], ['hook', { dmg: 2, rate: 1.5 }], ['upper', { dmg: 4, end: 'launch' }], ['kick', { dmg: 8, end: 'floor' }]] },
  code: 'HLLHL',
  call: 'LRLRUD',
  grabs: { f: ['GET OUT', 'cross'], u: ['CEILING', 'knee'], d: ['STAY THERE', 'low'] },
  combos: {
    'L L L': ['hook'], 'L L L H': ['kick', { end: 'floor', name: 'SCREW LOOSE' }], 'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'LOST THE PLOT' }], 'L dL': ['low'], 'L dL H': ['knee', { end: 'launch', name: 'OFF HIS HEAD' }],
    'fL L': ['hook'], 'fL L H': ['upper', { end: 'launch', name: 'NO CHILL' }], 'L L fH': ['lunge', { end: 'push', name: 'HEAD FIRST' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'PERSONAL SPACE' }],
  },
  /* jumps on them, rides them down, and three to the face before he hops off */
  toss: {
    start: 10, end: 84, pace: [[10, 1], [18, .8], [30, 1], [60, 1.4]], ev: [[20, 'grab'], [28, 'thud'], [40, 'kick'], [48, 'kick'], [57, 'slam']], free: [66, 99], behind: [[17, 99]],
    keys: [[14, .86, 1.36, 'hang', 'collar', 0], [18, 1.05, 1.34, 'hang', 'collar', 0], [20, 1.2, 1.24, 'hang', 'collar', -8], [22, 1.32, .85, 'curl', 'waist', -10], [25, 1.4, .42, 'curl', 'waist', -25], [27, 2.0, .36, 'flat', 'collar', -8], [28, 2.08, .256, 'flat', 'collar', 0], [90, 2.08, .256, 'flat', 'collar', 0]],
    pics: Array.from({ length: 38 }, (_, i) => 10 + i * 2)
  },
  /* he used to do the coals in a shisha place. Back and punch: one off the tongs, into your shirt */
  made: { coal: { pics: [['cross', 0], ['cross', 1], ['cross', 1], ['cross', 2], ['cross', 2], ['cross', 3], ['cross', 4], ['cross', 5], ['cross', 6], ['cross', 7], ['cross', 8], ['cross', 9]], move: { fps: 26, y: 1.35, dmg: 5, step: 0, far: 1.95, throws: 1, burn: 170, at: 'hi', tip: .9, hit: [8, 9], chain: 9, out: 5 } } },
  throws: { things: ['coal'], tool: 'tongs', hand: [[-.25, 1.09], [-.36, 1.09], [-.36, 1.12], [-.31, 1.28], [-.28, 1.32], [.91, 1.25], [.6, 1.05]] },
  bent: ['down', 0],
  kneel: 19,
  /* he laughs, the lights go, and they come back on in a padded cell: Yas in a straitjacket, and the other one locked in there with him. A headbutt, then he bursts out of it and does the rest with the sleeves. art/yas-fin: jacket. The cell is engine/cell.js, 40 up */
  ending: {
    name: 'SECTIONED', len: 620, art: 'yas-fin', pivot: .85,
    cell: { from: 78, to: 474, lamp: [[78, 0], [100, 0], [101, .8], [104, .1], [108, .1], [109, 1], [206, 1], [207, .15], [210, 1], [262, 1], [264, .3], [268, .9], [300, .9], [302, .25], [306, .85], [330, .5], [332, 1.7], [346, 1.1], [458, 1.1], [460, .2], [463, .8], [465, 0], [474, 0]], sway: [[78, .1], [212, .12], [240, .22], [330, .12], [334, .5], [474, .4]] },
    a: [[0, 'idle', 0, 1], [8, 'roar', 0, 1], [78, 'jacket', 0, .45], [134, 'jacket', 2, .5], [150, 'jacket', 12, .5], [206, 'jacket', 23, .62], [218, 'jacket', 26, 0], [240, 'jacket', 28, .28], [332, 'jacket', 39, .3], [366, 'jacket', 43, .55], [416, 'jacket', 54, .1], [440, 'jacket', 56, .5], [474, 'jacket', 62, .3], [540, 'jacket', 70, 0]],
    v: [[0, 'daze', 0, 1], [218, 'hit', 1, .2], [250, 'daze', 0, .7], [371, 'hit', 1, .3], [389, 'hit', 1, .3], [398, 'hit', 1, .3], [416, 'down', 1, .55], [434, 'down', 5, .42], [446, 'down', 'land', .8], [474, 'down', 'lie', 0]],
    ax: [[0, 0, 0], [77, 0, 0], [78, 0, 40], [473.9, 0, 40], [474, 0, 0], [620, 0, 0]],
    vx: [[0, 1.2, 0], [77, 1.2, 0], [78, 2.3, 40], [205, 2.3, 40], [206, .98, 40], [218, .98, 40], [232, 1.3, 40], [330, 1.35, 40], [346, 1.5, 40], [371, 1.5, 40], [416, 1.6, 40], [424, 2.0, 40.45], [434, 2.6, 40.5], [446, 2.75, 40], [473.9, 2.75, 40], [474, 1.35, 0], [620, 1.35, 0]],
    ev: [[14, 'hey', 0], [40, 'cheer', 0], [72, 'lamp', 0], [77, 'out', 0], [92, 'iron', 1], [101, 'lamp', 1], [109, 'lamp', 1], [112, 'chain', 0], [118, 'say', "YOU'RE LOCKED IN WITH HIM"], [150, 'hey', 0], [207, 'lamp', 1], [212, 'swoosh', 0], [218, 'kick', .8, 41.45], [250, 'beat'], [264, 'chain', 0], [280, 'beat'], [302, 'chain', 0], [308, 'beat'], [322, 'chain', 0], [332, 'blast', .1, 41.2], [336, 'crack', 1.2], [350, 'hey', 0], [370, 'hard', 1.4, 41.4], [389, 'hard', 1.4, 41.4], [398, 'hard', 1.4, 41.4], [408, 'breath'], [416, 'kick', 1.45, 41.4], [443, 'back', 3], [460, 'lamp', 1], [465, 'lamp', 1], [474, 'cheer', 0], [500, 'hey', 0], [540, 'roar']],
    shots: [
      [0, .9, [.7, 1.05, 3.7, 0], [.55, 1.15, 3.1, .02], [.55, 1.05], [.4, 1.15], 36],
      [40, .9, [.5, 1.35, 1.9, .05], [.4, 1.38, 1.5, .08], [.12, 1.35], [.1, 1.38], 36],
      [78, .9, [1.15, 41.5, 4.7, 0], [1.15, 41.4, 4.1, 0], [1.15, 41.2], [1.15, 41.15], 42],
      [150, .85, [.75, 41.15, 2.0, .06], [.55, 41.2, 1.45, .1], [.1, 41.35], [.12, 41.42], 36],
      [206, .6, [.9, 41.0, 3.0, -.04], [.95, 41.05, 2.7, -.06], [.65, 41.2], [.75, 41.2], 40],
      [244, .8, [.3, 40.7, 3.2, .03], [.2, 40.85, 2.1, .07], [.3, 41.0], [.12, 41.05], 38],
      [330, .6, [.5, 40.6, 3.3, -.06], [.5, 40.7, 3.9, -.03], [.25, 41.25], [.45, 41.2], 44],
      [366, .75, [1.0, 41.1, 3.4, .05], [1.15, 41.15, 3.1, .02], [.85, 41.15], [.95, 41.15], 40],
      [412, .5, [1.3, 40.7, 3.9, -.05], [1.6, 40.8, 4.2, -.03], [1.2, 41.1], [1.7, 40.95], 42],
      [474, .8, [.9, .55, 3.9, .04], [.5, .75, 3.2, .02], [.55, .85], [.25, .95], 38],
      [544, .8, [.5, 1.15, 2.4, -.05], [.35, 1.25, 1.9, -.02], [.12, 1.2], [.08, 1.25], 38],
    ],
    /* cut to his track (ANTHEMS in world/world.js): the lights come on with the beat, he butts them on the first word, bursts out of the jacket on the second, and the rest lands with the line after. beats: which moment of this comes at which second of the file */
    song: { beats: [[0, 0.151], [78, 1.469], [109, 2.127], [150, 3.444], [206, 4.762], [218, 5.42], [228, 5.75], [332, 6.737], [371, 8.055], [389, 8.384], [398, 8.713], [416, 9.372], [474, 10.689], [540, 12.006], [620, 13.323]],
      ev: [[14, 'hey', 0], [40, 'cheer', 0], [72, 'lamp', 0], [77, 'out', 0], [92, 'iron', 1], [101, 'lamp', 1], [109, 'lamp', 1], [112, 'chain', 0], [118, 'say', "YOU'RE LOCKED IN WITH HIM"], [150, 'hey', 0], [207, 'lamp', 1], [212, 'swoosh', 0], [218, 'kick', .8, 41.45], [219, 'say', 'STOP'], [250, 'beat'], [264, 'chain', 0], [280, 'beat'], [302, 'chain', 0], [308, 'beat'], [322, 'chain', 0], [332, 'blast', .1, 41.2], [333, 'say', 'DROP'], [336, 'crack', 1.2], [350, 'hey', 0], [370, 'hard', 1.4, 41.4], [389, 'hard', 1.4, 41.4], [398, 'hard', 1.4, 41.4], [408, 'breath'], [416, 'kick', 1.45, 41.4], [443, 'back', 3], [460, 'lamp', 1], [465, 'lamp', 1], [474, 'cheer', 0], [500, 'hey', 0], [540, 'roar']] },
    /* the way it is played when the drawings are here (img/reels/yas-f.reel): out of the jacket as the beat drops, a head on STOP, on their back on DROP, the door on SHUT 'EM DOWN. They are still in there when the street comes back, so he stands in it alone */
    drawn: {
      len: 851, place: 'yas', mid: 0, locked: 1, cell: null, vr: null, part: 'fk', holes: { butt: '', straps: 'wrap' },
      stand: { butt: { pose: 'idle', from: 't', feet: 1, size: 1, wash: 'rgba(12,6,14,.35)' }, straps: { pose: 'head', from: 't', size: 430, lean: 1, mono: 1 } },
      /* his head lands on STOP, they land on DROP, and the door on SHUT 'EM DOWN. In black, white and red all the way through, theirs too */
      reel: { to: 681, cuts: [
        ['cell', 49, 'g', { rate: .95 }],
        ['face', 59, 'g', { rate: .65, look: [[0, 1, .5, .45], [1, 1.9, .5, .42]], bars: [[0, 0], [1, .08]], quake: [[0, 0], [1, .006]] }],
        ['rip', 99, 'g', { rate: .95, look: [[0, 1, .5, .5], [.36, 1.35, .5, .42], [.42, 1, .5, .5], [1, 1.3, .5, .42]], quake: [[0, 0], [.3, .02], [.42, .09], [.6, .01], [1, .02]], blur: [[0, 0], [.4, 0], [.42, .07], [.55, 0]], lines: [[0, 0], [.4, 0], [.42, .9], [.7, .2], [1, .3]] }],
        ['run', 20, 'g', { to: .46, time: [[0, 0], [1, 1]], quake: [[0, .02], [.4, .06], [1, .01]] }],
        ['nose', 12, 'vn', { flip: 1, look: [[0, 1.4, .6, .4], [1, 1.7, .6, .4]], quake: [[0, .02]], drain: [[0, 1]] }],
        ['run', 14, 'g', { from: .6, look: [[0, 1.2, .5, .45], [1, 1.5, .5, .42]], lines: [[0, .5]], quake: [[0, .02]] }],
        ['nose', 10, 'vn', { flip: 1, from: .4, look: [[0, 1.9, .62, .4], [1, 2.3, .62, .4]], quake: [[0, .03]], drain: [[0, 1]] }],
        ['butt', 62, 'g', { to: .56, time: [[0, .1], [1, 1]], look: [[0, 1, .5, .5], [1, 1.5, .5, .55]], quake: [[0, .01], [1, .035]], lines: [[0, 0], [1, .5]], bars: [[0, 0], [1, .1]], black: 59 }],
        ['hit', 24, 'v', { struck: 1, time: [[0, .1], [.12, .8], [1, 1]], look: [[0, 1.9, .36, .45], [.15, 1.25, .38, .45], [1, 1.45, .37, .45]], quake: [[0, .11], [.4, .03], [1, .05]], blur: [[0, .12], [.3, .01]], lines: [[0, 1], [1, .7]], cracks: [3, 18, .6, .45], drain: [[0, 1]] }],
        ['dive', 18, 'a', { time: [[0, 0], [1, 1]], look: [[0, 1, .5, .4], [1, 1.4, .5, .4]], quake: [[0, .02]], lines: [[0, .5], [1, 1]] }],
        ['hit', 9, 'v', { flip: 1, from: .3, look: [[0, 1.6, .5, .45], [1, 1.4, .5, .45]], quake: [[0, .07]], lines: [[0, .8]], drain: [[0, 1]] }],
        ['fist', 8, 'a', { from: .3, time: [[0, 0], [1, .4]], quake: [[0, .05]], lines: [[0, .8]] }],
        ['hit', 7, 'v', { from: .4, look: [[0, 2, .5, .45], [1, 1.7, .5, .45]], quake: [[0, .08]], lines: [[0, 1]], drain: [[0, 1]] }],
        ['fist', 7, 'a', { from: .5, look: [[0, 1.4, .5, .5], [1, 1.7, .5, .5]], quake: [[0, .07]], lines: [[0, 1]] }],
        ['hit', 6, 'v', { flip: 1, from: .5, look: [[0, 2.4, .5, .45], [1, 2.1, .5, .45]], quake: [[0, .09]], lines: [[0, 1]], drain: [[0, 1]] }],
        ['crater', 30, 'v', { struck: 1, time: [[0, .02], [.2, .5], [1, 1]], look: [[0, 1.9, .5, .5], [.2, 1.1, .5, .5], [1, 1.2, .5, .5]], quake: [[0, .12], [.6, .02], [1, 0]], blur: [[0, .09], [.3, 0]], drain: [[0, 1]] }],
        ['straps', 35, 'g', { from: .3, rate: 2.2, look: [[0, 1.5, .7, .5], [1, 1.05, .5, .5]], quake: [[0, .03], [1, .01]] }],
        ['nose', 14, 'vn', { flip: 1, from: .2, look: [[0, 1.5, .6, .4], [1, 1.9, .6, .4]], dark: [[0, .3], [1, .7]], bars: [[0, .1], [1, .2]], drain: [[0, 1]] }],
        ['door', 79, 'g', { from: .2, rate: 1.4, look: [[0, 2, .78, .45], [.32, 1.85, .77, .43], [.34, 1.72, .76, .42], [1, 1.75, .76, .42]], quake: [[0, 0], [.32, .01], [.34, .12], [.6, .015], [1, 0]] }],
        ['out', 119, 'g', { rate: .9 }],
      ].map(([shot, ticks, who, o]) => ({ part: { g: 'f', a: 'a', v: 'v', va: 'a', vn: 'n' }[who], by: who[0] === 'v' ? 'v' : 0, shot, for: ticks, push: .03, ...o })) },
      a: [[0, 'idle', 0, 1], [700, 'roar', 0, 1]], v: [[0, 'down', 'lie', 0]],
      ax: [[0, 0, 0], [851, 0, 0]], vx: [[0, 60, 0], [851, 60, 0]],
      ev: [[2, 'lamp', 0], [30, 'beat'], [49, 'lamp', 1], [70, 'hey', 0], [108, 'chain', 0], [126, 'blast', 0, 1.3], [130, 'chain', 0], [160, 'hey', 0], [212, 'crash', 0, 0], [240, 'swoosh', 0], [290, 'swoosh', 1], [312, 'deep', 'suck', 1], [325, 'doom', 1, .9], [326, 'say', 'STOP'], [364, 'hey', 0], [349, 'swoosh', 0], [367, 'hard', 1, 1.4], [376, 'swoosh', 0], [384, 'hard', 1, 1.4], [398, 'hard', 1, 1.4], [404, 'doom', 1, .9], [405, 'say', 'DROP'], [412, 'chain', 0], [422, 'chain', 0], [432, 'chain', 0], [444, 'pull', 0], [483, 'say', "SHUT 'EM DOWN"], [521, 'iron', 1], [523, 'doom', 1, .8], [562, 'say', 'OPEN UP SHOP'], [566, 'door', 0], [600, 'beat'], [640, 'beat'], [684, 'cheer', 0], [702, 'hey', 0], [742, 'roar']],
      shots: [
        [0, 1, [.7, 1.05, 3.7, 0], [.55, 1.15, 3.1, .02], [.55, 1.05], [.4, 1.15], 36],
        [681, .9, [.3, 1.0, 4.6, .03], [.15, 1.1, 4.3, 0], [.05, 1.42], [0, 1.45], 42],
        [748, .9, [.4, 1.2, 4.0, -.03], [.25, 1.3, 3.2, -.01], [.1, 1.45], [.05, 1.6], 40],
      ],
      song: { beats: [[0, 0], [851, 14.183]] },
    },
  },
};
