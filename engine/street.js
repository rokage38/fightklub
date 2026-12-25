/* Things a street needs, for the arenas: lamp posts, trees, a street sign. Each gives a group standing on the ground at 0, 0. The vehicles are in scenery.js */
import * as THREE from 'three';
import { toon, lit, textTex, ink } from './kit.js';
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
