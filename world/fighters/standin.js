/* A stand-in: a plain mannequin (tools/standins.py) with a full set of moves, so everybody can be picked before they are drawn.
   Its blows: jab, cross, low, hook (light), kick, sweep, lunge, upper (heavy). When somebody's own drawings are in, give them a file of their own like ro.js and take them out of world/standins.json. */
import toss from './standin-throw.js';
import SIZE from './standin-size.js';

const combos = {
  'L L L': ['hook'], 'L L L H': ['kick', { end: 'floor', name: 'FOUR PIECE' }], 'L H': ['upper', { end: 'launch', name: 'LIFT OFF' }], 'L dL': ['low'], 'L dL H': ['upper', { end: 'launch', name: 'LOW THEN HIGH' }],
  'fL L': ['hook'], 'fL L H': ['lunge', { end: 'floor', name: 'STEP THROUGH' }], 'L L fH': ['lunge', { end: 'push', name: 'CLEAR THE ROOM' }], 'dL H': ['upper', { end: 'launch' }],
};
const special = { name: 'FULL SET', by: [['low', { dmg: 3 }], ['hook', { dmg: 3, rate: 1.1 }], ['cross', { dmg: 3, rate: 1.2 }], ['hook', { dmg: 3, rate: 1.3 }], ['upper', { dmg: 5, end: 'launch' }], ['kick', { dmg: 8, end: 'floor' }]] };
/* the same short ending for all of them: three to the head, one to the body, one that sends them flying, arm in the air */
export const ending = {
  name: 'FINISHED', len: 330,
  a: [[0, 'idle', 0, 1], [14, 'jab', 0, 1], [34, 'cross', 0, 1], [58, 'hook', 0, 1], [80, 'low', 0, .8], [104, 'upper', 0, .35], [142, 'upper', 5, .25], [190, 'idle', 0, 1], [226, 'win', 0, .8]],
  v: [[0, 'daze', 0, 1], [20, 'hit', 1, .5], [42, 'hit', 1, .5], [67, 'hit', 1, .5], [87, 'hit', 6, .15], [132, 'down', 1, .12], [152, 'down', 3, .28], [184, 'down', 'land', .8]],
  ax: [[0, 0, 0]], vx: [[0, 1.2, 0], [20, 1.15, 0], [67, 1.2, 0], [87, 1.05, 0], [130, 1.0, 0], [142, 1.1, .25], [160, 1.7, .7], [174, 2.2, .5], [184, 2.5, 0], [330, 2.6, 0]],
  ev: [[18, 'jab', 1.0, 1.45], [40, 'jab', 1.05, 1.45], [65, 'hard', 1.0, 1.5], [87, 'body', .95, 1.05], [96, 'breath'], [128, 'swoosh', .5], [132, 'kick', .9, 1.55], [184, 'crash', 2.6, 0], [232, 'cheer', 1], [244, 'roar']],
  shots: [
    [0, .9, [.5, 1.25, 3.2, -.04], [.6, 1.25, 2.7, -.02], [.55, 1.2], [.6, 1.25], 34],
    [54, .9, [1.6, 1.3, 2.4, .06], [1.4, 1.2, 2.3, .04], [.7, 1.25], [.7, 1.1], 34],
    [96, .6, [.4, .5, 2.6, -.06], [.5, .55, 2.2, -.04], [.35, .9], [.4, 1.1], 36],
    [130, .3, [1.2, 1.0, 3.2, .06], [1.4, 1.0, 3.0, .08], [.8, 1.3], [1.0, 1.4], 36],
    [150, .7, [1.6, .7, 4.2, -.04], [2.4, .55, 3.8, .02], [1.5, 1.0], [2.2, .6], 38],
    [212, .8, [.7, .7, 3.4, -.05], [.45, .95, 2.9, -.02], [.15, 1.05], [.1, 1.25], 34],
  ],
};
/* a taller thrower holds the other one higher and further out */
const reach = k => ({ ...toss, keys: toss.keys.map(([p, x, up, ...how]) => [p, x * k, up * k, ...how]), over: toss.over.map(([a, b, l]) => [a, b, l.map(q => q.map(v => v * k))]) });
export const standin = own => { const k = SIZE[own.id] || 1; return { role: 'NOT DRAWN YET', tall: 1.691 * k, stats: [3, 3, 3], weight: 1, mass: 1, code: 'LLHLH', kneel: 28, combos, special, toss: reach(k), ending, ...own }; };
