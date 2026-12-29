/* Out of a Rumble, but not finished: whoever has gone over the rails picks up whatever is lying about and throws it at the ones still in there. Left and right to aim, any button to throw.
   It comes down a moment later where it was aimed, so it can be stepped away from, and a guard stops it. It hurts a little and knocks him off his stride. It never puts anybody over the rails and never makes anybody weak.
   Only players do it. The rules at the top of sim.js go for this too: plain values, nothing random. The picture of it is in ring.js. */
import { EDGE } from './sim.js';
/* FLY: ticks in the air. WIDE: how near it has to land. HURT: health, but never below LEAVE. FIRST: before the first one. WAIT, MORE: between one and the next, longer the more of them there are out there. AIM: metres a tick */
export const JUNK = { FLY: 44, WIDE: .5, HURT: 4, LEAVE: 12, FIRST: 80, WAIT: 240, MORE: 110, AIM: .07 };
export const LITTER = ['shoe', 'cone', 'chair', 'ball', 'pad', 'bin'];
const GUARD = new Set(['block', 'jolt']), cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const wait = s => JUNK.WAIT + JUNK.MORE * s.f.filter(f => f.out && !f.on && s.people.includes(f.i)).length;
export function heckle(s, inp) {
  if (s.phase !== 'fight' || s.quiet) { s.junk = []; return; }
  for (const f of s.f) {
    if (!f.out || f.on || !s.people.includes(f.i)) continue; if (f.tx === undefined) { f.tx = f.out * 1.5; f.tw = JUNK.FIRST; f.tn = 0; } const u = inp[f.i]; if (!u) continue;
    f.tx = cl(f.tx + (u.x > .3 ? 1 : u.x < -.3 ? -1 : 0) * JUNK.AIM, -EDGE, EDGE); if (f.tw > 0) { f.tw--; continue; }
    if (u.L || u.H || u.G || u.S || u.X) { f.tw = wait(s); s.junk.push({ by: f.i, x: f.tx, t: 0, what: (f.i * 2 + f.tn++) % LITTER.length }); s.emit('junk', { i: f.i, x: f.tx }); }
  }
  for (const J of [...s.junk]) if (++J.t >= JUNK.FLY) { s.junk.splice(s.junk.indexOf(J), 1); land(s, J); }
}
function land(s, J) {
  const far = g => Math.abs(g.x - J.x), g = s.left().filter(g => !s.mates(s.f[J.by], g) && !g.enter && !g.inv && !g.grip && !(g.mv === 'down' && !g.air) && far(g) < JUNK.WIDE).reduce((a, g) => !a || far(g) < far(a) ? g : a, null), what = J.what;
  if (!g) { s.emit('missed', { i: J.by, x: J.x, what }); return; }
  if (GUARD.has(g.mv) && !g.hang) { g.push = 0; s.emit('junked', { i: g.i, by: J.by, x: J.x, what, held: 1 }); return; }
  g.hp = Math.max(Math.min(g.hp, JUNK.LEAVE), g.hp - JUNK.HURT); g.hurt = s.t; g.halt = Math.max(g.halt, 4); if (g.hang) g.climb = Math.max(0, g.climb - .2); else if (!g.up && !g.air && g.mv !== 'hit' && g.mv !== 'down') { s.go(g, 'hit'); const M = s.m(g); g.hr = M.f.length / (20 * M.fps / 60); }
  s.emit('junked', { i: g.i, by: J.by, x: J.x, what, held: 0 });
}
