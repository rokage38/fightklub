/* Getting past each other: over his head, or by throwing him behind you. Afterwards both face each other, and forward, back and the guard go by where the other man is now.
   node tools/sides.mjs */
import { readFileSync } from 'node:fs';
import { Brain, EDGE, NAMES, NONE, Sim } from '../engine/sim.js';
const ids = Object.keys(NAMES), art = Object.fromEntries(ids.map(id => [id, JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)))]));
let n = 0, bad = 0; const check = (ok, what) => { n++; if (!ok) { bad++; if (bad < 25) console.log('FAILED ' + what); } };
const start = (a, b, gap, i, at = 0) => { const s = new Sim(art, 5, i ? [b, a] : [a, b]); s.t = 200; s.phase = 'fight'; s.f[0].x = at - gap / 2; s.f[1].x = at + gap / 2; return s; };
const run = (s, t, go) => { const ev = []; for (let k = 0; k < t; k++) { s.step(go(k).map(u => ({ ...NONE(), ...u }))); ev.push(...s.ev); s.ev = []; } return ev; };
const facing = s => s.f.every(f => (s.foe(f).x - f.x) * f.d > 0);
for (const a of ids) for (const b of ids.filter(q => q !== a)) for (const i of [0, 1]) {
  const way = i ? -1 : 1, me = (u, v = {}) => i ? [v, u] : [u, v], who = `${a} and ${b}, side ${i}: `;
  let s = start(a, b, .95, i); run(s, 60, t => me(t < 4 ? { x: way, y: 1 } : {})); check((s.f[i].x - s.f[1 - i].x) * way > 0, who + 'does not get over him'); check(facing(s), who + 'not facing each other after a jump over');
  /* from here everything is the other way round: back is the way he came from the other man */
  const x = s.f[i].x; let c = structuredClone(s.f.map(f => ({ ...f }))); run(s, 12, () => me({ x: -way })); check(Math.abs(s.f[i].x - s.f[1 - i].x) <= Math.abs(x - c[1 - i].x) + .01, who + 'forward does not go towards him'); run(s, 20, () => me({}));
  { const f = s.f[i], g = s.f[1 - i]; g.x = f.x + f.d * .85; const ev = run(s, 40, t => me(t === 1 ? { L: 1 } : {}, { x: way * -1 })); check(ev.some(e => ['block', 'parry', 'catch'].includes(e.k)), who + 'holding back does not guard from the other side'); run(s, s.toss ? 300 : 60, () => me({})); }
  { const f = s.f[i], g = s.f[1 - i]; g.x = f.x + f.d * .85; const ev = run(s, 40, t => me(t === 1 ? { L: 1 } : {})); check(ev.some(e => e.k === 'hit' && e.by === i), who + 'does not hit him from the other side'); }
  s = start(a, b, .9, i); let ev = run(s, 400, t => me(t === 2 ? { x: -way, G: 1 } : {})); check(ev.some(e => e.k === 'slam'), who + 'no throw backwards'); check((s.f[i].x - s.f[1 - i].x) * way > 0 && facing(s), who + 'not on the other side after throwing him backwards');
  s = start(a, b, .9, i); ev = run(s, 400, t => me(t === 2 ? { G: 1 } : {})); check((s.f[i].x - s.f[1 - i].x) * way < 0 && facing(s), who + 'an ordinary throw changes sides');
  for (const at of [-EDGE + .45, EDGE - .45]) { s = start(a, b, .9, i, at); let far = 0; for (let t = 0; t < 70; t++) { const was = s.f.map(f => f.x); run(s, 1, () => me(t < 4 ? { x: way, y: 1 } : {})); s.f.forEach((f, k) => { far = Math.max(far, Math.abs(f.x - was[k])); }); } check(facing(s) && s.gap() > .7, who + 'left standing in each other at the end of the street'); check(far < .16, who + 'jumps sideways at the end of the street ' + far.toFixed(2)); }
}
/* and in whole fights: nobody who is free to move has his back to the other man */
let swaps = 0; for (let k = 0; k < 24; k++) { const s = new Sim(art, 11 + k, [ids[k % ids.length], ids[(k * 3 + 1) % ids.length === k % ids.length ? (k + 1) % ids.length : (k * 3 + 1) % ids.length]]), B = [new Brain(0, .5), new Brain(1, .5)]; let side = 1; const back = [0, 0]; for (let t = 0; t < 4000 && s.phase !== 'over'; t++) { s.step(B.map(q => q.think(s))); s.ev = []; for (const f of s.f) { if (!s.stop && !s.toss) back[f.i] = ['idle', 'walk', 'back'].includes(f.mv) && s.gap() > .1 && s.ahead(f) < 0 ? back[f.i] + 1 : 0; if (back[f.i] === 2) check(false, `${f.id} has his back to him`); } const d = Math.sign(s.f[1].x - s.f[0].x); if (d && d !== side) { side = d; swaps++; } } }
console.log(`${n} checks, ${bad} failed, sides changed ${swaps} times in 24 rounds`); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
