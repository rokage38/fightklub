/* The host of a Rumble drops out in the middle and somebody else carries on with it, twice over, over pretend lines. Everybody must still see the same one, step for step, right to the end.
   node tools/heir.mjs [how many] */
import { readFileSync } from 'node:fs';
import { Rumble, Rumbler } from '../engine/rumble.js';
import { Host, Guest } from '../engine/many.js';
import { keep, mark, unpack } from '../engine/net.js';
import { NAMES, NONE } from '../engine/sim.js';
/* everybody there ever was, now that the last two are a fight of their own, and whether it is over: the ending has been set off, or it has ended without one */
const all8 = s => s.old || s.f, done = s => s.phase === 'over' || s.phase === 'fin';
const N = +process.argv[2] || 6, IDS = Object.keys(NAMES).filter(id => id !== 'mo'), art = {}; for (const id of IDS) art[id] = JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)));
const LATE = [[30, 20, .02], [110, 40, .05], [60, 60, .08], [200, 80, .03], [20, 10, 0]]; let bad = 0, seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; Math.random = rnd;
for (let k = 0; k < N; k++) {
  const men = 3 + k % 4, line = IDS.map((_, i) => IDS[(i * 2 + k) % IDS.length]).slice(0, 8), opt = { start: 8, people: Array.from({ length: men }, (_, i) => i) }, make = () => new Rumble(art, 300 + k, line, opt), brain = line.map((_, i) => new Rumbler(i, .5)), brains = () => line.map((_, i) => new Rumbler(i, .5)); let now = 0, wires = [], slow = 0;
  const heard = Array.from({ length: men }, () => []), hear = i => e => heard[i].push(e.k), wire = (a, b, f) => { const [one, jit, loss] = LATE[(Math.max(a, b) + k) % LATE.length]; return x => { if (rnd() > loss) wires.push([now + one + rnd() * jit, a, b, x.slice(0), f]); }; };
  let boss = 0; const P = Array.from({ length: men }, (_, i) => ({ i, on: true, acc: 0 })), take = (to, from, b) => { const q = P[to]; if (!q?.on || !P[from].on) return; if (q.i === boss) q.net.take(from, b); else if (from === boss) q.net.take(b); };
  P[0].net = new Host(make(), { me: 0, brains: brains(), n: 7, now: () => now, hear: hear(0) }); for (let i = 1; i < men; i++) { P[i].net = new Guest(make(), { me: i, all: 8, n: 7, now: () => now, hear: hear(i), again: make, send: b => wire(i, boss, 'up')(b) }); P[0].net.seat(i, wire(0, i, 'down')); }
  const drops = [600 + rnd() * 900, 1700 + rnd() * 1200], hands = (s, i) => { if (all8(s)[i].out) return NONE(); const o = Object.create(s); o.rnd = rnd; return brain[i].think(o); }; let end = 0, tick = 0, took = 0, moves = [];
  for (; now < 60000 * 6 && end < 500; now += 1000 / 60, tick++) {
    if (drops.length && tick > drops[0] && P.filter(q => q.on).length > 1) { drops.shift(); P[boss].on = false; const next = P.find(q => q.on); boss = -1; moves.push([now + 5000, () => { const at = Date.now(), left = P.filter(q => q.on && q !== next), old = next.net.got; boss = next.i; next.net = Host.heir(next.net, { brains: brains(), hold: left.map(q => q.i) }); slow = Math.max(slow, Date.now() - at); took++; for (const q of left) moves.push([now + 800 + rnd() * 3000, () => { q.net.cut(next.net.from); next.net.seat(q.i, wire(next.i, q.i, 'down')); }]); if (next.net.t !== old) console.log('the heir starts at the wrong step'); }]); }
    for (const m of moves.filter(m => m[0] <= now)) { moves.splice(moves.indexOf(m), 1); m[1](); } for (const w of wires.filter(w => w[0] <= now)) take(w[2], w[1], w[3]); wires = wires.filter(w => w[0] > now);
    for (const q of P) { if (!q.on) continue; if (q.i === boss) { q.net.step(() => hands(q.net.sim, q.i)); if (done(q.net.sim)) end++; continue; } q.acc += q.net.rate; while (q.acc >= 1) { q.acc--; if (!q.net.step(() => hands(q.net.sim, q.i))) { q.acc = 0; break; } } }
  }
  const H = P[boss].net, G = P.filter(q => q.on && q.i !== boss), T = Math.min(H.t, ...G.map(q => q.net.sure)) - 1, fresh = make(); for (let t = 0; t < T; t++) { fresh.step(Array.from(H.log[t], unpack)); fresh.ev = []; } const real = mark(keep(fresh)), same = G.every(q => mark(q.net.old[T]) === real && !q.net.split), once = [P[boss], ...G].every(q => heard[q.i].filter(e => e === 'over' || e === 'fin').length === 1);
  const ok = done(H.sim) && took === (men > 2 ? 2 : 1) && same && once; if (!ok) bad++; console.log(ok ? 'ok    ' : 'FAILED', `${men} players, ${took} hosts gone, ${(H.t / 60).toFixed(0)} s, taking over took ${slow} ms, everybody the same ${same}, the end heard once ${once}, went back at most ${G.map(q => q.net.stats.deepest).join('/')}`);
}
console.log(bad ? `${bad} FAILED` : 'PASS'); process.exit(bad ? 1 : 0);
