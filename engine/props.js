/* Small things for the endings: a football that rolls, and a cigarette with its flame, ember and smoke. An ending with `props` uses them (engine/film.js). */
import * as THREE from 'three';
import { lit, ink, textTex } from './kit.js';
import { make } from './thrown.js';
const N = 26;
export class Props {
  constructor(scene) { this.scene = scene; }
  add(o) { o.visible = false; o.traverse(q => { q.frustumCulled = false; }); this.scene.add(o); return o; }
  ball(on, x = 0, y = 0, z = 0, turn = 0) { if (!on) { if (this.b) this.b.visible = false; return; } const b = this.b ||= this.add(make('ball')); b.visible = true; b.position.set(x, y + .11, z); b.rotation.z = turn; }
  build() {
    const g = this.c = this.add(new THREE.Group()), rod = (a, b, l, m, x) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(a, b, l, 10).rotateZ(Math.PI / 2), m); q.position.x = x; q.renderOrder = 5; g.add(q); return q; };
    const edge = new THREE.Mesh(new THREE.CylinderGeometry(.0085, .0085, .098, 10).rotateZ(Math.PI / 2), ink(.0045)); edge.position.x = .045; g.add(edge); rod(.0085, .0085, .026, lit('#d98d45'), .008); rod(.0085, .0085, .058, lit('#fbf8ef'), .05); this.tip = rod(.0092, .0092, .014, lit('#ff5a1f'), .086);
    const dot = (c0, c1) => textTex(64, 64, (c, w) => { const k = c.createRadialGradient(w / 2, w / 2, 1, w / 2, w / 2, w / 2); k.addColorStop(0, c0); k.addColorStop(1, c1); c.fillStyle = k; c.fillRect(0, 0, w, w); }), glow = (m, blend) => new THREE.Sprite(new THREE.SpriteMaterial({ map: m, transparent: true, depthWrite: false, depthTest: false, fog: false, blending: blend }));
    this.hot = glow(dot('rgba(255,190,90,1)', 'rgba(255,90,20,0)'), THREE.AdditiveBlending); this.hot.position.x = .09; this.hot.renderOrder = 6; g.add(this.hot); this.fire = glow(dot('rgba(255,240,170,1)', 'rgba(255,120,20,0)'), THREE.AdditiveBlending); this.fire.renderOrder = 7; g.add(this.fire);
    const puff = dot('rgba(255,255,255,.85)', 'rgba(255,255,255,0)'); this.air = Array.from({ length: N }, () => { const s = this.add(glow(puff, THREE.NormalBlending)); s.renderOrder = 6; s.t = 1e3; return s; }); this.next = 0; this.n = 0;
  }
  /* x, y: his lips. d: which way he faces. flame: the lighter is on it. burning: it has caught. drawn: his pictures have one in them already, so only the smoke, and x, y is the end that burns */
  smoke(on, x = 0, y = 0, z = 0, d = 1, t = 0, flame = false, burning = false, drawn = false) {
    if (!on && !this.c) return; if (!this.c) this.build(); const { c, hot, fire } = this, dt = Math.min(4, Math.max(0, t - (this.at ?? t))); this.at = t;
    c.visible = on && !drawn; if (on) { c.position.set(x, y, z); c.scale.x = d; c.rotation.z = -d * .16; const pull = .5 + .5 * Math.sin(t * .06); hot.visible = burning; hot.scale.setScalar(.045 + .035 * pull); fire.visible = flame; fire.position.set(.092, .012 + .004 * Math.sin(t * 1.3), .01); fire.scale.set(.05 + .01 * Math.sin(t * 2.1), .1 + .018 * Math.sin(t * 1.7), 1);
      if (burning && t >= this.next) { this.next = t + 5; const s = this.air[this.n++ % N]; s.t = 0; s.x = x + (drawn ? 0 : d * .09); s.y = y; s.z = z; s.k = this.n; } }
    for (const s of this.air) { s.t += dt; const q = s.t / 125; s.visible = q < 1; if (s.visible) { s.position.set(s.x + Math.sin(s.t * .05 + s.k * .22) * .05 * q * 2 + d * .1 * q, s.y + .02 + s.t * .0052, s.z); s.scale.setScalar(.03 + .2 * q); s.material.opacity = .55 * Math.min(1, s.t / 8) * (1 - q); } }
  }
  off() { this.ball(false); if (this.c) { this.c.visible = false; for (const s of this.air) { s.visible = false; s.t = 1e3; } this.at = undefined; this.next = 0; } }
}
