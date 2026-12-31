/* HP at home time: the road outside the school gate, yellow zigzags on the tarmac, black railings, and the glass bridge and the school behind. The school's own name and badge are nowhere in here. g: put everything in here. Returns what moves. */
import * as THREE from 'three';
import { toon, lit, box, textTex, rng, ground } from '../../engine/kit.js';
import { lamp } from '../../engine/street.js';
import { backdrop } from '../../engine/scenery.js';
export default function hp(g) {
  const R = rng(23), tar = textTex(1536, 1536, (c, w, h) => {
    c.fillStyle = '#6d6b70'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12000; i++) { c.fillStyle = ['#ffffff14', '#00000018', '#8a878c55'][R() * 3 | 0]; c.fillRect(R() * w, R() * h, 2 + R() * 4, 2 + R() * 3); }
    /* where it has been dug up and filled in again */
    for (const [x, y, a, b] of [[.12, .56, .16, .05], [.66, .47, .2, .06], [.45, .7, .12, .05]]) { c.fillStyle = '#5b595f'; c.fillRect(x * w, y * h, a * w, b * h); c.strokeStyle = '#48464c'; c.lineWidth = 3; c.strokeRect(x * w, y * h, a * w, b * h); }
    /* pavement at the back, a kerb, two yellow lines and the zigzag */
    const k = h * .36; c.fillStyle = '#b9b3a6'; c.fillRect(0, 0, w, k); c.strokeStyle = '#958f83'; c.lineWidth = 3; for (let y = 0; y < 9; y++) for (let x = -1; x < 13; x++) c.strokeRect(x * 128 + (y & 1 ? 64 : 0), y * 64 - 22, 128, 64); c.fillStyle = '#d3cdc0'; c.fillRect(0, k - 16, w, 16); c.fillStyle = '#5d584f'; c.fillRect(0, k, w, 5);
    c.strokeStyle = '#e8bd3c'; c.lineJoin = 'miter'; c.lineWidth = 9; for (const y of [k + 22, k + 42]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.lineWidth = 15; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(i * w / 12, k + (i & 1 ? 84 : 176)); c.stroke();
  }); g.add(ground(tar, 18)); const wide = new THREE.Mesh(new THREE.PlaneGeometry(46, 8).rotateX(-Math.PI / 2), toon({ color: '#a7a196' })); wide.position.set(0, -.02, -5.4); g.add(wide);
  /* the bridge, the plane tree and the school, one drawing */
  g.add(backdrop('back-hp', 38, 16.2, 2.3, -8.6));
  /* the railings, all of them one mesh, with a gate in the middle that is shut */
  const black = toon({ color: '#17181c' }), far = -3.6, bars = [], N = 150, bar = new THREE.InstancedMesh(new THREE.BoxGeometry(.035, 1.62, .035), black, N), tip = new THREE.InstancedMesh(new THREE.ConeGeometry(.036, .13, 4), black, N), M = new THREE.Matrix4();
  for (let i = 0; i < N; i++) { const x = (i - (N - 1) / 2) * .16; bar.setMatrixAt(i, M.makeTranslation(x, .87, far)); tip.setMatrixAt(i, M.makeTranslation(x, 1.74, far)); } g.add(bar, tip, box(24, .06, .06, black, 0, 1.5, far, 0), box(24, .06, .06, black, 0, .16, far, 0));
  for (const x of [-7.2, -2.2, 2.2, 7.2]) { g.add(box(.16, 1.95, .16, black, x, .97, far)); const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), black); b.position.set(x, 2.04, far); g.add(b); } for (const s of [-1, 1]) { const d = box(2.35, .05, .05, black, s * 1.12, .83, far, 0); d.rotation.z = s * .58; g.add(d); }
  /* a lamp, the white posts and the board */
  for (const x of [-5.1, 5.3]) { const l = lamp(3.5, '#17181c', '#f4f1e2'); l.position.set(x, 0, -3.25); g.add(l); } const white = toon({ color: '#ece9df' }); for (const x of [-6.1, -4.0, 6.4]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(.075, .1, .95, 10), white); q.position.set(x, .47, -3.05); q.castShadow = true; g.add(q); }
  const board = textTex(512, 320, (c, w, h) => { c.fillStyle = '#20252b'; c.fillRect(0, 0, w, h); c.fillStyle = '#8fa39a'; c.fillRect(0, 0, w, 14); c.fillStyle = '#f3f4ee'; c.textAlign = 'center'; c.font = '700 128px Arial,Helvetica,sans-serif'; c.fillText('HP', w / 2, 146); c.font = '600 35px Arial,Helvetica,sans-serif'; c.fillText('All visitors must report', w / 2, 214, w - 50); c.fillText('to reception', w / 2, 260, w - 50); });
  g.add(box(1.7, 1.06, .07, [black, black, black, black, lit('#ffffff', { map: board }), black], 0, 1.62, -3.45), box(.08, 2.05, .08, black, -.76, 1.02, -3.5), box(.08, 2.05, .08, black, .76, 1.02, -3.5));
  /* leaves off the plane tree, coming down now and again */
  const leaf = new THREE.PlaneGeometry(.11, .09), L = ['#b98a35', '#8f9a3e', '#c9a548'].map(color => toon({ color, side: THREE.DoubleSide })), fall = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(leaf, L[i % 3]); m.userData = { x: -8 + R() * 16, z: -3.2 + R() * 1.6, o: R(), v: .7 + R() * .5 }; g.add(m); return m; });
  return t => { for (const m of fall) { const u = m.userData, q = (t * .0011 * u.v + u.o) % 1; m.position.set(u.x + Math.sin(q * 19 + u.o * 9) * .4, 5.4 * (1 - q) + .02, u.z); m.rotation.set(q * 21, u.o * 6, q * 13); } };
}
