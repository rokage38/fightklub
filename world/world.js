/* The world of the game: its name, what it says, who is in it and where they fight. The engine takes everything from here, so another world is another copy of this folder and of art/.
   Colours and lettering are at the top of index.html. How to add or change a fighter: README.md at the top */
import ro from './fighters/ro.js';
import { standin } from './fighters/standin.js';

export const GAME = {
  id: 'circle',                       // where settings are kept in the browser. Change it once, when the name is settled
  name: 'THE CIRCLE',                 // a working name
  finish: 'FINISH IT',                // what comes up when somebody is out on their feet
  tape: 'FINISH LINE',                // on the tape, for an ending that has tape: 1
};

/* In the order they stand on the select screen. A stand-in is a mannequin until the real drawings are in; its look is in world/standins.json.
   The powers are only there to make them different for now */
export const FIGHTERS = [
  standin({ id: 'pun', name: 'PUN', code: 'LLHLH', power: { name: 'HARD HITTER', secs: 7, dmg: 1.4, colour: '#ff6a5e' } }),
  standin({ id: 'gus', name: 'GUS', code: 'LHLLH', power: { name: 'IRON', secs: 7, armour: 1, soft: .8, dmg: 1.1, colour: '#45d69a' } }),
  standin({ id: 'yas', name: 'YAS', code: 'HLLHL', power: { name: 'QUICKENED', secs: 7, speed: 1.32, dmg: 1.05, colour: '#a97dff' } }),
  standin({ id: 'mo', name: 'MO', code: 'LGHLL', power: { name: 'GUARD BREAKER', secs: 7, through: 1, dmg: 1.12, colour: '#ffc04a' } }),
  standin({ id: 'aram', name: 'ARAM', code: 'HLHLL', power: { name: 'SECOND WIND', secs: 7, soft: .6, heal: 1.6, colour: '#46c4ff' } }),
  ro,
  standin({ id: 'bk', name: 'BK', code: 'LLGLH', power: { name: 'DOUBLE TAP', secs: 7, speed: 1.12, twice: 1, colour: '#b9c4e6' } }),
  standin({ id: 'hass', name: 'HASS', code: 'HHLHL', power: { name: 'HEAVY LEGS', secs: 7, speed: 1.1, kick: 1.5, colour: '#ff9a5c' } }),
  standin({ id: 'ahmz', name: 'AHMZ', code: 'LHHLL', power: { name: 'EIGHT LIMBS', secs: 7, kick: 1.45, dmg: 1.08, colour: '#ff7ad1' } }),
];
/* the select screen's rows: [heading, ids]. Somebody who is only a name so far goes in as [id, 'NAME'] and is shown locked */
export const ROWS = [['', FIGHTERS.map(f => f.id)]];
/* who you start with, and against whom */
export const START = ['ro', 'pun'];

/* Where they fight. id: the file in world/arenas and the picture img/arena-<id>.webp. tint: the light of the place, laid over the drawings.
   light: sky, fog [near, far], light from above and below, the main lamp (colour, place, strength) and the one from behind. crowd: colour of the people watching, [x, height, z] of each. music: a name from MUSIC */
const line = (x0, x1, n, z) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / (n - 1), 0, z]);
export const PLACES = [
  { id: 'rooftop', name: 'THE ROOFTOP', line: 'Night, the whole city lit up', tint: '#dfe4fb', light: { sky: '#121633', fog: [14, 60], up: '#8f9bf0', down: '#3a3358', hemi: 1.5, key: '#ffe0b0', kp: [-3.2, 7.4, 5.4], ki: 2.5, rim: '#4fd0ff', rp: [5, 4, -5], ri: 1.9 }, crowd: { colours: ['#232a55', '#2c3466', '#1d2349'], at: [...line(-5.6, -2.2, 5, -2.1), ...line(2.2, 5.6, 5, -2.1)] }, music: 'fight' },
  { id: 'warehouse', name: 'THE WAREHOUSE', line: 'Lamps low, doors shut', tint: '#fff1de', light: { sky: '#1a1512', fog: [14, 48], up: '#ffdcb4', down: '#4a3a30', hemi: 1.35, key: '#ffdca6', kp: [1.6, 8, 4.4], ki: 2.7, rim: '#ff9a4a', rp: [-5, 4, -5], ri: 1.3 }, crowd: { colours: ['#3a2c24', '#46362b', '#2f241e'], at: [...line(-5.8, -1.7, 6, -2.2), ...line(1.7, 5.8, 6, -2.2)] }, music: 'fight' },
  { id: 'beach', name: 'THE BEACH', line: 'Last light, tide going out', tint: '#ffeadb', light: { sky: '#f3a583', fog: [22, 90], up: '#ffd9c8', down: '#b98a72', hemi: 1.8, key: '#ffd19a', kp: [-4.4, 5.6, 3.8], ki: 2.6, rim: '#ffb27a', rp: [3, 3, -6], ri: 1.6 }, crowd: { colours: ['#7a4a52', '#8a5659', '#6a3f4b'], at: [...line(-5.7, -2.6, 4, -2.2), ...line(2.6, 5.7, 4, -2.2)] }, music: 'fight' },
];

/* Music, once there is some: put the file in snd/ and a line here, { fight: { file: 'name', from, to, g } }. from and to are the loop inside it in seconds, g is how loud. menu plays on the menus */
export const MUSIC = {};
