/* Edgware Road after midnight: shisha pipes on the pavement, the shops across the road all lit up, buses and cabs going past. Every shop is made up. g: put everything in here. Returns what moves. */
import * as THREE from 'three';
import { toon, lit, box, textTex, ink, rng, ground } from '../../engine/kit.js';
import { lamp, plate, pass } from '../../engine/street.js';
import { backdrop, vehicle } from '../../engine/scenery.js';
export default function edgware(g) {
  const R = rng(17), paving = textTex(1536, 1536, (c, w, h) => {
    c.fillStyle = '#4b4660'; c.fillRect(0, 0, w, h); for (let y = 0; y < 24; y++) for (let x = -1; x < 16; x++) { const l = 26 + R() * 9; c.fillStyle = `hsl(${246 + R() * 16} 15% ${l + 14}%)`; c.fillRect(x * 98 + (y & 1 ? 49 : 0) + 2, y * 64 + 2, 94, 60); }
    /* it has rained: the signs lie in the wet */
    c.globalCompositeOperation = 'lighter'; for (const [x, y, r, k] of [[.24, .52, 250, '255,60,140'], [.46, .6, 300, '255,170,50'], [.7, .53, 260, '60,230,170'], [.88, .62, 220, '80,150,255'], [.1, .62, 220, '255,120,40']]) { const q = c.createRadialGradient(x * w, y * h, 6, x * w, y * h, r); q.addColorStop(0, `rgba(${k},.6)`); q.addColorStop(1, `rgba(${k},0)`); c.fillStyle = q; c.fillRect(0, 0, w, h); }
    c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 26; i++) { c.fillStyle = '#c9c2ff14'; c.beginPath(); c.ellipse(R() * w, h * (.45 + R() * .3), 30 + R() * 90, 8 + R() * 16, 0, 0, 7); c.fill(); }
  });
  const floor = ground(paving, 18); floor.position.z = 6.15; g.add(floor);
  /* the kerb and the road, lower than the pavement */
  const kerb = toon({ color: '#8a849e' }), black = toon({ color: '#16161f' }), chrome = toon({ color: '#cdd3e2' });
  const road = textTex(1024, 512, (c, w, h) => { c.fillStyle = '#23222f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = R() < .5 ? '#ffffff0c' : '#00000022'; c.fillRect(R() * w, R() * h, 2 + R() * 14, 2); } c.fillStyle = '#e9e4d2'; for (let i = 0; i < 10; i++) c.fillRect(i * 104 + 10, h * .5, 62, 9); c.fillStyle = '#e7bd3a'; c.fillRect(0, h - 40, w, 7); c.fillRect(0, h - 22, w, 7); c.globalCompositeOperation = 'lighter'; ['255,70,150', '255,180,60', '70,240,170', '90,150,255', '255,110,50'].forEach((k, i) => { const x = (i + .5) * w / 5, q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, `rgba(${k},.55)`); q.addColorStop(1, `rgba(${k},0)`); c.fillStyle = q; c.fillRect(x - 74, 0, 148, h); }); });
  const tar = new THREE.Mesh(new THREE.PlaneGeometry(34, 6.2).rotateX(-Math.PI / 2), lit('#ffffff', { map: road })); tar.position.set(0, -.12, -6); g.add(tar, box(34, .16, .24, kerb, 0, -.06, -2.9));
  /* the shops across the road and the flats over them, one drawing */
  g.add(backdrop('back-edgware', 40, 11.6, .14, -9.1));
  /* our side: tables, chairs, and a pipe on each, still going */
  const smoke = [], puff = textTex(64, 64, c => { const q = c.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(235,230,255,.75)'); q.addColorStop(1, 'rgba(235,230,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
  const round = (a, b, h, m, x, y, z, to) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 16), m); q.position.set(x, y, z); q.castShadow = true; q.add(new THREE.Mesh(q.geometry, ink(.01))); to.add(q); return q; };
  const table = (x, z, glass) => { const T = new THREE.Group(), brass = toon({ color: '#d9ab45' }); round(.42, .42, .05, chrome, 0, .74, 0, T); round(.04, .04, .72, black, 0, .37, 0, T); round(.26, .28, .04, black, 0, .02, 0, T); round(.05, .05, .1, lit('#ffcf7a'), -.24, .82, .1, T); const v = round(.13, .17, .3, toon({ color: glass }), .72, .16, .1, T); round(.05, .09, .12, brass, .72, .36, .1, T); round(.03, .03, .62, brass, .72, .7, .1, T); round(.14, .14, .025, brass, .72, .78, .1, T); round(.09, .05, .12, toon({ color: '#a34a2a' }), .72, 1.06, .1, T); round(.05, .05, .04, lit('#ff7a2e'), .72, 1.13, .1, T);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.72, .42, .2], [.98, .5, .3], [.9, .16, .34], [.5, .3, .36], [.3, .8, .26], [.05, .8, .16]].map(p => new THREE.Vector3(...p))), 30, .02, 6), toon({ color: glass })); T.add(hose);
    for (const s of [-1, 1]) { const c = new THREE.Group(), m = toon({ color: '#8b1e3f' }); c.add(box(.44, .07, .44, m, 0, .46, 0), box(.06, .52, .44, m, s * .2, .76, 0)); for (const [a, b] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) c.add(box(.04, .44, .04, black, a, .22, b, 0)); c.position.set(s * .86 - (s > 0 ? -.42 : 0), 0, -.12); T.add(c); }
    for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: .5 })); s.userData.o = i / 4; s.position.set(.72, 1.2, .1); T.add(s); smoke.push(s); } T.position.set(x, 0, z); g.add(T); };
  table(-5, -1.75, '#7b2cbf'); table(4.4, -1.75, '#0fa3a3');
  const post = lamp(3.7); post.position.set(-2.5, 0, -2.6); const p2 = lamp(3.7); p2.position.set(6.9, 0, -2.6); g.add(post, p2); const sign = plate('EDGWARE ROAD', 'W2', 1.7); sign.position.set(0, 1.02, -2.55); g.add(sign, box(1.76, .65, .05, black, 0, 1.02, -2.6, 0), box(.07, 1.36, .07, black, -.65, .68, -2.62), box(.07, 1.36, .07, black, .65, .68, -2.62));
  /* traffic */
  const B = vehicle('bus', -5), C = vehicle('taxi', -4), D = vehicle('orange', -4), S = vehicle('lime', -5); B.position.set(0, -.12, -7.6); C.position.set(0, -.12, -4.6); D.position.set(0, -.12, -4.6); S.position.set(0, -.12, -7.5); C.scale.x = D.scale.x = -1; g.add(B, C, D, S);
  return t => { pass(B, t, 9, 14, 6); pass(S, t, 5, 18, 18); pass(C, t, 6, 13, 0, -1); pass(D, t, 3.4, 15.6, 9.5, -1); smoke.forEach(s => { const q = (t * .006 + s.userData.o) % 1; s.position.set(.72 + Math.sin(q * 5 + s.userData.o * 9) * .1, 1.18 + q * 1.1, .1); s.scale.setScalar(.12 + q * .55); s.material.opacity = .5 * Math.sin(q * Math.PI); }); };
}
