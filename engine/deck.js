/* The cards: the other way of getting better, one thing at a time. Win a fight, pick one of three, and it is up on the screen in the next one. Do it often enough in real fights and it is his for good. No page in here, so it also runs in Node (tools/deck.mjs). What it looks like is in hand.js.
   A card is a combo, a power-up or a skill set from world/skills.js. What somebody could always do is a card as well, and he has it from the start. The rating is nothing but how many he has won.
   It answers to the same names as Rating (rating.js), so whoever asks for a rating or a kit doesn't have to know which of the two it is. */
import { STYLES } from '../world/skills.js';
import { CARDS, does, LEAST, MOST, ownPower, Rating, skills, tidy, two } from './rating.js';
import { named } from './combos.js';
import { FIGHTERS } from '../world/world.js';
const KEY = 'fkcards', DOES = { launch: 'Knocks them up in the air', floor: 'Puts them on the floor', push: 'Shoves them right back', stun: 'Leaves them seeing stars', pull: 'Drags them in close' };
/* how often it has to come off before it is his */
export const NEED = { c: 3, p: 2, s: 2 };
export const HOW = { c: 'Land it 3 times', p: 'Set it off 2 times', s: 'Win 2 rounds with it' };
const POSE = ['', 'cross', 'toss', 'block', 'low', 'lunge'], KIND = { c: 'MOVE', p: 'POWER-UP', s: 'SKILL SET', f: 'FINISHER' };
const words = (mv, m) => m?.smash ? 'The big one. ' + (DOES[m.end] || '') : DOES[m?.end] || 'One of his own';
/* everything there is for one fighter. k: what it is kept under, t: which kind, i: which one of those in a kit, born: his from the start */
export function cards(id, fin = []) {
  const S = skills(id), P = ownPower(id), c = (t, i, name, text, mv, more) => ({ k: t + i, t, i, kind: KIND[t], name, text, mv, ...more });
  return [...named(id, 1).map(([name, keys, mv, end], i) => c('o', i, name, words(mv, { end }), mv, { t: 'c', kind: KIND.c, keys, born: 1 })), ...S.combos.map((q, i) => c('c', i, q.name, words(q.mv, q.mod), q.mv, { keys: q.str.split(' '), at: q.at })),
    c('p', 0, P.name, does(P), 'roar', { born: 1 }), ...S.powers.map((p, i) => c('p', i + 1, p.name, does(p), 'roar', { at: p.at, colour: p.colour })),
    ...STYLES.map((s, i) => c('s', i, s.name, i ? s.plus : 'His own way of fighting', POSE[i] || 'jab', { minus: s.minus, at: s.at, born: i ? 0 : 1 })), ...fin.map((name, i) => c('f', i + 1, name, 'His ending', i ? 'cross' : 'toss', { born: 1 }))];
}

export class Deck extends Rating {
  /* rnd: only for which three come up, never for anything in a fight */
  constructor(box = globalThis.localStorage, rnd = Math.random) { super(box); this.old = this.all; this.rnd = rnd; let q; try { q = JSON.parse(box[KEY] || 'null'); } catch { /* unreadable: a new start */ } this.all = q?.v === 1 && q.f && typeof q.f === 'object' ? q : { v: 1, f: {} }; }
  save() { try { this.box[KEY] = JSON.stringify(this.all); } catch { /* full, or not allowed here */ } }
  /* own: what he has won. now: the one he is learning, n: how often it has come off. owed: he may pick one. p, s, f: what he has on. Whatever was learnt or opened before there were cards is his already */
  of(id) {
    let q = this.all.f[id]; if (q?.own) return q; q = this.all.f[id] = { own: {}, now: '', n: 0, owed: 1, p: 0, s: 0, f: 0 };
    if (this.old.f?.[id]) { const R = Object.assign(Object.create(Rating.prototype), { box: {}, all: this.old }), r = R.rate(id).r, o = R.of(id); for (const c of cards(id)) if (!c.born && (c.t === 'c' ? o.done[c.name] : c.at <= r)) q.own[c.k] = 1; q.p = o.p | 0; q.s = o.s | 0; q.f = o.f | 0; }
    return q;
  }
  has1(id, c) { return !!c.born || !!this.of(id).own[c.k]; }
  has() { return true; }
  left(id) { const q = this.of(id); return cards(id).filter(c => !c.born && !q.own[c.k]); }
  won(id) { return CARDS - this.left(id).length; }
  /* how many he has out of how many there are */
  tally(id, fin = []) { const l = cards(id, fin); return [l.filter(c => this.has1(id, c)).length, l.length]; }
  rate(id) { const w = this.won(id); return { r: LEAST + Math.round((MOST - LEAST) * w / CARDS), q: w / CARDS, left: 0 }; }
  /* the one he is learning, how often it has come off and how often it has to */
  now(id) { const q = this.of(id), c = q.now && cards(id).find(c => c.k === q.now); return c ? { c, n: q.n, need: NEED[c.t] } : null; }
  due(id) { const q = this.of(id); return !q.now && !!q.owed && this.left(id).length > 0; }
  /* the three he can choose from. The same three until he has: the ones that are easier to do come up sooner, and there is always a move among them while there are any left */
  offer(id) {
    const q = this.of(id), L = this.left(id), was = (q.offer || []).map(k => L.find(c => c.k === k)).filter(Boolean); if (was.length && was.length === Math.min(3, L.length)) return was;
    const l = L.map(c => [c.at + this.rnd() * 16, c]).sort((a, b) => a[0] - b[0]).map(a => a[1]), out = l.slice(0, 3); if (l.length > 3 && !out.some(c => c.t === 'c')) { const m = l.find(c => c.t === 'c'); if (m) out[2] = m; } out.sort((a, b) => 'cps'.indexOf(a.t) - 'cps'.indexOf(b.t)); q.offer = out.map(c => c.k); this.save(); return out;
  }
  take(id, k) { const q = this.of(id); if (!this.offer(id).some(c => c.k === k)) return false; Object.assign(q, { now: k, n: 0, owed: 0, offer: null }); this.save(); return true; }
  /* he doesn't get on with it: three others, and what he had of this one is gone */
  swap(id) { const q = this.of(id), k = q.now; if (!k) return; Object.assign(q, { now: '', n: 0, owed: 1, offer: null }); const l = this.offer(id), o = this.left(id).find(c => c.k !== k && !l.includes(c)); if (o) q.offer = l.map(c => c.k === k ? o.k : c.k); this.save(); }
  win(id) { const q = this.of(id); if (!q.now) q.owed = 1; this.save(); }
  /* it has come off in a fight. t: which kind of thing, name: for a combo. Says how far he is, and with done what he was rated and is now */
  did(id, t, name) {
    const N = this.now(id), q = this.of(id); if (!N || N.c.t !== t || t === 'c' && N.c.name !== name) return null; const was = this.rate(id).r; q.n++; const done = q.n >= N.need; if (done) { q.own[N.c.k] = 1; if (t !== 'c') q[t] = N.c.i; q.now = ''; q.n = 0; } this.save(); return { id, c: N.c, n: done ? N.need : q.n, need: N.need, done, was, now: this.rate(id).r };
  }
  /* what he goes in with. The one he is learning is on, whatever else he had chosen */
  kit(id) { const q = this.of(id), N = this.now(id)?.c, S = skills(id), on = (t, v) => N?.t === t ? N.i : v && (t === 'f' ? two(id) : q.own[t + v]) ? v : 0; return tidy({ id, d: 1, b: this.rate(id).r, p: on('p', q.p), s: on('s', q.s), f: on('f', q.f), c: S.combos.reduce((m, c, i) => m | (q.own['c' + i] || q.now === 'c' + i ? 1 << i : 0), 0) }); }
  get kits() { return FIGHTERS.filter(f => !f.hidden && !f.shut && skills(f.id).combos.length).map(f => this.kit(f.id)); }
  /* for the training screen: he can practise what he has, and what he is learning */
  combos(id) { const q = this.of(id); return cards(id).filter(c => c.t === 'c').map(c => ({ name: c.name, keys: c.keys, at: c.at || LEAST, fresh: !c.born, open: this.has1(id, c) || q.now === c.k, done: this.has1(id, c), now: q.now === c.k })); }
  /* nothing is learnt in training, and nothing counts but cards */
  add() { return null; }
  learn() { return null; }
}
