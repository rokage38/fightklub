/* Ro, the architect. Drawn, see art/ro.json. A quiet master: one hand, no hurry. He touches, and the building comes down. */
export default {
  id: 'ro', name: 'RO', role: 'THE ARCHITECT', tall: 1.714, stats: [4, 3, 3],
  /* how long his blows take, and how hard he is to knock about. 1 is the middle */
  weight: .95, mass: .95, might: .69,
  power: { name: 'REWIND', back: 5, most: 44, least: 24, colour: '#7fb8ff' },
  /* he stops them, touches three places without any hurry, and then all of it arrives at once */
  special: { name: 'STRESS TEST', by: [['cross', { dmg: 1, hang: 1 }], ['jab', { dmg: 1, hang: 1, rate: .9 }], ['cross', { dmg: 1, hang: 1, rate: .9 }], ['jab', { dmg: 1, hang: 1, rate: .9, hold: 16 }], ['kick', { dmg: 23, end: 'floor' }]] },
  code: 'GLHLL',
  call: 'LLDURU',
  grabs: { f: ['MOVE', 'cross'], u: ['LIFT OFF', 'kick'], d: ['SIT DOWN', 'low'] },
  combos: {
'L L L': ['cross'], 'L L L H': ['kick', { end: 'floor', name: 'LOAD BEARING' }], 'L H': ['kick', { end: 'push' }], 'fL L': ['jab', { rate: 1.1 }], 'fL L H': ['kick', { end: 'floor', name: 'FINAL DRAFT' }],
    'L fH': ['cross', { end: 'launch', big: 1, name: 'GROUND UP' }], 'L L fH': ['cross', { end: 'stun', big: 1, name: 'CUT THE POWER' }], 'dL L': ['jab'], 'dL L H': ['cross', { end: 'launch', big: 1, name: 'FOUNDATIONS' }]
  },
  toss: { start: 6, end: 60, pace: [[6, 0.8], [22, 0.5], [36, 0.6], [44, 1]], ev: [[12, 'grab'], [37, 'swing'], [44, 'slam']], soft: 1, keys: [[11, 0.734, 1.392, 'hang', 'hand', 0], [20, 0.734, 1.392, 'hang', 'hand', -3], [22, 0.667, 1.299, 'hang', 'hand', 8], [24, 0.418, 1.367, 'curl', 'hand', 14], [26, 0.395, 1.503, 'curl', 'hand', 28], [27, 0.384, 1.616, 'curl', 'hand', 44], [29, 0.486, 1.668, 'curl', 'hand', 62], [36, 0.486, 1.668, 'curl', 'hand', 78], [37, 0.994, 1.83, 'curl', 'waist', 130], [40, 1.175, 1.672, 'curl', 'waist', 185], [42, 1.265, 0.859, 'flat', 'waist', -28], [44, 1.356, 0.147, 'flat', 'waist', 0], [73, 1.356, 0.147, 'flat', 'waist', 0]], over: [[11, 21, [[0.52, 1.367, 0.734, 1.392, 0.086]]], [22, 23, [[0.475, 1.356, 0.678, 1.293, 0.086]]]], grip: 0.099, pics: [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 27, 29, 31, 33, 35, 37, 39, 40, 42, 43, 44, 46, 48, 52, 56, 60, 64, 68] },
  /* which picture of 'down' has him on one knee */
  bent: ['down', 0],
  kneel: 28,
  /* the other one throws a last punch and never finishes it: time stops, the arena turns into its own blueprint and comes apart, and one light touch sends them down through three floors.
     A hand closes, everything is back where it was, and he bows. ruin: what engine/demolish.js does when. art/ro-fin: touch, fist and bow */
  ending: {
name: 'DEMOLITION', len: 700, art: 'ro-fin', quake: [548, 562, .09],
    ruin: { x: 0, to: 550, r: [[40, 0], [96, 12, 1.6]], e: [[92, 0], [186, 1], [508, 1], [548, 0, 2.2]], ink: [[52, 0], [58, 1], [268, 1], [282, 0]], drop: [[288, 0], [330, 9, 2], [507, 9], [508, 0]], touch: [232, 1.05, 1.32], fall: [332, 458] }, pivot: .85, vr: [[290, 0], [314, -.35], [331, -.9], [332, -1.1], [371, -2.4], [408, -4.2], [446, -5.9], [458, -6.6], [459, 0], [700, 0]],
    a: [[0, 'idle', 0, 1], [186, 'touch', 0, .24], [262, 'touch', 9, .3], [282, 'idle', 0, 1], [462, 'fist', 0, .55], [560, 'fist', 12, 0], [592, 'bow', 0, .55]],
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
};
