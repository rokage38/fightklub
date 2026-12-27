/* The full-screen shots: a fighter filmed on his own, cut together on the spot with whoever he is fighting. Made by tools/reel.py into img/reels/<id>-<part>.reel:
   four bytes that say how long the list is, the list { w, h, fps, shots: { name: [first, how many] }, sizes }, and then every drawing one after another.
   part n is the stare-down (nose), small, so that it is there first. Part a is what he does to somebody (stomp, rush, fist, dive, win), part v is what is done to him (hit, sky, car, crater).
   Drawings are unpacked a few ahead and let go again, so a phone never holds more than a handful. No sheet, no shot: the fight goes on without it. */
/* a phone on its side is wider than the drawings, so the top or the bottom is lost. How far down each shot is held, from the start of it to the end: heads stay in, and the stamp tilts down with the foot */
const HALF = [.5, .5], CY = { nose: [.4, .4], stomp: [0, .35], rush: [0, 0], fist: [.15, .3], dive: [.3, .3], win: [0, 0], hit: [.3, .3], car: [.6, .6] };
const INK = 6, APART = 75, BLOW = { hit: 1, car: 1, crater: 1 };
const AHEAD = 9, packs = new Map();
const cl = (v, a, b) => v < a ? a : v > b ? b : v;

export function pack(id, part) {
  const k = `${id}-${part}`; if (packs.has(k)) return packs.get(k); const o = { ready: false }; packs.set(k, o);
  o.wait = fetch(`img/reels/${k}.reel`, { priority: part === 'n' ? 'auto' : 'low' }).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(async b => {
    const n = new DataView(await b.slice(0, 4).arrayBuffer()).getUint32(0, true), L = JSON.parse(await b.slice(4, 4 + n).text()); let at = 4 + n; o.f = L.sizes.map(s => { const q = b.slice(at, at + s, 'image/webp'); at += s; return q; }); Object.assign(o, { w: L.w, h: L.h, fps: L.fps, shots: L.shots, ready: true });
  }).catch(() => { packs.delete(k); }); return o;
}
export class Reel {
  /* cv: a canvas over the game. hear(cut): a new shot has started */
  constructor(cv, hear) { this.cv = cv; this.g = cv.getContext('2d', { alpha: true }); this.hear = hear; this.on = false; this.calm = matchMedia('(prefers-reduced-motion:reduce)'); }
  /* one after another, so that a friend's line isn't filled while the fight is on */
  async warm(ids, parts = 'av') { for (const part of parts) for (const id of new Set(ids)) { const p = pack(id, part).wait; if (part !== 'n') await p; } }
  has(id, part, shot) { return !!packs.get(`${id}-${part}`)?.shots?.[shot]; }
  /* everything a special between these two could need is here */
  full(ids) { return ids.every(id => this.has(id, 'a', 'fist') && this.has(id, 'v', 'crater')); }
  /* cuts: [{ id, part, shot, for: ticks, from: 0 to 1, rate, flip, push: how much it grows, pull: how much closer it starts, spin: how far the whole picture turns, side: 'l' or 'r' for half a screen }]. Cuts with the same start time ('with') share the screen. Those that haven't arrived are left out */
  play(cuts, end) {
    const L = cuts.filter(c => this.has(c.id, c.part, c.shot)); if (L.length < cuts.length * .6) return false; this.stop(); let t = 0, last = 0;
    this.cuts = L.map(c => { const P = packs.get(`${c.id}-${c.part}`), [a, n] = P.shots[c.shot], at = c.with ? last : t; last = at; t = Math.max(t, at + c.for); const step = 60 / P.fps / (c.rate || 1), first = a + Math.floor((c.from || 0) * n), many = Math.min(a + n - first, Math.ceil(c.for / step)); return { ...c, P, at, step, first, many, bmp: [], asked: 0, shown: null }; });
    let was = -APART; if (!this.calm.matches) for (const c of this.cuts) if ((c.struck || c.shot === 'hit' || c.shot === 'crater') && c.at - was >= APART) { c.ink = 1; was = c.at; }      // never twice within a second and a bit, so it can't flicker
    this.len = t; this.t = 0; this.end = end; this.n = -1; this.on = true; { const c = this.cuts[0]; if (this.pre?.k === `${c.id} ${c.shot} ${c.first}`) { c.bmp = this.pre.bmp; c.asked = c.bmp.length; this.pre = null; } } document.body.classList.add('cine'); this.size(); this.ask(); return true;
  }
  /* the first drawings of what may be about to happen, so that it is there the instant it does */
  prime(c) {
    this.drop(); if (!c || !this.has(c.id, c.part, c.shot)) return; const P = packs.get(`${c.id}-${c.part}`), [a, n] = P.shots[c.shot], first = a + Math.floor((c.from || 0) * n), o = this.pre = { k: `${c.id} ${c.shot} ${first}`, bmp: [] };
    for (let i = 0; i < Math.min(6, a + n - first); i++) createImageBitmap(P.f[first + i]).then(b => { if (this.pre === o) o.bmp[i] = b; else b.close(); }).catch(() => {});
  }
  drop() { this.pre?.bmp.forEach(b => b?.close?.()); this.pre = null; }
  /* the fight itself says how far along it is (ticks): both sides of a line see the same drawing, and it stands still when the fight does */
  at(t) { if (!this.on) return false; this.t = Math.max(.001, t); return this.step(0); }
  size() { const r = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, 1400 / (Math.max(innerWidth, innerHeight) * r)); this.cv.width = innerWidth * r * k | 0; this.cv.height = innerHeight * r * k | 0; }
  ask() {
    const pair = this.cuts.some(q => q.with), go = (c, i) => { c.asked = i + 1; createImageBitmap(c.P.f[c.first + i]).then(b => { if (this.on && this.cuts.includes(c)) c.bmp[i] = b; else b.close(); }).catch(() => {}); };
    if (pair) { for (let n = 0; n < 5; n++) for (const c of this.cuts) { const i = Math.max(0, Math.floor((this.t - c.at) / c.step)) + n; if (i >= c.asked && i < c.many) go(c, i); } return; }      // two at once: turn and turn about, so that both are there together
    let room = AHEAD; for (const c of this.cuts) { if (this.t >= c.at + c.for) continue; const now = Math.max(0, Math.floor((this.t - c.at) / c.step)); for (let i = Math.max(now, c.asked); i < c.many && i < now + AHEAD && room > 0; i++) { room--; go(c, i); } if (c.asked < c.many) break; }
  }
  /* dt in ticks. False once it is over */
  step(dt) {
    if (!this.on) return false; const first = this.cuts[0]; if (this.t === 0 && (!first.bmp[0] || this.cuts[1]?.with && !this.cuts[1].bmp[0]) && (this.late = (this.late || 0) + dt) < (first.side ? 45 : 24)) return true; const half = first.side && this.t === 0 && this.late >= 45; this.late = 0; if (half) { const e = this.end; this.stop(); e?.(); return false; }      // the first drawing is on its way: a moment's black, and no longer than that
    this.t += dt; if (this.t >= this.len) { const e = this.end; this.stop(); e?.(); return false; } this.ask(); const { g, cv } = this, W = cv.width, H = cv.height, tall = H > W * 1.12;      // a phone held upright: a wide band across the middle, or a punch would start outside the picture
    if (cv.style.visibility !== 'visible') cv.style.visibility = 'visible';
    this.cuts.forEach((c, k) => {
      const q = this.t - c.at; if (q >= c.for) { c.bmp.forEach(b => b?.close?.()); c.bmp = []; c.shown = null; return; } if (q < 0) return; if (k > this.n) { this.n = k; this.hear?.(c); }
      let i = Math.min(c.many - 1, Math.floor(q / c.step)); while (i > 0 && !c.bmp[i]) i--; const b = c.bmp[i]; if (b && c.shown !== b) { for (let j = 0; j < i; j++) { c.bmp[j]?.close?.(); c.bmp[j] = null; } c.shown = b; } if (!c.shown) return;
      const u = cl(q / c.for, 0, 1), spin = this.calm.matches ? 0 : (c.spin || 0) * (u - .5), grow = (1 + (c.push ?? .06) * u + (c.pull || 0) * Math.pow(1 - u, 3)) * (1 + Math.abs(spin) * 1.1) * (1 + (c.burst || 0) * Math.pow(u, 5)) + (this.calm.matches ? 0 : (c.struck || BLOW[c.shot] ? .12 : .05) * Math.pow(cl(1 - q / 9, 0, 1), 2)), shock = this.calm.matches || !(c.struck || BLOW[c.shot]) ? 0 : Math.min(W, H) * .028 * Math.pow(cl(1 - q / 16, 0, 1), 2), sx = shock * Math.sin(q * 2.9), sy = shock * Math.cos(q * 3.7), half = c.side, w = half && W > H ? W * .56 : W, h = half && W <= H ? H * .5 : tall ? Math.min(H, W * 1.12) : H, x0 = half === 'r' && W > H ? W - w : 0, y0 = half === 'r' && W <= H ? H - h : (H - h) / (half ? 1e9 : 2), s = Math.max(w / c.P.w, h / c.P.h) * grow, cx = c.cx ?? .5;
      g.save(); if (tall && !half) { g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H); g.beginPath(); g.rect(0, y0, w, h); g.clip(); } if (half) { const cut = Math.min(W, H) * .07; g.beginPath(); if (W > H) half === 'l' ? (g.moveTo(0, 0), g.lineTo(W / 2 + cut, 0), g.lineTo(W / 2 - cut, H), g.lineTo(0, H)) : (g.moveTo(W / 2 + cut, 0), g.lineTo(W, 0), g.lineTo(W, H), g.lineTo(W / 2 - cut, H)); else half === 'l' ? (g.moveTo(0, 0), g.lineTo(W, 0), g.lineTo(W, H / 2 - cut), g.lineTo(0, H / 2 + cut)) : (g.moveTo(0, H / 2 + cut), g.lineTo(W, H / 2 - cut), g.lineTo(W, H), g.lineTo(0, H)); g.clip(); }
      const dw = c.P.w * s, dh = c.P.h * s, dx = x0 + cl(w / 2 - dw * (c.flip ? 1 - cx : cx), w - dw, 0), at = CY[c.shot] || HALF, dy = y0 + (h - dh) * (at[0] + (at[1] - at[0]) * cl(u * 1.6, 0, 1)); if (spin) { g.translate(W / 2, H / 2); g.rotate(spin); g.translate(-W / 2, -H / 2); } if (c.flip) { g.translate(dx * 2 + dw, 0); g.scale(-1, 1); } g.imageSmoothingQuality = 'high'; g.drawImage(c.shown, dx + sx, dy + sy, dw, dh);
      if (c.tint) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = .4; g.fillStyle = c.tint; g.fillRect(dx, dy, dw, dh); g.globalAlpha = 1; }
      if (c.ink && q < INK) this.ink(c.shown, dx + sx, dy + sy, dw, dh, q); g.restore();
    });
    if (this.cuts.some(c => c.side && this.t >= c.at && this.t < c.at + c.for)) { const cut = Math.min(W, H) * .07; g.lineWidth = Math.min(W, H) * .012; g.strokeStyle = '#ece9dd'; g.beginPath(); W > H ? (g.moveTo(W / 2 + cut, 0), g.lineTo(W / 2 - cut, H)) : (g.moveTo(0, H / 2 + cut), g.lineTo(W, H / 2 - cut)); g.stroke(); }
    return true;
  }
  /* the instant it lands: black and white, as hard as ink, with lines tearing in from the edges */
  ink(b, x, y, w, h, q) {
    const g = this.g, { width: W, height: H } = this.cv; g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'color-dodge'; g.fillStyle = '#5c5c5c'; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'color-burn'; g.fillStyle = '#8a8a8a'; g.fillRect(x, y, w, h); g.fillRect(x, y, w, h);
    if (q < INK / 2) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(x, y, w, h); } g.globalCompositeOperation = 'source-over'; g.fillStyle = q < INK / 2 ? '#05060a' : '#fff';
    const R = Math.hypot(W, H) / 2, n = 46; g.beginPath(); for (let i = 0; i < n; i++) { const a = (i + Math.random() * .8) / n * Math.PI * 2, t = .006 + Math.random() * .022, r = R * (.42 + Math.random() * .4); g.moveTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); g.lineTo(W / 2 + Math.cos(a - t) * R * 1.1, H / 2 + Math.sin(a - t) * R * 1.1); g.lineTo(W / 2 + Math.cos(a + t) * R * 1.1, H / 2 + Math.sin(a + t) * R * 1.1); } g.fill();
  }
  skip() { const e = this.end; this.stop(); e?.(); }
  stop() { this.cuts?.forEach(c => c.bmp.forEach(b => b?.close?.())); this.cuts = []; this.on = false; document.body.classList.remove('cine'); this.t = 0; this.cv.style.visibility = 'hidden'; }
}
/* before the first bell: nose to nose, each on his own half */
export const nose = (a, b) => [{ id: a, part: 'n', shot: 'nose', for: 80, rate: .75, side: 'l', push: .1, cx: .5 }, { id: b, part: 'n', shot: 'nose', for: 80, rate: .75, side: 'r', flip: 1, push: .1, cx: .5, with: 1 }];
/* the match is won: out of the smoke */
export const last = w => [{ id: w, part: 'a', shot: 'win', for: 128, push: .04 }];
/* what each shot sounds like: [name, how loud, seconds after it starts] */
export const HEARD = { stomp: [['slam', 1, .3], ['boom', 1, .3]], rush: [['bigswing', 1, 0], ['step', 3, .1], ['step', 3, .28]], fist: [['bigswing', 1.2, 0], ['boom', 1, .3]], dive: [['bigswing', .8, 0], ['bigswing', 1.1, .25]], hit: [['heavy', 1.1, 0], ['ooh', 1, .05]], sky: [['swing', 1, 0], ['bigswing', .7, .1]], car: [['slam', 1.1, .15], ['clang', .9, .17], ['clatter', 1, .3]], crater: [['boom', 1.1, 0], ['slam', 1.1, 0], ['clatter', .8, .25], ['cheer', 1, .3]], nose: [['drone', 1, 0]], win: [['drone', 1.2, 0], ['cheer', 1, .9]] };
