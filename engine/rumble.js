/* The Royal Rumble: up to eight in the arena at once, everybody for themselves. If there are more to come, or they start with fewer, a buzzer sends in the next one. With friends it runs on every device at once: many.js.
   It is the same fight as sim.js. What is different: everybody has somebody they are going for (`at`), stands nearer or further back (`z`, by itself, so that two fights don't stand in each other), and stops for a moment on their own when a blow lands instead of all together.
   Nobody is knocked out: over the rails is out, and it has to be earned. Hurt them, then put them into the rails, and they go over, but they catch hold of the rail and HANG there. Whoever is quick knocks them off it. If nobody is, they climb back in.
   Somebody with no health left is WEAK: the next good blow or throw sends them the length of the street and over, with nothing to catch hold of. No drawing in here. */
import { heckle } from './heckle.js';
import { roll } from './shot.js';
import * as cup from './cup.js';
import * as tag from './tag.js';
import { broken, facing } from './steal.js';
import { Sim, Brain, EDGE, INTRO, NEAR, NONE } from './sim.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, sgn = v => v < 0 ? -1 : 1;
/* MOST: in the arena at once. EVERY: ticks between buzzers. LINE: how far apart in depth two can be and still hit each other. BACK, FRONT: how deep the arena is.
   OVER: with this much health or less, being knocked into the rails puts him over them. GRIP: the same for being thrown at them. NEARLY: how close to the rails a throw has to land. PRIZE: health for putting somebody out. REST: how far health comes back by itself, for somebody nobody has touched for a while. Not once the last one is in.
   SECOND, FRESH, LEAST: coming in last used to win nearly half of them. So at every buzzer everybody in there gets SECOND health back, and whoever comes in has FRESH of what they have on average, with LEAST at least. Over 90 of them with eight in, the first four won half and the last one a tenth.
   HANG: how long he can hold on, in ticks. PULL: how much of the way back up one press is, a little less each time he has been there before. CLING: how many light blows it takes to get him off; a big one counts double. Nobody can touch him for the first moment. BACKUP: the health he has at least when he is back in */
export const MOST = 8, EVERY = 12 * 60, LINE = .36, BACK = -.62, FRONT = .5, OVER = 20, GRIP = 34, NEARLY = 1.5, HANG = 330, PULL = .075, CLING = 3, BACKUP = 24, OUTSIDE = .56, PRIZE = 15, REST = 45, SECOND = 20, FRESH = .75, LEAST = 25;
/* the last two. SOON: ticks between the last one going out and the two of them facing up, when nobody can touch anybody. STARE: how long they look at each other first */
const SOON = 80, STARE = 150;
const FREE = new Set(['idle', 'walk', 'back', 'block', 'crouch', 'land']), LOOSE = new Set(['hit', 'down', 'air', 'airkick', 'roll', 'tuck']);
/* king of the street, one against one: the health each of them comes in with, and what whoever stays gets back. Nobody should have to watch for long */
export const BOUT = 60, STAY = 22;
/* where they stand to begin with: from the middle outwards, and with a lot of them in two rows */
const STARTS = n => n <= 4 ? [[-1.5, 0], [1.5, 0], [-3.2, 0], [3.2, 0]].slice(0, n) : Array.from({ length: n }, (_, i) => { const k = i >> 1, d = i % 2 ? 1 : -1; return [d * (.65 + k * .93), (k + i) % 2 ? -.36 : .24]; });
export class Rumble extends Sim {
  /* line: who comes in, in order. start: how many of them start. people: which of them have a player */
  constructor(art, seed, line, { start = 2, people = [0], walk = 0, rules = {}, sides = null } = {}) { super(art, seed, []); this.rumble = 1; this.plus = 1; this.fin = []; this.all = line.length; this.line = [...line]; this.people = [...people]; this.grips = []; this.junk = []; this.last = 0; this.lives = rules.lives || 1; this.king = rules.mode === 'king' ? 1 : 0; this.need = this.king ? rules.wins || 3 : 0; this.quiet = rules.junk === 0 ? 1 : 0; this.limit = (rules.mins || 0) * 3600; this.sudden = 0; this.queue = []; this.sides = sides; this.lineup = [...line]; this.tag = 0; this.cup = null; if (rules.mode === 'cup') { cup.setup(this); return; } if (this.king) start = 2; STARTS(start).forEach(([x, z]) => { this.enter(x).z = z; }); if (start > 4) for (const f of this.f) f.at = this.f.reduce((a, g) => g === f || Math.sign(g.x - f.x) !== f.d ? a : !a || Math.abs(g.x - f.x) < Math.abs(a.x - f.x) ? g : a, null)?.i ?? f.at; if (sides) this.placed(); if (rules.mode === 'tag') tag.setup(this, rules.heal ?? 1); if (this.king) for (const f of this.f) f.hp = f.lag = BOUT; this.walk = walk; this.bell = INTRO + EVERY + walk; }
  /* two sides start on their own half, and everybody goes for somebody who is not with them */
  placed() { if (Math.max(...this.sides) === 1) for (const t of [0, 1]) this.f.filter(f => f.team === t).forEach((f, k) => { f.d = t ? -1 : 1; f.x = -f.d * (.75 + (k % 4) * .95); f.z = k > 3 ? -.5 : k % 2 ? -.36 : .24; }); for (const f of this.f) { const L = this.f.filter(g => !this.mates(f, g) && g !== f); if (L.length) { f.at = L.reduce((a, g) => Math.abs(g.x - f.x) < Math.abs(a.x - f.x) ? g : a).i; f.d = sgn(this.f[f.at].x - f.x); } } }
  /* on the same side: they can't hit each other */
  mates(f, g) { return f.team >= 0 && f.team === g.team && f !== g; }
  /* everybody walks out first (walkout.js). A press of any blow says he has seen enough, and once every player has, it starts */
  out1(inp) { if (this.t >= this.walk) return; for (const i of this.people) { const f = this.f[i], u = inp[i]; if (f && u && (u.L || u.H || u.G)) f.past = 1; } if (this.t > 20 && this.people.length && this.people.every(i => !this.f[i] || this.f[i].past)) { this.bell -= this.walk - this.t; this.walk = this.t; } }
  /* only two left, and nobody to come: from here on it is an ordinary fight between them, with the full-screen shots and the endings, and sim.js plays it. The rails hold, they both get half of what they were missing back, and the one who is out on his feet gets finished.
     f is only the two of them from now on, numbered 0 and 1. seat: which one of the Rumble each of them is. old: everybody, as they were numbered before */
  last2(L) {
    const two = [...L].sort((a, b) => a.i - b.i); this.old = this.f; this.duel = 1; this.rumble = 0; this.grips = this.toss = this.ball = null; this.free = 1; this.junk = []; this.fin = [true, true]; this.cine = 1; this.shows = [0, 0]; this.away = [0, 0]; this.clock = 99 * 60; this.phase = 'stare'; this.hold2 = STARE; this.stop = this.slow = this.told = 0; this.win = -1;
    two.forEach((f, i) => { const { id, i: seat, hp, pw, pow, outs, wins, lives, team, past, picks } = f; Object.assign(f, this.man(id, i), { seat, pw, pow, outs, wins, lives, team, past, picks, hp: 50 + hp / 2, lag: 50 + hp / 2, x: i ? 1.3 : -1.3, on: 1, z: 0, at: 1 - i, halt: 0, grip: null, out: 0, outT: 0, weak: 0, fling: 0, hang: 0, climb: 0, enter: 0, keep: 0, back: 0 }); });
    this.f = two; this.cur = two[0]; this.emit('duel', { a: two[0].seat, b: two[1].seat });
  }
  one(inp) {
    if (this.cup && cup.step(this, inp, STARE)) return;
    if (this.hold2) { this.t++; if (!--this.hold2) { this.phase = 'fight'; this.emit('go'); } return; } super.step(this.f.map(f => { const u = inp[f.seat] || NONE(); return this.cup && this.phase !== 'fight' && this.phase !== 'finish' ? { ...u, C: 0 } : u; }));
    if (!this.told && (this.phase === 'fin' || this.phase === 'over')) { this.told = 1; const w = this.f[this.win], g = this.f[1 - this.win]; w.outs++; if (!this.cup) { w.place = 1; g.place = 2; } g.gone = 1; g.from = w.seat; if (this.cup) cup.told(this); }
  }
  men() { return this.f.filter(f => f.on); }
  /* is all of it over, and not only one fight of a tournament */
  get ended() { return (this.phase === 'over' || this.phase === 'fin') && !(this.cup && !this.cup.last && !this.cup.done); }
  /* still in it: not on the way out over the rails */
  left() { return this.f.filter(f => f.on && !f.out && !f.bench); }
  /* out, but with a life left: on his way back */
  coming2() { return this.f.filter(f => f.on && f.out && f.back); }
  foe(f) { return this.f[f.at] || f; }
  gap() { return this.duel ? super.gap() : Math.abs(this.foe(this.cur).x - this.cur.x); }
  /* x: where he stands to begin with. Later ones come over the rails */
  enter(x) {
    const id = this.line.shift(), i = this.f.length; this.learn(id); const f = this.man(id, i); Object.assign(f, { lives: this.lives, back: 0, wins: 0, team: this.sides ? this.sides[i] ?? -1 : -1, on: 1, z: 0, at: i ? 0 : 1, halt: 0, grip: null, out: 0, outs: 0, weak: 0, fling: 0, hang: 0, climb: 0, cling: 0, hung: 0, hangT: 0, away: 0, from: -1, hurt: -999, keep: 0, enter: 0 }); this.f.push(f); if (x !== undefined) { f.x = x; f.d = -sgn(x); return f; }
    return this.arrive(f);
  }
  /* back in: with a life left, or his turn has come round again */
  again2(f) { const { id, i, outs, wins, lives, team, past, at, picks } = f; Object.assign(f, this.man(id, i), { outs, wins, lives, team, past, at, picks, back: 0, on: 1, z: 0, halt: 0, grip: null, out: 0, outT: 0, weak: 0, fling: 0, hang: 0, climb: 0, cling: 0, hung: 0, hangT: 0, away: 0, from: -1, hurt: -999, keep: 0, enter: 0, down: 0, tx: undefined, place: 0 }); return this.arrive(f, 1); }
  /* over the rails and in, on the emptier side. full: with all his health, and nobody else gets any */
  arrive(f, full = this.king) {
    const i = f.i, L = this.left().filter(q => q !== f), d = L.reduce((a, q) => a + q.x, 0) > 0 ? -1 : 1; f.x = d * (EDGE + 1.5); f.d = -d; if (!full) { for (const q of L) { q.hp = Math.min(100, q.hp + SECOND); q.weak = 0; } f.hp = f.lag = cl(L.reduce((a, q) => a + q.hp, 0) / (L.length || 1) * FRESH, LEAST, 100); } else if (this.king) f.hp = f.lag = BOUT; this.go(f, 'air'); f.fly = 0; f.drop = 1.7; f.vx = -d * 4.6; f.inv = 60; f.enter = 1; f.at = L.filter(q => !this.mates(f, q)).reduce((a, q) => !a || Math.abs(q.x - f.x) < Math.abs(a.x - f.x) ? q : a, null)?.i ?? 0; this.emit('buzzer', { i, x: f.x, again: full && !this.king ? 1 : 0 }); return f;
  }
  /* a blow that anybody could be throwing at him, not only the one he is looking at */
  coming(f) { return this.duel ? super.coming(f) : this.left().some(g => { if (g === f || this.foe(g) !== f || Math.abs(g.z - f.z) > LINE + .1) return false; const m = this.m(g); return this.att(g) && Math.abs(g.x - f.x) < m.reach + .9 && (g.landed || g.sp || !(g.post > m.act + 4)); }); }
  /* who he goes for. A player: whoever he walks towards. Pushing away from one man and towards another for a moment turns him round, and with nothing pressed he stays with the one he has while that one is near. The computer: the nearest, but he doesn't change his mind for nothing, and he leaves alone whoever has two on them already */
  aim(f, u) {
    const L = this.left().filter(g => g !== f && !g.enter && !this.mates(f, g)); if (!L.length) return; const now = this.foe(f), on = L.includes(now); if (f.keep > 0) f.keep--;
    if (this.people.includes(f.i) && on && L.length > 1) {
      const way = u.x > .3 ? 1 : u.x < -.3 ? -1 : 0, to = g => (g.x - f.x) * way, there = way ? L.filter(g => to(g) > .05) : [], near = there.length ? there.reduce((a, g) => to(g) < to(a) ? g : a) : null, free = FREE.has(f.mv) && !(f.combo && this.t - f.hitT < 50);
      /* walking away from him, not only stepping back out of a blow */
      f.away = near && near !== now && free && !this.coming(f) && (to(now) <= .05 || to(near) < to(now) - .7) ? f.away + 1 : 0; if (near && f.away > (to(now) <= .05 ? to(near) < 1.4 ? 7 : 14 : 3)) { f.at = near.i; f.away = f.dash = 0; f.keep = 45; this.emit('aim', { i: f.i }); return; } if (way) return;
    }
    if (on && (f.keep || !FREE.has(f.mv) || f.combo && this.t - f.hitT < 50)) return; const cpu = !this.people.includes(f.i), how = g => Math.abs(g.x - f.x) + .8 * Math.abs(g.z - f.z) + (g === now ? -.75 : 0) + (g.mv === 'down' ? .7 : 0) + (cpu ? L.filter(q => q !== g && q.at === g.i).length * 1.1 - (g.weak ? .8 : 0) - (g.hang ? 2 : 0) : 0);
    const q = L.reduce((a, g) => how(g) < how(a) ? g : a); if (q !== now) { f.at = q.i; f.dash = 0; }
  }
  /* nearer or further back: in line with whoever he is fighting, and out of everybody else's way */
  lanes() {
    const L = this.left(); for (const f of L) {
      if (f.hang) continue; if (f.grip) { if (f.grip.by !== f.i) f.z = this.f[f.grip.by].z; continue; } if (f.lock || f.halt || LOOSE.has(f.mv) && !f.enter) continue; const g = this.foe(f), d = Math.abs(g.x - f.x); let v = 0; if (g !== f && d < 2.4) v += cl((g.z - f.z) * .14, -.022, .022);
      for (const h of L) if (h !== f && h !== g && h.at !== f.i && Math.abs(h.x - f.x) < 1.25) { const q = f.z - h.z; if (Math.abs(q) < .62) v += (q || f.i - h.i > 0 ? 1 : -1) * .016 * (q < 0 ? -1 : 1) * (1.2 - Math.abs(q)); }
      f.z = cl(f.z + cl(v, -.024, .024), BACK, FRONT);
    }
  }
  step(inp) {
    if (this.duel) { this.one(inp); return; } this.t++; this.out1(inp); if (this.t === 40 && !this.walk) this.emit('intro'); if (this.phase === 'intro' && this.t > (this.walk ? this.walk + 20 : INTRO)) { this.phase = 'fight'; this.emit('go'); } const on = this.phase === 'fight';
    if (on) { this.time2(); this.buzz(); if (this.duel) return; } if (this.tag) tag.corner(this, inp); const L = this.left();
    for (const f of L) { const u = f.enter || this.phase === 'intro' ? NONE() : inp[f.i] || NONE(); if (f.hang) { f.u = u; continue; } if (!f.grip && !f.lock) this.aim(f, u); this.cur = f; this.toss = f.grip; this.stop = f.halt; f.u = u; this.take(f, u); if (!f.grip && !f.lock && this.stop !== f.halt) this.settle(f, this.foe(f)); }
    this.stop = 0; this.toss = null; this.lanes();
    for (const P of [...this.grips]) { const f = this.f[P.by], g = this.f[P.g]; if (f.halt > 0) { f.halt--; g.halt = f.halt; continue; } const weak = g.weak; this.cur = f; this.toss = P; f.at = g.i; g.at = f.i; g.inv = Math.max(g.inv, 2); g.from = f.i; this.throwing(); f.inv = Math.max(f.inv, this.toss ? 2 : 8); this.settle(f, g); if (this.toss !== P) this.thrown(P, f, g, weak); }
    this.toss = null; this.locked(); for (const f of L) { if (f.grip || f.out || f.lock) continue; if (f.halt > 0) { f.halt--; continue; } if (f.hang) { this.hold(f); continue; } this.cur = f; this.stop = 0; const g = this.foe(f); if (f.fling) f.push = f.fling * 17; if (f.inv && f.enter) f.inv = 9; this.tick(f, on || this.phase === 'over' ? { ...f.u, block: f.gd } : NONE()); if (f.enter && f.mv !== 'air') { f.enter = 0; f.inv = 14; } if (f.fling && !(f.mv === 'down' && f.air)) f.fling = 0;
      this.taken(f); }
    for (const f of L) { if (f.hang) continue; if (f.hp <= 1 && !f.weak) { f.weak = 1; f.hp = 1; this.emit('weak', { i: f.i, x: f.x }); } f.hp = Math.max(1, f.hp); if (this.line.length && this.t - f.hurt > 200 && f.hp < REST && f.mv !== 'down') { f.hp += .04; if (f.hp > 14) f.weak = 0; } }
    for (const f of this.f) if (f.on && f.out) this.fall(f); roll(this); heckle(this, inp); for (const f of L) f.hp = Math.max(1, f.hp); this.apart(); this.stop = 0;
  }
  /* if that was him taking hold of somebody, it goes on by itself from here */
  taken(f) { if (this.toss) { const P = this.toss, by = this.f[P.by], h = this.foe(by); P.g = h.i; by.grip = h.grip = P; this.grips.push(P); this.settle(by, h); this.toss = null; } else this.settle(f, this.foe(f)); }
  /* two of them standing face to face over a chain (steal.js). Everybody else goes on, and a blow from any of them ends it */
  locked() { for (const c of this.f) { const P = c.lock; if (!P || P.by !== c.i || broken(this, P)) continue; const a = this.f[P.of]; c.at = a.i; a.at = c.i; a.z = c.z; this.cur = c; if (facing(this, P, [c.u, a.u])) this.taken(P.w < 0 ? a : c); } }
  /* the moment a blow lands belongs to the two it is between */
  settle(f, g) { if (this.stop > 0) f.halt = g.halt = Math.max(1, this.stop); this.stop = 0; }
  /* the time is up: nobody has anything left, so the next good blow puts somebody out */
  time2() { if (!this.limit || this.phase !== 'fight') return; if (!this.sudden && --this.limit <= 0) { this.sudden = 1; this.limit = 1; for (const f of this.f) { f.lives = Math.min(1, f.lives); f.back = 0; } this.emit('sudden'); } if (this.sudden) for (const f of this.left()) { f.hp = 1; f.weak = 1; } }
  /* one against one, and whoever wins stays. The loser goes to the end of the line */
  bout() { const L = this.left(); if (L.length > 1) return; if (this.t < this.bell) return; if (this.line.length) { if (this.art[this.line[0]]) { this.enter(); this.bell = this.t + 30; } } else { const f = this.f[this.queue[0]]; if (f && !f.on) { this.queue.shift(); this.again2(f); this.bell = this.t + 30; } } }
  won(f, how) { this.phase = 'over'; this.win = f.i; this.end = this.t; this.emit('over', { w: f.i, how, x: f.x }); }
  buzz() {
    if (this.king) { this.bout(); return; } if (this.tag) { if (tag.relief(this)) return; const L = this.left(); if (L.length !== 2 || L[0].team === L[1].team || this.f.some(f => f.on && f.bench) || L.some(f => f.enter)) return; this.soon ||= this.t + SOON; for (const f of L) f.inv = Math.max(f.inv, 3); if (this.t >= this.soon) this.last2(L); return; } const L = this.left(), P = this.coming2(); if (P.length) return; if (this.sides && !this.line.length) { /* the last of both sides over in the same moment: whoever was second */ if (!L.length) { this.won(this.f[this.last], 'team'); return; } if (L.every(f => f.team === L[0].team)) this.won(L[0], 'team'); return; } if (this.line.length) { if (L.length >= MOST) this.bell = Math.max(this.bell, this.t + 180); else if (L.length < 2) this.bell = Math.min(this.bell, this.t + 45); if (this.t >= this.bell && this.art[this.line[0]]) { this.enter(); this.bell = this.t + EVERY; } }
    else if (L.length < 2 && this.phase === 'fight') this.won(L[0] || this.f[this.last], 'last');
    else if (L.length === 2 && this.all > 2 && L.every(f => f.lives < 2)) { this.soon ||= this.t + SOON; for (const f of L) f.inv = Math.max(f.inv, 3); if (this.t >= this.soon) this.last2(L); }
  }
  /* seconds until the next one, or 0 when nobody is waiting */
  wait4() { return this.king ? 0 : this.line.length ? Math.max(1, Math.ceil((this.bell - this.t) / 60)) : 0; }
  over(w, how) { if (this.duel) super.over(w, how); }
  /* whoever is in the way of it gets it, not only the one it was meant for */
  strike(f, g, m) {
    if (this.duel) { super.strike(f, g, m); return; }
    const can = h => h !== f && !this.mates(f, h) && !h.inv && !h.enter && !h.out && !h.bench && Math.abs(h.z - f.z) <= LINE && (h.x - f.x) * f.d > 0 && (h.x - f.x) * f.d <= m.reach + .14 && (h.mv !== 'down' || h.air); if (!can(g)) { g = this.left().find(can); if (!g) return; } if (g.hang) { this.pry(f, g, m); return; } const was = g.hp, weak = g.weak, at = f.at; f.at = g.i; if (!g.combo || this.foe(g) === f) g.at = f.i; else if (g.mv !== 'hit') g.at = f.i;
    const had = f.hits; super.strike(f, g, m); if (f.hits === had) { if (g !== this.f[at] && this.f[at]?.on) f.at = at; return; } g.hurt = this.t; g.from = f.i; g.at = f.i; g.keep = 0; if (weak && !this.toss && (this.big(f, m) || g.mv === 'down' || f.mod?.end)) this.send(g, f.d); else if (g.hp < was - 8) g.keep = 0;
  }
  same(f, g) { return !!this.duel || !(Math.abs(f.z - g.z) > LINE + .06 || g.enter || g.grip || g.out || g.bench || g.hang || g === f || this.mates(f, g)); }
  grab(f, g, sure) { if (this.duel) return super.grab(f, g, sure); if (Math.abs(f.z - g.z) > LINE + .06 || g.enter || g.grip || g.out || g.bench || g.hang || g === f || this.mates(f, g)) return false; if (sure) f.at = g.i; const ok = super.grab(f, g, sure); if (ok) { g.at = f.i; f.at = g.i; } return ok; }
  /* weak, and hit properly: he goes the length of the street, and over the end of it */
  send(g, d) { this.go(g, 'down', 1); g.air = 9; g.up = Math.max(.2, g.up); g.vy = .078; g.push = d * 17; g.fling = d; this.emit('sent', { i: g.i, x: g.x, d, by: g.from }); }
  /* a throw has ended, one way or another */
  thrown(P, f, g, weak) {
    this.grips = this.grips.filter(q => q !== P); f.grip = g.grip = null; f.inv = 10; g.inv = Math.min(g.inv, 1); g.hurt = this.t; if (g.mv !== 'down') return; g.hp = Math.max(1, g.hp); const d = P.k === 'tossu' ? f.d : sgn((g.x - f.x) || f.d), end = g.x * d;
    if (weak) this.send(g, d); else if (P.k !== 'tossd' && end > EDGE - NEARLY && g.hp <= GRIP) this.tip(g, d);
  }
  tips(g, end) { if (this.duel) return false; if (g.out || g.enter) return true; if (g.fling === end || g.hp <= OVER) { this.tip(g, end); return true; } return false; }
  /* over the rails, but he has caught hold of the top one. Not if he was sent flying, or has nothing left */
  tip(g, d) {
    if (g.fling || g.weak || this.phase !== 'fight') { this.off(g, d); return; } this.go(g, 'bent', 2); g.hang = d; g.hangT = g.climb = 0; g.cling = CLING; g.d = -d; g.x = d * (EDGE + OUTSIDE); g.up = .3; g.push = g.shove = g.vy = g.air = g.wall = 0; g.combo = 0; g.ch = ''; g.guess = ''; g.pow = 0; g.halt = 10; g.inv = 26; for (const k in g.buf) g.buf[k] = 0; this.emit('hang', { i: g.i, by: g.from, x: g.x, d });
  }
  /* hanging on: every press pulls him up a little, and so does holding back in. Too long and his arms go */
  hold(f) {
    const u = f.u, d = f.hang; f.hangT++; if (f.inv) f.inv--; if ((u.L || u.H || u.G || u.S || u.X) && f.hangT - f.since > 4) { f.since = f.hangT; f.climb += PULL * Math.max(.5, 1 - .25 * f.hung); this.emit('pull', { i: f.i, x: f.x }); } if (u.x * d < -.3) f.climb += .0016; f.climb = Math.max(0, f.climb - .0011); f.up = .3 + f.climb * .55; f.p = 1 + Math.min(4, f.climb * 3 + (f.hangT >> 4) % 2);
    if (f.climb >= 1) { f.hang = 0; f.hung++; f.x = d * (EDGE + .3); this.go(f, 'air'); f.fly = 0; f.drop = 1.1; f.vx = -d * 3.2; f.inv = 40; f.enter = 1; f.hp = Math.max(f.hp, BACKUP); f.weak = 0; f.hurt = this.t; this.emit('climb', { i: f.i, x: f.x }); } else if (f.hangT > HANG) this.off(f, d);
  }
  /* a blow at somebody's hands */
  pry(f, g, m) { f.landed = 1; f.hits++; g.from = f.i; g.cling -= this.big(f, m) || f.sp ? 2 : 1; g.climb *= .6; if (g.cling > 0) { g.inv = 14; f.push = -f.d * 6; } this.stop = g.cling > 0 ? 4 : 12; this.emit('hit', { x: g.x - g.hang * .35, y: 1.15, h: g.cling <= 0, i: g.i, by: f.i, d: f.d, mv: f.mv, sp: 0 }); if (g.cling <= 0) this.off(g, g.hang); else this.emit('slips', { i: g.i, x: g.x }); }
  /* and out */
  off(g, d) { /* two going over in the same moment: the second one just makes it, or there would be nobody left to face */ if (!this.king && !this.sides && !(g.lives > 1) && !this.line.length && !this.coming2().length && this.left().length <= 2) return; g.out = d; g.fling = g.hang = 0; g.outT = 0; g.halt = 0; const by = this.f[g.from]; if (by && by !== g) { by.outs++; by.hp = Math.min(100, by.hp + PRIZE); by.weak = 0; } this.last = g.i; if (!this.king && --g.lives > 0) g.back = 1; const up = g.up; this.go(g, 'down', 2); g.air = 1; g.up = Math.max(up, .55); g.vy = .1; g.place = this.left().length + this.line.length + this.coming2().length + this.f.filter(f => f.on && f.bench).length + 1; this.emit('out', { i: g.i, by: g.from, place: g.place, x: g.x, d, back: g.back || this.king ? 1 : 0, lives: g.lives });
    if (this.king && this.phase === 'fight') { this.queue.push(g.i); this.bell = this.t + 170; const w = this.left()[0]; if (w) { w.wins++; w.hp = Math.min(BOUT, w.hp + STAY); w.weak = 0; if (w.wins >= this.need) { for (const f of this.f) f.place = 1 + this.f.filter(q => q.wins > f.wins).length; this.won(w, 'king'); } else this.emit('stays', { i: w.i, n: w.wins, x: w.x }); } } }
  fall(f) { const m = this.m2(f, 'down'); f.outT++; if (f.outT < 9) f.x += f.out * .035; else f.x += f.out * (f.up > 0 ? .062 : 0); f.up += f.vy; f.vy -= .0052; f.p = Math.min(m.land - 1, f.p + .16); if (f.up <= 0 && f.outT > 10) { if (!f.down) { f.down = 1; this.emit('thud', { x: f.x, i: f.i }); } f.up = 0; f.vy = 0; f.p = Math.min(m.lie, m.land + (f.outT - 40) * .3); if (f.outT > 120) { if (f.back && this.phase === 'fight') this.again2(f); else { f.on = 0; f.back = 0; } } } }
  apart() {
    if (this.duel) { super.apart(); return; }
    const L = this.left(); for (const f of L) if (f.shove) { const s = cl(f.shove * .4, -.1, .1); f.x += s; f.shove -= s; if (Math.abs(f.shove) < .005) f.shove = 0; } for (const f of L) if (!f.grip && !f.enter) { this.cur = f; } this.rails();
    const over = f => (f.mv === 'air' || f.mv === 'airkick') && f.up > .5, solid = f => !f.out && !f.enter && !f.hang && !f.grip && f.mv !== 'down' && !over(f); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (!solid(a) || !solid(b) || Math.abs(a.z - b.z) > .3) continue; const [l, r] = a.x < b.x || a.x === b.x && a.d > 0 ? [a, b] : [b, a], d = r.x - l.x; if (d < NEAR) { const q = Math.min((NEAR - d) / 2, .05); l.x -= q; r.x += q; } }
    for (const f of L) if (!f.out && !f.enter && !f.hang) f.x = cl(f.x, -EDGE, EDGE);
  }
}
/* the computer in a rumble: the same fighter, who also knows where the rails are */
export class Rumbler extends Brain {
  think(s) {
    if (s.cup && (s.phase === 'draw' || s.phase === 'over' || s.phase === 'fin')) return cup.think(s, NONE()); if (s.duel) { const f = s.f.find(q => q.seat === this.i); if (!f) return NONE(); const B = this.b ||= new Brain(f.i, this.l); B.i = f.i; return B.think(s); }
    const f = s.f[this.i]; if (!f?.on || f.out || f.enter || f.bench) return NONE(); if (f.lock) return super.think(s); if (f.hang) { const q = NONE(); q.x = -f.hang; if (s.rnd() < .06 + this.l * .1) q.L = 1; return q; } s.cur = f; s.toss = f.grip; const g = s.foe(f), u = super.think(s); s.toss = null; if (f.grip || g === f || s.phase !== 'fight') return u; const d = Math.abs(g.x - f.x), to = s.side(f), r = () => s.rnd(), end = g.x < 0 ? -1 : 1, free = FREE.has(f.mv);
    if (s.tag && s.phase === 'fight') { const q = NONE(); if (tag.think(s, this, f, q, this.l)) return q; }
    /* on the rail: get there and kick him off it, before he is back */
    if (g.hang) { if (!free) return u; const q = NONE(); q.x = d > 1 ? to : 0; if (d < 1.35 && r() < .006 + this.l * .045) q[r() < .5 ? 'H' : 'L'] = 1; return q; }
    if (free && d < 1.15 && Math.abs(f.z - g.z) < LINE && FREE.has(g.mv) && (g.weak || g.hp < GRIP && Math.abs(g.x) > 1.2) && r() < .012 + this.l * .05) { const q = NONE(); q.G = 1; q.x = end; return q; }
    if (free && f.hp < 35 && Math.abs(f.x) > EDGE - .9 && f.x * to < 0 && d < 1.6 && r() < .02 + this.l * .03) { const q = NONE(); q.y = 1; q.x = to; return q; }
    /* somebody else has got them: wait for a turn */
    if (free && d < 1.7 && g.at !== f.i && s.left().some(h => h !== f && h.at === g.i && s.foe(g) === h && Math.abs(h.x - g.x) < d) && r() > .25 + this.l * .3) { u.L = u.H = u.G = 0; u.x = d < 1.4 ? -to * .9 : 0; }
    return u;
  }
}
