/* BK. Drawn, see art/bk.json. Fights in spins: a palm, a back fist from right round, a kick with his back turned, and he will sit down cross-legged in the middle of it all. */
export default {
  id: 'bk', name: 'BK', role: '...', tall: 1.83, stats: [3, 4, 5],
  /* what to know about them, in the moves list */
  good: 'The fastest feet and the longest sweep.', bad: 'Being caught in the middle of a spin hurts far more.',
  weight: 1.02, mass: 1.02, might: .74, bare: 1.7,
  power: { name: 'DOUBLE TAP', secs: 7, speed: 1.14, twice: .8, colour: '#b9c4e6', pose: 'roar' },
  special: { name: 'ROUND AND ROUND', by: [['jab', { dmg: 3 }], ['cross', { dmg: 4, rate: 1.3 }], ['hook', { dmg: 3 }], ['cross', { dmg: 4, rate: 1.4 }], ['kick', { dmg: 10, end: 'floor' }]] },
  code: 'LLGLH',
  call: 'RLLDRU',
  grabs: { f: ['MIND OUT', 'lunge'], u: ['TAKE OFF', 'knee'], d: ['LIGHTS OUT', 'sweep'] },
  combos: {
    'L L L': ['cross'], 'L L L H': ['kick', { end: 'floor', name: 'FULL CIRCLE' }], 'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'CHOPPER' }], 'L dL': ['low'], 'L dL H': ['kick', { end: 'push', name: 'DIZZY YET' }],
    'fL L': ['cross'], 'fL L H': ['upper', { end: 'launch', name: 'LIFT OFF' }], 'L L fH': ['lunge', { end: 'push', name: 'BOTH FEET' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'MOVE UP' }],
  },
  /* takes him by the wrists, spins him round twice and lets go */
  toss: {
    start: 10, end: 70, pace: [[10, .8], [28, 1.1], [52, .8], [62, 1]], ev: [[12, 'grab'], [32, 'swing'], [40, 'swing'], [48, 'swing'], [52, 'kick'], [64, 'slam']], free: [52, 99], behind: [[32, 35], [40, 41], [46, 47]],
    keys: [[12, .71, 1.43, 'hang', 'hand', 0], [28, .65, 1.43, 'hang', 'hand', 0], [30, .6, 1.36, 'sw50', 'hand', 0], [32, .32, 1.34, 'sw50', 'hand', 4, .7], [34, .02, 1.34, 'sw95', 'hand', 0, .4], [36, -.57, 1.32, 'sw95', 'hand', 0, -1], [38, .26, 1.35, 'sw95', 'hand', 0, .75], [40, .02, 1.38, 'sw95', 'hand', 2, .4], [42, -.43, 1.42, 'sw95', 'hand', 2, -1], [44, .26, 1.42, 'sw95', 'hand', 4, .85], [46, .32, 1.42, 'sw95', 'hand', 4, .7], [48, -.4, 1.34, 'sw95', 'hand', 4, -1], [50, -.25, 1.3, 'sw95', 'hand', 4, -.75], [52, .88, 1.62, 'sw95', 'hand', 10], [54, 1.7, 1.75, 'curl', 'waist', -20], [58, 2.35, 1.4, 'curl', 'waist', -40], [62, 2.85, .55, 'flat', 'waist', -16], [64, 2.95, .256, 'flat', 'waist', 0], [90, 2.95, .256, 'flat', 'waist', 0]],
    grip: .1,
    pics: [10, 12, 20, 28, ...Array.from({ length: 21 }, (_, i) => 30 + i * 2)]
  },
  bent: ['jolt', 1],
  kneel: 20,
  /* tells him to hold on a second, runs off, and comes back in a van. The side door slides, and there is a cannon in it. He lights it with what he is smoking and puts his fingers in his ears. art/bk-fin: wait and light. The van and the cannon are engine/cannon.js */
  ending: {
    name: 'UP IN SMOKE', len: 760, art: 'bk-fin', pivot: .85,
    cannon: {
      from: 180, to: 999, van: [[180, -12, 0], [200, -5.6, 0], [212, -2.2, .02], [220, -1.35, .045], [228, -1.3, -.02], [234, -1.3, 0]], door: [[248, 0], [262, 1]],
      gun: [[240, -1.86, .44, .36, .55], [268, -1.86, .44, .36, .5], [276, -1.8, .46, .42, .2], [292, -1.8, .3, .9, 0], [297, -1.8, 0, 1, 0]], lit: 398, fire: 470, ball: [[470, .4, 1.09], [473, 1.7, 1.12], [500, 8, 3.4], [512, 14, 6]], char: 474,
    },
    props: { smoke: { from: 300, flame: 0, drawn: 1, at: { light: [null, [.12, 1.7], [.12, 1.7], [.12, 1.71], [.24, 1.8], [.39, 1.65], [.35, 1.05], [.54, 1.25], [.58, 1.21], [.54, 1.22], [.53, 1.39], [.47, 1.69], [.16, 1.81], [.16, 1.81], [.16, 1.81], [.16, 1.82], [.16, 1.82], [.16, 1.82], [.16, 1.82], [.16, 1.82], [.18, 1.78], [.2, 1.72], [.19, 1.71], [.18, 1.71], [.13, 1.7], [.11, 1.7], [.11, 1.7], [.11, 1.7], [.11, 1.7], [.11, 1.7]] } } },
    a: [[0, 'idle', 0, 1], [6, 'wait', 0, .75], [300, 'light', 1, 0], [330, 'light', 3, .3], [352, 'light', 6, .5], [368, 'light', 8, 0], [412, 'light', 10, .5], [432, 'light', 13, .3], [474, 'light', 19, 0], [536, 'light', 20, .3]],
    v: [[0, 'daze', 0, .6], [120, 'daze', 0, .5], [472, 'hit', 1, .3], [476, 'down', 1, .3], [600, 'down', 6, 0], [636, 'down', 'land', .8], [652, 'down', 'lie', 0]],
    ax: [[0, 0, 0], [96, 0, 0], [119, -2.6, 0], [120, -30, 0], [299, -30, 0], [300, -1.9, 0], [760, -1.9, 0]],
    vx: [[0, 1.2, 0], [119, 1.2, 0], [120, 1.5, 0], [230, 1.5, 0], [232, 1.95, 0], [472, 1.95, 0], [474, 2.0, .1], [500, 8.3, 2.5], [512, 14, 5], [599, 14, 5], [600, 1.4, 6], [636, 1.4, 0], [760, 1.4, 0]],
    vr: [[0, 0], [474, 0], [484, -.5], [512, -2.4], [599, -2.4], [600, 0], [760, 0]],
    ev: [[18, 'hey', 0], [92, 'whip', 0], [104, 'swoosh', -1], [140, 'beat'], [166, 'say', '...?'], [184, 'swoosh', -6], [206, 'skid', -3], [220, 'skid', -.4], [230, 'plate', -1], [250, 'door', -1.5], [270, 'cheer', 0], [297, 'slam', -.6], [338, 'breath'], [366, 'flint', -1.3], [398, 'fuse', -1.3], [436, 'beat'], [452, 'beat'], [464, 'beat'], [470, 'bang', .5, 1.09], [473, 'body', 1.9, 1.1], [512, 'flint', 3], [560, 'hey', 0], [612, 'swoosh', 1.4], [636, 'slam', 1.4], [640, 'cheer', 0], [668, 'roar']],
    shots: [
      [0, .9, [.7, 1.1, 3.9, 0], [.65, 1.15, 3.6, .01], [.6, 1.05], [.58, 1.1], 36],
      [40, .8, [.55, 1.45, 2.0, .04], [.5, 1.45, 1.8, .06], [.12, 1.42], [.12, 1.44], 36],
      [86, .9, [.2, 1.0, 4.4, 0], [.1, 1.0, 4.6, 0], [.1, 1.0], [0, 1.0], 38],
      [122, .8, [1.0, 1.3, 2.6, -.03], [1.1, 1.35, 2.2, -.05], [1.45, 1.35], [1.48, 1.4], 36],
      [180, .9, [.2, .7, 5.6, .04], [-.1, .8, 5.2, 0], [-.5, 1.1], [-.4, 1.1], 40],
      [242, .75, [-1.1, 1.15, 3.1, 0], [-1.3, 1.1, 2.7, -.02], [-1.45, .95], [-1.5, .95], 38],
      [274, .75, [-.1, .55, 4.6, .05], [0, .6, 4.9, .06], [-.6, .95], [-.5, .9], 42],
      [306, .8, [-1.2, 1.45, 2.6, -.04], [-1.35, 1.5, 2.2, -.06], [-1.75, 1.45], [-1.78, 1.5], 36],
      [350, .6, [-.7, 1.3, 2.3, .04], [-.9, 1.3, 1.7, .06], [-1.35, 1.25], [-1.35, 1.24], 36],
      [408, .85, [-.3, 1.0, 4.3, 0], [-.3, 1.0, 3.9, 0], [-.5, 1.05], [-.5, 1.05], 38],
      [440, .8, [.9, 1.2, 2.5, -.05], [1.2, 1.35, 1.7, -.08], [1.75, 1.3], [1.9, 1.45], 38],
      [466, .45, [.6, .8, 5.4, .05], [1.0, .9, 5.9, .08], [.2, 1.2], [1.1, 1.4], 42],
      [486, .6, [3.4, 1.0, 6.4, .06], [4.2, 1.4, 6.8, .08], [3.6, 1.8], [5.4, 2.5], 42],
      [516, .8, [-1.2, 1.45, 3.0, -.03], [-1.4, 1.5, 2.3, -.05], [-1.7, 1.45], [-1.75, 1.5], 36],
      [600, .8, [-.2, .8, 5.0, .02], [-.3, .85, 4.6, 0], [-.3, 1.05], [-.35, 1.05], 38],
      [680, .8, [-1.2, 1.2, 3.2, -.04], [-1.3, 1.3, 2.7, -.02], [-1.6, 1.3], [-1.65, 1.35], 38],
    ],
    /* the way it is played when the drawings are here (img/reels/bk-f.reel, made by tools/reel.py out of one clip) and so are the other man's. He rolls one, lights it, lights the cannon with it, and the drums come in as it goes off (song: his track, 12 seconds in).
       The street picks up exactly where the last drawing leaves it: the other one in the crater, black with soot, and him on his way out through the smoke */
    drawn: {
      len: 1150, place: 'bk', mid: .2, cannon: null, props: null, vr: null, soot: 0,
      part: 'fk', holes: { paper: '', charge: '' }, stand: { paper: { pose: 'walk', from: 't', feet: 1, every: 2, size: 1.1, wash: 'rgba(70,50,150,.3)' }, charge: { pose: 'walk', from: 't', feet: 1, every: 2, size: 1.1, wash: 'rgba(70,50,150,.3)' } },
      reel: { to: 960, cuts: [['one', 55], ['signs', 82], ['paper', 138], ['lips', 88], ['charge', 92], ['van', 100], ['fuse', 74], ['fire', 72], ['sky', 45, 'v', { rate: 1.6, spin: .9 }], ['crater', 84, 'v', { rate: 1.2, push: 0, pull: .25, spin: .16 }], ['away', 130]].map(([shot, ticks, by, o]) => ({ part: by || 'f', by, shot, for: ticks, push: .03, ...o })) },
      a: [[0, 'idle', 0, 1], [960, 'light', 20, .16]], face: { a: [[0, 1]], v: [[0, 1]] }, v: [[0, 'down', 'lie', 0]],
      ax: [[0, -1, 0], [1150, -1, 0]], vx: [[0, 1.1, 0], [1150, 1.1, 0]],
      ev: [[8, 'hey', 0], [55, 'whip', 0], [75, 'whip', 0], [96, 'whip', 0], [117, 'whip', 0], [141, 'draw', 0], [197, 'swoosh', 0], [249, 'whip', 0], [289, 'flint', 0], [335, 'breath'], [373, 'swoosh', 2], [418, 'swoosh', 2], [457, 'skid', -2], [491, 'door', -1], [517, 'slam', 0], [563, 'fuse', 0], [650, 'bang', 0, 1.1], [703, 'through', 1.3], [752, 'cheer', 0], [890, 'pit', 1.1], [950, 'haze', 0.2], [1050, 'cheer', 0], [1080, 'roar']],
      shots: [
        [0, 1, [.6, .8, 4.6, .03], [.6, .8, 4.6, .03], [.5, .9], [.5, .9], 38],
        [960, 1, [1.5, .6, 3.5, .04], [1.0, .8, 4.2, .02], [.6, .65], [.25, .8], 40],
        [1050, 1, [-.4, .9, 4.4, -.03], [-.5, 1.1, 3.5, 0], [-.1, .8], [-.3, .95], 40],
      ],
      song: { beats: [[0, 1.167], [1150, 20.334]] },
    },
  },
};
