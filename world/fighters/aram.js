/* Aram. Drawn, see art/aram.json. Runs the shisha place, and fights like the boss of it: hardly moves, does not hurry, and if he sees it coming he catches it and throws them with it. */
import { ending } from './standin.js';
export default {
  id: 'aram', name: 'ARAM', role: 'THE MANAGER', tall: 1.78, stats: [4, 2, 4],
  weight: 1.04, mass: 1.02, might: .75,
  /* where anybody else would only turn a blow aside, he has hold of the arm. cost: with his power on he catches whatever is thrown at him standing up without even guarding, and each one takes this many seconds off it. hurt: how much of an ordinary throw a caught one is worth */
  catch: { cost: 2.6, hurt: .55 },
  power: { name: 'SHISHA BREAK', secs: 6, soft: .9, colour: '#8fd0ff', pose: 'roar' },
  special: { name: 'LOST DEPOSIT', by: [['jab', { dmg: 3, hold: 8 }], ['cross', { dmg: 4, rate: 1.2 }], ['hook', { dmg: 4, rate: 1.2 }], ['knee', { dmg: 3, rate: 1.2 }], ['cross', { dmg: 4, rate: 1.3 }], ['lunge', { dmg: 9, end: 'floor' }]] },
  code: 'HLHLL',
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
  kneel: 24,
  ending: { ...ending },
};
