/* The world of the game: its name, what it says, who is in it and where they fight. The engine takes everything from here, so another world is another copy of this folder and of art/.
   Colours and lettering are at the top of index.html. How to add or change a fighter: README.md at the top */
import pun from './fighters/pun.js';
import ahmz from './fighters/ahmz.js';
import gus from './fighters/gus.js';
import yas from './fighters/yas.js';
import bk from './fighters/bk.js';
import scribz from './fighters/scribz.js';
import aram from './fighters/aram.js';
import hass from './fighters/hass.js';
import mo from './fighters/mo.js';
import wishah from './fighters/wishah.js';
import aliab from './fighters/aliab.js';
import guard from './fighters/guard.js';
import ro from './fighters/ro.js';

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
  mo,
  aram,
  ro,
  bk,
  hass,
  ahmz,
  scribz,
  wishah,
  aliab,
  guard,      // hidden: nobody can pick him, and he only comes when a fight asks for him
];
/* the select screen's rows: [heading, ids]. [id, 'NAME'] is shown locked: with their face if they are drawn, as a shadow if they are only a name so far. To unlock somebody take them out of LOCKED. Somebody with no fighter yet is added on the end of ROWS */
const LOCKED = [];
/* an id is somebody who can be picked, a pair is a name and nothing else until they are drawn. aliab and aliwhite are two different people */
const SPECIAL = ['aliab', ['strapz', 'STRAPZ'], ['adnan', 'ADNAN'], ['netanyahu', 'NETANYAHU'], 'wishah', ['aliwhite', 'ALI']];
export const ROWS = [['', FIGHTERS.filter(f => !f.hidden && !SPECIAL.includes(f.id)).map(f => LOCKED.includes(f.id) ? [f.id, f.name] : f.id)], ['SPECIAL CHARACTERS', SPECIAL]];
/* who you start with, and against whom */
export const START = ['ro', 'pun'];

/* Where they fight. id: the file in world/arenas and the picture img/arena-<id>.webp. tint: the light of the place, laid over the drawings.
   light: sky, fog [near, far], light from above and below, the main lamp (colour, place, strength) and the one from behind. crowd: how many people are in img/crowd-<id>.webp (looks), the light on the front row and the back one (tint), and row(z, 1 for the back row, [x, which of them], ...). music: a name from MUSIC */
const row = (z, back, ...who) => who.map(([x, i]) => [x, 0, z, i, back]);
export const PLACES = [
  { id: 'edgware', name: 'EDGWARE ROAD', line: 'Past midnight, shisha still going', tint: '#f3e2fb', light: { sky: '#1d1638', fog: [16, 60], up: '#b79cf5', down: '#5a3a4e', hemi: 1.55, key: '#ffd3a0', kp: [-2.8, 7.4, 5.4], ki: 2.5, rim: '#ff5fae', rp: [4, 4, -5], ri: 2 }, crowd: { looks: 7, tint: ['#e6dcf5', '#9a8cc0'], at: [...row(-2.75, 1, [-7.3, 5], [-5.75, 0], [-3.7, 6], [3.55, 1], [5.6, 4], [7.2, 3]), ...row(-2.3, 0, [-6.6, 3], [-4.45, 2], [-2.95, 1], [2.85, 0], [4.25, 5], [6.45, 2], [7.9, 6])] } },
  { id: 'mayfair', name: 'MAYFAIR', line: 'Dusk, the rental cars are out', tint: '#ffe6d8', light: { sky: '#8b6aa6', fog: [20, 80], up: '#ffd9cf', down: '#7a5a78', hemi: 1.7, key: '#ffd29a', kp: [-4, 6.4, 4.6], ki: 2.5, rim: '#9fb4ff', rp: [4, 4, -5], ri: 1.6 }, crowd: { looks: 5, tint: ['#fff0ea', '#b9a3b4'], at: [...row(-2.7, 1, [-6.9, 2], [-4.3, 4], [4.05, 0], [7.1, 3]), ...row(-2.25, 0, [-5.75, 3], [-3.45, 0], [3.0, 1], [5.75, 4], [6.55, 2])] } },
  { id: 'hydepark', name: 'HYDE PARK', line: 'The one hot day of the year', tint: '#fffdf0', light: { sky: '#8fd0f2', fog: [26, 110], up: '#eaf7ff', down: '#8fae6a', hemi: 2, key: '#fff2cf', kp: [3.6, 8, 4.6], ki: 2.7, rim: '#ffffff', rp: [-4, 4, -5], ri: 1.2 }, crowd: { looks: 6, tint: ['#ffffff', '#cfd6cc'], at: [...row(-2.75, 1, [-6.3, 4], [-3.55, 5], [3.4, 2], [6.7, 1]), ...row(-2.25, 0, [-7.1, 3], [-4.55, 0], [-2.75, 1], [2.7, 3], [4.15, 4], [6.0, 5])] } },
  { id: 'hp', name: 'HP', line: 'Home time, everybody at the gates', tint: '#fffaf0', light: { sky: '#a9cfe8', fog: [26, 110], up: '#eef6ff', down: '#8d8a88', hemi: 1.95, key: '#fff0d2', kp: [-3.8, 7.6, 4.8], ki: 2.6, rim: '#ffffff', rp: [4, 4, -5], ri: 1.2 }, crowd: { looks: 7, tint: ['#ffffff', '#c6cad0'], at: [...row(-2.8, 1, [-7.4, 4], [-5.7, 1], [-3.9, 6], [3.6, 0], [5.5, 3], [7.3, 2]), ...row(-2.3, 0, [-6.6, 3], [-4.8, 0], [-3.0, 2], [2.8, 5], [4.5, 1], [6.4, 4], [8.0, 6])] } },
  { id: 'wcs', name: 'WCS', line: 'Break time, nobody going back in', tint: '#fff6e6', light: { sky: '#8fc4ee', fog: [26, 110], up: '#eaf4ff', down: '#a8987c', hemi: 1.95, key: '#ffeec6', kp: [3.8, 7.8, 4.6], ki: 2.6, rim: '#ffffff', rp: [-4, 4, -5], ri: 1.2 }, crowd: { looks: 7, tint: ['#ffffff', '#c9c7c4'], at: [...row(-2.8, 1, [-7.4, 2], [-5.6, 6], [-3.8, 0], [3.5, 3], [5.4, 1], [7.2, 4]), ...row(-2.3, 0, [-6.5, 1], [-4.7, 3], [-2.9, 5], [2.9, 2], [4.4, 0], [6.3, 6], [7.9, 5])] } },
  { id: 'westway', name: 'WESTWAY', line: 'Under the flyover, winner stays on', tint: '#ffeccf', light: { sky: '#d9b88a', fog: [22, 90], up: '#ffe6c4', down: '#55704a', hemi: 1.65, key: '#ffd08a', kp: [4.6, 6.2, 4.4], ki: 2.6, rim: '#ffb765', rp: [4, 4, -5], ri: 1.7 }, crowd: { looks: 7, tint: ['#fff1dc', '#bfb09a'], at: [...row(-2.8, 1, [-7.4, 4], [-5.6, 2], [-3.8, 5], [3.6, 0], [5.5, 3], [7.3, 1]), ...row(-2.3, 0, [-6.5, 6], [-4.7, 0], [-2.9, 3], [2.8, 4], [4.5, 2], [6.4, 5], [8.0, 6])] } },
  { id: 'hallfield', name: 'HALLFIELD ESTATE', line: 'All the neighbours have come down', tint: '#fffaf0', light: { sky: '#a9cfe8', fog: [26, 110], up: '#eef6ff', down: '#9a9384', hemi: 1.95, key: '#fff0d2', kp: [-3.8, 7.6, 4.8], ki: 2.6, rim: '#ffffff', rp: [4, 4, -5], ri: 1.2 }, crowd: { looks: 7, tint: ['#ffffff', '#c9cbca'], at: [...row(-2.8, 1, [-7.4, 5], [-5.6, 1], [-3.8, 3], [3.6, 6], [5.5, 0], [7.3, 4]), ...row(-2.3, 0, [-6.5, 2], [-4.7, 6], [-2.9, 0], [2.8, 1], [4.5, 5], [6.4, 3], [8.0, 2])] } },
  { id: 'frampton', name: 'FRAMPTON STREET', line: 'Sun going down, market packed up', tint: '#fff0dc', light: { sky: '#b9d3e6', fog: [26, 110], up: '#fff0dd', down: '#86777a', hemi: 1.8, key: '#ffdba0', kp: [3.8, 7, 4.6], ki: 2.6, rim: '#ffe0b0', rp: [-4, 4, -5], ri: 1.4 }, crowd: { looks: 7, tint: ['#fff7ea', '#c4b9b0'], at: [...row(-2.8, 1, [-7.4, 1], [-5.6, 4], [-3.8, 2], [3.6, 5], [5.5, 6], [7.3, 3]), ...row(-2.3, 0, [-6.5, 0], [-4.7, 6], [-2.9, 3], [2.8, 0], [4.5, 4], [6.4, 2], [8.0, 1])] } },
];

/* Music: files in snd/. from and to are the loop inside the file in seconds, g is how loud. menu plays on the menus. The files run on a little at both ends: don't trim them */
/* somebody's own track, for the ending they do. By fighter, or by fighter and which ending if they have two ('ro+1'). file: in snd/, made with tools/anthem.sh. drop: seconds into that file where it kicks in, which is put on the big hit (HITS in engine/anthems.js), or which second goes with which blow if the ending has a song of its own (song in world/fighters). g: how loud */
export const ANTHEMS = { bk: { file: 'own-bk', drop: 12, g: .8 }, ahmz: { file: 'own-ahmz', drop: 4.096, g: .8 }, yas: { file: 'own-yas', drop: 2.127, g: .8 }, scribz: { file: 'own-scribz', drop: 3.115, g: .8 }, ro: { file: 'own-ro2', drop: 10.824, g: .8 }, mo: { file: 'own-mo', drop: 16.67, g: .8 }, gus: { file: 'own-gus', drop: 3.5, g: .8 }, aram: { file: 'own-aram', drop: 4, g: .8 }, hass: { file: 'own-hass', drop: 9.8, g: .8 }, aliab: { file: 'own-aliab', drop: 3.05, g: .8 }, wishah: { file: 'own-wishah', drop: 12, g: .8, film: 'film-wishah' } };
/* the same songs going on under the next round, once one of them has ended a round: by the file they have in ANTHEMS. file: a loop in snd/ from .25 to `to`, made with tools/carry.py. off: what to add to a second in his own file to be at the same beat of the loop. beats: how many are in it, on: where the first one is. g: how loud in the fight */
export const LOOPS = {
  'own-ahmz': { file: 'loop-ahmz', to: 14.7998, off: -8.02, beats: 32, on: .37, g: .32 }, 'own-aram': { file: 'loop-aram', to: 14.1538, off: -8.235, beats: 32, on: .1, g: .32 }, 'own-bk': { file: 'loop-bk', to: 7.0339, off: -13.117, beats: 16, on: .34, g: .32 },
  'own-gus': { file: 'loop-gus', to: 28.0761, off: -15.51, beats: 64, on: .41, g: .32 }, 'own-hass': { file: 'loop-hass', to: 15.2671, off: -9.445, beats: 32, on: .19, g: .32 }, 'own-mo': { file: 'loop-mo', to: 23.45, off: -4.608, beats: 58, on: .12, g: .36 },
  'own-ro2': { file: 'loop-ro', to: 17.9344, off: -5.21, beats: 28, on: .28, g: .32 }, 'own-scribz': { file: 'loop-scribz', to: 30.6725, off: 3.061, beats: 72, on: .02, g: .32 }, 'own-yas': { file: 'loop-yas', to: 13.4241, off: -5.54, beats: 20, on: .3, g: .32 }, 'own-aliab': { file: 'loop-aliab', to: 24.7086, off: -15.685, beats: 64, on: .11, g: .32 },
  'own-wishah': { file: 'loop-wishah', to: 23.9949, off: -11.752, beats: 48, on: 0, g: .32 },
};
/* what everybody walks out to before a Rumble. each: seconds for every one of them, two beats. drop: where the beat drops, which is when the bell goes */
export const WALK = { file: 'own-walk', drop: 6.76, each: .845, g: .8 };
/* beats: how many there are in the loop, the first of them right at from. bar: which one is the first of a bar, if that is not the first. With them a song can be mixed into the next one */
export const MUSIC = { menu: { file: 'music-menu', from: .25, to: 68.8214, g: .5 }, fight: { file: 'music-fight', from: .25, to: 34.5357, g: .27, beats: 80 }, whip: { file: 'music-whip', from: .25, to: 60.894, g: .22, beats: 80, bar: 1 }, dior: { file: 'music-dior', from: .25, to: 40.8133, g: .22, beats: 96, bar: 2 }, mobb: { file: 'music-mobb', from: .25, to: 40.7847, g: .22, beats: 64 } };
/* the fights draw from these like a shuffled deck, a new one for every round */
export const FIGHTS = ['fight', 'whip', 'dior', 'mobb'];
