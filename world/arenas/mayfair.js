/* Mayfair at dusk: tall white and red houses with their lamps on, a club with a canopy, and the rental cars parked outside. g: put everything in here. Returns what moves. */
import * as THREE from 'three';
import { toon, lit, box, textTex, ink, rng, ground } from '../../engine/kit.js';
import { lamp, plate, pass } from '../../engine/street.js';
import { backdrop, vehicle } from '../../engine/scenery.js';
export default function mayfair(g) {
  const R = rng(29), stone = textTex(1536, 1536, (c, w, h) => { c.fillStyle = '#8f8490'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 12; x++) { c.fillStyle = `hsl(${320 + R() * 24} 8% ${57 + R() * 8}%)`; c.fillRect(x * 138 + (y & 1 ? 69 : 0) + 2, y * 96 + 2, 134, 92); } for (let i = 0; i < 3000; i++) { c.fillStyle = R() < .5 ? '#ffffff14' : '#30203014'; c.fillRect(R() * w, R() * h, 3 + R() * 8, 3); }
    const q = c.createRadialGradient(w * .5, h * .5, 60, w * .5, h * .5, 620); q.addColorStop(0, 'rgba(255,205,140,.3)'); q.addColorStop(1, 'rgba(60,40,90,.28)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
  const floor = ground(stone, 18); floor.position.z = 6.15; const tar = new THREE.Mesh(new THREE.PlaneGeometry(34, 4.4).rotateX(-Math.PI / 2), toon({ color: '#4a4354' })); tar.position.set(0, -.12, -5); tar.receiveShadow = true;
  const black = toon({ color: '#17161d' }), white = '#ece4da', cream = toon({ color: white }), brass = toon({ color: '#d8ab4b' }), kerb = toon({ color: '#b7acb2' }); g.add(floor, tar, box(34, .16, .24, kerb, 0, -.06, -2.9));
  /* the terrace, and the club in the middle of it */
  g.add(backdrop('back-mayfair', 43.5, 14.5, .14, -7.4));
  /* parked: all three hired for the weekend */
  const A = vehicle('orange', -4), B = vehicle('four', -4), C = vehicle('lime', -4); A.position.set(-.1, -.12, -4.15); B.position.set(-5.6, -.12, -4.25); C.position.set(5.6, -.12, -4.15); C.scale.x = -1; g.add(A, B, C);
  /* lamp posts */
  for (const x of [-2.7, 3.2]) { const l = lamp(3.5, '#17161d', '#ffe6ae'); l.position.set(x, 0, -2.6); g.add(l); }
  const sign = plate('MAYFAIR', 'W1', 1.35); sign.position.set(4.9, 1.25, -2.62); g.add(sign, box(1.4, .52, .05, black, 4.9, 1.25, -2.66, 0), box(.06, 1.5, .06, black, 4.35, .75, -2.68), box(.06, 1.5, .06, black, 5.45, .75, -2.68));
  const S = vehicle('taxi', -5); S.position.set(0, -.12, -6.2); S.scale.x = -1; g.add(S);
  return t => { pass(S, t, 5, 13, 3, -1); };
}
