/* Aram. Drawn, see art/aram.json. Runs the shisha place, and fights like the boss of it: hardly moves, does not hurry, and if he sees it coming he catches it and throws them with it. */
export default {
  id: 'aram', name: 'ARAM', role: 'THE MANAGER', tall: 1.78, stats: [4, 2, 4],
  /* what to know about them, in the moves list */
  good: 'A block just in time catches the blow and throws them with it.', bad: 'Slow feet: easy to keep away from.',
  weight: 1.04, mass: 1.02, might: .845, stride: 1.3,
  /* where anybody else would only turn a blow aside, he has hold of the arm. cost: with his power on he catches whatever is thrown at him standing up without even guarding, and each one takes this many seconds off it. hurt: how much of an ordinary throw a caught one is worth */
  catch: { cost: 1.5, hurt: .8 },
  power: { name: 'SHISHA BREAK', secs: 6, soft: .9, colour: '#8fd0ff', pose: 'roar' },
  special: { name: 'ON THE HOUSE', by: [['jab', { dmg: 3, hold: 8 }], ['cross', { dmg: 4, rate: 1.2 }], ['hook', { dmg: 4, rate: 1.2 }], ['knee', { dmg: 3, rate: 1.2 }], ['cross', { dmg: 4, rate: 1.3 }], ['lunge', { dmg: 9, end: 'floor' }]] },
  code: 'HLHLL',
  call: 'UULRDD',
  grabs: { f: ['SHOWN THE DOOR', 'cross'], u: ['TABLE FOR ONE', 'upper'], d: ['ON THE HOUSE', 'sweep'] },
  combos: {
    'L L L': ['cross'], 'L L L H': ['kick', { end: 'floor', name: 'SHOW THEM OUT' }], 'L H': ['knee'], 'L H L': ['cross'], 'L H L H': ['upper', { end: 'launch', name: 'FRESH COALS' }], 'L dL': ['low'], 'L dL H': ['upper', { end: 'launch', name: 'UNDER THE TABLE' }],
    'fL L': ['hook'], 'fL L H': ['kick', { end: 'push', name: 'NO RESERVATION' }], 'L L fH': ['lunge', { end: 'push', name: 'WE ARE CLOSED' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'MIND THE PAINT' }],
  },
  /* both hands in their belt, up over his head, a moment to think about it, and down in front of him. Then he dusts his hands off */
  toss: {
    start: 8, end: 78, pace: [[8, 1], [14, .8], [20, 1], [28, .62], [46, .9], [54, .8], [60, 1.2]], ev: [[12, 'grab'], [23, 'swing'], [47, 'swing'], [52, 'slam']], free: [51, 99], behind: [[24, 51]],
    keys: [[12, .98, .98, 'reel', 'waist', 0], [20, .98, .98, 'reel', 'waist', 0], [22, .9, 1.12, 'curl', 'waist', -15], [24, .85, 1.42, 'curl', 'waist', -35], [26, .5, 1.98, 'flat', 'under', 0], [28, .16, 2.0, 'flat', 'under', 6], [32, .06, 1.9, 'flat', 'under', 9], [38, .02, 1.85, 'flat', 'under', 10], [46, .02, 1.85, 'flat', 'under', 10], [48, .24, 1.86, 'flat', 'under', 4], [50, .62, 1.9, 'flat', 'under', -10], [51, .85, 1.5, 'flat', 'under', -14], [52, 1.05, .14, 'flat', 'under', 0], [90, 1.05, .14, 'flat', 'under', 0]],
    pics: [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 35, 38, 42, 46, 48, 50, 52, 54, 57, 60, 62, 64, 66, 67, 69, 72, 75, 78, 81, 84],
  },
  bent: ['crouch', 0],
  kneel: 24,
  /* asks them to hold on, makes one phone call, and goes home. What pulls up is the cousins. art/aram-fin: call and leave, and all five of the cousins in one picture: crew, round, boot and done */
  ending: {
    name: 'THE COUSINS', len: 730, art: 'aram-fin', crew: { c: 1 }, open: 236, back: 2.5,
    motor: { kind: 'four', from: 236, to: 9999, keys: [[236, -13, 0], [262, -5.6, 0], [276, -4, .03], [284, -3.75, -.015], [292, -3.75, 0]] },
    third: [{ from: 292, to: 9999 }],
    a: [[0, 'idle', 0, 1], [10, 'call', 0, 1], [35, 'call', 5, .25], [75, 'call', 7, 1.1], [96, 'call', 11, .18], [206, 'call', 15, .9], [236, 'leave', 0, .45], [280, 'leave', 4, .9], [512, 'leave', 8, .85]],
    v: [[0, 'daze', 0, 1], [40, 'daze', 0, .6], [262, 'idle', 0, .8], [396, 'back', 0, .5], [420, 'idle', 0, .7], [462, 'hit', 1, .4], [474, 'down', 3, .5], [500, 'down', 'land', .8]],
    c: [[292, 'crew', 0, 1.1], [420, 'round', 0, .8], [456, 'boot', 0, 1.25], [628, 'done', 0, .75]],
    ax: [[0, 0, 0], [372, 0, 0], [373, -30, 0], [511, -30, 0], [512, -1.6, 0], [566, -1.6, 0], [567, -30, 0], [730, -30, 0]],
    vx: [[0, 1.2, 0], [390, 1.25, 0], [420, 1.45, 0], [474, 1.45, 0], [500, 1.5, 0], [506, 1.5, .05], [512, 1.5, 0], [570, 1.5, 0], [575, 1.52, .06], [581, 1.5, 0], [594, 1.5, 0], [599, 1.48, .06], [605, 1.5, 0], [730, 1.5, 0]],
    cx: [[292, -5.6, 0], [384, -2.9, 0], [385, -2.9, 0], [419, -1.9, 0], [420, 1.65, 0], [730, 1.65, 0]],
    ev: [[28, 'whip', .4], [82, 'draw', .1], [100, 'tap', 0], [130, 'say', 'BRING THE COUSINS'], [214, 'lock', 0], [240, 'pull', -4], [280, 'skid', -3.4], [294, 'door', -3.6], [304, 'door', -3.2], [312, 'door', -4], [340, 'ooh'], ...[298, 311, 324, 337, 350, 363, 376].map((t, i) => [t, 'step', -2.5 + i * .1, 1.3]), ...[516, 530, 544, 558].map((t, i) => [t, 'step', -2.2 - i * .3]), [398, 'beat'], [424, 'beat'], [440, 'beat'],
      ...[462, 470, 477, 485, 492, 500, 508, 518, 527, 536, 546, 556, 568, 575, 583, 591, 599, 607, 615, 622].map((t, i) => [t, 'boot', 1.5 + [0, .4, -.45, .2, -.25][i % 5], i < 2 ? 1.1 : .3 + i % 3 * .12]), [500, 'crash', 1.5, 0], [640, 'clap', 1.2], [652, 'clap', 1.2], [664, 'cheer', 0], [676, 'roar']],
    shots: [
      [0, .9, [.7, 1.15, 3.7, 0], [.55, 1.2, 3.3, .01], [.55, 1.1], [.5, 1.15], 36],
      [76, .85, [.35, 1.5, 2.1, .03], [.25, 1.55, 1.65, .05], [.08, 1.5], [.06, 1.55], 34],
      [180, .9, [1.5, 1.3, 2.7, -.04], [1.45, 1.35, 2.4, -.03], [1.05, 1.25], [1.1, 1.3], 36],
      [236, .85, [-1.4, 1.1, 5.4, .02], [-1.6, 1.1, 5.0, 0], [-1.5, 1.1], [-1.7, 1.1], 40],
      [326, .8, [-1.7, .55, 4.8, .05], [-1.3, .7, 4.5, .06], [-1.5, 1.05], [-1.2, 1.05], 40],
      [385, .75, [.9, 1.5, 2.5, -.04], [1.2, 1.55, 2.0, -.06], [1.3, 1.4], [1.45, 1.45], 36],
      [420, .8, [1.5, .5, 4.8, .03], [1.5, .6, 4.3, .05], [1.2, .95], [1.25, .9], 38],
      [512, .8, [-2.4, 1.2, 3.4, 0], [-2.9, 1.25, 3.2, .01], [-2.4, 1.15], [-2.9, 1.2], 36],
      [566, .75, [.7, 1.9, 4.2, -.05], [1.1, 1.7, 3.9, -.07], [1.3, .8], [1.35, .75], 38],
      [628, .85, [1.4, .5, 4.4, .02], [1.3, .75, 5.0, 0], [1.2, .9], [1.15, 1.0], 38],
    ],
    /* the same thing, filmed: he never gets up, the smoke does it for him, and then he makes the call anyway. The fight goes on in the street with everybody he rang */
    drawn: {
      len: 1140, place: 'aram', mid: .5, calm: 0, vr: null, motor: null, open: 0, crew: { c: 1 }, third: [{ from: 923, to: 9999 }],
      part: 'g', holes: {}, stand: {
        sit: { from: 't', pose: 'idle', feet: 1, size: 1.02, wash: 'rgba(40,6,12,.42)' }, curl: { from: 't', pose: 'idle', size: 1150, y: -.12, wash: 'rgba(40,10,14,.45)' }, glow: { from: 't', pose: 'idle', size: 540, y: .22, flip: 1, wash: 'rgba(24,4,6,.62)' },
        grab: { from: 't', pose: 'idle', feet: 1, size: 325, flip: 1, wash: 'rgba(16,14,26,.4)' }, fist: { from: 't', pose: 'idle', size: 2.8, x: -.08, y: .32, flip: 1, turn: [.2, .3], wash: 'rgba(90,16,8,.35)' }, ashes: { pose: 'knee', size: 1.65, flip: 1, wash: 'rgba(50,18,10,.4)' }, walk: { pose: 'knee', size: 1.5, flip: 1, wash: 'rgba(22,24,30,.55)' } },
      reel: { to: 923, cuts: [
        ['sit', 50, {}], ['puff', 60, {}], ['curl', 28, { time: [[0, 0], [1, 1]] }], ['fog', 22, {}], ['glow', 75, { from: .27, look: [[0, 1, .5, .5], [1, 1.1, .5, .42]], quake: [[0, 0], [.4, .004], [1, .012]] }],
        ['burst', 60, { struck: 1, time: [[0, 0], [1, 1]], quake: [[0, .1], [.4, .03], [1, .02]] }], ['grab', 73, { time: [[0, 0], [1, 1]], quake: [[0, .02], [.22, .02], [.26, .07], [.45, .01], [1, .02]] }], ['slam', 72, { time: [[0, 0], [1, 1]], quake: [[0, 0], [.46, 0], [.5, .11], [.75, .02], [1, 0]] }], ['swing', 60, { time: [[0, 0], [1, 1]], quake: [[0, 0], [.46, 0], [.5, .1], [1, .01]] }],
        ['fist', 30, { time: [[0, 0], [1, 1]] }], ['palm', 43, { struck: 1, time: [[0, 0], [1, 1]], quake: [[0, .12], [.5, .03], [1, .01]] }], ['ashes', 90, {}], ['walk', 75, {}], ['cars', 72, { time: [[0, 0], [1, 1]] }], ['stare', 113, { time: [[0, 0], [1, 1]] }],
      ].map(([shot, ticks, o]) => ({ part: 'g', by: 0, shot, for: ticks, push: .02, ...o })) },
      face: { a: [[0, 1]], v: [[0, 1]] },
      a: [[0, 'idle', 0, .8], [1010, 'roar', 0, .7]], v: [[0, 'down', 'lie', 0]],
      c: [[923, 'done', 0, .75]], cx: [[0, 1.85, 0], [1140, 1.85, 0]],
      ax: [[0, -1.2, 0], [1140, -1.2, 0]], vx: [[0, 1.6, 0], [1140, 1.6, 0]],
      ev: [[8, 'tap', 0], [56, 'breath'], [108, 'gust', 0, .4], [138, 'swoosh', 2], [164, 'deep', 'suck', 1], [178, 'beat'], [204, 'beat'], [235, 'doom', 1, 1], [237, 'crash', 1, 1], [294, 'swoosh', -2], [312, 'body', 1, 1], [340, 'swoosh', 2], [380, 'whip', 0], [404, 'crash', 1, 0], [440, 'whip', 0], [470, 'crash', 1, 0], [500, 'swoosh', 0], [530, 'doom', 1, 1], [532, 'crash', 1, 0], [612, 'lock', 0], [634, 'tap', 0], [678, 'step', 0], [704, 'step', 0], [730, 'step', 0], [736, 'swoosh', -3], [742, 'swoosh', 3], ...[752, 757, 761, 768, 772, 779].map((t, i) => [t, 'tap', i % 2 ? 3 : -3]), [868, 'breath'], [893, 'deep', 'suck', .7], [940, 'cheer', 0], [1016, 'roar']],
      shots: [
        [0, 1, [.7, 1.1, 3.7, 0], [.6, 1.12, 3.3, .01], [.52, 1.08], [.5, 1.1], 36],
        [923, .9, [1.2, .6, 5.6, .02], [1.0, .8, 5.2, 0], [.95, .95], [.85, 1.0], 40],
        [1012, .9, [-.7, .9, 3.6, -.02], [-.95, 1.05, 3.1, 0], [-1.05, 1.1], [-1.1, 1.2], 36],
      ],
      song: { beats: [[0, 0], [1140, 19]] },
    },
  },
};
