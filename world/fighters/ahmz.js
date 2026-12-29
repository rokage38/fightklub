/* Ahmz, the nak muay. Drawn, see art/ahmz.json. Elbows, knees and shins, and if you are too far away for those he throws something at you. */
export default {
  id: 'ahmz', name: 'AHMZ', role: 'THE NAK MUAY', tall: 1.732, stats: [4, 4, 5],
  /* what to know about them, in the moves list */
  good: 'Kicks that run into more kicks, and things to throw.', bad: 'Punches fall short: step back, then go in.',
  weight: .95, mass: .98, might: .82, stride: 1.25,
  power: { name: 'EIGHT LIMBS', secs: 7, kick: 2, speed: 1.16, dmg: 1.35, colour: '#ff9a3c', pose: 'roar' },
  /* whatever is nearest first, then the leg, the elbow and the knee, and the shin to finish */
  special: { name: 'PHUKET RULES', by: [['lunge', { dmg: 4, hold: 5 }], ['low', { dmg: 3 }], ['hook', { dmg: 3, rate: 1.1 }], ['knee', { dmg: 5, end: 'launch' }], ['kick', { dmg: 11, end: 'floor' }]] },
  code: 'LHHLL',
  call: 'URDRUU',
  grabs: { f: ['TEEP OFF', 'teep'], u: ['KNEE HIGH', 'knee'], d: ['CHOPPED DOWN', 'sweep'] },
  combos: {
    'H H': ['kick', { rate: 1.12, x: .7 }], 'H H H': ['kick', { rate: 1.05, end: 'floor', name: 'THREE SHINS' }], 'H L': ['cross', { far: 1 }], 'H fH': ['teep', { end: 'push', name: 'GET BACK' }], 'H dH': ['low'], 'H dH H': ['kick', { end: 'floor', name: 'SWITCH KICK' }],
    'L L H': ['low'], 'L L H H': ['kick', { end: 'floor', name: 'LOW THEN HIGH' }], 'dL H H': ['kick', { end: 'floor', name: 'KNEE THEM DOWN' }],
    'L L L': ['hook'], 'L L L H': ['kick', { end: 'floor', name: 'HEAD KICK' }], 'L H': ['knee'], 'L H H': ['knee', { rate: 1.1 }], 'L H H H': ['kick', { end: 'floor', name: 'KNEE KNEE SHIN' }], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'EIGHT LIMBS' }], 'L dL': ['low'], 'L dL H': ['kick', { end: 'floor', name: 'CHOP THE TREE' }],
    'fL L': ['hook'], 'fL L H': ['upper', { end: 'launch', name: 'ELBOW ROOM' }], 'L L fH': ['teep', { end: 'push', name: 'MIND THE GAP' }], 'dL H': ['knee', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'CATCH THIS' }],
  },
  /* forward and kick: he throws the next of these. hand: where his hand is in each picture until he lets go. See engine/thrown.js */
  throws: { things: ['chair', 'shoe', 'cone', 'pad', 'bin'], hand: [[.42, 1.3], [.12, 1.64], [-.17, 1.74], [-.3, 1.62], [-.32, 1.58], [-.36, 1.5], [.82, 1.76]] },
  /* the clinch: both hands behind the head, a knee, another knee, and away */
  toss: {
    start: 6, end: 66, pace: [[6, 1], [14, .8], [42, 1], [52, 1]], ev: [[10, 'grab'], [20, 'kick'], [34, 'kick'], [50, 'swing'], [60, 'slam']], free: [52, 99],
    keys: [[6, .78, 1.42, 'hang', 'collar', 0], [10, .56, 1.5, 'drag', 'neck', 0], [14, .5, 1.52, 'drag', 'neck', 4], [16, .6, 1.48, 'drag', 'neck', 6], [18, .55, 1.4, 'drag', 'neck', 0], [20, .5, 1.36, 'drag', 'neck', -8], [24, .54, 1.42, 'drag', 'neck', 0], [28, .54, 1.5, 'drag', 'neck', 6], [32, .56, 1.42, 'drag', 'neck', 0], [34, .5, 1.35, 'drag', 'neck', -8], [38, .52, 1.42, 'drag', 'neck', 0], [42, .56, 1.44, 'drag', 'neck', 0], [46, .6, 1.42, 'drag', 'neck', 0], [50, .72, 1.42, 'drag', 'neck', 0], [52, 1.1, 1.15, 'curl', 'waist', 0], [56, 1.6, 1.05, 'curl', 'waist', -20], [59, 1.9, .5, 'flat', 'waist', -20], [60, 2, .256, 'flat', 'waist', 0], [73, 2, .256, 'flat', 'waist', 0]],
    over: [[10, 42, [[.22, 1.4, .55, 1.56, .1]]]],
    pics: [6, 8, 10, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 46, 50, 52, 54, 56, 58, 60, 62, 64, 66]
  },
  bent: ['down', 0],
  kneel: 24,
  /* his arms turn into weapons, he takes his time, and one punch sends them through the sky and seven days. They come down where they left, next week. art/ahmz-fin: arms */
  ending: {
    name: 'NEXT WEEK', len: 640, art: 'ahmz-fin', pivot: .85, week: { from: 244, to: 420, at: .5 }, glow: [92, 236, 1.32, '#ff7a1e', 1.7],
    vr: [[0, 0], [243, 0], [244, -1.2], [420, -14.4], [421, -2.2], [456, -.2], [462, 0], [640, 0]],
    a: [[0, 'idle', 0, 1], [26, 'arms', 0, .36], [130, 'arms', 15, 0], [156, 'arms', 16, .5], [176, 'arms', 20, .04], [210, 'arms', 21, 1], [215, 'arms', 23, 0], [421, 'arms', 27, .36], [492, 'arms', 36, 0], [512, 'roar', 11, .7]],
    v: [[0, 'daze', 0, 1], [215, 'down', 1, .25], [244, 'down', 3, .02], [421, 'down', 3, .1], [462, 'down', 'land', .8]],
    ax: [[0, 0, 0], [156, 0, 0], [210, 0, 0], [640, 0, 0]], vx: [[0, 1.62, 0], [219, 1.66, .02], [222, 2.3, .3], [234, 7, 1.6], [244, 0, 40], [420, 0, 40], [421, 1.75, 6], [462, 1.75, 0], [640, 1.85, 0]],
    ev: [[24, 'breath'], [30, 'plate'], [44, 'chain'], [56, 'plate'], [72, 'chain'], [86, 'plate'], [100, 'iron', 0], [134, 'hey', 0], [158, 'chain'], [178, 'beat', 0], [196, 'beat', 0], [209, 'swoosh', .8], [215, 'blast', 1.55, 1.42], [216, 'slam', 1.6], [222, 'gust', 1.8, 1.4],
      [246, 'day', 0], [270, 'day', 1], [295, 'day', 2], [320, 'day', 3], [345, 'day', 4], [370, 'day', 5], [395, 'day', 6], [421, 'day', 7], [462, 'crash', 1.75, 0], [463, 'slam', 1.75], [520, 'cheer', 0], [540, 'roar']],
    shots: [
      [0, .9, [.8, 1.2, 3.8, 0], [.8, 1.2, 3.5, 0], [.75, 1.1], [.75, 1.1], 36],
      [24, .8, [.55, 1.35, 2.3, .04], [.4, 1.38, 1.9, .07], [.12, 1.32], [.16, 1.34], 34],
      [96, .8, [1.7, .45, 2.9, -.08], [1.5, .5, 2.6, -.05], [.1, 1.2], [.12, 1.25], 40],
      [156, .75, [.9, 1.1, 4.2, 0], [.75, 1.15, 3.5, .03], [.7, 1.15], [.6, 1.2], 38],
      [209, .5, [1.0, 1.05, 3.2, -.06], [1.3, 1.1, 3.5, -.03], [.95, 1.22], [1.15, 1.25], 40],
      [244, .85, [.4, 41, 3.4, .1], [-.4, 41, 2.8, -.1], [0, 40.95], [0, 40.95], 44],
      [421, .8, [.95, 1.1, 4.6, 0], [.95, 1.0, 4.4, 0], [.85, 1.15], [.85, 1.0], 42],
      [508, .8, [.6, .75, 3.6, -.05], [.3, .95, 3.0, 0], [.35, 1.05], [.15, 1.2], 36],
    ],
    /* cut to his track (ANTHEMS in world/world.js): one punch, then they fly through the week on their own, a day on every beat it is sung on. beats: which moment of this comes at which second of the file */
    song: {
      week: { from: 235, to: 421, at: .5 }, beats: [[0, -0.8], [100, 0.915], [134, 1.824], [178, 2.505], [196, 2.732], [215, 3.187], [219, 3.387], [234, 3.642], [246, 4.096], [271, 4.551], [296, 5.005], [321, 5.46], [346, 5.914], [371, 6.369], [396, 6.823], [421, 7.277], [462, 7.732], [540, 9.55], [640, 11.368]],
      vr: [[0, 0], [234, 0], [235, -1.2], [420, -14.4], [421, -2.2], [456, -0.2], [462, 0], [640, 0]],
      a: [[0, 'idle', 0, 1], [26, 'arms', 0, .36], [130, 'arms', 15, 0], [156, 'arms', 16, .5], [176, 'arms', 20, .04], [210, 'arms', 21, 1], [215, 'arms', 23, 0], [421, 'arms', 27, .36], [492, 'arms', 36, 0], [512, 'roar', 11, .7]],
      ax: [[0, 0, 0], [640, 0, 0]], vx: [[0, 1.62, 0], [219, 1.66, .02], [222, 2.3, .3], [234, 7, 1.6], [235, 0, 40], [420, 0, 40], [421, 1.75, 6], [462, 1.75, 0], [640, 1.85, 0]],
      v: [[0, 'daze', 0, 1], [215, 'down', 1, .25], [235, 'down', 3, .02], [421, 'down', 3, .1], [462, 'down', 'land', .8]],
      ev: [[24, 'breath'], [30, 'plate'], [44, 'chain'], [56, 'plate'], [72, 'chain'], [86, 'plate'], [100, 'iron', 0], [134, 'hey', 0], [158, 'chain'], [178, 'beat', 0], [196, 'beat', 0], [209, 'swoosh', .8], [215, 'blast', 1.55, 1.42], [216, 'slam', 1.6], [222, 'gust', 1.8, 1.4], [246, 'sung', 0, 41.25], [271, 'sung', 1, 41.25], [296, 'sung', 2, 41.25], [321, 'sung', 3, 41.25], [346, 'sung', 4, 41.25], [371, 'sung', 5, 41.25], [396, 'sung', 6, 41.25], [421, 'next'], [462, 'crash', 1.75, 0], [463, 'slam', 1.75], [520, 'cheer', 0], [540, 'roar']],
      shots: [
        [0, .9, [.8, 1.2, 3.8, 0], [.8, 1.2, 3.5, 0], [.75, 1.1], [.75, 1.1], 36],
        [24, .8, [.55, 1.35, 2.3, .04], [.4, 1.38, 1.9, .07], [.12, 1.32], [.16, 1.34], 34],
        [96, .8, [1.7, .45, 2.9, -.08], [1.5, .5, 2.6, -.05], [.1, 1.2], [.12, 1.25], 40],
        [156, .75, [.9, 1.1, 4.2, 0], [.75, 1.15, 3.5, .03], [.7, 1.15], [.6, 1.2], 38],
        [209, .5, [1.0, 1.05, 3.2, -.06], [1.3, 1.1, 3.5, -.03], [.95, 1.22], [1.15, 1.25], 40],
        [235, .85, [-.3, 41, 4.3, .06], [-.9, 41, 3.5, -.08], [-.5, 41], [-.5, 41], 44],
        [421, .8, [.95, 1.1, 4.6, 0], [.95, 1.0, 4.4, 0], [.85, 1.15], [.85, 1.0], 42],
        [508, .8, [.6, .75, 3.6, -.05], [.3, .95, 3.0, 0], [.35, 1.05], [.15, 1.2], 36],
      ],
    },
    /* the way it is played when the drawings are here (img/reels/ahmz-f.reel): one punch, and they fly through the week on their own, a day on every beat it is sung on, into the sand on the last one */
    drawn: {
      len: 803, place: 'ahmz', mid: 1.15, lay: [.637, .392, .6], week: null, glow: null, vr: null,
      part: 'gk', holes: { sit: '' }, stand: { sit: { pose: 'lie', size: 1.02, y: .06, wash: 'rgba(255,130,60,.2)' } },
      /* three looks at each other, the picture shuts, one punch, and it breaks. A day on every beat, each one harder, and it is really them flying through it. Which is whose: g his film, a his special, v, va and vn the other one's */
      reel: { to: 633, cuts: [
        ['arm', 40, 'g', { to: .42, time: [[0, 0], [1, 1]], look: [[0, 1, .5, .5], [1, 1.35, .64, .42]], bars: [[0, 0], [1, .05]] }],
        ['nose', 22, 'vn', { flip: 1, look: [[0, 1.2, .58, .4], [1, 1.5, .6, .4]], bars: [[0, .05]], quake: [[0, 0], [1, .008]] }],
        ['arm', 34, 'g', { from: .42, time: [[0, 0], [1, 1]], look: [[0, 1.15, .6, .45], [1, 1.5, .52, .45]], quake: [[0, .006], [1, .03]], lines: [[0, 0], [1, .5]], bars: [[0, .05], [1, .08]] }],
        ['hit', 20, 'v', { to: .1, time: [[0, 0], [1, .3]], look: [[0, 2.1, .4, .4], [1, 2.6, .4, .38]], drain: [[0, .6], [1, 1]], dark: [[0, .4], [1, .9]], bars: [[0, .12], [1, .2]], black: 15 }],
        ['hit', 24, 'v', { struck: 1, time: [[0, .1], [.12, .7], [1, 1]], look: [[0, 1.9, .36, .45], [.15, 1.25, .38, .45], [1, 1.45, .37, .45]], blur: [[0, .12], [.3, .012], [1, .04]], quake: [[0, .11], [.4, .03], [1, .06]], lines: [[0, 1], [1, .8]], cracks: [3, 18, .62, .45], smash: 1 }],
        ['sea', 57, 'g', { from: .24, time: [[0, 0], [.75, .4], [1, 1]], stand: { pose: 'fly', size: 250, lie: 1, wash: 'rgba(255,120,60,.2)' }, look: [[0, 2.2, .5, .6], [.35, 1.25, .5, .55], [1, 1, .5, .5]], quake: [[0, .06], [.5, .015], [1, .02]], lines: [[0, .8], [.6, 0]] }],
        ['mon', 28, 'g', { rate: 1.5, struck: 1, stand: { pose: 'fly', size: 360, lie: 1, turn: [0, 0.2], pick: [0, 0.4], wash: 'rgba(60,74,92,.24)' }, look: [[0, 1.55, .42, .46], [.25, 1.33, .44, .46], [1, 1.4, .5, .46]], quake: [[0, 0.05], [.35, .006], [1, .012]], blur: [[0, 0.05], [.3, .008], [1, .012]], lines: [[0, 0.5], [1, 0.2]] }],
        ['tue', 27, 'g', { rate: 1.5, struck: 0, stand: { pose: 'fly', size: 368, lie: 1, turn: [0.2, 0.05], pick: [0.3, 0.7], wash: 'rgba(255,220,220,.08)' }, look: [[0, 1.5, .42, .46], [.25, 1.29, .44, .46], [1, 1.3, .5, .46]], quake: [[0, 0.058], [.35, .006], [1, .012]], blur: [[0, 0.062], [.3, .008], [1, .012]], lines: [[0, 0.6], [1, 0.3]] }],
        ['wed', 27, 'g', { rate: 1.5, struck: 0, stand: { pose: 'fly', size: 376, lie: 1, turn: [-0.25, 0.15], pick: [0.5, 1], wash: 'rgba(40,90,30,.12)' }, look: [[0, 1.5, .42, .46], [.25, 1.29, .44, .46], [1, 1.3, .5, .46]], quake: [[0, 0.066], [.35, .006], [1, .012]], blur: [[0, 0.074], [.3, .008], [1, .012]], lines: [[0, 0.7], [1, 0.4]] }],
        ['thu', 28, 'g', { rate: 1.5, struck: 1, stand: { pose: 'fly', size: 384, lie: 1, turn: [-0.2, 0.5], pick: [0, 1], wash: 'rgba(60,20,130,.36)' }, look: [[0, 1.45, .42, .46], [.25, 1.25, .44, .46], [1, 1.25, .5, .46]], quake: [[0, 0.074], [.35, .006], [1, .012]], blur: [[0, 0.086], [.3, .008], [1, .012]], lines: [[0, 0.8], [1, 0.5]] }],
        ['fri', 27, 'g', { rate: 1.5, struck: 0, stand: { pose: 'fly', size: 392, lie: 1, turn: [0, 6.28], pick: [0, 1], wash: 'rgba(200,30,190,.26)' }, look: [[0, 1.4, .42, .46], [.25, 1.2, .44, .46], [1, 1.2, .5, .46]], quake: [[0, 0.082], [.35, .006], [1, .012]], blur: [[0, 0.098], [.3, .008], [1, .012]], lines: [[0, 0.9], [1, 0.6]] }],
        ['sat', 38, 'g', { to: .4, stand: { pose: 'fly', size: 260, lie: 1, wash: 'rgba(255,130,60,.18)' }, time: [[0, 0], [.27, .16], [1, 1]], look: [[0, 1.25, .4, .5], [.27, 1.6, .55, .6], [1, 1.4, .62, .6]], quake: [[0, .02], [.25, .02], [.27, .13], [1, .02]], blur: [[0, .03], [.27, .07], [.6, 0]] }],
        ['sat', 71, 'g', { from: .4, stand: { pose: 'lie', size: 250, y: .06, wash: 'rgba(255,130,60,.18)' }, look: [[0, 1.5, .62, .6], [1, 1.15, .6, .58]], quake: [[0, .02], [.5, 0]] }],
        ['sit', 190, 'g', { rate: .95 }],
      ].map(([shot, ticks, who, o]) => ({ part: { g: 'g', a: 'a', v: 'v', va: 'a', vn: 'n' }[who], by: who[0] === 'v' ? 'v' : 0, shot, for: ticks, push: .03, ...o })) },
      a: [[0, 'arms', 36, 0], [660, 'roar', 11, .7]], v: [[0, 'down', 'lie', 0]],
      ax: [[0, 0, 0], [803, 0, 0]], vx: [[0, 1.9, 0], [803, 1.9, 0]],
      ev: [[10, 'breath'], [52, 'chain'], [70, 'iron', 0], [92, 'deep', 'suck', 1.1], [96, 'quiet', 0], [115, 'doom', 1, 1.2], [116, 'blast', 1, 1.6], [122, 'gust', 1.8, 1.4], [170, 'sung', 0], [197, 'sung', 1], [225, 'sung', 2], [252, 'sung', 3], [279, 'sung', 4], [307, 'sung', 5], [334, 'sung', 6], [344, 'doom', 1.9, .8], [345, 'crash', 1.9, 0], [400, 'cheer', 0], [462, 'chain'], [560, 'hey', 0], [668, 'cheer', 0], [690, 'roar']],
      shots: [
        [0, 1, [.8, 1.2, 3.8, 0], [.8, 1.2, 3.5, 0], [.75, 1.1], [.75, 1.1], 36],
        [633, .9, [1.15, 1.06, 4.4, 0], [1.1, 1.08, 4.1, 0], [1.15, 1.1], [1.1, 1.1], 37],
        [700, .9, [.9, .95, 3.9, -.02], [.6, 1.0, 3.2, 0], [.7, 1.05], [.4, 1.2], 36],
      ],
      song: { beats: [[0, 1.26], [803, 14.643]] },
    },
  },
};
