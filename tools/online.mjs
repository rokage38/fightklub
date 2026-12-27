/* Two sides of an online round over a pretend line: late, uneven and losing packets. Both must see the same fight, step for step.
   node tools/online.mjs [every nth pair] [which line: 0 to 4, or all]. With a second kind of browser engine to hand, run it there too and compare the last line: Safari's sums are not Chrome's */
import fs from 'node:fs';
import { Sim, Brain, NAMES } from '../engine/sim.js';
import { Session, pace, mark, delayFor } from '../engine/net.js';
import { THROW } from '../engine/grip.js';
const dir = new URL('../art/', import.meta.url), IDS = Object.keys(NAMES), every = +process.argv[2] || 1, which = process.argv[3], art = Object.fromEntries(IDS.map(id => [id, JSON.parse(fs.readFileSync(new URL(id + '.json', dir)))]));
/* name, one way in ms, how uneven, how much gets lost, how far apart packets with nothing new in them are (link.js thins them out by way of a server) */
const LINES = [['straight, 60 ms', 30, 25, .02, 0], ['straight, 160 ms', 80, 30, .02, 0], ['a bad line, 260 ms', 130, 90, .1, 0], ['by way of a server, 240 ms', 120, 110, 0, 45], ['by way of a far server, 440 ms', 215, 90, 0, 45]].filter((_, i) => which === undefined || +which === i);
let bad = 0, all = 2166136261;
for (const [name, one, jitter, loss, thin] of LINES) {
  let seed = 7, rounds = 0, undone = 0, deepest = 0, waits = 0, steps = 0, apart = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, ends = {}; let j = 0;
  for (const a of IDS) for (const b of IDS) {
    if (a === b || j++ % every) continue; const wire = [[], []], heard = [[], []], sent = [-99, -99]; let now = 0; const slam = P => THROW[[a, b][P.by]].ev.find(v => v[1] === 'slam')[0];
    const S = [0, 1].map(me => { const sim = new Sim(art, 5, [a, b]); sim.free = 1; sim.plus = process.env.PLUS ? 1 : 0; sim.cine = process.env.CINE ? 1 : 0; sim.fin = [true, true]; return new Session(sim, { me, n: 3, delay: delayFor(one * 2), hear: e => heard[me].push(e.k), send: (p, fresh) => { if (!fresh && now - sent[me] < thin) return; sent[me] = now; if (rnd() > loss) { let at = now + one + rnd() * jitter; if (thin) at = Math.max(at, wire[1 - me].at(-1)?.[0] || 0); wire[1 - me].push([at, p.slice(0)]); } } }); });
    const brain = [new Brain(0, .8), new Brain(1, .8)], acc = [0, 0], begin = [0, one]; let tail = 0;
    for (now = 0; now < 200000 && tail < 200; now += 1000 / 60) for (const i of [0, 1]) {
      const s = S[i]; if (now < begin[i]) continue; wire[i] = wire[i].filter(([at, p]) => { if (at > now) return true; s.take(p, one / 16.667); return false; }); acc[i] += pace(s.sim, slam) * s.rate * (i ? 1.002 : 1);      // no two phones' clocks agree
      while (acc[i] >= 1) { acc[i]--; const own = Object.create(s.sim); own.rnd = rnd; if (!s.step(() => brain[i].think(own))) break; } if (i && S.every(q => ['over', 'fin'].includes(q.sim.phase))) tail++;
    }
    const to = Math.min(S[0].sure, S[1].sure) - 1, m = S.map(s => mark(s.old[to])), end = heard.map(h => h.filter(k => k === 'over' || k === 'fin').join()), split = m[0] !== m[1] || S.some(s => s.split) || end[0] !== end[1] || !end[0]; if (split) { bad++; console.log('NOT THE SAME', name, a, b, m, end, S.map(s => [s.t, s.sure, s.split, s.sim.phase])); }
    all = Math.imul(all ^ m[0], 16777619) >>> 0; ends[end[0]] = (ends[end[0]] || 0) + 1; rounds++; for (const s of S) { undone += s.stats.undone; deepest = Math.max(deepest, s.stats.deepest); waits += s.stats.waits; steps += s.stats.steps; } apart = Math.max(apart, Math.abs(S[0].t - S[1].t));
  }
  console.log(`${name}: ${rounds} rounds, went back ${(undone / rounds / 2).toFixed(0)} times a round, ${deepest} steps at most, waited ${(waits / steps * 100).toFixed(2)}% of the time, at most ${apart} steps apart`, ends);
}
console.log(bad ? `${bad} ROUNDS DID NOT MATCH` : 'every round the same on both sides', all); process.exit(bad ? 1 : 0);
