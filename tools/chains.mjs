/* Free chains, see engine/chains.js: every press, in every place, for every fighter. node tools/chains.mjs */
import { readFileSync } from 'node:fs'; import { POWERS, Sim, NONE, NAMES } from '../engine/sim.js'; import { sitting } from '../engine/chains.js';
const ids = Object.keys(NAMES), art = Object.fromEntries(ids.map(id => [id, JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)))])), bad = {}; let n = 0, fails = 0; const ok = (v, why) => { n++; if (!v) { fails++; bad[why] = (bad[why] || 0) + 1; } };
const start = (a, b, side) => { const s = new Sim(art, 1, side ? [b, a] : [a, b]); s.free = 1; s.t = 131; s.phase = 'fight'; s.f[0].x = -.5; s.f[1].x = .5; return s; };
/* put: where the first one leaves him. He presses the next one as soon as the last has landed. */
function run(s, side, keys, put) {
  const f = s.f[side], g = s.f[1 - side], log = []; let i = 0, wait = 0, done = 0;
  for (let t = 0; t < 900 && !done; t++) {
    const u = [NONE(), NONE()], k = keys[i]; if (k && wait <= 0) { if (k[0] === 'd') u[side].y = -1; if (k[0] === 'f') u[side].x = f.d; u[side][k.at(-1)] = 1; i++; wait = 999; }
    s.step(u); wait--; for (const e of s.ev) { if (e.k === 'hit') { log.push({ sit: sitting(g), mv: e.mv, n: f.combo }); wait = 2; if (put && log.length === 1) { if (put === 'bent' || put === 'turn') g.pose = put; else if (put !== 'stand') { s.go(g, 'down'); if (put === 'air') { g.air = 1; g.up = .5; g.vy = .04; } } } } if (['slip', 'slam', 'grab'].includes(e.k)) log.push(e); if (e.k === 'slip') done = 1; } s.ev = []; if (i === keys.length && wait < 960) done = 1; if (g.hp < 40) g.hp = 100;
  } return log;
}
for (const a of ids) for (const b of ids.filter(q => q !== a).slice(-3)) for (const side of [0, 1]) for (const sit of ['stand', 'bent', 'turn', 'air', 'floor']) for (const k of ['L', 'fL', 'dL', 'H', 'fH', 'dH']) {
  const l = run(start(a, b, side), side, ['L', k], sit).filter(e => e.mv); ok(l.length === 2 && l[1].n === 2, `${a}: ${k} does not follow on when he is at ${sit}`);
}
/* nobody can go on for ever, and mashing gets nowhere. Taking a chain over is in tools/steal.mjs */
for (const a of ids) for (const side of [0, 1]) { const b = ids.find(q => q !== a);
  for (const k of ['L', 'H', 'dL']) { const l = run(start(a, b, side), side, Array(20).fill(k)), most = k === 'L' && POWERS[a].roll ? 12 : 8; /* the rolling punch is the one thing that is there to be mashed, and it has an end too */ ok(l.filter(e => e.mv).length < most, `${a}: pressing ${k} over and over gives ${l.filter(e => e.mv).length}`); }
}
console.log(`${n} checks, ${fails} failed`); for (const k in bad) console.log('  ' + k, bad[k]); console.log(fails ? 'FAIL' : 'PASS'); process.exit(fails ? 1 : 0);
