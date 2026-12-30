/* Tag teams: two sides, one of each in the street, the others behind the rails at their own end. The rules of the fight are those of the Rumble (rumble.js): hurt them, then over the rails.
   Whoever is in may swap with his partner, but only from his own corner, so he has to get there first. Whoever waits gets some health back. Out is out, and the next one of his side comes in. One against one at the end it is an ordinary fight.
   The rules at the top of sim.js go for this too: plain values, nothing random. The picture of it is in ring.js. */
import { EDGE } from './sim.js';
/* NEAR: how close to his own end he has to be. COOL: ticks before the same side may swap again. WANT: how long a press is kept in mind. NEXT: from one going out to the next one coming in. HOP: how long he takes over the rails. CAP: health never comes back past this share of what he started with. HP: what that is, by how many there are on his side, or four against four would go on for ever. HEAL, MOST: how much a tick, and in all for each of them, by the setting. CALL: how long asking to come in is remembered */
export const TAG = { NEAR: 1.8, COOL: 210, WANT: 24, NEXT: 70, HOP: 26, CAP: 85, HP: [100, 100, 100, 82, 68], HEAL: [0, .035, .07], MOST: [0, 45, 100], CALL: 300 };
const FREE = new Set(['idle', 'walk', 'back', 'block', 'crouch', 'land']);
/* which end of the street is his */
export const home = f => f.team ? 1 : -1;
export const waiting = (s, t) => s.f.filter(f => f.on && f.bench && f.team === t).sort((a, b) => a.sat - b.sat || a.i - b.i);
const place = (s, f) => { const k = s.f.filter(q => q.bench && q.team === f.team && q.i < f.i).length; return { x: home(f) * (EDGE + .85 + k * .55), z: k % 2 ? .1 : -.25 }; };
function clear(s, f) { for (const k of 'LHGS') f.buf[k] = 0; f.que = []; Object.assign(f, { push: 0, shove: 0, up: 0, air: 0, vy: 0, wall: 0, dash: 0, rush: 0, combo: 0, sum: 0, own: 0, ch: '', guess: '', burn: 0, want: 0, call: 0, gd: 0, held: 0 }); }
export function setup(s, heal) {
  s.tag = 1; s.heal = heal; s.cool = [0, 0]; s.due = [0, 0]; for (const f of s.f) Object.assign(f, { bench: 0, sat: 0, med: 0, hop: 0, want: 0, call: 0 }); for (const t of [0, 1]) s.f.filter(f => f.team === t).forEach((f, k) => { f.d = -home(f); if (!k) { f.x = home(f) * 1.5; f.z = 0; return; } f.bench = 1; Object.assign(f, place(s, f)); }); for (const f of s.f) f.hp = f.lag = f.full = TAG.HP[Math.min(4, Math.max(...[0, 1].map(t => s.f.filter(q => q.team === t).length)))]; for (const f of s.f) f.at = s.f.find(g => g.team !== f.team && !g.bench).i;
}
/* can he swap right now, and could he if he were in his corner */
export const ready = (s, f) => s.phase === 'fight' && f.on && !f.out && !f.bench && s.t >= s.cool[f.team] && waiting(s, f.team).length > 0;
export const near = f => Math.abs(f.x - home(f) * EDGE) < TAG.NEAR;
const may = (s, f) => ready(s, f) && near(f) && !f.enter && !f.grip && !f.lock && !f.hang && !f.halt && FREE.has(f.mv);
/* over the rails and in */
function come(s, g) {
  const d = -home(g), L = s.left().filter(q => q.team !== g.team); clear(s, g); Object.assign(g, { bench: 0, hop: 0, x: home(g) * (EDGE + .9), z: 0, d, weak: g.hp > 14 ? 0 : g.weak }); s.go(g, 'air'); g.fly = 0; g.drop = 1.5; g.vx = d * 3.9; g.inv = 50; g.enter = 1; if (L[0]) g.at = L[0].i; for (const q of L) if (!q.grip) { q.at = g.i; q.keep = 0; }
}
function swap(s, f) { const g = waiting(s, f.team)[0]; clear(s, f); s.go(f, 'air'); Object.assign(f, { bench: 1, hop: TAG.HOP, from0: f.x, sat: s.t, pow: 0, inv: 0, weak: 0 }); come(s, g); s.cool[f.team] = s.t + TAG.COOL; s.emit('tagged', { i: g.i, by: f.i, x: g.x }); }
/* everybody who is waiting, and whoever wants to be */
export function corner(s, inp) {
  for (const f of s.f) {
    if (!f.on || f.out) continue; const u = inp[f.i], c = u?.C ? 1 : 0; if (f.call) f.call--; if (!f.bench) { f.want = c ? TAG.WANT : Math.max(0, f.want - 1); if (f.want && may(s, f)) swap(s, f); continue; }
    if (c && !f.call && s.phase === 'fight') { f.call = TAG.CALL; s.emit('call', { i: f.i, x: f.x }); }
    const q = place(s, f); if (f.hop > 0) { f.hop--; const k = 1 - f.hop / TAG.HOP; f.x = f.from0 + (q.x - f.from0) * k; f.up = 1.15 * 4 * k * (1 - k); f.p = Math.min(s.m(f).f.length - 1, k * s.m(f).f.length); f.d = home(f); if (!f.hop) { f.up = 0; f.d = -home(f); s.go(f, 'idle'); } continue; }
    f.x += (q.x - f.x) * .1; f.z += (q.z - f.z) * .1; f.up = 0; f.d = -home(f); if (f.mv !== 'idle') s.go(f, 'idle'); s.play(f); if (s.phase === 'fight' && !s.sudden && f.med < TAG.MOST[s.heal] && f.hp < f.full * TAG.CAP / 100) { f.hp = Math.min(f.full * TAG.CAP / 100, f.hp + TAG.HEAL[s.heal]); f.med += TAG.HEAL[s.heal]; } if (f.hp > 14) f.weak = 0; f.lag += (f.hp - f.lag) * .05;
  }
}
/* somebody has gone out: the next one of his side comes in, or that was all of them. True when it is over */
export function relief(s) {
  const lost = []; for (const t of [0, 1]) { if (s.left().some(f => f.team === t)) { s.due[t] = 0; continue; } const g = waiting(s, t)[0]; if (!g) { lost.push(t); continue; } s.due[t] ||= s.t + TAG.NEXT; if (s.t >= s.due[t]) { s.due[t] = 0; come(s, g); s.emit('buzzer', { i: g.i, x: g.x, again: 0 }); } }
  if (!lost.length) return false; const t = lost.length > 1 ? s.f[s.last].team : 1 - lost[0]; s.won(s.left().find(f => f.team === t) || waiting(s, t)[0] || s.f[s.last], 'team'); return true;
}
/* the computer: hurt, with somebody fresher waiting, or asked to. True when that is what he is doing */
export function think(s, B, f, u, lvl) {
  if (!FREE.has(f.mv) || !ready(s, f)) return false; const g = waiting(s, f.team)[0], asked = s.f.some(q => q.bench && q.team === f.team && q.call); if (!asked && !(f.hp < 42 && g.hp > f.hp + 14)) return false; if (B.tg === undefined || s.t > B.tg + 90) { B.tg = s.t; B.tgo = s.rnd() < .5 + lvl * .45 || asked; } if (!B.tgo) return false;
  if (near(f)) { u.C = s.rnd() < .15 ? 1 : 0; u.x = 0; return true; } u.x = home(f); return !s.coming(f);
}
