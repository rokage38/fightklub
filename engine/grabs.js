/* Grabs that go where he is pointed. Everybody has five: his own throw (grip.js), the same one to the other side of him, and three made here out of pictures he already has.
   f: he drives them back down the street and into the rails, if they are near enough, a shove at a time, and hits them off the end of it. u: he hits them up into the air, and the fight goes on from there. d: he pulls them down on their back and hits them where they lie, and takes some of their meter.
   Set in world/fighters as grabs: { f: [name, which blow], u: [...], d: [...] }. No drawing here, and nothing that depends on which browser it runs in. Times are in 60ths */
import { of } from './cast.js';
import { THROW } from './grip.js';
export const GRABS = of('grabs');
/* what the held man has to press with THROW to get out: the way he is about to go */
export const WAYS = { f: 1, b: 1, u: 1, d: 1 };
/* READ: how long he has to read it and break out. RUN: how fast he is driven along, a tick, and FAR how far at most. TAKES: how much meter the one on the floor loses. SHOVE: how long from one shove to the next */
export const READ = 32, RUN = .115, FAR = 3.1, TAKES = 22, SHOVE = 9;
const PLAIN = { f: ['', 'cross'], u: ['', 'kick'], d: ['', 'low'] };
const seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / Math.max(1, n - 1));
/* one of them, laid out like a throw in grip.js so that everything that plays a throw plays this too. M: his moves */
function lay(id, k, M) {
  const T = THROW[id], [name, by] = (GRABS[id] || PLAIN)[k], B = M[by]?.hit ? M[by] : M.cross, own = M.toss.f, at = [], f = [], K0 = T.keys[0], K1 = T.keys[1];
  const add = (t, pic) => { at.push([t, f.length]); f.push(pic); };
  /* he reaches out and takes hold as he does in his own throw, and keeps hold while the other man has a chance to read it */
  const first = T.pics.findIndex(n => n >= K0[0]), same = K1[3] === K0[3] && K1[4] === K0[4] && Math.abs(K1[1] - K0[1]) < .2, last = same ? T.pics.findLastIndex(n => n <= K1[0]) : first, reach = own.slice(0, first), GOT = 9;
  reach.forEach((q, i) => add(i * GOT / reach.length, q)); const held = own.slice(first, Math.max(first, last) + 1); held.forEach((q, i) => add(GOT + i * (READ - GOT) / held.length, q));
  const stand = same ? K1 : K0, keys = [[GOT, ...K0.slice(1)]], ev = [[GOT, 'grab']], hit = B.hit[0], wind = B.f.slice(Math.max(0, hit - 4), hit + 1), tip = Math.min(1.25, Math.max(.62, B.reach - .3));
  /* his own arms round the other man, as far as they were drawn for these pictures */
  const over = held.flatMap((_, i) => { const n = T.pics[first + i], t = GOT + i * (READ - GOT) / held.length; return (T.over || []).filter(([a, b]) => n >= a && n <= b).map(v => [t, t + (READ - GOT) / held.length - .01, v[2]]); });
  const o = { over, grip: T.grip, free: [READ, 999], name, by, k, start: 0, pace: [[0, 1]], at, keys, ev, pics: null, turn: null };
  /* he does not hang there: he pulls one way and then the other, harder as it goes on, until it happens */
  for (let t = GOT + 4, n = 1; t < READ - 1; t += 4, n++) { const q = (t - GOT) / (READ - GOT), w = (n % 2 ? 1 : -1) * (.5 + q * .5), to = v => (K0[v] ?? 0) + ((stand[v] ?? 0) - (K0[v] ?? 0)) * q; keys.push([t, to(1) + .035 * w, to(2) + (n % 2 ? .02 : 0), K0[3], K0[4], to(5) + 3.4 * w, K0[6] ?? 1]); }
  keys.push([READ, ...stand.slice(1)]);
  const swing = (t0, step) => { wind.forEach((q, i) => add(t0 + i * step, q)); return t0 + (wind.length - 1) * step; };
  if (k === 'u') {
    const t = swing(READ, 2.4); ev.push([READ + 2, 'swing'], [t, 'strike']); keys.push([READ + .01, stand[1], 1.42, 'reel', 'collar', 0], [t, tip, 1.42, 'reel', 'collar', 0]); o.end = t + 1;
  } else if (k === 'f') {
    const W = M.walk.f, n = Math.ceil(FAR / RUN), step = Math.max(1, Math.round(W.length / 9)), go = READ + n; for (let i = 0, j = 0; i < n; i += 3, j += step) add(READ + i, W[j % W.length]);
    const t = swing(go, 2); o.run = [READ, go]; ev.push([go, 'swing'], [t, 'strike']); keys.push([go + .01, .62, 1.42, 'reel', 'collar', 0], [t, tip, 1.42, 'reel', 'collar', 0]); o.end = t + 1;
  } else {
    const C = M.crouch, low = C.f[C.hold], down = C.f.slice(0, C.hold + 1); seq(READ, READ + 7, down.length).forEach((t, i) => add(t, down[i])); const L = READ + 11, t = swing(L + 9, 2.4);
    keys.push([READ + .01, stand[1], 1.3, 'curl', 'collar', 0], [READ + 5, .74, .86, 'curl', 'collar', -34], [L - 3, .86, .46, 'curl', 'collar', -62], [L - 2.9, 1.02, .3, 'flat', 'waist', 0], [L, 1.02, .147, 'flat', 'waist', 0], [L + 3, 1.05, .32, 'flat', 'waist', 5], [L + 7, 1.05, .147, 'flat', 'waist', 0], [t, 1.05, .147, 'flat', 'waist', 0], [t + 3, 1.08, .25, 'flat', 'waist', -4], [t + 7, 1.1, .147, 'flat', 'waist', 0], [t + 12, 1.1, .147, 'flat', 'waist', 0]);
    ev.push([READ + 1, 'swing'], [L, 'slam'], [t, 'kick']); B.f.slice(hit + 1).forEach((q, i) => add(t + 3 + i * 2.6, q)); add(t + 11, low); o.end = t + 12;
  }
  o.pics = f.map((_, i) => i); M['toss' + k] = { f, r: f.map(() => 0), fps: 12, T: o };
}
export function lays(id, M) { if (M.toss && M.crouch && !M.tossu) for (const k of 'fud') lay(id, k, M); }
/* the throw that is going on, whichever it is */
export const thrown = (P, f, art) => art[f.id].moves[P.k]?.T || THROW[f.id];
/* when it lands, for the camera and the slow motion */
export const lands = T => T.ev.find(v => v[1] === 'slam' || v[1] === 'strike')[0];
