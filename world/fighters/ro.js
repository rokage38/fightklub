/* Ro. Drawn, see art/ro.json. Wing chun: open hands, no hurry, straight down the middle. He hardly moves his feet, and then the punches come one on top of another. */
/* THE ROLLING PUNCH: one light punch, a palm, and from the third press on his arms go round and round for as long as he is tapped. auto: two more come by themselves for every press.
   A kick out of the middle of it ends it on the floor. ROLL[n] is punch number n + 3.
   x: every blow of a chain takes less than the one before (sim.js), and a long run of small ones would come to nothing. This gives it back, so that each of these takes the same */
const ROLL = ['rollA', 'rollB', 'rollC', 'rollD', 'rollA', 'rollB', 'rollC', 'rollD'], L = n => Array(n).fill('L').join(' '), even = (n, k) => Math.round(k / Math.max(.12, 1 - .13 * (n - 1)) * 100) / 100;
const rolling = Object.fromEntries(ROLL.flatMap((mv, i) => [[L(i + 3), [mv, { x: even(i + 3, .62), ...(i % 3 < 2 ? { auto: 1 } : {}), ...(i % 3 ? {} : { rush: 1 }) }]], [L(i + 3) + ' H', ['kick', { end: 'floor', x: even(i + 4, .7), name: 'OUT THE DOOR', ...(i !== 2 ? { same: 1 } : {}) }]]]));
/* when each punch of ONE INCH lands and how high: slower than you would think to begin with, and by the end too fast to count */
const BLOWS = []; for (let t = 29, n = 0, gap = 13; t < 205; t += gap, n++) { BLOWS.push([Math.round(t), 1.38 + .07 * ((n * 5) % 4) / 3]); gap = Math.max(4.2, gap * .9); }
export default {
  id: 'ro', name: 'RO', role: 'THE GRANDMASTER', tall: 1.714, stats: [3, 5, 3],
  /* how long his blows take, and how hard he is to knock about. 1 is the middle */
  /* what to know about them, in the moves list */
  good: 'Hits hard, and lifts a leg out of the way of low kicks. Kick low twice and the second one lands.', bad: 'Short arms, and has to get close.',
  weight: .95, mass: .95, might: .85,
  /* a kick at the legs meets the one he is standing on, and the other is up out of the way */
  lift: { pics: [['knee', 1], ['knee', 2], ['knee', 2], ['knee', 3], ['knee', 2], ['knee', 7], ['knee', 8]], then: ['knee', { from: 2, at: 'mid', dmg: 6, name: 'MY TURN' }], rest: 55 },
  /* roll: with it on, the first light punch goes straight into the rolling punch */
  power: { name: 'I WANT TEN', secs: 7, speed: 1.35, dmg: 1.2, colour: '#7fb8ff', pose: 'roar', roll: ['rollA', L(3)] },
  special: { name: 'CHAIN REACTION', by: [['rollA', { dmg: 2 }], ['rollB', { dmg: 2 }], ['rollC', { dmg: 2 }], ['rollD', { dmg: 2 }], ['rollA', { dmg: 2 }], ['rollB', { dmg: 2 }], ['hook', { dmg: 4, rate: 1.2 }], ['kick', { dmg: 11, end: 'floor' }]] },
  code: 'GLHLL',
  /* two endings, so two codes: the first arrow picks one */
  call: 'LLDURU', call2: 'RRLRLR',
  grabs: { f: ['OPEN HAND', 'cross'], u: ['RISING FIST', 'upper'], d: ['SIT DOWN', 'knee'] },
  combos: {
    ...rolling, [L(11)]: ['cross', { end: 'push', shove: 1.3, x: even(11, 1), name: 'ROLLING PUNCH' }],
    'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'SPILT TEA' }], 'L dL': ['low'], 'L dL H': ['kick', { end: 'floor', name: 'WOODEN MAN' }],
    'fL L': ['hook'], 'fL L H': ['teep', { end: 'push', name: 'KEEP YOUR DISTANCE' }], 'L L fH': ['lunge', { end: 'push', name: 'CENTRE LINE' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'STRAIGHT ANSWER' }],
  },
  /* takes the arm, turns under it, and they go over his shoulder. pics: the pictures of clip T */
  toss: {
    start: 14, end: 58, pace: [[14, .9], [22, .5], [30, .6], [38, .9], [48, 1.2]], ev: [[21, 'grab'], [33, 'swing'], [40, 'slam']],
    keys: [[20, .76, 1.44, 'hang', 'hand', 0], [22, .68, 1.42, 'hang', 'hand', 0], [24, .52, 1.4, 'hang', 'hand', 4], [26, .46, 1.36, 'hang', 'hand', 8], [28, .42, 1.2, 'hang', 'hand', 12], [29, .42, 1.18, 'hang', 'hand', 14], [30, .74, 1.02, 'curl', 'waist', 14], [32, .6, 1.3, 'curl', 'waist', 52], [34, .58, 1.58, 'curl', 'waist', 98], [36, .86, 1.56, 'curl', 'waist', 150], [38, 1.14, 1.02, 'curl', 'waist', 200], [39, 1.3, .6, 'flat', 'waist', -28], [40, 1.36, .147, 'flat', 'waist', 0], [70, 1.36, .147, 'flat', 'waist', 0]],
    over: [[20, 22, [[.5, 1.4, .78, 1.45, .09]]], [24, 30, [[.3, 1.3, .5, 1.35, .09]]]], grip: .1,
    pics: Array.from({ length: 23 }, (_, i) => 14 + i * 2)
  },
  /* which picture of 'down' has him on one knee */
  bent: ['down', 0],
  kneel: 23,
  /* the other one throws a last punch and never finishes it: time stops, the arena turns into its own blueprint and comes apart, and one light touch sends them down through three floors.
     A hand closes, everything is back where it was, and he bows. ruin: what engine/demolish.js does when. art/ro-fin: touch, fist and bow */
  ending: {
name: 'DEMOLITION', len: 700, art: 'ro-fin', quake: [548, 562, .09],
    ruin: { x: 0, to: 550, r: [[40, 0], [96, 12, 1.6]], e: [[92, 0], [186, 1], [508, 1], [548, 0, 2.2]], ink: [[52, 0], [58, 1], [268, 1], [282, 0]], drop: [[288, 0], [330, 9, 2], [507, 9], [508, 0]], touch: [232, 1.05, 1.32], fall: [332, 458] }, pivot: .85, vr: [[290, 0], [314, -.35], [331, -.9], [332, -1.1], [371, -2.4], [408, -4.2], [446, -5.9], [458, -6.6], [459, 0], [700, 0]],
    a: [[0, 'idle', 0, 1], [188, 'touch', 0, .24], [262, 'touch', 9, .3], [282, 'idle', 0, 1], [462, 'fist', 0, .55], [560, 'fist', 12, 0], [592, 'bow', 0, .55]],
    v: [[0, 'daze', 0, 1], [16, 'cross', 0, 1.1], [36, 'cross', 'hit', 0], [270, 'hit', 1, .2], [290, 'down', 1, .22], [332, 'down', 2, .1], [536, 'down', 3, .1], [548, 'down', 'land', .8]],
    ax: [[0, 0, 0], [186, 0, 0], [226, .02, 0], [270, .02, 0], [290, -.25, 0], [700, -.25, 0]], vx: [[0, 1.75, 0], [16, 1.7, 0], [36, 1.45, 0], [270, 1.45, 0], [290, 1.6, 0], [300, 1.6, -.4], [314, 1.6, -2.2], [331, 1.6, -6.5], [332, 0, -12.6], [371, 0, -19], [408, 0, -25], [446, 0, -31], [458, 0, -33.4], [459, 1.3, -40], [535, 1.5, -40], [536, 1.5, 3.6], [548, 1.7, 0], [700, 1.75, 0]],
    ev: [[18, 'swoosh', 1.4], [38, 'stop', 0], [100, 'crack', .7], [118, 'crack', .8], [134, 'crack', .75], [150, 'crack', .9], [168, 'crack', 1], [230, 'touch', 1], [288, 'crack', .6], [292, 'swoosh', 1.4], [371, 'floor', 0], [408, 'floor', 1], [446, 'floor', 2], [506, 'touch', 0], [512, 'crack', 1.2], [522, 'crack', 1.3], [532, 'crack', 1.4], [540, 'back', 0], [548, 'crash', 1.7, 0], [612, 'cheer', 1], [640, 'roar']],
    shots: [
      [0, .8, [.75, 1.2, 4.1, 0], [.75, 1.2, 3.9, 0], [.72, 1.1], [.72, 1.1], 38],
      [37, .9, [.75, 1.2, 3.9, 0], [.75, 1.2, 3.9, 0], [.72, 1.1], [.72, 1.1], 38],
      [92, .8, [.75, 1.2, 3.9, 0], [.75, 1.35, 5.6, .03], [.72, 1.1], [.72, 1.1], 38],
      [190, .75, [1.35, 1.35, 2.5, -.03], [1.15, 1.35, 2.1, -.02], [.85, 1.3], [.95, 1.31], 32],
      [264, .75, [.8, 1.1, 4.2, .03], [.85, .7, 4.6, .05], [.8, 1.0], [.95, .6], 40],
      [332, .95, [.5, .7, 4.3, .08], [-.4, .5, 3.9, -.08], [0, .75], [0, .75], 44],
      [458, .75, [.7, 1.45, 2.4, -.04], [.5, 1.5, 1.9, -.02], [.05, 1.38], [.05, 1.42], 34],
      [506, .7, [.75, 1.2, 3.9, 0], [.75, 1.2, 3.9, 0], [.72, 1.1], [.72, 1.1], 38],
      [550, .7, [1.0, .5, 4.2, .05], [1.05, .45, 4.0, .03], [.75, .85], [.75, .82], 42],
      [592, .8, [.5, 1.0, 3.8, -.03], [.3, 1.05, 3.4, 0], [.3, 1.0], [.2, 1.02], 36],
    ]
  },
  /* ONE INCH. The rolling punch, faster and faster, and it stops dead with his knuckles an inch off their nose. Silence. One lamp. An open hand closes, moves an inch, and nothing happens at all.
     He puts his hands together and bows, and then it arrives: they leave, and the car they meet is a write-off. art/ro-fin: fists, storm, reach, inch, close */
  ending2: {
    name: 'ONE INCH', len: 790, front: 5.4, art: 'ro-fin',
    /* everybody is drawn falling at a height of their own: this puts each of them in the dent in the car */
    lift: { from: 486, to: 560, pun: -.4, gus: -.34, yas: .16, aram: .09, hass: -.58, bk: -.34, ahmz: -.26, scribz: .16 }, pivot: .85,
    dark: [[0, 0], [214, 0], [250, .9], [462, .9], [466, 0]], lit: [[0, 1]], fade: [[0, 1]],
    a: [[0, 'fists', 0, .8], [26, 'storm', 0, .9], [58, 'storm', 13, 1.35], [76, 'storm', 23, 1.6], [112, 'storm', 23, 1.8], [144, 'storm', 23, 1.9], [175, 'storm', 23, 1.9], [207, 'storm', 48, 0], [262, 'reach', 0, .42], [336, 'inch', 0, 0], [348, 'inch', 1, 1.6], [354, 'inch', 5, .05], [398, 'inch', 12, .6], [414, 'close', 1, .6], [440, 'close', 7, 0], [560, 'close', 8, .45], [600, 'close', 13, .4], [640, 'idle', 0, 1]],
    v: [[0, 'daze', 0, 1], ...BLOWS.map(([t], i) => [t, 'hit', [1, 3, 2, 4, 1, 2][i % 6], .5]), [207, 'hit', 1, 0], [226, 'hit', 4, .35], [262, 'idle', 0, .5], [354, 'idle', 6, 0], [466, 'down', 1, .3], [486, 'down', 6, 0], [560, 'down', 7, 0], [574, 'down', 'land', .8]],
    ax: [[0, 0, 0], [26, 0, 0], [207, .3, 0], [790, .3, 0]],
    vx: [[0, 1.1, 0], [29, .9, 0], [205, 1.14, 0], [213, 1.27, 0], [240, 1.25, 0], [354, 1.25, 0], [358, 1.28, 0], [465.9, 1.28, 0], [466, 1.3, .1], [476, 2.4, .6], [486, 3.3, .62], [560, 3.3, .56], [574, 3.36, 0], [790, 3.36, 0]],
    vr: [[0, 0], [466, 0], [476, -.35], [486, -.2], [560, -.15], [574, 0], [790, 0]],
    ev: [[16, 'hey', 0], ...BLOWS.map(([t, y]) => [t, 'jab', 1.05 + t * .0014, y]), [208, 'quiet', 0], [209, 'swoosh', 1.2], [268, 'beat'], [296, 'beat'], [324, 'beat'], [352, 'touch', 1.2, 1.42], [392, 'beat'], [426, 'clap', 0], [448, 'breath'],
      [466, 'bang', 1.3, 1.35], [486, 'car', 3.3, .9], [574, 'body', 3.3, .2], [600, 'cheer', 1], [664, 'roar']],
    shots: [
      [0, .9, [.75, 1.2, 3.7, 0], [.75, 1.22, 3.3, .01], [.62, 1.12], [.62, 1.15], 36],
      [52, .95, [.2, 1.0, 2.9, .05], [.4, 1.05, 2.6, .07], [.7, 1.2], [.75, 1.25], 38],
      [110, 1, [1.5, 1.35, 2.7, -.06], [1.3, 1.35, 2.3, -.04], [.8, 1.28], [.85, 1.3], 36],
      [162, 1, [.75, 1.25, 3.0, .02], [.85, 1.4, 1.9, .05], [.75, 1.25], [.95, 1.42], 36],
      [206, .55, [.9, 1.42, 2.35, .03], [.95, 1.45, 1.9, .02], [.88, 1.4], [.95, 1.43], 32],
      [246, .8, [.8, 1.0, 4.6, 0], [.8, 1.05, 4.2, 0], [.8, 1.05], [.8, 1.08], 38],
      [290, .7, [.75, 1.42, 1.9, -.03], [.9, 1.44, 1.45, -.02], [.8, 1.42], [.92, 1.44], 34],
      [346, .35, [1.0, 1.42, 1.4, -.02], [1.0, 1.42, 1.35, -.02], [.98, 1.43], [1.0, 1.43], 34],
      [362, .8, [.8, 1.05, 4.2, 0], [.8, 1.1, 3.6, 0], [.8, 1.08], [.8, 1.1], 38],
      [464, .4, [-.3, .7, 3.4, .05], [.3, .7, 3.6, .06], [1.0, 1.05], [1.9, 1.0], 42],
      [486, .55, [2.9, .85, 3.4, -.05], [3.0, .9, 3.0, -.03], [3.1, .8], [3.2, .8], 40],
      [545, .9, [2.2, .8, 4.6, .03], [1.9, 1.0, 4.4, 0], [2.2, .85], [1.8, .95], 40],
      [650, .85, [.9, 1.2, 3.6, -.02], [.7, 1.3, 2.9, 0], [.55, 1.15], [.45, 1.25], 36],
    ],
    /* the way it is played when the drawings are here (img/reels/ro-f.reel): the rain stops in the air, his fists go off on the drums, one of them stops an inch away, and the inch blows the yard dry. The street picks up where they went through the wall */
    drawn: {
      len: 1180, front: 3.4, lift: null, dark: null, lit: null, fade: null, vr: null,
      reel: { to: 1028, cuts: [['rain', 157, 0, { rate: .92 }], ['palm', 151, 0, { rate: .87 }], ['chain', 152, 0, { rate: 1.08 }], ['lift', 76, 0, { rate: 1.05 }], ['inch', 113, 0, { rate: .92, push: .1 }], ['land', 152, 0, { rate: .96 }], ['crater', 76, 'v', { rate: 1.2, push: 0, pull: .25, spin: .12 }], ['bow', 151, 0, { rate: .9 }]].map(([shot, ticks, by, o]) => ({ part: by || 'f', by, shot, for: ticks, push: .03, ...o })) },
      a: [[0, 'bow', 0, 0], [1040, 'bow', 0, .55]], v: [[0, 'down', 'lie', 0]],
      ax: [[0, 0, 0], [1180, 0, 0]], vx: [[0, 2.5, 0], [1180, 2.5, 0]],
      ev: [[8, 'hey', 0], [79, 'touch', 0], [84, 'beat'], [160, 'swoosh', 1], [198, 'whip', 0], [216, 'gust', .6, 1.2], [262, 'step', 0, 1], [303, 'breath'],
        ...Array.from({ length: 16 }, (_, i) => [308 + i * 9.5, i % 4 ? 'jab' : 'hard', 1, 1.35]), [462, 'body', 1.2, 1.2], [481, 'jab', 1.2, 1.3], [495, 'hard', 1.2, 1.3], [514, 'jab', 1.2, 1.3],
        [536, 'hush', .12], [538, 'quiet', 0], [560, 'beat'], [598, 'beat'], [630, 'beat'], [648, 'hush', 1], [649, 'bang', 1, 1.3], [737, 'crack', 1.2], [738, 'crash', 2.4, 0], [801, 'slam', 2.4], [880, 'breath'], [950, 'cheer', 0], [990, 'pit', 2.5], [1050, 'hey', 0], [1090, 'roar']],
      shots: [
        [0, 1, [.75, 1.2, 3.7, 0], [.75, 1.2, 3.7, 0], [.6, 1.1], [.6, 1.1], 36],
        [1028, .9, [2.9, .5, 3.6, .04], [2.0, .8, 4.3, .02], [1.9, .5], [1.2, .85], 40],
        [1096, .9, [.6, 1.0, 4.2, -.03], [.4, 1.15, 3.4, 0], [.7, .95], [.4, 1.05], 38],
      ],
      song: { beats: [[0, 0], [1180, 19.667]] },
    },
  },
};
