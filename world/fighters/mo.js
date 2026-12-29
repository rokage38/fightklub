/* Mo. Drawn, see art/mo.json. Drives the V Class, has been up since the first flight in, and fights like it: open hands, a wide stance, no hurry, and one throw that ends the conversation. Then he looks at his watch. */
export default {
  id: 'mo', name: 'MO', role: 'ON A JOB', tall: 1.732, stats: [2, 5, 4],
  /* what to know about them, in the moves list */
  good: 'Heavy hands, hard to push back, and his power goes straight through a block.', bad: 'Slow. Make him come to you.',
  weight: 1.08, mass: 1.2, might: .85, stride: 1.35,
  /* he pulls his collar straight, cracks his neck and his eyes go red, like somebody who has met the 5 AM from Dubai every day this week. A block doesn't stop any of it */
  power: { name: 'RED EYE', secs: 7, through: 1, dmg: 1.12, colour: '#ff2f3d', pose: 'roar' },
  special: { name: 'AIRPORT RUN', by: [['jab', { dmg: 3, hold: 8 }], ['cross', { dmg: 4, rate: 1.2 }], ['knee', { dmg: 4, rate: 1.2 }], ['hook', { dmg: 4, rate: 1.2 }], ['upper', { dmg: 4, rate: 1.2 }], ['lunge', { dmg: 9, end: 'floor' }]] },
  code: 'LGHLL',
  call: 'DLUURD',
  grabs: { f: ['MOVE ALONG', 'lunge'], u: ['DEPARTURES', 'upper'], d: ['ARRIVALS', 'sweep'] },
  combos: {
    'L L L': ['cross'], 'L L L H': ['kick', { end: 'floor', name: 'NO STOPPING' }], 'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'TAKE OFF' }], 'L dL': ['low'], 'L dL H': ['upper', { end: 'launch', name: 'MIND YOUR HEAD' }],
    'fL L': ['hook'], 'fL L H': ['kick', { end: 'push', name: 'EXCESS BAGGAGE' }], 'L L fH': ['lunge', { end: 'push', name: 'SLIDING DOOR' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'KERB WEIGHT' }],
  },
  /* has hold of the collar, turns in under them, and over his back they go. He is already looking at the time */
  toss: {
    start: 22, end: 108, pace: [[22, 1], [30, 1.1], [38, .9], [44, .75], [51, .95], [58, 1], [70, 1.5], [80, 1.1], [96, 1.8]], ev: [[27, 'grab'], [46, 'swing'], [53, 'swing'], [58, 'slam']], free: [58, 99], behind: [[41, 53]],
    keys: [[27, .92, 1.42, 'reel', 'collar', 0], [32, .84, 1.42, 'reel', 'collar', 0], [38, .52, 1.42, 'reel', 'collar', -6], [41, .3, 1.36, 'reel', 'collar', -16], [44, .02, 1.22, 'curl', 'waist', 58], [48, .12, 1.4, 'curl', 'waist', 50], [51, .38, 1.62, 'curl', 'waist', 22], [53, .92, 1.42, 'curl', 'waist', -15], [55, 1.3, .85, 'curl', 'waist', -42], [57, 1.5, .42, 'flat', 'waist', -10], [58, 1.55, .256, 'flat', 'waist', 0], [112, 1.55, .256, 'flat', 'waist', 0]],
    pics: [20, 22, 24, 26, 28, 30, 32, 38, 44, 51, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 82, 86, 90, 94, 98, 101, 103, 105, 107, 109],
  },
  kneel: 23,
  /* only here if the drawings can't be: collar, neck, eyes, one shoulder through the lot of them, and the time */
  ending: {
    name: 'WAITING TIME', len: 560, calm: 1, pivot: .85,
    a: [[0, 'idle', 0, 1], [30, 'roar', 0, .8], [190, 'lunge', 0, .5], [214, 'lunge', 3, .9], [232, 'lunge', 5, .25], [300, 'lunge', 8, .8], [330, 'toss', 19, .5], [400, 'toss', 23, .18], [500, 'toss', 27, .7]],
    v: [[0, 'daze', 0, 1], [120, 'daze', 0, .6], [214, 'hit', 1, .3], [226, 'down', 1, .3], [262, 'down', 'land', .8]],
    ax: [[0, 0, 0], [190, 0, 0], [214, .5, 0], [560, .7, 0]], vx: [[0, 1.4, 0], [214, 1.3, 0], [226, 1.5, 0], [246, 2.7, .7], [262, 3.3, 0], [560, 3.4, 0]], vr: [[0, 0], [226, 0], [240, -.5], [256, -.6], [262, 0], [560, 0]],
    ev: [[40, 'breath'], [90, 'beat'], [120, 'beat'], [150, 'beat'], [196, 'whip', .4], [221, 'blast', 1.2, 1.3], [222, 'kick', 1.2, 1.3], [262, 'crash', 3.3, 0], [300, 'cheer', 0], [410, 'tap', .2], [440, 'tap', .2], [500, 'roar']],
    shots: [
      [0, .9, [.7, 1.1, 3.7, 0], [.55, 1.2, 3.2, .01], [.6, 1.08], [.4, 1.2], 36],
      [90, .8, [.3, 1.5, 1.9, .03], [.2, 1.55, 1.35, .04], [.05, 1.5], [.03, 1.55], 34],
      [186, .7, [.6, .8, 3.4, -.05], [1.0, .9, 3.0, -.03], [.7, 1.1], [1.0, 1.15], 38],
      [240, .7, [1.4, .7, 4.8, -.03], [2.0, .6, 4.5, 0], [1.6, 1.0], [2.2, .7], 40],
      [330, .85, [1.1, 1.3, 3.0, .02], [.8, 1.4, 2.2, 0], [.75, 1.2], [.65, 1.3], 34],
    ],
    /* the way it is played when the drawings are here (img/reels/mo-g.reel, out of one film, two and a half ticks to every picture of it, so that his song stays where it was laid on the film).
       An eye like an alloy wheel, a road with nothing on it but the flight board, the key, and then every car he has ever driven to an airport. It ends in the road, in what is left of it, and he has somewhere to be */
    drawn: {
      len: 1440, place: 'mo', mid: .5, calm: 0, vr: null,
      part: 'g', holes: {}, stand: {
        back: { pose: 'hit', size: 1.45, pick: [.5, 1] }, up: { pose: 'fold', size: 1.15, flip: 1, turn: [0, .3], wash: 'rgba(20,34,70,.3)' }, ram: { pose: 'fold', size: 1.15, flip: 1, turn: [0, .15], wash: 'rgba(190,30,40,.25)' }, side: { pose: 'fly', size: 1.15, flip: 1, wash: 'rgba(20,34,70,.25)' },
        air: { pose: 'fly', size: 1.2, turn: [0, .25], wash: 'rgba(20,34,70,.3)' }, top: { pose: 'fold', size: 1.3, turn: [0, .6], wash: 'rgba(120,24,34,.3)' }, crater: { pose: 'lie', size: 1.5, wash: 'rgba(40,20,30,.35)' } },
      reel: { to: 1207, cuts: [
        ['eyes', 82, 'g', {}], ['wheel', 73, 'g', {}], ['road', 192, 'g', {}], ['moon', 120, 'g', {}], ['sign', 118, 'g', {}], ['tunnel', 95, 'g', { black: 80 }], ['back', 65, 'g', {}], ['key', 77, 'g', {}],
        ['up', 38, 'g', { quake: [[0, 0], [.7, .004], [1, .03]] }], ['ram', 24, 'g', { from: .25, struck: 1, time: [[0, 0], [.5, .8], [1, 1]], quake: [[0, .08], [1, .02]], lines: [[0, .8], [1, .2]] }], ['side', 18, 'g', { time: [[0, 0], [1, 1]], quake: [[0, .02], [1, .05]], lines: [[0, 0], [1, .7]] }],
        ['sky', 28, 'v', { struck: 1, rate: 2, spin: 1.1, quake: [[0, .08], [1, .01]], lines: [[0, .9], [1, .3]] }], ['air', 18, 'g', { time: [[0, 0], [1, 1]], quake: [[0, .01], [1, .05]] }], ['streak', 19, 'g', { time: [[0, 0], [1, 1]], quake: [[0, .06], [1, .03]] }], ['top', 33, 'g', { time: [[0, 0], [1, 1]], look: [[0, 1, .5, .5], [1, 1.35, .5, .4]], quake: [[0, .01], [1, .05]], lines: [[0, 0], [1, .8]] }],
        ['crater', 117, 'g', { struck: 1, rate: .79, quake: [[0, .11], [.25, .03], [.6, .004], [1, 0]] }], ['watch', 90, 'g', { look: [[0, 1, .5, .66], [1, 1.04, .5, .66]] }],
      ].map(([shot, ticks, who, o]) => ({ part: who, by: who === 'v' ? 'v' : 0, shot, for: ticks, push: .02, ...o })) },
      face: { a: [[0, 1]], v: [[0, 1]] },
      a: [[0, 'toss', 23, 0], [1207, 'toss', 23, .06], [1330, 'toss', 26, .3], [1360, 'idle', 0, 1]], v: [[0, 'down', 'lie', 0]],
      ax: [[0, -.35, 0], [1440, -.35, 0]], vx: [[0, 1.5, 0], [1440, 1.5, 0]],
      ev: [[10, 'beat'], [40, 'beat'], [60, 'draw', 0], [84, 'swoosh', 0], [150, 'deep', 'suck', 1], [170, 'swoosh', -3], [230, 'swoosh', 3], [290, 'swoosh', -3], [350, 'breath'], [470, 'plate', 0], [520, 'tick', 1, 0], [560, 'tick', 1, 0], [590, 'swoosh', 0], [636, 'swoosh', 2], [668, 'quiet'], [700, 'step', 0], [730, 'step', 0], [790, 'flint', 0], [826, 'swoosh', 1], [860, 'crash', 1, 0], [884, 'swoosh', 2], [902, 'crash', 1, 0], [930, 'swoosh', 2], [950, 'crash', 1, 0], [968, 'swoosh', 0], [1000, 'doom', 1, 1], [1003, 'crash', 1.5, 0], [1060, 'cheer', 0], [1130, 'tick', 1.4, 0], [1150, 'tick', 1.4, 0], [1170, 'tick', 1.4, 0], [1260, 'tap', .2], [1300, 'cheer', 0], [1366, 'roar']],
      shots: [
        [0, 1, [.7, 1.1, 3.7, 0], [.6, 1.12, 3.3, .01], [.52, 1.08], [.5, 1.1], 36],
        [1207, .9, [.9, .6, 4.4, .02], [.75, .8, 4.0, 0], [.7, .85], [.5, .95], 38],
        [1330, .9, [-.1, 1.2, 3.2, -.03], [-.2, 1.3, 2.8, 0], [-.3, 1.2], [-.32, 1.3], 36],
      ],
      song: { beats: [[0, 0], [1440, 24]] },
    },
  },
};
