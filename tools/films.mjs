/* FILMED in engine/scenes.js against the files in img/reels: everybody on the list has been filmed, and everybody who has been is on the list. node tools/films.mjs */
import { existsSync, readFileSync } from 'node:fs'; import { NAMES } from '../engine/sim.js'; import { FILMED, story } from '../engine/scenes.js';
const shots = (id, part) => { const f = new URL(`../img/reels/${id}-${part}.reel`, import.meta.url); if (!existsSync(f)) return {}; const b = readFileSync(f), n = b.readUInt32LE(0); return JSON.parse(b.subarray(4, 4 + n)).shots; }, bad = [];
const has = Object.fromEntries(Object.keys(NAMES).map(id => [id, { a: shots(id, 'a'), v: shots(id, 'v') }])), whole = id => ['hit', 'sky', 'car', 'crater'].every(k => has[id].v[k]) && !!(has[id].a.fist || has[id].a.bash);
for (const id of Object.keys(NAMES)) if (!!whole(id) !== FILMED.has(id)) bad.push(`${id}: ${FILMED.has(id) ? 'on the list, but not filmed' : 'filmed, but not on the list'}`);
for (const a of FILMED) for (const b of FILMED) if (a !== b) for (const n of [1, 2]) { const L = story(a, b, n), m = L.filter(c => !has[c.id][c.part][c.shot]); if (m.length > L.length * .4) bad.push(`${a} on ${b}, special ${n}: no ${m.map(c => c.id + ' ' + c.shot).join(', ')}`); }
console.log([...FILMED].join(' ')); bad.forEach(b => console.log('  ' + b)); console.log(bad.length ? 'FAIL' : 'PASS'); process.exit(bad.length ? 1 : 0);
