/* Plays an ending from fin.js: the same cards, the large still drawings for the close-ups, and a camera that cuts, moves, tilts and slows down. */
import * as THREE from 'three';
import { ending, pose, shot, together, version } from './fin.js';
import { EDGE } from './sim.js';
import { FLOORS } from './demolish.js';
import { THROW, behind, front, hold } from './grip.js';
import { POWERS } from './sim.js';
const WHITE = [.93, .97, .98], RED = [.62, .012, .02];
const cl = (v, a, b) => v < a ? a : v > b ? b : v, look = new THREE.Vector3();

/* values by frame, or by picture, straight between the ones given */
const between = (ks, t) => { let i = 0; while (i < ks.length - 1 && t >= ks[i + 1][0]) i++; const a = ks[i], b = ks[i + 1] || a, k = cl((t - a[0]) / (b[0] - a[0] || 1), 0, 1); return a.map((v, n) => v + (b[n] - v) * k); }, grip = (ks, n) => between(ks, n).slice(1);
const step = (ks, t) => { let v = ks[0][1]; for (const [a, b] of ks) if (t >= a) v = b; return v; };      // stays at each value until the next
export class Film {
  /* w, v: winner and loser from sim.js. kit: { art, cards, both, still(id), fx, snd, say, Z, flash, lights, glow, tape, ruin, snap } */
  constructor(w, v, kit) {
    this.k = kit; this.w = w; this.v = v; this.F = version(ending(w.id, v.id, kit.alt), kit.drawn, kit.song); this.F.ev.sort((a, b) => a[0] - b[0]); this.t = 0; this.n = -1; this.next = 0; this.shake = 0; this.beat = 0; this.hold = 0; this.done = false;
    this.d = w.d; const back = this.F.back || 0, front = this.F.front || 3.4; this.x = cl(w.x, this.d > 0 ? -EDGE + back : -EDGE + front, this.d > 0 ? EDGE - front : EDGE - back);      // room in front of him for the other man to land, and behind him for whatever is on its way
    this.big = [kit.still(w.id), kit.still(v.id)]; this.green = kit.cards[w.i].mat.userData.skin.value.w; kit.cards.forEach(c => c.tone(0));      // whoever went in with his power on keeps its colour
  }
  /* the full-screen part of it is on. The film's own clock runs on underneath, and the street behind it is already how that part leaves it */
  get reeling() { return !!this.F.reel && this.t < this.F.reel.to; }
  /* where a man faces: his drawing is turned round when he stands on the side it was not drawn for */
  flip(f) { return (this.k.art[f.id].side || 1) !== f.d; }
  at(q) { return this.x + this.d * q; }
  /* cut to his own track: beats says which moment of the ending comes at which second of the song. It keeps to the song's own clock, a little at a time, so a slow phone stays on the beat. Skipping lets go of it */
  onbeat(dt) {
    const B = this.F.beats, now = this.k.clock?.(); if (this.sec === undefined) this.sec = B[0][1]; else if (this.t !== this.was) { this.F = { ...this.F, beats: null }; return 0; }
    this.sec += dt / 60; if (now != null) this.sec += cl(now - this.sec, -dt / 180, dt / 60); let i = 0; while (i < B.length - 2 && this.sec >= B[i + 1][1]) i++;
    const [t0, s0] = B[i], [t1, s1] = B[i + 1], t = Math.max(this.t, t0 + (t1 - t0) * cl((this.sec - s0) / (s1 - s0), 0, 1)), d = t - this.t; this.was = this.t = t; return d;
  }
  /* dt in 60ths of a second of real time. Returns how fast time is running, for the dust */
  step(dt) {
    const F = this.F, s = shot(F, this.t); this.beat += dt; if (this.done) { this.after += dt; return .8; } let r = s.rate; if (F.beats) r = this.onbeat(dt) / dt; else { const go = this.hold > 0 ? .07 : 1; this.hold -= dt; this.t += dt * s.rate * go; } while (this.next < F.ev.length && this.t >= F.ev[this.next][0]) this.ev(F.ev[this.next++]);
    if (this.t >= F.len) { this.t = F.len - .01; this.done = true; this.after = 0; } return Math.max(.25, Math.min(1.5, r));
  }
  ev([, e, q = 0, y = 1]) {
    /* in the song: the days go by, in the order they are sung */
    if (e === 'sung') { this.k.say(['SUN', 'MON', 'TUES', 'WEDNES', 'THURS', 'FRI', 'SATUR'][q] + 'DAY', 440, 'low'); this.k.snd.play('swing', .7, this.x); this.shake = .04; return; }
    /* a blow on every clap in the song */
    if (e === 'clapped') { const { fx, snd, say, Z } = this.k, x = this.at(q); this.claps = (this.claps || 0) + 1; say(this.claps % 2 ? 'CLAP' : 'CLAP CLAP', 340, 'low'); snd.play('heavy', 1, x); fx.burst('heavy', x, y, Z + .14, 1.25, this.d * Math.PI / 2); this.shake = .07; return; }
    if (e === 'next') { this.k.say('NEXT WEEK', 1300, 'low'); this.k.snd.play('bell', 1, this.x); return; }
    if (e === 'day') { const n = ['SUN', 'MON', 'TUES', 'WEDNES', 'THURS', 'FRI', 'SATUR'][(new Date().getDay() + q) % 7] + 'DAY'; this.k.say(q === 7 ? 'NEXT ' + n : n, q === 7 ? 1500 : 420, 'low'); this.k.snd.play(q === 7 ? 'bell' : 'swing', 1, this.x); return; }
    /* any sound there is, the machine hanging, and everything off or on again: see engine/hack.js */
    if (e === 'snd') { this.k.snd.play(q, y, this.x); return; }
    if (e === 'stuck') { this.k.snd.hush(1); this.k.snd.stuck(q); return; }
    if (e === 'off') { this.k.snd.cut(0); return; }
    if (e === 'on') { this.k.snd.hush(0); this.k.snd.cut(1); return; }
    if (e === 'say') { this.k.say(q, 900, 'low'); return; }
    if (e === 'deep') { this.k.snd.deep(q, y); return; }
    /* the one the whole ending was for: everything there is, one on top of the other */
    if (e === 'doom') { const { snd } = this.k, x = this.at(q); snd.deep('drop', y); snd.play('epic', 1.3 * y, x); snd.play('heavy', 1.3 * y, x); snd.play('slam', 1.2 * y, x, .02); snd.play('boom', 1.1 * y, x, .07); return; }
    if (e === 'hush') { this.k.snd.lull(q); return; }
    if (e === 'voice') { this.k.snd.voice(this.w.id, q || 'end', this.x); return; }
    const { fx, snd, say, Z, flash } = this.k, x = this.at(q), z = Z + .14, dir = this.d * Math.PI / 2;
    if (e === 'hit') { snd.play('light', 1, x); fx.burst('light', x, y, z, 1, dir); this.shake = .03; }
    else if (e === 'jab') { this.side = !this.side; snd.play('light', this.side ? 1.12 : .98, x); fx.burst('light', x, y + (this.side ? .04 : -.03), z, 1, dir); this.shake = .035; this.hold = 1.5; }
    else if (e === 'body') { snd.play('heavy', .9, x); snd.play('ooh', 1, x, .08); fx.burst('heavy', x, y, z, 1, dir); this.shake = .06; this.hold = 5; }
    else if (e === 'hard') { snd.play('heavy', 1.1, x); snd.play('ooh', 1, x, .1); fx.burst('heavy', x, y, z, 1.3, dir); this.shake = .06; }
    else if (e === 'clap') { snd.play('thud', 1.3, x); this.shake = .012; }
    else if (e === 'lamp') { snd.play('lamp', 1, x); this.shake = .01; }
    else if (e === 'out') { snd.duck(0); snd.play('lamp', 1.2, x); snd.play('drone', 1, x); snd.play('ooh', .8, x, .1); }
    else if (e === 'beat') snd.play('beat', 1, x);
    else if (e === 'whip') snd.play('swing', .8, x);
    else if (e === 'draw') snd.play('draw', 1, x);
    else if (e === 'cut') { snd.play('heavy', .9, x); snd.play('beat', 1, x); this.shake = .1; }
    else if (e === 'sole') { flash(); snd.play('heavy', .7, x); snd.play('boom', 1, x); this.shake = .1; }
    else if (e === 'iron') { snd.play('iron', 1.2, x); snd.play('boom', .6, x); snd.play('heavy', .8, x); this.shake = .2; }
    else if (e === 'coins') { snd.play('clatter', 1, x); snd.play('plate', 1.3, x, .05); this.shake = .05; }
    else if (e === 'gust') fx.gust(x, y, z, dir, 50);
    else if (e === 'tap') { snd.play('step', 3, x); snd.play('light', .5, x); }
    else if (e === 'nutmeg') { say('NUTMEG', 800, 'low'); snd.play('ooh', 1.3, x); snd.play('cheer', 1, x, .75); }
    else if (e === 'flint') { snd.play('ui', 1.4, x); snd.play('draw', .5, x, .05); }
    else if (e === 'skid') { snd.play('scratch', .7, x); fx.gust(x, .1, z, dir, 40); this.shake = .05; }
    else if (e === 'door') { snd.play('chain', .8, x); snd.play('lock', .8, x, .22); }
    else if (e === 'fuse') { snd.play('draw', .6, x); snd.play('scratch', 1.6, x, .1); }
    else if (e === 'bang') { flash(); snd.play('burst', 1.3, x); snd.play('boom', .8, x, .03); snd.play('slam', .7, x); fx.gust(x, y, z, dir, 90); fx.burst('heavy', x, y, z, 3, dir); fx.floor(x, Z, 3.4); this.shake = .3; this.hold = 4; }
    /* the wheel of a bike that is not being paid for, and what it does when it is dropped */
    else if (e === 'step') snd.play('step', y * 2.2, x);
    else if (e === 'tick') snd.play('tick', q, this.at(y));
    else if (e === 'alarm') snd.play('alarm', y, x);
    else if (e === 'quiet') snd.duck(0);
    else if (e === 'pull') { snd.play('scratch', 1.1, x); snd.play('bigswing', 1, x); fx.gust(x, .1, z, -dir, 30); this.shake = .03; }
    else if (e === 'boot') { this.side = !this.side; snd.play(this.side ? 'heavy' : 'light', .8, x); fx.burst('light', x, y, z, .9, 0); this.shake = .035; }
    else if (e === 'hey') snd.play('hey', 1, x);
    else if (e === 'stop') { snd.duck(0); snd.play('parry', .55, x); this.k.snap(); this.taken = true; }
    else if (e === 'crack') snd.play('thud', q, this.x);
    else if (e === 'touch') { snd.play('snap', .8, x); this.shake = .015; }
    else if (e === 'floor') { const X = this.at(this.F.ruin.x); snd.play('slam', 1, x); snd.play('quake', 1, x); fx.burst('heavy', X, FLOORS[q], z, 3, 0); fx.burst('heavy', X, FLOORS[q] + .4, z, 2, 0); this.shake = .2; this.hold = 3; }
    /* into the side of a parked car, a little behind them */
    else if (e === 'car') { flash(); this.k.wreck.at(x, Z - .5, this.d); snd.play('slam', 1.1, x); snd.play('crunch', 1.1, x); snd.play('boom', .5, x); snd.play('clatter', 1, x, .1); fx.burst('heavy', x, y, z, 2.4, dir); fx.glass(x, .9, Z - .3); fx.smoke(x - .4, .7, Z - .4, 1.7); fx.smoke(x + .5, .6, Z - .4, 1.4); this.shake = .24; this.hold = 5; }
    /* right through the floor he stands on, and what is left of it */
    else if (e === 'through') { flash(); snd.play('slam', 1.2, x); snd.play('burst', 1.1, x); snd.play('clatter', 1, x, .1); fx.burst('heavy', x, .15, z, 2.6, 0); fx.floor(x, Z, 3.4); this.shake = .22; this.hold = 5; this.k.ruin?.pit(x); }
    /* what the last of the drawings left behind: the hole they are lying in, and smoke that takes its time */
    else if (e === 'pit') fx.crater(x, Z, 1.25 * y, !!this.F.reel);
    else if (e === 'haze') fx.bank(x, Z);
    else if (e === 'back') { snd.play('slam', 1.1, x); snd.play('smash', 1.1, x); this.shake = .1; }
    else if (e === 'breath') { snd.duck(.15); snd.play('hey', .8, x, .1); }
    else if (e === 'kick') { flash(); snd.play('heavy', .8, x); snd.play('smash', 1.1, x); fx.burst('heavy', x, y, z, 1.9, dir); this.shake = .12; this.hold = 8; }
    else if (e === 'clang') { flash(); snd.play('plate', 1, x); snd.play('heavy', .9, x); snd.play('boom', .8, x); fx.burst('heavy', x, y, z, 1.8, dir); this.shake = .12; this.hold = 7; }
    else if (e === 'slam') { snd.play('slam', 1.15, x); snd.play('quake', 1.2, x); snd.play('plate', .7, x); fx.burst('heavy', x, .12, z, 1.5, 0); fx.floor(x, Z, 2.2); this.shake = .17; this.hold = 6; }
    else if (e === 'plate') { snd.play('plate', 1, x); this.shake = .02; }
    else if (e === 'chain') snd.play('chain', 1, x);
    else if (e === 'cheer') snd.play('cheer', 1, x);
    else if (e === 'blast') { flash(); snd.play('burst', 1, x); snd.play('heavy', .8, x); fx.gust(x, y, z, dir); fx.burst('heavy', x, y, z, 1.6, dir); this.shake = .12; }
    else if (e === 'grab') snd.play('grab', 1, x);
    else if (e === 'rep') { snd.play('thud', 1.1, x); snd.play('hey', 1, x, .05); say(q === 99 ? 'ONE MORE' : String(q), 620); this.shake = .03; }
    else if (e === 'swoosh') snd.play('bigswing', .8, x);
    else if (e === 'crash') { snd.play('slam', .9, x); snd.play('thud', .9, x, .06); snd.play('cheer', 1, x, .2); fx.floor(x, Z, 3); this.shake = .14; }
    else if (e === 'roar') { snd.duck(1); snd.play('cheer', 1, x, .1); say(this.F.name, 0, 'low'); }
  }
  draw(cam) {
    const { art, cards, both, Z } = this.k, F = this.F, duo = together(F, this.t), out = [];
    if (duo >= 0) {
      const P = F.pair, A = art[P.id], m = A.moves.throw, turn = (A.side || 1) !== this.d, x = this.at(Math.abs(m.at[0]));
      both.show(A, m.f[Math.min(duo, m.f.length - 1)]); both.at(x, Z, this.ry(cam, x), true, 0, turn); cards.forEach(c => c.at(0, 0, 0, false)); this.big.forEach(b => b?.at(0, 0, 0, false)); return;
    }
    both.at(0, 0, 0, false); if (F.tone) cards[this.w.i].tone(Math.max(this.green, between(F.tone, this.t)[1]), POWERS[this.w.id]); if (this.k.arms) this.k.arms.m.visible = false; const H = F.grip?.find(g => this.t >= g.from && this.t < g.to);
    /* the lamps: how dark it is, and a plain colour for a blink when a blow lands */
    const D = F.dark, dim = D ? between(D, this.t)[1] : 0, cut = F.cuts?.find(([t, w, r]) => this.t >= t && this.t < t + w + r), flash = cut ? this.t < cut[0] + cut[1] ? WHITE : RED : null;
    [this.w, this.v].forEach((f, i) => {
      const A = art[f.id], X = art[F.art], p = pose(F, i ? 'v' : 'a', this.t + ((F.stay || F.calm) && this.after || 0), mv => A.moves[mv] || X.moves[mv], f.id); if (i && F.lift && this.t >= F.lift.from && this.t < F.lift.to) p.up += F.lift[f.id] || 0; const held = i && F.carry && this.t >= F.carry.from && this.t < F.carry.to; let lean = i && F.vr ? between(F.vr, this.t)[1] : 0; if (held) [p.x, p.up, lean] = grip(F.carry.hands, this.pic); else if (!i) { this.pic = p.p; this.mv = p.mv; } const hang = i && F.carry && this.t >= F.carry.from && p.mv === 'down' ? this.sag(p.up, held) : 0; if (F.pivot && lean) { p.x += Math.sin(lean) * F.pivot; p.up += F.pivot * (1 - Math.cos(lean)); } const x = this.at(p.x), c = cards[f.i], b = this.big[i], turn = this.flip(f) !== !!(F.face && step(F.face[i ? 'v' : 'a'], this.t) < 0), ry = this.ry(cam, x), large = p.mv === 'big' && b?.ready;
      b?.at(x, Z, ry, !!large, turn, p.up, .004 + .006 * Math.sin(this.beat * .07)); const own = p.mv === 'big' || A.moves[p.mv], m = p.mv === 'big' ? A.moves.idle : p.m, n = m.f[p.p % m.f.length]; c.show(own ? A : X, n, undefined, 0, undefined, hang); c.m.renderOrder = i ? 2 : 3; c.at(x, Z + (i ? 0 : .03), ry, true, 0, turn, p.up, turn === this.d < 0 ? lean : -lean); if (i) this.lay(c); if (large) c.m.visible = false; if (D) this.light(c, i, dim, flash, turn, x, ry); if (!i) { const Q = own ? A : X; this.top = -Q.spots[n][6] / Q.ppm; } else if (this.quaking() && !p.up) c.m.position.x += (Math.random() - .5) * .05; out.push([x, p.up]);
    });
    if (H) this.held(H, cam); if (this.k.third) this.third(F.third, cam); if (F.open && this.t >= F.open) this.k.rails?.open(-this.d); this.k.motor?.set(F.motor && this.t >= F.motor.from && this.t < F.motor.to ? F.motor.kind : null, F.motor && between(F.motor.keys, this.t), this.at(0), this.d);
    if (F.ruin) this.ruin(out); if (F.week && this.k.week) { const W = F.week, on = this.t >= W.from && this.t < W.to, q = (this.t - W.from) / (W.to - W.from); this.k.week.set(on ? W.at + q * 7 : null, this.beat * .05, this.d, out[1][0], out[1][1] + .9, Z, cam); if (on) { const c = cards[this.w.i]; c.sh.visible = cards[this.v.i].sh.visible = false; if (!W.hits?.some(h => this.t > h - 8 && this.t < h + 9)) c.m.visible = false; } }
    if (F.vault && this.k.vault) { const V = F.vault, on = this.t >= V.from && this.t < V.to, n = ks => between(ks, this.t)[1]; this.k.vault.set(on ? n(V.open) : null, n(V.spin), n(V.bolts), this.at(0), this.d, Z); if (on) cards[this.v.i].sh.visible = false; if (this.t >= V.shut) cards[this.v.i].m.visible = cards[this.v.i].sh.visible = false; }
    if (F.cell && this.k.cell) this.cell(F.cell, out);
    if (F.cannon && this.k.cannon) this.cannon(F.cannon); if (F.soot !== undefined) cards[this.v.i].mat.userData.shade.value.set(.012, .011, .014, .62);
    if (F.props && this.k.props) this.props(F.props, out);
    const g = F.glow, lit = g && this.t >= g[0] && this.t < g[1]; this.k.glow?.(this.w.i, out[0][0], g?.[2] || 0, lit ? g[3] : null, g?.[4] || 1); if (F.tape) this.k.tape?.(this.t >= F.tape, out[0][0], 1.18, this.d, this.beat, this.ry(cam, out[0][0]));
  }
  /* lay: [across, up, how big]: the loser is where he was in the last drawing, a spot in the picture of the place it ended in (worlds.js) */
  lay(c) { const L = this.F.lay, q = L && this.k.spot?.(L[0], L[1]); if (!q) return; const k = L[2] || 1; for (const m of [c.m, c.sh]) { m.position.x = q.x; m.position.z = q.z; m.scale.x *= k; m.scale.y *= k; } c.sh.position.y = .02; }
  /* somebody or something else in the picture, out of the same drawings as the ending. third: [{ from, to, behind }], one card each; what it does is in c (d, e for the next ones) and where it is in cx, the same way as a and ax */
  third(L, cam) {
    this.k.third.forEach((c, i) => { const q = L?.[i], on = q && this.t >= q.from && this.t < q.to; if (!on) { c.at(0, 0, 0, false); return; } const X = this.k.art[this.F.art], r = 'cde'[i], p = pose(this.F, r, this.t, mv => X.moves[mv]), x = this.at(p.x); c.show(X, p.m.f[p.p]); c.m.renderOrder = q.behind ? 1.5 : 3.5; c.at(x, this.k.Z + (q.behind ? -.05 : .06), this.ry(cam, x), true, 0, (X.side || 1) !== this.d, p.up); });
  }
  /* locked in with him. cell: { from, to, lamp: [[frame, how bright]], sway: [[frame, how far it swings]] }. Both of them are as dark as the room is */
  cell(C, out) {
    const on = this.t >= C.from && this.t < C.to, n = ks => between(ks, this.t)[1], k = on ? n(C.lamp) : null; if (!on && !this.inside) return; this.inside = on; this.k.cell.set(k, on ? n(C.sway) : 0, this.beat, this.x, this.d, this.k.Z, out.map(q => (q[0] - this.x) * this.d));
    for (const c of this.k.cards) { const s = c.mat.userData.shade.value; if (on) { s.set(.012 * k, .01 * k, .014 * k, cl(1 - k, 0, 1)); c.sh.visible = false; } else s.w = 0; }
  }
  /* the van and what is in it. cannon: { from, to, van: [[frame, where its middle is, tipped forward]], door: [[frame, how far open]], gun: [[frame, left end, height, size, how dark]], lit: when the fuse is, fire: the bang, ball: [[frame, forward, up]], char: from when the loser is black with soot } */
  cannon(C) {
    const t = this.t, on = t >= C.from && t < C.to, n = ks => between(ks, t).slice(1); this.k.cannon.set(on ? { van: n(C.van), door: n(C.door)[0], gun: t >= C.gun[0][0] ? n(C.gun) : null, fuse: t >= C.lit && t < C.fire ? (t - C.lit) / (C.fire - C.lit) : -1, shot: t - C.fire, ball: t >= C.ball[0][0] && t < C.ball[C.ball.length - 1][0] ? n(C.ball) : null } : null, this.at(0), this.d, this.k.Z, this.beat);
    if (t >= C.char) this.k.cards[this.v.i].mat.userData.shade.value.set(.012, .011, .014, .8);
  }
  /* things in the film. ball: { keys: [[frame, forward, up]], to } rolls as it goes. smoke: a cigarette in the winner's mouth from a frame on, flame: how long the lighter is held to it, at: { move: [[forward, up], by picture] }, drawn: he already holds one in his pictures, so only its smoke is added */
  props({ ball, smoke }, out) {
    const P = this.k.props, t = this.t; if (ball) { const on = t < ball.to, q = between(ball.keys, t); P.ball(on, this.at(q[1]), q[2], this.k.Z - .14, -this.d * q[1] / .11); }
    if (smoke) { const p = this.pic, l = smoke.at[this.mv], on = t >= smoke.from && l, m = on && l[Math.min(l.length - 1, p)]; P.smoke(!!m, m ? this.at(m[0]) + out[0][0] - this.at(0) : 0, m ? m[1] + out[0][1] : 0, this.k.Z + .06, this.d, this.beat, t < smoke.from + smoke.flame, t > smoke.from + smoke.flame * .6, !!smoke.drawn); }
  }
  /* the loser where the winner's hands are, the way a throw does it. grip: [{ from, to, keys, over }], numbers as in grip.js, keys by the pictures of the move he is in. Without keys it is his own throw */
  held(H, cam) {
    const { art, cards, arms, Z } = this.k, { w, v } = this, A = art[w.id], p = pose(this.F, 'a', this.t, mv => A.moves[mv] || art[this.F.art].moves[mv], w.id), T = H.keys ? H : THROW[w.id], o = hold(H.keys ? { ...H, pics: p.m.f.map((_, i) => i) } : T, H.keys ? p.p : T.pics[p.p], art[v.id]); if (!o) return;
    const c = cards[w.i], q = cards[v.i], x = this.at(p.x), shy = H.shy ? Math.sin(this.beat * 1.9) * H.shy : 0; q.m.renderOrder = behind(T, o) ? 1.5 : 3.5; c.m.renderOrder = 3; q.show(art[v.id], o.f, undefined, 0, undefined, H.sag || 0); q.held(x, Z + .01, this.ry(cam, x), this.d, o, art[v.id].side || 1, shy, c.grow); if (arms) { arms.show(A.moves[p.mv] ? A : art[this.F.art], p.m.f[p.p], c, front(T, o)); arms.m.renderOrder = 4; }
  }
  /* one of them as the lamps leave him: the man under the lamp a little cold, the other black with an edge of light. b: how much of his own colours is left */
  light(c, i, dim, flash, turn, x, ry) {
    const U = c.mat.userData, F = this.F, s = U.shade.value; if (flash) { s.set(.006, .003, .005, 1); U.rim.value = 0; c.mat.opacity = 1; c.m.visible = true; if (i) this.k.lights.set(dim, x, this.k.Z, ry, this.beat, flash); return; }
    if (i) { s.set(.10, .16, .30, .05 * dim); this.k.lights.set(dim, x, this.k.Z, ry, this.beat, null, F.black && this.t >= F.black[0] && this.t < F.black[1]); return; }
    const b = between(F.lit, this.t)[1]; s.set(.004, .005, .012, (1 - b) * dim); U.rim.value = (turn ? -1 : 1) * dim * 1; c.mat.opacity = between(F.fade, this.t)[1]; if (c.mat.opacity < .02) c.m.visible = c.sh.visible = false;
  }
  /* he weighs something: going up his arms and legs are left behind, going down they fly up */
  sag(up, held) {
    const dt = Math.max(0, this.beat - (this.sagT ?? this.beat)); this.sagT = this.beat; if (dt) { const v = cl((up - (this.sagUp ?? up)) / dt, -.2, .06); this.sagUp = up; const to = (held ? .36 : up > .02 ? .12 : 0) + v * (v > 0 ? 7 : 3.2); this.hung = (this.hung ?? .3) + (to - (this.hung ?? .3)) * (1 - Math.pow(.82, dt)); }
    return !held && up <= .001 ? 0 : this.hung ?? .3;
  }
  /* a flat drawing turns with the camera, but not all the way, or it would look like a cut-out on a stick */
  ry(cam, x) { return Math.atan2(cam.position.x - x, cam.position.z - this.k.Z) * .85; }
  /* the arena coming apart. ruin: lists by frame, see world/fighters/ro.js */
  ruin(out) {
    const R = this.F.ruin, r = this.k.ruin, t = this.t, A = (ks) => { let i = 0; while (i < ks.length - 1 && t >= ks[i + 1][0]) i++; const a = ks[i], b = ks[i + 1] || a; return a[1] + (b[1] - a[1]) * cl((t - a[0]) / (b[0] - a[0] || 1), 0, 1) ** (b[2] || 1); }; this.k.cards[this.v.i].mat.userData.ink.value = R.ink ? A(R.ink) : 0;
    /* from: only the fall, with nothing turned into a blueprint first */
    if (!r) return; if ((R.from ? t < R.from : !this.taken) || t >= R.to) { r.off(); return; } const fall = t >= R.fall[0] && t < R.fall[1]; r.set({ x: fall ? this.at(R.x) : this.at(0), d: this.d, e: R.e ? A(R.e) : 0, r: R.r ? A(R.r) : 0, t: this.beat, drop: R.drop ? A(R.drop) : 0, ring: R.touch ? (t - R.touch[0]) / 46 : -1, rx: this.at(R.touch?.[1] || 0), ry: R.touch?.[2] || 0, fall, down: out[1][1] }); if (fall) { this.k.cards[this.w.i].m.visible = this.k.cards[this.w.i].sh.visible = false; }
    if (R.e && A(R.e) > .02) this.k.cards.forEach(c => { c.sh.visible = false; });
  }
  quaking() { const q = this.F.quake; return q && this.t >= q[0] && this.t < q[1] ? q[2] : 0; }
  /* true on a cut */
  camera(cam, dt, tall) {
    const s = shot(this.F, this.t), Z = this.k.Z, far = 1 + (tall - 1) * .45; this.shake = Math.max(this.shake * Math.pow(.86, dt), this.quaking()); const j = () => (Math.random() - .5) * this.shake, drift = Math.sin(this.beat * .021) * .012;
    cam.fov = cl(s.lens * (1 + (tall - 1) * .18), 20, 62); cam.updateProjectionMatrix(); const mx = this.at(s.look[0]);
    cam.up.set(Math.sin(s.cam[3] * this.d), Math.cos(s.cam[3]), 0); cam.position.set(mx + (this.at(s.cam[0]) - mx) + j() + drift, s.cam[1] + j() + drift, Z + s.cam[2] * far); look.set(mx, s.look[1], Z); cam.lookAt(look);
    const R = this.F.ruin; if (R && this.t >= R.fall[0] && this.t < R.fall[1]) { const y = between(this.F.vx, this.t)[2]; cam.position.y += y; look.y += y; cam.lookAt(look); } const cut = s.n !== this.n; this.n = s.n; return cut;
  }
  stop(cam) { this.k.lights?.off(); this.k.week?.set(null); this.k.vault?.set(null); this.k.cell?.set(null); this.k.cannon?.set(null); this.k.motor?.set(null); this.k.third?.forEach(c => c.at(0, 0, 0, false)); this.k.props?.off(); this.k.ruin?.pit(null); if (this.k.arms) this.k.arms.m.visible = false; this.k.cards.forEach(c => c.tone(0)); this.k.cards.forEach(c => { c.mat.userData.shade.value.w = c.mat.userData.rim.value = 0; c.mat.opacity = 1; }); this.k.glow?.(this.w.i, 0, 0, null); this.k.tape?.(false); this.k.ruin?.off(); this.k.cards.forEach(c => { c.mat.userData.ink.value = 0; }); cam.up.set(0, 1, 0); cam.fov = 30; cam.updateProjectionMatrix(); this.big.forEach(b => b?.at(0, 0, 0, false)); this.k.snd.duck(1); }
}
