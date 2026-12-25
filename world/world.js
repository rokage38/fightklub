/* The world of the game: its name, what it says, who is in it and where they fight. The engine takes everything from here, so another world is another copy of this folder and of art/.
   Colours and lettering are at the top of index.html. How to add or change a fighter: README.md at the top */
import pun from './fighters/pun.js';
import ahmz from './fighters/ahmz.js';
import gus from './fighters/gus.js';
import yas from './fighters/yas.js';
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
  yas,
  standin({ id: 'mo', might: 1.06, name: 'MO', code: 'LGHLL', power: { name: 'GUARD BREAKER', secs: 7, through: 1, dmg: 1.12, colour: '#ffc04a' } }),
  standin({ id: 'aram', might: .95, card: 1, name: 'ARAM', role: 'THE MANAGER', stats: [3, 3, 3], code: 'HLHLL', power: { name: 'SHISHA BREAK', secs: 7, soft: .6, heal: 1.6, colour: '#46c4ff' },
    special: { name: 'LOST DEPOSIT', by: [['jab', { dmg: 3, hold: 8 }], ['cross', { dmg: 4 }], ['hook', { dmg: 4 }], ['lunge', { dmg: 13, end: 'floor' }]] } }),
  ro,
  standin({ id: 'bk', might: 1.25, name: 'BK', code: 'LLGLH', power: { name: 'DOUBLE TAP', secs: 7, speed: 1.12, twice: 1, colour: '#b9c4e6' } }),
  standin({ id: 'hass', might: 1.08, card: 1, name: 'HASS', role: 'THE GOONER', stats: [3, 4, 4], mass: 1.1, code: 'HHLHL', power: { name: 'NORTH LONDON', secs: 7, speed: 1.12, dmg: 1.2, colour: '#ff4b4b' },
    special: { name: 'STOPPAGE TIME', by: [['lunge', { dmg: 5 }], ['cross', { dmg: 4 }], ['hook', { dmg: 4, hold: 12 }], ['kick', { dmg: 11, end: 'floor' }]] } }),
  ahmz,
];
/* the select screen's rows: [heading, ids]. [id, 'NAME'] is shown locked: with their face if they are drawn, as a shadow if they are only a name so far. To unlock somebody take them out of LOCKED. Somebody with no fighter yet is added on the end of ROWS */
const LOCKED = ['hass', 'aram', 'bk', 'mo'];
export const ROWS = [['', FIGHTERS.map(f => LOCKED.includes(f.id) ? [f.id, f.name] : f.id).concat([['scribz', 'SCRIBZ'], ['strapz', 'STRAPZ']])]];
/* who you start with, and against whom */
export const START = ['ro', 'pun'];

/* Where they fight. id: the file in world/arenas and the picture img/arena-<id>.webp. tint: the light of the place, laid over the drawings.
   light: sky, fog [near, far], light from above and below, the main lamp (colour, place, strength) and the one from behind. crowd: how many people are in img/crowd-<id>.webp (looks), the light on the front row and the back one (tint), and row(z, 1 for the back row, [x, which of them], ...). music: a name from MUSIC */
const row = (z, back, ...who) => who.map(([x, i]) => [x, 0, z, i, back]);
export const PLACES = [
  { id: 'edgware', name: 'EDGWARE ROAD', line: 'Past midnight, shisha still going', tint: '#f3e2fb', light: { sky: '#1d1638', fog: [16, 60], up: '#b79cf5', down: '#5a3a4e', hemi: 1.55, key: '#ffd3a0', kp: [-2.8, 7.4, 5.4], ki: 2.5, rim: '#ff5fae', rp: [4, 4, -5], ri: 2 }, crowd: { looks: 7, tint: ['#e6dcf5', '#9a8cc0'], at: [...row(-2.75, 1, [-7.3, 5], [-5.75, 0], [-3.7, 6], [3.55, 1], [5.6, 4], [7.2, 3]), ...row(-2.3, 0, [-6.6, 3], [-4.45, 2], [-2.95, 1], [2.85, 0], [4.25, 5], [6.45, 2], [7.9, 6])] }, music: 'fight' },
  { id: 'mayfair', name: 'MAYFAIR', line: 'Dusk, the rental cars are out', tint: '#ffe6d8', light: { sky: '#8b6aa6', fog: [20, 80], up: '#ffd9cf', down: '#7a5a78', hemi: 1.7, key: '#ffd29a', kp: [-4, 6.4, 4.6], ki: 2.5, rim: '#9fb4ff', rp: [4, 4, -5], ri: 1.6 }, crowd: { looks: 5, tint: ['#fff0ea', '#b9a3b4'], at: [...row(-2.7, 1, [-6.9, 2], [-4.3, 4], [4.05, 0], [7.1, 3]), ...row(-2.25, 0, [-5.75, 3], [-3.45, 0], [3.0, 1], [5.75, 4], [6.55, 2])] }, music: 'fight' },
  { id: 'hydepark', name: 'HYDE PARK', line: 'The one hot day of the year', tint: '#fffdf0', light: { sky: '#8fd0f2', fog: [26, 110], up: '#eaf7ff', down: '#8fae6a', hemi: 2, key: '#fff2cf', kp: [3.6, 8, 4.6], ki: 2.7, rim: '#ffffff', rp: [-4, 4, -5], ri: 1.2 }, crowd: { looks: 6, tint: ['#ffffff', '#cfd6cc'], at: [...row(-2.75, 1, [-6.3, 4], [-3.55, 5], [3.4, 2], [6.7, 1]), ...row(-2.25, 0, [-7.1, 3], [-4.55, 0], [-2.75, 1], [2.7, 3], [4.15, 4], [6.0, 5])] }, music: 'fight' },
];

/* Music: files in snd/. from and to are the loop inside the file in seconds, g is how loud. menu plays on the menus. The files run on a little at both ends: don't trim them */
export const MUSIC = { menu: { file: 'music-menu', from: .25, to: 68.8214, g: .5 }, fight: { file: 'music-fight', from: .25, to: 34.5357, g: .27 } };
