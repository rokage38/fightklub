/* The echo of the place they fight in, built as raw samples. Every other sound is a file in snd/. */
export const SR = 44100;
const TAU = Math.PI * 2;
let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + (b - a) * R(), N = () => R() * 2 - 1;
const buf = s => new Float32Array(Math.ceil(s * SR));

function biquad(type, f, q) {
  const w = TAU * Math.min(f, SR * .45) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q); let b0, b1, b2; const a0 = 1 + al;
  if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; } else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = -b1 / 2; } else { b0 = al; b1 = 0; b2 = -al; }
  return [b0 / a0, b1 / a0, b2 / a0, -2 * c / a0, (1 - al) / a0];
}
function filt(x, type, f, q = .7) { const [b0, b1, b2, a1, a2] = biquad(type, f, q); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; } return x; }
function norm2(c) { let m = 0; for (const a of c) for (const v of a) m = Math.max(m, Math.abs(v)); for (const a of c) for (let i = 0; i < a.length; i++) a[i] /= m; }
/* the street itself: brick and cladding throwing the sound back */
function street() { const d = .75, c = [buf(d), buf(d)]; for (const x of c) { for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = t < .012 ? 0 : N() * Math.exp(-t / .13) * .32; } for (let k = 0; k < 7; k++) x[rr(.014, .11) * SR | 0] += rr(.5, 1) * (R() < .5 ? -1 : 1); filt(x, 'lp', 3600); filt(x, 'hp', 170); } norm2(c); return c; }

/* name: how many different takes */
/* a long breath in, or out: air through the nose or the lips. up: it opens as it goes, or closes */
function breath(secs, lo, hi) { const n = SR * secs | 0, o = new Float32Array(n); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const t = i / n, f = lo + (hi - lo) * t, k = 1 - Math.exp(-2 * Math.PI * f / SR), w = R() * 2 - 1; a += (w - a) * k; b += (a - b) * k; c += (b - c) * .02; o[i] = (b - c) * 1.5 * Math.min(1, t * 9) * Math.pow(Math.sin(Math.PI * Math.pow(t, hi > lo ? 1.3 : .55)), 1.2); } return o; }
export const LIST = { street: 1, inhale: 1, exhale: 1 };
export function make(k, take = 0) { seed = 7 + take * 7919 + [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 1e6, 1); for (let i = 0; i < 5; i++) R(); const r = k === 'inhale' ? breath(.5, 900, 3200) : k === 'exhale' ? breath(.75, 2600, 700) : street(); return Array.isArray(r) ? r : [r]; }
