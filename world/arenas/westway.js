/* Westway: a five-a-side pitch in a cage under the flyover, with the sun coming in low from the side. No tower blocks in here, and none are to be added. g: put everything in here. Returns what moves. */
import * as THREE from 'three';
import { toon, box, textTex, lit, rng, ground } from '../../engine/kit.js';
import { backdrop } from '../../engine/scenery.js';
export default function westway(g) {
  const R = rng(47), turf = textTex(1536, 1536, (c, w, h) => {
    c.fillStyle = '#4f8a3c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { c.fillStyle = i & 1 ? '#ffffff0c' : '#0000000e'; c.fillRect(i * w / 12, 0, w / 12, h); }
    for (let i = 0; i < 20000; i++) { c.fillStyle = ['#6aa84d80', '#3a6d2c80', '#8fc06a50', '#23281f60'][R() * 4 | 0]; c.fillRect(R() * w, R() * h, 2, 3 + R() * 5); }
    /* worn patches where everybody stands, and the lines */
    for (const [x, y, r] of [[.5, .55, 90], [.24, .5, 60], [.74, .6, 70]]) { const q = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, r); q.addColorStop(0, '#8b8a5648'); q.addColorStop(1, '#8b8a5600'); c.fillStyle = q; c.fillRect(0, 0, w, h); }
    c.strokeStyle = '#f2f3e6d0'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, h * .335); c.lineTo(w, h * .335); c.moveTo(w / 2, h * .335); c.lineTo(w / 2, h); c.stroke(); c.beginPath(); c.arc(w / 2, h * .56, 200, 0, 7); c.stroke(); c.fillStyle = '#f2f3e6d0'; c.beginPath(); c.arc(w / 2, h * .56, 13, 0, 7); c.fill();
    /* the shade of the road overhead, with the sun getting in underneath */
    const s = c.createLinearGradient(0, 0, w, 0); s.addColorStop(0, '#16202a70'); s.addColorStop(.55, '#16202a48'); s.addColorStop(.8, '#ffcf7a26'); s.addColorStop(1, '#ffcf7a40'); c.fillStyle = s; c.fillRect(0, 0, w, h);
  }); g.add(ground(turf, 18)); const wide = new THREE.Mesh(new THREE.PlaneGeometry(46, 8).rotateX(-Math.PI / 2), toon({ color: '#3f6f33' })); wide.position.set(0, -.02, -5.4); g.add(wide);
  /* the flyover, the pillars and the next pitch, one drawing */
  g.add(backdrop('back-westway', 38, 16.2, 4.1, -8.6));
  /* the cage: boards to the waist, mesh above, a post every two metres */
  const far = -3.7, green = toon({ color: '#1f4a35' }), edge = toon({ color: '#2f6a4c' }), boards = toon({ map: textTex(2048, 96, (c, w, h) => { c.fillStyle = '#23523b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = ['#ffffff10', '#00000020', '#8a5a3a30'][R() * 3 | 0]; c.fillRect(R() * w, R() * h, 6 + R() * 46, 2 + R() * 4); } c.fillStyle = '#00000050'; for (let x = 0; x < 12; x++) c.fillRect(x * w / 12, 0, 4, h); }) });
  g.add(box(24, .92, .08, boards, 0, .46, far), box(24, .07, .14, edge, 0, .95, far, 0)); const wire = textTex(2048, 256, (c, w, h) => { c.fillStyle = '#17382a'; for (let x = 0; x < w; x += 24) c.fillRect(x, 0, 3, h); for (let y = 6; y < h; y += 62) c.fillRect(0, y, w, 4); }); wire.wrapS = THREE.RepeatWrapping; wire.repeat.x = 2;
  const net = new THREE.Mesh(new THREE.PlaneGeometry(24, 2.5), lit('#ffffff', { map: wire, transparent: true, depthWrite: false, opacity: .5 })); net.position.set(0, 2.2, far); net.renderOrder = -5; g.add(net, box(24, .07, .07, green, 0, 3.45, far, 0)); for (let x = -11; x <= 11; x += 2) g.add(box(.09, 3.5, .09, green, x, 1.75, far + .02));
  /* the board on the fence */
  const board = textTex(768, 288, (c, w, h) => { c.fillStyle = '#f4b63a'; c.fillRect(0, 0, w, h); c.fillStyle = '#17221c'; c.fillRect(0, h - 84, w, 84); c.textAlign = 'center'; c.font = '900 138px "Big Shoulders Display",Impact,sans-serif'; c.fillText('WESTWAY', w / 2, 154, w - 60); c.fillStyle = '#f7efda'; c.font = '700 44px Arial,Helvetica,sans-serif'; c.fillText('Winner stays on', w / 2, h - 27); });
  g.add(box(1.7, .64, .05, [green, green, green, green, lit('#ffffff', { map: board }), green], -1.2, 1.42, far + .08));
  /* somebody's ball, going along the boards and back, and bibs left over the top */
  for (const [x, k] of [[-3.1, '#ef7a2d'], [3.2, '#58b7e0'], [3.6, '#ef7a2d']]) { const b = box(.34, .4, .03, toon({ color: k }), x, .82, far + .1); b.rotation.z = (R() - .5) * .16; g.add(b); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), toon({ map: textTex(128, 64, (c, w, h) => { c.fillStyle = '#f5f3ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#23242b'; for (const [x, y] of [[16, 32], [48, 14], [48, 50], [80, 32], [112, 14], [112, 50]]) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } }) })); ball.castShadow = true; g.add(ball);
  return t => { const x = Math.sin(t * .007) * 2.1; ball.position.set(x, .12, -3.2); ball.rotation.z = -x / .12; };
}
