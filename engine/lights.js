/* The lamps go out: everything behind the two men goes dark, one lamp hangs over one of them, and the other is only an outline. For an ending with dark and cuts (fin.js).
   All of it is laid between the arena and the men, so any arena can lose its lights without knowing about it. */
import * as THREE from 'three';
const basic = o => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false, ...o });
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); };
export class Lights {
  constructor(scene) {
    /* a sheet over the whole screen, whatever the camera does */
    const sheet = order => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { ink: { value: new THREE.Vector4() } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform vec4 ink; void main() { gl_FragColor = ink; }' })); m.frustumCulled = false; m.renderOrder = order; m.visible = false; scene.add(m); return m; };
    this.back = sheet(1); this.front = sheet(20);
    const beam = paint(128, 256, (g, w, h) => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, half = .12 + .36 * v, u = Math.abs(x / w - .5) / half, i = (y * w + x) * 4, s = Math.max(0, 1 - u); d.data[i] = 214; d.data[i + 1] = 234; d.data[i + 2] = 255; d.data[i + 3] = 255 * s * s * (3 - 2 * s) * (.13 + .17 * v) * Math.min(1, (1 - v) * 9); } g.putImageData(d, 0, 0); });
    this.beam = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 5).translate(0, 2.5, 0), basic({ map: beam, blending: THREE.AdditiveBlending })); this.beam.renderOrder = 1.2;
    const pool = paint(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 63); r.addColorStop(0, 'rgba(206,226,255,.5)'); r.addColorStop(.55, 'rgba(190,214,250,.32)'); r.addColorStop(1, 'rgba(180,205,245,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    this.pool = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.5).rotateX(-Math.PI / 2), basic({ map: pool, blending: THREE.AdditiveBlending })); this.pool.renderOrder = 1.1;
    /* dust hanging in the light */
    const N = 46, P = this.dust = new Float32Array(N * 3); this.seed = Array.from({ length: N }, (_, i) => [Math.sin(i * 12.9) * .5 + .5, Math.sin(i * 78.2) * .5 + .5, Math.sin(i * 37.7) * .5 + .5]);
    this.motes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(P, 3)), new THREE.PointsMaterial({ color: '#cfe2ff', size: .018, transparent: true, opacity: .5, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); this.motes.frustumCulled = false; this.motes.renderOrder = 4;
    for (const m of [this.beam, this.pool, this.motes]) { m.visible = false; scene.add(m); }
  }
  /* a: how dark, 0 to 1. x, z: under the lamp. flash: a plain colour instead of the arena. black: nothing at all */
  set(a, x, z, ry, t, flash, black) {
    const b = this.back, u = b.material.uniforms.ink.value, lit = a > 0 && !flash && !black; b.visible = a > 0 || !!flash; if (flash) u.set(...flash, 1); else u.set(.012, .012, .03, (.9 * a));
    this.front.visible = !!black; if (black) this.front.material.uniforms.ink.value.set(.012, .008, .01, 1);
    this.beam.visible = this.pool.visible = this.motes.visible = lit; if (!lit) return; this.beam.position.set(x, 0, z - .05); this.beam.rotation.y = ry; this.pool.position.set(x, .013, z); this.beam.material.opacity = a; this.pool.material.opacity = a; this.motes.material.opacity = .5 * a;
    this.seed.forEach(([p, q, r], i) => { const y = 3.2 - (q * 3.2 + t * .0016 * (.5 + r)) % 3.2, w = .35 + .55 * (1 - y / 5); this.dust.set([x + (p - .5) * 2 * w + Math.sin(t * .012 + i) * .04, y, z + (r - .5) * .6], i * 3); }); this.motes.geometry.attributes.position.needsUpdate = true;
  }
  off() { for (const m of [this.back, this.front, this.beam, this.pool, this.motes]) m.visible = false; }
}
