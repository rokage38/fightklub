/* Frampton Street: the road outside the brick flats, gate posts and railings, litter blowing about. People live there: the street's name is all it says, so no house numbers, no name on the building, no number plates. g: put everything in here. Returns what moves. */
import * as THREE from 'three';
import { toon, box, textTex, lit, rng, ground } from '../../engine/kit.js';
import { lamp } from '../../engine/street.js';
import { backdrop } from '../../engine/scenery.js';
export default function frampton(g) {
  const R = rng(71), road = textTex(1536, 1536, (c, w, h) => {
    c.fillStyle = '#6a6b72'; c.fillRect(0, 0, w, h); for (let i = 0; i < 13000; i++) { c.fillStyle = ['#ffffff14', '#0000001c', '#85868c55'][R() * 3 | 0]; c.fillRect(R() * w, R() * h, 2 + R() * 4, 2 + R() * 3); }
    for (const [x, y, a, b] of [[.62, .5, .2, .07], [.1, .66, .24, .05]]) { c.fillStyle = '#5a5b62'; c.fillRect(x * w, y * h, a * w, b * h); }
    /* pavement either side of the way in, a kerb, and two yellow lines that turn in at the gate */
    const k = h * .36, L = w * .43, M = w * .57, r = 90; c.fillStyle = '#b4afa8'; for (const [a, b] of [[0, L], [M, w]]) c.fillRect(a, 0, b - a, k); c.strokeStyle = '#8f8a83'; c.lineWidth = 3; for (const [a, b] of [[0, L], [M, w]]) { c.save(); c.beginPath(); c.rect(a, 0, b - a, k); c.clip(); for (let y = 0; y < 9; y++) for (let x = -1; x < 15; x++) c.strokeRect(x * 116 + (y & 1 ? 58 : 0), y * 64 - 22, 116, 64); c.restore(); }
    c.fillStyle = '#cbc6bd'; c.fillRect(0, k - 15, L, 15); c.fillRect(M, k - 15, w - M, 15); c.fillRect(L - 12, 0, 12, k); c.fillRect(M, 0, 12, k);
    c.strokeStyle = '#e6c04a'; c.lineWidth = 8; for (const o of [20, 38]) { c.beginPath(); c.moveTo(0, k + o); c.lineTo(L - r, k + o); c.quadraticCurveTo(L + o, k + o, L + o, k - r); c.lineTo(L + o, 0); c.stroke(); c.beginPath(); c.moveTo(w, k + o); c.lineTo(M + r, k + o); c.quadraticCurveTo(M - o, k + o, M - o, k - r); c.lineTo(M - o, 0); c.stroke(); }
    /* a broken white line down the middle of the road */
    c.fillStyle = '#e9e8e2c0'; for (let x = 0; x < 6; x++) c.fillRect(x * 280 + 30, h * .74, 170, 12);
    c.fillStyle = '#20243826'; for (let i = 0; i < 60; i++) { c.beginPath(); c.ellipse(w * (.62 + R() * .38), h * (.34 + R() * .34), 14 + R() * 38, 7 + R() * 15, 0, 0, 7); c.fill(); }
  }); g.add(ground(road, 18)); const wide = new THREE.Mesh(new THREE.PlaneGeometry(46, 8).rotateX(-Math.PI / 2), toon({ color: '#8d8a88' })); wide.position.set(0, -.02, -5.4); g.add(wide);
  /* the flats, the palm and the trees, one drawing */
  g.add(backdrop('back-frampton', 38, 16.2, 3.0, -8.6));
  /* the wall with railings on it, and a brick post either side of the way in */
  const brick = (a, b) => toon({ map: textTex(a, b, (c, w, h) => { c.fillStyle = '#8b7d74'; c.fillRect(0, 0, w, h); for (let y = 0; y < h / 16; y++) for (let x = -1; x < w / 42 + 1; x++) { c.fillStyle = R() < .24 ? `hsl(${220 + R() * 20} 9% ${26 + R() * 9}%)` : `hsl(${8 + R() * 9} 46% ${32 + R() * 11}%)`; c.fillRect(x * 42 + (y & 1 ? 21 : 0) + 2, y * 16 + 2, 38, 12); } }) }), wall = brick(2016, 128), post = brick(126, 400), stone = toon({ color: '#5b5d66' }), black = toon({ color: '#17181c' }), far = -3.75, xs = [];
  for (const s of [-1, 1]) { g.add(box(9.4, .56, .26, wall, s * 6.6, .28, far), box(9.4, .1, .34, stone, s * 6.6, .6, far), box(9.4, .045, .045, black, s * 6.6, 1.34, far, 0), box(9.4, .045, .045, black, s * 6.6, .78, far, 0)); for (const x of [1.72, 7.3]) g.add(box(.56, 1.95, .56, post, s * x, .97, far), box(.72, .13, .72, stone, s * x, 2.0, far)); for (let x = 2.1; x < 11.3; x += .17) xs.push(s * x); }
  const bar = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .84, .03), black, xs.length), hoop = new THREE.InstancedMesh(new THREE.TorusGeometry(.085, .015, 5, 10, Math.PI), black, xs.length >> 1), M = new THREE.Matrix4(); xs.forEach((x, i) => { bar.setMatrixAt(i, M.makeTranslation(x, 1.03, far)); if (!(i & 1)) hoop.setMatrixAt(i >> 1, M.makeTranslation(x + Math.sign(x) * .085, 1.45, far)); }); g.add(bar, hoop);
  const l = lamp(3.7, '#17181c', '#f6e6bd'); l.position.set(-5.2, 0, -3.35); g.add(l);
  /* the street's own sign, on two posts, over everybody's heads */
  const sign = textTex(640, 288, (c, w, h) => { c.fillStyle = '#f4f3ee'; c.fillRect(0, 0, w, h); c.strokeStyle = '#15151a'; c.lineWidth = 9; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = '#15151a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 104px Arial,Helvetica,sans-serif'; c.fillText('FRAMPTON', w / 2, 92, w - 60); c.fillText('STREET', w / 2, 200, w - 60); });
  g.add(box(1.3, .585, .05, [black, black, black, black, lit('#ffffff', { map: sign }), black], -2.55, 2.12, -3.4), box(.06, 2.35, .06, black, -3.05, 1.17, -3.45), box(.06, 2.35, .06, black, -2.05, 1.17, -3.45));
  /* bits of paper and a carrier bag, whenever the wind gets up */
  const paper = new THREE.PlaneGeometry(.2, .15, 2, 1), P = ['#f1efe8', '#e9e4d4', '#cfe3ee'].map(color => toon({ color, side: THREE.DoubleSide })), bits = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(paper, P[i % 3]); m.userData = { z: -3.15 + R() * .5, o: R(), v: .7 + R() * .6 }; g.add(m); return m; });
  return t => { for (const m of bits) { const u = m.userData, q = (t * .0007 * u.v + u.o) % 1, x = -10 + q * 20 + Math.sin(q * 25 + u.o * 9) * .7, up = Math.max(0, Math.sin(q * 31 + u.o * 20)) ** 2; m.position.set(x, .05 + up * .34, u.z); m.rotation.set(-1.45 + up * 2, q * 14, q * 26 * (up > .02 ? 1 : .2)); } };
}
