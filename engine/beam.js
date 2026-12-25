/* The light that comes down on whoever is about to have an ending land on them: a thin line from the sky first, then all of it. */
import * as THREE from 'three';
export class Beam {
  constructor(scene, z) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 8; const g = c.getContext('2d'), r = g.createLinearGradient(0, 0, 128, 0); for (const [at, a] of [[0, 0], [.3, .18], [.44, .8], [.5, 1], [.56, .8], [.7, .18], [1, 0]]) r.addColorStop(at, `rgba(255,255,255,${a})`); g.fillStyle = r; g.fillRect(0, 0, 128, 8);
    const m = o => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, ...o }); this.z = z; this.line = new THREE.Mesh(new THREE.PlaneGeometry(1, 14).translate(0, 7, 0), m({ map: new THREE.CanvasTexture(c) })); this.ring = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2), m({ side: THREE.DoubleSide }));
    for (const q of [this.line, this.ring]) { q.visible = false; q.renderOrder = 1.2; q.frustumCulled = false; scene.add(q); } this.t = -1;
  }
  on(colour) { this.t = 0; for (const q of [this.line, this.ring]) q.material.color.set(colour); }
  off() { this.t = -1; this.line.visible = this.ring.visible = false; }
  /* k: how much of the wait is over, 0 to 1 */
  draw(x, k, time) {
    if (this.t < 0) return; const w = k < .12 ? k / .12 * .16 : .16 + (k - .12) ** 2 * 1.5, flick = 1 + .08 * Math.sin(time * 1.9); this.line.visible = this.ring.visible = true; this.line.position.set(x, 0, this.z - .06); this.line.scale.set(w * flick, 1, 1); this.line.material.opacity = Math.min(1, .55 + k * .5);
    const q = 1.5 - 1.15 * Math.min(1, k * 1.1); this.ring.position.set(x, .02, this.z); this.ring.scale.set(q, 1, q * .55); this.ring.material.opacity = .25 + .75 * k;
  }
}
