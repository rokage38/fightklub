/* Hass. Drawn, see art/hass.json. Boxes like it's Queensberry rules and there is a title on it: jabs, hooks, uppercuts and digs to the ribs. No kicks at all: the kick button is his big punches. */
import { ending } from './standin.js';
export default {
  id: 'hass', name: 'HASS', role: 'THE GOONER', tall: 1.81, stats: [4, 3, 4],
  weight: 1, mass: 1.04, might: .7,
  power: { name: 'NORTH LONDON', secs: 7, speed: 1.14, dmg: 1.1, colour: '#ff4b4b', pose: 'roar' },
  special: { name: 'STOPPAGE TIME', by: [['jab', { dmg: 2, rate: 1.3 }], ['jab', { dmg: 2, rate: 1.5 }], ['cross', { dmg: 3, rate: 1.3 }], ['knee', { dmg: 3, rate: 1.4 }], ['hook', { dmg: 3, rate: 1.4 }], ['knee', { dmg: 3, rate: 1.5 }], ['upper', { dmg: 5, end: 'launch' }], ['kick', { dmg: 8, end: 'floor' }]] },
  code: 'HHLHL',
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
  kneel: 24,
  ending: { ...ending },
};
