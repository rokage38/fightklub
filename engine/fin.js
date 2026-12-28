import { of } from './cast.js';
/* The endings, once a man is out on his feet: a short film played with the fighters' own drawings and a moving camera.
   Everything is measured from the winner: forward is towards the loser, whichever side he is on. Numbers only, no drawing.

   a, v:  what winner and loser are doing: [frame, move, first picture, speed]. 'big' is the large still drawing, for close-ups
   ax, vx: where they are over time: [frame, forward, up]
   ev:    [frame, what, forward, height]
   shots: [first frame, speed, camera from, camera to, looking at from, looking at to, lens], camera = [forward, height, distance, tilt]. Each is a hard cut */
export const FIN = of('ending'), FIN2 = of('ending2');
/* the one he calls in. alt: the second of his two */
export const ending = (w, v, alt) => alt && FIN2[w] || FIN[w + '>' + v] || FIN[w];
/* an ending as it is played this time. drawn: made of full-screen drawings (reel: { cuts, to }), if every one of them is here. song: cut to his own track, if that is. Each says only what it does differently */
export const version = (F, drawn, song) => { if (drawn && F.drawn) F = { ...F, song: null, ...F.drawn }; return song && F.song ? { ...F, ...F.song } : { ...F, beats: null }; };
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const mid = (ks, t) => { let i = 0; while (i < ks.length - 2 && t > ks[i + 1][0]) i++; const a = ks[i], b = ks[i + 1] || a, k = cl((t - a[0]) / (b[0] - a[0] || 1), 0, 1); return a.map((v, j) => v + (b[j] - v) * k); };
const LOOP = { idle: 1, daze: 1, run: 1 };
/* what one of them looks like at frame t: { mv, p, x, up }. moves: his own */
/* down on one knee: which picture of 'down', getting up */
const KNEEL = of('kneel');
/* standing about until the next bell: forwards and back through a move that ends where it starts, now a bit quicker and now a bit slower, so that nobody sees it come round again */
const calm = (t, n) => ((12 * Math.sin(t / 90) + 7 * Math.sin(t / 57)) % n + n) % n;
export function pose(F, role, t, moves, who) {
  const L = F[role]; let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; const [t0, mv, p0 = 0, rate = 1] = L[i], [, x, up] = mid(F[role + 'x'], t); if (mv === 'big') return { mv, x, up, p: 0 };
  const m = moves(mv), n = m.f.length; let p = p0 === 'lie' ? m.lie : p0 === 'kneel' ? KNEEL[who] : p0 === 'land' ? m.land + (t - t0) * m.fps / 60 * rate : p0 === 'hit' ? m.hit[0] : p0 + (t - t0) * m.fps / 60 * rate; p = LOOP[mv] || F.crew?.[role] && m.loop ? (p < n ? p : (m.start || 0) + (p - n) % (n - (m.start || 0))) : F.stay && mv !== 'down' && p >= n ? n - F.stay + (p - n) % F.stay : Math.min(mv === 'down' && p0 !== 'kneel' ? m.lie : n - 1, p); if (F.calm && role === 'a' && i === L.length - 1) p = calm(t - t0, n); return { mv, p: p | 0, x, up, m };
}
/* which picture of the two of them together, or -1 */
export function together(F, t) { const P = F.pair; return P && t >= P.from && t < P.to ? Math.round(mid(P.keys, t)[1]) : -1; }
/* the camera at frame t */
export function shot(F, t) {
  let i = 0; while (i < F.shots.length - 1 && t >= F.shots[i + 1][0]) i++; const s = F.shots[i], end = F.shots[i + 1]?.[0] ?? F.len, q = cl((t - s[0]) / (end - s[0]), 0, 1), k = q * (2 - q), g = (a, b) => a.map((v, j) => v + (b[j] - v) * k);
  return { n: i, rate: s[1], cam: g(s[2], s[3]), look: g(s[4], s[5]), lens: s[6] };
}
