/* The fight itself, on one line: one is always left, the other always right. No drawing in here, so it also runs in Node.
   Nothing in here knows who anybody is: names, weights and powers come from world/fighters.
   Moves come from art/<id>.json: f which pictures, r how far the body has travelled, fps how fast,
   hit [first, last] picture that lands, chain the picture from which the next blow may start.
   Heights: jab, cross and high kicks go over a man who crouches, lows go under a standing guard, a kick from the air goes over a crouching one. */
import { dive, due as kickDue, roll, setUp, shoot } from './shot.js';
import { doing, left, sitting } from './chains.js';
import { leads, route, ways } from './combos.js';
import { THROW, even, hold, pace, picture, spin } from './grip.js';
import { into, long, shot } from './scenes.js';
import { AGAIN, CODE, EARLY, HOLD, LATE, MISSES, SPECIAL, SPOT, due } from './specials.js';
import { RUN, READ, SHOVE, TAKES, lands, lays, thrown } from './grabs.js';
import { ALT, ARROWS, CALL, CALL2, OPEN_AT, SILENCE, TIME, WEAK } from './call.js';
import { of } from './cast.js';
import * as steal from './steal.js';
export const EDGE = 3.9, NEAR = .74, INTRO = 130;
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const NONE = () => ({ x: 0, y: 0, block: 0, L: 0, H: 0, G: 0, S: 0, X: 0, C: 0 });
const AIR = new Set(['air', 'airkick']);
/* how long a blow takes, in 60ths: until it lands, and after that until he may do anything else. By name, or by the kind given in tools/moves.py */
const QUICK = { jab: [5, 8], cross: [7, 11], low: [6, 9], kick: [12, 17], sweep: [11, 18], lunge: [16, 17], coal: [17, 17], trap: [8, 12], reply: [6, 10], light: [6, 9], mid: [9, 13], heavy: [13, 17], roll: [3, 6] };      // roll: one of a run of punches that come straight on top of each other
const WEIGHT = of('weight');
/* how heavy he is to knock about: 1 is the middle. A light man goes further and higher, a heavy one hardly moves. WEIGHT above is only how long his own blows take */
const MASS = of('mass');
/* how much each of his blows takes, against the others. 1 is the middle. It keeps the fight fair: tools/rounds.mjs says who wins how often */
export const MIGHT = of('might');
/* stride: he walks this much quicker than that, feet and all. bare: how much more it hurts him to be caught in the middle of one of his own blows. 1.25 for most; BK turns his back to you, so for him it is a lot */
const STRIDE = of('stride'), BARE = of('bare');
/* what somebody's skill set changes, by name. Empty unless rating.js has put something in: GIVE and TAKE how much his blows take and how much he is hurt, FILLS how fast his meter fills, HOLDS how much his throws take, REACH how much further he can grab from, SHARP how much longer a guard is just in time, PACES how fast he walks */
export const GIVE = {}, TAKE = {}, FILLS = {}, HOLDS = {}, REACH = {}, SHARP = {}, PACES = {};
const weigh = (f, g) => (MIGHT[f.id] || 1) * (GIVE[f.id] || 1) * (TAKE[g.id] || 1);
const far = f => even((MASS[f.id] || 1) ** -1.5), high = f => even((MASS[f.id] || 1) ** -.35);
/* moves of his own put together from pictures he has. made: { name: { pics: [[move, picture]], move: what the rules need to know about it } } in world/fighters */
const MADE = of('made');
const HEAVY = new Set(['kick', 'lunge', 'sweep', 'airkick', 'heavy']), PACE = 1.18;     // PACE: how much quicker everybody walks than he was drawn
/* defence, all in 60ths. ESCAPE: how long he has to press throw himself once he is held, and how long if he was caught out of a blow. PARRY: how fresh a guard has to be. OPEN: how long a parried man is left standing there. LIE: how long he may stay down */
const AFTER = 5;      // once he has opened a man up with his hands (pry, stick), what follows takes as little as if this many blows of the chain had landed already
const ESCAPE = 20, CAUGHT = 12, PARRY = 8, OPEN = 34, LIE = 45; export const ROLL = 24;
const SPRINT = 4.5, TUCK = 32, SAFE = 17, AWAY = 2.1;      // running, metres a second. The back roll: how many ticks it takes, how many of them nothing can touch him, and how far it goes
/* how long a round lasts. HURT: everything that takes health, against what the moves say. FILL: how fast the meter fills. About 70 seconds a round with the computer on both sides */
/* a special with its drawings hurts this much more than the same blows without: nobody goes through a car and loses a twelfth of their health */
export const CINE = 1.8;
export const LONG = { HURT: .41, FILL: .6 };
const PUSH = .1;                // the most two people standing in each other move apart in a tick, so nobody jumps
/* he takes hold of the blow and throws them with it, instead of only turning it aside. cost: seconds of his power for each one he catches without guarding */
const CATCH = of('catch');
/* a kick at his legs finds nothing there: he lifts one out of the way and stands on the other. pics: [move, picture] for each. then: what comes out of it at the press of a punch or a kick, with the leg already up. rest: how soon he can do it again. A second kick inside that takes the leg he is standing on */
const LIFT = of('lift'), UP = 9;      // UP: how long he is on the one leg before he may answer
/* an arm or a leg that stretches (rubber in tools/draw/moves.py). tips: how far it has got in each picture. It lands at whatever length it has when it meets him, and goes straight back from there.  free: the picture where it is home again, and he may go on to the next blow.
   snare: his hand goes out for somebody who is too far away to grab, and brings him in */
const backAt = (m, gap) => { let b = m.hit[1] + 1; for (let j = b; j <= m.free; j++) if (Math.abs(reachOf(m, j) - gap) < Math.abs(reachOf(m, b) - gap)) b = j; return b; };      // the picture on its way back where it is as long as this
const reachOf = (m, i) => m.tips ? (m.tips[i] ?? 0) + .2 + (m.far || 0) : m.reach, STRETCH = 1.9, THIN = .55;      // STRETCH: 60ths to a picture while it is going out. THIN: what a blow takes, of what it would close up, when it has had to go a long way
/* how he looks doubled over: [move, picture]. Without it, as he does at the start of a fall */
const BENT = of('bent');
const CHIN = new Set(['upper', 'butt']);
const BURN = .024;      // health a tick
/* the nearest thing he has himself to a blow only the other man has */
const LIKE = { light: 'jab', roll: 'jab', mid: 'hook', heavy: 'kick' }, ANSWER = 90;
const FREE = new Set(['idle', 'walk', 'back', 'block', 'crouch', 'land', 'point', 'daze']);
const STUCK = new Set(['hit', 'down', 'air', 'airkick', 'roll', 'tuck']);      // where POWER, once pressed, waits as long as it takes
const FLY = 40, HOP = 1, OVER = .5;      // a jump: how long, how high, and how far off the ground he clears a man standing there
const seg = (m, a, b) => m.f.slice(Math.max(0, a), b + 1);
export const NAMES = of('name');
/* What a full meter does, set for each fighter in world/fighters. secs: how long. dmg, kick: harder blows. speed: quicker. soft: how much of a blow still hurts him. armour: light blows do not stop him. heal: health a second. through: goes through a guard. twice: every blow lands a second time, for this much of the first.
   skin, grow: he turns that colour and gets that much bigger. pose: a move he does as it comes on, from art/<id>.json.
   shot: a free kick, in place of all that: shot.js.
   learn: while it is on, a kick from standing is the last blow the other man threw, taking this much more and going through a guard. If he guards one he sends that very one straight back, for a second and a half of his power
   back: once, his health goes back to what it was this many seconds ago (at least and at most so much), and the other man is set back a step */
export const POWERS = of('power');
export class Sim {
  constructor(art, seed = 5, ids = Object.keys(NAMES).slice(0, 2)) { this.art = art; this.fin = [false, false]; for (const id of new Set(ids)) this.learn(id);
    this.free = 0; this.plus = 0; this.face = null; this.cine = 0; this.show = null; this.shows = [0, 0]; this.away = [0, 0]; this.slow = 0; this.slower = 1; this.seed = seed; this.t = 0; this.phase = 'intro'; this.alt = 0; this.stop = 0; this.ev = []; this.clock = 99 * 60; this.win = -1; this.toss = null; this.ball = null; this.f = ids.map((id, i) => this.man(id, i)); }
  /* his moves, as the rules need them. reach: from the feet to the fist, and on to the other man's face */
  learn(id) { const art = this.art; this.fill(art[id].moves, art[id], id); for (const m of Object.values(art[id].moves)) if (m.tip) m.reach = m.tip + .2 + (m.far || 0); this.time(art[id].moves, id); lays(id, art[id].moves); }
  man(id, i) { return { id, i, look: '', d: i ? -1 : 1, x: i ? 1.15 : -1.15, hp: 100, lag: 100, que: [], tstr: '', tt: -99, thit: 0, mv: 'idle', p: i * 5, hits: 0, push: 0, up: 0, fly: 0, pw: 0, pow: 0, buf: { L: 0, H: 0, G: 0, S: 0 }, sp: 0, spx: 1, toS: 0, combo: 0, sum: 0, wall: 0, held: 0, let: 99, fresh: 99, lift: -99, pried: -99, heel: 0, flurry: 0, lie: 0, rise: '', ch: '', key: '', pose: '', guess: '', picks: '', hard: 0, lock: null, own: 0, bounce: 0, hitT: -99, rush: 0, behind: 0, got: 0, inv: 0, echo: 0, echoT: 0, echoI: 0, did: '', spot: 0, dash: 0, run: 0, way: 0, tap: 0, tapT: -99, burn: 0, pre: '', str: '', mod: null, up: 0, air: 0 }; }
  /* everybody who is in it. Here the two of them, in rumble.js up to four */
  men() { return this.f; }
  /* moves nobody has drawn for him yet, put together from pictures he has */
  fill(M, art, id) {
    const k = M.kick, h = k.hit[0], c = M.crouch, low = c.f[c.hold], still = n => Array(n).fill(0);
    if (!M.air) { const f = [low, k.f[h - 3], k.f[h - 2], k.f[h - 2], k.f[h - 3], low]; M.air = { f, r: still(6), fps: 12 }; }
    if (!M.airkick) { const f = seg(k, h - 2, k.hit[1] + 2); M.airkick = { f, r: still(f.length), fps: 18, hit: [2, 2 + k.hit[1] - h], chain: f.length, y: 1.15, dmg: 9, tip: k.tip, far: k.far }; }
    /* doubled over: folding up as he does at the start of a fall, and back out of it. sink: he hangs a little off the ground in those, so he is let down by as much */
    if (!M.bent) { const d = M.down.f, own = BENT[id], at = Math.max(1, d.indexOf(art.grip?.drag.f)), b = M.hit.f, k = own ? Array(8).fill(M[own[0]].f[own[1]]) : [at, at, at + 1, at + 1, at, at, at - 1, at - 1].map(q => d[q]), f = [...k, b.at(-3), b.at(-2), b.at(-1)]; M.bent = { ...M.hit, f, r: still(f.length), sink: f.map((q, n) => n < k.length ? Math.max(0, -(art.spots[q][6] + art.spots[q][4]) / art.ppm) : 0) }; }
    if (LIFT[id] && !M.lift) { const f = LIFT[id].pics.map(([mv, n]) => M[mv].f[n]); M.lift = { f, r: still(f.length), fps: 15 }; }
    for (const [n, q] of Object.entries(MADE[id] || {})) if (!M[n]) { const f = q.pics.map(([mv, i]) => M[mv].f[i]); M[n] = { f, r: still(f.length), ...q.move }; }
    /* standing still for a face-off, guard up: steal.js. It is no guard, though: anybody else can hit him */
    if (!M.face) M.face = { f: [M.block.f[M.block.hold]], r: [0], fps: 1 };
    if (M.tuck && !M.roll) { const f = M.tuck.f.slice(4); M.roll = { f, r: still(f.length), fps: f.length * 60 / ROLL, own: 1 }; }      // off the floor: the same roll, from his back on
    if (!M.roll) M.roll = { f: [low], r: [0], fps: 1 };
    if (!M.land) M.land = { f: [low, c.f[Math.max(0, c.hold - 1)], c.f[0]], r: still(3), fps: 20 };
  }
  /* how many pictures a tick: before the blow, while it is out, and after it */
  time(M, id) {
    const w = WEIGHT[id] || 1; for (const [n, m] of Object.entries(M)) {
      if (!m.hit || n === 'airkick' || m.q) continue; const [a, b] = QUICK[n] || QUICK[m.kind], big = HEAVY.has(n) || HEAVY.has(m.kind); m.big = big; m.act = big ? 6 : m.kind === 'roll' ? 3 : 4; if (m.tips) m.act = Math.max(m.act, Math.round((m.hit[1] - m.hit[0] + 1) * STRETCH)); m.after = Math.round(b * w * (m.tips ? 1.35 : 1));
      m.q = [Math.max(m.fps / 60, m.hit[0] / (a * w + (m.tips ? 2 : 0))), (m.hit[1] - m.hit[0] + 1) / m.act, Math.max(m.fps / 60, (m.f.length - m.hit[1] - 1) / (m.after * 1.6))]; m.lead = m.q[0] * 60 / m.fps;
    }
    for (const k of ['crouch']) if (M[k] && !M[k].q) { M[k].q = 1; M[k].fps *= 1.7; }
  }
  /* in somebody's chain: steal.js is the way out of it */
  held(f) { return this.phase === 'fight' && !this.toss && (f.mv === 'hit' && this.foe(f).combo > 0 || f.mv === 'down' && !!f.air); }
  big(f, m = this.m(f)) { return f.mod?.big ?? (m.big || HEAVY.has(f.mv)); }
  m2(f, mv) { return this.art[f.id].moves[mv]; }
  att(f) { return !!this.m(f).hit; }
  /* is anything on its way to him that a guard would help against */
  coming(f) { const g = this.foe(f), m = this.m(g), d = this.gap(); return this.att(g) && d < m.reach + .9 && (g.landed || g.sp || !(g.post > m.act + 4)) || kickDue(this, f) < 16; }
  rnd() { this.seed = (this.seed * 1664525 + 1013904223) >>> 0; return this.seed / 4294967296; }
  m(f) { const M = this.art[f.id].moves; return f.mv === 'daze' ? M.daze ||= { ...M.hit, f: [...M.hit.f.slice(-6), ...M.hit.f.slice(-5, -1).reverse()], loop: 1, fps: 7 } : f.mv === 'hit' ? f.look && M[f.look] || (f.pose === 'bent' ? M.bent : M.hit) : f.run && M.run || M[f.mv]; }
  foe(f) { return this.f[1 - f.i]; }
  /* for shot.js */
  get edge() { return EDGE; }
  soft(g) { return POWERS[g.id].soft; }
  /* how far apart, which way the other man is, and how far in front of him he is: less than nothing if he is behind */
  gap() { return Math.abs(this.f[1].x - this.f[0].x); }
  side(f) { const x = this.foe(f).x - f.x; return Math.abs(x) < .04 ? f.d : x < 0 ? -1 : 1; }
  ahead(f) { return (this.foe(f).x - f.x) * f.d; }
  /* on his feet and free to move, he always faces the other man */
  turn(f) { const d = this.side(f); if (d !== f.d) { f.d = d; f.dash = 0; } }
  emit(k, o) { this.ev.push({ k, ...o }); }
  go(f, mv, p = 0) { if (f.mv === 'shot' && !f.landed && (mv === 'hit' || mv === 'down')) { f.pw = 50; this.emit('stuffed', { i: f.i, x: f.x }); } if (this.att(f) && f.landed && !f.sp && (mv === 'idle' || mv === 'crouch')) { f.tstr = f.str; f.tt = this.t; f.thit = f.hitting; } else if (!['idle', 'walk', 'back', 'crouch', 'block'].includes(mv)) f.tt = -99; f.link = f.landed && this.att(f) && f.hitting > 1; f.was = [f.mv, f.p | 0]; f.since = 0; f.run = 0; f.mv = mv; f.p = p; f.landed = 0; f.said = 0; f.got = f.far = f.mid = f.cb = f.stun = f.post = f.touch = f.sp = 0; f.mod = null; f.pose = f.look = ''; f.bounce = f.bang = f.wide = 0; if (mv === 'down') { f.lie = 0; f.rise = ''; } else f.air = 0; }
  /* a blow. str: everything pressed since the string began. mod: what is different about it here, from combos.js */
  blow(f, mv, str, mod = null) { this.turn(f); const M = this.art[f.id].moves; this.go(f, mv, mod?.from || 0); f.str = str; f.mod = mod; const n = str.split(' ').pop(); if (n[0] === 'd') f.mid = 1; if (n[0] === 'f' && !M[mv].lift || mod?.far) f.far = 1; if (str.length < 3) f.hitting = f.flurry = 0; if (!mod?.copy && str !== 'S') f.did = mv; if (this.free) this.mark(f, n); }
  /* the last blow the other man threw, thrown by him */
  copy(f) { const M = this.art[f.id].moves, g = this.foe(f), k = g.did, mv = !k ? 'kick' : M[k]?.hit && k !== 'airkick' ? k : LIKE[this.m2(g, k)?.kind] || 'kick'; this.blow(f, mv, 'H', { x: POWERS[f.id].learn, through: 1, rush: 1, copy: 1, name: 'YOUR MOVE' }); f.dash = 0; }
  /* free chains: a blow is remembered by where the other man was and what was pressed. The same thing in the same place twice and he slips out */
  mark(f, n) { const g = this.foe(f), sit = sitting(g); f.key = ` ${sit}|${f.str} `; if (sit === 'floor' && !f.mod && !f.sp && f.ch && this.t - f.hitT < 90 && n.length) { const q = doing(f.id, sit, '', n.at(-1), this.art[f.id].moves); f.mod = { ...q.mod, x: .8 }; f.far = 1; } }
  /* what he does to him from here. A string that has a name, or is on its way to one, goes first */
  chain(f, n, b) {
    if (!this.free || !f.landed && !this.tail(f)) return n; const g = this.foe(f), sit = sitting(g); if (g.mv !== 'hit' && g.mv !== 'down') return n;
    const led = n && sit !== 'floor' && (n.mod?.name || leads(f.id, n.str)); if (led) return n; const q = doing(f.id, sit, f.pre, b, this.art[f.id].moves); return n && f.ch.includes(` ${sit}|${q.str} `) ? n : q;
  }
  /* the moments that go in slow motion, kept with the fight itself so that two players far apart slow down at the same step (net.js). On one device main.js does it */
  drag(n, rate) { this.slow = this.t + n; this.slower = rate; }
  pic(f) { const m = this.m(f); return Math.min(m.f.length - 1, f.p | 0); }

  /* somebody's walk-on, before the clock starts. As long for both sides of a line, whatever either has loaded; a punch cuts it short, once everybody who is really there (need) has pressed one */
  walkon(inp) { this.hold--; this.been = (this.been || 0) + 1; if (this.been > 30) for (const i of this.who) if (inp[i].L || inp[i].H || inp[i].G || inp[i].C) this.seen[i] = 1; if (this.seen[0] + this.seen[1] >= this.need) this.hold = 0; }
  enter(ticks, who, need) { this.hold = ticks; this.who = who; this.need = need; this.seen = [0, 0]; }
  step(inp) {
    if (this.hold > 0) { this.walkon(inp); return; } this.t++; if (this.t === 40 && this.phase === 'intro') this.emit('intro'); if (this.phase === 'intro' && this.t > INTRO) { this.phase = 'fight'; this.emit('go'); }
    for (const f of this.f) this.take(f, inp[f.i]);
    if (this.phase === 'intro') for (const f of this.f) { f.buf = { L: 0, H: 0, G: 0, S: 0 }; f.que = []; }      // nobody hits anybody before the bell
    if (this.show) { if (++this.show.t >= this.show.len) this.shown(); return; }
    if (this.face) { const P = this.face; steal.facing(this, P, [inp[P.by], inp[P.of]]); return; }
    if (this.stop > 0) { this.stop--; return; }
    if (this.phase === 'fight' && --this.clock <= 0) { const [a, b] = this.f; this.over(a.hp >= b.hp ? 0 : 1, 'time'); }
    if (this.phase === 'fin') { this.pt++; return; }
    /* the winner has to set off the ending himself: his code, five buttons, each as its ring closes. He walks in on his own. */
    if (this.phase === 'finish') {
      this.pt++; const w = this.f[this.win], code = CODE[w.id], n = this.note; let got = -1; if (this.plus) { if (this.dial(inp[w.i], w)) return; }
      else if (!this.called && n < code.length) {
        const off = this.pt - due(this), k = 'LHG'.split('').find(q => inp[w.i][q]), on = this.pt >= this.from; let why = '';
        if (k) this.tried = 1; if (k && off >= -EARLY && off <= LATE) { got = k !== code[n] ? 0 : Math.abs(off - 1) <= SPOT ? 2 : 1; why = 'wrong'; } else if (off > LATE) { got = 0; why = 'late'; }
        else if (k && on) { if (n && this.pt > this.from + 8) { got = 0; why = 'early'; } else if (!n) this.emit('wait', { i: w.i }); }      // hammering the last punch does no harm
        if (got > 0) { this.note++; this.from = this.pt; } else if (!got) { this.bad++; this.from = this.pt + AGAIN; }
        if (got >= 0) { this.marks.push(got); this.emit('note', { i: w.i, n, got, why, x: this.foe(w).x }); if (this.bad > MISSES) { this.phase = 'fight'; this.go(this.foe(w), 'down'); this.over(this.win, this.tried ? 'fumbled' : 'missed'); } else if (this.note === code.length) { this.called = this.pt; if (!this.bad) w.pw = w.pow ? w.pw : Math.min(100, w.pw + 30); this.emit('coded', { i: w.i, clean: !this.bad }); } }
      }
      if (this.phase === 'finish' && this.called && this.pt > this.called + (this.plus ? SILENCE : 22) && this.gap() < 2.3 && !this.att(w) && !w.up && (!this.wait || !this.wait(w))) { this.phase = 'fin'; this.pt = 0; this.emit('fin', { w: this.win }); return; }
    }
    if (this.toss) this.throwing(); else for (const f of this.f) this.tick(f, this.phase === 'fight' || this.phase === 'finish' && f.i === this.win ? this.calm({ ...inp[f.i], block: f.gd }, f) : NONE());
    roll(this); this.apart();
  }
  /* what he is pressing: it waits its turn, and says which way he is going and whether he is on his guard */
  take(f, u) {
    const w = u.x * this.side(f), way = w > .2 ? 1 : w < -.2 ? -1 : 0;
    /* people type a combo faster than the blows come out. While he is busy with one, what is pressed waits its turn, with the direction it was pressed in */
    const dir = u.y < -.3 ? 'd' : way > 0 ? 'f' : '', busy = this.att(f); if (u.G) { f.behind = way < 0 ? 1 : 0; f.gx = u.x > .2 ? 1 : u.x < -.2 ? -1 : 0; f.gy = u.y > .3 ? 1 : u.y < -.3 ? -1 : 0; f.gw = f.gy > 0 ? 'u' : f.gy < 0 ? 'd' : way > 0 ? 'f' : way < 0 ? 'b' : ''; } if (u.L) f.heel = way < 0 ? 1 : 0;      // heel: he was stepping back as he pressed it, for stick
    for (const k of 'LHG') if (u[k]) { if (busy && !f.sp && (f.buf.L || f.buf.H || f.buf.G || f.que.length)) { if (f.que.length < 6) f.que.push([dir, k, this.t]); } else { f.buf[k] = busy || k === 'L' && f.heel && this.m2(f, 'stick') ? 28 : 12; if (k !== 'G') f.pre = dir; } }
    if (f.que.length) { if (!busy && !this.tail(f) || this.toss || f.sp) f.que = []; else if (!f.buf.L && !f.buf.H && !f.buf.G) { const [p, k, t] = f.que.shift(); if (this.t - t < 75) { f.buf[k] = 28; if (k !== 'G') f.pre = p; } } }
    /* two buttons for a full meter: S is POWER, X is his SPECIAL. Neither ever does the other's job, whichever way he is pointed */
    if (u.S) f.toS = 0; else if (u.X) f.toS = 1; if (this.plus && u.S && f.pw >= 100 && !f.wide && !f.pow && f.hp > 0 && this.held(f)) this.burst(f);
    if (way !== f.way) { if (way && way === f.tap && this.t - f.tapT < 15) f.dash = 13 * way; if (way) { f.tap = way; f.tapT = this.t; } f.way = way; } if (u.dash) f.dash = 13;
    /* fresh: how long ago he put his guard up. Tapping it over and over does not count: it has to have been down for a moment. A 2 is a guard that asks for no parry, for the computer */
    const away = u.block || way < 0, tap = away && !f.held && u.block !== 2 && f.let > 10; if (!this.stop) { f.fresh++; f.let = f.held ? 0 : f.let + 1; } if (away && !f.held) { f.fresh = u.block !== 2 && f.let > 10 ? 0 : 99; f.let = 0; } f.held = away ? 1 : 0; steal.tapped(this, f, tap || u.C);
    /* holding back is the guard: he walks away while nothing is coming, and stands and covers up as soon as something is. Crouching and holding back is always a guard */
    f.gd = u.block || (way < 0 && (u.y < -.3 || !f.dash && this.coming(f)) ? 1 : 0);
    /* POWER is kept in mind until he is free to use it: pressed in the middle of a blow, in the air or while being hit it still comes */ if (u.S || u.X && !this.toss) f.buf.S = f.pw >= 100 && !f.pow ? 48 : 13; if (!this.stop) for (const k of 'LHGS') if (k !== 'S' || f.pw < 100 || !this.toss && !STUCK.has(f.mv)) f.buf[k] = Math.max(0, f.buf[k] - (u[k] ? 0 : 1)); f.lag += (f.hp - f.lag) * .05;
  }
  /* waiting for the last blow: he walks in by himself */
  calm(u, f) { if (this.phase === 'finish') { for (const k of 'LHGS') f.buf[k] = 0; u.y = u.block = 0; u.x = this.gap() > 1.5 ? this.side(f) : 0; } return u; }
  /* out on his feet. True when there is an ending to play */
  almost(f, g) { if (!this.fin[f.i] || this.phase !== 'fight') return false; this.phase = 'finish'; this.alt = ALT[f.id] || 0; this.pt = this.called = this.note = this.bad = this.tried = 0; this.marks = []; this.from = this.plus ? OPEN_AT : HOLD; this.saved = f.pw >= 100 && !f.pow ? 1 : 0; this.pardon = this.saved; this.win = f.i; f.d = this.side(f); g.d = -f.d; this.go(g, 'daze'); g.push = f.d * 1.6; this.emit('finish', { w: f.i }); return true; }
  /* the ending called in: his own row of arrows, typed against the clock (call.js). True when the fight has gone on instead */
  dial(u, w) {
    const x = u.x > .2 ? 1 : u.x < -.2 ? -1 : 0, y = u.y > .3 ? 1 : u.y < -.3 ? -1 : 0, k = []; let C = CALL[w.id] || CALL.any; if (y && y !== this.dy) k.push(y > 0 ? 'U' : 'D'); if (x && x !== this.dx) k.push(x > 0 ? 'R' : 'L'); this.dx = x; this.dy = y; if (this.called || this.pt < this.from) return false;
    /* two endings: the first arrow says which */
    const D = CALL2[w.id]; if (D && !this.note && k.length) this.alt = k.includes(C[0]) ? 0 : k.includes(D[0]) ? 1 : this.alt; if (D && this.alt) C = D;
    const n = this.note, g = this.foe(w); if (k.length) {
      this.tried = 1; if (k.includes(C[n])) { this.note++; this.emit('note', { i: w.i, n, got: 1, x: g.x }); if (this.note === C.length) { this.called = this.pt; if (this.saved) w.pw = 0; this.emit('coded', { i: w.i, clean: !this.bad, saved: this.saved, x: g.x }); if (this.m2(w, 'roar') && this.gap() > 1) this.go(w, 'roar'); } }
      else if (this.pardon) { this.pardon = 0; this.emit('note', { i: w.i, n, got: 0, why: 'saved', x: g.x }); }
      else { this.bad++; this.note = 0; this.from = this.pt + 12; this.emit('note', { i: w.i, n, got: 0, why: 'wrong', x: g.x }); }
    }
    if (this.called || this.pt < OPEN_AT + TIME) return false;
    /* out of time. Once in a round each they get away with it, and come back at him */
    if (this.away[w.i]) { this.phase = 'fight'; this.go(g, 'down'); this.over(this.win, 'fumbled'); return true; }
    this.away[w.i] = 1; this.phase = 'fight'; this.win = -1; g.hp = WEAK; g.lag = WEAK; g.late = 0; this.clock = Math.max(this.clock, 720); for (const q of [g, w]) { q.que = []; for (const b of 'LHGS') q.buf[b] = 0; } w.combo = w.sum = 0; w.ch = ''; g.guess = ''; this.go(w, 'hit'); { const M = this.m(w); w.hr = M.f.length / (26 * M.fps / 60); } w.push = -w.d * 8; this.go(g, 'idle'); g.inv = 30; this.stop = 10; this.emit('away', { i: g.i, x: g.x }); return true;
  }
  /* a full meter to get out of anything: whoever has him is thrown off */
  burst(f) { const g = this.foe(f); this.toss = null; f.pw = 0; f.buf.S = f.buf.G = 0; this.letgo(f); f.guess = ''; f.push = 0; g.combo = g.sum = g.own = 0; g.ch = ''; g.que = []; for (const k of 'LHGS') g.buf[k] = 0; if (g.up > .15) { const up = g.up; this.go(g, 'down'); g.air = 9; g.up = up; g.vy = .02; g.said = 0; } else { g.up = 0; this.go(g, 'hit'); const M = this.m(g); g.hr = M.f.length / (34 * M.fps / 60); } g.push = -this.side(g) * 11; this.stop = 16; this.drag(12, .4); this.emit('burst', { i: f.i, x: f.x }); }
  over(w, how) { this.phase = 'over'; this.win = w; this.end = this.t; this.emit('over', { w, how }); }
  /* moves the picture on, and the man with it. True when the move has finished */
  play(f, rate = 1) {
    if (f.pow && f.mv !== 'down' && f.mv !== 'hit') rate *= POWERS[f.id].speed || 1; const m = this.m(f), n = m.f.length, a = Math.min(n - 1, f.p | 0); f.p += (m.q?.[a < m.hit?.[0] ? 0 : a <= m.hit?.[1] ? 1 : 2] || m.fps / 60) * rate * (f.mod?.rate || 1); f.since++;
    if (m.loop) { if (f.p >= n) f.p += (m.start || 0) - n; return false; }      // start: what comes before it is only played once
    const b = Math.min(n - 1, f.p | 0); f.x += (m.r[b] - m.r[a]) * f.d; return f.p >= n;
  }
  tick(f, u) {
    if (this.face || f.lock) return; const g = this.foe(f), m = this.m(f), W = POWERS[f.id]; if (f.inv) f.inv--;
    if (f.echo && this.t >= f.echoT) this.again(f);
    /* something hot went down his shirt. It never finishes anybody */
    if (f.burn) { f.burn--; if (this.phase === 'fight') f.hp = Math.max(Math.min(1, f.hp), f.hp - BURN); }
    /* it does not run while he is still coming on, or while he is on the floor */
    if (f.pow) { if (f.mv !== 'roar' && f.mv !== 'down') f.pow--; if (!f.pow) this.emit('spent', { i: f.i, x: f.x }); f.pw = f.pow / (W.secs * 60) * 100; if (W.heal && this.phase === 'fight') f.hp = Math.min(100, f.hp + W.heal * LONG.HURT / 60); }
    if (f.up && !AIR.has(f.mv) && !f.air) f.up = Math.max(0, f.up - .06);
    if (W.back && this.t % 15 === 0) { (f.log ||= []).push(f.hp); if (f.log.length > W.back * 4) f.log.shift(); }
    if (f.push) { f.x += f.push / 60; f.push *= .86; if (Math.abs(f.push) < .05) f.push = 0; }
    if (FREE.has(f.mv) && !this.toss) this.turn(f);
    switch (f.mv) {
      case 'toss': case 'tossf': case 'tossu': case 'tossd': return;
      case 'air': case 'airkick': {
        if (f.sp) { this.run(f, g, m, f.p | 0); return; }
        if (this.plus && f.mv === 'air' && f.buf.G && f.fly < 6) { const h = f.up; f.up = 0; f.gw = 'u'; f.behind = 0; if (this.grab(f, g)) { f.buf.G = 0; return; } f.up = h; }
        f.fly++; const q = f.fly / FLY; f.up = Math.max(0, HOP * (f.drop || 1) * 4 * q * (1 - q)); f.x += f.vx / 60;
        if (f.mv === 'air') { f.since++; f.p = Math.min(m.f.length - 1, q * m.f.length); if ((f.buf.L || f.buf.H) && f.fly > 7 && f.fly < FLY - 9) { f.buf.L = f.buf.H = 0; this.go(f, 'airkick'); } }
        else { /* the foot stays out on the way down until it has hit something, and is too high to at the top */ if (f.landed || f.p + m.fps / 60 < m.hit[1] + 1 || f.fly > FLY - 5) f.p = Math.min(m.f.length - 1, f.p + m.fps / 60); f.since++; const i = f.p | 0; if (!f.said) { f.said = 1; this.emit('swing', { i: f.i, h: 1 }); } if (!f.landed && i >= m.hit[0] && i <= m.hit[1] && f.up - g.up < .8) { this.strike(f, g, m); if (f.mv !== 'airkick') return; } }
        if (f.fly >= FLY && (f.mv === 'air' || f.mv === 'airkick')) { f.up = 0; this.go(f, 'land'); this.emit('land', { x: f.x }); } return;
      }
      case 'land': if (f.since > 2 && (u.x || u.block || f.buf.L || f.buf.H || f.buf.G)) { this.go(f, 'idle'); return this.tick(f, u); } if (this.play(f)) this.go(f, u.y < 0 ? 'crouch' : 'idle'); return;
      case 'crouch': {
        if (f.stun) { f.stun--; return; } if (this.fire(f) || this.pick(f)) return;
        if (f.buf.G) { f.buf.G = 0; if (this.grab(f, g)) return; }
        const M = this.art[f.id].moves, w = u.x * f.d; f.ducked = 1;
        if (f.buf.H) { f.buf.H = 0; if (w > .2 && M.lunge?.lift) this.blow(f, 'lunge', 'fH'); else this.blow(f, M.sweep ? 'sweep' : M.burst ? 'burst' : 'kick', 'dH'); return; }
        if (f.buf.L) { f.buf.L = 0; this.blow(f, M.low ? 'low' : 'cross', 'dL'); return; }
        f.cb = u.block && u.y < 0; if (u.y < -.3) f.p = Math.min(m.hold, f.p + m.fps / 60); else { f.p -= m.fps / 60; if (f.p <= 0) this.go(f, 'idle'); } f.since++; return;
      }
      case 'idle': case 'walk': case 'back': case 'block': {
        if (this.fire(f) || this.pick(f)) return; if (f.pre === 'd' && (f.buf.L || f.buf.H)) { this.go(f, 'crouch'); f.p = Math.min(2, this.m(f).hold); return this.tick(f, u); }
        if (f.rush) { f.rush--; f.x += f.d * 4.2 / 60; if (f.mv !== 'walk') this.go(f, 'walk'); this.play(f, 1.9); if (this.grab(f, g)) return; if (!f.rush) this.go(f, 'idle'); return; }
        if (f.buf.G) { f.buf.G = 0; if (!this.grab(f, g)) { if (this.m2(f, 'snare') && this.ahead(f) > 1) this.go(f, 'snare'); else f.rush = 16; } return; }
        const way = u.x * f.d;
        if (f.buf.H && f.pow && W.learn) { f.buf.H = f.hitting = 0; this.copy(f); return; }
        if (f.buf.H) { f.buf.H = 0; const M = this.art[f.id].moves; this.blow(f, way > .2 && M.lunge ? 'lunge' : way > .2 && M.burst ? 'burst' : 'kick', way > .2 ? 'fH' : 'H'); f.dash = 0; return; }
        /* stepping back with a punch, for whoever feels for the other man's arms: both hands out, and for a moment any blow at his head or body is met (strike). Nothing comes, and he is left standing there */
        if (this.feels(f, u)) return;
        /* with his power on he goes straight into it: power.roll is the move, and the string it stands for */
        if (f.buf.L && f.pow && POWERS[f.id].roll && way < .2) { const [mv, str] = POWERS[f.id].roll; f.buf.L = f.hitting = f.dash = 0; this.blow(f, mv, str, { auto: 1, rush: 1 }); return; }
        /* stepping back with a punch: whatever he throws, if he has anything */
        if (f.buf.L && way < -.2 && this.m2(f, 'coal')) { f.buf.L = f.dash = 0; this.blow(f, 'coal', 'bL', { name: 'HOT COAL' }); return; }
        if (f.buf.L) { const trap = way > .2 && this.m2(f, 'trap'); f.buf.L = 0; this.blow(f, trap ? 'trap' : way > .2 ? 'cross' : 'jab', way > .2 ? 'fL' : 'L', trap ? { auto: 1, flurry: 1 } : null); f.dash = 0; if (trap) f.mid = 0; else if (way > .2) f.mid = 1; else if (way < -.2) f.push = -f.d * 3.4; return; }
        if (u.y > .3) { f.dash = 0; this.go(f, 'air'); f.fly = 0; f.drop = 1; f.vx = way > .2 ? 3 * f.d : way < -.2 ? -2.3 * f.d : 0; return; }
        if (u.y < -.3) { this.go(f, 'crouch'); f.cb = u.block; return; }
        if (u.block) { f.dash = 0; if (f.mv !== 'block') this.go(f, 'block', 1); const M = this.m(f); f.p = Math.min(M.hold, f.p + M.fps / 30); f.since++; return; }
        /* two taps the same way: a quick step in, or out of reach */
        if (f.dash > 0 && this.m2(f, 'wheel')) { f.dash = 0; this.go(f, 'wheel'); this.emit('swing', { i: f.i, h: 0 }); return; }
        /* whoever has them drawn: forward twice and held is a run, for as long as it is held or until he is there. Back twice is a roll out of reach: nothing touches the first half, and anything can catch the end */
        if (f.dash < 0 && this.m2(f, 'tuck')) { f.dash = 0; this.go(f, 'tuck'); f.inv = Math.max(f.inv, SAFE); this.emit('roll', { x: f.x, i: f.i }); return; }
        if ((f.dash > 0 || f.run && way > .2) && this.m2(f, 'run')) { const near = this.ahead(f) > 0 && this.gap() < NEAR + .16; if (!near) { if (!f.run) { this.go(f, 'walk'); f.run = 1; } f.x += f.d * Math.max(SPRINT, f.dash > 0 ? 2.4 + 4.6 * f.dash / 13 : 0) / 60; if (f.dash > 0) f.dash--; this.play(f, 1); return; } f.dash = 0; } if (f.run) this.go(f, 'idle');
        if (f.dash) { const s = Math.sign(f.dash), k = Math.abs(f.dash) / 13, mv = s > 0 ? 'walk' : 'back'; f.dash -= s; if (f.mv !== mv) this.go(f, mv); if (s < 0 && k > .6) f.inv = Math.max(f.inv, 1); f.x += s * f.d * (2.4 + 4.6 * k) / 60; this.play(f, 2.2); return; }
        const w = u.x * f.d, want = w > .2 ? 'walk' : w < -.2 ? 'back' : 'idle';
        if (f.mv === 'block') { if (f.p < m.hold + 1) f.p = m.hold + 1; if (want === 'idle') { if (this.play(f)) this.go(f, 'idle'); return; } }
        if (f.mv !== want) this.go(f, want, want === 'idle' && f.mv !== 'block' && this.m2(f, 'idle').start || 0); const M = this.m(f); const S = PACE * (STRIDE[f.id] || 1) * (PACES[f.id] || 1); if (want !== 'idle') f.x += S * M.speed * (f.pow && POWERS[f.id].speed || 1) * (want === 'walk' ? 1 : -1) * f.d / 60; this.play(f, want === 'idle' ? 1 : S); return;
      }
      /* wheel: a cartwheel in place of the quick step, for whoever has one drawn. Once his feet are down again he may do anything */
      case 'wheel': if (this.play(f) || f.p >= m.free && (u.x || u.y || u.block || f.buf.L || f.buf.H || f.buf.G)) { this.go(f, 'idle'); return this.tick(f, u); } return;
      case 'point': if (f.since > 13 && (u.x || u.y || u.block)) { this.go(f, 'idle'); return this.tick(f, u); } if (this.play(f)) this.go(f, 'idle'); return;
      /* roar: his power coming on. Nobody can stop the first half of it, and he can cut the rest short */
      case 'roar': if (f.since > 28 && (u.x || u.y || u.block || f.buf.L || f.buf.H || f.buf.G)) { this.go(f, 'idle'); return this.tick(f, u); } if (this.play(f)) this.go(f, 'idle'); return;
      case 'shot': shoot(this, f); return;
      case 'jolt': f.cb = 0; if (this.feels(f, u)) return; if (this.play(f)) this.go(f, 'block', this.art[f.id].moves.block.hold); return;
      case 'lift': if (f.since > UP && this.feels(f, u)) return; if (f.since > UP && (f.buf.L || f.buf.H)) { const [mv, mod] = LIFT[f.id].then; f.buf.L = f.buf.H = 0; this.turn(f); this.blow(f, mv, 'H', mod); return; } if (f.since > UP && (u.x || u.y || u.block || f.buf.G || f.buf.S)) { this.go(f, 'idle'); return this.tick(f, u); } if (this.play(f)) this.go(f, 'idle'); return;
      case 'stick': if (f.p >= 3 && f.p < 3.4 && f.since < m.hold && u.x * f.d < -.2) { f.since++; return; } if (this.play(f)) this.go(f, 'idle'); return;
      case 'daze': this.play(f); return;
      case 'tuck': this.play(f); f.x -= f.d * AWAY / TUCK * (1.5 - f.since / TUCK); if (f.since >= TUCK) this.go(f, 'idle'); return;
      case 'roll': if (this.m(f).own) this.play(f); else f.since++; f.x -= f.d * 1.5 / ROLL * (1.5 - f.since / ROLL); if (f.since >= ROLL) { f.wall = 0; this.go(f, 'idle'); } return;
      case 'hit': f.wall = 0; if (this.play(f, f.hr || 1)) this.go(f, 'idle'); return;
      case 'down': {
        const i = f.p | 0; if (!f.said && i >= m.land) { f.said = 1; this.emit('thud', { x: f.x, i: f.i }); }
        if (f.hp <= 0 && !f.late && f.p >= m.lie) { f.p = m.lie; return; }
        if (f.air) { f.up += f.vy; f.vy -= .0042; f.p = Math.min(m.land - 1, f.p + .22); if (f.up <= 0) { if (f.bounce && f.hp > 0) { f.bounce = 0; f.up = .05; f.vy = .068; f.p = Math.min(f.p, m.land - 5); this.stop = 5; this.drag(9, .4); this.emit('slam', { x: f.x, i: f.i, soft: 1 }); return; } f.up = f.air = 0; f.p = m.land; } return; }
        /* he may choose how he gets up: roll away, stay where he is a while, or come up with a blow */
        if (f.hp > 0 && !f.late && this.phase === 'fight' && f.p >= m.land) {
          if (f.buf.L || f.buf.H) { f.rise = f.buf.H >= f.buf.L ? 'H' : 'L'; f.buf.L = f.buf.H = 0; }
          if (f.p >= m.lie) {
            if (!f.rise && u.x * this.side(f) < -.2 && f.p < m.lie + 6) { this.go(f, 'roll'); this.turn(f); f.inv = ROLL + 4; this.emit('roll', { x: f.x, i: f.i }); return; }
            if (!f.rise && u.y < -.3 && f.p < m.lie + 1 && f.lie < LIE) { f.lie++; return; }
            if (f.rise && f.p > m.f.length - 7) { const k = f.rise, M = this.art[f.id].moves; f.rise = ''; f.wall = 0; this.blow(f, k === 'H' ? 'kick' : M.low ? 'low' : 'cross', k); f.inv = Math.ceil((k === 'H' ? QUICK.kick : QUICK.low)[0] * 1.2); return; }
          }
        }
        if (this.play(f, f.p > m.lie ? 1.4 : 1.1)) { f.inv = 20; f.wall = 0; this.go(f, 'idle'); if (f.late) { f.late = 0; if (!this.almost(g, f)) this.over(g.i, 'ko'); } } return;
      }
      case 'snare': this.snare(f, g, m); return;
      default: {      // every blow
        const i = f.p | 0, big = this.big(f, m), on = this.phase === 'fight'; if (!f.said && i >= m.hit[0] - 3) { f.said = 1; this.emit('swing', { i: f.i, h: big }); }
        if (f.sp) { this.run(f, g, m, i); return; }
        const steps = i < m.hit[0] && this.ahead(f) > m.reach + .1 && i > 0; if (steps) f.x += f.d * ((m.step || 0) + (f.far && !m.lift ? 1.3 : 0)) * m.lead / 60;       // a short step in, so he does not punch the air
        /* a string that is landing keeps up with him: each blow knocks him back, and the next one steps in after him */
        if ((i < m.hit[0] || m.kind === 'roll' && !f.landed) && (f.hitting > 0 || f.mod?.rush)) { const need = this.ahead(f) - reachOf(m, m.hit[0]) + .1; /* rush: from standing, so only from a step away */ if (need > 0 && (f.hitting > 0 || need < .7)) f.x += f.d * Math.min(steps && f.mv === 'lunge' ? .06 : .12, need * .4); }      // never the whole of both steps in one tick: that is a jump
        if (i >= m.hit[0]) f.post++; if (f.landed) f.touch++;
        if (!f.landed && i >= m.hit[0] && i <= m.hit[1]) { const mv = f.mv; this.strike(f, g, m); if (f.mv !== mv) return; if (f.landed && m.tips) f.p = backAt(m, this.ahead(f)); }
        /* once it has landed the next one may start at once; if it has missed, a little later */
        if (on && (f.landed ? f.touch > 2 && !(f.p < m.free) : f.post > m.act + 4)) { if (f.landed && f.buf.G) { f.buf.G = 0; if (this.grab(f, g)) return; } if (f.landed && f.buf.S && this.fire(f)) return; if (this.follow(f)) return; }
        if (f.post > m.act + m.after * (f.landed ? 1 : 1.3) && (u.x || u.y || u.block || f.buf.L || f.buf.H || f.buf.G)) { this.go(f, 'idle'); return this.tick(f, u); }
        if (this.play(f)) this.go(f, u.y < 0 ? 'crouch' : 'idle');
      }
    }
  }
  /* ---- a special: see specials.js. sp: which of its blows is out, counted from one ---- */
  special(f) {
    const n = f.landed && this.foe(f).mv === 'hit' ? 1 : 0; f.pw = 0; this.emit('special', { i: f.i, x: f.x, name: SPECIAL[f.id].name }); this.stop = 34; if (!n) { f.combo = f.sum = 0; } f.spx = n ? .75 : 1;
    const h = n ? f.hitting : 0; this.next(f, 0); f.hitting = h; f.inv = SPECIAL[f.id].inv || 12;      // inv: how long nothing can stop him on his way in. 12 for most
  }
  next(f, n) { const [mv, mod] = SPECIAL[f.id].by[n], h = f.hitting; this.blow(f, mv, 'S', mod); f.hitting = n ? h : 0; f.sp = n + 1; }
  /* it has landed, and there are drawings of what happens next (scenes.js): the fight stands still under them, and goes on with the other one on the floor. With cine off, in the Rumble and where the drawings haven't arrived, he does all of its blows here instead */
  scene(f, g) { const n = ++this.shows[f.i]; this.show = { by: f.i, n, t: 0, len: long(f.id, g.id, n), at: this.t }; this.stop = 0; this.slow = 0; this.emit('scene', { i: f.i, x: g.x }); }
  shown() {
    const f = this.f[this.show.by], g = this.foe(f), L = SPECIAL[f.id].by, W = g.pow ? POWERS[g.id] : {}, car = into(this.show.n, f.id) === 'car', dmg = L.reduce((a, [, D]) => a + D.dmg, 0) * f.spx * CINE * (W.soft || 1); this.show = null;
    g.hp = Math.max(1, g.hp - dmg * weigh(f, g) * LONG.HURT); this.gain(g, dmg * 1.1); f.hits += L.length; f.combo += L.length; f.sum += dmg; f.hitT = this.t;
    /* where they come down again: a good step apart, both well inside */
    const mid = cl((f.x + g.x) / 2, -EDGE + 1.7, EDGE - 1.7); f.x = mid - f.d * 1.15; g.x = mid + f.d * 1.15; f.push = g.push = f.up = g.up = f.air = g.air = g.vy = g.bounce = g.wall = 0; g.d = -f.d; g.guess = ''; g.ch = ''; f.ch = '';
    for (const q of [f, g]) { for (const k of 'LHGS') q.buf[k] = 0; q.que = []; q.dash = 0; } this.go(f, 'idle'); f.inv = 14; const m = this.art[g.id].moves.down; this.go(g, 'down', car ? m.land - 2 : m.lie); /* he has been seen to land: he is lying there */ if (car) { /* out of the dent in the side of it, and down on to the road */ g.up = .5; g.air = 9; g.inv = 40; } else g.said = 1; g.x0 = g.x; f.x0 = f.x;
    this.emit('landed', { x: g.x, i: g.i, by: f.i, d: f.d, car }); this.emit('combo', { i: f.i, n: f.combo, dmg: f.sum, name: SPECIAL[f.id].name, whole: 1 }); f.combo = f.own = 0;      // that was all of it: nothing to follow or to steal
  }
  run(f, g, m, i) {
    const D = f.mod, first = f.sp === 1, far = this.ahead(f) - m.reach + (D.leap ? .4 : .06);
    if (i < m.hit[0] && far > 0) f.x += f.d * Math.min(first ? .085 * (D.run || 1) : .2, far); if (i >= m.hit[0]) f.post++; if (f.landed) f.touch++;
    /* leap: he goes up in the air for it, and is down again when the blow is through */
    if (D.leap) f.up = D.leap * Math.max(0, 4 * (q => q * (1 - q))(Math.min(1, (f.p + 1) / (m.hit[1] + 1))));
    if (!f.landed && i >= m.hit[0] && i <= m.hit[1]) { const mv = f.mv; this.strike(f, g, m); if (f.mv !== mv) return; if (f.landed && m.tips) f.p = backAt(m, this.ahead(f)); }
    const L = SPECIAL[f.id].by, more = f.landed && f.sp < L.length && (g.mv === 'hit' || g.air); if (more && f.touch > (D.hold || 3) && !(f.p < m.free)) { this.next(f, f.sp); return; }
    /* the first one waits, arm back, until he has got to him */
    if (first && i === m.hit[0] - 1 && far > 0 && f.since < 27) { f.since++; return; }
    if (this.play(f)) { if (more) f.p = m.f.length - 1; else this.go(f, 'idle'); }
  }
  /* the last blow landed and he is only just back on his guard: the string is still going, for people who tap slowly */
  tail(f) { return this.t - f.tt < 15 ? f.tstr : ''; }
  pick(f) {
    const s = this.tail(f), b = f.buf.L > f.buf.H ? 'L' : f.buf.H ? 'H' : ''; if (!s || !b) return false; const n = this.chain(f, route(f.id, s, f.pre, b, this.art[f.id].moves), b); if (!n) return false; const hits = f.thit; f.buf[b] = 0; this.blow(f, n.mv, n.str, n.mod); f.hitting = hits; f.link = hits > 1; f.dash = 0; return true;
  }
  /* the next blow of a string, if what he has pressed leads anywhere */
  follow(f) {
    /* auto, in combos.js: the next punch comes by itself for as long as this one landed on him */
    const own = f.buf.L > f.buf.H ? 'L' : f.buf.H ? 'H' : '', b = own || (f.mod?.auto && f.landed && f.hitting && ['hit', 'down'].includes(this.foe(f).mv) ? 'L' : ''); if (!b) return false; if (!own) f.pre = ''; if (own && f.flurry) { f.str = f.flurry > 1 ? 'L' : 'fL'; f.flurry = 0; f.ch = f.ch.replace(/ \w*\|L L L(?: L)* /g, ''); } else if (!own && f.mod?.flurry) { f.flurry = f.mod.flurry; f.str = 'L L'; }      // flurry: he does no more than wait, and the rolling punches come after it by themselves. 2: and the last one puts him on the floor. Press something himself and he goes on from the slap, as if they had not come
    const M = this.art[f.id].moves, n = this.chain(f, route(f.id, f.str, f.pre, b, M), b); if (!n) return false; f.buf[b] = 0; const hits = f.landed ? f.hitting : 0; const last = f.flurry && !n.mod?.auto; this.blow(f, n.mv, n.str, last && f.flurry > 1 ? { ...n.mod, end: 'floor', x: n.mod.x * 18, smash: 1 } : n.mod); f.hitting = hits; return true;
  }
  /* what a blow does to him, for whoever has it drawn: a shin to the leg takes the knee, one from underneath sends his chin up, a big one spins him. It is only how he looks: what can follow goes by pose */
  looks(g, f, m, end) { const M = this.art[g.id].moves, k = (f.mv === 'low' || m.leg) && m.y < .5 ? 'leg' : g.pose === 'bent' ? '' : CHIN.has(f.mv) || end === 'stun' ? 'chin' : g.pose === 'turn' ? 'spin' : ''; return k && M[k] ? k : ''; }
  /* hi, mid, low or over: what gets past what */
  height(f, m) { return f.mod?.at || m.at || (f.mv === 'airkick' ? 'over' : f.mv === 'sweep' ? 'low' : f.mid || f.mv === 'low' || f.mv === 'lunge' || f.mv === 'kick' && m.y < 1.5 ? 'mid' : 'hi'); }
  /* true if the blow goes under him. It has not landed, so whoever threw it is left hanging there as if they had missed */
  lifts(f, g, m) {
    const W = LIFT[g.id]; if (!W || m.y >= .5 || !(f.mv === 'low' || f.mv === 'sweep' || m.leg)) return false; if (g.mv === 'lift') return this.t - g.lift < UP + 6;
    if (this.t - g.lift < W.rest || !['idle', 'walk', 'back', 'block', 'land', 'point'].includes(g.mv)) return false;
    g.d = -f.d; this.go(g, 'lift'); g.lift = this.t; g.push = 0; this.gain(g, 5); this.stop = 5; this.emit('lift', { i: g.i, x: g.x, y: m.y }); return true;
  }
  strike(f, g, m) { let R = reachOf(m, f.p | 0);
    const gap = (g.x - f.x) * f.d, scoop = f.mod?.scoop && g.mv === 'down' && !g.air && !f.ch.includes(' scoop ') && g.p < this.art[g.id].moves.down.lie + 5; if (gap < 0 || gap > R + (scoop ? .6 : .14) || g.inv || g.mv === 'down' && !g.air && !scoop) return; const H = this.big(f, m), D = f.mod || {}, S = f.sp, end = D.end || (f.sp ? '' : m.end), loft = g.air, at = f.sp ? f.sp > 1 ? 'over' : 'mid' : this.height(f, m), duck = g.mv === 'crouch' || g.mv === 'low' || g.mv === 'sweep', W = f.pow ? POWERS[f.id] : {}, V = g.pow ? POWERS[g.id] : {}, tall = this.art[g.id].tall || 1.8;
    if (!loft && (at === 'hi' && duck || (at === 'low' || f.mv === 'low') && g.up > .12 || g.up > .42 && at !== 'over')) return; if (!f.sp && !g.up && this.lifts(f, g, m)) return; f.landed = 1; g.d = -f.d; const y = Math.min(m.y + (f.up || 0) * .5, tall * (duck ? .66 : .92)) + g.up * .7, link = f.link, meet = f.x + f.d * (Math.min(gap + .1, R) - .12);
    const drive = f.drive; f.drive = 0; const open = drive || W.through && H || D.through, up = g.mv === 'jolt' || g.mv === 'block' && g.p >= 1 && g.p <= this.art[g.id].moves.block.hold, down = g.mv === 'crouch' && (g.cb || g.stun);
    const calm = !f.up && !f.sp && !g.up && CATCH[g.id]; if (calm && g.pow > 0 && at !== 'low' && (g.mv === 'jolt' || FREE.has(g.mv) && g.mv !== 'crouch' && g.mv !== 'daze') && this.grab(g, f, 1)) { g.pow = Math.max(1, g.pow - calm.cost * 60); this.stop = 12; this.emit('catch', { x: meet, y, i: g.i }); return; }
    if (g.mv === 'stick' && !open && this.felt(f, g, m, at, meet, y)) return;
    if (g.mv === 'stick') this.emit('unmet', { i: g.i, x: meet, why: g.p > this.m(g).feel[1] ? 0 : g.since < this.m(g).feel[0] ? 1 : 2 });      // so that he can be told what was wrong with it
    let guard = !open && f.sp < 2 && (up && at !== 'low' || down && at !== 'over');
    /* he has seen that one: he sends it straight back. Never one that was sent back to him already */
    if (guard && V.learn && g.pow > 0 && !f.sp && !D.copy) { g.pow = Math.max(1, g.pow - ANSWER); g.fresh = 99; f.push = 0; this.go(f, 'hit'); const M = this.m(f); f.hr = M.f.length / (OPEN * M.fps / 60); for (const k of 'LHGS') f.buf[k] = 0; this.copy(g); this.stop = 8; this.emit('learnt', { x: meet, y, i: g.i }); return; }
    /* the guard went up just as it came in: he turns it aside, and the other man is wide open */
    if (guard && g.fresh <= PARRY + (SHARP[g.id] || 0) && calm && !down && this.grab(g, f, 1)) { this.gain(g, 10); g.fresh = 99; this.stop = 12; this.emit('catch', { x: meet, y, i: g.i }); return; }
    if (guard && g.fresh <= PARRY + (SHARP[g.id] || 0)) { this.gain(g, 10); g.fresh = 99; this.go(g, down ? 'crouch' : 'idle'); if (down) g.p = this.m(g).hold; f.push = 0; this.go(f, 'hit'); const M = this.m(f); f.hr = M.f.length / (OPEN * M.fps / 60); f.push = -f.d * 2.4; for (const k of 'LHGS') f.buf[k] = 0; this.stop = 12; this.emit('parry', { x: meet, y, i: g.i }); return; }
    /* he is met at the end of the arm or leg, never through it. One that stretches is as long as it has to be */
    if (m.tips) { const j = backAt(m, gap); if (reachOf(m, j) < R) R = reachOf(m, j); }
    if (gap < R && !m.throws || scoop) g.shove = (R - gap) * f.d;
    /* pry: he slaps the guard down and hits him with the other hand, in one go. Once in so many ticks: the next one is only a punch */
    const pried = guard && m.pry && this.t - f.pried >= m.pry; if (pried) { guard = false; f.pried = this.t; this.emit('pry', { x: meet, y, i: f.i }); }
    if (guard) { g.hp = Math.max(1, g.hp - (H ? 2 : .5) * LONG.HURT); this.gain(g, H ? 4 : 1.5); this.gain(f, 1); g.push = f.d * (H ? 5 * far(g) : 2.6); if (down) { g.stun = H ? 20 : 11; g.p = this.m(g).hold; } else this.go(g, 'jolt'); this.stop = H ? 5 : 3; this.emit('block', { x: meet, y, h: H, i: g.i }); return; }
    if (S === 1 && this.cine) { if (shot(f.id)) { this.scene(f, g); return; } /* fought blow by blow, it hurts as much as one with pictures */ f.spx *= CINE; }
    if (steal.together(this, f, g, m)) return;
    const counter = this.att(g) && !g.landed || g.mv === 'stick', more = g.mv === 'hit' || loft || scoop;
    if (more && steal.caught(this, f, g)) { steal.call(this, g, f); return; }
    if (this.free && more && f.combo && !f.sp && f.ch.includes(f.key)) { this.letgo(g); g.push = -g.d * 6; f.landed = 0; f.combo = 0; f.ch = ''; g.guess = ''; this.emit('slip', { x: g.x, i: g.i }); return; }
    if (!more) { f.combo = f.sum = f.own = f.hard = 0; f.ch = ''; g.guess = ''; } f.ch += f.key + (scoop ? 'scoop ' : ''); f.hitT = this.t; f.own += pried ? AFTER : 1; f.combo++; f.hitting = (f.hitting || 0) + 1; const n = f.combo, hard = f.hard; f.hard = 0;
    /* every blow of a combo takes a little less than the one before */
    const dmg = f.sp ? D.dmg * f.spx * (V.soft || 1) : (D.dmg || m.dmg) * (D.x || 1) * (pried ? m.pried : 1) * (hard ? steal.HARD : this.free ? Math.max(.12, 1 - .13 * (f.own - 1)) * .78 : Math.max(.4, 1 - .11 * (n - 1))) * (counter ? BARE[g.id] || 1.25 : 1) * (W.dmg || 1) * (H && W.kick || 1) * (V.soft || 1) * (m.tips && !f.sp && gap > 1.5 ? THIN : 1); g.hp = Math.max(S ? 1 : 0, g.hp - dmg * weigh(f, g) * LONG.HURT); if (m.burn) g.burn = m.burn; if (W.twice) { f.echo = dmg * W.twice * weigh(f, g) * LONG.HURT; f.echoT = this.t + 7; f.echoI = g.i; } f.sum += dmg; f.hits++; if (!S) this.gain(f, dmg * 1.5); this.gain(g, dmg * 1.1);
    this.stop = g.hp <= 0 ? 16 : D.smash ? 12 : this.free && n > 2 && !f.sp ? H ? 5 : 3 : H ? 8 : dmg > 5 ? 5 : 4; /* a long chain does not stop and start */ if (D.smash) this.drag(D.bounce && loft ? 7 : 10, D.bounce && loft ? .3 : .4); this.emit('hit', { x: meet, y, h: H || hard, i: g.i, by: f.i, d: f.d, counter, mv: f.mv, end, sp: f.sp, smash: D.smash, hang: D.hang }); if (pried) { this.stop = 10; this.drag(12, .4); } if (n > 1 || D.name) this.emit('combo', { i: f.i, n, dmg: f.sum, name: D.name });
    if (g.hp <= 0 && this.almost(f, g)) return; if (g.hp > 0 && V.armour && !H && !S) return;
    if (g.hp > 0 && (end === 'launch' && !loft || loft && g.air < (this.free ? 7 : 3) && end !== 'floor')) { const a = loft ? g.air + 1 : 1, land = this.art[g.id].moves.down.land, at = loft ? Math.max(0, Math.min(g.p, land - 3) - 1) : scoop ? land - 3 : 0; this.go(g, 'down'); g.p = at; g.air = a; g.up = Math.max(g.up, .05); g.vy = (loft ? g.wall ? .045 : H ? .05 : .062 : .086) * high(g) * (g.up > 1.2 ? .55 : 1); g.push = f.d * (loft ? H ? 7 * far(g) : 2.4 : 2.2); g.said = 0; if (D.bounce && loft) { g.vy = -.11; g.push = f.d * 1.2; g.bounce = 1; } return; }
    if (g.hp <= 0 || end === 'floor' || (f.mv === 'sweep' || H && (f.link && !end && !D.to || counter || drive) || n > 8 && !this.free) && !f.sp || loft || g.up > .1) { const up = g.up, p = loft ? Math.max(0, Math.min(g.p, this.art[g.id].moves.down.land - 3) - 1) : 0; this.go(g, 'down', p); if (H && !loft && f.mv !== 'sweep') g.push = f.d * 8.5 * far(g); if (up > .15 && g.hp > 0) { g.air = 9; g.up = up; g.vy = .01; g.push = f.d * 4 * far(g); } if (g.hp <= 0) this.over(f.i, 'ko'); }
    else { this.go(g, 'hit'); if (this.free && !f.sp) g.pose = D.to ? D.to === 'stand' ? '' : D.to : at === 'mid' ? 'bent' : H ? 'turn' : ''; g.look = f.sp ? '' : this.looks(g, f, m, end); const M = this.m(g), t = (this.free ? 6 : 0) + (end === 'stun' ? 40 : H ? 33 : 28) * Math.max(.8, 1 - .03 * (n - 1)); /* some were drawn still on their guard for a picture or two: his head goes back as it lands */ g.p = g.pose === 'bent' || g.look ? 0 : Math.max(0, M.f.indexOf(this.art[g.id].grip?.reel.f) - 1); g.hr = (M.f.length - g.p) / (t * M.fps / 60); g.push = f.d * (end === 'push' ? 12 * (D.shove || 1) * far(g) : end === 'pull' ? -4.5 : f.sp ? 1.2 : H ? 6 * Math.min(1, far(g)) : dmg > 5 ? 3 : 1.8); if (f.sp) { g.p = f.sp & 1 ? 2 : 3; g.hr = D.hang ? .02 : (M.f.length - 3) / (34 * M.fps / 60); if (D.hang) g.push = 0; } }
  }
  /* puts them out, if that is what he pressed. Straight out of a guard that has just been hit as well */
  feels(f, u) { if (!f.buf.L || !f.heel || u.x * f.d > -.2 || !this.m2(f, 'stick')) return false; f.buf.L = f.dash = 0; this.turn(f); this.go(f, 'stick'); this.emit('swing', { i: f.i, h: 0 }); return true; }
  /* his hands are out (stick) and he feels it coming: the arm or leg is turned away and his other fist is already on its way. Only for so long (feel), and never a low one, one from the air, a special or a grab.
     Anything else that lands while he stands there counts as a counter. True when he has met it */
  felt(f, g, m, at, x, y) {
    const [a, b] = this.m(g).feel; if (g.since < a || g.p > b || f.sp || f.up || at === 'low' || f.mv === 'low' || m.y < .5 || this.phase !== 'fight') return false;
    this.gain(g, 8); f.push = f.combo = f.sum = f.own = g.combo = g.sum = g.own = 0; f.ch = g.ch = f.guess = g.guess = ''; this.stop = 14; this.emit('stuck', { i: g.i, x, y });
    /* thrown from over there: it is only knocked away */
    if (m.throws || this.gap() > 1.75) { this.go(g, 'idle'); return true; }
    this.go(f, 'hit'); const M = this.m(f); f.hr = M.f.length / (OPEN * M.fps / 60); f.que = []; for (const k of 'LHGS') f.buf[k] = 0; this.drag(18, .3); this.blow(g, 'reply', 'L', { rush: 1, auto: 1, flurry: 2 }); g.own = AFTER; /* what he goes on to hit him with takes less, as if so many had landed already */ return true;
  }
  /* what one of two blows that land together takes. It finishes nobody */
  traded(f, g, m) { const W = f.pow ? POWERS[f.id] : {}, dmg = ((f.mod?.dmg || m.dmg) * (f.mod?.x || 1)) * .78 * (W.dmg || 1) * (g.pow && POWERS[g.id].soft || 1); g.hp = Math.max(1, g.hp - dmg * (MIGHT[f.id] || 1) * LONG.HURT); f.hits++; this.gain(f, dmg * 1.5); this.gain(g, dmg * 1.1); }
  /* the second half of a double blow. It goes on top of the first, so it neither breaks a chain nor counts as part of one */
  again(f) { const g = this.f[f.echoI], e = f.echo; f.echo = 0; if (!g || g.hp <= 1 || g.inv || this.phase !== 'fight' || !['hit', 'down'].includes(g.mv)) return; g.hp = Math.max(1, g.hp - e); f.sum += e / LONG.HURT; this.emit('twice', { x: g.x - f.d * .12, y: 1.2 + g.up * .7, i: g.i, by: f.i, d: f.d }); }
  /* he is let out of a chain. Off the ground he comes down on his feet from where he is */
  letgo(g) { if (g.up > .12) { g.drop = g.up / HOP; this.go(g, 'air'); g.fly = FLY / 2; g.vx = 0; g.air = 0; g.inv = FLY / 2 + 4; } else { this.go(g, 'idle'); g.up = 0; g.inv = 16; } }
  /* ---- the meter ---- */
  gain(f, n) { if (!f.pow) { const was = f.pw; f.pw = Math.min(100, f.pw + n * LONG.FILL * (FILLS[f.id] || 1)); if (was < 100 && f.pw >= 100) this.emit('ready', { i: f.i }); } }
  fire(f) {
    if (!f.buf.S) return false; f.buf.S = 0; if (f.pw < 100 || f.pow || this.phase !== 'fight') return false; if (f.toS) { this.special(f); return true; } const W = POWERS[f.id]; this.emit('power', { i: f.i, x: f.x }); this.stop = 14; if (this.plus && !W.back && !W.shot) { const g = this.foe(f); this.drag(10, .4); if (this.gap() < 1.7 && g.mv !== 'down' && !g.up && !g.inv) { this.go(g, 'hit'); const M = this.m(g); g.hr = M.f.length / (30 * M.fps / 60); g.push = f.d * 9; } }
    if (W.back) { const g = this.foe(f), was = f.log?.[0] ?? f.hp; f.pw = 0; f.hp = f.lag = Math.min(100, f.hp + cl(was - f.hp, W.least * LONG.HURT, W.most * LONG.HURT)); f.log = null; this.stop = 22; if (g.mv !== 'down' && !g.up) { this.go(g, 'hit'); g.hr = .7; g.push = f.d * 10; } this.emit('rewind', { i: g.i, x: g.x }); return false; }
    if (W.shot) { setUp(this, f); return true; }
    f.pow = W.secs * 60; if (W.pose && this.m2(f, W.pose) && !this.att(f)) { this.go(f, W.pose); f.inv = 30; return true; } return false;
  }
  /* ---- a throw: his own pictures, with the other man in his hands. See grip.js ---- */
  /* sure: 1 he has caught a blow, 2 he has won a face-off. It does not matter how far off they are or how hard they were swinging, and there is no getting out of it */
  snare(f, g, m) {
    const i = f.p | 0; if (!f.said && i >= m.hit[0] - 3) { f.said = 1; this.emit('swing', { i: f.i, h: 0 }); }
    if (f.got) {
      if (g.mv !== 'hit' || g.up) { f.got = 0; return; } g.p = 2; g.push = g.shove = 0; g.d = -f.d; const to = (m.tips[i] + .12 - this.ahead(f)) * f.d; g.x += cl(to, -.3, .3);
      if (i >= m.free) { f.got = 0; if (this.grab(f, g)) return; }
    } else if (!f.landed && i >= m.hit[0] && i <= m.hit[1]) {
      const at = this.ahead(f); if (at > 0 && at <= reachOf(m, i) && !g.inv && !g.up && !['down', 'crouch', 'low', 'sweep'].includes(g.mv) && this.same(f, g)) { f.landed = f.got = 1; f.p = backAt(m, at); g.up = g.air = 0; this.go(g, 'hit'); g.p = 2; this.stop = 5; this.emit('grab', { x: g.x }); return; }
    }
    if (this.play(f)) this.go(f, 'idle');
  }
  /* can he be got at from there at all. rumble.js knows better */
  same() { return true; }
  grab(f, g, sure) {
    if (!sure && this.gap() > (this.free && g.mv === 'hit' && f.landed ? 1.7 : 1.12 + (REACH[f.id] || 0)) || g.inv || g.mv === 'down' || g.up) return false; f.dash = 0; const caught = g.mv === 'hit'; if (!sure && this.att(g) && this.big(g) && !g.landed && g.p > 3) return false; f.rush = 0;
    if (this.free && !f.combo) f.ch = '';
    if (this.free && !caught) { f.combo = f.sum = f.own = 0; f.ch = ''; g.guess = ''; }
    /* pulling away as he takes hold: he is swung round to the other side */
    g.x = cl(g.x, -EDGE, EDGE); this.turn(f); const way = this.plus && sure !== 1 ? f.gw : ''; if (f.behind && !caught) f.d = -f.d; f.behind = 0; g.d = -f.d; const k = this.m2(f, 'toss' + way)?.T ? 'toss' + way : way === 'b' && !caught ? 'tossb' : 'toss', T = this.m2(f, k)?.T || THROW[f.id]; for (const q of [f, g]) { q.push = q.shove = q.up = q.air = 0; if (!['idle', 'hit', 'block'].includes(q.mv)) this.go(q, 'idle'); }
    /* a step in from the wall if he needs the room */
    const far = T.k === 'f' ? 1 : T.room || Math.min(2.2, T.keys.at(-1)[1] + .6); this.toss = { by: f.i, t: T.start, n: 0, sure: sure === 1 ? 1 : 0, till: sure === 2 ? 0 : k !== 'toss' ? caught ? 18 : READ : caught || sure ? CAUGHT : ESCAPE, k, run: 0, hard: 0, x: cl(f.x, f.d > 0 ? -EDGE + .2 : -EDGE + far, f.d > 0 ? EDGE - far : EDGE - .2), x0: f.x, g0: g.x, o: null }; this.toss.room = EDGE - this.toss.x * f.d - .95; this.go(f, k === 'tossb' ? 'toss' : k); if (this.plus) this.emit('hold', { i: g.i, x: f.x, way: k.slice(4), d: f.d }); return true;
  }
  /* what either of them can still do about it. POWER with a full meter: the one holding throws harder and can't be shaken off, the one held is out at once. THROW, pointed the way he is about to go, breaks it, and there is one try. True when it is off */
  grip() {
    const P = this.toss, f = this.f[P.by], g = this.foe(f), T = thrown(P, f, this.art), late = P.t > lands(T) - 3; if (late) return false;
    if (P.n > 2 && !P.hard && g.buf.S && !g.toS && g.pw >= 100 && !g.pow) { for (const q of [f, g]) q.up = 0; this.burst(g); return true; }
    if (!P.hard && f.buf.S && !f.toS && f.pw >= 100 && !f.pow) { f.buf.S = 0; f.pw = 0; P.hard = 1; P.till = 0; this.stop = 14; this.emit('harder', { i: f.i, x: f.x }); }
    if (P.n > 4 && P.n <= P.till && g.buf.G) { const k = P.k.slice(4), ok = !k || (k === 'u' ? g.gy > 0 : k === 'd' ? g.gy < 0 : g.gx === f.d); if (!ok) { g.buf.G = 0; P.till = 0; this.emit('misread', { i: g.i, x: g.x }); } } return false;
  }
  throwing() {
    /* the held man pressed throw in time: they shove each other off, and neither is hurt */
    if (this.plus && this.grip()) return;
    { const P = this.toss, f = this.f[P.by], g = this.foe(f); if (P.n > 4 && P.n <= P.till && g.buf.G) { this.toss = null; const mid = (f.x + g.x) / 2; f.x = mid - f.d * .5; g.x = mid - g.d * .5; for (const q of [f, g]) { q.up = 0; for (const k of 'LHGS') q.buf[k] = 0; this.go(q, 'hit'); const M = this.m(q); q.hr = M.f.length / (22 * M.fps / 60); q.push = -q.d * 5; } this.stop = 8; this.emit('escape', { x: mid, i: g.i }); return; } }
    const P = this.toss, f = this.f[P.by], g = this.foe(f), T = thrown(P, f, this.art), a = P.t, D = this.art[g.id].moves, s = v => v * v * (3 - 2 * v), k = cl(++P.n / 12, 0, 1); let b = P.t += pace(T, a); if (T.run && b > T.run[0] && b <= T.run[1]) { P.run = Math.max(0, Math.min(P.room, RUN * (b - T.run[0]))); if (P.run >= P.room) b = P.t = T.run[1] + .001; } const [c, on, own] = spin(T, b), D1 = f.d * c; P.c = c; P.own = own; f.x = P.x0 + (P.x - P.x0) * s(k) + f.d * (on + P.run); f.p = picture(T, b); f.since++;
    /* driven back: nobody is carried. He is shoved, stumbles, and is shoved again before he has his feet under him */
    if (T.run && b > T.run[0] && b < T.run[1]) {
      const n = (b - T.run[0]) / SHOVE, k = n % 1; P.o = null; if (g.mv !== 'hit') this.go(g, 'hit'); if (n - k !== P.sh) { P.sh = n - k; g.since = 0; this.emit('shove', { i: f.i, x: g.x }); } g.since++; g.pose = ''; g.p = Math.min(1 + k * 3.6, D.hit.f.length - 1); g.up = .3 * k * (1 - k); g.x = cl(f.x + f.d * (.64 + .5 * k * (1 - k)), -EDGE - .5, EDGE + .5); return;
    }
    const o = P.o = hold(T, b, this.art[g.id]), first = hold(T, T.keys[0][0], this.art[g.id]);
    /* his own middle, so the camera and what comes after know where he is. Nobody goes through the end of the street */
    const mid = q => cl(f.x + D1 * q.at([0, 0])[0], -EDGE, EDGE); if (!o) { g.x = P.g0 + (mid(first) - P.g0) * s(cl((b - T.start) / (T.keys[0][0] - T.start), 0, 1)); if (g.mv !== 'idle' && g.mv !== 'hit') this.go(g, 'idle'); g.up = 0; return; }
    o.slip = 0; const over = Math.max(0, (f.x + D1 * (c < 0 ? o.from : o.to)) * f.d - EDGE - .5); if (over) o.slip = -over / c; g.x = mid(o) + D1 * o.slip; g.up = 0; if (g.mv !== 'hit') this.go(g, 'hit'); g.p = 1;
    for (const [at, what] of T.ev) if (a < at && b >= at) {
      const x = f.x + D1 * (o.x + o.slip); if (what === 'grab') this.emit('grab', { x }); else if (what === 'swing') this.emit('swing', { i: f.i, h: 1 });
      else if (what === 'strike' || T.k && what === 'slam') {
        const up = T.k === 'u', dmg = (up ? 8 : T.k === 'f' ? 10 : 9) * (P.hard ? 1.8 : 1) * (g.pow && POWERS[g.id].soft || 1) * (HOLDS[f.id] || 1) * (TAKE[g.id] || 1); g.hp = Math.max(0, g.hp - dmg * LONG.HURT); this.gain(f, 12); this.gain(g, 10); f.hits++; f.combo++; f.own++; f.sum += dmg; f.ch += ' throw '; f.hitT = this.t; this.stop = P.hard ? 15 : 9;
        if (T.k === 'd') { const n = g.pow ? 0 : Math.min(TAKES, g.pw); g.pw -= n; if (!f.pow) f.pw = Math.min(100, f.pw + n); this.emit('slam', { x: g.x, i: g.i, by: f.i, soft: 0, hard: P.hard, floor: 1 }); } else this.emit('hit', { x: g.x - f.d * .1, y: up ? 1.3 : 1.15, h: 1, i: g.i, by: f.i, d: f.d, mv: T.by, end: up ? 'launch' : 'push', smash: P.hard ? .7 : 0 });
        if (f.combo > 1 || T.name) this.emit('combo', { i: f.i, n: f.combo, dmg: f.sum, name: T.name });
      }
      else if (what === 'slam') { g.hp = Math.max(0, g.hp - (14 - 4 * T.ev.filter(v => v[1] === 'thud' || v[1] === 'kick').length) * (g.pow && POWERS[g.id].soft || 1) * (P.sure ? CATCH[f.id].hurt : 1) * (P.hard ? 1.8 : 1) * (HOLDS[f.id] || 1) * (TAKE[g.id] || 1) * LONG.HURT); this.gain(f, 14); this.gain(g, 12); if (this.free) { f.combo++; f.own++; f.sum += 14; f.ch += ' throw '; f.hitT = this.t; if (f.combo > 1) this.emit('combo', { i: f.i, n: f.combo, dmg: f.sum }); } this.stop = T.soft ? 5 : 10; f.hits++; this.emit('slam', { x: g.x, i: g.i, by: f.i, soft: T.soft }); }
      else { g.hp = Math.max(1, g.hp - 4 * (g.pow && POWERS[g.id].soft || 1) * LONG.HURT); this.stop = 5; this.emit('thump', { x, y: Math.max(.15, o.up), kick: what === 'kick' }); }
    }
    if (b < T.end) return; this.toss = null;
    if (T.k === 'u' || T.k === 'f') {
      const B = this.m2(f, T.by), wall = T.k === 'f' && P.run >= P.room; this.go(f, T.by, B.tips ? backAt(B, 0) : B.hit[0]); f.landed = f.said = f.hitting = 1; f.str = 'G'; this.go(g, 'down'); g.said = 0; g.wall = 0; if (g.hp <= 0) { if (this.fin[f.i]) g.late = 1; else { this.over(f.i, 'throw'); } }
      if (T.k === 'u') { g.air = 1; g.up = .05; g.vy = .09 * high(g); g.push = f.d * 2; } else if (wall) { g.p = 2; g.air = 1; g.up = .1; g.vy = .02; g.x = EDGE * f.d; g.push = f.d * 9; } else g.push = f.d * 8.5 * far(g); return;
    }
    this.go(g, 'down'); g.p = D.down.lie; g.said = 1; g.up = 0; this.go(f, 'idle'); f.landed = 1; f.post = 99; f.str = 'G';
    if (g.hp <= 0) { if (this.fin[f.i]) g.late = 1; else this.over(f.i, 'throw'); }
  }
  /* rumble.js: over them, and he is out */
  tips() { return false; }
  /* knocked into the rails at the end of the street: he hits them, hangs there a moment, and comes off towards the other man, who may hit him once more. Once in a combo */
  rails() {
    for (const g of this.men()) {
      const m = this.art[g.id].moves.down, end = g.x < 0 ? -1 : 1, out = g.push * end; if (g.wall || g.x * end < EDGE || out < 0 || !(g.mv === 'down' && g.p < m.land - 1 && (g.air || out > 2 && g.since > 2) || g.mv === 'hit' && (g.bang || out > 3.5)) || this.tips(g, end)) continue;
      /* with his back to them already: the blow is seen to land first, and a moment later he hits the rails */
      const near = g.mv === 'hit'; if (near) { if (!g.bang) { g.bang = 7; continue; } if (--g.bang) continue; this.go(g, 'down', 2); }
      g.wall = 1; g.air = 2; g.up = Math.max(g.up, .1); g.vy = .037; g.push = -end * 4.2; g.p = Math.min(g.p, m.land - 3); g.said = 0; g.hp = g.hp > 0 && this.phase === 'fight' ? Math.max(1, g.hp - 4 * LONG.HURT) : g.hp; this.stop = Math.max(this.stop, near ? 5 : 6); this.emit('rail', { x: g.x, i: g.i, d: end, m: MASS[g.id] || 1 });
    }
  }
  apart() {
    const [a, b] = this.f; for (const f of this.f) if (f.shove) { const s = cl(f.shove * .4, -PUSH, PUSH); f.x += s; f.shove -= s; if (Math.abs(f.shove) < .005) f.shove = 0; }
    if (this.toss) return; this.rails(); const [L, R] = a.x < b.x || a.x === b.x && a.d > 0 ? [a, b] : [b, a], over = f => AIR.has(f.mv) && f.up > OVER, solid = a.mv !== 'down' && b.mv !== 'down' && !over(a) && !over(b), d = R.x - L.x; if (solid && d < NEAR) { const q = Math.min((NEAR - d) / 2, PUSH / 2); L.x -= q; R.x += q; }
    /* what the end of the floor takes off a man's knock back goes to the one who hit him, so they still come apart */
    for (const g of this.f) { const f = this.foe(g), end = g.x < 0 ? -1 : 1, past = g.x * end - EDGE; if (past > 0 && !g.up && !f.up && ['hit', 'jolt', 'crouch'].includes(g.mv) && d < 1.7) f.x -= end * Math.min(past, .07); }
    a.x = cl(a.x, -EDGE, EDGE); b.x = cl(b.x, -EDGE, EDGE); const left = R.x - L.x; if (solid && left < NEAR) { const q = Math.min(NEAR - left, d < NEAR ? PUSH / 2 : PUSH); if (L.x <= -EDGE) R.x += q; else if (R.x >= EDGE) L.x -= q; }
  }
}

/* the computer. lvl 0 to 1 */
export class Brain {
  constructor(i, lvl = .5) { this.i = i; this.l = lvl; this.wait = 20; this.plan = 0; this.pt = 0; this.guard = 0; this.q = 0; }
  /* what the arrows, the grabs and the choice of what to do with a full meter ask of him. True when that is all he does now */
  more(s, u, f, g) {
    const L = this.l, r = () => s.rnd(), way = k => { if (k === 'U') u.y = 1; else if (k === 'D') u.y = -1; else u.x = k === 'R' ? 1 : -1; };
    if (s.phase === 'finish') { if (s.win !== this.i || s.called || s.pt < s.from) { this.next = s.pt + 14; this.two = CALL2[f.id] && r() < .5 ? 1 : 0; return true; } if (s.pt >= this.next) { const C = this.two && CALL2[f.id] || CALL[f.id] || CALL.any; this.next = s.pt + 30 - L * 14 + r() * 16 | 0; way(r() < .05 + (1 - L) * .1 ? ARROWS[r() * 4 | 0] : C[s.note]); } return true; }
    const P = s.toss; if (P) {
      if (P.by === this.i) { if (P.n === 14 && f.pw >= 100 && !f.pow && r() < .2 + L * .3) u.S = 1; return true; } if (P.n === 6 && g.pw < 200 && f.pw >= 100 && !f.pow && r() < .15 + L * .3) { u.S = 1; return true; }
      const k = P.k.slice(4); if (P.n === (k ? 21 : 9) && r() < .1 + L * .5) { u.G = 1; const ok = r() < .5 + L * .45; if (k === 'u' || k === 'd') u.y = (k === 'u') === ok ? 1 : -1; else if (k) u.x = ok ? g.d : -g.d; } return true;
    }
    if (f.pw >= 100 && !f.pow && s.held(f) && g.combo > 2 && f.hp < 70 && r() < .008 + L * .02) { u.S = 1; return true; } return false;
  }
  think(s) {
    const u = NONE(); const f = s.f[this.i], g = s.foe(f), d = s.gap(), to = s.side(f); if (s.face || f.lock) return steal.choose(s, this, f, u); if (s.plus && this.more(s, u, f, g)) return u; if (s.phase === 'finish' && s.win === this.i) { const k = s.note, C = CODE[f.id]; if (k < C.length && !s.called) { if (this.nk !== s.from) { this.nk = s.from; this.at = due(s) + (s.rnd() - .5) * 8 | 0; this.miss = s.rnd() > .84 + .16 * this.l; } if (s.pt === this.at && !this.miss) u[C[k]] = 1; } return u; } this.nk = -1; const r = () => s.rnd(); if (s.toss && s.toss.by !== this.i && s.toss.n === 9 && r() < .08 + this.l * .5) u.G = 1; if (s.phase !== 'fight' || s.toss) return u; const M = s.m(g), L = this.l, mine = s.art[f.id].moves;
    /* in a chain: stop it, if he has the eye for it */ if (s.held(f)) { steal.think(s, this, f, g, u); if (u.x) return u; }
    /* on the floor: he makes up his mind once */
    if (f.mv === 'down') { this.wake ||= 1 + r() * 9 | 0; const w = this.wake; if (w < 3) u.x = -to; else if (w < 4) u.y = -1; else if (w < 4 + L * 3 && f.p >= s.m(f).lie && d < 1.8) u[w % 2 ? 'H' : 'L'] = 1; return u; } this.wake = 0;
    if (!s.held(f) && !s.att(f) && dive(s, f, u, this)) return u; if (AIR.has(f.mv)) { if (f.mv === 'air' && f.fly > 16 && d < mine.airkick.reach + .25) u.H = 1; return u; }
    if (g.mv === 'stick' && g.p > s.m(g).feel[1] && d < mine.kick.reach && r() < .08 + L * .2) { u.H = 1; return u; }
    const sees = s.att(g) && !g.landed && g.p < M.hit[0] && d < M.reach + .4; if (sees && !this.saw) { this.saw = 1; this.sharp = 0; if (mine.stick && FREE.has(f.mv) && r() < L * .15) { this.guard = 0; u.x = -to; u.L = 1; return u; } if (r() < .2 + L * .45) { this.sharp = r() < L * .22; this.guard = 14 + r() * 16; const at = s.height(g, M); this.duck = at === 'low' ? r() < .3 + L * .6 : at === 'hi' && r() < .2 * L; } } if (!sees) this.saw = 0;
    if (this.guard > 0) { this.guard--; u.block = this.sharp ? 1 : 2; if (this.duck) u.y = -1; return u; }
    /* a full meter: the special when he has just landed one, or when the other man has left himself open */
    if (f.pw >= 100 && !f.pow && d < 1.9 && (f.landed && s.att(f) && !f.sp ? r() < .02 + L * .1 : s.att(g) && g.post > 2 && !g.landed ? r() < .02 + L * .12 : r() < .003 && g.mv !== 'block')) { u.X = 1; u.x = to; return u; }
    if (f.pw >= 100 && !f.pow && (POWERS[f.id].back ? (f.log?.[0] ?? 0) - f.hp > 9 : POWERS[f.id].shot ? d > 1.9 && g.mv !== 'down' || g.mv === 'down' && g.p > s.m(g).lie : 1) && r() < (POWERS[f.id].shot ? .04 : .01) + L * .03) { u.S = 1; return u; }
    if (s.free && s.held(f)) return u;
    if (f.landed && s.att(f)) { if (this.q !== f.str) { this.q = f.str; const c = r(), named = ways(f.id, f.str), on = s.free && !(named.length && r() < .45) ? left(f, sitting(g)) : named; if (on.length && c < .3 + L * .6) { const k = on[Math.min(on.length - 1, r() * on.length | 0)]; u[k.at(-1)] = 1; if (k[0] === 'f') u.x = to; if (k[0] === 'd') u.y = -1; } else if (c > .95) u.G = 1; } return u; } this.q = '';
    if (g.air && d < 1.7 && r() < .06 + L * .1) { u.L = 1; return u; }
    if (g.mv === 'down') { if (d < 1.5) u.x = -to; return u; }
    if (--this.pt <= 0) { this.plan = r() < .75 ? 1 : r() < .5 ? -1 : 0; this.pt = 25 + r() * 45; }
    const jab = mine.jab.reach, kick = mine.kick.reach;
    if (this.low > 0) { this.low--; u.y = -1; if (this.low === 1) u[r() < .6 ? 'H' : 'L'] = 1; return u; }
    if (mine.coal && d > 1.5 && d < 3 && r() < .004 + L * .01) { u.x = -to; u.L = 1; return u; }
    if (d > kick + .1) { u.x = to; if (d > kick + .5 && r() < .012 + L * .02) u.dash = 1; if (d < kick + 1 && r() < .006 + L * .008) { if (r() < .55) u.y = 1; else u.H = 1; } return u; }
    if (mine.trap && (g.mv === 'block' || g.mv === 'jolt') && d < mine.trap.reach + .2 && s.t - f.pried > mine.trap.pry && r() < .01 + L * .05) { u.x = to; u.L = 1; return u; }
    if (--this.wait <= 0) { this.wait = 14 + (1 - L) * 44 + r() * 34; const c = r(); if (g.mv === 'block' && c < .3 || c < .11) { u.G = 1; if (s.plus && r() < .72) { const w = r(); if (w < .36) u.x = to; else u.y = w < .7 ? 1 : -1; } else if (f.x * to < -1.6 && r() < .6) u.x = -to; } else if (c > .88 || g.mv === 'block' && c > .6) this.low = 9; else if (c > .82) { u.y = 1; u.x = to; } else if (d > jab + .05 ? c < .55 : c < .24) u.H = 1; else if (d <= jab + .2) { u.L = 1; if (r() < .25) u.x = to; } else u.x = to; return u; }
    u.x = this.plan > 0 && d > jab ? to : this.plan < 0 ? -to * .9 : 0; return u;
  }
}
