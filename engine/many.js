/* One Rumble on several devices. Whoever opened it plays the real one (Host): nobody is ever waited for. Every step he puts together what everybody is pressing and sends that row round.
   Everybody else (Guest) plays the same rows, and runs a little ahead of them with their own buttons so that a press is seen at once. When the rows say something else, it goes back and plays those steps again, as in net.js.
   Somebody whose line is slow is only late themselves. Somebody who has gone quiet is played by the computer until they are back, and then all the rows they missed are played through in one go.
   No page and no connection in here, so it also runs in Node (tools/many.mjs). */
import { keep, mark, pack, unpack, Session } from './net.js';
const HELD = 31, LOST = 2500, AHEAD = 24, LEAD = 17, EVERY = 60, HEAD = 20, ROOM = 1080;
const row = (d, at, n) => { const r = new Uint16Array(n); for (let i = 0; i < n; i++) r[i] = d.getUint16(at + i * 2); return r; };

export class Host {
  /* me: which one I am. brains: the computer, one for everybody in the line, for whoever has no player or has lost them. n: which Rumble. now: a clock in ms */
  constructor(sim, { me, brains, n, hear, now = () => performance.now() }) { Object.assign(this, { sim, me, brains, n, hear, now }); this.t = 0; this.log = []; this.seats = new Map(); this.note = [0, 0]; this.err = Array(brains.length).fill(0); this.rate = 1; }
  /* send: puts a packet on the line to him */
  seat(i, send) { this.seats.set(i, { send, in: new Map(), have: this.from ?? 0, last: 0, owe: 0, ack: 0, heard: -1e9 }); }
  /* g: a guest's Rumble, whose host has gone. It goes on from the last row that came. hold: the players who are on their way over from him, who get so many ms to do it */
  static heir(g, { brains, hold = [], ms = 8000 }) { g.cut(g.got); const h = new Host(g.sim, { me: g.me, brains, n: g.n, hear: g.heard, now: g.clock }); h.log = g.log.slice(0, g.got); h.t = h.from = g.got; h.late = hold; h.until = h.now() + ms; return h; }
  there(g) { return this.now() - g.heard < LOST; }
  press(i, own) {
    if (i === this.me) return pack(own); const g = this.seats.get(i); if (!g || !this.there(g)) { const s = Object.create(this.sim); s.rnd = Math.random; if (g) g.owe = 0; return pack(this.brains[i].think(s)); }
    let v = g.in.get(this.t); g.in.delete(this.t); if (v === undefined) v = g.last & HELD; else g.last = v; v |= g.owe; g.owe = 0; return v;
  }
  step(press) {
    if (this.late) { if (this.now() < this.until && this.late.some(i => !this.seats.has(i))) { press(); return false; } this.late = null; }
    const s = this.sim, r = new Uint16Array(this.brains.length), own = press(); for (let i = 0; i < (s.old || s.f).length; i++) r[i] = this.press(i, own); if (this.t % EVERY === 0) this.note = [this.t, mark(s) & 65535];
    for (const f of s.f) { f.x0 = f.x; f.up0 = f.up; } s.step(Array.from(r, unpack)); this.log.push(r); this.t++; const ev = s.ev; s.ev = []; for (const e of ev) this.hear(e); if (this.t % 2) this.tell(); return true;
  }
  /* every row he has not said he has, so a lost packet is made good by the next. slack: how many steps too early his buttons get here */
  tell() {
    const all = this.brains.length, most = Math.min(200, ROOM / (all * 2) | 0); for (const g of this.seats.values()) {
      const n = Math.min(most, this.t - g.ack), b = new ArrayBuffer(HEAD + n * all * 2), d = new DataView(b); d.setUint8(0, 1); d.setUint8(1, this.n & 255); d.setUint32(2, this.t); d.setUint32(6, g.ack); d.setUint8(10, n); d.setUint8(11, all); d.setInt16(12, Math.max(-999, Math.min(999, g.have - this.t))); d.setUint32(14, this.note[0]); d.setUint16(18, this.note[1]);
      for (let k = 0; k < n; k++) for (let i = 0; i < all; i++) d.setUint16(HEAD + (k * all + i) * 2, this.log[g.ack + k][i]); g.send(b);
    }
  }
  take(i, b) {
    const g = this.seats.get(i), d = new DataView(b); if (!g || b.byteLength < 11 || d.getUint8(0) !== 1 || d.getUint8(1) !== (this.n & 255)) return; const from = d.getUint32(6), n = d.getUint8(10); if (b.byteLength !== 11 + n * 2) return; g.heard = this.now(); { const had = d.getUint32(2); /* one that got lost on the way here can be older. Thirty in a row are not: they went back a little when the host changed, and are waiting for a row that was never sent again */ g.low = had < g.ack ? (g.low || 0) + 1 : 0; g.ack = Math.min(this.t, g.low > 30 ? had : Math.max(g.ack, had)); }
    /* too late for the step it was meant for: a punch still counts, in the next one */
    for (let k = Math.max(0, g.have - from); k < n; k++) { const q = from + k, v = d.getUint16(11 + k * 2) & 2047; if (q < this.t) { g.owe |= v & ~HELD; g.last = v; } else if (q < this.t + 200) g.in.set(q, v); g.have = q + 1; }
  }
}

export class Guest extends Session {
  constructor(sim, { me, all, n, send, hear, again, now = () => performance.now() }) { super(sim, { me, n, delay: 2, send, hear: e => { if (!this.mute && (!this.skip || ['out', 'over', 'duel', 'fin', 'bracket'].includes(e.k))) hear(e); } }); this.heard = hear; this.clock = now; this.fresh = now(); this.all = all; this.again = again; this.err = Array(all).fill(0); this.log = []; this.slack = 2; this.have = 0; this.carry = 0; this.since = 0; this.skip = false; }
  buttons(t) {
    let r = this.log[t]; if (!r) { const b = this.log[this.got - 1]; r = new Uint16Array(this.all); if (b) for (let i = 0; i < this.all; i++) r[i] = b[i] & HELD; r[this.me] = this.mine[t] ?? (this.mine.at(-1) & HELD); } this.used[t] = r; return Array.from(r, unpack);
  }
  get stuck() { return this.t - this.got >= AHEAD; }
  fix() { super.fix(); for (let i = 0; i < this.err.length; i++) if (!(Math.abs(this.err[i]) < 2)) this.err[i] = 0; }
  /* it has gone wrong here somehow: from the start again, through every row there has been. again: gives a new one just like the first */
  mend() { const s = this.again(), log = this.log.slice(0, this.got); this.split = false; this.wrong = undefined; for (const k of ['old', 'evs', 'used', 'played']) this[k] = []; this.theirs = {}; this.marks = {}; for (const k of Object.keys(this.sim)) if (k !== 'art') delete this.sim[k]; Object.assign(this.sim, s); const t = this.t; this.sure = this.t = 0; this.skip = true; while (this.t < log.length) { this.one(this.t++); this.settle(); } this.skip = false; this.t = Math.max(this.t, 0); while (this.mine.length < t + this.delay) this.mine.push(0); this.stats.mended = (this.stats.mended || 0) + 1; }
  /* somebody else is the host now, and goes on from there. Anything the old one sent after that never happened */
  cut(from) { this.log.length = this.got = Math.min(this.got, from); this.have = this.got; this.mute = true; this.mend(); this.mute = false; this.stats.mended--; this.mine.length = Math.min(this.mine.length, this.t + this.delay); this.err.fill(0); this.slack = 2; this.since = 0; this.fresh = this.clock(); }
  step(press) {
    if (this.split && this.again && !this.stats.mended) this.mend(); if (!this.got) { this.tell(true); return false; } this.fix();
    /* he was away: everything he missed, without the noise of it */
    if (this.got - this.t > 10) { this.skip = true; for (let k = 0; this.t < this.got - 2 && k < 260; k++) { this.one(this.t++); this.settle(); } this.skip = false; this.err.fill(0); while (this.mine.length < this.t + this.delay) this.mine.push(0); }
    if (this.stuck) { this.stats.waits++; this.tell(); return false; } const v = pack(press()) | this.carry, q = this.t + this.delay; if (this.mine.length <= q) { while (this.mine.length < q) this.mine.push((this.mine.at(-1) || 0) & HELD); this.mine.push(v); this.carry = 0; } else this.carry = v & ~HELD;
    this.one(this.t); this.play(this.t); this.t++; this.stats.steps++; for (let i = 0; i < this.err.length; i++) this.err[i] = Math.abs(this.err[i]) < .004 ? 0 : this.err[i] * .72; this.settle(); this.tell(); return true;
  }
  tell() {
    const l = this.mine.length, from = Math.max(this.have, l - 60, 0), n = Math.max(0, l - from), b = new ArrayBuffer(11 + n * 2), d = new DataView(b); d.setUint8(0, 1); d.setUint8(1, this.n & 255); d.setUint32(2, this.got); d.setUint32(6, from); d.setUint8(10, n); for (let i = 0; i < n; i++) d.setUint16(11 + i * 2, this.mine[from + i]); this.send(b, l < 2 || this.mine[l - 1] !== this.mine[l - 2]);
  }
  take(b) {
    const d = new DataView(b); if (b.byteLength < HEAD || d.getUint8(0) !== 1 || d.getUint8(1) !== (this.n & 255) || d.getUint8(11) !== this.all) return; this.fresh = this.clock(); const from = d.getUint32(6), n = d.getUint8(10), at = d.getUint32(14), slack = d.getInt16(12); if (b.byteLength !== HEAD + n * this.all * 2) return;
    if (from <= this.got) for (let k = this.got - from; k < n; k++) { const r = row(d, HEAD + k * this.all * 2, this.all), q = this.got++; this.log[q] = r; if (q < this.t && this.wrong === undefined && this.used[q]?.some((v, i) => v !== r[i])) this.wrong = q; }
    if (at) { this.theirs[at] = d.getUint16(18); this.compare(at); } if (slack > -900) this.have = Math.max(this.have, d.getUint32(2) + slack); this.slack += (slack - this.slack) * .25; this.since++;
    /* he runs as far ahead as it takes for his buttons to be there in time, up to a point. Past that they count a little later */
    if (this.since > 20 && this.slack < .5 && this.t - this.got >= LEAD) { this.delay = Math.min(24, this.delay + 1 + (this.slack < -4 ? 2 : 0)); this.since = 0; } else if (this.since > 40 && this.slack > 6 && this.delay > 2) { this.delay--; this.since = 0; }
  }
  get rate() { const s = this.slack; return s < 1.5 && this.t - this.got < LEAD ? 1 + Math.min(.2, (1.5 - s) * .03) : s > 5 ? 1 - Math.min(.12, (s - 4) * .02) : 1; }
}
export { keep };
