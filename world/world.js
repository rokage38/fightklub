/* The world of the game: its name, what it says, who is in it and where they fight. The engine takes everything from here, so another world is another copy of this folder and of art/.
   Colours and lettering are at the top of index.html. How to add or change a fighter: README.md at the top */
import pun from './fighters/pun.js';
import ahmz from './fighters/ahmz.js';
import gus from './fighters/gus.js';
import ro from './fighters/ro.js';
import { standin } from './fighters/standin.js';

export const GAME = {
  id: 'fightklub',                    // where settings are kept in the browser. Don't change it: everyone's settings would start again
  name: 'FIGHT KLUB',
  finish: 'FINISH IT',                // what comes up when somebody is out on their feet
  tape: 'FINISH LINE',                // on the tape, for an ending that has tape: 1
};

/* In the order they stand on the select screen. A stand-in is a mannequin until the real drawings are in; its look is in world/standins.json.
   card: 1 is somebody already drawn (art/<id>-card.webp), who fights as the mannequin until the moves are in */
export const FIGHTERS = [
  pun,
  gus,
  standin({ id: 'yas', might: 1.1, card: 1, name: 'YAS', role: 'THE MANIAC', stats: [5, 3, 2], weight: .9, mass: .82, code: 'HLLHL', power: { name: 'UNHINGED', secs: 7, speed: 1.35, dmg: 1.08, colour: '#a97dff' },
    special: { name: 'NO OFF SWITCH', by: [['jab', { dmg: 2, rate: 1.3 }], ['hook', { dmg: 2, rate: 1.4 }], ['low', { dmg: 2, rate: 1.4 }], ['cross', { dmg: 2, rate: 1.5 }], ['hook', { dmg: 2, rate: 1.5 }], ['jab', { dmg: 2, rate: 1.6 }], ['upper', { dmg: 4, end: 'launch' }], ['kick', { dmg: 8, end: 'floor' }]] } }),
  standin({ id: 'mo', might: 1.06, name: 'MO', code: 'LGHLL', power: { name: 'GUARD BREAKER', secs: 7, through: 1, dmg: 1.12, colour: '#ffc04a' } }),
  standin({ id: 'aram', might: .95, card: 1, name: 'ARAM', role: 'THE MANAGER', stats: [3, 3, 3], code: 'HLHLL', power: { name: 'SHISHA BREAK', secs: 7, soft: .6, heal: 1.6, colour: '#46c4ff' },
    special: { name: 'LOST DEPOSIT', by: [['jab', { dmg: 3, hold: 8 }], ['cross', { dmg: 4 }], ['hook', { dmg: 4 }], ['lunge', { dmg: 13, end: 'floor' }]] } }),
  ro,
  standin({ id: 'bk', might: 1.25, name: 'BK', code: 'LLGLH', power: { name: 'DOUBLE TAP', secs: 7, speed: 1.12, twice: 1, colour: '#b9c4e6' } }),
  standin({ id: 'hass', might: 1.08, card: 1, name: 'HASS', role: 'THE GOONER', stats: [3, 4, 4], mass: 1.1, code: 'HHLHL', power: { name: 'NORTH LONDON', secs: 7, speed: 1.12, dmg: 1.2, colour: '#ff4b4b' },
    special: { name: 'STOPPAGE TIME', by: [['lunge', { dmg: 5 }], ['cross', { dmg: 4 }], ['hook', { dmg: 4, hold: 12 }], ['kick', { dmg: 11, end: 'floor' }]] } }),
  ahmz,
];
/* the select screen's rows: [heading, ids]. [id, 'NAME'] is shown locked: with their face if they are drawn, as a shadow if they are only a name so far. To unlock somebody take them out of LOCKED */
const LOCKED = ['hass', 'aram', 'bk'];
export const ROWS = [['', FIGHTERS.map(f => LOCKED.includes(f.id) ? [f.id, f.name] : f.id)]];
/* who you start with, and against whom */
export const START = ['ro', 'pun'];

/* Where they fight. id: the file in world/arenas and the picture img/arena-<id>.webp. tint: the light of the place, laid over the drawings.
   light: sky, fog [near, far], light from above and below, the main lamp (colour, place, strength) and the one from behind. crowd: colour of the people watching, [x, height, z] of each. music: a name from MUSIC */
const line = (x0, x1, n, z) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / (n - 1), 0, z]);
export const PLACES = [
  { id: 'edgware', name: 'EDGWARE ROAD', line: 'Past midnight, shisha still going', tint: '#f3e2fb', light: { sky: '#1d1638', fog: [16, 60], up: '#b79cf5', down: '#5a3a4e', hemi: 1.55, key: '#ffd3a0', kp: [-2.8, 7.4, 5.4], ki: 2.5, rim: '#ff5fae', rp: [4, 4, -5], ri: 2 }, crowd: { colours: ['#2f2450', '#3a2c5e', '#281e45'], at: [...line(-6.4, -3, 4, -2.35), ...line(3.4, 6.4, 4, -2.35)] }, music: 'fight' },
  { id: 'mayfair', name: 'MAYFAIR', line: 'Dusk, the rental cars are out', tint: '#ffe6d8', light: { sky: '#8b6aa6', fog: [20, 80], up: '#ffd9cf', down: '#7a5a78', hemi: 1.7, key: '#ffd29a', kp: [-4, 6.4, 4.6], ki: 2.5, rim: '#9fb4ff', rp: [4, 4, -5], ri: 1.6 }, crowd: { colours: ['#4a3a55', '#564362', '#3e3049'], at: [...line(-6, -3.2, 4, -2.2), ...line(3.6, 6.4, 4, -2.2)] }, music: 'fight' },
  { id: 'hydepark', name: 'HYDE PARK', line: 'The one hot day of the year', tint: '#fffdf0', light: { sky: '#8fd0f2', fog: [26, 110], up: '#eaf7ff', down: '#8fae6a', hemi: 2, key: '#fff2cf', kp: [3.6, 8, 4.6], ki: 2.7, rim: '#ffffff', rp: [-4, 4, -5], ri: 1.2 }, crowd: { colours: ['#3f6b52', '#4a7a5e', '#365d47'], at: [...line(-6.2, -2.7, 4, -2.2), ...line(2.9, 6.4, 4, -2.2)] }, music: 'fight' },
  { id: 'rooftop', name: 'THE ROOFTOP', line: 'Night, the whole city lit up', tint: '#dfe4fb', light: { sky: '#121633', fog: [14, 60], up: '#8f9bf0', down: '#3a3358', hemi: 1.5, key: '#ffe0b0', kp: [-3.2, 7.4, 5.4], ki: 2.5, rim: '#4fd0ff', rp: [5, 4, -5], ri: 1.9 }, crowd: { colours: ['#232a55', '#2c3466', '#1d2349'], at: [...line(-5.6, -2.2, 5, -2.1), ...line(2.2, 5.6, 5, -2.1)] }, music: 'fight' },
  { id: 'warehouse', name: 'THE WAREHOUSE', line: 'Lamps low, doors shut', tint: '#fff1de', light: { sky: '#1a1512', fog: [14, 48], up: '#ffdcb4', down: '#4a3a30', hemi: 1.35, key: '#ffdca6', kp: [1.6, 8, 4.4], ki: 2.7, rim: '#ff9a4a', rp: [-5, 4, -5], ri: 1.3 }, crowd: { colours: ['#3a2c24', '#46362b', '#2f241e'], at: [...line(-5.8, -1.7, 6, -2.2), ...line(1.7, 5.8, 6, -2.2)] }, music: 'fight' },
  { id: 'beach', name: 'THE BEACH', line: 'Last light, tide going out', tint: '#ffeadb', light: { sky: '#f3a583', fog: [22, 90], up: '#ffd9c8', down: '#b98a72', hemi: 1.8, key: '#ffd19a', kp: [-4.4, 5.6, 3.8], ki: 2.6, rim: '#ffb27a', rp: [3, 3, -6], ri: 1.6 }, crowd: { colours: ['#7a4a52', '#8a5659', '#6a3f4b'], at: [...line(-5.7, -2.6, 4, -2.2), ...line(2.6, 5.7, 4, -2.2)] }, music: 'fight' },
];

/* Music: files in snd/. from and to are the loop inside the file in seconds, g is how loud. menu plays on the menus. The files run on a little at both ends: don't trim them */
export const MUSIC = { menu: { file: 'music-menu', from: .25, to: 68.8214, g: .5 }, fight: { file: 'music-fight', from: .25, to: 34.5357, g: .27 } };
