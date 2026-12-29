/* Running and the back roll, for whoever has them drawn. node tools/run.mjs */
import { readFileSync } from 'node:fs'; import { Sim, NONE, NAMES, EDGE } from '../engine/sim.js';
const ids = Object.keys(NAMES), art = Object.fromEntries(ids.map(id => [id, JSON.parse(readFileSync(new URL(`../art/${id}.json`, import.meta.url)))])), bad = []; let n = 0;
const must = (ok, what) => { n++; if (!ok) bad.push(what); };
const play = (a, b, one, two, ticks, gap) => { const s = new Sim(art, 1, [a, b]), log = []; s.t = 131; s.phase = 'fight'; s.f[0].x = -gap / 2; s.f[1].x = gap / 2; for (let t = 0; t < ticks; t++) { s.step([{ ...NONE(), ...one?.(t) }, { ...NONE(), ...two?.(t) }]); const f = s.f[0]; log.push({ x: f.x, mv: f.mv, run: f.run, inv: f.inv, hp: f.hp, ev: s.ev.map(e => e.k) }); s.ev = []; } return { s, log }; };
const twice = (way, held) => t => ({ x: t === 2 || t === 3 || t >= 7 && t < 7 + held ? way : 0 });
for (const a of ids) for (const b of ids) { if (a === b) continue; const who = `${a} on ${b}: `, M = art[a].moves;
  const fwd = play(a, b, twice(1, 40), null, 60, 5), walk = play(a, b, t => ({ x: t >= 7 && t < 47 ? 1 : 0 }), null, 60, 5), far = r => r.log[46].x - r.log[6].x;
  must(far(fwd) > far(walk), who + 'forward twice must beat walking'); must(fwd.log.at(-1).mv === 'idle' && !fwd.log.at(-1).run, who + 'letting go must stop it');
  if (!M.run) { must(!fwd.log.some(l => l.run), who + 'nobody runs without a drawn run'); continue; }
  must(fwd.log[40].run && far(fwd) > 1.5 * far(walk), who + `he must still be running: ${far(fwd).toFixed(2)} to ${far(walk).toFixed(2)}`);
  const all = play(a, b, twice(1, 200), null, 200, 5); must(!all.log.at(-1).run && all.s.f[1].x - all.s.f[0].x > .6, who + 'he must stop when he is there'); must(all.log.every((l, i) => !i || Math.abs(l.x - all.log[i - 1].x) < .15), who + 'no jumps running');
  const blow = play(a, b, t => ({ ...twice(1, 25)(t), L: t === 25 ? 1 : 0 }), null, 60, 5); must(blow.log.slice(24, 34).some(l => !['walk', 'idle'].includes(l.mv)), who + 'a punch must come out of the run');
  const guard = play(a, b, t => ({ ...twice(1, 40)(t), block: t > 25 ? 1 : 0 }), null, 40, 5); must(!guard.log.at(-1).run && guard.log.at(-1).mv === 'block', who + 'guard must stop the run (' + guard.log.at(-1).mv + ')');
  const back = play(a, b, twice(-1, 3), null, 70, 1), rolls = back.log.filter(l => l.mv === 'tuck'); must(rolls.length > 25 && rolls.length < 36, who + 'back twice must roll (' + rolls.length + ')'); must(back.log[6].x - back.log.at(-1).x > 1.4, who + 'the roll must get him away'); must(back.log.at(-1).mv === 'idle', who + 'he must be up again'); must(rolls.some(l => l.inv) && rolls.filter(l => !l.inv).length > 10, who + 'safe at the start only');
  const spam = play(a, b, t => ({ x: t % 6 < 3 ? -1 : 0 }), null, 300, 1); must(spam.log.every(l => Math.abs(l.x) <= EDGE + .001), who + 'he must stay on the floor');
  const tries = {}; for (const [name, u] of Object.entries({ punch: { L: 1 }, kick: { H: 1 }, lunge: { H: 1, x: -1 } })) { tries[name] = 0; for (let at = 1; at < 40; at++) { const r = play(a, b, twice(-1, 3), t => t === at ? u : {}, 90, 1.1), i = r.log.findIndex(l => l.hp < 100); if (i < 0) continue; if (r.log.slice(0, i).some(l => l.mv === 'tuck')) tries[name]++; must(!(r.log[i - 1].mv === 'tuck' && r.log[i - 1].inv > 1), who + name + ' touched him while he was safe'); } }
  must(tries.punch < 8, who + 'a jab must mostly miss a roll'); console.log(who, 'of 39 timings, caught in or after the roll:', JSON.stringify(tries));
}
/* a walk-on holds the clock, the same for both, and ends early only when everybody who is there has pressed */
{ const go = (need, one, two) => { const s = new Sim(art, 1, ['ro', 'gus']); s.enter(290, [0, 1], need); let t = 0; for (; t < 400 && s.hold > 0; t++) s.step([{ ...NONE(), L: t === one ? 1 : 0 }, { ...NONE(), L: t === two ? 1 : 0 }]); must(s.t === 0 && s.phase === 'intro', 'the clock must wait'); return t; };
  must(go(2) === 290, 'the whole walk-on'); must(go(2, 60) === 290, 'one of two is not enough'); must(go(2, 60, 90) === 91, 'both cut it short'); must(go(1, 60) === 61, 'one is enough alone'); must(go(1, 5) === 290, 'not by the press that started it'); }
console.log(bad.length ? bad.join('\n') : 'all good', n); process.exit(bad.length ? 1 : 0);
