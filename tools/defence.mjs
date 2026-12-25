/* The drawn fight: everybody's way out, tried by every man against every other. node tools/defence.mjs */
import { readFileSync } from 'node:fs'; import { Sim, NONE, NAMES, EDGE } from '../engine/sim.js';
const ids = Object.keys(NAMES), art = Object.fromEntries(ids.map(id => [id, JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)))])), bad = []; let n = 0;
/* a and b face each other, x apart, and do what one(t, sim) and two(t, sim) say for so many ticks. Everything that was heard comes back */
const play = (a, b, one, two, ticks = 240, gap = 1, at = 0) => { const s = new Sim(art, 1, [a, b]), heard = []; s.t = 131; s.phase = 'fight'; s.f[0].x = at - gap / 2; s.f[1].x = at + gap / 2; for (let t = 0; t < ticks; t++) { s.step([{ ...NONE(), ...one?.(t, s) }, { ...NONE(), ...two?.(t, s) }]); heard.push(...s.ev.map(e => ({ ...e, t }))); s.ev = []; } return { s, heard, has: k => heard.some(e => e.k === k), g: s.f[1] }; };
/* somebody who catches blows does that instead of a parry, and throws them with it */
const turned = r => r.has('parry') || r.has('catch') && r.has('slam');
const must = (ok, what) => { n++; if (!ok) bad.push(what); }, tap = (k, at) => t => t === at ? { [k]: 1 } : {};
for (const a of ids) for (const b of ids) {
  if (a === b) continue; const who = `${a} on ${b}: `, throwing = tap('G', 5), jab = tap('L', 5), kick = tap('H', 5);
  let r = play(a, b, throwing); must(r.has('slam') && r.g.hp < 100, who + 'a throw nobody answers must land');
  /* counted from the moment he is held */
  let hold = -1; play(a, b, throwing, (t, s) => { if (s.toss && hold < 0) hold = t - 1; return {}; }); must(hold >= 5 && hold === 5, who + 'he must be held when expected (' + hold + ')');
  r = play(a, b, throwing, tap('G', hold + 11)); must(r.has('escape') && r.g.hp === 100 && r.s.f[0].hp === 100, who + 'throw pressed in time must break it');
  r = play(a, b, throwing, tap('G', hold + 29)); must(!r.has('escape'), who + 'throw pressed late must not break it');
  const lands = play(a, b, jab).heard.find(e => e.k === 'hit')?.t; must(lands, who + 'the jab must land');
  r = play(a, b, jab, t => ({ block: t >= lands - 4 })); must(turned(r) && r.g.hp === 100, who + 'a fresh guard must turn the jab');
  if (!r.has('catch')) { const at = r.heard.find(e => e.k === 'parry')?.t; r = play(a, b, jab, t => ({ block: t >= lands - 4 && t <= at, ...(t === at + 13 ? { L: 1 } : {}) })); must(r.heard.some(e => e.k === 'hit' && e.i === 0), who + 'after a parry he must be able to hit back'); }
  r = play(a, b, jab, t => ({ block: t >= 0 })); must(!r.has('parry') && !r.has('catch') && r.has('block'), who + 'a guard held all along is only a guard');
  r = play(a, b, jab, t => ({ block: t % 4 < 2 })); must(!r.has('parry') && !r.has('catch'), who + 'tapping the guard over and over must not parry');
  /* the same by holding back, which is how people do it: the second one stands on the right, so back is 1 */
  r = play(a, b, jab, () => ({ x: 1 })); must(r.has('block') && !r.has('hit') && !r.has('parry'), who + 'holding back must stop the jab'); must(r.s.f[1].x > r.s.f[0].x + 1.2 || r.s.f[1].x > EDGE - .3, who + 'and he walks away when it is over');
  r = play(a, b, kick, () => ({ x: 1, y: -1 })); must(!r.has('hit') || art[a].moves.kick?.y > 1.5 , who + 'crouching and holding back');
  r = play(a, b, t => t === 5 ? { L: 1 } : {}, t => ({ x: t >= lands - 4 ? 1 : 0 })); must(turned(r) && r.g.hp === 100, who + 'back, just in time, must turn the jab');
  r = play(a, b, tap('G', 5), () => ({ x: 1 })); must(r.has('slam'), who + 'a throw beats a man holding back');
  /* put down by a throw, then the ways up */
  const rises = say => { let t0 = -1, x0, kind = ''; const q = play(a, b, throwing, (t, s) => { const g = s.f[1]; if (g.mv === 'down' && t0 < 0) { t0 = t; x0 = g.x; } if (t0 >= 0 && g.mv !== 'down' && !kind) kind = [g.mv, t - t0, g.x - x0].join(); return g.mv === 'down' ? say : {}; }, 300); const [mv, t] = kind.split(','); return { mv, t: +t, x: q.g.x - x0, q }; };
  const plain = rises({}), stay = rises({ y: -1 }), roll = rises({ x: 1 }), swing = rises({ H: 1 }); must(plain.mv === 'idle', who + 'he gets up'); must(stay.t > plain.t + 30 && stay.t < plain.t + 60, who + `he may stay down, not for ever (${plain.t}, ${stay.t})`); must(roll.mv === 'roll' && (roll.x > .9 || roll.q.g.x > EDGE - .1), who + `he rolls clear (${roll.x.toFixed(2)})`); must(swing.mv === 'kick', who + 'he comes up with a kick');
}
console.log(`${n} checks, ${bad.length} failed`); for (const b of bad.slice(0, 40)) console.log('  ' + b); console.log(bad.length ? 'FAIL' : 'PASS'); process.exit(bad.length ? 1 : 0);
