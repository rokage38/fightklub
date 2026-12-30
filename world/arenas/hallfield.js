/* Hallfield Estate: the road in front of the flats, low hoop railings round the grass, and pigeons. No house names, no number plates. g: put everything in here. Returns what moves. */
import * as THREE from 'three';
import { toon, box, textTex, lit, rng, ground } from '../../engine/kit.js';
import { lamp } from '../../engine/street.js';
import { backdrop } from '../../engine/scenery.js';
export default function hallfield(g) {
  const R = rng(59), slabs = textTex(1536, 1536, (c, w, h) => {
    /* old concrete road, poured in bays */
    c.fillStyle = '#a49b8c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { c.fillStyle = ['#ffffff16', '#00000014', '#7d756880'][R() * 3 | 0]; c.fillRect(R() * w, R() * h, 2 + R() * 4, 2 + R() * 3); }
    for (let x = 0; x < 6; x++) for (let y = 0; y < 5; y++) { c.fillStyle = `rgba(${R() < .5 ? '255,250,235' : '60,50,45'},${R() * .07})`; c.fillRect(x * 256, h * .36 + y * 200, 256, 200); } c.fillStyle = '#6f675b'; for (let x = 1; x < 6; x++) c.fillRect(x * 256, h * .36, 4, h); for (let y = 1; y < 5; y++) c.fillRect(0, h * .36 + y * 200, w, 4);
    c.strokeStyle = '#7a7164'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { let x = R() * w, y = h * (.4 + R() * .5); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) c.lineTo(x += (R() - .4) * 50, y += (R() - .5) * 34); c.stroke(); }
    /* paving at the back, and the kerb */
    const k = h * .36; c.fillStyle = '#c3bcae'; c.fillRect(0, 0, w, k); c.strokeStyle = '#9c9485'; c.lineWidth = 3; for (let y = 0; y < 9; y++) for (let x = -1; x < 13; x++) c.strokeRect(x * 128 + (y & 1 ? 64 : 0), y * 64 - 22, 128, 64); c.fillStyle = '#d9d3c6'; c.fillRect(0, k - 16, w, 16); c.fillStyle = '#6a6255'; c.fillRect(0, k, w, 5);
    /* leaf shade off the trees */
    c.fillStyle = '#3c424c26'; for (let i = 0; i < 70; i++) { c.beginPath(); c.ellipse((i % 2 ? 0 : .72) * w + R() * w * .28, h * (.36 + R() * .32), 14 + R() * 36, 7 + R() * 14, 0, 0, 7); c.fill(); }
  }); g.add(ground(slabs, 18)); const grass = new THREE.Mesh(new THREE.PlaneGeometry(46, 6).rotateX(-Math.PI / 2), toon({ color: '#6f8a40' })); grass.position.set(0, .015, -6.7); g.add(grass);
  /* the flats and the trees, one drawing */
  g.add(backdrop('back-hallfield', 38, 16.2, 4.0, -8.6));
  /* hoop railings, open in the middle where the path goes in */
  const black = toon({ color: '#1b1d21' }), far = -3.66, xs = []; for (let x = 1.7; x < 11.8; x += .3) xs.push(x, -x); const hoop = new THREE.InstancedMesh(new THREE.TorusGeometry(.11, .017, 6, 12, Math.PI), black, xs.length), leg = new THREE.InstancedMesh(new THREE.CylinderGeometry(.017, .017, .72, 6), black, xs.length * 2), M = new THREE.Matrix4();
  xs.forEach((x, i) => { hoop.setMatrixAt(i, M.makeTranslation(x, .74, far)); leg.setMatrixAt(i * 2, M.makeTranslation(x - .11, .38, far)); leg.setMatrixAt(i * 2 + 1, M.makeTranslation(x + .11, .38, far)); }); g.add(hoop, leg); for (const s of [-1, 1]) { g.add(box(10.2, .035, .035, black, s * 6.65, .62, far, 0), box(10.2, .035, .035, black, s * 6.65, .14, far, 0)); for (const x of [1.5, 4.9, 8.3]) g.add(box(.08, .95, .08, black, s * x, .47, far)); }
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 6).rotateX(-Math.PI / 2), toon({ color: '#aaa294' })); path.position.set(0, .02, -6.7); g.add(path);
  for (const x of [-5.6, 5.9]) { const l = lamp(3.6, '#1b1d21', '#f4f1e2'); l.position.set(x, 0, -3.4); g.add(l); }
  /* the board */
  const board = textTex(640, 320, (c, w, h) => { c.fillStyle = '#1f5f54'; c.fillRect(0, 0, w, h); c.fillStyle = '#f5f2e6'; c.textAlign = 'center'; c.font = '700 92px Arial,Helvetica,sans-serif'; c.fillText('Hallfield', w / 2, 116); c.fillText('Estate', w / 2, 206); c.font = '600 36px Arial,Helvetica,sans-serif'; c.fillStyle = '#f0c95a'; c.fillText('No ball games. No fighting.', w / 2, 276, w - 50); });
  g.add(box(1.7, .85, .06, [black, black, black, black, lit('#ffffff', { map: board }), black], -2.5, 2.0, -3.5), box(.07, 2.4, .07, black, -3.22, 1.2, -3.55), box(.07, 2.4, .07, black, -1.78, 1.2, -3.55));
  /* pigeons on the pavement, who don't care */
  const grey = toon({ color: '#8b93a3' }), dark = toon({ color: '#4d5566' }), neck = toon({ color: '#4f7f78' }), beak = toon({ color: '#d9a441' }), birds = [[-.9, -3.1, 1], [-.35, -2.95, -1], [.75, -3.15, -1], [1.35, -2.98, 1]].map(([x, z, d], i) => { const b = new THREE.Group(), add = (r, m, px, py, sx, sy, to = b) => { const q = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), m); q.position.set(px, py, 0); q.scale.set(sx, sy, .8); q.castShadow = true; to.add(q); return q; }; add(.1, grey, 0, .13, 1.45, .95); add(.07, dark, -.15, .13, 1.5, .5); const head = new THREE.Group(); head.position.set(.09, .17, 0); b.add(head); add(.052, neck, .02, .03, 1, 1.5, head); add(.048, dark, .045, .11, 1, 1, head); add(.02, beak, .1, .105, 1.5, .6, head); b.position.set(x, 0, z); b.scale.x = d; b.userData = { x, d, head, o: i * 1.7 }; g.add(b); return b; });
  return t => { for (const b of birds) { const u = b.userData, q = t * .016 + u.o, peck = Math.max(0, Math.sin(q * 2.3)) ** 6; u.head.rotation.z = -peck * 1.7; u.head.position.x = .09 + Math.sin(t * .2 + u.o) * .008; b.position.x = u.x + Math.sin(q * .31) * .22; } };
}
