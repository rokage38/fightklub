/* Ro. Drawn, see art/ro.json. Wing chun: open hands, no hurry, straight down the middle. He hardly moves his feet, and then the punches come one on top of another. */
/* THE ROLLING PUNCH: one light punch, a palm, and from the third press on his arms go round and round for as long as he is tapped. auto: two more come by themselves for every press.
   A kick out of the middle of it ends it on the floor. ROLL[n] is punch number n + 3.
   x: every blow of a chain takes less than the one before (sim.js), and a long run of small ones would come to nothing. This gives it back, so that each of these takes the same */
const ROLL = ['rollA', 'rollB', 'rollC', 'rollD', 'rollA', 'rollB', 'rollC', 'rollD'], L = n => Array(n).fill('L').join(' '), even = (n, k) => Math.round(k / Math.max(.12, 1 - .13 * (n - 1)) * 100) / 100;
const rolling = Object.fromEntries(ROLL.flatMap((mv, i) => [[L(i + 3), [mv, { x: even(i + 3, .8), ...(i % 3 < 2 ? { auto: 1 } : {}), ...(i % 3 ? {} : { rush: 1 }) }]], [L(i + 3) + ' H', ['kick', { end: 'floor', x: even(i + 4, .7), name: 'OUT THE DOOR', ...(i !== 2 ? { same: 1 } : {}) }]]]));
/* when each punch of ONE INCH lands and how high: slower than you would think to begin with, and by the end too fast to count */
const BLOWS = []; for (let t = 29, n = 0, gap = 13; t < 205; t += gap, n++) { BLOWS.push([Math.round(t), 1.38 + .07 * ((n * 5) % 4) / 3]); gap = Math.max(4.2, gap * .9); }
export default {
  id: 'ro', name: 'RO', role: 'THE GRANDMASTER', tall: 1.714, stats: [3, 5, 3],
  /* how long his blows take, and how hard he is to knock about. 1 is the middle */
  /* what to know about them, in the moves list */
  good: 'Forward and punch slaps a guard down. Block one, then press punch while you hold back: the next hit is turned away and he hits back.', bad: 'Short arms. Duck the slap, and when both hands go out for nothing, get a hit in. Kick low twice and the second one lands.',
  weight: .95, mass: .95, might: .82,
  /* a kick at the legs meets the one he is standing on, and the other is up out of the way */
  lift: { pics: [['knee', 1], ['knee', 2], ['knee', 2], ['knee', 3], ['knee', 2], ['knee', 7], ['knee', 8]], then: ['knee', { from: 2, at: 'mid', dmg: 6, name: 'MY TURN' }], rest: 55 },
  /* roll: with it on, the first light punch goes straight into the rolling punch */
  power: { name: 'I WANT TEN', secs: 7, speed: 1.35, dmg: 1.2, colour: '#7fb8ff', pose: 'roar', roll: ['rollA', L(3)] },
  /* inv: his arm is the shortest and he has to run in for it, so he can't be kicked out of it for the first 20 ticks instead of 12 */
  special: { name: 'CHAIN REACTION', inv: 20, by: [['rollA', { dmg: 2 }], ['rollB', { dmg: 2 }], ['rollC', { dmg: 2 }], ['rollD', { dmg: 2 }], ['rollA', { dmg: 2 }], ['rollB', { dmg: 2 }], ['hook', { dmg: 4, rate: 1.2 }], ['kick', { dmg: 11, end: 'floor' }]] },
  /* no drawings of their own: put together from his guard, his throw and the rolling punch.
     trap, forward and punch: one hand slaps the guard down, the other is through it in the same beat. pry: how long before it opens a guard again. pried: how much of the blow is left when it had to
     stick, back and punch: both hands out, feeling for an arm. feel: from which tick, and up to which picture, a blow at his head or body is turned away, and reply comes out by itself. They stay out for as long as he keeps stepping back, up to hold ticks. After that he is open for the rest of it */
  made: {
    trap: { pics: [['jab', 0], ['block', 0], ['block', 0], ['rollC', 1], ['rollC', 1], ['jab', 5], ['jab', 6], ['jab', 7]], move: { fps: 26, y: 1.42, dmg: 4, step: 1.8, tip: .766, hit: [3, 4], chain: 6, kind: 'mid', pry: 150, pried: 1 } },
    stick: { pics: [['toss', 1], ['toss', 2], ['hook', 0], ['hook', 1], ['toss', 2], ['toss', 0], ['block', 6], ['block', 5], ['block', 6], ['jab', 0]], move: { fps: 12, feel: [2, 4.2], hold: 45 } },
    reply: { pics: [['block', 0], ['toss', 5], ['rollA', 1], ['rollA', 1], ['jab', 5], ['jab', 6], ['jab', 7]], move: { fps: 26, y: 1.42, dmg: 7, step: 1.8, tip: .75, hit: [2, 3], chain: 5, kind: 'mid' } },
  },
  code: 'GLHLL',
  call: 'RRLRLR',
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
  /* put away since 31 December: ONE INCH is a film and this one never was. Nothing reads `spare`. To bring it back, call it ending2 and give him call2: 'LLDURU'.
     The other one throws a last punch and never finishes it: time stops, the arena turns into its own blueprint and comes apart, and one light touch sends them down through three floors.
     A hand closes, everything is back where it was, and he bows. ruin: what engine/demolish.js does when. art/ro-fin: touch, fist and bow */
  spare: {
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
  ending: {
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
    /* the way it is played when the drawings are here (img/reels). The rain stops in the air, the punches come faster and faster, and then everything goes: the song, the colour, the air. Two seconds of one fist an inch away, and all of it comes back at once. The street picks up where they came down.
       shot, ticks, whose drawings and which (rf: Ro's here, ra: Ro's special, v: the other one's), and what the camera does */
    drawn: {
      part: 'gk', holes: { chain: 'top', inch: 'top' }, stand: { lift: { pose: 'hit', size: 425, wash: 'rgba(18,40,66,.28)' }, land: { pose: 'fold', size: 195, turn: [.1, .7], wash: 'rgba(18,40,66,.34)' } },
      len: 1250, place: 'ro', mid: .9, lay: [.79, .325, .95], front: 3.4, lift: null, dark: null, lit: null, fade: null, vr: null,
      reel: { to: 1063, cuts: [
        ['rain', 134, 'rf', { time: [[0, 0], [.55, .5], [1, 1]], look: [[0, 1, .5, .5], [.45, 1.08, .5, .45], [1, 1.75, .47, .34]], bars: [[0, 0], [1, .05]] }],
        ['palm', 56, 'rf', { to: .12, time: [[0, 0], [1, 1]], look: [[0, 1.6, .28, .36], [1, 1.2, .4, .42]], bars: [[0, .05]] }],
        ['rush', 42, 'va', { time: [[0, 0], [1, 1]], look: [[0, 1, .5, .4], [1, 1.7, .5, .34]], quake: [[0, .004], [1, .02]], lines: [[0, .1], [1, .5]], bars: [[0, .05]] }],
        ['fist', 18, 'va', { to: .34, time: [[0, 0], [1, 1]], look: [[0, 1.1, .5, .4], [1, 1.45, .5, .4]], quake: [[0, .02]], lines: [[0, .5]], bars: [[0, .05]] }],
        ['palm', 26, 'rf', { to: .12, time: [[0, 0], [1, 1]], look: [[0, 3.1, .63, .42], [.2, 2.5, .6, .4], [1, 2.2, .52, .38]], blur: [[0, .09], [.3, 0]], quake: [[0, .06], [.5, 0]], bars: [[0, .05]] }],
        ['nose', 28, 'vn', { flip: 1, time: [[0, 0], [1, .8]], look: [[0, 1.7, .62, .4], [1, 1.35, .6, .42]], quake: [[0, .03], [.5, 0]], bars: [[0, .05]] }],
        ['stomp', 38, 'ra', { to: .55, time: [[0, 0], [.28, .4], [1, 1]], look: [[0, 1, .5, .5], [.28, 1.5, .5, .8], [1, 1.1, .5, .6]], quake: [[0, 0], [.27, 0], [.28, .06], [.8, 0]], blur: [[0, 0], [.27, 0], [.28, .06], [.5, 0]] }],
        /* the chain, on the drums, and then twice as fast, and then faster than that */
        ['chain', 19, 'rf', { from: .06, look: [[0, 1.55, .72, .45], [1, 1.75, .72, .45]], lines: [[0, .4], [1, .2]], quake: [[0, .025], [1, 0]] }],
        ['lift', 19, 'rf', { to: .5, look: [[0, 1.35, .55, .5], [1, 1.5, .57, .48]], lines: [[0, .4], [1, .2]], quake: [[0, .025], [1, 0]] }],
        ['chain', 19, 'rf', { from: .3, look: [[0, 1.7, .72, .45], [1, 1.95, .72, .45]], lines: [[0, .5], [1, .3]], quake: [[0, .03], [1, 0]] }],
        ['hit', 19, 'v', { time: [[0, .1], [.3, 1]], look: [[0, 1.3, .4, .45], [1, 1.1, .45, .45]], quake: [[0, .04], [1, .006]], lines: [[0, .6], [1, .2]] }],
        ['chain', 10, 'rf', { from: .5, look: [[0, 1.6, .66, .48], [1, 1.9, .68, .48]], lines: [[0, .6]], quake: [[0, .035], [1, .01]] }],
        ['lift', 9, 'rf', { from: .1, to: .5, look: [[0, 1.8, .6, .42], [1, 2, .6, .42]], lines: [[0, .6]], quake: [[0, .035], [1, .01]] }],
        ['chain', 10, 'rf', { from: .16, look: [[0, 2.6, .56, .27], [1, 2.9, .56, .27]], lines: [[0, .6]], quake: [[0, .03], [1, .02]] }],
        ['hit', 9, 'v', { flip: 1, time: [[0, .1], [.4, 1]], look: [[0, 1.5, .45, .45], [1, 1.3, .45, .45]], lines: [[0, .7]], quake: [[0, .05], [1, .02]] }],
        ['chain', 7, 'rf', { from: .4, look: [[0, 1.7, .7, .5], [1, 2, .72, .5]], lines: [[0, .8]], quake: [[0, .04]], blur: [[0, .04], [1, 0]] }],
        ['fist', 6, 'ra', { from: .15, time: [[0, 0], [1, .5]], lines: [[0, .8]], quake: [[0, .04]] }],
        ['lift', 6, 'rf', { from: .2, to: .5, look: [[0, 2.2, .62, .4], [1, 2.4, .62, .4]], lines: [[0, .8]], quake: [[0, .05]] }],
        ['hit', 6, 'v', { from: .3, look: [[0, 1.7, .5, .45], [1, 1.5, .5, .45]], lines: [[0, .9]], quake: [[0, .06]] }],
        ['chain', 6, 'rf', { from: .62, look: [[0, 1.8, .74, .5], [1, 2, .74, .5]], lines: [[0, .9]], quake: [[0, .05]], blur: [[0, .05], [1, 0]] }],
        ['hit', 6, 'v', { flip: 1, from: .4, look: [[0, 2, .5, .45], [1, 1.8, .5, .45]], lines: [[0, 1]], quake: [[0, .07]] }],
        ['lift', 39, 'rf', { from: .5, struck: 1, stand: { pose: 'fold', size: 425, turn: [.05, .3], y: -.03, wash: 'rgba(18,40,66,.28)' }, time: [[0, 0], [.25, .45], [1, .8]], look: [[0, 1.9, .6, .4], [.25, 1.15, .6, .42], [1, 1, .55, .45]], quake: [[0, .07], [.7, 0]], blur: [[0, .07], [.4, 0]], lines: [[0, 1], [1, 0]] }],
        /* nothing at all */
        ['inch', 44, 'rf', { rate: .35, look: [[0, 2.5, .24, .22], [1, 3, .22, .2]], drain: [[0, .2], [1, .75]], dark: [[0, .3], [1, .6]], bars: [[0, .1], [1, .15]] }],
        ['nose', 38, 'vn', { flip: 1, time: [[0, .1], [1, .5]], look: [[0, 1.8, .6, .4], [1, 2.2, .6, .38]], drain: [[0, .8], [1, 1]], dark: [[0, .6], [1, .75]], bars: [[0, .15], [1, .2]], quake: [[0, 0], [1, .004]] }],
        ['inch', 35, 'rf', { from: .6, rate: .35, look: [[0, 2.45, .36, .5], [1, 2.75, .4, .53]], drain: [[0, 1]], dark: [[0, .75], [1, 1]], bars: [[0, .2], [1, .3]], quake: [[0, .004], [1, .016]], black: 28 }],
        /* and everything at once */
        ['fist', 7, 'ra', { from: .9, struck: 1, look: [[0, 1.6, .5, .5], [1, 1.1, .5, .5]], blur: [[0, .16], [1, .05]], quake: [[0, .09]] }],
        ['hit', 40, 'v', { time: [[0, .1], [.08, .8], [1, 1]], look: [[0, 1.6, .5, .45], [.1, 1.05, .5, .45], [1, 1.22, .5, .45]], blur: [[0, .1], [.2, .012], [1, .03]], quake: [[0, .1], [.3, .03], [1, .05]], lines: [[0, 1], [1, .7]], cracks: [4, 34, .62, .45], smash: 1 }],
        ['land', 63, 'rf', { from: .06, to: .66, time: [[0, 0], [.16, .3], [.6, .5], [1, 1]], look: [[0, 1.8, .42, .5], [.2, 1, .5, .5], [1, 1.06, .52, .5]], quake: [[0, .07], [.5, .018], [1, .03]], blur: [[0, .08], [.2, 0]] }],
        ['land', 38, 'rf', { from: .66, struck: 1, look: [[0, 3, .86, .5], [1, 2.4, .84, .5]], quake: [[0, .09], [1, .01]], blur: [[0, .05], [.4, 0]], lines: [[0, .7], [1, 0]] }],
        ['sky', 58, 'v', { time: [[0, .1], [1, 1]], look: [[0, 1.5, .5, .45], [1, 1.05, .5, .5]], lines: [[0, .8], [1, 1]], quake: [[0, .012], [1, .035]], blur: [[0, .02], [1, .035]] }],
        ['crater', 93, 'v', { time: [[0, .02], [.12, .4], [1, 1]], look: [[0, 1.9, .5, .5], [.14, 1.05, .5, .5], [1, 1.16, .5, .5]], quake: [[0, .12], [.35, .025], [1, 0]], blur: [[0, .09], [.2, 0]], spin: .1 }],
        ['bow', 115, 'rf', { rate: 1.15, look: [[0, 1.12, .5, .45], [1, 1, .5, .45]] }],
      ].map(([shot, ticks, who, o]) => ({ part: { rf: 'g', ra: 'a', v: 'v', va: 'a', vn: 'n' }[who], by: who[0] === 'v' ? 'v' : 0, shot, for: ticks, push: .03, ...o })) },
      a: [[0, 'bow', 0, 0], [1080, 'bow', 0, .55]], v: [[0, 'down', 'lie', 0]],
      ax: [[0, 0, 0], [1250, 0, 0]], vx: [[0, 2.5, 0], [1250, 2.5, 0]],
      ev: [[8, 'hey', 0], [79, 'touch', 0], [84, 'beat'], [136, 'swoosh', 1], [198, 'whip', 0], [200, 'body', 0, 1.2], [270, 'swoosh', 0], [314, 'slam', 0], [316, 'gust', .6, 1.2],
        ...[342, 351, 361, 370, 380, 389, 399, 409, 418, 423, 428, 433, 437, 441, 446, 450, 456, 461, 466, 470, 475, 480, 484, 488].map((t, i) => [t, i % 3 ? 'jab' : 'hard', 1, 1.35]), [493, 'kick', 1.2, 1.2], [500, 'deep', 'suck', 1.1],
        [530, 'hush', 0], [531, 'quiet', 0], [532, 'touch', 0], [534, 'deep', 'ring', 1], [548, 'beat'], [578, 'beat'], [602, 'beat'], [620, 'beat'], [632, 'beat'],
        [648, 'hush', 1.25], [649, 'doom', 1, 1], [690, 'iron', 1.4], [694, 'coins', 1.6], [759, 'doom', 2.2, .7], [797, 'swoosh', 1], [800, 'gust', 1, 1.4], [826, 'whip', 1], [855, 'doom', 2.4, .95], [862, 'coins', 2.4], [900, 'cheer', 0], [950, 'breath'],
        [1064, 'coins', 2.5], [1100, 'roar']],
      shots: [
        [0, 1, [.75, 1.2, 3.7, 0], [.75, 1.2, 3.7, 0], [.6, 1.1], [.6, 1.1], 36],
        [1063, .9, [1.5, 1.0, 4.2, .02], [1.1, 1.06, 4.4, 0], [2.0, .85], [1.1, 1.05], 38],
        [1150, .9, [.6, .9, 4.2, -.04], [.4, 1.15, 3.2, 0], [.7, .95], [.4, 1.05], 38],
      ],
      song: { beats: [[0, 0], [1250, 20.833]] },
    },
  },
};
