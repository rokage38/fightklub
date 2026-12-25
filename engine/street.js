/* Things a street needs, for the arenas: cars seen from the side, a red double decker, lamp posts, trees, a street sign. Each gives a group standing on the ground at 0, 0, facing right. */
import * as THREE from 'three';
import { toon, lit, box, textTex, ink } from './kit.js';
const shape = pts => { const s = new THREE.Shape(); pts.forEach(([x, y, a, b], i) => i ? a === undefined ? s.lineTo(x, y) : s.quadraticCurveTo(a, b, x, y) : s.moveTo(x, y)); s.closePath(); return s; };
const slab = (pts, d, m, line = .02) => { const g = new THREE.ExtrudeGeometry(shape(pts), { depth: d, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -d / 2), q = new THREE.Mesh(g, m); if (line) q.add(new THREE.Mesh(g, ink(line))); return q; };
function wheel(r, rim) { const g = new THREE.Group(), tyre = new THREE.CylinderGeometry(r, r, .24, 22).rotateX(Math.PI / 2), a = new THREE.Mesh(tyre, toon({ color: '#15151b' })), b = new THREE.Mesh(new THREE.CylinderGeometry(r * .62, r * .62, .26, 16).rotateX(Math.PI / 2), toon({ color: rim })); a.add(new THREE.Mesh(tyre, ink(.014))); g.add(a, b); for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(r * .13, r * 1.1, .28), toon({ color: '#33343c' })); s.rotation.z = i / 5 * Math.PI; g.add(s); } return g; }
/* the side of it, the glass, and where the wheels go. No badges on any of them */
const CARS = {
  super: { r: .34, at: [-1.35, 1.38], body: [[-2.2, .3], [-2.25, .78, -2.3, .5], [-1.5, .93], [-.75, 1.14, -1.1, 1.1], [.25, 1.12], [1.15, .78, .75, .92], [2.2, .5, 1.9, .7], [2.26, .28]], glass: [[-.72, .84], [-.55, 1.07], [.22, 1.06], [.92, .79]], tail: .62, front: .5 },
  four: { r: .46, at: [-1.3, 1.32], body: [[-2.15, .45], [-2.15, 1.9], [.72, 1.92], [1.0, 1.2], [2.0, 1.12], [2.1, .45]], glass: [[-1.95, 1.22], [-1.95, 1.76], [.62, 1.78], [.84, 1.22]], tail: 1.0, front: .92 },
  coupe: { r: .37, at: [-1.4, 1.42], body: [[-2.3, .34], [-2.32, .92], [-1.6, 1.02], [-.7, 1.38, -1.2, 1.36], [.3, 1.34, 0, 1.42], [1.05, .98], [2.2, .8, 1.9, .92], [2.3, .34]], glass: [[-1.2, 1.0], [-.62, 1.3], [.25, 1.28], [.86, .99]], tail: .78, front: .72 },
  cab: { r: .36, at: [-1.4, 1.42], body: [[-2.3, .36], [-2.34, 1.05], [-1.85, 1.2], [-1.55, 1.74, -1.75, 1.7], [.2, 1.78, -.3, 1.8], [.95, 1.12], [2.1, 1.0, 1.9, 1.1], [2.3, .36]], glass: [[-1.6, 1.16], [-1.42, 1.62], [.14, 1.65], [.7, 1.16]], tail: .85, front: .8 },
};
export function car(kind, colour, o = {}) {
  const C = CARS[kind], g = new THREE.Group(), body = slab(C.body, 1.7, toon({ color: colour })); g.add(body, slab(C.glass, 1.74, toon({ color: o.glass || '#18202c' }), 0));
  const bar = (x, y, w, h, m) => g.add(box(w, h, 1.76, m, x, y, 0, 0)), xs = C.glass.map(p => p[0]), a = Math.min(...xs), b = Math.max(...xs), y0 = C.glass[0][1], y1 = Math.max(...C.glass.map(p => p[1]));
  bar((a + b) / 2 - .12, (y0 + y1) / 2, .06, y1 - y0, toon({ color: colour })); bar((a + b) / 2, y0 - .06, b - a + .3, .02, toon({ color: '#0f1016' })); bar((a + b) / 2 - .1, .62, .02, .5, toon({ color: '#0f1016' })); bar((a + b) / 2 - .32, y0 - .16, .18, .03, toon({ color: '#d9dde6' }));
  bar(C.body[0][0] + .02, C.tail, .1, .12, lit('#ff3b30')); bar(C.body.at(-1)[0] - .16, C.front, .2, .1, lit(o.lamp || '#fff3c4')); bar(0, .3, 1.9, .08, toon({ color: '#111218' }));
  g.userData.wheels = C.at.map(x => { const w = wheel(C.r, o.rim || '#c9ced8'), v = w.clone(); w.position.set(x, C.r, .78); v.position.set(x, C.r, -.78); g.add(w, v); return [w, v]; }).flat();
  if (kind === 'four') g.add(box(.12, .74, .74, toon({ color: '#17181e' }), -2.22, 1.15, 0), box(2.7, .06, 1.5, toon({ color: '#17181e' }), -.7, 1.96, 0, 0));
  if (kind === 'cab') g.add(box(.5, .16, .5, lit('#ffb02e'), .05, 1.88, 0));
  return g;
}
export function bus(text) {
  const g = new THREE.Group(), side = textTex(1024, 432, (c, w, h) => {
    c.fillStyle = '#d3201f'; c.fillRect(0, 0, w, h); c.fillStyle = '#a81315'; c.fillRect(0, h - 74, w, 74); c.fillStyle = '#f4efe2'; c.fillRect(0, 196, w, 5);
    for (const [y, n] of [[42, 9], [232, 8]]) for (let i = 0; i < n; i++) { const x = 18 + i * 110; c.fillStyle = '#ffe9ad'; c.fillRect(x, y, 100, 92); c.fillStyle = 'rgba(24,26,44,.8)'; for (let k = 0; k < 2; k++) if ((i * 7 + k * 3 + y) % 5 < 3) { c.beginPath(); c.arc(x + 28 + k * 44, y + 52, 13, 0, 7); c.fill(); c.fillRect(x + 9 + k * 44, y + 64, 38, 28); } c.strokeStyle = '#0a090c'; c.lineWidth = 5; c.strokeRect(x, y, 100, 92); }
    c.fillStyle = '#111'; c.fillRect(330, 142, 370, 46); c.fillStyle = '#ffc533'; c.font = '900 34px "Big Shoulders Display",Impact,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 515, 167); c.fillStyle = '#ffe9ad'; c.fillRect(905, 226, 92, 190); c.strokeRect(905, 226, 92, 190); c.beginPath(); c.moveTo(951, 226); c.lineTo(951, 416); c.stroke();
  }), red = lit('#a81315'), b = new THREE.Mesh(new THREE.BoxGeometry(9.4, 3.95, 2.3), [red, red, lit('#7f0d10'), red, lit('#ffffff', { map: side }), red]); b.position.y = 2.3; b.add(new THREE.Mesh(b.geometry, ink(.025))); g.add(b);
  g.userData.wheels = [-2.9, 3.1].map(x => { const w = wheel(.5, '#8d929d'); w.position.set(x, .5, 1.1); g.add(w); return w; }); g.add(box(.1, .2, 1.6, lit('#fff3c4'), 4.72, .85, 0, 0)); return g;
}
export function lamp(h = 3.6, colour = '#14161d', glow = '#ffe0a0') {
  const g = new THREE.Group(), m = toon({ color: colour }), add = (geo, mat, y) => { const q = new THREE.Mesh(geo, mat); q.position.y = y; q.castShadow = true; q.add(new THREE.Mesh(geo, ink(.01))); g.add(q); return q; };
  add(new THREE.CylinderGeometry(.13, .17, .5, 10), m, .25); add(new THREE.CylinderGeometry(.045, .07, h - .5, 10), m, h / 2 + .2); add(new THREE.CylinderGeometry(.1, .06, .14, 10), m, h); const l = add(new THREE.CylinderGeometry(.21, .13, .44, 6), lit(glow, { fog: false }), h + .3); add(new THREE.ConeGeometry(.27, .24, 6), m, h + .64); g.userData.glow = l; return g;
}
/* round heads of leaves, darker underneath. r: random numbers from kit.js */
export function tree(r, h = 4, leaf = ['#5d9a3a', '#6fb044', '#4b8433'], bark = '#6a4a35') {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 18, 12), trunk = new THREE.Mesh(new THREE.CylinderGeometry(h * .035, h * .06, h * .6, 8), toon({ color: bark })); trunk.position.y = h * .3; trunk.add(new THREE.Mesh(trunk.geometry, ink(.014))); g.add(trunk); const M = leaf.map(color => toon({ color }));
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, s = h * (.17 + r() * .09), q = new THREE.Mesh(geo, M[i % 3]); q.position.set(Math.cos(a) * h * .2 * (1 + r() * .4), h * (.66 + r() * .22), Math.sin(a) * h * .13); q.scale.set(s, s * .85, s); g.add(q); const o = new THREE.Mesh(geo, ink(.03)); o.position.copy(q.position); o.scale.copy(q.scale); g.add(o); }
  return g;
}
/* the plate on the corner of every London street */
export function plate(name, part, w = 1.5) { const t = textTex(512, 176, (c, W, H) => { c.fillStyle = '#f4f3ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = '#15151a'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = '700 66px Arial,Helvetica,sans-serif'; c.fillText(name, W / 2 - 44, H / 2 + 4, W - 150); c.fillStyle = '#c4161c'; c.font = '700 52px Arial,Helvetica,sans-serif'; c.fillText(part, W - 62, H / 2 + 6); }), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .344), lit('#ffffff', { map: t })); return m; }
/* moves something along the road and round again: from one end to the other in `secs`, then nothing for `wait`. t: frames */
export const pass = (o, t, secs, wait, off = 0, dir = 1, far = 16) => { const q = ((t / 60 + off) % (secs + wait)) / secs; o.visible = q < 1; if (q < 1) { o.position.x = dir * (-far + q * far * 2); for (const w of o.userData.wheels || []) w.rotation.z = -q * far * 5; } };
