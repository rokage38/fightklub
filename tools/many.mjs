/* A Rumble on several devices over pretend lines: late, uneven, losing packets, and one that goes dead for a while. Everybody must see the same one, step for step, and the slow ones must not hold up the rest.
   node tools/many.mjs [how many]. With a second kind of browser engine to hand, run it there too and compare the last line */
import { readFileSync } from 'node:fs';
import { Rumble, Rumbler } from '../engine/rumble.js';
import { Host, Guest } from '../engine/many.js';
import { keep, mark, unpack } from '../engine/net.js';
import { split } from '../engine/rules.js';
import { NAMES } from '../engine/sim.js';
/* everybody there ever was, now that the last two are a fight of their own, and whether it is over: the ending has been set off, or it has ended without one */
const all8 = s => s.old || s.f, done = s => s.ended;
const N = +process.argv[2] || 10, IDS = Object.keys(NAMES), art = {}; for (const id of IDS) art[id] = JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)));
/* one way in ms, how uneven, how much gets lost, how far apart packets are, when it goes dead and for how long */
const LINES = [[30, 25, .02, 0], [220, 110, .03, 40], [90, 60, .1, 33], [40, 20, .01, 0, 15000, 9000], [120, 40, .02, 33], [25, 10, 0, 0], [60, 30, .02, 0]];
/* and a different way of playing each time (engine/rules.js) */
const SETS = process.argv[3] === 'tag' ? [{ mode: 'tag', heal: 2 }, { mode: 'tag', mins: 1 }] : process.argv[3] === 'cup' ? [{ mode: 'cup' }] : process.argv[3] === 'rules' ? [{ mode: 'king', wins: 2 }, { lives: 2 }, { teams: 'two', lives: 2 }, { teams: 'pairs' }, { mins: 1, lives: 3 }, { mode: 'king', wins: 3, junk: 0 }] : [{}];
let bad = 0, all = 2166136261; let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; Math.random = rnd;
for (let k = 0; k < N; k++) {
  const men = 4 + k % 4, line = IDS.map((_, i) => IDS[(i * 2 + k) % IDS.length]).slice(0, k % 2 ? Math.max(4, men) : 8), opt = { start: k % 2 ? 4 : 8, people: Array.from({ length: men }, (_, i) => i), rules: SETS[k % SETS.length] }; if (opt.rules.mode === 'cup' && line.length < 8 && line.length > 4) line.push(...IDS.filter(q => !line.includes(q)).slice(0, 8 - line.length)); opt.sides = split({ mode: 'rumble', ...opt.rules }, [-1, 1, 1], line.length); const make = () => new Rumble(art, 100 + k, line, opt); let now = 0; const heard = line.map(() => []), brain = line.map((_, i) => new Rumbler(i, .6)), wires = [];
  const H = new Host(make(), { me: 0, brains: line.map((_, i) => new Rumbler(i, .4)), n: k, now: () => now, hear: e => heard[0].push(e.k) }), G = []; for (let i = 1; i < men; i++) {
    const [one, jit, loss, gap, dead = 1e9, long = 0] = LINES[(i - 1 + k) % LINES.length], up = [], down = [], off = () => now > dead && now < dead + long, last = [-99, -99], put = (w, q, b, fresh) => { if (off() || !fresh && now - last[q] < gap - .5) return; last[q] = now; if (rnd() > loss) w.push([now + one + rnd() * jit, b.slice(0)]); };
    const g = new Guest(make(), { me: i, all: line.length, n: k, hear: e => heard[i].push(e.k), send: (b, f) => put(up, 0, b, f) }); H.seat(i, b => put(down, 1, b)); G.push({ g, up, down, off, acc: 0, waits: 0, i });
  }
  let end = 0; const hands = (s, i) => { const f = all8(s)[i]; if (!f) return brain[i].constructor && { x: 0, y: 0, block: 0, L: 0, H: 0, G: 0, S: 0 }; if (f.out) return { x: (s.t >> 6) + i & 1 ? 1 : -1, y: 0, block: 0, L: rnd() < .1 ? 1 : 0, H: 0, G: 0, S: 0, X: 0 }; const o = Object.create(s); o.rnd = rnd; return brain[i].think(o); }; const top = [];
  for (now = 0; now < 60000 * 14 && end < 400; now += 1000 / 60) {
    H.step(() => hands(H.sim, 0)); if (done(H.sim)) end++;
    for (const q of G) { const arrive = (w, f) => { for (let j = w.length - 1; j >= 0; j--) if (w[j][0] <= now) { const [[, b]] = w.splice(j, 1); f(b); } }; arrive(q.up, b => H.take(q.i, b)); arrive(q.down, b => q.g.take(b)); if (q.off()) continue; q.acc += q.g.rate * (1 + q.i * .0007); while (q.acc >= 1) { q.acc--; if (!q.g.step(() => hands(q.g.sim, q.i))) { q.acc = 0; break; } } }
  }
  const T = Math.floor((Math.min(...G.map(q => q.g.sure)) - 1) / 1), all0 = G.map(q => mark(q.g.old[T] || {f: []})), fresh = make(); for (let t = 0; t < T; t++) { fresh.step(Array.from(H.log[t], unpack)); fresh.ev = []; } const real = mark(keep(fresh));
  const ok = done(H.sim) && all0.every(m => m === real) && G.every(q => !q.g.split && heard[q.i].some(e => e === 'over' || e === 'fin')); if (!ok) { bad++; console.log('FAILED', k, H.sim.phase, T, real, all0, G.map(q => [q.g.split, q.g.t, q.g.got, q.g.sure, heard[q.i].some(e => e === 'over' || e === 'fin')])); } all = Math.imul(all ^ real, 16777619) >>> 0;
  console.log(`${men} players, ${(H.t / 60).toFixed(0)} s:`, G.map(q => `${LINES[(q.i - 1 + k) % LINES.length][0]} ms late: went back ${q.g.stats.undone}, ${q.g.stats.deepest} at most, stood still ${(q.g.stats.waits / 60).toFixed(1)} s, own buttons ${q.g.delay}`).join(' | '));
}
console.log(bad ? `${bad} FAILED` : 'PASS', all); process.exit(bad ? 1 : 0);
