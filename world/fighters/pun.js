/* Pun, the unit. Drawn, see art/pun.json. Heavy and slow, and once he has hold of somebody it is over. When he gets angry he changes colour. */
export default {
  id: 'pun', name: 'PUN', role: 'THE UNIT', tall: 1.791, stats: [2, 5, 3],
  /* what to know about them, in the moves list */
  good: 'Too heavy to knock about, and hits hard.', bad: 'Slow hands: a quick punch gets there first.',
  weight: 1.12, mass: 1.35, might: .915, stride: 1.15,
  power: { name: 'SEEING GREEN', secs: 8, armour: 1, soft: .75, dmg: 1.3, colour: '#5fe05a', skin: '#5a9a3e', grow: 1.1, pose: 'roar' },
  /* he goes green, puts his shoulder into him, knocks him up in the air, jumps after him and drives him into the ground with both fists. tone: his power's colour for as long as it lasts */
  special: { name: 'PUN SMASH', tone: 1, by: [['lunge', { dmg: 6, end: 'stun', run: 1.2 }], ['upper', { dmg: 6, end: 'launch', hold: 12, smash: .3 }], ['airkick', { dmg: 16, leap: .95, bounce: 1, smash: 1, rate: .8 }]] },
  code: 'LLHLH',
  call: 'DUDURD',
  grabs: { f: ['BULLDOZED', 'butt'], u: ['UP YOU GO', 'upper'], d: ['FLATTENED', 'sweep'] },
  combos: {
    'L L L': ['hook'], 'L L L H': ['kick', { end: 'floor', name: 'HAMMER TIME', smash: .45 }], 'L H': ['upper', { end: 'launch', name: 'UP YOU GET' }], 'L dL': ['low'], 'L dL H': ['butt', { end: 'stun', name: 'USE YOUR HEAD' }],
    'fL L': ['butt'], 'fL L H': ['lunge', { end: 'floor', name: 'COMING THROUGH' }], 'L L fH': ['lunge', { end: 'push', name: 'MOVE' }], 'dL H': ['upper', { end: 'launch' }],
  },
  /* a headlock: he pulls him in under his arm, squeezes, and throws him over his hip */
  toss: {
    start: 6, end: 64, pace: [[6, .8], [18, .42], [36, .6], [47, 1]], ev: [[12, 'grab'], [40, 'swing'], [50, 'slam']], free: [47, 99],
    keys: [[8, .8, 1.42, 'hang', 'collar', 0], [10, .62, 1.3, 'drag', 'neck', 4], [14, .38, 1.32, 'drag', 'neck', 12], [18, .34, 1.29, 'drag', 'neck', 15], [20, .24, 1.17, 'drag', 'neck', 24], [24, .24, 1.13, 'drag', 'neck', 29], [28, .24, 1.18, 'drag', 'neck', 23], [32, .24, 1.13, 'drag', 'neck', 29], [36, .24, 1.2, 'drag', 'neck', 25], [38, .16, 1.33, 'drag', 'neck', 50], [40, .05, 1.55, 'drag', 'neck', 80], [42, 0, 1.78, 'drag', 'neck', 108], [44, .25, 1.85, 'drag', 'neck', 135], [47, .85, 1.15, 'drag', 'waist', 185], [49, 1.1, .6, 'flat', 'waist', -50], [50.5, 1.25, .256, 'flat', 'waist', 0], [73, 1.25, .256, 'flat', 'waist', 0]],
    over: [[14, 19, [[.05, 1.5, .3, 1.5, .09]]], [20, 37, [[-.05, 1.28, .02, 1.15, .1], [.02, 1.15, .3, 1.3, .1], [.32, 1.44, .46, 1.22, .13]]], [38, 39, [[-.25, 1.3, -.1, 1.2, .1], [-.1, 1.35, .15, 1.45, .08]]]],
    pics: [4, 6, 8, 10, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 47, 50, 52, 54, 56, 58, 60, 62, 64, 68]
  },
  bent: ['down', 1],
  kneel: 22,
  voice: { start: ['pun-tosser0', 'pun-cheeky0', 'pun-cheeky1'], power: ['pun-gomad0', 'pun-gomad1'], grab: ['pun-gotyou0'], special: ['pun-getover0'], end: ['pun-gomad1'] },
  /* the headlock again, but this time he does not let go. He squeezes until he goes green, picks the other one up over his head, and puts them through the floor, and the one below, and the one below that. art/pun-fin: lift */
  ending: {
    name: 'GO MAD', len: 640, art: 'pun-fin', tone: [[0, 0], [66, 0], [150, 1], [640, 1]],
    grip: [
      { from: 14, to: 180, shy: .012 },
      { from: 180, to: 278, sag: .22, keys: [[4, .5, .95, 'flat', 'under', 8], [5, .5, 1.02, 'flat', 'under', 8], [6, .55, 1.38, 'flat', 'under', 5], [7, .35, 1.85, 'flat', 'under', 0], [8, .05, 2.02, 'flat', 'under', 0], [10, -.2, 1.98, 'flat', 'under', 0], [15, -.1, 1.97, 'flat', 'under', 0], [16, .25, 1.87, 'flat', 'under', -10], [17, .62, .14, 'flat', 'under', 0]] },
    ],
    ruin: { x: .62, from: 294, to: 420, fall: [294, 420] }, pivot: .85, vr: [[0, 0], [293, 0], [294, -1.1], [333, -2.4], [370, -4.2], [408, -5.9], [420, -6.6], [421, 0], [640, 0]],
    a: [[0, 'idle', 0, 1], [14, 'toss', 2, .8], [40, 'toss', 7, .25], [120, 'toss', 7, .3], [180, 'lift', 4, .5], [206, 'lift', 8, .3], [265, 'lift', 15, .6], [277, 'lift', 17, .1], [420, 'lift', 18, .25], [476, 'lift', 23, .32], [530, 'roar', 0, .75]],
    v: [[0, 'daze', 0, 1], [14, 'hit', 1, .2], [278, 'down', 'lie', 0], [294, 'down', 2, .1], [421, 'down', 'lie', 0]],
    ax: [[0, 0, 0]], vx: [[0, 1.0, 0], [277, .62, 0], [293, .62, -2.6], [294, .62, -12.6], [333, .62, -19], [370, .62, -25], [408, .62, -31], [420, .62, -33.4], [421, .62, -40], [640, .62, -40]],
    ev: [[18, 'grab', .6], [20, 'voice', 'grab'], [40, 'crack', .8], [66, 'crack', 1], [96, 'crack', 1.1], [124, 'crack', 1.2], [150, 'cheer', 0], [186, 'swoosh', .5], [206, 'hey', 0], [214, 'voice', 'end'], [268, 'swoosh', .5], [277, 'through', .62], [333, 'floor', 0], [370, 'floor', 1], [408, 'floor', 2], [480, 'hey', 0], [540, 'cheer', 0], [562, 'roar']],
    shots: [
      [0, .9, [.5, 1.2, 3.7, 0], [.45, 1.2, 3.2, 0], [.4, 1.1], [.35, 1.1], 36],
      [66, .8, [.75, 1.3, 2.3, .05], [.6, 1.34, 1.75, .08], [.2, 1.25], [.18, 1.3], 34],
      [180, .8, [.9, .55, 4.2, -.05], [.75, .4, 3.7, -.08], [.15, 1.15], [.05, 1.4], 40],
      [264, .55, [1.5, .7, 3.9, .05], [1.4, .6, 3.6, .08], [.3, 1.1], [.45, .7], 40],
      [294, .95, [1.1, .7, 4.3, .08], [.2, .5, 3.9, -.08], [.62, .75], [.62, .75], 44],
      [420, .75, [.75, 2.1, 3.3, -.05], [.7, 1.7, 3.1, 0], [.4, .45], [.35, .6], 38],
      [528, .8, [.5, .8, 3.4, -.04], [.25, .95, 2.8, 0], [.1, 1.15], [.05, 1.25], 36],
    ],
    /* the way it is played when the drawings are here (img/reels/pun-g.reel, out of one film, two and a half ticks to every picture of it).
       He is out with the dogs. The chains go, he goes green, rips the road up like a carpet, jumps after whoever it is, catches them above the clouds and takes them down head first. Then he has a smoke, and the dogs walk on with him */
    drawn: {
      len: 1040, place: 'pun', mid: .5, calm: 0, vr: null, ruin: null, tone: [[0, 0], [1040, 0]],
      part: 'g', holes: {}, stand: {
        walk: { from: 't', pose: 'idle', feet: 1, size: .96, x: -.14, flip: 1, wash: 'rgba(10,20,34,.5)' }, legs: { from: 't', pose: 'idle', feet: 1, size: 1, wash: 'rgba(12,26,38,.42)' }, rip: { from: 't', pose: 'idle', feet: 1, size: 1, wash: 'rgba(12,30,40,.42)' }, heave: { pose: 'hit', feet: 1, size: 1.04, wash: 'rgba(12,30,40,.38)' },
        tide: { pose: 'hit', size: 1.15, wash: 'rgba(12,30,40,.4)' }, moon: { pose: 'hit', size: 1.1, turn: [0, 2.6], wash: 'rgba(14,26,44,.45)' }, sun: { pose: 'fly', pick: [.6, 1], size: 440, flip: 1, wash: 'rgba(120,50,20,.3)' }, catch: { pose: 'lie', size: 440, lean: 1, flip: 1, wash: 'rgba(110,50,20,.3)' },
        dive: { from: 't', pose: 'idle', size: 900, y: -.3, turn: [Math.PI, Math.PI], wash: 'rgba(110,60,30,.25)' }, ring: { from: 't', pose: 'idle', size: 4, y: .36, wash: 'rgba(110,60,40,.25)' }, drop: { from: 't', pose: 'idle', size: 330, turn: [Math.PI, Math.PI], wash: 'rgba(12,30,40,.4)' }, hole: { pose: 'lie', size: 330, flip: 1, wash: 'rgba(12,26,36,.42)' } },
      reel: { to: 836, cuts: [
        ['walk', 125, { quake: [[0, 0], [.2, .004], [1, 0]] }], ['legs', 68, {}], ['chain', 30, { time: [[0, 0], [1, 1]], quake: [[0, 0], [.3, 0], [.4, .06], [1, .01]] }], ['mad', 48, { struck: 1, quake: [[0, .09], [.4, .02], [1, .03]], lines: [[0, .7], [.6, .1], [1, 0]] }],
        ['rip', 20, { quake: [[0, .01], [1, .03]] }], ['heave', 40, { time: [[0, 0], [1, 1]], quake: [[0, .05], [1, .03]] }], ['tide', 60, { time: [[0, 0], [1, 1]], quake: [[0, .02], [.75, .02], [.85, .1], [1, .03]] }], ['moon', 60, { time: [[0, 0], [1, 1]], quake: [[0, .08], [.3, .01], [1, 0]], lines: [[0, .7], [.3, 0], [1, 0]] }],
        ['pit', 30, { quake: [[0, 0], [1, .03]] }], ['cloud', 42, { struck: 1, time: [[0, 0], [1, 1]], quake: [[0, .1], [.4, .02], [1, 0]] }], ['sun', 28, {}], ['catch', 25, { time: [[0, 0], [1, 1]], quake: [[0, .05], [.4, .01], [1, .01]] }],
        ['dive', 45, { from: .27, time: [[0, 0], [1, 1]], quake: [[0, .01], [1, .03]], lines: [[0, .2], [1, .6]] }], ['ring', 60, { time: [[0, 0], [1, 1]], quake: [[0, .02], [1, .05]], lines: [[0, .1], [1, .7]] }], ['drop', 45, { time: [[0, 0], [1, 1]], quake: [[0, 0], [.17, 0], [.2, .13], [.6, .05], [1, .02]] }], ['hole', 110, { from: .1, time: [[0, 0], [1, 1]] }],
      ].map(([shot, ticks, o]) => ({ part: 'g', by: 0, shot, for: ticks, push: .02, ...o })) },
      face: { a: [[0, 1]], v: [[0, 1]] },
      a: [[0, 'idle', 0, .8], [900, 'roar', 0, .7]], v: [[0, 'down', 'lie', 0]],
      ax: [[0, -.1, 0], [1040, -.1, 0]], vx: [[0, 1.5, 0], [1040, 1.5, 0]],
      ev: [[10, 'step', 0], [40, 'step', 0], [68, 'step', 0], [84, 'chain', 0], [104, 'breath'], [130, 'deep', 'suck', 1], [150, 'crack', .8], [172, 'crack', 1], [203, 'chain', 0], [206, 'crash', 1, 0], [223, 'doom', 1, 1], [226, 'voice', 'end'], [280, 'crack', 1.2], [293, 'crash', 1, 0], [312, 'crack', 1.3], [336, 'swoosh', 0], [352, 'swoosh', 2], [381, 'crash', 1, 1], [392, 'whip', .4], [396, 'swoosh', 3], [452, 'beat'], [466, 'beat'], [480, 'doom', 1, 1], [483, 'gust', 0, 1], [523, 'breath'], [551, 'body', 1, 1], [566, 'swoosh', -2], [580, 'gust', 0, 1], [600, 'swoosh', 2], [622, 'deep', 'suck', 1], [650, 'swoosh', 3], [690, 'doom', 1, 1], [692, 'crash', 1, 0], [706, 'crash', 1, 0], [752, 'flint', .2], [776, 'breath'], [800, 'step', 0], [822, 'step', 0], [862, 'cheer', 0], [906, 'roar']],
      shots: [
        [0, 1, [.7, 1.1, 3.7, 0], [.6, 1.12, 3.3, .01], [.52, 1.08], [.5, 1.1], 36],
        [836, .9, [.5, .55, 3.9, .02], [.4, .8, 3.4, 0], [.1, .95], [.05, 1.05], 38],
      ],
    },
  },
};
