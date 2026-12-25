/* The rails at each end of the street. They lean when a man goes into them, and spring back.
   Only for the eye: where the street ends, and what happens to him there, is in sim.js. All the tubes are one mesh, so both ends together cost next to nothing. */
import * as THREE from 'three';
import { toon } from './kit.js';
import { mono } from './mono.js';
import { EDGE } from './sim.js';
const OUT = .42, HIGH = 1.12, LONG = 2;      // how far past the last step they stand, how high, and how long each of the two at an end is

function tubes(thick) {
  const P = [], N = [], X = [], up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), M = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
  const tube = (x0, y0, z0, x1, y1, z1, r) => {
    a.set(x0, y0, z0); b.set(x1, y1, z1); const g = new THREE.CylinderGeometry(r + thick, r + thick, a.distanceTo(b) + thick * 2, 7), n = P.length / 3;
    g.applyMatrix4(M.compose(a.clone().lerp(b, .5), new THREE.Quaternion().setFromUnitVectors(up, b.clone().sub(a).normalize()), one)); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (const i of g.index.array) X.push(i + n); g.dispose();
  };
  for (const c of [-1, 1]) {
    const m = c * (LONG / 2 + .05), s = m - LONG / 2, e = m + LONG / 2; tube(0, HIGH, s, 0, HIGH, e, .024); tube(0, .2, s, 0, .2, e, .02); for (const z of [s, e]) tube(0, .05, z, 0, HIGH, z, .024);
    for (let i = 1; i < 12; i++) { const z = s + i / 12 * LONG; tube(0, .2, z, 0, HIGH, z, .009); } for (const z of [s + .3, e - .3]) { tube(-.26, .03, z, .26, .03, z, .02); tube(0, .03, z, 0, .2, z, .016); }
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setIndex(X); return G;
}
export class Rails {
  constructor(scene, z) {
    const steel = tubes(0), edge = tubes(.008), m = mono(toon({ color: '#a9afb8' })), line = new THREE.MeshBasicMaterial({ color: '#0d0c10', side: THREE.BackSide });
    this.r = [-1, 1].map(d => { const g = new THREE.Group(), s = new THREE.Mesh(steel, m); s.castShadow = true; g.add(s, new THREE.Mesh(edge, line)); g.position.set(d * (EDGE + OUT), 0, z); g.userData.arena = true; scene.add(g); return { g, d, a: 0, v: 0 }; });
  }
  /* d: which end. hard: 1 for a man of middling weight */
  hit(d, hard = 1) { this.r[d > 0 ? 1 : 0].v = .085 * Math.min(1.35, hard); }
  /* out of the way of an ending that comes through it: d, which end */
  open(d) { this.r[d > 0 ? 1 : 0].g.visible = false; }
  still() { for (const r of this.r) { r.g.visible = true; r.a = r.v = 0; this.set(r); } }
  set(r) { r.g.rotation.z = -r.d * r.a; r.g.position.x = r.d * (EDGE + OUT + Math.max(0, r.a) * .5); }
  update(dt) { for (const r of this.r) { if (!r.a && !r.v) continue; let t = Math.min(dt, 5); while (t > 0) { const h = Math.min(.5, t); t -= h; r.v += (-r.a * .09 - r.v * .13) * h; r.a += r.v * h; } if (Math.abs(r.a) + Math.abs(r.v) < 1e-4) r.a = r.v = 0; this.set(r); } }
}
