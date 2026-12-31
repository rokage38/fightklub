/* Taking a chain off somebody, and two blows that land together. No drawing in here: the screen of it is faceoff.js. The rules at the top of sim.js go for this too.

   TOGETHER. Two blows that would land within SAME ticks of each other both land. Nobody steals anything by punching back. The stronger one staggers the other for longer and the faster one is over it sooner, so who gets to start is decided by who they are and by what they threw.

   THE FACE-OFF. Whoever is in a chain can stop it, once in a chain, from its FROMth blow on: guard, freshly, just as a blow lands (or C, the one button that does nothing else: SPACE, or STEAL on a phone). The fight stands still and both pick in secret, HIT, GUARD or THROW.
   Hit beats throw, throw beats guard, guard beats hit. The same twice: two hits go to the faster one, two throws to the stronger one, two guards push them apart, and so does a dead heat.
   If the one who called it wins, the chain is over and theirs begins at one. If not, it goes on, and the next blow of it is a hard one.
   In a Rumble only those two stand still (lock), for less long, and anybody may hit them out of it.

   What a fight carries for it: s.face, or f.lock on both of them in a Rumble: { by who called it, of whose chain it was, t, pick, wait, done, w, at }. f.guess: '' not used yet, 'c' he has just put his guard up for it, 'x' used. f.picks: his last three. f.hard: his next blow is the hard one */
import { of } from './cast.js';
import { doing } from './chains.js';
export const FROM = 4, SAME = 4, SOON = 7, LATE = 5, LEN = 150, LEAST = 36, SHOW = 58, LEN8 = 84, SHOW8 = 34, HARD = 1.3, STUN = 34, OPEN = 84;
const BEATS = { H: 'G', G: 'B', B: 'H' }, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const STATS = of('stats'), WEIGHT = of('weight'), MASS = of('mass'), POWER = of('power');
/* how quick and how strong, out of five as the select screen says it. A power that is on counts, and two with the same number are told apart by how long their blows take and by how heavy they are */
export const quick = f => (STATS[f.id]?.[0] ?? 3) + (f.pow && POWER[f.id].speed > 1 ? 1 : 0) + (1 - (WEIGHT[f.id] || 1)) * .5;
export const strong = f => (STATS[f.id]?.[1] ?? 3) + (f.pow && POWER[f.id].dmg > 1 ? 1 : 0) + ((MASS[f.id] || 1) - 1) * .5;
const more = (a, b) => a - b > .001 ? 1 : b - a > .001 ? -1 : 0;
/* who has it when both pick the same: 1 the first, -1 the second, 0 neither */
export const edge = (k, a, b) => k === 'H' ? more(quick(a), quick(b)) : k === 'G' ? more(strong(a), strong(b)) : 0;
/* 1 the first has won, -1 the second, 0 they are pushed apart. Whoever picks nothing loses to anything */
export const judge = (p, q, a, b) => p === q ? p ? edge(p, a, b) : 0 : !q || BEATS[p] === q ? 1 : -1;

/* the reel he is in, for so many ticks */
const reel = (s, f, n, pose = '') => { s.go(f, 'hit'); f.pose = pose; const m = s.m(f); f.hr = m.f.length / (n * m.fps / 60); };
const clear = f => { f.que = []; f.dash = f.rush = 0; for (const k of 'LHGS') f.buf[k] = 0; };

/* ---- together ---- */
export function together(s, f, g, m) {
  const M = s.m(g), i = g.p, wait = i >= M.hit?.[0] ? 0 : (M.hit?.[0] - i) / ((M.q?.[0] || M.fps / 60) * (g.mod?.rate || 1)), d = (f.x - g.x) * g.d; if (!s.att(g) || g.landed || f.sp || g.sp || f.up || g.up || f.combo && g.mv === 'hit' || m.throws || M.throws || i > M.hit[1] + 1 || wait > SAME || d < 0 || d > M.reach + .14) return false;
  /* armour takes a light blow and keeps going, as it always has. And one that would have gone over him has not met him */
  const big = q => s.big(q), arm = q => q.pow && POWER[q.id].armour; if (arm(f) && !big(g) || arm(g) && !big(f) || s.height(g, M) === 'hi' && ['low', 'sweep'].includes(f.mv)) return false;
  const how = (a, b) => cl(26 + 3 * (strong(b) + (big(b) ? 2 : 0) - strong(a) - (big(a) ? 2 : 0)) - 2.5 * (quick(a) - quick(b)), 15, 42), tf = how(f, g), tg = how(g, f), y = Math.min(1.45, (m.y + M.y) / 2), x = (f.x + g.x) / 2;
  s.traded(f, g, m); s.traded(g, f, M); const heavy = big(f) || big(g), first = Math.abs(tf - tg) < 1.5 ? -1 : tf < tg ? f.i : g.i;
  for (const [q, n] of [[f, tf], [g, tg]]) { reel(s, q, n); q.combo = q.sum = q.own = q.hard = 0; q.ch = q.guess = ''; q.que = []; q.push = -q.d * (heavy ? 3.4 : 1.8); }
  s.stop = heavy ? 10 : 7; s.emit('trade', { x, y, a: f.i, b: g.i, i: first < 0 ? undefined : first, h: heavy ? 1 : 0 }); return true;
}

/* ---- the face-off ---- */
/* could he call it on the blow that is coming. early: a blow before that, for the word on the screen */
export const may = (s, f) => { const g = s.foe(f); return !f.guess && !f.lock && !s.face && !g.lock && !g.sp && g.combo >= FROM - 1 && !!s.held(f); };
/* his guard has just gone up (tap), or has been up for a while */
export function tapped(s, f, tap) {
  const g = s.foe(f); if (tap && may(s, f)) { if (g.combo >= FROM && s.t - g.hitT <= LATE) call(s, f, g); else f.guess = 'c'; } else if (f.guess === 'c' && f.fresh > SOON) { f.guess = 'x'; s.emit('early', { i: f.i, x: f.x }); }
}
export const caught = (s, f, g) => g.guess === 'c' && f.combo >= FROM - 1 && !f.sp;
/* c stops the chain of a */
export function call(s, c, a) {
  const both = [c, a]; c.guess = 'x'; const P = { by: c.i, of: a.i, t: 0, pick: ['', ''], was: [1, 1], wait: s.rumble ? LEN8 : LEN, done: 0, w: 0, at: s.t, n: a.combo };
  for (const q of both) { q.air = q.push = q.shove = q.vy = q.bounce = q.bang = 0; clear(q); s.go(q, 'face'); q.landed = 1; } c.d = a.x < c.x ? -1 : 1; a.d = -c.d; s.stop = 0;
  if (s.rumble) c.lock = a.lock = P; else s.face = P; s.emit('face', { i: c.i, by: a.i, x: (c.x + a.x) / 2, y: 1.35, n: a.combo });
}
/* one tick of it. u: what each of the two is pressing, the one who called it first. True when it is over */
export function facing(s, P, u) {
  const two = [s.f[P.by], s.f[P.of]]; P.t++; /* caught in the air: he comes down on to his feet, he isn't put there */ for (const f of two) if (f.up) f.up = Math.max(0, f.up - cl(f.up * .3, .05, .3));
  if (!P.done) {
    two.forEach((f, i) => { const v = u[i], away = v.block || v.x * s.side(f) < -.2 ? 1 : 0, k = v.L || v.H ? 'H' : v.G ? 'G' : v.C || away && !P.was[i] ? 'B' : ''; P.was[i] = away; if (k && !P.pick[i] && P.t > 6) { P.pick[i] = k; s.emit('picked', { i: f.i }); } });
    if (P.t < P.wait && !(P.pick[0] && P.pick[1] && P.t >= (s.rumble ? 20 : LEAST))) return false;
    P.done = P.t; P.w = judge(P.pick[0], P.pick[1], two[0], two[1]); two.forEach((f, i) => { if (P.pick[i]) f.picks = (f.picks + P.pick[i]).slice(-3); }); s.emit('faced', { i: P.w > 0 ? P.by : P.w < 0 ? P.of : undefined, x: (two[0].x + two[1].x) / 2, by: P.by, of: P.of, pick: [...P.pick], w: P.w, same: P.pick[0] === P.pick[1] ? 1 : 0 }); return false;
  }
  if (P.t < P.done + (s.rumble ? SHOW8 : SHOW)) return false; settle(s, P, two); return true;
}
export function off(s, P) { s.face = null; for (const f of s.f) if (f.lock === P) f.lock = null; }
/* somebody else has hit one of them out of it */
export function broken(s, P) { const two = [s.f[P.by], s.f[P.of]], out = two.some(f => f.mv !== 'face' || f.out || !f.on); if (out) { off(s, P); for (const f of two) { clear(f); if (f.mv === 'face') { f.up = 0; s.go(f, 'idle'); } } const f = two[1]; f.combo = f.sum = f.own = 0; f.ch = ''; } return out; }
function settle(s, P, [c, a]) {
  off(s, P); const w = P.w > 0 ? c : a, l = P.w > 0 ? a : c, k = P.pick[P.w > 0 ? 0 : 1]; for (const f of [c, a]) { clear(f); f.inv = f.up = 0; }
  if (!P.w) { for (const f of [c, a]) { reel(s, f, 22); f.push = -f.d * 6; f.combo = f.sum = f.own = 0; f.ch = ''; } s.stop = 6; s.emit('shoved', { x: (c.x + a.x) / 2 }); return; }
  /* whoever called it starts from nothing. Whoever's chain it was goes on, with everything open to him again but no more health in it than there was */
  if (w === c) { a.combo = a.sum = a.own = a.hard = 0; a.ch = ''; c.combo = c.sum = c.own = c.hard = 0; c.ch = ''; a.guess = ''; s.gain(c, 12); } else { a.ch = ''; a.hard = 1; a.hitT = s.t; }
  s.go(w, 'idle'); reel(s, l, STUN + 6, 'bent');
  /* his arms are knocked wide: well over a second in which he can do nothing, or guarding would win nothing (Ro, 31 Dec) */
  if (k === 'B') { reel(s, l, OPEN, 'bent'); l.wide = 1; s.emit('stalled', { i: l.i, x: l.x }); l.shove = w.x + w.d * cl(Math.abs(l.x - w.x), .72, .9) - l.x; w.inv = 8; s.stop = 8; return; }
  if (k === 'G') { w.gw = 'u'; w.behind = 0; w.landed = 1; if (s.grab(w, l, 2)) return; }
  l.shove = w.x + w.d * cl(Math.abs(l.x - w.x), .7, .95) - l.x; const q = doing(w.id, 'bent', '', 'L', s.art[w.id].moves); s.blow(w, q.mv, q.str, { ...q.mod, to: 'turn' }); w.key = ` face${P.at} `; w.hitting = 1;
}

/* the computer: whether to call it, and what to pick. It has an eye for habits */
export function think(s, B, f, g, u) {
  if (g.combo >= FROM - 1 && B.gs !== g.hitT) { B.gs = g.hitT; if (g.combo >= FROM && may(s, f) && s.rnd() < .05 + B.l * .3) u.x = -s.side(f); }
}
export function choose(s, B, f, u) {
  const P = s.face || f.lock, me = P.by === f.i ? 0 : 1, g = s.f[me ? P.by : P.of]; if (B.ft !== P.at) { B.ft = P.at; B.fw = (s.rumble ? 14 : 34) + s.rnd() * (s.rumble ? 40 : 55) | 0; }
  if (P.done || P.pick[me] || P.t < B.fw) return u; const L = g.picks, many = 'HBG'.split('').find(k => L.split(k).length > 2), k = many && s.rnd() < B.l * .5 ? { G: 'H', B: 'G', H: 'B' }[many] : 'HBG'[Math.min(2, s.rnd() * 3 | 0)]; if (k === 'H') u.L = 1; else if (k === 'G') u.G = 1; else u.block = 1; return u;
}
