/* Hyde Park on the one hot day of the year: the path by the lake, deckchairs, boats on the water, and the hotels over the trees. g: put everything in here. Returns what moves. */
import * as THREE from 'three';
import { toon, lit, box, textTex, rng, ground } from '../../engine/kit.js';
import { lamp } from '../../engine/street.js';
import { backdrop } from '../../engine/scenery.js';
export default function hydepark(g) {
  const R = rng(41), path = textTex(1536, 1536, (c, w, h) => {
    c.fillStyle = '#5b983a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = ['#6dac45', '#4f8a30', '#78b84d'][R() * 3 | 0]; c.fillRect(R() * w, R() * h, 2, 5 + R() * 9); } for (let i = 0; i < 90; i++) { c.fillStyle = R() < .6 ? '#ffffff' : '#ffe14d'; c.beginPath(); c.arc(R() * w, R() * h, 3.4, 0, 7); c.fill(); }
    /* the path runs across, with the shade of leaves on it */
    const a = h * .375, b = h * .635; c.fillStyle = '#bd9f6c'; c.beginPath(); c.moveTo(0, a); for (let x = 0; x <= w; x += 32) c.lineTo(x, a + Math.sin(x * .013) * 7 + R() * 5); for (let x = w; x >= 0; x -= 32) c.lineTo(x, b + Math.sin(x * .011) * 8 + R() * 5); c.fill(); for (let i = 0; i < 3500; i++) { c.fillStyle = R() < .5 ? '#a4855388' : '#d3b78588'; c.fillRect(R() * w, a + 8 + R() * (b - a - 16), 2 + R() * 6, 2 + R() * 3); } c.fillStyle = '#4a381c4c'; for (let i = 0; i < 60; i++) { c.beginPath(); c.ellipse((i % 2 ? .02 : .74) * w + R() * w * .26, a + R() * (b - a), 16 + R() * 34, 8 + R() * 14, 0, 0, 7); c.fill(); }
  }); const lawn = ground(path, 18); g.add(lawn); const wide = new THREE.Mesh(new THREE.PlaneGeometry(46, 5).rotateX(-Math.PI / 2), toon({ color: '#5b983a' })); wide.position.set(0, -.02, -2.6); g.add(wide);
  const wood = toon({ color: '#a8743f' }), dark = toon({ color: '#22382b' });
  /* the lake, with the light on it */
  const wave = textTex(512, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#5f97b4'); q.addColorStop(1, '#4585a6'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { const y = R() * h; c.fillStyle = R() < .6 ? '#cfe8f255' : '#2f6d9055'; c.fillRect(R() * w, y, 14 + y * .16 + R() * 26, 2 + y * .012); } }); wave.wrapS = THREE.RepeatWrapping; wave.repeat.x = 2;
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(52, 5).rotateX(-Math.PI / 2), lit('#ffffff', { map: wave })); lake.position.set(0, .01, -7.3); g.add(lake, box(46, .2, .3, toon({ color: '#cfc4ae' }), 0, .06, -4.75));
  /* the far side of the lake, the bridge, the boathouse and the hotels on Park Lane, one drawing. The lake in front of it is real */
  g.add(backdrop('back-hydepark', 37, 12.53, 3.7, -8.4));
  /* our bank: lamps, deckchairs, the board with the rules */
  for (const x of [-3.1, 3.5]) { const l = lamp(3.1, '#1f3a2c', '#fff7dc'); l.position.set(x, 0, -3.9); g.add(l); }
  const cloth = ([a, b]) => textTex(128, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * 16, 0, 16, h); } }), chair = (x, z, k, r) => { const c = new THREE.Group(), s = new THREE.Mesh(new THREE.PlaneGeometry(.56, 1.2), toon({ map: cloth(k), side: THREE.DoubleSide })); s.position.set(0, .56, 0); s.rotation.x = -.72; s.castShadow = true; c.add(s); for (const q of [-.31, .31]) { const p = box(.05, 1.42, .05, wood, q, .56, 0), f = box(.05, 1.15, .05, wood, q, .42, .06); p.rotation.x = -.72; f.rotation.x = .82; c.add(p, f); } c.position.set(x, 0, z); c.rotation.y = r; g.add(c); };
  chair(-5.2, -2.7, ['#2f8f57', '#f7f4e6'], .35); chair(-4.2, -2.9, ['#2f8f57', '#f7f4e6'], .1); chair(4.7, -2.8, ['#d6453d', '#f7f4e6'], -.2); chair(5.7, -2.6, ['#2d6fc1', '#f7f4e6'], -.4);
  const board = textTex(512, 320, (c, w, h) => { c.fillStyle = '#1f4a35'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e9dca8'; c.lineWidth = 7; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#f5ecc6'; c.textAlign = 'center'; c.font = '700 66px Georgia,"Times New Roman",serif'; c.fillText('HYDE PARK', w / 2, 104, w - 60); c.font = '600 36px Georgia,"Times New Roman",serif'; c.fillText('No cycling. No barbecues.', w / 2, 184, w - 60); c.fillText('No fighting.', w / 2, 242, w - 60); }); g.add(box(1.7, 1.06, .07, [dark, dark, dark, dark, lit('#ffffff', { map: board }), dark], -.1, 1.5, -3.4), box(.08, 1.9, .08, dark, -.88, .95, -3.44), box(.08, 1.9, .08, dark, .68, .95, -3.44));
  return t => { wave.offset.x = t * .00012; };
}
