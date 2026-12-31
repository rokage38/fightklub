/* The full-screen shots: a fighter filmed on his own, cut together on the spot with whoever he is fighting. Made by tools/reel.py into img/reels/<id>-<part>.reel:
   four bytes that say how long the list is, the list { w, h, fps, shots: { name: [first, how many] }, sizes }, and then every drawing one after another.
   part n is the stare-down (nose), small, so that it is there first. Part a is what he does to somebody (stomp, rush, fist, dive, win), part v is what is done to him (hit, sky, car, crater).
   Drawings are unpacked a few ahead and let go again, so a phone never holds more than a handful. No sheet, no shot: the fight goes on without it. */
/* a phone on its side is wider than the drawings, so the top or the bottom is lost. How far down each shot is held, from the start of it to the end: heads stay in, and the stamp tilts down with the foot */
import { FILMED } from './scenes.js';
const HALF = [.5, .5], CY = { nose: [.4, .4], stomp: [0, .35], rush: [0, 0], fist: [.15, .3], dive: [.3, .3], win: [0, 0], hit: [.3, .3], car: [.6, .6] };
const INK = 6, APART = 75, BLOW = { hit: 1, car: 1, crater: 1 };
const ease = k => k * k * (3 - 2 * k);
const cl = (v, a, b) => v < a ? a : v > b ? b : v, AHEAD = 9, packs = new Map();
/* a value by how far through the shot it is: [[from 0 to 1, value, ...]], easing from each to the next */
const ks = (L, u, n = 1) => { let i = 0; while (i < L.length - 1 && u >= L[i + 1][0]) i++; const a = L[i], b = L[i + 1] || a, k = Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0] || 1))), e = k * k * (3 - 2 * k); return a[n] + ((b[n] ?? a[n]) - a[n]) * e; };
/* which drawing it is on. time: not at one speed, but wherever it says: [[how far through the shot, how far through its drawings]] */
const pic = (c, q) => c.time ? Math.floor(ks(c.time, cl(q / c.for, 0, 1)) * (c.many - .01)) : Math.floor(q / c.step);

/* how a pane breaks: rays out from where it was hit, and rings across them */
function shards(W, H, x, y) {
  const n = 13, R = Math.hypot(W, H), rings = [0, .07, .17, .34, .62, 1.05], a0 = Math.random() * 6, A = Array.from({ length: n }, (_, i) => a0 + (i + Math.random() * .6) / n * Math.PI * 2), P = A.map(a => rings.map((r, j) => { const q = r * R * (j && j < 5 ? .85 + Math.random() * .3 : 1), b = a + (j ? (Math.random() - .5) * .12 : 0); return [x + Math.cos(b) * q, y + Math.sin(b) * q]; })), lines = [], bits = [];
  for (let i = 0; i < n; i++) for (let j = 1; j < rings.length; j++) {
    const p = P[i], o = P[(i + 1) % n]; lines.push({ r: rings[j - 1] * R, p: [...p[j - 1], ...p[j]] }); if (j < rings.length - 1 && Math.random() < .8) lines.push({ r: rings[j] * R, p: [...p[j], ...o[j]] });
    const q = j === 1 ? [p[0], p[1], o[1]] : [p[j - 1], p[j], o[j], o[j - 1]], X = q.map(v => v[0]), Y = q.map(v => v[1]), l = Math.max(0, Math.min(...X)), t = Math.max(0, Math.min(...Y)), w = Math.min(W, Math.max(...X)) - l, h = Math.min(H, Math.max(...Y)) - t; if (w < 2 || h < 2) continue; const cx = X.reduce((a, b) => a + b) / q.length, cy = Y.reduce((a, b) => a + b) / q.length, d = Math.hypot(cx - x, cy - y) || 1;
    bits.push({ p: q, x: cx, y: cy, b: [l, t, w, h], dx: (cx - x) / d * H * .006, dy: (cy - y) / d * H * .006, v: .6 + Math.random() * 1.5, w: (Math.random() - .5) * .06 });
  }
  return { lines, bits };
}
/* what everybody is wearing, for the places in a film where he was only ever a black shape: tools/arms.py has left a hole there, and one of these shows through it */
const DRESS = { pun: ['#d9a283', '#ece4d4', '#7cc0a5'], gus: ['#cf9a72', '#dcd4c2', '#565d69'], yas: ['#cd9676', '#3a3a47', '#34343f'], aram: ['#d6a27e', '#393944', '#32323d', '#393944'], ro: ['#dfa46a', '#eef0f3', '#33333b'], bk: ['#b98063', '#b0b2be', '#34343d', '#aeb0bd'], hass: ['#c48c66', '#d3202e', '#33566a'], ahmz: ['#c78f63', '#66714a', '#c78f63'], scribz: ['#eab295', '#6b7647', '#33333b', '#6f7a49'], mo: ['#d79a72', '#efe6e2', '#2c2a30'], wishah: ['#e0a880', '#ece9e4', '#8d8f96'] };
/* the arm that lands the blow, whoever's it is (tools/arms.py). Pun's is green by the time he does it */
const fists = new Map(), HAND = { pun: 'pun2' }, fist = id => {
  if (fists.has(id)) return fists.get(id); const o = { wait: null, c: null }; fists.set(id, o);
  o.wait = fetch(`img/reels/fist-${HAND[id] || id}.webp`, { priority: 'low' }).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(createImageBitmap).then(b => { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d'); g.drawImage(b, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#d9daf0'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(b, 0, 0); b.close(); o.c = c; }).catch(() => { fists.delete(id); }); return o;
};
export function pack(id, part) {
  const k = `${id}-${part}`; if (packs.has(k)) return packs.get(k); const o = { ready: false }; packs.set(k, o);
  o.wait = fetch(`img/reels/${k}.reel`, { priority: part === 'n' ? 'auto' : 'low' }).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(async b => {
    const n = new DataView(await b.slice(0, 4).arrayBuffer()).getUint32(0, true), L = JSON.parse(await b.slice(4, 4 + n).text()); let at = 4 + n; o.f = L.sizes.map(s => { const q = b.slice(at, at + s, 'image/webp'); at += s; return q; }); Object.assign(o, { w: L.w, h: L.h, fps: L.fps, shots: L.shots, at: L.at, key: L.key, top: L.top, tall: L.tall, ready: true });
  }).catch(() => { packs.delete(k); }); return o;
}
/* still on its way: worth a moment's wait */
export const coming = (id, part) => { const p = packs.get(`${id}-${part}`); return !!p && !p.ready; };
export class Reel {
  /* cv: a canvas over the game. hear(cut): a new shot has started */
  constructor(cv, hear) { this.cv = cv; this.g = cv.getContext('2d', { alpha: true }); this.hear = hear; this.on = false; this.calm = matchMedia('(prefers-reduced-motion:reduce)'); }
  /* by1, on a cut: whoever lands it. One after another, so that a friend's line isn't filled while the fight is on */
  async warm(ids, parts = 'avh') { for (const part of parts) for (const id of new Set(ids)) { if (part === 'h') await fist(id).wait; const p = pack(id, part).wait; if (part !== 'n') await p; } }
  /* several at once, in this order, and told how much of it is here. What is here already is not fetched again, and what failed is */
  async bring(list, told) { let i = 0, n = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < list.length) { const [id, part] = list[i++]; if (part === 'h') await fist(id).wait; await pack(id, part).wait; told?.(++n / list.length); } })); }
  /* where in a shot the blow lands, 0 to 1 */
  key(id, part, shot) { return packs.get(`${id}-${part}`)?.key?.[shot] ?? .5; }
  has(id, part, shot) { return !!packs.get(`${id}-${part}`)?.shots?.[shot]; }
  /* A finisher is filmed once and has to fit anybody, so the other man was only ever a shadow in it. tools/stand.py has taken the shadow out (part g) and says where he was in every drawing (at: [x, y, how he lies, box]), and here whoever it really is goes in his place, in poses of his own (part s).
     c.stand: { pose, size: how tall he would be standing up, in the film's pixels, or under 9 a multiple of the shadow, lie: 1 and he is turned the way the shadow lay, turn: [from, to] on top of that, pick: [from, to] of the pose's pictures, x, y: a nudge in heights of his, flip: he looks the other way, wash: a colour of the place on him }. What is in front of him in the film (the ball Gus has shot at him, top) goes over him again */
  /* c.fill: what shows through the holes in the film: 'arm', 'top' or 'wrap'. c.fist: whose arm it is that is landing */
  stand(c, i, b) {
    const o = c.stand, m = c.P.at?.[c.shot]?.[c.first + i - c.P.shots[c.shot][0]], S = o && m && packs.get(`${c.foe}-${o.from || 's'}`); if (!m || !S?.ready && !c.fill && !c.fist) return b; const cv = this.mix ||= document.createElement('canvas'), t = this.man ||= document.createElement('canvas'), { w, h } = c.P; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const g = cv.getContext('2d');
    if (c.fill) { const [skin, top, legs, arm] = DRESS[c.foe] || DRESS.ro; g.fillStyle = c.fill === 'arm' ? skin : top; g.fillRect(0, 0, w, h); if (c.fill === 'arm' && arm) { g.fillStyle = arm; g.fillRect(m[0], 0, w, h); } if (c.fill === 'wrap') { g.fillStyle = legs; g.fillRect(0, m[6], w, h); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; } } g.drawImage(b, 0, 0, w, h);
    if (c.fist) { const f = fist(c.fist).c, z = (m[2] - m[1]) * 1.08 / 240; if (f) g.drawImage(f, m[0] - 12 * z - 4, m[1] - 170 * z - (m[2] - m[1]) * .04, f.width * z, f.height * z); return cv; }
    if (!S?.ready) return cv; const [a, n] = S.shots[o.pose], u = c.many > 1 ? i / (c.many - 1) : 0, [p, q] = o.pick || [0, 1], k = a + (o.every ? (i / o.every | 0) % n : Math.min(n - 1, Math.floor((p + (q - p) * u) * n))), z0 = this.men?.get(`${c.foe}${o.from || 's'}${k}`); c.bare = !z0; if (!z0) return cv; const [cx, cy, lie, W, H] = S.at[k], tall = o.size > 9 ? o.size : o.feet ? (m[6] - m[4]) * o.size : o.size * Math.max(m[5] - m[3], m[6] - m[4]), z = o.feet ? tall / H : tall / S.tall, [r0, r1] = o.turn || [0, 0], r = (o.lie ? m[2] + lie : o.lean ? m[2] : 0) + r0 + (r1 - r0) * u;
    let pic = z0; if (o.wash || o.mono) { t.width = W; t.height = H; const q = t.getContext('2d'); q.drawImage(z0, 0, 0); if (o.mono) { q.globalCompositeOperation = 'saturation'; q.fillStyle = '#808080'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-in'; q.drawImage(z0, 0, 0); } if (o.wash) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = o.wash; q.fillRect(0, 0, W, H); } pic = t; }
    g.save(); g.imageSmoothingQuality = 'high'; g.translate(o.feet ? (m[3] + m[5]) / 2 : m[0] + (o.x || 0) * tall, o.feet ? m[6] : m[1] + (o.y || 0) * tall); g.rotate(r); g.scale(o.flip ? z : -z, z); g.drawImage(pic, -cx, o.feet ? -H : -cy); g.restore(); if (b.top) g.drawImage(...b.top); return cv;
  }
  /* his poses, unpacked for as long as the film runs */
  cast() { const M = this.men = new Map(); for (const c of this.cuts) { const v = c.stand?.from || 's', S = c.stand && packs.get(`${c.foe}-${v}`); if (!S?.ready) continue; const [a, n] = S.shots[c.stand.pose]; for (let k = a; k < a + n; k++) { const q = `${c.foe}${v}${k}`; if (M.has(q)) continue; if (this.pre?.man?.[0] === q && this.pre.man[1]) { M.set(q, this.pre.man[1]); this.pre.man = null; continue; } M.set(q, null); createImageBitmap(S.f[k]).then(b => { if (this.men === M) M.set(q, b); else b.close(); }).catch(() => {}); } } }
  /* everything a special between these two could need is here */
  full(ids) { return ids.every(id => !FILMED.has(id) || this.has(id, 'a', 'win') && this.has(id, 'v', 'crater') && (id !== 'mo' || ids.every(k => this.has(k, 's', 'lie') && this.has(k, 't', 'idle')))); }
  /* cuts: [{ id, part, shot, for: ticks, from: 0 to 1, rate, flip, push: how much it grows, pull: how much closer it starts, spin: how far the whole picture turns, side: 'l' or 'r' for half a screen }]. For a blow that has to hurt there is more, each as ks() has it: time, look (how close, and where: [u, zoom, across, down]), quake, blur, lines, drain (of colour), dark, bars; cracks: [first tick, last, across, down], and smash: at the end of it the picture itself breaks like glass. Cuts with the same start time ('with') share the screen. Those that haven't arrived are left out */
  play(cuts, end) {
    const L = cuts.filter(c => this.has(c.id, c.part, c.shot)); if (L.length < cuts.length * .6) return false; this.stop(); let t = 0, last = 0;
    this.cuts = L.map(c => { c = this.whose(c); const P = packs.get(`${c.id}-${c.part}`), [a, n] = P.shots[c.shot], at = c.with ? last : t; last = at; t = Math.max(t, at + c.for); const step = 60 / P.fps / (c.rate || 1), first = a + Math.floor((c.from || 0) * n), many = c.time ? Math.max(1, Math.round((c.to || 1) * n) - (first - a)) : Math.min(a + n - first, Math.ceil(c.for / step)); return { ...c, P, at, step, first, many, bmp: [], asked: 0, shown: null }; });
    let was = -APART; if (!this.calm.matches) for (const c of this.cuts) if ((c.struck || c.shot === 'hit' || c.shot === 'crater') && c.at - was >= APART) { c.ink = 1; was = c.at; }      // never twice within a second and a bit, so it can't flicker
    this.len = t; this.t = 0; this.end = end; this.n = -1; this.on = true; this.cast(); { const c = this.cuts[0]; if (this.pre?.k === `${c.id} ${c.shot} ${c.first}`) { c.bmp = this.pre.bmp; c.asked = c.bmp.length; this.pre = null; } } document.body.classList.add('cine'); this.size(); this.ask(); return true;
  }
  /* the arm that lands it is the right one's */
  whose(c) { return c.shot === 'hit' && c.by1 && this.has(c.id, 'h', 'hit') && fists.get(c.by1)?.c ? { ...c, part: 'h', fist: c.by1 } : c; }
  /* more of it, from this very moment: laid over what is running, which stays in sight until the first drawing of the new one is here, and nothing runs past the end of it. cut.open: this half of the screen takes the whole of it, in so many ticks, after wait */
  add(cuts) {
    if (!this.on) return false; const L = cuts.filter(c => this.has(c.id, c.part, c.shot)).map(c => this.whose(c)); if (L.length < cuts.length) return false; const w = L.find(c => c.open), gone = w && (w.wait || 0) + w.open + 2, was = this.cuts.length; let end = 0, last = this.t; for (const c of L) { const P = packs.get(`${c.id}-${c.part}`), [a, n] = P.shots[c.shot], at = last = c.with ? last : c.at0 != null ? this.t + c.at0 : Math.max(this.t, end), step = 60 / P.fps / (c.rate || 1), first = a + Math.floor((c.from || 0) * n); this.cuts.push({ ...c, P, at, step, first, many: c.time ? Math.max(1, Math.round((c.to || 1) * n) - (first - a)) : Math.min(a + n - first, Math.ceil(c.for / step)), bmp: [], asked: 0, shown: null }); end = Math.max(end, at + c.for); }
    if (gone) this.cuts.forEach((c, i) => { if (i < was || c.side && !c.open) c.till = this.t + gone - c.at; }); this.len = end; this.ask(); return true;
  }
  /* the first drawings of what may be about to happen, so that it is there the instant it does */
  prime(c) {
    this.drop(); if (!c || !this.has(c.id, c.part, c.shot)) return; const P = packs.get(`${c.id}-${c.part}`), [a, n] = P.shots[c.shot], first = a + Math.floor((c.from || 0) * n), o = this.pre = { k: `${c.id} ${c.shot} ${first}`, bmp: [] };
    const v = c.stand?.from || 's', S = c.stand && packs.get(`${c.foe}-${v}`); if (S?.ready) { const [k, m] = S.shots[c.stand.pose], q = k + Math.min(m - 1, Math.floor((c.stand.pick?.[0] || 0) * m)); createImageBitmap(S.f[q]).then(b => { if (this.pre === o) o.man = [`${c.foe}${v}${q}`, b]; else b.close(); }).catch(() => {}); }
    for (let i = 0; i < Math.min(6, a + n - first); i++) createImageBitmap(P.f[first + i]).then(b => { if (this.pre === o) o.bmp[i] = b; else b.close(); }).catch(() => {});
  }
  drop() { this.pre?.bmp.forEach(b => b?.close?.()); this.pre?.man?.[1]?.close(); this.pre = null; }
  /* the fight itself says how far along it is (ticks): both sides of a line see the same drawing, and it stands still when the fight does */
  at(t) { if (!this.on) return false; this.t = Math.max(.001, this.t, t);   /* never back, not even by a hair: waiting for a friend's line would show the last picture twice */ return this.step(0); }
  size() { const r = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, 1400 / (Math.max(innerWidth, innerHeight) * r)); this.cv.width = innerWidth * r * k | 0; this.cv.height = innerHeight * r * k | 0; }
  ask() {
    const pair = this.cuts.some(q => q.with), go = (c, i) => { c.asked = i + 1; const T = c.P.top?.[c.shot]?.[c.first + i - c.P.shots[c.shot][0]]; Promise.all([createImageBitmap(c.P.f[c.first + i]), T && c.stand ? createImageBitmap(c.P.f[T[0]]) : null]).then(([b, t]) => { if (t) { const end = b.close.bind(b); b.top = [t, T[1], T[2]]; b.close = () => { t.close(); end(); }; } if (this.on && this.cuts.includes(c)) c.bmp[i] = b; else b.close(); }).catch(() => {}); };
    if (pair) { for (let n = 0; n < 5; n++) for (const c of this.cuts) { const i = Math.max(0, pic(c, this.t - c.at)) + n; if (i >= c.asked && i < c.many) go(c, i); } return; }      // two at once: turn and turn about, so that both are there together
    let room = AHEAD; for (const c of this.cuts) { if (this.t >= c.at + c.for) continue; const now = Math.max(0, pic(c, this.t - c.at)); for (let i = Math.max(now, c.asked); i < c.many && i < now + AHEAD && room > 0; i++) { room--; go(c, i); } if (c.asked < c.many) break; }
  }
  /* dt in ticks. False once it is over */
  step(dt) {
    if (!this.on) return false; const first = this.cuts[0]; if (this.t === 0 && (!first.bmp[0] || this.cuts[1]?.with && !this.cuts[1].bmp[0]) && (this.late = (this.late || 0) + dt) < (first.side ? 45 : 24)) return true; const half = first.side && this.t === 0 && this.late >= 45; this.late = 0; if (half) { const e = this.end; this.stop(); e?.(); return false; }      // the first drawing is on its way: a moment's black, and no longer than that
    this.t += dt; if (this.t >= this.len) { const e = this.end; this.stop(); e?.(); return false; } this.ask(); const { g, cv } = this, W = cv.width, H = cv.height, tall = H > W * 1.12;      // a phone held upright: a wide band across the middle, or a punch would start outside the picture
    if (cv.style.visibility !== 'visible') cv.style.visibility = 'visible';
    this.cuts.forEach((c, k) => {
      const q = this.t - c.at; if (q >= (c.till ?? c.for)) { if (c.smash && c.shown && !this.calm.matches) this.break(c); c.bmp.forEach(b => b?.close?.()); c.bmp = []; c.shown = null; return; } if (q < 0) return; if (k > this.n) { this.n = k; this.hear?.(c); }
      let i = Math.min(c.many - 1, pic(c, q)); while (i > 0 && !c.bmp[i]) i--; const b = c.bmp[i]; if (b && (c.raw !== b || c.bare)) { for (let j = 0; j < i; j++) { c.bmp[j]?.close?.(); c.bmp[j] = null; } c.raw = b; c.shown = this.stand(c, i, b); } if (!c.shown) return;
      const u = cl(q / c.for, 0, 1), spin = this.calm.matches ? 0 : (c.spin || 0) * (u - .5), grow = (1 + (c.push ?? .06) * u + (c.pull || 0) * Math.pow(1 - u, 3)) * (1 + Math.abs(spin) * 1.1) * (c.look ? ks(c.look, u) : 1) * (1 + (c.burst || 0) * Math.pow(u, 5)) + (this.calm.matches ? 0 : (c.struck || BLOW[c.shot] ? .12 : .05) * Math.pow(cl(1 - q / 9, 0, 1), 2)), shock = this.calm.matches || !(c.struck || BLOW[c.shot]) ? 0 : Math.min(W, H) * .028 * Math.pow(cl(1 - q / 16, 0, 1), 2), qk = c.quake && !this.calm.matches ? ks(c.quake, u) * Math.min(W, H) : 0, sx = shock * Math.sin(q * 2.9) + (Math.random() - .5) * qk, sy = shock * Math.cos(q * 3.7) + (Math.random() - .5) * qk, half = c.side, op = c.open ? ease(cl((q - (c.wait || 0)) / c.open, 0, 1)) : 0, slant = Math.min(W, H) * .07, to = (a, b) => a + (b - a) * op, h9 = tall ? Math.min(H, W * 1.12) : H, mid = W > H ? half === 'l' ? .5 + .62 * op : .5 - .62 * op : to(.5, (half === 'l' ? H + h9 : H - h9) / 2 / H), w = half && W > H ? Math.min(W, Math.max(to(W * .56, W), (half === 'l' ? mid : 1 - mid) * W + slant)) : W, h = half && W <= H ? to(H * .5 + slant, h9) : h9, x0 = half === 'r' && W > H ? W - w : 0, y0 = half && W <= H ? to(half === 'r' ? H - h : 0, (H - h) / 2) : half ? 0 : (H - h) / 2, s = Math.max(w / c.P.w, h / c.P.h) * grow * (1 + (half ? 0 : qk / Math.min(w, h))) /* so that a shake never shows its edge */, cx = c.look ? ks(c.look, u, 2) : c.cx ?? .5;
      g.save(); if (tall && !half) { g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H); g.beginPath(); g.rect(0, y0, w, h); g.clip(); } if (half) { const cut = W > H ? slant : slant * (1 - op), X = W * mid, Y = H * mid; if (tall && op) { g.fillStyle = '#05060a'; g.globalAlpha = op; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } g.beginPath(); if (W > H) half === 'l' ? (g.moveTo(0, 0), g.lineTo(X + cut, 0), g.lineTo(X - cut, H), g.lineTo(0, H)) : (g.moveTo(X + cut, 0), g.lineTo(W, 0), g.lineTo(W, H), g.lineTo(X - cut, H)); else half === 'l' ? (g.moveTo(0, 0), g.lineTo(W, 0), g.lineTo(W, Y - cut), g.lineTo(0, Y + cut)) : (g.moveTo(0, Y + cut), g.lineTo(W, Y - cut), g.lineTo(W, H), g.lineTo(0, H)); if (tall && op) { g.clip(); g.beginPath(); g.rect(0, y0, w, h); } this.mid = W > H || !op ? mid : 2; g.clip(); }
      const dw = c.P.w * s, dh = c.P.h * s, dx = x0 + cl(w / 2 - dw * (c.flip ? 1 - cx : cx), w - dw, 0), at = CY[c.shot] || HALF, dy = c.look ? y0 + cl(h / 2 - dh * ks(c.look, u, 3), h - dh, 0) : y0 + (h - dh) * (at[0] + (at[1] - at[0]) * cl(u * 1.6, 0, 1)); if (spin) { g.translate(W / 2, H / 2); g.rotate(spin); g.translate(-W / 2, -H / 2); } if (c.flip) { g.translate(dx * 2 + dw, 0); g.scale(-1, 1); } g.imageSmoothingQuality = 'high'; g.drawImage(c.shown, dx + sx, dy + sy, dw, dh); if (c.blur && !this.calm.matches) this.rush(c.shown, dx + sx, dy + sy, dw, dh, ks(c.blur, u));
      if (c.tint) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = .4; g.fillStyle = c.tint; g.fillRect(dx, dy, dw, dh); g.globalAlpha = 1; }
      if (c.ink && q < INK) this.ink(c.shown, dx + sx, dy + sy, dw, dh, q); g.restore(); this.mood(c, q, u, W, H);
    });
    if (this.cuts.some(c => c.side && this.t >= c.at && this.t < c.at + (c.till ?? c.for))) { const cut = Math.min(W, H) * .07, X = W * this.mid, Y = H * this.mid; g.lineWidth = Math.min(W, H) * .012; g.strokeStyle = '#ece9dd'; g.beginPath(); W > H ? (g.moveTo(X + cut, 0), g.lineTo(X - cut, H)) : (g.moveTo(0, Y + cut), g.lineTo(W, Y - cut)); g.stroke(); }
    if (this.glass) this.fall(); return true;
  }
  /* the picture tearing outwards from the middle */
  rush(b, x, y, w, h, k) { if (k < .004) return; const g = this.g, W = this.cv.width / 2, H = this.cv.height / 2; g.globalAlpha = .3; for (let j = 1; j < 5; j++) { const s = 1 + k * j; g.drawImage(b, W + (x - W) * s, H + (y - H) * s, w * s, h * s); } g.globalAlpha = 1; }
  /* the light going, the colour going, lines tearing in, the picture closing up, and the cracks */
  mood(c, q, u, W, H) {
    const g = this.g, R = Math.hypot(W, H) / 2; g.save(); if (c.drain) { g.globalCompositeOperation = 'saturation'; g.globalAlpha = ks(c.drain, u); g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (c.dark) { const k = ks(c.dark, u), G = g.createRadialGradient(W / 2, H / 2, R * .25, W / 2, H / 2, R); G.addColorStop(0, `rgba(4,5,9,${k * .35})`); G.addColorStop(1, `rgba(4,5,9,${k})`); g.fillStyle = G; g.fillRect(0, 0, W, H); }
    const l = c.lines && !this.calm.matches ? ks(c.lines, u) : 0; if (l > .02) { g.fillStyle = '#f4f7ff'; g.globalAlpha = Math.min(.9, l); g.beginPath(); for (let i = 0; i < 38; i++) { const a = (i + Math.random()) / 38 * Math.PI * 2, t = .003 + Math.random() * .012, r = R * (.95 - Math.random() * .45 * l); g.moveTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); g.lineTo(W / 2 + Math.cos(a - t) * R * 1.1, H / 2 + Math.sin(a - t) * R * 1.1); g.lineTo(W / 2 + Math.cos(a + t) * R * 1.1, H / 2 + Math.sin(a + t) * R * 1.1); } g.fill(); g.globalAlpha = 1; }
    if (c.cracks && q >= c.cracks[0]) { const [a, b, x, y] = c.cracks, S = c.net ||= shards(W, H, x * W, y * H), far = Math.hypot(W, H) * Math.pow(cl((q - a) / (b - a), 0, 1), .6) + 20; g.lineJoin = 'round'; for (const [w, k] of [[.0055, '#05060a99'], [.0024, '#f6f9ff']]) { g.strokeStyle = k; g.lineWidth = Math.max(1, Math.min(W, H) * w); g.beginPath(); for (const L of S.lines) if (L.r < far) { g.moveTo(L.p[0], L.p[1]); g.lineTo(L.p[2], L.p[3]); } g.stroke(); } }
    if (c.bars) { const b = ks(c.bars, u) * H; g.fillStyle = '#05060a'; g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b); }
    if (c.black && q >= c.black) { g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H); } g.restore();
  }
  /* what is on the screen just now comes apart along its cracks, and falls away from whatever is next */
  break(c) { const { cv } = this, W = cv.width, H = cv.height, o = this.pane ||= document.createElement('canvas'); o.width = W; o.height = H; o.getContext('2d').drawImage(cv, 0, 0); this.glass = { t: this.t, S: c.net || shards(W, H, W / 2, H / 2) }; c.smash = 0; }
  fall() {
    const g = this.g, H = this.cv.height, t = this.t - this.glass.t; if (t > 48 || t < 0) { this.glass = null; return; } g.save(); for (const s of this.glass.S.bits) { const k = 1 + t * s.v * .012, x = s.x + s.dx * t * s.v, y = s.y + s.dy * t * s.v + t * t * H * .00042; g.save(); g.globalAlpha = cl((48 - t) / 14, 0, 1); g.translate(x, y); g.rotate(s.w * t); g.scale(k, k); g.beginPath(); s.p.forEach((q, i) => i ? g.lineTo(q[0] - s.x, q[1] - s.y) : g.moveTo(q[0] - s.x, q[1] - s.y)); g.closePath(); g.save(); g.clip(); const b = s.b; g.drawImage(this.pane, b[0], b[1], b[2], b[3], b[0] - s.x, b[1] - s.y, b[2], b[3]); g.restore(); g.strokeStyle = '#eef4ffcc'; g.lineWidth = 1.5; g.stroke(); g.restore(); } g.restore();
  }
  /* the instant it lands: black and white, as hard as ink, with lines tearing in from the edges */
  ink(b, x, y, w, h, q) {
    const g = this.g, { width: W, height: H } = this.cv; g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'color-dodge'; g.fillStyle = '#5c5c5c'; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'color-burn'; g.fillStyle = '#8a8a8a'; g.fillRect(x, y, w, h); g.fillRect(x, y, w, h);
    if (q < INK / 2) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(x, y, w, h); } g.globalCompositeOperation = 'source-over'; g.fillStyle = q < INK / 2 ? '#05060a' : '#fff';
    const R = Math.hypot(W, H) / 2, n = 46; g.beginPath(); for (let i = 0; i < n; i++) { const a = (i + Math.random() * .8) / n * Math.PI * 2, t = .006 + Math.random() * .022, r = R * (.42 + Math.random() * .4); g.moveTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); g.lineTo(W / 2 + Math.cos(a - t) * R * 1.1, H / 2 + Math.sin(a - t) * R * 1.1); g.lineTo(W / 2 + Math.cos(a + t) * R * 1.1, H / 2 + Math.sin(a + t) * R * 1.1); } g.fill();
  }
  skip() { const e = this.end; this.stop(); e?.(); }
  stop() { if (this.tail) document.body.classList.remove('tail'); this.tail = 0; this.glass = null; this.men?.forEach(b => b?.close()); this.men = null; this.cuts?.forEach(c => c.bmp.forEach(b => b?.close?.())); this.cuts = []; this.on = false; document.body.classList.remove('cine'); this.t = 0; this.cv.style.visibility = 'hidden'; }
}
/* before the first bell: nose to nose, each on his own half */
export const nose = (a, b) => [{ id: a, part: 'n', shot: 'nose', for: 80, rate: .75, side: 'l', push: .1, cx: .5 }, { id: b, part: 'n', shot: 'nose', for: 80, rate: .75, side: 'r', flip: 1, push: .1, cx: .5, with: 1 }];
/* who has a walk-on and a win of his own (part w), and for how long he walks on. Kept short: it is before every match */
export const WALKS = { ro: [['foot', 64, 1, .04], ['eye', 60, 1, .1], ['walk', 128, 1, .03]] };
export const walkon = id => WALKS[id].map(([shot, n, rate, push]) => ({ id, part: 'w', shot, for: n, rate, push })), walks = id => WALKS[id]?.reduce((n, q) => n + q[1], 0) || 0;
/* the match is won: the hole that's left and him in front of the sun. After an ending that was a film already, only the sun */
export const triumph = (id, short) => [...short ? [] : [{ id, part: 'w', shot: 'hole', for: 86, push: .06 }], { id, part: 'w', shot: 'sun', for: 190, rate: .8, push: .05 }];
/* everybody else: out of the smoke */
export const last = w => [{ id: w, part: 'a', shot: 'win', for: 128, push: .04 }];
/* what each shot sounds like: [name, how loud, seconds after it starts] */
export const HEARD = { /* out of the pose in the face-off (charge.js): the one that wins it */ poseH: [['boom', 1, .36], ['ooh', .8, .4]], poseG: [['grab', 1.3, .36], ['bigswing', 1.3, .84]], poseT: [['heavy', 1.1, 0], ['smash', 1, 0], ['ooh', 1, .1]], poseB: [['block', 1.4, .38], ['boom', .7, .4], ['burst', .8, .74]], stomp: [['slam', 1, .3], ['quake', 1, .3]], rush: [['bigswing', 1, 0], ['step', 3, .1], ['step', 3, .28]], fist: [['bigswing', 1.2, 0]], ball: [['thud', 1.5, .13], ['bigswing', .8, .16]], dive: [['bigswing', .8, .1]], hit: [['heavy', 1.1, 0], ['smash', 1, 0], ['ooh', 1, .05]], sky: [['bigswing', .6, .08]], car: [['crunch', 1.15, .15], ['slam', 1, .15], ['clatter', .8, .4]], crater: [['quake', 1.2, 0], ['slam', 1, 0], ['clatter', .8, .25], ['cheer', 1, .3]], nose: [['drone', 1, 0]], foot: [['bigswing', .5, .1], ['slam', 1.1, .38], ['quake', .9, .4], ['clatter', .6, .6]], eye: [['drone', 1.2, 0]], walk: [['quake', .7, 0], ['clatter', .5, .5], ['bigswing', .6, .95], ['step', 2.8, 1.27], ['slam', 1, 1.27], ['clatter', .8, 1.4]], hole: [['quake', 1.1, 0], ['clatter', .7, .4]], sun: [['drone', 1.2, 0], ['cheer', 1, .7]], win: [['drone', 1.2, 0], ['cheer', 1, .9]],
  street: [['step', .1, 0], ['bigswing', .7, .1], ['clatter', .7, .45]], yank: [['bigswing', 1.1, 0], ['slam', .8, .3]], bash: [['heavy', 1.1, .02], ['crunch', .8, .2], ['heavy', 1.1, .32], ['smash', .8, .52]], runway: [['bigswing', .6, 0], ['slam', .6, .15]], kick: [['heavy', 1.2, .05], ['bigswing', .9, .15]], land: [['slam', 1, 0], ['clatter', .8, .2], ['ooh', 1, .1]], time: [['tick', 1, .2], ['tick', 1, .45]] };
