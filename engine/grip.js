/* A throw: the thrower in his own pictures, and the other man, whoever he is, held where the thrower's hands are. No drawing here, only where everything goes: sim.js plays it, main.js draws it. */
import { of } from './cast.js';
/* Everybody's own throw. The thrower was filmed alone; the other man is put in his hands, picture by picture, whoever he is. grip.js reads this. Numbers count pictures of the clip.
   pics:  the pictures that were packed as 'toss' 
   keys:  [picture, forward, up, how he is held, by what, turned anticlockwise, squashed sideways]: where that point of him is, in metres from the thrower's feet
   over:  [from, to, lines]: the parts of the thrower that come in front of him again, as thick lines [x, y, x, y, radius]. grip: the same, a round patch at the point he is held by. behind: he is all behind the thrower
   hoist: [from, to]: held up with his feet well off the floor, however tall he is
   start, end, pace: how it is played. at: when the pictures do not run evenly. free: he has been let go of. ev: what is heard and when it counts */
/* browsers disagree about the last decimal of a sine. Online, two of them have to end up with exactly the same fight (net.js) */
export const even = v => Math.round(v * 1e6) / 1e6;
export const THROW = of('toss');
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), span = (l, t) => { let i = 0; while (i < l.length - 1 && t >= l[i + 1][0]) i++; return i; };
const mix = (l, t) => { const i = span(l, t), a = l[i], b = l[i + 1] || a, k = cl((t - a[0]) / (b[0] - a[0] || 1), 0, 1); return a[1] + (b[1] - a[1]) * k; };
export const pace = (T, t) => T.pace[span(T.pace, t)][1];
/* which picture of the thrower, as a place in the packed list */
export function picture(T, t) { const n = T.at ? mix(T.at, t) : t; let i = 0; while (i < T.pics.length - 1 && T.pics[i + 1] <= n + .001) i++; return i; }
/* the other man: null while nobody has hold of him. He moves with the thrower's pictures, so he never slides in the hands; once let go of he moves by himself */
export function hold(T, t, art) {
  if (t < T.keys[0][0]) return null; const loose = T.free && t >= T.free[0] && t < T.free[1], n = loose || T.at && t > T.at[1][0] ? t : Math.max(T.keys[0][0], T.pics[picture(T, t)]), i = span(T.keys, n), a = T.keys[i], b = T.keys[i + 1] || a, u = a[3] === b[3] && a[4] === b[4] ? cl((n - a[0]) / (b[0] - a[0] || 1), 0, 1) : 0, v = j => (a[j] ?? 1) + ((b[j] ?? 1) - (a[j] ?? 1)) * u;
  let q = v(6); if (Math.abs(q) < .4) q = q > 0 || q === 0 && (b[6] ?? 1) > 0 ? .4 : -.4;
  const G = art.grip[a[3]], pin = G.pins[a[4]], r = v(5) * Math.PI / 180, c = even(Math.cos(r)), s = even(Math.sin(r)), o = { f: G.f, x: v(1), up: v(2), r, q, pin, n };
  /* where a point of him is: he is turned to face the thrower, then turned round the pin */
  o.at = ([x, y]) => { const X = pin[0] - x, Y = y - pin[1]; return [o.x + q * (X * c - Y * s), o.up + X * s + Y * c]; };
  let low = 9; o.high = 0; o.from = 9; o.to = -9; for (const p of G.hull) { const [x, y] = o.at(p); low = Math.min(low, y); o.high = Math.max(o.high, y); o.from = Math.min(o.from, x); o.to = Math.max(o.to, x); }
  /* never through the floor, and a short man in a tall man's grip still has his feet on it */
  if (T.hoist && n >= T.hoist[0] && n <= T.hoist[1]) { const c = Math.max(0, .34 - low); o.up += c; o.high += c; low += c; }
  else if (low < 0 || low < .3 && ['reel', 'hang', 'pull', 'drag'].includes(a[3]) && Math.abs(v(5)) < 15 && a[4] !== 'ankle') { o.up -= low; o.high -= low; low = 0; } o.low = low; return o;
}
/* the two of them spin round each other, so that he is on the far side when he goes over backwards and the other man still lands in front of him.
   Gives which way round they are, and how wide (1 as usual, -1 the other way), how far he has moved on, and the same for the thrower alone, who faces him again at the end. turn: [from, to, he turns back at, round a point this far in front of him] */
export function spin(T, t) { if (!T.turn || t < T.turn[0]) return [1, 0, 1]; const [a, b, end, r] = T.turn, c = even(Math.cos(Math.PI * cl((t - a) / (b - a), 0, 1))); const w = Math.abs(c) < .3 ? c < 0 ? -.3 : .3 : c; return [w, r * (1 - c), t >= end ? 1 : w]; }
/* what of the thrower goes in front again */
export function front(T, o) { if (!o || T.behind?.some(([a, b]) => o.n >= a && o.n <= b)) return []; const l = (T.over || []).filter(([a, b]) => o.n >= a && o.n <= b).flatMap(v => v[2]); return T.grip && !(T.free && o.n >= T.free[0]) ? [...l, [o.x, o.up, o.x, o.up, T.grip]] : l; }
export const behind = (T, o) => !!T.behind?.some(([a, b]) => o.n >= a && o.n <= b);
