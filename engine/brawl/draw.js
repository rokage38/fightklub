/* The platform fight on the screen. Flat, so no 3D and no waiting for it: the small set of everybody's sheets (art/s), the street behind (img/back-*) and the bus and cars out of img/. */
import { STAGE, WHO } from './sim.js';
const at = f => new URL(`../../${f}`, import.meta.url).href, SMALL = .5625, TAU = Math.PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const COLOUR = ['#3d8bff', '#ff4b57', '#ffc531', '#43d67c'];
async function pull(u, n = 0) { try { const r = await fetch(u, { signal: AbortSignal.timeout?.(60000) }); if (!r.ok) throw Error(u); return await r.blob(); } catch (e) { if (n > 2) throw e; await new Promise(q => setTimeout(q, 700 * (n + 1))); return pull(u, n + 1); } }
async function bitmap(b) { try { return await createImageBitmap(b); } catch { const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); return i; } }
const pics = {}; export const picture = f => pics[f] ||= pull(at(`img/${f}.webp`)).then(bitmap);
/* somebody's sheets: once, and kept. Only the four last asked for, so a phone never holds everybody */
const men = new Map();
export function man(id, step) {
  if (men.has(id)) { const p = men.get(id); men.delete(id); men.set(id, p); return p; }
  const p = (async () => { const j = JSON.parse(await (await pull(at(`art/${id}.json`))).text()); j.sheet = await Promise.all(Array.from({ length: j.sheets }, async (_, k) => { const b = await bitmap(await pull(at(`art/s/${id}-${k}.webp`))); step?.(1 / j.sheets); return b; })); j.k = j.ppm; return j; })();
  men.set(id, p); p.catch(() => men.delete(id)); return p;
}
export function tidy(keep) { for (const [id, p] of men) if (men.size > 5 && !keep.includes(id)) { men.delete(id); p.then(j => j.sheet.forEach(b => b.close?.())); } }

/* which drawing, and how it is held: { mv, n, turn, lean } */
export function pose(f, art, t) {
  const A = art.moves, len = k => A[k].f.length, loop = (k, r = 1) => (t * A[k].fps * r / 60) % len(k);
  if (f.st === 'stun') { if (!f.on && f.kb > 9) { const n = Math.min(3 + (f.at / 7 | 0), 5); return { mv: 'down', n: Math.min(n, len('down') - 1), turn: f.kb > 16 ? -f.at * 16 : -10 }; } return { mv: 'hit', n: Math.min(len('hit') - 1, f.at / Math.max(8, f.stun + f.at) * len('hit') * 1.1) }; }
  if (f.st === 'hit') { const last = len(f.m.mv) - 1, q = f.m.turn ? cl(f.n / f.m.a.hit[0], 0, 1) : 0, deep = f.id === 'pun' || f.id === 'hass' || f.id === 'ahmz' || f.id === 'yas' ? .45 : 1; return { mv: f.m.mv, n: Math.min(last, f.n), turn: (f.m.turn || 0) * q * deep }; }
  if (f.mv === 'dash') { const k = A.run ? 'run' : 'walk'; return { mv: k, n: 0, turn: 20 }; }
  if (f.mv === 'run') { const v = Math.abs(f.vx); return A.run ? { mv: 'run', n: loop('run', v / 7 * 1.25) } : { mv: 'walk', n: loop('walk', cl(v / 7, .4, 1.2) * 46 / A.walk.fps * len('walk') / 20), turn: v / 7.6 * 13 }; }
  if (f.mv === 'crouch') return { mv: 'crouch', n: Math.min(len('crouch') - 1, f.at / 3) };
  if (f.mv === 'land') return { mv: 'land', n: Math.min(len('land') - 1, (9 - (f.land || 0)) / 9 * len('land')) };
  if (f.mv === 'wall') return { mv: 'air', n: len('air') / 2, turn: -8 };
  if (f.mv === 'air' || !f.on) { if (f.flip > 0) { const q = 1 - f.flip / 24; return { mv: 'air', n: len('air') / 2, turn: 360 * (1 - (1 - q) ** 1.7) }; } return { mv: 'air', n: (q => q + cl((13 - f.vy) / 26, 0, .99) * (len('air') - q))(f.id === 'ahmz' ? 2 : 1), turn: cl(f.vx * f.d, -6, 6) * .9 }; }
  if (f.mv === 'roar') return { mv: 'roar', n: Math.min(len('roar') - 1, f.at * A.roar.fps / 60) };
  return { mv: 'idle', n: loop('idle') };
}
const CARS = { taxi: { px: [900, 377], k: .0058, on: [130, 22], x: -4.6, y: 4.1, d: -1 }, four: { px: [900, 408], k: .0058, on: [40, 6], x: 4.45, y: 4.1, d: 1 } }, BUS = { k: .00837, on: [60, 64], x: -6.1 };
/* what each street is like. top: the sky above the picture. haze: over all of it, so whoever fights in front of it stands out */
export const STREETS = { edgware: { name: 'EDGWARE ROAD', top: '#2a1748', haze: 'rgba(24,14,52,.34)', chain: '#d9c9ff' }, mayfair: { name: 'MAYFAIR', top: '#d391b4', haze: 'rgba(86,48,92,.3)', chain: '#3b2a48' }, hallfield: { name: 'HALLFIELD ESTATE', top: '#8db9d8', haze: 'rgba(200,222,240,.36)', chain: '#4a5568' } };
export class View {
  constructor(canvas) { this.c = canvas; this.x = canvas.getContext('2d', { alpha: false }); this.cam = { x: 0, y: 1.6, z: 60 }; this.shake = 0; this.bits = []; this.beams = []; this.tmp = document.createElement('canvas'); this.tmp.width = this.tmp.height = 640; this.tx = this.tmp.getContext('2d'); this.skins = new Map(); this.size(); addEventListener('resize', () => this.size()); }
  size() { const d = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.75 : 2); this.w = innerWidth; this.h = innerHeight; this.d = d; this.c.width = Math.round(this.w * d); this.c.height = Math.round(this.h * d); }
  async street(id) {
    const S = STREETS[id], [b, bus, taxi, four] = await Promise.all([picture('back-' + id), picture('car-bus'), picture('car-taxi'), picture('car-four')]), c = document.createElement('canvas'), W = c.width = 2048, H = c.height = Math.round(2048 * b.height / b.width), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, W, H); x.fillStyle = S.haze; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H * .22); g.addColorStop(0, S.top); g.addColorStop(1, S.top + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H * .22); this.back = c; this.S = S; this.cars = { bus, taxi, four };
  }
  /* the people in it, all of them, and a bit of room. Never so close that a jump leaves the picture */
  look(s, dt, still) {
    const L = s.f.filter(f => f.lives > 0 && !f.out), C = this.cam; let x0 = -3, x1 = 3, y0 = -1, y1 = 3; if (L.length) { x0 = Math.min(...L.map(f => f.x)); x1 = Math.max(...L.map(f => f.x)); y0 = Math.min(...L.map(f => f.y)); y1 = Math.max(...L.map(f => f.y + 1.8)); } const O = STAGE.out; x0 = cl(x0, -O.x + 2, 9); x1 = cl(x1, -9, O.x - 2); y0 = cl(y0, O.low + 3, 6); y1 = cl(y1, 1, O.top - 2);
    if (still) { x0 = -5; x1 = 5; y0 = -1; y1 = 4.4; } const w = Math.max(18.5, x1 - x0 + 8), h = Math.max(8.2, y1 - y0 + 4.6), z = Math.min(this.w / w, this.h / h), q = 1 - Math.pow(.0025, dt), cx = (x0 + x1) / 2 * .82, cy = (y0 + y1) / 2 * .85 + .35; C.x += (cx - C.x) * q; C.y += (cy - C.y) * q; C.z += (z - C.z) * q * .8;
  }
  jump(s) { for (let i = 0; i < 40; i++) this.look(s, .2); }
  sx(x) { return (x - this.cam.x) * this.cam.z + this.w / 2; } sy(y) { return (this.cam.y - y) * this.cam.z + this.h * .53; }
  /* things flying about. kind: dust, spark, ring, star, smoke */
  add(kind, x, y, o = {}) { if (this.bits.length < 160) this.bits.push({ kind, x, y, vx: 0, vy: 0, t: 0, for: .4, r: .2, c: '#fff', a: Math.random() * TAU, ...o }); }
  dust(x, y, n = 5, v = 2, c = '#efe6ff') { for (let i = 0; i < n; i++) this.add('dust', x + (Math.random() - .5) * .4, y + .08, { vx: (Math.random() - .5) * v * 2, vy: Math.random() * v * .5, r: .07 + Math.random() * .1, for: .3 + Math.random() * .25, c }); }
  hit(e, c) { const p = cl(e.v / 16, .35, 1.7); this.add('star', e.x, e.y, { r: .3 + p * .42, for: .14 + p * .07, c: '#fff', edge: c }); this.add('ring', e.x, e.y, { r: .4 + p * .7, for: .2 + p * .08, c }); for (let i = 0; i < 4 + p * 7; i++) { const a = e.way * Math.PI / 180 + (Math.random() - .5) * 1.5, v = 4 + Math.random() * 10 * p; this.add('spark', e.x, e.y, { vx: Math.cos(a) * v * e.d, vy: Math.sin(a) * v, for: .16 + Math.random() * .2, c: Math.random() < .5 ? '#fff' : c, r: .05 }); } this.shake = Math.max(this.shake, e.big ? .34 : e.heavy ? .15 : .04); }
  /* gone over the edge: light comes back in from where he left */
  ko(e, c) { this.beams.push({ side: e.side, x: cl(e.x, -STAGE.out.x, STAGE.out.x), y: cl(e.y, STAGE.out.low, STAGE.out.top), c, t: 0 }); this.shake = .7; }
  /* one drawing with its feet at 0, 0 */
  pic(x, A, n) { const [k, X, Y, W, H, ox, oy] = A.spots[n], q = SMALL, p = 1 / A.ppm; x.drawImage(A.sheet[k], X * q, Y * q, W * q, H * q, ox * p, oy * p, W * p, H * p); }
  /* the same in one colour, on a canvas of its own. Returns where to put it */
  flat(A, n, c, skin) {
    const [k, X, Y, W, H, ox, oy] = A.spots[n], q = SMALL, w = Math.ceil(W * q), h = Math.ceil(H * q), T = this.tmp, x = this.tx; if (T.width < w + 4 || T.height < h + 4) { T.width = Math.max(T.width, w + 4); T.height = Math.max(T.height, h + 4); } x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w + 4, h + 4); x.drawImage(A.sheet[k], X * q, Y * q, W * q, H * q, 0, 0, w, h); x.globalCompositeOperation = 'source-atop'; x.fillStyle = c; x.fillRect(0, 0, w + 2, h + 2); return [w, h, ox / A.ppm, oy / A.ppm, W / A.ppm, H / A.ppm];
  }
  /* Pun goes green: only what is skin. Worked out once for each drawing */
  skin(A, n, c) {
    const key = A.sheet[0], K = this.skins.get(key) || new Map(); this.skins.set(key, K); if (K.has(n)) return K.get(n); const [k, X, Y, W, H] = A.spots[n], q = SMALL, w = Math.ceil(W * q), h = Math.ceil(H * q), o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(A.sheet[k], X * q, Y * q, W * q, H * q, 0, 0, w, h); const D = x.getImageData(0, 0, w, h), d = D.data, R = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 8) { const r = d[i], g = d[i + 1], u = cl((r / Math.max(1, g) - 1.18) / .2, 0, 1) * cl((r - g - 14) / 22, 0, 1); if (u) for (let j = 0; j < 3; j++) d[i + j] += (R[j] * (r / 255 * 1.25 + .02) - d[i + j]) * u; } x.putImageData(D, 0, 0); if (K.size > 90) K.delete(K.keys().next().value); K.set(n, o); return o;
  }
  fighter(f, A, px, py, t, ghost) {
    const x = this.x, z = this.cam.z, P = ghost || pose(f, A, t), M = A.moves[P.mv], n = M.f[Math.min(M.f.length - 1, Math.max(0, P.n | 0))], r = f.d * (P.turn || 0) * Math.PI / 180, grow = f.pw ? 1 + (f.B.grow - 1) * Math.min(1, f.pw / 20) : 1, mid = .95; f.shown = P;
    x.save(); x.translate(this.sx(px), this.sy(py)); if (f.stop && f.st === 'stun') x.translate((f.stop % 2 ? 1 : -1) * z * .05, 0); x.scale(z * grow, z * grow); if (r) { x.translate(0, -mid); x.rotate(r); x.translate(0, mid); } x.scale((ghost ? ghost.d : f.d) * (A.side || 1), 1);
    if (ghost) { const [w, h, ox, oy, W, H] = this.flat(A, n, ghost.c); x.globalAlpha = ghost.a; x.drawImage(this.tmp, 0, 0, w, h, ox, oy, W, H); x.restore(); return; }
    /* a line round him in his own colour, thicker with his power on */
    { const c = f.pw ? f.B.colour : COLOUR[f.i], e = (f.pw ? 3.4 + Math.sin(t * .4) : 1.7) / z, [w, h, ox, oy, W, H] = this.flat(A, n, c); x.globalAlpha = f.pw ? .95 : .8; for (const [a, b] of [[-e, 0], [e, 0], [0, -e], [0, e]]) x.drawImage(this.tmp, 0, 0, w, h, ox + a, oy + b, W, H); x.globalAlpha = 1; }
    if (f.pw && f.B.skin) { const [, , , W, H, ox, oy] = A.spots[n], p = 1 / A.ppm; x.drawImage(this.skin(A, n, f.B.skin), ox * p, oy * p, W * p, H * p); } else this.pic(x, A, n);
    const white = f.stop && f.st === 'stun' ? .75 : f.inv > 13 && (t >> 2) % 2 ? .45 : f.st === 'dodge' ? .5 : 0; if (white) { const [w, h, ox, oy, W, H] = this.flat(A, n, '#fff'); x.globalAlpha = white; x.drawImage(this.tmp, 0, 0, w, h, ox, oy, W, H); }
    x.restore();
  }
  vehicle(img, C) { const x = this.x, z = this.cam.z, [W, H] = C.px || [1600, 747]; x.save(); x.translate(this.sx(C.x), this.sy(C.y || 0)); x.scale(z * C.k * (C.d || 1), z * C.k); x.drawImage(img, -C.on[0], -C.on[1], W, H); x.restore(); }
  chain(X, y, up = 16) { const x = this.x, z = this.cam.z; x.lineCap = 'butt'; x.strokeStyle = '#0a0d1a'; x.lineWidth = z * .1; const a = this.sx(X), b = this.sy(y), c = this.sy(y + up); x.beginPath(); x.moveTo(a, b); x.lineTo(a, c); x.stroke(); x.strokeStyle = this.S.chain; x.lineWidth = z * .045; x.setLineDash([z * .13, z * .07]); x.lineDashOffset = 0; x.beginPath(); x.moveTo(a, b); x.lineTo(a, c); x.stroke(); x.setLineDash([]); }
  thing(kind, X, Y, turn, hot) {
    const x = this.x, z = this.cam.z; x.save(); x.translate(this.sx(X), this.sy(Y)); x.scale(z, z); if (hot) { const g = x.createRadialGradient(0, 0, .05, 0, 0, .8); g.addColorStop(0, '#fff2a8ee'); g.addColorStop(.4, '#ff8a2ba0'); g.addColorStop(1, '#ff4a1000'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, .8, 0, TAU); x.fill(); } x.rotate(turn); x.lineWidth = .045; x.lineJoin = 'round'; x.strokeStyle = '#12101c'; const box = (a, b, w, h, c) => { x.fillStyle = c; x.beginPath(); x.rect(a, b, w, h); x.fill(); x.stroke(); }, poly = (P, c) => { x.fillStyle = c; x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); x.stroke(); };
    if (kind === 'ball') { x.fillStyle = '#f7f6f2'; x.beginPath(); x.arc(0, 0, .2, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#1c1c22'; for (let i = 0; i < 6; i++) { const a = i * TAU / 5, r = i ? .15 : 0; x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, i ? .045 : .065, 0, TAU); x.fill(); } }
    else if (kind === 'chair') { box(-.2, -.42, .07, .8, '#5b6070'); box(.14, 0, .06, .38, '#5b6070'); box(-.22, -.05, .44, .1, '#e8e4da'); box(-.22, -.44, .1, .32, '#e8e4da'); }
    else if (kind === 'cone') { box(-.26, .18, .52, .08, '#ff6a1a'); poly([[-.17, .18], [.17, .18], [.05, -.32], [-.05, -.32]], '#ff6a1a'); poly([[-.12, .04], [.12, .04], [.085, -.1], [-.085, -.1]], '#f5f1e8'); }
    else if (kind === 'bin') { poly([[-.2, -.24], [.2, -.24], [.16, .28], [-.16, .28]], '#8b96a3'); box(-.24, -.31, .48, .08, '#5f6874'); }
    else if (kind === 'pad') { x.fillStyle = '#c93a2b'; x.beginPath(); x.roundRect(-.16, -.28, .32, .56, .1); x.fill(); x.stroke(); box(-.1, -.12, .2, .07, '#17151a'); }
    else { poly([[-.2, -.14], [-.03, -.14], [.06, 0], [.24, .04], [.24, .12], [-.2, .12]], '#f4f2ee'); box(-.21, .1, .46, .05, '#cfcac0'); } x.restore();
  }
  /* everything. a: how far between the last two steps, was: where they were */
  draw(s, art, dt, a = 1, was = [], still = false) {
    this.look(s, dt, still); const x = this.x, C = this.cam, W = this.w, H = this.h, t = s.t; this.shake = Math.max(0, this.shake - dt * 1.6); const jx = (Math.random() - .5) * this.shake * C.z * .5, jy = (Math.random() - .5) * this.shake * C.z * .5; x.setTransform(this.d, 0, 0, this.d, jx * this.d, jy * this.d); x.imageSmoothingQuality = 'medium';
    { /* the street: far away, so it moves half as much */ const q = this.back.height / this.back.width, z = C.z * .3 + Math.max(W * 1.9, H * 1.32 / q) / 110, bw = Math.max(80 * z, W * 1.75, H * 1.22 / q), bh = bw * q, X = W / 2 - bw / 2 - C.x * z * .8, Y = H * 1.24 - bh + C.y * z * .7; x.fillStyle = this.S.top; x.fillRect(-20, -20, W + 40, H + 40); x.drawImage(this.back, X, Y, bw, bh); if (Y + bh < H + 20) { x.fillStyle = '#191322'; x.fillRect(-20, Y + bh - 1, W + 40, H + 60 - Y - bh); } }
    this.chain(-3.4, 0); this.chain(3.4, 0); this.chain(-5, 4.05); this.chain(-6.9, 4.05); this.chain(4.9, 4.05); this.chain(7.05, 4.05); this.vehicle(this.cars.taxi, CARS.taxi); this.vehicle(this.cars.four, CARS.four); this.vehicle(this.cars.bus, BUS);
    if (s.orb) { const o = s.orb, X = this.sx(o.x), Y = this.sy(o.y + Math.sin(t * .07) * .08), r = C.z * (.34 + Math.sin(t * .15) * .025), g = x.createRadialGradient(X, Y, r * .2, X, Y, r * 2.6); g.addColorStop(0, '#f6ffd0'); g.addColorStop(.35, '#c8ff3da0'); g.addColorStop(1, '#c8ff3d00'); x.fillStyle = g; x.fillRect(X - r * 3, Y - r * 3, r * 6, r * 6); x.fillStyle = '#c8ff3d'; x.strokeStyle = '#0a0d1a'; x.lineWidth = r * .16; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#0a0d1a'; x.beginPath(); [[.12, -.62], [-.42, .12], [-.04, .12], [-.14, .62], [.42, -.14], [.04, -.14]].forEach(([a, b], i) => i ? x.lineTo(X + a * r, Y + b * r) : x.moveTo(X + a * r, Y + b * r)); x.fill(); }
    const L = s.f.filter(f => f.lives > 0 && !f.out), ps = L.map(f => { const w = was[f.i]; return w && Math.hypot(w[0] - f.x, w[1] - f.y) < 2 ? [w[0] + (f.x - w[0]) * a, w[1] + (f.y - w[1]) * a] : [f.x, f.y]; });
    L.forEach((f, i) => { /* his shadow on whatever is under him */ const under = [STAGE.bus, ...STAGE.soft].filter(p => f.x > p.x0 && f.x < p.x1 && p.y <= f.y + .05).sort((p, q) => q.y - p.y)[0]; if (under) { const h = f.y - under.y, k = cl(1 - h / 5, .25, 1); x.fillStyle = `rgba(8,6,16,${.42 * k})`; x.beginPath(); x.ellipse(this.sx(ps[i][0]), this.sy(under.y), C.z * .5 * k, C.z * .085 * k, 0, 0, TAU); x.fill(); }
      if (f.inv > 20 && !f.on) { const Y = this.sy(f.y); x.fillStyle = COLOUR[f.i] + '66'; x.beginPath(); x.ellipse(this.sx(f.x), Y, C.z * .7, C.z * .12, 0, 0, TAU); x.fill(); }
      const T = f.trail ||= []; if ((f.st === 'dodge' && f.go || f.st === 'stun' && f.kb > 13 || f.m?.vy) && t !== f.trailed) { if (f.shown && t % 2 === 0) T.push({ ...f.shown, d: f.d, x: f.x, y: f.y, t, c: f.pw ? f.B.colour : COLOUR[f.i] }); f.trailed = t; } while (T.length && t - T[0].t > 12) T.shift(); for (const g of T) { g.a = .38 * (1 - (t - g.t) / 13); const d = f.d; f.d = g.d; this.fighter(f, art[f.id], g.x, g.y, t, g); f.d = d; } });
    L.map((f, i) => [f, ps[i]]).sort(([a], [b]) => (a.st === 'hit') - (b.st === 'hit')).forEach(([f, p]) => { this.fighter(f, art[f.id], p[0], p[1], t); const T = f.W.throws; if (f.st === 'hit' && f.m.throws && !f.m.sent && T) { const h = T.hand[Math.min(T.hand.length - 1, f.n | 0)]; this.thing(T.things[((f.thrown ?? -1) + 1) % T.things.length], p[0] + f.d * h[0], p[1] + h[1] + .1, f.n * .25 * f.d, f.pw); } });
    for (const o of s.shots) this.thing(o.kind, o.x, o.y, o.t * .22 * o.d, o.hot || o.kind === 'ball' && false);
    this.effects(dt); if (!still) L.forEach((f, i) => this.mark(f, ps[i]));
    this.vignette(); 
  }
  effects(dt) {
    const x = this.x, z = this.cam.z; this.bits = this.bits.filter(b => (b.t += dt) < b.for); for (const b of this.bits) { b.x += b.vx * dt; b.y += b.vy * dt; const k = b.t / b.for, X = this.sx(b.x), Y = this.sy(b.y); x.globalAlpha = 1 - k * k;
      if (b.kind === 'dust' || b.kind === 'smoke') { b.vx *= .92; b.vy *= .92; x.fillStyle = b.c; x.globalAlpha = (1 - k) * .75; x.beginPath(); x.arc(X, Y, z * b.r * (1 + k * 1.4), 0, TAU); x.fill(); }
      else if (b.kind === 'ring') { x.strokeStyle = b.c; x.lineWidth = z * .1 * (1 - k); x.beginPath(); x.arc(X, Y, z * b.r * (.35 + k * .9), 0, TAU); x.stroke(); }
      else if (b.kind === 'spark') { x.strokeStyle = b.c; x.lineWidth = z * b.r * (1 - k * .6); x.beginPath(); x.moveTo(X, Y); x.lineTo(X - b.vx * z * .035, Y + b.vy * z * .035); x.stroke(); }
      else if (b.kind === 'star') { const R = z * b.r * (1.1 - k * .4); for (const [c, m] of [[b.edge, 1.3], [b.c, .85]]) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 16; i++) { const a = b.a + i * TAU / 16, r = R * m * (i % 2 ? .34 : i % 4 ? .75 : 1.1); x.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } x.closePath(); x.fill(); } } }
    x.globalAlpha = 1; this.beams = this.beams.filter(b => (b.t += dt) < .75); for (const b of this.beams) { const k = b.t / .75, X = cl(this.sx(b.x), 0, this.w), Y = cl(this.sy(b.y), 0, this.h), v = { left: 0, right: Math.PI, top: Math.PI / 2, low: -Math.PI / 2 }[b.side], R = Math.max(this.w, this.h) * .95; x.save(); x.translate(X, Y); x.rotate(v); x.globalAlpha = (1 - k) ** 1.4; for (const [c, w] of [[b.c, 1], ['#fff', .45]]) { x.fillStyle = c; x.beginPath(); x.moveTo(-30, 0); const o = R * .13 * w * (1 - k * .5); x.lineTo(R * .3, -o); x.lineTo(R * (.55 + k * .4), -o * .35); x.lineTo(R * (.7 + k * .4), 0); x.lineTo(R * (.55 + k * .4), o * .35); x.lineTo(R * .3, o); x.fill(); } x.restore(); } x.globalAlpha = 1;
  }
  /* who is who over their heads, and a bubble at the edge for whoever is out of the picture */
  mark(f, [px, py]) {
    const x = this.x, X = this.sx(px), Y = this.sy(py + f.W.tall + .32), c = COLOUR[f.i], m = 34; if (X < -10 || X > this.w + 10 || Y < -30 || this.sy(py) > this.h + 40) { const bx = cl(X, m + 6, this.w - m - 6), by = cl(Y, m + 70, this.h - m - 6); x.fillStyle = c; x.beginPath(); x.arc(bx, by, m, 0, TAU); x.fill(); const I = this.faces?.[f.id]; if (I) { x.save(); x.beginPath(); x.arc(bx, by, m - 4, 0, TAU); x.clip(); x.fillStyle = '#131833'; x.fillRect(bx - m, by - m, m * 2, m * 2); x.drawImage(I, bx - m, by - m + 2, m * 2, m * 2 * 208 / 184); x.restore(); } return; }
    x.fillStyle = c; x.strokeStyle = '#0a0d1a'; x.lineWidth = 3; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X - 8, Y - 10); x.lineTo(X + 8, Y - 10); x.lineTo(X, Y); x.closePath(); x.stroke(); x.fill(); if (f.tag) { x.font = '900 17px "Big Shoulders Display",Impact,sans-serif'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeText(f.tag, X, Y - 15); x.fillText(f.tag, X, Y - 15); }
  }
  vignette() { const x = this.x; if (!this.vg || this.vgw !== this.w + this.h) { this.vgw = this.w + this.h; const g = this.vg = x.createLinearGradient(0, 0, 0, this.h); g.addColorStop(0, 'rgba(10,13,26,.5)'); g.addColorStop(.2, 'rgba(10,13,26,0)'); g.addColorStop(.8, 'rgba(10,13,26,0)'); g.addColorStop(1, 'rgba(10,13,26,.45)'); } x.fillStyle = this.vg; x.fillRect(-20, -20, this.w + 40, this.h + 40); }
}
