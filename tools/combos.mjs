/* Every combo on the pause list, typed at different speeds by somebody who does not wait for the blows. node tools/combos.mjs */
import { readFileSync } from 'node:fs'; import { Sim, NONE, NAMES } from '../engine/sim.js'; import { named } from '../engine/combos.js';
const ids = Object.keys(NAMES), art = Object.fromEntries(ids.map(id => [id, JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)))])), bad = {}; let n = 0, lost = 0;
/* gaps: ticks between presses. 7 is as fast as anybody taps, 26 is slow. walk: he is holding the stick towards him all the while, as people do */
const GAPS = [7, 10, 14, 18, 22, 26];
for (const a of ids) for (const [name, keys] of named(a)) for (const gap of GAPS) for (const walk of [0, 1]) for (const b of ids.filter(q => q !== a).slice(0, 2)) for (const side of [0, 1]) for (const near of [1.1]) {
  if (walk && keys.some(k => k[0] === 'd')) continue; const s = new Sim(art, 1, side ? [b, a] : [a, b]), f = s.f[side]; s.free = keys.length > 8 ? 1 : 0; /* a run as long as that only goes to the end with free chains on, as they always are in the game */ s.t = 131; s.phase = 'fight'; s.f[0].x = -near / 2; s.f[1].x = near / 2; let got = 0;
  for (let t = 0; t < 420 && !got; t++) { const u = [NONE(), NONE()], i = Math.floor((t - 4) / gap), k = keys[i], on = t >= 4 && k; if (on) { const at = (t - 4) % gap; if (k[0] === 'd') u[side].y = -1; if (k[0] === 'f') u[side].x = f.d; if (at === 0) u[side][k.at(-1)] = 1; if (k.length > 1 && at > 5) u[side].x = u[side].y = 0; } if (walk && i < keys.length) u[side].x = f.d; s.step(u); for (const e of s.ev) if (e.k === 'combo' && e.name && (walk || e.name === name)) got = 1; s.ev = []; }
  n++; if (!got) { lost++; const q = `${a} ${name} (${keys.join(' ')})`; ((bad[q] ||= {})[gap + (walk ? 'w' : '')] ||= 0); bad[q][gap + (walk ? 'w' : '')]++; }
}
console.log(`${n} tries, ${lost} lost`); for (const k in bad) console.log('  ' + k, JSON.stringify(bad[k])); console.log(lost ? 'FAIL' : 'PASS'); process.exit(lost ? 1 : 0);
