/* Nobody may jump on the screen: sixty fights begun against each end of the floor, and how far each man moves in one tick. node tools/smooth.mjs */
import { readFileSync } from 'node:fs'; import { Sim, NAMES, Brain } from '../engine/sim.js';
const ids = Object.keys(NAMES), art = Object.fromEntries(ids.map(id => [id, JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)))])), bad = {}; let n = 0, fails = 0;
const SIDE = .4, DOWN = .35;     // metres in a tick. Somebody thrown is carried, and is not counted, and nor is what a hard blow sends him back by (push): that is speed, not a jump
for (let seed = 1; seed <= 60; seed++) {
  const a = ids[seed % ids.length], b = ids[(seed * 4 + 3) % ids.length], s = new Sim(art, seed, [a, b === a ? ids[(seed + 1) % ids.length] : b]), B = [new Brain(0, .8), new Brain(1, .8)]; s.free = 1; s.plus = process.env.PLUS ? 1 : 0; s.t = 131; s.phase = 'fight'; s.f[0].x = seed & 1 ? 2.7 : -3.8; s.f[1].x = seed & 1 ? 3.8 : -2.7;
  for (let t = 0; t < 1500 && s.phase === 'fight'; t++) {
    const was = s.f.map(f => [f.x, f.up, f.mv, Math.abs(f.push) / 60]), held = s.toss; s.step(B.map(q => q.think(s))); s.ev = []; if (held || s.toss) continue;
    s.f.forEach((f, i) => { const [x, up, mv, sent] = was[i]; n++; for (const [v, most, how] of [[Math.abs(f.x - x) - sent, SIDE, 'sideways'], [up - f.up, DOWN, 'to the floor']]) if (v > most) { fails++; bad[`${how}, ${mv} to ${f.mv}`] = Math.max(bad[`${how}, ${mv} to ${f.mv}`] || 0, v); } });
  }
}
console.log(`${n} steps, ${fails} jumps`); for (const k in bad) console.log('  ' + k, bad[k].toFixed(2)); console.log(fails ? 'FAIL' : 'PASS'); process.exit(fails ? 1 : 0);
