/* Scribz. Drawn, see art/scribz.json. Drunken style: he looks like he is about to fall over, and that is the punch. Never spills his cup. */
import { ending } from './standin.js';

export default {
  id: 'scribz', name: 'SCRIBZ', role: 'STILL OUT', tall: 1.811, stats: [4, 4, 3],
  weight: 1, mass: 1, might: .84,
  /* a long drink: he feels less of it, and keeps getting a bit back */
  power: { name: 'ONE FOR THE ROAD', secs: 7, soft: .65, heal: 1.2, speed: 1.08, colour: '#ff9a4d', pose: 'roar' },
  special: { name: 'LOOSE LEGS', by: [['jab', { dmg: 3 }], ['hook', { dmg: 3, rate: 1.2 }], ['cross', { dmg: 4, rate: 1.3 }], ['knee', { dmg: 3, rate: 1.2 }], ['upper', { dmg: 4, end: 'launch' }], ['kick', { dmg: 8, end: 'floor' }]] },
  code: 'LHLGH',
  combos: {
    'L L L': ['cross'], 'L L L H': ['kick', { end: 'floor', name: 'LAST ORDERS' }], 'L H': ['knee'], 'L H L': ['hook'], 'L H L H': ['upper', { end: 'launch', name: 'BOTTOMS UP' }], 'L dL': ['low'], 'L dL H': ['upper', { end: 'launch', name: 'DROPPED SOMETHING' }],
    'fL L': ['hook'], 'fL L H': ['kick', { end: 'push', name: 'MIND THE STEP' }], 'L L fH': ['lunge', { end: 'push', name: 'TIMBER' }], 'dL H': ['upper', { end: 'launch' }], 'fL fH': ['lunge', { end: 'floor', name: 'WHOOPS' }],
  },
  /* an arm round their neck like an old friend, a sway one way and the other, and over his shoulder they go */
  toss: {
    start: 8, end: 80, pace: [[8, .9], [16, 1.7], [44, .9], [52, .8], [58, 1.3]], ev: [[12, 'grab'], [48, 'swing'], [52, 'kick'], [58, 'slam']], free: [52, 99], behind: [[11, 47]],
    keys: [[12, .84, 1.42, 'reel', 'collar', 0], [14, .66, 1.42, 'reel', 'collar', 0], [16, .52, 1.42, 'reel', 'collar', 0], [20, .5, 1.42, 'reel', 'collar', 4], [24, .4, 1.42, 'reel', 'collar', -8], [28, .5, 1.42, 'reel', 'collar', 0], [32, .7, 1.38, 'reel', 'collar', 9], [36, .7, 1.38, 'reel', 'collar', 9], [40, .5, 1.42, 'reel', 'collar', 0], [44, .32, 1.42, 'reel', 'collar', -8], [46, .34, 1.5, 'curl', 'waist', 40], [48, .16, 1.7, 'curl', 'waist', 62], [50, .22, 1.84, 'curl', 'waist', 48], [52, .95, 1.42, 'curl', 'waist', -15], [54, 1.45, .8, 'curl', 'waist', -45], [56, 1.75, .42, 'flat', 'waist', -10], [58, 1.85, .256, 'flat', 'waist', 0], [92, 1.85, .256, 'flat', 'waist', 0]],
    pics: [6, 8, 10, 12, 14, ...Array.from({ length: 39 }, (_, i) => 16 + i * 2)]
  },
  kneel: 18,
  /* the short ending the stand-ins use, until he has one of his own. He finishes it with a drink */
  ending: { ...ending, a: ending.a.map(([t, move, ...how]) => move === 'win' ? [t, 'roar', 0, .8] : [t, move, ...how]) },
};
