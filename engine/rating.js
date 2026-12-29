/* Ratings: how good somebody has got with each fighter on this device, what that opens, and what he goes into a fight with. No page in here, so it also runs in Node (tools/ratings.mjs).
   What he goes in with is a kit, plain numbers that can be sent to the other device: id who, b his rating, p which power (0 is his own), s which skill set, f which finisher (0: both, he picks in the fight. 1, 2: only that one), c which of the new combos he has learnt, a bit for each.
   wear() puts kits on. Nobody ever fights himself, so it changes the tables the fight reads by name (POWERS, MIGHT and so on) and not the fight. Both devices have to wear the same ones before a round starts. */
import { SKILLS, STEPS, STYLES } from '../world/skills.js';
import { FIGHTERS } from '../world/world.js';
import { GIVE, HOLDS, MIGHT, PACES, POWERS, REACH, SHARP, TAKE, FILLS } from './sim.js';
import { learnt, named } from './combos.js';
import { ALT, CALL, CALL2 } from './call.js';
export const LEAST = 60, MOST = 99, BOOST = .1, REPS = 3;      // BOOST: how much harder a 99 hits than a 60. REPS: how often a combo has to land in training
/* CARDS: how many there are to win with each fighter, when they are won one at a time (deck.js). d: 1 in a kit means that he plays that way, and may have one more on than his rating says, the one he is learning */
export const CARDS = 11;
const KEY = 'fkrate', IDS = new Set(FIGHTERS.map(f => f.id)), WAS = { power: { ...POWERS }, might: { ...MIGHT }, call: { ...CALL }, call2: { ...CALL2 } };
export const none = { powers: [], combos: [] }, skills = id => SKILLS[id] || none;
/* what it takes to get from one rating to the next: one good fight at the start, four or five near the top */
const step = r => 60 + (r - LEAST) * 6, at = r => { let n = 0; for (let k = LEAST; k < r; k++) n += step(k); return n; }, TOP = at(MOST);
export const rate = xp => { let r = LEAST; while (r < MOST && xp >= step(r)) xp -= step(r++); return { r, q: r === MOST ? 1 : xp / step(r), left: r === MOST ? 0 : step(r) - xp }; };
/* what fighting is worth. The computer by how good it is, and somebody real the most, win or lose */
export const WORTH = { easy: [40, 20], normal: [60, 25], hard: [90, 35], net: [100, 50], story: [60, 20], two: [25, 25] }, LESSON = 12, LEARN = 40, NEW = 60;
export const worth = (kind, won, { combos = 0, fin = 0 } = {}) => WORTH[kind][won ? 0 : 1] + Math.min(10, combos * 2) + (fin ? 10 : 0);
export const brawl = (outs, won) => 20 + Math.min(5, outs) * 12 + (won ? 40 : 0);
/* everything there is to open, in order: [rating, what kind, name] */
export const road = id => [...skills(id).powers.map(p => [p.at, 'POWER-UP', p.name]), ...skills(id).combos.map(c => [c.at, 'COMBO', c.name]), ...STYLES.filter(s => s.at > LEAST).map(s => [s.at, 'SKILL SET', s.name])].sort((a, b) => a[0] - b[0]);
/* only what is on the list and has been earned gets through, whatever somebody sends */
export function tidy(k, id = k?.id) {
  if (!IDS.has(id)) return null; const b = Math.max(LEAST, Math.min(MOST, k?.b | 0)), S = skills(id), n = v => Math.max(0, v | 0), p = n(k?.p), s = n(k?.s), f = n(k?.f), bits = n(k?.c), num = (p ? 1 : 0) + (s ? 1 : 0) + S.combos.filter((_, i) => bits & 1 << i).length, deck = k?.d && num <= Math.round((b - LEAST) / (MOST - LEAST) * CARDS) + 1, ok = (q, i) => (deck ? q?.[i] ? 0 : 999 : q?.[i]?.at ?? 999) <= b;
  return { id, b, ...deck ? { d: 1 } : null, p: p && ok(S.powers, p - 1) ? p : 0, s: ok(STYLES, s) ? s : 0, f: f < 3 && WAS.call2[id] ? f : 0, c: S.combos.reduce((m, c, i) => m | (deck || c.at <= b ? n(k?.c) & 1 << i : 0), 0) };
}
/* kits: a list, or nothing for everybody as they come. boost: whether a rating makes him stronger */
export function wear(kits = [], boost = true) {
  for (const id of IDS) { POWERS[id] = WAS.power[id]; MIGHT[id] = WAS.might[id]; CALL[id] = WAS.call[id]; if (WAS.call2[id]) CALL2[id] = WAS.call2[id]; for (const T of [GIVE, TAKE, FILLS, HOLDS, REACH, SHARP, PACES, ALT]) delete T[id]; learnt(id, null); }
  for (const q of kits) {
    const k = tidy(q); if (!k) continue; const { id } = k, S = skills(id), Y = STYLES[k.s]; if (k.p) POWERS[id] = S.powers[k.p - 1]; if (boost) MIGHT[id] = (WAS.might[id] || 1) * (1 + BOOST * (k.b - LEAST) / (MOST - LEAST));
    for (const [T, v] of [[GIVE, Y.give], [TAKE, Y.take], [FILLS, Y.fill], [HOLDS, Y.hold], [REACH, Y.reach], [SHARP, Y.sharp], [PACES, Y.pace]]) if (v) T[id] = v;
    if (k.f === 1) delete CALL2[id]; else if (k.f === 2) { CALL[id] = WAS.call2[id]; delete CALL2[id]; ALT[id] = 1; }
    const own = S.combos.filter((_, i) => k.c & 1 << i); if (own.length) learnt(id, Object.fromEntries(own.map(c => [c.str, [c.mv, { ...c.mod, name: c.name }]])), STEPS);
  }
}
/* the arrows of his endings, whichever he has on just now */
export const calls = id => [WAS.call[id] || WAS.call.any, WAS.call2[id]];
export const two = id => !!WAS.call2[id], ownPower = id => WAS.power[id];
/* what a power does, in words */
export function does(W) {
  if (W.shot) return 'A shot down the whole street'; if (W.learn) return `Kick: your last move, ${Math.round((W.learn - 1) * 100)}% harder. Block: sends it straight back`; const pc = v => Math.round((v - 1) * 100) + '%', L = []; if (W.roll) L.push('straight into the rolling punch'); if (W.dmg > 1) L.push(`hits ${pc(W.dmg)} harder`); if (W.kick) L.push('big kicks'); if (W.speed) L.push(`${pc(W.speed)} quicker`); if (W.twice) L.push('every hit lands twice'); if (W.through) L.push('goes through a block'); if (W.armour) L.push('small hits don\'t stop him'); if (W.soft < 1) L.push(`takes ${Math.round((1 - W.soft) * 100)}% less damage`); if (W.heal) L.push('gets health back');
  const t = L.join(', '); return t[0].toUpperCase() + t.slice(1);
}
/* ---- what is kept on this device ---- */
export class Rating {
  constructor(box = globalThis.localStorage) { this.box = box; try { this.all = JSON.parse(box[KEY] || '{}'); } catch { this.all = {}; } if (this.all.v !== 1 || typeof this.all.f !== 'object' || !this.all.f) this.all = { v: 1, f: {} }; }
  of(id) { const q = this.all.f[id] ||= {}; q.xp = Math.max(0, Math.min(TOP, +q.xp || 0)); q.done ||= {}; return q; }
  save() { try { this.box[KEY] = JSON.stringify(this.all); } catch { /* full, or not allowed here */ } }
  rate(id) { return rate(this.of(id).xp); }
  get b() { return id => this.rate(id).r; }
  kit(id) { const q = this.of(id), r = this.rate(id).r; return tidy({ id, b: r, p: q.p, s: q.s, f: q.f, c: skills(id).combos.reduce((m, c, i) => m | (q.done[c.name] ? 1 << i : 0), 0) }); }
  /* all of them, for whoever is at the other end: he sees who is how good, and it is known already when somebody changes fighter */
  get kits() { return [...IDS].map(id => this.kit(id)); }
  set(id, k, v) { this.of(id)[k] = v; this.save(); }
  /* everything he can practise: the ones he always had, and then the new ones, open or not */
  combos(id) { const q = this.of(id), r = this.rate(id).r; return [...named(id, 1).map(([name, keys]) => ({ name, keys, at: LEAST, open: true, done: !!q.done[name] })), ...skills(id).combos.map(c => ({ name: c.name, keys: c.str.split(' '), at: c.at, fresh: true, open: r >= c.at, done: !!q.done[c.name] }))]; }
  /* some more. Says what it was, what it is now, and what has opened */
  has(id, name) { return !!this.of(id).done[name]; }
  add(id, n) { const q = this.of(id), was = rate(q.xp); q.xp = Math.min(TOP, q.xp + n); this.save(); const now = rate(q.xp); return { id, n, was, now, open: road(id).filter(([a]) => a > was.r && a <= now.r), next: road(id).find(([a]) => a > now.r) }; }
  /* landed often enough in training. Only worth something the first time */
  learn(id, name) { const q = this.of(id); if (q.done[name]) return null; q.done[name] = 1; return this.add(id, skills(id).combos.some(c => c.name === name) ? NEW : LEARN); }
}
