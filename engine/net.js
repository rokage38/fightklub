/* One round between two devices. Only button presses go down the line: both play the same fight from sim.js, one step of a 60th at a time.
   Nobody waits for the other man's buttons. Until they arrive he is taken to be holding what he last held, and if that was wrong the fight goes back to that step and is played again up to now, all before the next picture.
   No page and no connection in here, so it also runs in Node (tools/online.mjs).
   A step's number is the same on both sides. Your own buttons count a few steps after you press them (delay), which gives them time to get there. */
import { NONE } from './sim.js';

export const MOST = 9, AHEAD = 18;      // how many steps the fight may run on without hearing from him
const KEEP = 64, SAME = 60, NEUTRAL = 0;      // SAME: how often both compare notes
const BITS = ['block', 'L', 'H', 'G', 'S', 'X', 'C'];
export const pack = u => (u.x > .2 ? 1 : u.x < -.2 ? 2 : 0) | (u.y > .3 ? 4 : u.y < -.3 ? 8 : 0) | BITS.reduce((a, k, i) => a | (u[k] ? 16 << i : 0), 0);
export const unpack = b => { const u = NONE(); u.x = b & 1 ? 1 : b & 2 ? -1 : 0; u.y = b & 4 ? 1 : b & 8 ? -1 : 0; BITS.forEach((k, i) => { u[k] = b & 16 << i ? 1 : 0; }); return u; };
const HELD = 31;      // what somebody goes on holding: a direction and the guard. A punch is one step long

/* everything about a fight that changes, each thing copied once.
   The drawings do not change, and what a move is like (mod) and where a held man is (toss.o) are replaced and never altered */
const LEAVE = new Set(['art', 'wait', 'ev']), SHARED = new Set(['mod', 'o']);
function copy(v, seen) {
  if (v === null || typeof v !== 'object') return v; let c = seen.get(v); if (c) return c; c = Array.isArray(v) ? [] : {}; seen.set(v, c); for (const k in v) c[k] = SHARED.has(k) ? v[k] : copy(v[k], seen); return c;
}
export function keep(s) { const seen = new Map(), r = {}; for (const k of Object.keys(s)) if (!LEAVE.has(k)) r[k] = copy(s[k], seen); return r; }
export function put(s, k) { const c = keep(k); for (const q of Object.keys(s)) if (!(q in c) && !LEAVE.has(q)) delete s[q]; Object.assign(s, c); s.ev = []; }
/* the same number on both sides, or they are not watching the same fight */
export function mark(k) {
  let h = 2166136261; const add = v => { const t = String(v); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); };
  for (const v of [k.t, k.phase, k.stop, k.clock, k.win, k.note, k.bad, k.toss?.t, k.show?.t, k.show?.by, k.face?.t, k.face?.pick.join()]) add(v); for (const f of k.f) for (const v of [f.mv, f.p, f.x, f.d, f.hp, f.up, f.pw, f.pow, f.str, f.combo, f.push, f.wall, f.ch, f.guess, f.sp, f.pose, f.picks, f.hard, f.lock?.t, f.lock?.pick.join()]) add(v); if (k.cup) for (const v of [JSON.stringify(k.cup), k.old.map(f => [f.bet, f.past, f.right, f.outs]).join()]) add(v); if (k.tag) add(k.f.map(f => [f.bench, f.med, f.call, f.want]).join()); return h >>> 0;
}
/* slow motion, from the fight itself, so both sides slow down at the same step */
export function pace(s, slam) {
  if (s.phase === 'finish' && s.pt < 21 || s.phase === 'over' && s.t - s.end < 21) return .33; if (s.t < s.slow) return s.slower;
  if (s.toss && slam) { const d = s.toss.t - slam(s.toss); if (d > -3 && d < 6) return .45; } return 1;
}
/* what decides the round is only acted on once it can't be taken back. So are the big things he does himself (HIS): they rest on a button of his that has not come yet */
const SURE = new Set(['go', 'finish', 'fin', 'over', 'ready', 'away', 'duel', 'faced', 'bracket']), HIS = new Set(['power', 'special', 'face', 'early', 'picked', 'note', 'wait', 'coded', 'burst', 'harder']);

export class Session {
  /* me: 0 left, 1 right. n: which round, so a late packet from the one before is not taken for this one. send: puts a packet on the line, and says if there is a new press in it. hear: something happened in the fight */
  constructor(sim, { me, n, delay = 2, send, hear }) {
    Object.assign(this, { sim, me, n, delay, send, hear }); this.t = 0; this.mine = Array(delay).fill(NEUTRAL); this.his = []; this.got = 0; this.acked = 0; this.used = []; this.old = []; this.evs = []; this.sure = 0; this.played = [];
    this.err = [0, 0]; this.marks = {}; this.theirs = {}; this.split = false; this.lead = 0; this.hisT = 0; this.stats = { undone: 0, deepest: 0, waits: 0, steps: 0 };
  }
  held(e) { return SURE.has(e.k) || HIS.has(e.k) && e.i !== this.me; }
  buttons(t) { const his = t < this.got ? this.his[t] : this.got ? this.his[this.got - 1] & HELD : NEUTRAL; this.used[t] = his; const a = unpack(this.mine[t] ?? NEUTRAL), b = unpack(his); return this.me ? [b, a] : [a, b]; }
  one(t) { const s = this.sim; this.old[t] = keep(s); delete this.old[t - KEEP]; for (const f of s.f) { f.x0 = f.x; f.up0 = f.up; } s.step(this.buttons(t)); this.evs[t] = s.ev; s.ev = []; }
  /* waiting for him: he is too far behind to go on */
  get stuck() { return this.t - this.got >= AHEAD; }
  /* a special has landed for certain, on both sides */
  firm(show) { return this.sure >= show.at; }
  /* a step forward. press(): my buttons now, asked for only when there is a step to use them on */
  step(press) {
    this.fix(); if (this.stuck) { this.stats.waits++; this.tell(); return false; }
    this.mine[this.t + this.delay] = pack(press()); this.one(this.t); this.play(this.t); this.t++; this.stats.steps++; for (const i of [0, 1]) this.err[i] = Math.abs(this.err[i]) < .004 ? 0 : this.err[i] * .72; this.settle(); this.tell(); return true;
  }
  /* his buttons have come and were not what we thought: back, and again */
  fix() {
    const from = this.wrong; this.wrong = undefined; if (from === undefined || from >= this.t) return; const s = this.sim, was = s.f.map(f => f.x); put(s, this.old[from]);
    for (let t = from; t < this.t; t++) this.one(t); this.stats.undone++; this.stats.deepest = Math.max(this.stats.deepest, this.t - from);
    /* he is drawn where he was and slides to where he should be */
    s.f.forEach((f, i) => { const d = was[i] - f.x; this.err[i] = Math.abs(d) > .9 ? 0 : this.err[i] + d; });
    const late = this.played.filter(p => p.t >= from); this.played = this.played.filter(p => p.t < from); for (let t = from; t < this.t; t++) this.play(t, late);
  }
  /* sounds and sparks, each once: one that has only moved by a few steps has already been heard */
  play(t, late = []) {
    for (const e of this.evs[t]) { if (this.held(e)) continue; const id = `${e.k} ${e.i ?? ''} ${e.n ?? ''}`, j = late.findIndex(p => p.id === id && Math.abs(p.t - t) < 10); if (j >= 0) late.splice(j, 1); else this.hear(e); this.played.push({ id, t }); }
    if (this.played.length > 80) this.played.splice(0, 40);
  }
  /* steps nothing can change any more. end: how things stood when the round was decided */
  settle() {
    while (this.sure < Math.min(this.got, this.t)) {
      const t = this.sure; if (this.wrong !== undefined && this.wrong <= t) break; for (const e of this.evs[t]) if (this.held(e)) { if (e.k === 'over' || e.k === 'fin') this.end ||= this.old[t]; this.hear(e); } this.evs[t] = null; this.sure++;
      if (t % SAME === 0) { this.marks[t] = mark(this.old[t]) & 65535; this.compare(t); }
    }
  }
  compare(t) { if (this.marks[t] !== undefined && this.theirs[t] !== undefined && this.marks[t] !== this.theirs[t]) this.split = true; }
  /* everything he has not said he has, every time, so a lost packet is made good by the next */
  tell() {
    const from = this.acked, n = Math.min(120, this.mine.length - from), b = new ArrayBuffer(21 + n * 2), d = new DataView(b), at = Math.floor((this.sure - 1) / SAME) * SAME;
    d.setUint8(0, 1); d.setUint8(1, this.n & 255); d.setUint32(2, this.t); d.setUint32(6, this.got); d.setUint32(10, from); d.setUint32(14, this.marks[at] === undefined ? 0 : at); d.setUint16(18, this.marks[at] || 0); d.setUint8(20, n); for (let i = 0; i < n; i++) d.setUint16(21 + i * 2, this.mine[from + i]); { const l = this.mine.length; this.send(b, l < 2 || this.mine[l - 1] !== this.mine[l - 2]); }
  }
  /* away: how many steps old it is, about */
  take(b, away = 0) {
    const d = new DataView(b); if (b.byteLength < 21 || d.getUint8(0) !== 1 || d.getUint8(1) !== (this.n & 255)) return; const t = d.getUint32(2), from = d.getUint32(10), n = d.getUint8(20), at = d.getUint32(14); if (b.byteLength !== 21 + n * 2) return;
    this.acked = Math.max(this.acked, Math.min(d.getUint32(6), this.mine.length)); if (from > this.got) return;
    for (let i = this.got - from; i < n; i++) { const v = d.getUint16(21 + i * 2), q = this.got++; this.his[q] = v; if (q < this.t && this.used[q] !== v && this.wrong === undefined) this.wrong = q; }
    if (at) { this.theirs[at] = d.getUint16(18); this.compare(at); }
    if (t >= this.hisT) { this.hisT = t; this.lead += (this.t - (t + away) - this.lead) * .08; }
  }
  /* whoever is ahead goes a little slower until they are level. Too little to feel */
  get rate() { return this.lead > .75 ? 1 - Math.min(.12, this.lead * .03) : 1; }
}
/* how long to hold his own buttons back, from the time there and back in ms */
export const delayFor = ms => Math.max(2, Math.min(3, Math.round(ms / 50)), Math.min(MOST, Math.ceil(ms / 33.3) - AHEAD + 8));      // no more than three on an ordinary line: a late punch is felt more than a correction is seen. On a very long one, as much as it takes not to stand still
