/* How long a round lasts and who wins, with the computer on both sides: everybody against everybody, from both ends. node tools/rounds.mjs [level 0 to 1, .5 is normal] [how many times] */
import { readFileSync } from 'node:fs'; import { Sim, NAMES, Brain } from '../engine/sim.js';
const level = +(process.argv[2] ?? .5), times = +(process.argv[3] ?? 3), ids = Object.keys(NAMES), art = Object.fromEntries(ids.map(id => [id, JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)))]));
const wins = Object.fromEntries(ids.map(id => [id, [0, 0]])), secs = []; let clock = 0, seed = 1;
for (let k = 0; k < times; k++) for (const a of ids) for (const b of ids) {
  if (a === b) continue; const s = new Sim(art, seed += 7, [a, b]), B = [new Brain(0, level), new Brain(1, level)]; s.free = 1; s.plus = process.env.PLUS ? 1 : 0; while (s.phase !== 'over' && s.t < 9000) { s.step(B.map(q => q.think(s))); s.ev = []; }
  secs.push((99 * 60 - s.clock) / 60); if (s.clock <= 0) clock++; for (const f of s.f) { wins[f.id][1]++; if (f.i === s.win) wins[f.id][0]++; }
}
secs.sort((a, b) => a - b); console.log(`${secs.length} rounds, ${(secs.reduce((a, b) => a + b) / secs.length).toFixed(0)} seconds on average, half of them ${secs[secs.length >> 2].toFixed(0)} to ${secs[secs.length * 3 >> 2].toFixed(0)}. ${clock} went to the clock`);
console.log(ids.map(id => `${id} ${Math.round(wins[id][0] / wins[id][1] * 100)}%`).join('  '));
