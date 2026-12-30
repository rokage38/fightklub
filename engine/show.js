/* A fighter doing a move on a menu, over and over: his own drawings on a flat canvas, away from the arena. For the screens in hand.js where he picks something to learn or looks through what he has.
   Only the drawings a move needs are cut out of the sheets, at the size they are shown, and the sheets are put away again. They are the same files the fight uses, so nothing is fetched twice. */
import { blow, LIKE } from './combos.js';
import { STEPS } from '../world/skills.js';
const BASE = new URL('../art/', import.meta.url), FIRST = { L: 'jab', H: 'kick', dL: 'low', dH: 'sweep', fL: 'cross', fH: 'lunge' }, calm = matchMedia('(prefers-reduced-motion:reduce)');
/* what a skill set or a power-up looks like, as moves */
const STYLE = [['jab', 'cross', 'kick'], ['jab', 'cross', 'hook', 'cross'], ['toss'], ['block', 'cross'], ['block', 'low'], ['cross', 'hook', 'lunge']];
/* the moves on the way through a card, in order. M: what he has drawings for */
export function moves(id, c, M) {
  const ok = m => M[m] ? m : M[LIKE[m]] ? LIKE[m] : 'jab'; if (c.t === 'p') return ['roar']; if (c.t === 's') return STYLE[c.i].map(ok); if (!c.keys) return [ok(c.mv)];
  return c.keys.map((k, i) => { if (!i) return ok(FIRST[k] || 'jab'); if (i === c.keys.length - 1) return ok(c.mv); const s = c.keys.slice(0, i + 1).join(' '); return ok(blow(id, s) || STEPS[s]?.[0] || (k.endsWith('H') ? 'kick' : 'cross')); });
}
const books = new Map(), sheets = new Map();
const book = id => { let p = books.get(id); if (!p) { p = fetch(new URL(id + '.json', BASE)).then(r => { if (!r.ok) throw Error('No drawings for ' + id); return r.json(); }); books.set(id, p); p.catch(() => books.delete(id)); } return p; };
/* one sheet at a time is unpacked, whoever asks: they are big */
let line = Promise.resolve(); const next = f => { const p = line.then(f); line = p.catch(() => {}); return p; };
/* the cut out drawings of one fighter: number to { c, x, y, w, h } in metres */
function cuts(id, small, ppm) { const k = id + small + Math.round(ppm / 70); let s = sheets.get(k); if (!s) { sheets.clear(); s = { ppm, got: new Map() }; sheets.set(k, s); } return s; }
async function cut(id, want, small, ppm) {
  const j = await book(id), S = cuts(id, small, ppm), need = {}; for (const n of want) if (!S.got.has(n)) (need[j.spots[n][0]] ||= []).push(n);
  const files = {}; for (const a in need) { files[a] = fetch(new URL(`${small ? 's/' : ''}${id}-${a}.webp`, BASE)).then(r => { if (!r.ok) throw Error('No picture'); return r.blob(); }); files[a].catch(() => {}); }
  await Promise.all(Object.entries(need).map(([a, l]) => next(async () => {
    l = l.filter(n => !S.got.has(n)); if (!l.length) return; const u = URL.createObjectURL(await files[a]), img = new Image(); img.src = u; await img.decode(); const q = small ? .5625 : 1, k = Math.min(1, S.ppm / (j.ppm * q));
    for (const n of l) { const [, x, y, w, h, ox, oy] = j.spots[n], c = document.createElement('canvas'), W = Math.max(1, Math.ceil(w * q * k)), H = Math.max(1, Math.ceil(h * q * k)); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, x * q, y * q, w * q, h * q, 0, 0, W, H); S.got.set(n, { c, x: ox / j.ppm, y: oy / j.ppm, w: w / j.ppm, h: h / j.ppm }); }
    URL.revokeObjectURL(u); img.src = '';
  }))); return S.got;
}
export const forget = () => sheets.clear();

export class Show {
  /* small: the phone's set of drawings. at: where he stands on the canvas, 0 to 1 across. tall: how many metres fit in it. foot: how far up his feet are, 0 to 1. step(n): the nth press has just landed */
  constructor(canvas, { small = false, at = .44, tall = 2.15, foot = .05, step } = {}) { Object.assign(this, { cv: canvas, g: canvas.getContext('2d'), small, at, tall, foot, step, n: 0, raf: 0, live: false }); }
  fit() { const c = this.cv, q = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * q), h = Math.round(c.clientHeight * q); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } this.ppm = c.height / this.tall; /* cut for the most a screen shows of him, because what he stands in may still be growing */ this.cp = innerHeight * q * .66 / this.tall; }
  /* a card (deck.js), and whether he does it or only stands there about to */
  async set(id, card, live = true) {
    const me = ++this.n; this.live = live; const j = await book(id); if (me !== this.n) return; const M = j.moves, l = moves(id, card, M), T = []; let t = 0; const put = (f, s, x = {}) => { T.push({ f, t, ...x }); t += s; };
    l.forEach((mv, i) => { const m = M[mv], last = i === l.length - 1, s = 1 / (m.fps * (last || l.length < 3 ? 1 : 1.2)), hit = m.hit?.[0], end = last || !m.hit ? m.f.length : Math.min(m.f.length, Math.max((m.chain || 0) + 1, m.hit[1] + 2)); for (let q = 0; q < end; q++) put(m.f[q], q === hit ? s + (last ? .13 : .05) : s, { i, hit: q === hit && { x: m.tip || .8, y: m.y || 1.2, big: last }, r: m.r?.[q] || 0 }); if (!m.hit && mv === 'block') put(m.f[m.hold ?? m.f.length - 1], .28, { i, r: 0 }); });
    const I = M.idle, back = T.at(-1).r; for (let q = 0; q < Math.min(I.f.length, 26); q++) put(I.f[q], 1 / (I.fps || 24), { i: -1, r: 0, back: Math.max(0, 1 - q / 7) * back });
    const still = T.find(q => q.hit?.big) || T[Math.floor(T.findIndex(q => q.i < 0) / 2)], fr = live ? [...new Set(T.map(q => q.f))] : [still.f]; this.fit(); const got = await cut(id, new Set([still.f]), this.small, this.cp); if (me !== this.n) return; this.got = got; this.draw(still, 0); this.cv.classList.add('in'); if (!live || calm.matches) return;
    await cut(id, fr, this.small, this.cp); if (me !== this.n) return; this.T = T; this.len = t; this.t0 = performance.now(); this.was = -1; cancelAnimationFrame(this.raf); const go = now => { if (me !== this.n || !this.cv.isConnected) return; const a = (now - this.t0) / 1000 % this.len; let k = T.length - 1; while (k && T[k].t > a) k--; const q = T[k]; if (Math.abs(this.cv.clientHeight * Math.min(devicePixelRatio || 1, 2) - this.cv.height) > 2) { this.fit(); this.was = -1; } if (k !== this.was) { let h = null; for (let b = k; b >= 0 && b > k - 4; b--) if (T[b].hit) { h = T[b]; break; } this.draw(q, h ? 1 - (k - T.indexOf(h)) / 4 : 0, h); if (q.i !== this.wi) { this.wi = q.i; this.step?.(q.i); } this.was = k; } this.raf = requestAnimationFrame(go); }; this.raf = requestAnimationFrame(go);
  }
  stop() { this.n++; cancelAnimationFrame(this.raf); this.wi = undefined; }
  clear() { this.stop(); this.cv.classList.remove('in'); this.g.clearRect(0, 0, this.cv.width, this.cv.height); }
  /* q: which drawing. b: how fresh the blow is, 1 to 0 */
  draw(q, b, h) {
    const { g, cv, ppm } = this, d = this.got.get(q.f); if (!d) return; const X = cv.width * this.at + (q.back ?? q.r ?? 0) * ppm * .55, Y = cv.height * (1 - this.foot); g.clearRect(0, 0, cv.width, cv.height);
    g.save(); g.translate(X, Y); g.scale(1, .13); const s = g.createRadialGradient(0, 0, 0, 0, 0, ppm * .62); s.addColorStop(0, '#05060fcc'); s.addColorStop(.6, '#05060f77'); s.addColorStop(1, '#05060f00'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, ppm * .62, 0, 7); g.fill(); g.restore();
    g.drawImage(d.c, X + d.x * ppm, Y + d.y * ppm, d.w * ppm, d.h * ppm); if (b > 0 && h) this.spark(X + h.hit.x * ppm, Y - h.hit.y * ppm, b, h.hit.big);
  }
  /* where it lands: a torn white star with an edge, bigger for the last blow */
  spark(x, y, b, big) { const { g, ppm } = this, R = ppm * (big ? .34 : .17) * (1.25 - b * .35), n = 9; g.save(); g.translate(x, y); g.rotate(b * .5); g.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? R * (.3 + (1 - b) * .25) : R * (.72 + .28 * Math.abs(Math.sin(i * 2.3))), a = i * Math.PI / n; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.globalAlpha = Math.min(1, b * 1.6); g.fillStyle = big ? '#fff6c9' : '#fff'; g.strokeStyle = '#0a0d1a'; g.lineWidth = ppm * .018; g.stroke(); g.fill(); g.restore(); }
}
