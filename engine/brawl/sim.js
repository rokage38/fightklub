/* THE PLATFORM FIGHT (brawl.html, being tried out). Knock the others off the bus. Metres, y up, 60 ticks a second.
   Nobody has a new drawing for it: every move here is one from art/, sometimes turned. Nothing in here draws or plays a sound, it only says what happened (`ev`), so it can be tested: node tools/brawl.mjs */
import { FIGHTERS } from '../../world/world.js';
export const WHO = Object.fromEntries(FIGHTERS.filter(f => !f.hidden).map(f => [f.id, f]));
export const TICK = 1 / 60;
/* the bus is solid. The rest are only there from above: roofs and bonnets of cars on chains */
export const STAGE = {
  bus: { x0: -6.1, x1: 6, y: 0, low: -5.7 },
  soft: [{ x0: -7.3, x1: -4.6, y: 4.1 }, { x0: -8.8, x1: -7.3, y: 3.42 }, { x0: 4.45, x1: 7.35, y: 4.1 }, { x0: 7.35, x1: 9.1, y: 3.39 }],
  out: { x: 16.5, top: 13, low: -10 },
  start: [-4, 4, -1.4, 1.4],
};
/* how everybody moves. m/s and m/s² */
export const P = { g: 36, fall: 14, fast: 22, run: 7.6, ground: 75, stop: 62, air: 40, airMax: 7.4, jump: 14.2, again: 13.2, up: 15.5, slide: 2.6, dash: 14.5, airdash: 12.5, jumps: 2, walls: 3 };
/* a heavy one is held back for as long as the button is down. FULL: how many ticks until it can't get any harder; it goes by itself a bit later */
export const FULL = 44; const LATE = 26;
const TAP = 8, DODGE = 17, REST = 42, LIVES = 3, SAFE = 110;
export const NONE = () => ({ x: 0, y: 0, jump: 0, L: 0, H: 0, D: 0 });
const cl = (v, a, b) => v < a ? a : v > b ? b : v, to = (v, w, s) => v < w ? Math.min(w, v + s) : Math.max(w, v - s);

/* WHAT EVERYBODY DOES. mv: the move in art/. way: which way it sends you, in degrees from straight ahead. kb: how hard, m/s, and grow: how much harder for every 100 taken. rate: how fast it is played. wind: how many ticks before it lands, whoever's drawing it is: at least, at most. turn: how far the drawing is turned, and then it hits under him
   light: jab, jab, and a hook that sends. heavy: the big ones. In the air, heavy takes him up and heavy with down takes him down, hard */
const MOVES = {
  jab: { mv: 'jab', dmg: 5, kb: 2.4, way: 25, stun: 19, rate: 1.35, next: 'cross', push: 1.6, wind: [4, 7] },
  cross: { mv: 'cross', dmg: 5, kb: 2.6, way: 25, stun: 21, rate: 1.4, next: 'hook', push: 2.2, wind: [4, 7] },
  hook: { mv: 'hook', dmg: 8, kb: 7, grow: 5.5, way: 38, rate: 1.25, push: 2.6, wind: [6, 9] },
  side: { mv: 'kick', dmg: 12, kb: 6.8, grow: 7, way: 32, rate: 1.3, push: 2.4, wind: [8, 11] },
  low: { mv: 'low', dmg: 7, kb: 9.6, grow: 1.2, way: 76, rate: 1.25, push: 1.5, wind: [6, 8] },
  Hup: { mv: 'upper', hold: 1, dmg: 17, kb: 9.5, grow: 9, way: 84, rate: .95, heavy: 1, push: 1.4, high: 1, wind: [13, 17] },
  Hside: { mv: 'lunge', hold: 1, dmg: 19, kb: 9.5, grow: 10, way: 33, rate: 1, heavy: 1, push: 7.5, wind: [15, 20] },
  Hlow: { mv: 'sweep', hold: 1, dmg: 15, kb: 9, grow: 8, way: 56, rate: .95, heavy: 1, push: 3, both: 1, wind: [12, 15] },
  air: { mv: 'airkick', dmg: 10, kb: 6.4, grow: 6, way: 42, rate: 1.35, air: 1, wind: [5, 8] },
  dive: { mv: 'airkick', dmg: 9, kb: 6.5, grow: 4.4, way: -52, rate: 1.4, air: 1, turn: 46, vx: 5.5, vy: -11, wind: [6, 9] },
  rise: { mv: 'upper', dmg: 12, kb: 8, grow: 6.4, way: 80, rate: 1.25, air: 1, high: 1, up: 1, heavy: 1, wind: [5, 7] },
  pound: { mv: 'airkick', dmg: 17, kb: 9, grow: 8, way: 72, rate: 1.2, air: 1, turn: 74, vy: -21, till: 1, heavy: 1, spike: 1, wind: [9, 12] },
};
/* nobody should win too often: node tools/brawl.mjs says who does */
const EVEN = { mo: 1.12, hass: 1.27, aram: 1.07, wishah: 1.18, yas: .88, ro: .93, bk: 1.11, ahmz: .97, scribz: .87, aliab: .89, pun: .99, gus: 1.04 };
/* what his power does here. Gus has a free kick in its place in the other game, so here his ball burns */
export const boost = id => { const p = WHO[id].power; return { secs: p.secs || 7, dmg: cl((p.dmg || 1.12) * (p.kick ? 1.05 : 1), 1.1, 1.4), speed: Math.max(1.08, Math.min(1.25, p.speed || 1.08)), soft: Math.min(p.soft || 1, p.armour ? .8 : 1), heal: p.heal || 0, colour: p.colour, skin: p.skin, grow: p.grow || 1, name: p.name }; };

/* his own special out of the other game, blow by blow: what a full heavy turns into with his power on. way: where the last one sends them */
export const SPECIAL = Object.fromEntries(Object.entries(WHO).map(([id, f]) => { const S = f.special, sum = S.by.reduce((a, [, o]) => a + (o.dmg || 3), 0); return [id, { name: S.name, by: S.by.map(([mv, o], i) => ({ mv, dmg: (o.dmg || 3) / sum * 30, leap: o.leap ? 1 : 0, last: i === S.by.length - 1 })), way: S.by.at(-1)[1].smash ? 58 : 36 }]; }));

/* art: { id: art/<id>.json }. who: [ids]. */
export class Brawl {
  constructor(art, who, seed = 1, lives = LIVES) {
    this.art = art; this.seed = seed * 7919 + 13; this.t = 0; this.ev = []; this.shots = []; this.orb = null; this.next = 60 * 6; this.done = 0; this.won = -1; this.wait = 150;
    this.f = who.map((id, i) => this.make(id, i, lives)); this.f.forEach((f, i) => { f.x = STAGE.start[who.length === 2 ? i : [0, 1, 2, 3][i]]; f.d = f.x < 0 ? 1 : -1; });
  }
  rnd() { this.seed = (this.seed * 48271) % 2147483647; return this.seed / 2147483647; }
  say(k, o) { this.ev.push({ k, ...o }); }
  make(id, i, lives) {
    const W = WHO[id];
    return { id, i, W, x: 0, y: 0, vx: 0, vy: 0, d: 1, on: STAGE.bus, st: 'free', mv: 'idle', at: 0, n: 0, m: null, hits: [], hurt: 0, lives, stun: 0, stop: 0, jumps: P.jumps, walls: P.walls, rise: 1, dodge: 0, dodged: 1, inv: 0, wall: 0, buf: {}, was: NONE(), drop: 0, thru: null, pw: 0, B: boost(id), out: 0, by: -1, byT: 0, flip: 0, kos: 0, falls: 0, spin: 0, chain: 0, pin: 0, q: null,
      mass: .72 + .28 * W.mass, quick: 1 + (W.stats[0] - 3) * .035 };
  }
  move(f, k) { return this.art[f.id].moves[k]; }
  alive() { return this.f.filter(f => f.lives > 0); }
  step(U) {
    this.t++; const go = this.t > this.wait && !this.done;
    if (this.t === this.wait) this.say('go');
    for (const f of this.f) this.one(f, go && U[f.i] || NONE());
    this.fly(); this.gift(); if (this.done) this.done++;
  }
  /* has he pressed it lately and it has not been used yet? */
  took(f, k) { if (f.buf[k] > 0) { f.buf[k] = 0; return true; } return false; }
  one(f, u) {
    for (const k of ['jump', 'L', 'H', 'D']) { if (u[k] && !f.was[k]) f.buf[k] = TAP; else if (f.buf[k] > 0 && !f.stop) f.buf[k]--; }
    const down = u.y < -.5 && !(f.was.y < -.5); f.was = { ...u }; if (!f.lives) return;
    if (f.out > 0) { if (!--f.out) this.back(f); return; }
    if (f.pin) { f.pin--; return; }
    if (f.inv) f.inv--; if (f.dodge) f.dodge--; if (f.byT && !--f.byT) f.by = -1;
    if (f.pw > 0 && f.st !== 'special') { f.pw--; if (f.B.heal) f.hurt = Math.max(0, f.hurt - f.B.heal * TICK); if (!f.pw) this.say('spent', { i: f.i }); }
    if (f.stop) { f.stop--; return; }
    const air = !f.on, sp = f.quick * (f.pw ? f.B.speed : 1); f.at += 1; if (f.flip) f.flip--;
    if (f.st === 'special') { this.special(f); return; }
    /* thrown about: he can only lean on where he is going */
    if (f.st === 'stun') {
      f.stun--; f.vx += u.x * 7 * TICK; f.vx *= .9885; if (f.vy > 0) f.vy *= .9925; f.spin += f.vx * TICK; if (f.stun <= 0) { this.free(f); f.mv = f.on ? 'idle' : 'air'; f.n = 3; }
      this.travel(f, .8); return;
    }
    if (f.st === 'dodge') {
      const T = DODGE; if (f.go) { const k = f.at < 10 ? 1 : 1 - (f.at - 10) / (T - 10) * .75; f.vx = f.go[0] * k; f.vy = f.on ? 0 : f.go[1] * k; } else { f.vx = to(f.vx, 0, 60 * TICK); if (air) f.vy = Math.max(f.vy - 10 * TICK, -2); }
      if (f.on && f.at > 11 && this.took(f, 'jump')) { this.free(f); this.leap(f); } else if (f.at >= T) { this.free(f); if (f.on) f.vx = cl(f.vx, -P.run, P.run); } this.travel(f, f.go || !f.on ? 0 : 1); return;
    }
    if (f.st === 'hit') { this.striking(f, u, sp); return; }
    /* free to do as he likes */
    if (this.start(f, u, sp)) { this.travel(f, f.m?.vy || f.st === 'dodge' ? 0 : 1); return; }
    if (down) { if (air) { if (f.vy < 6) { f.vy = -P.fast; f.fast = 1; } } else if (f.on !== STAGE.bus) f.drop = 5; }
    if (f.drop && !--f.drop && f.on) { f.thru = f.on; f.on = null; f.vy = -3; f.y -= .05; }
    if (this.took(f, 'jump')) this.leap(f, u);
    if (Math.abs(u.x) > .3) { if (f.on || !f.wall) f.d = Math.sign(u.x); f.vx = to(f.vx, u.x * (f.on ? P.run : P.airMax) * sp, (f.on ? P.ground : P.air) * TICK); } else f.vx = to(f.vx, 0, (f.on ? P.stop : 9) * TICK);
    if (f.on) { const run = Math.abs(f.vx) > .8, duck = u.y < -.5 && f.on === STAGE.bus && !run; const mv = run ? 'run' : duck ? 'crouch' : f.land > 0 ? 'land' : 'idle'; if (f.land) f.land--; if (mv !== f.mv) { f.mv = mv; f.n = 0; } } else { f.mv = f.wall ? 'wall' : 'air'; }
    this.travel(f, 1);
  }
  free(f) { f.st = 'free'; f.m = null; f.go = null; f.at = 0; f.hits = []; }
  leap(f) {
    const wall = f.wall && !f.on; if (f.on) { f.vy = P.jump; this.say('jump', { i: f.i, x: f.x, y: f.y }); } else if (wall && f.walls > 0) { f.walls--; f.vy = P.again; f.vx = -f.wall * 8; f.d = -f.wall; f.jumps = Math.max(f.jumps, 1); this.say('jump', { i: f.i, x: f.x, y: f.y + .6, wall: f.wall }); } else if (f.jumps > 0) { f.jumps--; f.vy = P.again; f.flip = 24; this.say('again', { i: f.i, x: f.x, y: f.y }); } else return;
    f.on = null; f.wall = 0; f.fast = 0; f.at = 0; f.n = 0;
  }
  /* something begins: a dodge or a blow */
  start(f, u, sp) {
    if (f.buf.D && !f.dodge && (f.on || f.dodged)) {
      this.took(f, 'D'); f.st = 'dodge'; f.at = 0; f.dodge = REST + DODGE; f.inv = Math.max(f.inv, 13); const n = Math.hypot(u.x, u.y);
      f.go = n > .35 ? f.on ? Math.abs(u.x) > .35 ? [Math.sign(u.x) * P.dash * sp, 0] : null : [u.x / n * P.airdash, u.y / n * P.airdash] : null; if (f.go && f.go[0]) f.d = Math.sign(f.go[0]); if (!f.on) f.dodged = 0; f.mv = f.go ? f.on ? 'dash' : 'air' : f.on ? 'crouch' : 'air'; this.say('dodge', { i: f.i, x: f.x, y: f.y, go: !!f.go }); return true;
    }
    const L = f.buf.L > 0, H = f.buf.H > 0; if (!L && !H) return false; const side = Math.abs(u.x) > .4, dn = u.y < -.5;
    let k; if (f.on) k = H ? dn ? 'Hlow' : side ? 'Hside' : 'Hup' : dn ? 'low' : side ? 'side' : 'jab'; else if (H) { if (dn) k = 'pound'; else if (f.rise) { k = 'rise'; f.rise = 0; } else k = 'air'; } else k = dn ? 'dive' : 'air';
    f.buf.L = f.buf.H = 0; f.drop = 0; if (side) f.d = Math.sign(u.x); this.strike(f, k, sp); return true;
  }
  strike(f, k, sp) {
    const M = MOVES[k], a = this.move(f, M.mv); f.st = 'hit'; f.at = 0; f.m = { k, ...M, a, throws: k === 'Hside' && a.throws, ch: 0, held: 0, power: f.pw > 0 && !!M.heavy, rate: M.rate * (sp || 1) / (.35 + .65 * (f.W.weight || 1)) }; f.m.pre = cl(a.hit[0] / (a.fps * f.m.rate / 60), M.wind[0] * (f.W.weight || 1), M.wind[1] * (f.W.weight || 1)) / Math.sqrt(sp || 1); f.mv = M.mv; f.n = 0; f.hits = []; f.fast = 0; f.wall = 0;
    if (M.up) { f.vy = P.up; f.vx *= .6; } this.say(M.heavy ? 'heave' : 'swing', { i: f.i, x: f.x, y: f.y });
  }
  striking(f, u, sp) {
    const m = f.m, a = m.a, was = f.n, last = a.f.length;
    /* holding it back: he stands there half wound up, and it gets harder */
    if (m.hold && !m.gone && f.at >= m.pre * .55) {
      if (u.H && f.on && m.held < FULL + LATE) { m.held++; f.at -= 1; if (m.held === 7) this.say('charge', { i: f.i, x: f.x, y: f.y }); if (m.held === FULL) this.say('full', { i: f.i, x: f.x, y: f.y }); m.ch = cl((m.held - 6) / (FULL - 6), 0, 1); if (Math.abs(u.x) > .4) f.d = Math.sign(u.x); f.vx = to(f.vx, 0, 85 * TICK); this.travel(f, 1); return; }
      m.gone = 1; if (m.ch === 1 && f.pw > 0 && f.on) { this.unleash(f); return; } if (m.ch > .3 || m.power) this.say('loose', { i: f.i, x: f.x, y: f.y, ch: m.ch, power: m.power });
    }
    const [h0, h1] = a.hit, per = a.fps * m.rate / 60; let n = f.at < m.pre ? f.at / m.pre * h0 : h0 + (f.at - m.pre) * per; const live = n >= h0 && n < h1 + 1.4;
    if (m.till && !f.on && n > h0 + .6) { n = Math.min(n, h0 + .6); f.at -= 1; } f.n = n;
    if (f.on) {
      /* the drawing says how far he goes with it, and a bit more */
      const r = a.r, i = Math.min(last - 1, n | 0), j = Math.min(last - 1, i + 1), go = (r[j] - r[i]) * 60 * (f.at < m.pre ? h0 / m.pre : per); const drive = n < h0 - 1.5 ? go * .5 : n < h1 + 1 ? Math.max(go, m.push || 0) : 0; f.vx = to(f.vx, f.d * drive * (m.throws ? .1 : 1), 85 * TICK); if (n < h1 && this.f.some(q => q !== f && q.lives && !q.out && (q.x - f.x) * f.d > 0 && Math.abs(q.x - f.x) < .6 && Math.abs(q.y - f.y) < 1.2)) f.vx = 0; /* he doesn't run past whoever he is hitting */
    } else if (m.vy && n > Math.min(h0, 2) - 1) { if (was <= h0 + .7) { f.vy = m.vy; if (m.vx) f.vx = f.d * m.vx; else f.vx *= .8; } } else if (!m.vy) f.vx = to(f.vx, u.x * P.airMax * sp * .85, P.air * .7 * TICK); else { f.vy = Math.max(f.vy, -1); }
    if (m.throws && n >= a.out && !m.sent) { m.sent = 1; const T = f.W.throws, kind = T.things[(f.thrown = (f.thrown ?? -1) + 1) % T.things.length], ball = kind === 'ball'; this.shots.push({ i: f.i, kind, x: f.x + f.d * .8, y: f.y + (ball ? .5 : 1.7), vx: f.d * (ball ? 15.5 : 13), vy: ball ? 3.6 : 3.2, d: f.d, t: 0, hot: f.pw > 0 || m.ch === 1, dmg: 14, ch: m.ch, power: m.power }); if (m.ch) { const o = this.shots.at(-1); o.vx *= 1 + m.ch * .35; } this.say('thrown', { i: f.i, x: f.x, y: f.y + 1, kind }); }
    if (live && !m.throws && !f.out) this.reach(f, n);
    /* the next one of three */
    if (m.next && f.buf.L > 0 && n > h1 + .6 && f.on) { f.buf.L = 0; if (Math.abs(u.x) > .4) f.d = Math.sign(u.x); this.strike(f, m.next, sp); return; }
    const end = Math.min(last, Math.max(h1 + 2, a.free || a.chain || 0) + (m.heavy ? 1.5 : m.air ? 0 : .3)), hit = f.hits.length;
    if (hit && !m.heavy && n > h1 + 1 && (f.buf.jump > 0 || f.buf.D > 0)) { this.free(f); f.mv = f.on ? 'idle' : 'air'; } else if (n >= end) { this.free(f); f.mv = f.on ? 'idle' : 'air'; f.n = 3; }
    const g = f.on; this.travel(f, m.vy && n < h0 + 1 ? 0 : 1); if (m.till && !g && f.on) { f.at = m.pre + .7 / (m.a.fps * m.rate / 60); this.say('quake', { x: f.x, y: f.y, i: f.i, power: m.power }); for (const q of this.f) if (q !== f && q.on === f.on && Math.abs(q.x - f.x) < (m.power ? 2.6 : 1.5) && !f.hits.includes(q.i)) this.hit(f, q, m, .7); }
  }
  /* where the blow is now */
  reach(f, n) {
    const m = f.m, a = m.a, s = f.W.tall / 1.75, len = Math.max(.75, a.tips ? a.tips[Math.min(a.tips.length - 1, n | 0)] : a.tip) + (m.power ? .45 : 0) + (m.ch || 0) * .2; let b;
    if (m.turn) { const q = m.turn > 60; b = q ? [f.x - .55, f.x + .75, f.y - .35, f.y + 1] : [Math.min(f.x, f.x + f.d * 1.15), Math.max(f.x, f.x + f.d * 1.15), f.y - .3, f.y + 1.1]; }
    else { const A = f.x + (m.both ? -f.d * .75 : f.d * .05), B = f.x + f.d * (len + .18), y = (a.y || 1.2) * s; b = [Math.min(A, B), Math.max(A, B), f.y + (m.high ? .5 : y - .38), f.y + (m.high ? 2.35 : y + .4)]; }
    f.box = b; for (const q of this.f) if (q !== f && !f.hits.includes(q.i) && this.over(q, b)) { f.hits.push(q.i); this.hit(f, q, m, len > 1.7 && Math.abs(q.x - f.x) > 1.6 ? .72 : 1); }
  }
  body(q) { const h = q.W.tall * (q.st === 'stun' && !q.on ? .8 : q.mv === 'crouch' || q.mv === 'low' || q.mv === 'sweep' ? .62 : .98); return [q.x - .33, q.x + .33, q.y, q.y + h]; }
  over(q, b) { if (!q.lives || q.out || q.inv) return false; const c = this.body(q); return b[0] < c[1] && b[1] > c[0] && b[2] < c[3] && b[3] > c[2]; }
  hit(f, q, m, k = 1, d = f.d) {
    if (!q.lives || q.out || q.inv) return; const low = m.spike && !q.on ? -72 : m.way, A = (low < 0 && q.on ? 62 : low) * Math.PI / 180, dmg = m.dmg * k * (f.W.might * .5 + .5) * (EVEN[f.id] || 1) * (f.pw ? f.B.dmg : 1) * (1 + (m.ch || 0) * .55) * (m.power ? 1.2 : 1) * (q.pw ? q.B.soft : 1); q.hurt = Math.min(400, q.hurt + dmg);
    const v = (m.kb + (m.grow || 0) * 1.12 * q.hurt / 100) * Math.sqrt(k) / q.mass * (f.pw ? 1.08 : 1) * (1 + (m.ch || 0) * .3) * (m.power ? 1.16 : 1); if (m.both) d = q.x < f.x ? -1 : 1;
    q.vx = Math.cos(A) * v * d; q.vy = Math.sin(A) * v; if (q.on && q.vy > 1) { q.on = null; q.y += .02; } q.st = 'stun'; q.m = null; q.go = null; q.at = 0; q.d = -d || 1; q.fast = 0; q.stun = Math.round(m.stun || 13 + v * 1.55); q.kb = v; q.spin = 0; q.mv = 'hit'; q.wall = 0; q.by = f.i; q.byT = 420; q.rise = 1; q.dodged = 1; q.jumps = Math.max(q.jumps, 1);
    const big = v > 15.5, stop = Math.round(cl(3 + v * .5 + (m.heavy ? 3 : 0), 4, 17)); q.stop = stop; if (m !== q.m && f.st === 'hit' && !m.shot) f.stop = Math.max(0, stop - 1);
    this.say('hit', { i: q.i, by: f.i, x: (q.x + f.x) / 2 * .4 + q.x * .6, y: q.y + (m.high ? 1.5 : m.both ? .4 : 1.15), v, big, heavy: !!m.heavy, d, way: A, dmg, ch: m.ch || 0, power: m.power, last: m.last });
  }
  /* HIS SPECIAL. He goes for them, and whoever he gets is held there until the last blow. If he gets nobody, most of his power is still his */
  unleash(f) { f.st = 'special'; f.at = 0; f.hits = []; f.m = null; f.q = { S: SPECIAL[f.id], i: -1, t: 0, L: [], y: f.y }; f.vx = 0; this.say('rush', { i: f.i, x: f.x, y: f.y }); this.show(f, SPECIAL[f.id].by[0].mv, 0); }
  show(f, mv, n) { f.mv = mv; f.n = Math.min(this.move(f, mv).f.length - 1, n); }
  special(f) {
    const Q = f.q, S = Q.S, p = f.on || STAGE.bus, stay = () => { f.x = cl(f.x, p.x0 + .1, p.x1 - .1); }; f.at--; Q.t++; f.inv = Math.max(f.inv, 2);
    if (Q.i < 0) {
      const a = this.move(f, S.by[0].mv), h = a.hit[0]; if (Q.t <= 20) { f.x += f.d * 15.5 * TICK; stay(); this.show(f, S.by[0].mv, Math.min(h - 1, Q.t / 8 * h)); const b = [Math.min(f.x - f.d * .2, f.x + f.d * 1.5), Math.max(f.x - f.d * .2, f.x + f.d * 1.5), f.y - .3, f.y + 2.3]; Q.L = this.f.filter(q => q !== f && this.over(q, b)); if (!Q.L.length) return; Q.i = 0; Q.t = 6; this.say('special', { i: f.i, x: f.x, y: f.y, to: Q.L.map(q => q.i) }); }
      else { this.show(f, S.by[0].mv, h + (Q.t - 20) * .3); if (Q.t > 44) { f.pw = Math.max(1, f.pw - 150); f.q = null; this.free(f); f.mv = 'idle'; } return; }
    }
    const B = S.by[Q.i], a = this.move(f, B.mv), h0 = a.hit[0], h1 = a.hit[1], pre = B.last ? 13 : 6, more = B.last ? 14 : 5; if (Q.t <= pre) this.show(f, B.mv, Q.t / pre * h0); else this.show(f, B.mv, h0 + (Q.t - pre) / more * (B.last ? Math.min(a.f.length - 1, h1 + 3) - h0 : h1 - h0 + 1));
    if (!B.last || Q.t <= pre) { f.x += f.d * 1.6 * TICK; stay(); } f.y = Q.y + (B.leap ? Math.sin(Math.min(1, Q.t / pre) * Math.PI * .8) * 1.3 * (Q.t <= pre ? 1 : Math.max(0, 1 - (Q.t - pre) / 4)) : 0);
    Q.L = Q.L.filter(q => q.lives && !q.out); if (!B.last || Q.t < pre) Q.L.forEach((q, j) => { q.pin = 2; q.inv = 2; q.st = 'stun'; q.stun = 12; q.kb = 0; q.m = null; q.go = null; q.q = null; q.on = null; q.vx = q.vy = 0; q.d = -f.d; q.mv = 'hit'; q.wall = 0; q.drop = 0; const X = f.x + f.d * (1.05 + j * .3), Y = Q.y + .02; q.x += (X - q.x) * .45; q.y += (Y - q.y) * .45; q.at = Q.t; });
    if (Q.t === pre) { for (const q of Q.L) { q.inv = 0; q.pin = 0; if (B.last) this.hit(f, q, { dmg: B.dmg, kb: 12.5, grow: 10.5, way: S.way, heavy: 1, last: 1 }); else { const d = B.dmg * (EVEN[f.id] || 1) * (q.pw ? q.B.soft : 1); q.hurt = Math.min(400, q.hurt + d); q.by = f.i; q.byT = 420; q.pin = 2; q.inv = 2; this.say('hit', { i: q.i, by: f.i, x: q.x - f.d * .2, y: q.y + 1.25, v: 7, big: false, heavy: false, d: f.d, way: .4, dmg: d }); } } if (B.last) { f.stop = 13; if (B.leap) this.say('quake', { x: f.x + f.d, y: Q.y, i: f.i, power: 1 }); } }
    if (Q.t >= pre + more) { if (!B.last) { Q.i++; Q.t = 0; return; } f.y = Q.y; f.pw = 0; this.say('spent', { i: f.i }); f.q = null; f.inv = 0; this.free(f); f.mv = 'idle'; f.n = 0; }
  }
  fly() {
    this.shots = this.shots.filter(s => {
      s.t++; s.vy -= 11 * TICK; s.x += s.vx * TICK; const y0 = s.y; s.y += s.vy * TICK; const f = this.f[s.i]; for (const q of this.f) if (q !== f && this.over(q, [s.x - .28, s.x + .28, s.y - .28, s.y + .28])) { this.hit(f, q, { dmg: s.dmg, kb: 8.5, grow: 8.4, way: 34, heavy: 1, shot: 1, ch: s.ch, power: s.power }, 1, s.d); return false; }
      const B = STAGE.bus; if (s.y < B.y + .15 && y0 >= B.y + .1 && s.x > B.x0 && s.x < B.x1) { s.y = B.y + .15; s.vy = Math.abs(s.vy) * .55; if (s.kind !== 'ball') s.vx *= .7; this.say('bounce', { x: s.x, y: s.y }); if (++s.n > 2 || Math.abs(s.vx) < 3) return false; } return s.t < 110 && s.y > STAGE.out.low;
    });
  }
  /* what comes down to be fought over: a full bar of his own power */
  gift() {
    if (this.t <= this.wait || this.done) return; const o = this.orb; if (!o) { if (--this.next <= 0) { this.orb = { x: (this.rnd() - .5) * 9, y: 10, t: 0 }; this.next = 60 * (12 + this.rnd() * 6 | 0); this.say('gift', {}); } return; }
    o.t++; const floor = STAGE.bus.y + .9; if (o.y > floor) o.y = Math.max(floor, o.y - 2.6 * TICK); if (o.t > 60 * 16) { this.orb = null; return; }
    for (const f of this.f) if (f.lives && !f.out && f.st !== 'stun' && Math.abs(f.x - o.x) < .75 && f.y < o.y + .5 && f.y + f.W.tall > o.y - .4) { this.orb = null; f.pw = f.B.secs * 60; this.say('power', { i: f.i, x: f.x, y: f.y }); return; }
  }
  travel(f, g = 1) {
    const S = STAGE, B = S.bus, x0 = f.x, y0 = f.y; if (!f.on) { f.vy -= P.g * g * TICK; const most = f.fast || f.m?.vy ? P.fast : f.st === 'stun' ? 26 : P.fall; if (f.vy < -most) f.vy = to(f.vy, -most, 1.6); }
    f.x += f.vx * TICK; if (!f.on) f.y += f.vy * TICK; f.wall = 0;
    if (f.on) { const p = f.on; if (f.x < p.x0 - .12 || f.x > p.x1 + .12) { const next = S.soft.find(q => q !== p && Math.abs(q.y - p.y) < .1 && f.x > q.x0 - .1 && f.x < q.x1 + .1); f.on = next || null; if (!f.on) f.vy = 0; } }
    else {
      const land = p => { f.y = p.y; const v = f.vy; f.vy = 0; f.on = p; f.thru = null; f.fast = 0; f.jumps = P.jumps; f.walls = P.walls; f.rise = 1; f.dodged = 1; f.flip = 0; f.land = 9; f.at = f.st === 'free' ? 0 : f.at; if (f.st === 'stun' && v < -9) { f.vy = -v * .42; f.on = null; f.vx *= .75; this.say('slam', { i: f.i, x: f.x, y: f.y, v: -v }); } else { if (f.st === 'dodge') f.go = f.go ? [f.go[0], 0] : null; if (f.st === 'hit' && f.m.air && !f.m.till) { this.free(f); f.mv = 'land'; } this.say('land', { i: f.i, x: f.x, y: f.y, v: -v }); } };
      if (f.vy <= 0) { if (y0 >= B.y - .001 && f.y <= B.y && f.x > B.x0 - .12 && f.x < B.x1 + .12) land(B); else if (f.st !== 'stun' || f.stun < 8) for (const p of S.soft) if (p !== f.thru && y0 >= p.y - .001 && f.y <= p.y && f.x > p.x0 && f.x < p.x1 && !(f.was.y < -.5 && f.st === 'free' && f.fast)) { land(p); break; } if (f.thru && f.y < f.thru.y - .4) f.thru = null; }
      /* the sides of the bus */
      if (!f.on && f.y < B.y - .02 && f.y + 1.5 > B.low && f.x > B.x0 - .34 && f.x < B.x1 + .34) {
        const left = x0 <= (B.x0 + B.x1) / 2, e = left ? B.x0 - .34 : B.x1 + .34; if (x0 <= B.x0 - .3 || x0 >= B.x1 + .3 || f.y > B.y - 1.3) { f.x = e; if (f.st === 'stun' && Math.abs(f.vx) > 7) { f.vx *= -.5; this.say('slam', { i: f.i, x: f.x, y: f.y + 1, v: 12 }); } else { if ((left ? 1 : -1) * f.vx > 0) f.vx = 0; const push = f.was.x * (left ? 1 : -1) > .3; if (f.st === 'free' && push) { f.wall = left ? 1 : -1; f.d = f.wall; if (f.vy < -P.slide && f.walls > 0) f.vy = -P.slide; f.mv = 'wall'; } } } else if (f.vy > 0) { f.vy = 0; f.y = y0; }
      }
    }
    const O = S.out; if (Math.abs(f.x) > O.x || f.y < O.low || f.y > O.top && f.st === 'stun') this.gone(f);
  }
  gone(f) {
    const side = f.y < STAGE.out.low ? 'low' : f.y > STAGE.out.top ? 'top' : f.x < 0 ? 'left' : 'right', by = f.by; f.lives--; f.falls++; if (by >= 0) this.f[by].kos++; this.say('ko', { i: f.i, by, x: f.x, y: f.y, side, last: f.lives < 1 });
    const L = this.alive(); Object.assign(f, { vx: 0, vy: 0, on: null, st: 'free', m: null, pw: 0, stun: 0, stop: 0, pin: 0, q: null, by: -1, byT: 0, out: f.lives > 0 ? 80 : 0, box: null }); if (L.length < 2 && !this.done) { this.done = 1; this.won = L[0]?.i ?? by; this.say('won', { i: this.won }); }
  }
  back(f) { const free = [-3.4, 3.4, 0].sort((a, b) => this.crowd(b, f) - this.crowd(a, f)); Object.assign(f, { x: free[0], y: 6.4, vx: 0, vy: 0, hurt: 0, inv: SAFE, jumps: P.jumps, walls: P.walls, rise: 1, dodged: 1, dodge: 0, at: 0, fast: 0, flip: 0, mv: 'air', d: free[0] > 0 ? -1 : 1 }); this.say('back', { i: f.i, x: f.x, y: f.y }); }
  crowd(x, f) { return Math.min(...this.f.filter(q => q !== f && q.lives && !q.out).map(q => Math.abs(q.x - x)), 9); }
}
