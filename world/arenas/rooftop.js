/* The rooftop: a flat roof at night with the city behind it, a water tank, the way up, and bulbs on a wire. g: put everything in here. Returns what moves. */
import * as THREE from 'three';
import { toon, lit, box, textTex, ink, rng, ground } from '../../engine/kit.js';
export default function rooftop(g) {
  const R = rng(5), felt = textTex(1536, 1536, (c, w, h) => {
    c.fillStyle = '#565b78'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = R() < .5 ? '#3d415a40' : '#9aa0c230'; const s = 2 + R() * 6; c.fillRect(R() * w, R() * h, s, s); }
    c.strokeStyle = '#3b3f58'; c.lineWidth = 5; for (let x = 0; x <= w; x += w / 8) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    /* the ring they fight in, painted on the roof and worn by feet */
    c.save(); c.translate(w / 2, h * .523); c.strokeStyle = '#eef3ffd0'; c.lineWidth = 17; c.beginPath(); c.arc(0, 0, 215, 0, 7); c.stroke(); c.strokeStyle = '#c8ff3dc0'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 188, 0, 7); c.stroke(); for (let i = 0; i < 1500; i++) { const a = R() * 6.3, d = 180 + R() * 48; c.fillStyle = '#565b78c0'; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 2 + R() * 9, 2 + R() * 6); } c.restore();
  });
  g.add(ground(felt, 18));
  /* the edge of the roof */
  const wall = toon({ color: '#6a5f86' }), cap = toon({ color: '#a49cc4' }), dark = toon({ color: '#20233f' }), steel = toon({ color: '#7b84a8' });
  g.add(box(18, .95, .3, wall, 0, .47, -3.1), box(18.2, .12, .46, cap, 0, .98, -3.1));
  /* the way up: a brick hut with its door open and the light on */
  const brick = textTex(512, 512, (c, w, h) => { c.fillStyle = '#4b3a55'; c.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let k = -1; k < 6; k++) { c.fillStyle = `hsl(${340 + R() * 24} ${24 + R() * 12}% ${36 + R() * 9}%)`; c.fillRect(k * 98 + (r & 1 ? 49 : 0) + 3, r * 32 + 3, 92, 26); } });
  g.add(box(2.5, 2.9, 1.5, toon({ map: brick }), 4.35, 1.45, -3.1), box(2.75, .14, 1.75, cap, 4.35, 2.95, -3.1), box(1.05, 2.12, .08, dark, 4.2, 1.06, -2.34), box(.88, 2, .06, lit('#ffd27d'), 4.2, 1, -2.31, 0), box(.5, .1, .24, dark, 4.2, 2.34, -2.25));
  /* the water tank on its legs */
  const tank = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(.92, .92, 1.6, 22), toon({ color: '#8a5f58' })); body.position.y = 2.35; body.castShadow = true; body.add(new THREE.Mesh(body.geometry, ink(.018))); const lid = new THREE.Mesh(new THREE.ConeGeometry(1.06, .55, 22), toon({ color: '#5c4350' })); lid.position.y = 3.42; lid.add(new THREE.Mesh(lid.geometry, ink(.018))); tank.add(body, lid);
  for (const y of [1.75, 2.35, 2.95]) { const b = new THREE.Mesh(new THREE.TorusGeometry(.935, .025, 6, 30).rotateX(Math.PI / 2), dark); b.position.y = y; tank.add(b); } for (const [x, z] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) tank.add(box(.1, 1.56, .1, steel, x, .78, z)); tank.add(box(1.5, .1, 1.5, steel, 0, 1.5, 0)); tank.position.set(-4.5, 0, -3.5); g.add(tank);
  /* boxes and pipes, so the roof is used for something */
  g.add(box(1.1, .8, .8, steel, -2.6, .4, -2.65), box(.8, .05, .5, dark, -2.6, .82, -2.65), box(.7, .55, .6, steel, 2.35, .28, -2.7));
  /* the city */
  const win = (hue, s) => { const r = rng(s); return textTex(256, 512, (c, w, h) => { c.fillStyle = hue; c.fillRect(0, 0, w, h); for (let y = 0; y < 18; y++) for (let x = 0; x < 8; x++) { const v = r(); c.fillStyle = v < .16 ? '#ffd68a' : v < .23 ? '#9fd4ff' : v < .3 ? '#ffa96e' : '#0d1130'; c.fillRect(10 + x * 30, 12 + y * 28, 18, 15); } }); }, skins = [win('#202759', 3), win('#2a2359', 11), win('#1a2550', 23)];
  [[-13, -17, 5, 15, 0], [-8.4, -14, 3.6, 10, 1], [-5, -18, 4, 17, 2], [-1.4, -15, 3, 8.6, 0], [1.6, -19, 3.4, 20, 1], [4.8, -15, 3.6, 11, 2], [8.6, -17, 4.4, 15, 0], [13, -15, 5, 10, 1], [-17, -12, 5, 9, 2], [17.5, -13, 5, 13, 2]].forEach(([x, z, w, h, k]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h + 6, 3), lit('#ffffff', { map: skins[k], fog: false })); b.position.set(x, h / 2 - 4.5, z); g.add(b); });
  const mast = lit('#ff4a4a', { fog: false }), tips = [[1.6, 18.5], [-5, 15.5]].map(([x, y]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), mast); m.position.set(x, y - 7.2, -16.4); g.add(m); return m; });
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.15, 40), lit('#f3f0ff', { fog: false })); moon.position.set(-9, 8.2, -24); g.add(moon);
  const st = []; for (let i = 0; i < 160; i++) st.push((R() - .5) * 60, 3 + R() * 18, -28); g.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(st, 3)), new THREE.PointsMaterial({ color: '#c3cdff', size: .09, fog: false })));
  /* bulbs on a wire, from the tank to the hut */
  const bulb = new THREE.SphereGeometry(.06, 10, 8), glow = lit('#ffe2a0', { fog: false }), sag = u => [-4.6 + 9 * u, 3.15 - Math.sin(u * Math.PI * 2 % Math.PI) * .5, -2.5], line = []; for (let i = 0; i <= 60; i++) line.push(...sag(i / 60 * .999)); g.add(new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(line, 3)), new THREE.LineBasicMaterial({ color: '#0d0f1f' })), box(.07, 3.2, .07, dark, -.1, 1.6, -2.75)); const bulbs = []; for (let i = 1; i < 18; i++) { const m = new THREE.Mesh(bulb, glow), [x, y, z] = sag(i / 18); m.position.set(x, y - .07, z); g.add(m); bulbs.push(m); }
  return t => { const on = Math.sin(t * .05) > 0; for (const m of tips) m.visible = on; bulbs.forEach((m, i) => { m.scale.setScalar(1 + .08 * Math.sin(t * .04 + i)); }); };
}
