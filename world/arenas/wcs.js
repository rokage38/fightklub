/* WCS at break: the paved yard, a long brick wall with the statue on it, the old school with the new yellow block beside it, and the offices over the top. The school's own name and badge are nowhere in here. g: put everything in here. Returns what moves. */
import * as THREE from 'three';
import { toon, box, textTex, lit, rng, ground } from '../../engine/kit.js';
import { backdrop } from '../../engine/scenery.js';
export default function wcs(g) {
  const R = rng(31), paving = textTex(1536, 1536, (c, w, h) => {
    c.fillStyle = '#a59f98'; c.fillRect(0, 0, w, h); for (let y = 0; y < 48; y++) for (let x = -1; x < 25; x++) { const l = 61 + R() * 8; c.fillStyle = `hsl(${28 + R() * 14} 9% ${l}%)`; c.fillRect(x * 64 + (y & 1 ? 32 : 0) + 2, y * 32 + 2, 60, 28); }
    /* two darker bands across, and the shade of the birches */
    for (const y of [.41, .66]) for (let x = 0; x < 48; x++) { c.fillStyle = `hsl(24 8% ${40 + R() * 8}%)`; c.fillRect(x * 32 + 2, y * h, 28, 40); } c.fillStyle = '#4a42502e'; for (let i = 0; i < 54; i++) { c.beginPath(); c.ellipse((i % 2 ? .02 : .7) * w + R() * w * .28, h * (.36 + R() * .3), 14 + R() * 34, 7 + R() * 13, 0, 0, 7); c.fill(); }
    /* somebody has chalked a ring on the ground */
    c.strokeStyle = '#ffffff70'; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, h * .535, 118, 0, 7); c.stroke();
  }); g.add(ground(paving, 18)); const wide = new THREE.Mesh(new THREE.PlaneGeometry(46, 8).rotateX(-Math.PI / 2), toon({ color: '#b5afa7' })); wide.position.set(0, -.02, -5.4); g.add(wide);
  /* the statue, the old school, the yellow block and the offices, one drawing */
  g.add(backdrop('back-wcs', 38, 16.2, 1.7, -8.6));
  /* green railings with yellow brick posts, at both ends */
  const green = toon({ color: '#5d6f58' }), brick = toon({ map: textTex(128, 256, (c, w, h) => { c.fillStyle = '#b08f4a'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 4; x++) { c.fillStyle = `hsl(${40 + R() * 6} 50% ${50 + R() * 10}%)`; c.fillRect(x * 42 + (y & 1 ? 21 : 0) + 2, y * 16 + 2, 38, 12); } }) }), cap = toon({ color: '#ddd6c4' }), far = -3.7, xs = [];
  for (let x = 2.75; x < 11.6; x += .15) xs.push(x, -x); const bar = new THREE.InstancedMesh(new THREE.BoxGeometry(.034, 1.5, .034), green, xs.length), M = new THREE.Matrix4(); xs.forEach((x, i) => bar.setMatrixAt(i, M.makeTranslation(x, .84, far))); g.add(bar);
  for (const s of [-1, 1]) { g.add(box(8.9, .06, .06, green, s * 7.1, 1.44, far, 0), box(8.9, .06, .06, green, s * 7.1, .18, far, 0)); for (const x of [2.5, 7.4]) g.add(box(.46, 1.9, .46, brick, s * x, .95, far), box(.62, .16, .62, cap, s * x, 1.97, far), box(.54, .24, .54, toon({ color: '#5a5360' }), s * x, .12, far)); }
  /* two long benches, and the bags left on them */
  const seat = toon({ color: '#a9825a' }), leg = toon({ color: '#77706a' }); for (const s of [-1, 1]) { g.add(box(2.3, .1, .46, seat, s * 5.0, .5, -3.1)); for (const x of [-.9, .9]) g.add(box(.16, .46, .36, leg, s * 5.0 + x, .23, -3.1)); } for (const [x, y, k, r] of [[-5.6, .77, '#28344f', .2], [-4.7, .17, '#7a2430', -.3], [5.4, .77, '#23262d', -.15]]) { const b = box(.36, .44, .2, toon({ color: k }), x, y, y > .5 ? -3.1 : -2.72); b.rotation.y = r; b.add(box(.24, .18, .06, toon({ color: '#0f1116' }), 0, -.07, .12, 0)); g.add(b); }
  const board = textTex(512, 256, (c, w, h) => { c.fillStyle = '#31483a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8b45a'; c.lineWidth = 7; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#f5efda'; c.textAlign = 'center'; c.font = '700 104px Georgia,"Times New Roman",serif'; c.fillText('WCS', w / 2, 126); c.font = '600 36px Georgia,"Times New Roman",serif'; c.fillText('No ball games in the yard', w / 2, 200, w - 60); }), dark = toon({ color: '#26352c' });
  g.add(box(1.5, .75, .06, [dark, dark, dark, dark, lit('#ffffff', { map: board }), dark], -1.55, 1.12, -3.5), box(.07, 1.45, .07, dark, -2.2, .72, -3.54), box(.07, 1.45, .07, dark, -.9, .72, -3.54));
  /* the ball that isn't allowed, rolling about at the back */
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 12), toon({ map: textTex(128, 64, (c, w, h) => { c.fillStyle = '#f5f3ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#23242b'; for (const [x, y] of [[16, 32], [48, 14], [48, 50], [80, 32], [112, 14], [112, 50]]) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } }) })); ball.castShadow = true; g.add(ball);
  return t => { const x = Math.sin(t * .006) * 1.9; ball.position.set(x, .13, -3.05); ball.rotation.z = -x / .13; };
}
