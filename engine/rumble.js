/* The Royal Rumble: up to four in the arena at once, everybody for themselves, and a buzzer that sends in the next one. With friends it runs on every device at once: many.js.
   It is the same fight as sim.js. What is different: everybody has somebody they are going for (`at`), stands nearer or further back (`z`, by itself, so that two fights don't stand in each other), and stops for a moment on their own when a blow lands instead of all together.
   Nobody is knocked out. Somebody with no health left is WEAK: the next good blow or throw sends them flying, and over the rails is out. The less health, the easier it is at the rails too. No drawing in here. */
import { roll } from './shot.js';
import { Sim, Brain, EDGE, INTRO, NEAR, NONE } from './sim.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, sgn = v => v < 0 ? -1 : 1;
/* MOST: in the arena at once. EVERY: ticks between buzzers. LINE: how far apart in depth two can be and still hit each other. BACK, FRONT: how deep the arena is.
   OVER: with this much health or less, being knocked into the rails is enough. GRIP: the same for being thrown at them. NEARLY: how close to the rails a throw has to land. PRIZE: health for putting somebody out. REST: how far health comes back by itself, for somebody nobody has touched for a while. Not once the last one is in.
   SECOND, LEAST: coming in last used to win nearly half of them. So at every buzzer everybody in there gets SECOND health back, and whoever comes in starts level with them, with LEAST at least */
export const MOST = 4, EVERY = 12 * 60, LINE = .36, BACK = -.62, FRONT = .5, OVER = 26, GRIP = 48, NEARLY = 1.5, PRIZE = 40, REST = 45, SECOND = 25, LEAST = 40;
const FREE = new Set(['idle', 'walk', 'back', 'block', 'crouch', 'land']), LOOSE = new Set(['hit', 'down', 'air', 'airkick', 'roll']);
export class Rumble extends Sim {
  /* line: who comes in, in order. start: how many of them start. people: which of them have a player */
  constructor(art, seed, line, { start = 2, people = [0] } = {}) { super(art, seed, []); this.rumble = 1; this.plus = 1; this.fin = []; this.all = line.length; this.line = [...line]; this.people = [...people]; this.grips = []; this.last = 0; for (const x of [-1.5, 1.5, -3.2, 3.2].slice(0, start)) this.enter(x); this.bell = INTRO + EVERY; }
  men() { return this.f.filter(f => f.on); }
  /* still in it: not on the way out over the rails */
  left() { return this.f.filter(f => f.on && !f.out); }
  foe(f) { return this.f[f.at] || f; }
  gap() { return Math.abs(this.foe(this.cur).x - this.cur.x); }
  /* x: where he stands to begin with. Later ones come over the rails */
  enter(x) {
    const id = this.line.shift(), i = this.f.length; this.learn(id); const f = this.man(id, i); Object.assign(f, { on: 1, z: 0, at: i ? 0 : 1, halt: 0, grip: null, out: 0, outs: 0, weak: 0, fling: 0, from: -1, hurt: -999, keep: 0, enter: 0 }); this.f.push(f); if (x !== undefined) { f.x = x; f.d = -sgn(x); return f; }
    /* on the emptier side */
    const L = this.left().filter(q => q !== f), d = L.reduce((a, q) => a + q.x, 0) > 0 ? -1 : 1; f.x = d * (EDGE + 1.5); f.d = -d; for (const q of L) { q.hp = Math.min(100, q.hp + SECOND); q.weak = 0; } f.hp = f.lag = cl(L.reduce((a, q) => a + q.hp, 0) / (L.length || 1), LEAST, 100); this.go(f, 'air'); f.fly = 0; f.drop = 1.7; f.vx = -d * 4.6; f.inv = 60; f.enter = 1; f.at = L.reduce((a, q) => !a || Math.abs(q.x - f.x) < Math.abs(a.x - f.x) ? q : a, null)?.i ?? 0; this.emit('buzzer', { i, x: f.x }); return f;
  }
  /* a blow that anybody could be throwing at him, not only the one he is looking at */
  coming(f) { return this.left().some(g => { if (g === f || this.foe(g) !== f || Math.abs(g.z - f.z) > LINE + .1) return false; const m = this.m(g); return this.att(g) && Math.abs(g.x - f.x) < m.reach + .9 && (g.landed || g.sp || !(g.post > m.act + 4)); }); }
  /* who he goes for. The nearest, but he doesn't change his mind for nothing, and the computer leaves alone whoever has two on them already */
  aim(f, swap) {
    const L = this.left().filter(g => g !== f && !g.enter); if (!L.length) return; const now = this.foe(f), on = L.includes(now); if (swap && L.length > 1) { const near = L.filter(g => g !== now).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x)), q = f.seen?.length ? near.find(g => !f.seen.includes(g.i)) || near[0] : near[0]; f.seen = f.seen && !f.seen.includes(q.i) && f.seen.length < L.length - 1 ? [...f.seen, q.i] : [q.i]; f.at = q.i; f.keep = 260; this.emit('aim', { i: f.i }); return; }
    if (f.keep > 0) f.keep--; if (on && (f.keep || !FREE.has(f.mv) || f.combo && this.t - f.hitT < 50)) return; const cpu = !this.people.includes(f.i), how = g => Math.abs(g.x - f.x) + .8 * Math.abs(g.z - f.z) + (g === now ? -.75 : 0) + (g.mv === 'down' ? .7 : 0) + (cpu ? L.filter(q => q !== g && q.at === g.i).length * 1.1 - (g.weak ? .8 : 0) : 0);
    const q = L.reduce((a, g) => how(g) < how(a) ? g : a); if (q !== now) { f.at = q.i; f.dash = 0; }
  }
  /* nearer or further back: in line with whoever he is fighting, and out of everybody else's way */
  lanes() {
    const L = this.left(); for (const f of L) {
      if (f.grip) { if (f.grip.by !== f.i) f.z = this.f[f.grip.by].z; continue; } if (f.halt || LOOSE.has(f.mv) && !f.enter) continue; const g = this.foe(f), d = Math.abs(g.x - f.x); let v = 0; if (g !== f && d < 2.4) v += cl((g.z - f.z) * .14, -.022, .022);
      for (const h of L) if (h !== f && h !== g && h.at !== f.i && Math.abs(h.x - f.x) < 1.25) { const q = f.z - h.z; if (Math.abs(q) < .62) v += (q || f.i - h.i > 0 ? 1 : -1) * .016 * (q < 0 ? -1 : 1) * (1.2 - Math.abs(q)); }
      f.z = cl(f.z + cl(v, -.024, .024), BACK, FRONT);
    }
  }
  step(inp) {
    this.t++; if (this.t === 40) this.emit('intro'); if (this.phase === 'intro' && this.t > INTRO) { this.phase = 'fight'; this.emit('go'); } const on = this.phase === 'fight';
    if (on) this.buzz(); const L = this.left();
    for (const f of L) { const u = f.enter || this.phase === 'intro' ? NONE() : inp[f.i] || NONE(); if (u.T && !f.grip) this.aim(f, 1); else if (!f.grip) this.aim(f); this.cur = f; this.toss = f.grip; this.stop = f.halt; f.u = u; this.take(f, u); if (!f.grip && this.stop !== f.halt) this.settle(f, this.foe(f)); }
    this.stop = 0; this.toss = null; this.lanes();
    for (const P of [...this.grips]) { const f = this.f[P.by], g = this.f[P.g]; if (f.halt > 0) { f.halt--; g.halt = f.halt; continue; } const weak = g.weak; this.cur = f; this.toss = P; f.at = g.i; g.at = f.i; g.inv = Math.max(g.inv, 2); g.from = f.i; this.throwing(); f.inv = Math.max(f.inv, this.toss ? 2 : 8); this.settle(f, g); if (this.toss !== P) this.thrown(P, f, g, weak); }
    this.toss = null; for (const f of L) { if (f.grip || f.out) continue; if (f.halt > 0) { f.halt--; continue; } this.cur = f; this.stop = 0; const g = this.foe(f); if (f.fling) f.push = f.fling * 17; if (f.inv && f.enter) f.inv = 9; this.tick(f, on || this.phase === 'over' ? { ...f.u, block: f.gd } : NONE()); if (f.enter && f.mv !== 'air') { f.enter = 0; f.inv = 14; } if (f.fling && !(f.mv === 'down' && f.air)) f.fling = 0;
      if (this.toss) { const P = this.toss, by = this.f[P.by], h = this.foe(by); P.g = h.i; by.grip = h.grip = P; this.grips.push(P); this.settle(by, h); this.toss = null; } else this.settle(f, this.foe(f)); }
    for (const f of L) { if (f.hp <= 1 && !f.weak) { f.weak = 1; f.hp = 1; this.emit('weak', { i: f.i, x: f.x }); } f.hp = Math.max(1, f.hp); if (this.line.length && this.t - f.hurt > 200 && f.hp < REST && f.mv !== 'down') { f.hp += .04; if (f.hp > 14) f.weak = 0; } }
    for (const f of this.f) if (f.on && f.out) this.fall(f); roll(this); this.apart(); this.stop = 0;
  }
  /* the moment a blow lands belongs to the two it is between */
  settle(f, g) { if (this.stop > 0) f.halt = g.halt = Math.max(1, this.stop); this.stop = 0; }
  buzz() {
    const L = this.left(); if (this.line.length) { if (L.length >= MOST) this.bell = Math.max(this.bell, this.t + 180); else if (L.length < 2) this.bell = Math.min(this.bell, this.t + 45); if (this.t >= this.bell && this.art[this.line[0]]) { this.enter(); this.bell = this.t + EVERY; } }
    else if (L.length < 2 && this.phase === 'fight') { this.phase = 'over'; this.win = L[0].i; this.end = this.t; this.emit('over', { w: this.win, how: 'last', x: L[0].x }); }
  }
  /* seconds until the next one, or 0 when nobody is waiting */
  wait4() { return this.line.length ? Math.max(1, Math.ceil((this.bell - this.t) / 60)) : 0; }
  over() { }
  /* whoever is in the way of it gets it, not only the one it was meant for */
  strike(f, g, m) {
    const can = h => h !== f && !h.inv && !h.enter && Math.abs(h.z - f.z) <= LINE && (h.x - f.x) * f.d > 0 && (h.x - f.x) * f.d <= m.reach + .14 && (h.mv !== 'down' || h.air); if (!can(g)) { g = this.left().find(can); if (!g) return; } const was = g.hp, weak = g.weak, at = f.at; f.at = g.i; if (!g.combo || this.foe(g) === f) g.at = f.i; else if (g.mv !== 'hit') g.at = f.i;
    const had = f.hits; super.strike(f, g, m); if (f.hits === had) { if (g !== this.f[at] && this.f[at]?.on) f.at = at; return; } g.hurt = this.t; g.from = f.i; g.at = f.i; g.keep = 0; if (weak && !this.toss && (this.big(f, m) || g.mv === 'down' || f.mod?.end)) this.send(g, f.d); else if (g.hp < was - 8) g.keep = 0;
  }
  grab(f, g, sure) { if (Math.abs(f.z - g.z) > LINE + .06 || g.enter || g.grip || g.out) return false; if (sure) f.at = g.i; const ok = super.grab(f, g, sure); if (ok) { g.at = f.i; f.at = g.i; } return ok; }
  /* weak, and hit properly: he goes the length of the street, and over the end of it */
  send(g, d) { this.go(g, 'down', 1); g.air = 9; g.up = Math.max(.2, g.up); g.vy = .078; g.push = d * 17; g.fling = d; this.emit('sent', { i: g.i, x: g.x, d, by: g.from }); }
  /* a throw has ended, one way or another */
  thrown(P, f, g, weak) {
    this.grips = this.grips.filter(q => q !== P); f.grip = g.grip = null; f.inv = 10; g.inv = Math.min(g.inv, 1); g.hurt = this.t; if (g.mv !== 'down') return; g.hp = Math.max(1, g.hp); const d = P.k === 'tossu' ? f.d : sgn((g.x - f.x) || f.d), end = g.x * d;
    if (weak) this.send(g, d); else if (P.k !== 'tossd' && end > EDGE - NEARLY && g.hp <= GRIP) this.tip(g, d);
  }
  tips(g, end) { if (g.out || g.enter) return true; if (g.fling === end || g.hp <= OVER) { this.tip(g, end); return true; } return false; }
  /* over the rails */
  tip(g, d) { g.out = d; g.fling = 0; g.outT = 0; g.halt = 0; const by = this.f[g.from]; if (by && by !== g) { by.outs++; by.hp = Math.min(100, by.hp + PRIZE); by.weak = 0; } const up = g.up; this.go(g, 'down', 2); g.air = 1; g.up = Math.max(up, .55); g.vy = .1; g.place = this.left().length + this.line.length + 1; this.emit('out', { i: g.i, by: g.from, place: g.place, x: g.x, d }); }
  fall(f) { const m = this.m2(f, 'down'); f.outT++; if (f.outT < 9) f.x += f.out * .035; else f.x += f.out * (f.up > 0 ? .062 : 0); f.up += f.vy; f.vy -= .0052; f.p = Math.min(m.land - 1, f.p + .16); if (f.up <= 0 && f.outT > 10) { if (!f.down) { f.down = 1; this.emit('thud', { x: f.x, i: f.i }); } f.up = 0; f.vy = 0; f.p = Math.min(m.lie, m.land + (f.outT - 40) * .3); if (f.outT > 120) f.on = 0; } }
  apart() {
    const L = this.left(); for (const f of L) if (f.shove) { const s = cl(f.shove * .4, -.1, .1); f.x += s; f.shove -= s; if (Math.abs(f.shove) < .005) f.shove = 0; } for (const f of L) if (!f.grip && !f.enter) { this.cur = f; } this.rails();
    const over = f => (f.mv === 'air' || f.mv === 'airkick') && f.up > .5, solid = f => !f.out && !f.enter && !f.grip && f.mv !== 'down' && !over(f); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (!solid(a) || !solid(b) || Math.abs(a.z - b.z) > .3) continue; const [l, r] = a.x < b.x || a.x === b.x && a.d > 0 ? [a, b] : [b, a], d = r.x - l.x; if (d < NEAR) { const q = Math.min((NEAR - d) / 2, .05); l.x -= q; r.x += q; } }
    for (const f of L) if (!f.out && !f.enter) f.x = cl(f.x, -EDGE, EDGE);
  }
}
/* the computer in a rumble: the same fighter, who also knows where the rails are */
export class Rumbler extends Brain {
  think(s) {
    const f = s.f[this.i]; if (!f?.on || f.out || f.enter) return NONE(); s.cur = f; s.toss = f.grip; const g = s.foe(f), u = super.think(s); s.toss = null; if (f.grip || g === f || s.phase !== 'fight') return u; const d = Math.abs(g.x - f.x), to = s.side(f), r = () => s.rnd(), end = g.x < 0 ? -1 : 1, free = FREE.has(f.mv);
    if (free && d < 1.15 && Math.abs(f.z - g.z) < LINE && FREE.has(g.mv) && (g.weak || g.hp < GRIP && Math.abs(g.x) > 1.2) && r() < .012 + this.l * .05) { const q = NONE(); q.G = 1; q.x = end; return q; }
    if (free && f.hp < 35 && Math.abs(f.x) > EDGE - .9 && f.x * to < 0 && d < 1.6 && r() < .02 + this.l * .03) { const q = NONE(); q.y = 1; q.x = to; return q; }
    /* somebody else has got them: wait for a turn */
    if (free && d < 1.7 && g.at !== f.i && s.left().some(h => h !== f && h.at === g.i && s.foe(g) === h && Math.abs(h.x - g.x) < d) && r() > .25 + this.l * .3) { u.L = u.H = u.G = 0; u.x = d < 1.4 ? -to * .9 : 0; }
    return u;
  }
}
