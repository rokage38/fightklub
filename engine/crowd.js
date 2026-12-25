/* The people watching. Drawn, a few for each place, in img/crowd-<id>.webp: everybody standing in the top row, the same ones cheering underneath. They sway, and throw their arms up when it gets good. Who stands where is in world/world.js. */
import * as THREE from 'three';
import { PLACES } from '../world/world.js';
import { rng } from './kit.js';
import { mono } from './mono.js';
import { picture, arrived } from './scenery.js';
const TALL = 2.02;                // how many metres one cell of the sheet is high, and it is half as wide
export function buildCrowd(scene) {
  const G = new THREE.Group(); G.userData.arena = true; scene.add(G); let all = [];
  const cut = (i, n, up) => { const g = new THREE.PlaneGeometry(TALL / 2, TALL).translate(0, TALL / 2, 0), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, (i + u.getX(k)) / n, (u.getY(k) + (up ? 0 : 1)) / 2); return g; }, cuts = {};
  return {
    /* done when every picture asked for so far has come, the arena's too */
    get ready() { return arrived(); },
    go(id) {
      for (const a of all) G.remove(a.m); const P = PLACES.find(p => p.id === id).crowd, r = rng(77), n = P.looks, map = picture('crowd-' + id), mats = {}; all = [];
      /* the ones at the back a little darker. The same face never twice on the same side */
      const mat = c => mats[c] ||= mono(new THREE.MeshBasicMaterial({ map, color: c, transparent: true, alphaTest: .04, depthWrite: false, fog: false }));
      P.at.forEach(([x, y, z, i, back]) => { const pair = cuts[n + ':' + i] ||= [cut(i, n, 0), cut(i, n, 1)], m = new THREE.Mesh(pair[0], mat(P.tint[back ? 1 : 0])); m.position.set(x, y, z); m.renderOrder = back ? -2 : -1; G.add(m); all.push({ m, pair, y, s: (.98 + r() * .05) * (x > 0 ? -1 : 1), ph: r() * 7, e: .6 + r() * .7, till: 0, up: 0, pop: 0 }); });
    },
    /* hype: 0 quiet to 1 roaring. Each of them makes up their own mind when to jump up, and for how long */
    update(t, hype, cam, aim) {
      const face = Math.atan2(cam.position.x - aim.x, cam.position.z - aim.z) * .8;
      for (const a of all) {
        if (t > a.till) { const up = hype > .3 && Math.sin(a.ph * 91.7 + Math.floor(t / 40)) * .5 + .5 < (hype - .25) * 1.25 ? 1 : 0; if (up !== a.up) { a.up = up; a.pop = 1; a.m.geometry = a.pair[up]; } a.till = t + (up ? 70 : 24) + a.e * 40; }
        const j = a.up ? Math.abs(Math.sin(t * .13 * a.e + a.ph)) : 0, k = Math.abs(a.s); a.pop *= .86; a.m.position.y = a.y + j * j * (.03 + hype * .1); a.m.rotation.set(0, face, (a.up ? .03 : .008) * Math.sin(t * (a.up ? .1 : .022) * a.e + a.ph * 2)); a.m.scale.set(a.s * (1 + a.pop * .05), k * (1 + Math.sin(t * .045 * a.e + a.ph) * .005 - a.pop * .06), 1);
      }
    },
  };
}
