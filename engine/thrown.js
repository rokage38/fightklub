/* Things people throw at each other. For anybody with `throws` in world/fighters and a move with throws: 1 in tools/draw/moves.py: the thing is in his hand, flies to the other man and bounces off, or goes past him. Only the picture: sim.js decides what it does. */
import * as THREE from 'three';
import { box, ink, toon } from './kit.js';
const round = (a, b, h, m, y, open) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 14, 1, !!open), m); g.position.y = y; g.castShadow = true; g.add(new THREE.Mesh(g.geometry, ink(.01))); return g; };
/* each about as big as the real one, its middle where the hand is */
const MAKE = {
  chair: g => { const m = toon({ color: '#e8e4da' }), l = toon({ color: '#5b6070' }); g.add(box(.36, .035, .34, m, 0, 0, 0), box(.035, .4, .34, m, -.17, .2, 0)); for (const x of [-.15, .15]) for (const z of [-.14, .14]) g.add(box(.028, .36, .028, l, x, -.19, z)); },
  coal: g => { const k = toon({ color: '#241c1c' }), h = new THREE.MeshBasicMaterial({ color: '#ff7a1e', fog: false }), y = new THREE.MeshBasicMaterial({ color: '#ffd27a', fog: false }); g.add(box(.1, .1, .1, h, 0, 0, 0), box(.075, .03, .108, k, -.01, .042, 0), box(.108, .035, .05, k, 0, -.03, .02), box(.03, .045, .112, y, .022, 0, 0), glow('#ff7a1c', .85), glow('#ffd9a0', .34)); },
  tongs: g => { const m = toon({ color: '#c9ced6' }); for (const s of [-1, 1]) { const b = box(.36, .016, .016, m, .17, s * .022, 0); b.rotation.z = s * .07; g.add(b); } g.add(box(.05, .06, .02, m, -.01, 0, 0)); },
  cone: g => { const o = toon({ color: '#ff6a1a' }), w = toon({ color: '#f5f1e8' }); g.add(box(.3, .03, .3, o, 0, -.2, 0), round(.03, .12, .4, o, 0), round(.062, .088, .1, w, .02)); },
  bin: g => { const m = toon({ color: '#8b96a3' }), d = toon({ color: '#5f6874' }); g.add(round(.17, .14, .4, m, 0), round(.185, .185, .04, d, .21), round(.176, .172, .03, d, .06)); },
  pad: g => { const r = toon({ color: '#c93a2b' }), k = toon({ color: '#17151a' }); g.add(box(.13, .42, .26, r, 0, 0, 0), box(.05, .08, .2, k, -.09, .08, 0), box(.05, .08, .2, k, -.09, -.08, 0)); },
  ball: g => { const w = toon({ color: '#f7f6f2' }), k = toon({ color: '#1c1c22' }), r = .11, m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), w); m.castShadow = true; m.add(new THREE.Mesh(m.geometry, ink(.01))); g.add(m); const P = new THREE.IcosahedronGeometry(r, 0).attributes.position, seen = new Set(), v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const id = v.toArray().map(q => q.toFixed(3)).join(); if (seen.has(id)) continue; seen.add(id); const c = new THREE.Mesh(new THREE.CircleGeometry(.04, 5), k); c.position.copy(v).multiplyScalar(1.02); c.lookAt(v.multiplyScalar(2)); g.add(c); } },
  shoe: g => { const w = toon({ color: '#f4f2ee' }), k = toon({ color: '#d9d6cf' }); g.add(box(.3, .035, .1, k, 0, -.05, 0), box(.27, .06, .095, w, .01, 0, 0), box(.12, .1, .09, w, -.07, .06, 0)); },
};
/* the light round something hot */
function glow(colour, size) { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#ffffffd0'); r.addColorStop(.35, '#ffffff50'); r.addColorStop(1, '#ffffff00'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: colour, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(size); return m; }
export const make = kind => { const g = new THREE.Group(); MAKE[kind](g); return g; };
export class Thrown {
  constructor(scene, z) { this.s = scene; this.z = z; this.made = {}; this.n = []; this.was = []; this.now = []; this.loose = []; }
  get(kind, i) { const k = kind + i; if (!this.made[k]) { const g = this.made[k] = new THREE.Group(); MAKE[kind](g); this.s.add(g); } this.made[k].visible = true; this.made[k].scale.setScalar(1); return this.made[k]; }
  still() { for (const k in this.made) this.made[k].visible = false; this.loose = []; this.now = []; this.was = []; }
  /* the things are made ready before the fight */
  warm(list) { for (let i = 0; i < list.length; i++) for (const k of list[i] || []) this.get(k, i).visible = false; }
  /* m: his move, or null when it is not a throw. T: { things, hand: [[forward, up], one for each picture] }. p: how far he is through it. to: where the other man's head is */
  hold(i, T, m, p, x, d, to, dt) {
    if (T.tool) { const t = this.made[T.tool + i]; if (!m || p > m.out + 1.2) { if (t) t.visible = false; } else { const g = this.get(T.tool, i), h = T.hand, n = Math.min(h.length - 1, p | 0), a = h[n], b = h[Math.min(h.length - 1, n + 1)], k = p % 1; g.position.set(x + d * (a[0] + (b[0] - a[0]) * k), a[1] + (b[1] - a[1]) * k + .02, this.z + .04); g.rotation.set(0, d > 0 ? 0 : Math.PI, p < m.out - .4 ? 1.9 : .2); } }
    if (!m) { if (this.now[i]) this.free(i); return; }
    if (p < (this.was[i] || 0) - .5 || !this.now[i] && p < m.out) { if (this.now[i]) this.free(i); this.loose = this.loose.filter(q => q.i !== i); for (const k in this.made) if (k.endsWith(i)) this.made[k].visible = false; const kind = T.things[(this.n[i] = (this.n[i] ?? -1) + 1) % T.things.length]; this.now[i] = { g: this.get(kind, i), kind }; }
    this.was[i] = p; const o = this.now[i]; if (!o) return; const h = T.hand, a = h[Math.min(h.length - 1, p | 0)], b = h[Math.min(h.length - 1, (p | 0) + 1)], k = p % 1, hit = m.hit[0];
    if (p < m.out) { o.g.position.set(x + d * (a[0] + (b[0] - a[0]) * k), a[1] + (b[1] - a[1]) * k + .1, this.z + .05); o.g.rotation.set(0, d > 0 ? 0 : Math.PI, .25 * p - .4); if (T.tool) { o.g.position.x -= d * .1; o.g.position.y += .2; } o.from = o.g.position.clone(); o.at = 0; return; }
    const q = Math.min(1, (p - m.out) / (hit - m.out)); if (!o.from) o.from = o.g.position.clone(); o.g.position.set(o.from.x + (to[0] - o.from.x) * q, o.from.y + (to[1] - o.from.y) * q + Math.sin(q * Math.PI) * .12, this.z + .05); o.g.rotation.z = d > 0 ? 1.1 - q * 5 : 1.1 - q * 5; o.v = d * .11; if (q >= 1) this.free(i);
  }
  /* from this side of the street and over, for whoever is out of a Rumble (heckle.js). q: how far it has got, 0 to 1 */
  lob(kind, i, x, q) { const g = this.get(kind, i), k = 1 - q; g.position.set(x * (1 - k * .35), .9 + Math.sin(q * Math.PI) * 1.5 + q * .5, this.z + k * 3.2); g.rotation.set(q * 9, q * 4, q * 6); return g; }
  /* and off whatever it met */
  land(kind, i, x, hit) { const g = this.lob(kind, i, x, 1), d = Math.random() < .5 ? -1 : 1; g.rotation.set(0, d, 0); this.loose = this.loose.filter(o => o.g !== g); this.loose.push({ i, g, vx: d * (hit ? .035 : .02), vy: hit ? .07 : -.02, vr: d * .25, t: 0 }); }
  /* it has got there. hit: it bounces off him, otherwise it goes on */
  free(i) { const o = this.now[i]; if (!o) return; this.now[i] = null; this.loose.push({ i, g: o.g, vx: (o.v || .02) * .8, vy: .01, vr: -.3, t: 0 }); }
  bounce(i) { if (this.now[i]) this.free(i); const o = this.loose.findLast(q => q.i === i); if (o) { o.vx = -Math.sign(o.vx) * (.03 + Math.random() * .02); o.vy = .075; o.vr = .28; } }
  update(dt) {
    this.loose = this.loose.filter(o => { o.t += dt; o.vy -= .0042 * dt; o.g.position.x += o.vx * dt; o.g.position.y += o.vy * dt; o.g.rotation.z += o.vr * dt; if (o.g.position.y < .16) { o.g.position.y = .16; if (Math.abs(o.vy) > .02) { o.vy = Math.abs(o.vy) * .4; o.vr *= .6; o.vx *= .6; } else { o.vy = 0; o.vr *= Math.pow(.7, dt); o.vx *= Math.pow(.85, dt); } } if (o.t > 110) o.g.scale.setScalar(Math.max(.01, 1 - (o.t - 110) / 20)); if (o.t > 130) { o.g.visible = false; o.g.scale.setScalar(1); return false; } return true; });
  }
}
