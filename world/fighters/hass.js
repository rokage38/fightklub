/* Hass. Drawn, see art/hass.json. Boxes like it's Queensberry rules and there is a title on it: jabs, hooks, uppercuts and digs to the ribs. No kicks at all: the kick button is his big punches. */
export default {
  id: 'hass', name: 'HASS', role: 'THE GOONER', tall: 1.81, stats: [4, 3, 4],
  /* what to know about them, in the moves list */
  good: 'The longest jab here.', bad: 'Short down low: crouch and sweep.',
  weight: 1, mass: 1.04, might: .725, stride: 1.15,
  power: { name: 'NORTH LONDON', secs: 7, speed: 1.22, dmg: 1.85, colour: '#ff4b4b', pose: 'roar' },
  special: { name: 'STOPPAGE TIME', by: [['jab', { dmg: 2, rate: 1.3 }], ['jab', { dmg: 2, rate: 1.5 }], ['cross', { dmg: 3, rate: 1.3 }], ['knee', { dmg: 3, rate: 1.4 }], ['hook', { dmg: 3, rate: 1.4 }], ['knee', { dmg: 3, rate: 1.5 }], ['upper', { dmg: 5, end: 'launch' }], ['kick', { dmg: 8, end: 'floor' }]] },
  code: 'HHLHL',
  call: 'RDRDLU',
  grabs: { f: ['ON THE ROPES', 'cross'], u: ['UPPERCUT', 'upper'], d: ['CANVAS', 'low'] },
  combos: {
    'L L L': ['hook'], 'L L L H': ['kick', { end: 'floor', name: 'TOP BINS' }], 'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'CROSSBAR' }], 'L dL': ['low'], 'L dL H': ['upper', { end: 'launch', name: 'OFF THE LINE' }],
    'fL L': ['cross'], 'fL L H': ['knee', { end: 'push', name: 'UNDER THE RIBS' }], 'L L fH': ['lunge', { end: 'push', name: 'LATE TACKLE' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'STRAIGHT RED' }],
  },
  /* has them by the collar, three into the ribs, and one round the side of the head that takes them off their feet */
  toss: {
    start: 8, end: 84, pace: [[8, 1], [14, .9], [44, .85], [51, 1.1], [58, 1], [66, 1.4]], ev: [[12, 'grab'], [22, 'kick'], [30, 'kick'], [38, 'kick'], [53, 'swing'], [54, 'thud'], [64, 'slam']], free: [55, 99], behind: [[8, 99]],
    keys: [[10, .86, 1.5, 'reel', 'collar', 0], [21, .84, 1.5, 'hang', 'collar', 0], [22, .92, 1.56, 'hang', 'collar', 7], [26, .84, 1.5, 'hang', 'collar', 0], [29, .84, 1.5, 'hang', 'collar', 0], [30, .92, 1.56, 'hang', 'collar', 7], [34, .84, 1.5, 'hang', 'collar', 0], [37, .84, 1.5, 'hang', 'collar', 0], [38, .94, 1.6, 'hang', 'collar', 9], [44, .86, 1.48, 'hang', 'collar', 0], [53, .86, 1.48, 'hang', 'collar', 0], [55, 1.1, 1.5, 'drag', 'neck', 0], [59, 1.6, 1.1, 'curl', 'waist', 0], [62, 1.95, .55, 'curl', 'waist', 0], [64, 2.2, .256, 'flat', 'collar', 0], [90, 2.2, .256, 'flat', 'collar', 0]],
    pics: Array.from({ length: 40 }, (_, i) => 8 + i * 2)
  },
  bent: ['crouch', 1],
  kneel: 24,
  /* one hook, a shrug, and he strolls off. It goes quiet. Then the click of a hire bike nobody has paid for, getting closer. art/hass-fin: rock and off, pedal, wheelie and stop, lift, let and dust, and drop is the bike on its own once he has let go of it */
  ending: {
    name: 'UNLOCKED', len: 905, art: 'hass-fin', crew: { a: 1 }, open: 330, back: 2.5, pivot: .85,
    third: [{ from: 668, to: 9999 }],
    a: [[0, 'idle', 0, 1], [8, 'rock', 0, .8], [36, 'rock', 9, .12], [54, 'rock', 10, .7], [80, 'off', 0, .6], [138, 'off', 7, 1], [330, 'pedal', 0, 1.5], [400, 'wheelie', 0, 1.2], [440, 'wheelie', 9, .1], [462, 'wheelie', 10, 1], [522, 'stop', 0, 1], [604, 'lift', 0, .5], [668, 'let', 0, 1], [708, 'dust', 0, .8], [796, 'dust', 14, 1]],
    v: [[0, 'daze', 0, 1], [36, 'hit', 1, .25], [64, 'daze', 0, .7], [276, 'idle', 0, .7], [440, 'down', 1, .25], [492, 'down', 'land', .8], [673, 'down', 'land', .8]],
    c: [[668, 'drop', 0, 1]],
    ax: [[0, 0, 0], [228, 0, 0], [229, -30, 0], [329, -30, 0], [330, -7.8, 0], [400, -2.9, 0], [440, .4, 0], [462, .5, 0], [505, .95, 0], [530, 1.1, 0], [603, 1.1, 0], [604, 1.65, 0], [905, 1.65, 0]],
    vx: [[0, 1.2, 0], [36, 1.15, 0], [64, 1.45, 0], [440, 1.45, 0], [444, 1.5, .1], [466, 2.3, .85], [480, 2.8, .65], [492, 3.15, 0], [673, 3.2, 0], [678, 3.2, .1], [686, 3.2, 0], [905, 3.2, 0]],
    vr: [[0, 0], [440, 0], [458, -.5], [478, -.8], [492, 0], [905, 0]],
    cx: [[668, 1.65, 0], [673, 1.65, .12], [680, 1.65, .3], [690, 1.65, .16], [905, 1.65, .16]],
    ev: [[28, 'swoosh', .5], [36, 'hard', 1.15, 1.5], [104, 'hey', 0], [224, 'quiet'], ...[152, 167, 182, 197, 212].map((t, i) => [t, 'step', -.2 - i * .4, 1 - i * .12]),
      ...Array.from({ length: 44 }, (_, i) => [248 + i * 3.4, 'tick', .12 + .88 * (i / 43) ** 1.6, -6 + i * .13]), [336, 'whip', -5], [402, 'whip', -3],
      [440, 'blast', 1.3, 1.2], [441, 'kick', 1.35, 1.2], [492, 'crash', 3.2, 0], [503, 'tap', 1.8], [506, 'skid', 1.2], [560, 'hey', 1], [656, 'swoosh', 2.4], [673, 'iron', 3.1], [674, 'slam', 3.1], [680, 'coins', 3.1],
      ...Array.from({ length: 6 }, (_, i) => [700 + i * 36, 'alarm', 3.1, 1 - i * .08]), [752, 'clap', 1.9], [766, 'clap', 1.9], [800, 'cheer', 0], [816, 'roar'], [826, 'step', 1.4], [842, 'step', 1], [858, 'step', .6]],
    shots: [
      [0, .85, [.75, 1.1, 3.6, 0], [.7, 1.15, 3.1, .02], [.6, 1.1], [.65, 1.2], 36],
      [80, .9, [.9, 1.2, 3.8, .02], [1.1, 1.2, 3.7, 0], [.7, 1.1], [.9, 1.1], 36],
      [232, .8, [1.3, 1.45, 2.8, 0], [1.4, 1.5, 1.9, -.02], [1.45, 1.35], [1.42, 1.48], 34],
      [330, .8, [-3.6, .6, 4.2, .05], [-2.5, .7, 3.9, .07], [-4.3, .95], [-3.2, .95], 40],
      [400, .7, [-1.2, .6, 4.6, -.04], [.3, .7, 4.2, -.07], [-1.4, 1.05], [.7, 1.15], 40],
      [438, .35, [.9, 1.1, 2.9, .05], [1.2, 1.05, 3.3, .08], [1.05, 1.2], [1.4, 1.3], 38],
      [458, .7, [1.6, .8, 4.8, -.03], [2.2, .7, 4.6, 0], [1.6, 1.1], [2.1, .85], 40],
      [526, .85, [1.7, 1.2, 3.4, .02], [1.4, 1.35, 2.7, .03], [1.2, 1.1], [1.1, 1.3], 36],
      [588, .8, [3.4, .5, 2.6, -.05], [3.6, .45, 2.3, -.07], [3.3, .35], [3.5, .35], 36],
      [604, .75, [2.4, .45, 5.0, .04], [2.5, .55, 4.6, .06], [2.2, 1.25], [2.3, 1.25], 42],
      [664, .5, [2.4, .9, 4.4, -.05], [2.6, .8, 4.0, -.07], [2.5, .9], [2.7, .75], 40],
      [708, .85, [2.4, .9, 4.4, 0], [2.3, 1.0, 4.2, .01], [2.2, .95], [2.2, 1.0], 38],
      [850, .85, [3.1, .7, 2.9, -.03], [3.1, .6, 2.4, -.05], [3.15, .35], [3.15, .35], 36],
    ],
    /* the way it is played when the drawings are here (img/reels/hass-g.reel, out of one film, on his song: every blow is on a beat).
       A crowd with no way out of it, a bike nobody has paid for, and the whole city comes with him. Eight punches in front of the moon, a hook, then the bike itself, and the road gives in. He has his water on top of what is left */
    drawn: {
      len: 1554, place: 'hass', mid: .5, calm: 0, vr: null, ruin: null, motor: null, open: 0, crew: {}, third: null, c: null, cx: null,
      part: 'g', holes: {}, stand: {
        crowd: { from: 't', pose: 'idle', feet: 1, size: 1, wash: 'rgba(16,16,28,.45)' }, surf: { from: 't', pose: 'idle', feet: 1, size: 1.02, wash: 'rgba(12,20,34,.5)' }, wash: { pose: 'hit', feet: 1, size: 1, wash: 'rgba(12,20,34,.45)' }, crash: { pose: 'fly', size: 170, turn: [-.4, 1.6], wash: 'rgba(12,20,34,.45)' },
        m1: { pose: 'hit', pick: [0, .8], size: 395, wash: 'rgba(12,18,34,.36)' }, m2: { pose: 'hit', pick: [.2, 1], size: 395, wash: 'rgba(12,18,34,.36)' }, m3: { pose: 'fold', pick: [0, .8], size: 385, x: .14, wash: 'rgba(12,18,34,.36)' }, m4: { pose: 'fold', pick: [.3, 1], size: 385, x: .08, wash: 'rgba(12,18,34,.36)' }, m5: { pose: 'fold', pick: [.4, 1], size: 385, x: .05, wash: 'rgba(12,18,34,.36)' }, m6: { pose: 'hit', pick: [.3, 1], size: 395, x: -.04, y: -.07, wash: 'rgba(12,18,34,.36)' }, m7: { pose: 'hit', pick: [0, .7], size: 395, y: -.05, wash: 'rgba(12,18,34,.36)' }, m8: { pose: 'hit', pick: [0, 1], size: 395, y: -.03, wash: 'rgba(12,18,34,.36)' }, m9: { pose: 'fly', pick: [0, 1], size: 395, turn: [0, .7], wash: 'rgba(12,18,34,.36)' },
        bike: { pose: 'fly', pick: [.3, 1], size: 395, wash: 'rgba(12,18,34,.36)' }, bam: { pose: 'fly', pick: [.7, 1], size: 350, wash: 'rgba(20,60,44,.3)' }, pins: { pose: 'fly', pick: [1, 1], size: 330, wash: 'rgba(12,18,34,.36)' }, road: { pose: 'lie', size: 1, flip: 1, wash: 'rgba(14,60,44,.45)' }, pillar: { pose: 'lie', size: 1, flip: 1, wash: 'rgba(10,54,34,.62)' }, ruins: { pose: 'lie', size: 1, flip: 1, wash: 'rgba(16,22,30,.42)' } },
      reel: { to: 1427, cuts: [
        ['crowd', 52, { push: .04 }], ['gran', 76, {}], ['bust', 72, {}], ['ride', 167, { time: [[0, 0], [1, 1]], quake: [[0, .004], [1, .014]] }], ['surf', 198, { time: [[0, 0], [1, 1]], quake: [[0, .006], [1, .03]] }], ['wash', 25, { time: [[0, 0], [1, 1]], quake: [[0, .03], [1, .05]] }], ['crash', 60, { time: [[0, 0], [1, 1]], quake: [[0, .08], [.4, .04], [1, .01]] }], ['m1', 24, { time: [[0, 0], [1, 1]], quake: [[0, .05], [.6, .01], [1, 0]] }], ['m2', 29, { time: [[0, 0], [1, 1]], quake: [[0, .05], [.6, .01], [1, 0]] }], ['m3', 27, { time: [[0, 0], [1, 1]], quake: [[0, .05], [.6, .01], [1, 0]] }], ['m4', 28, { time: [[0, 0], [1, 1]], quake: [[0, .05], [.6, .01], [1, 0]] }], ['m5', 27, { time: [[0, 0], [1, 1]], quake: [[0, .05], [.6, .01], [1, 0]] }], ['m6', 25, { time: [[0, 0], [1, 1]], quake: [[0, .06], [.6, .01], [1, 0]] }], ['m7', 32, { time: [[0, 0], [1, 1]], quake: [[0, .06], [.6, .01], [1, 0]] }], ['m8', 56, { time: [[0, 0], [1, 1]], quake: [[0, .07], [.6, .01], [1, 0]] }], ['m9', 42, { struck: 1, time: [[0, 0], [1, 1]], quake: [[0, .09], [.6, .03], [1, 0]], lines: [[0, .8], [.6, .1], [1, 0]] }], ['bike', 45, { time: [[0, 0], [1, 1]], quake: [[0, .01], [1, .03]], lines: [[0, .1], [1, .6]] }], ['bam', 27, { time: [[0, 0], [1, 1]], quake: [[0, .09], [1, .04]] }], ['pins', 31, { time: [[0, 0], [1, 1]], quake: [[0, .03], [1, .06]], lines: [[0, .3], [1, .8]] }], ['road', 23, { time: [[0, 0], [1, 1]], quake: [[0, .09], [1, .06]] }], ['pillar', 50, { time: [[0, 0], [.1, .136], [1, 1]], quake: [[0, .08], [1, .02]] }], ['ruins', 134, { time: [[0, 0], [1, 1]], quake: [[0, .02], [.3, .004], [1, 0]] }], ['sit', 177, {}],
      ].map(([shot, ticks, o]) => ({ part: 'g', by: 0, shot, for: ticks, push: .02, ...o })) },
      face: { a: [[0, 1]], v: [[0, 1]] },
      a: [[0, 'idle', 0, .8], [1452, 'roar', 0, .7]], v: [[0, 'down', 'lie', 0]],
      ax: [[0, -.3, 0], [1554, -.3, 0]], vx: [[0, 1.6, 0], [1554, 1.6, 0]],
      ev: [[4, 'cheer', 0], [60, 'tap', 0], [132, 'breath'], [204, 'deep', 'suck', 1], [250, 'skid', 0], [300, 'gust', 0, 1], [370, 'swoosh', -3], [470, 'gust', 0, 1.2], [566, 'doom', 1, .8], [590, 'crash', 1, 1], [596, 'gust', 0, 1.3], [645, 'swoosh', 1], [649, 'hard', 1, 1.1], [673, 'swoosh', -1], [677, 'hard', 1, 1.1], [702, 'swoosh', 1], [706, 'body', 1, 1.1], [730, 'swoosh', -1], [734, 'body', 1, 1.1], [758, 'swoosh', 1], [762, 'body', 1, 1.1], [786, 'swoosh', -1], [790, 'hard', 1, 1.1], [814, 'swoosh', 1], [818, 'hard', 1, 1.1], [842, 'swoosh', -1], [846, 'hard', 1, 1.1], [898, 'swoosh', 1], [902, 'doom', 1, 1.5], [903, 'blast', 1.3, 1.2], [944, 'whip', -2], [966, 'swoosh', 3], [987, 'iron', 1], [987, 'blast', 1.3, 1.3], [1016, 'swoosh', -3], [1043, 'doom', 1, 1], [1044, 'crash', 1, 0], [1046, 'slam', 1], [1090, 'iron', -3], [1112, 'iron', 3], [1130, 'iron', -2], [1149, 'iron', 2], [1171, 'iron', -3], [1196, 'iron', 3], [1220, 'iron', 1], [1262, 'breath'], [1300, 'flint', .1], [1340, 'coins', 0], [1440, 'cheer', 0], [1470, 'roar']],
      shots: [
        [0, 1, [.7, 1.1, 3.7, 0], [.6, 1.12, 3.3, .01], [.52, 1.08], [.5, 1.1], 36],
        [1427, .9, [.6, .7, 4.4, .02], [.4, .9, 3.8, 0], [.4, .95], [.2, 1.05], 38],
      ],
      song: { beats: [[0, 0], [1554, 25.9]] },
    },
  },
};
