/* A free kick, for anybody whose `power` in world/fighters has shot: 1 and who has a move called shot in art/. The meter buys one ball, hit the whole length of the arena.
   He steps back, breathes in and out, runs up and strikes. All of that is the warning, and a blow that lands before his foot does stops it: he keeps half the meter.
   The ball goes over anybody crouching or on the floor and under anybody in the air. A guard takes most of it. A guard that goes up just as it arrives sends it back.
   Used by sim.js and rumble.js, so the rules at the top of sim.js go for this too: only plain values, nothing random. */
export const SHOT = { FAST: .2, HIGH: 1.2, OVER: .32, FROM: .85, HURT: 18, HELD: 4, HALF: 50, ROOM: 1.7 };
const BREATH = 7, RUN = 18, FOOT = 31, LOW = new Set(['crouch', 'low', 'sweep', 'roll', 'down']), GUARD = new Set(['block', 'jolt']);
/* how many of his pictures go by in a tick: quick to step back, slow to breathe, quick again to run */
const rate = p => p < BREATH ? .5 : p < RUN ? .27 : p < FOOT ? .62 : .42;
/* ticks until his foot goes through it */
const until = p => { let n = 0; while (p < FOOT) { p += rate(p); n++; } return n; };
export const winding = f => f.mv === 'shot' && !f.landed;
/* he starts. Anybody right on top of him is pushed off, or he would never have the room */
export function setUp(s, f) {
  const g = s.foe(f); s.turn(f); f.pw = 0; s.go(f, 'shot'); f.inv = 12; f.spot = f.x + f.d * SHOT.FROM; if (g === f || Math.abs(g.x - f.x) > SHOT.ROOM || g.up || g.inv || g.mv === 'down' || g.grip) return;
  s.go(g, 'hit'); const M = s.m(g); g.hr = M.f.length / (26 * M.fps / 60); g.push = f.d * 11;
}
/* his part of it, once a tick */
export function shoot(s, f) {
  const m = s.m(f), n = m.f.length, a = Math.min(n - 1, f.p | 0); f.p += rate(f.p); f.since++; const b = Math.min(n - 1, f.p | 0); f.x += (m.r[b] - m.r[a]) * f.d; const at = k => a < k && b >= k;
  if (at(BREATH)) s.emit('breath', { i: f.i, x: f.x }); if (at(12)) s.emit('exhale', { i: f.i, x: f.x, d: f.d }); for (const k of [20, 23, 26]) if (at(k)) s.emit('stride', { i: f.i, x: f.x });
  if (!f.landed && b >= FOOT) { f.landed = 1; if (s.phase === 'fight') { s.ball = { by: f.i, x: f.spot, x0: f.spot, d: f.d, z: f.z || 0, past: [] }; s.emit('shot', { i: f.i, x: f.spot, d: f.d }); } }
  if (f.p >= n) s.go(f, 'idle');
}
const reached = (B, g) => (g.x - B.x0) * B.d > -.1 && (g.x - B.x) * B.d <= .2;
/* the ball, once a tick */
export function roll(s) {
  const B = s.ball; if (!B) return; if (s.phase !== 'fight') { s.ball = null; return; } B.x0 = B.x; B.x += B.d * SHOT.FAST;
  for (const g of s.men()) {
    if (g.i === B.by || B.past.includes(g.i) || s.mates?.(s.f[B.by], g) || g.out || g.enter || g.grip || s.rumble && Math.abs((g.z || 0) - B.z) > .45 || !reached(B, g)) continue; const f = s.f[B.by], x = g.x - B.d * .15, i = g.i, wait = n => { if (s.rumble) g.halt = n; else s.stop = n; };
    if (g.inv || g.up > SHOT.OVER && !g.air || LOW.has(g.mv) && !g.air) { B.past.push(i); s.emit('dodged', { i, x: g.x, up: g.up > .1 ? 1 : 0 }); continue; }
    if (GUARD.has(g.mv) && g.d === -B.d && g.fresh <= 9) { B.by = i; B.d = -B.d; B.x = B.x0 = g.x + B.d * .3; B.past = []; g.fresh = 99; wait(10); s.emit('returned', { i, x, y: SHOT.HIGH }); return; }
    s.ball = null; if (GUARD.has(g.mv) && g.d === -B.d) { g.hp = Math.max(1, g.hp - SHOT.HELD); s.go(g, 'jolt'); g.push = B.d * 9; wait(7); s.emit('saved', { i, x, y: SHOT.HIGH, d: B.d }); return; }
    g.hp = Math.max(0, g.hp - SHOT.HURT * (g.pow && s.soft(g) || 1)); g.from = f.i; g.hurt = s.t; g.push = 0; wait(12); if (!s.rumble) s.drag(12, .4); s.emit('scored', { i, by: f.i, x, y: SHOT.HIGH, d: B.d }); if (g.hp <= 0 && !s.rumble && s.almost(f, g)) return;
    if (s.rumble && g.weak) { s.send(g, B.d); return; } s.go(g, 'down', 1); g.air = 1; g.up = Math.max(g.up, .08); g.vy = .06; g.push = B.d * 13; if (g.hp <= 0 && !s.rumble) s.over(f.i, 'ko'); return;
  }
  if (Math.abs(B.x) > s.edge + .5) { s.emit('wide', { i: B.by, x: B.x, d: B.d }); s.ball = null; }
}
/* is one on its way to him, or about to be: how many ticks until it gets there. 999 when it isn't */
export function due(s, f) {
  const B = s.ball; if (B && B.by !== f.i && !B.past.includes(f.i) && (f.x - B.x) * B.d > 0) return (f.x - B.x) * B.d / SHOT.FAST;
  for (const g of s.men()) if (g !== f && winding(g) && (f.x - g.x) * g.d > 0) return until(g.p) + Math.max(0, (f.x - g.spot) * g.d) / SHOT.FAST; return 999;
}
/* what the computer does about it. He makes up his mind once for each ball. True when that is all he does now */
export function dive(s, f, u, me) {
  const n = due(s, f); if (n > 200) { me.dodge = ''; return false; } if (!me.dodge) { const r = s.rnd(), sees = .2 + me.l * .4; me.dodge = r < sees * .5 ? 'D' : r < sees ? 'U' : r < sees + .15 ? 'B' : '-'; }
  if (me.dodge === '-' || n > 14) return false; if (me.dodge === 'D') u.y = -1; else if (me.dodge === 'B') u.block = 2; else if (n < 13) u.y = 1; return true;
}
