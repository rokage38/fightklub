/* The instant a very hard blow lands: the street goes, and for a tenth of a second there are only the two of them in black and white, with lines tearing out from where it hit.
   Only for the eye. Never twice within a second and a bit, so it can't flicker, and not at all for somebody whose device asks for less movement. */
import * as THREE from 'three';
import { SHOCK } from './sprite.js';
const LONG = 7, APART = 75, calm = matchMedia('(prefers-reduced-motion:reduce)');
const FRAG = `precision highp float; varying vec2 vUv; uniform vec2 at; uniform float aspect, seed, flip;
float h(float n) { return fract(sin(n * 91.345) * 47453.54); }
float n1(float x) { float i = floor(x), f = fract(x); return mix(h(i), h(i + 1.), f * f * (3. - 2. * f)); }
void main() { vec2 q = (vUv - at) * vec2(aspect, 1.); float r = length(q), a = atan(q.y, q.x) * 57.; 
  float l = n1(a * .9 + seed) * .55 + n1(a * 2.7 + seed * 3.) * .45, s = smoothstep(.0, .05, l - .62 + r * .16 - .16 * n1(a * 6. + seed));
  float core = smoothstep(.03, .0, r - .16 - .17 * pow(n1(a * .55 + seed * 7.), 2.) - .05 * n1(a * 3. + seed)); s = max(s * step(.2, r), core); if (flip > .5) s = 1. - s; gl_FragColor = vec4(vec3(s), 1.); }`;
export class Impact {
  constructor(scene, cam) {
    this.cam = cam; this.t = 0; this.since = 1e3; const u = this.u = { at: { value: new THREE.Vector2() }, aspect: { value: 1 }, seed: { value: 0 }, flip: { value: 0 } };
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FRAG, uniforms: u, depthTest: false, depthWrite: false, transparent: true, toneMapped: false })); this.m.frustumCulled = false; this.m.renderOrder = 1.4; this.m.visible = false; scene.add(this.m); this.p = new THREE.Vector3();
  }
  /* false: it is too soon after the last one */
  hit(x, y, z) { if (calm.matches || this.since < APART) return false; this.p.set(x, y, z); this.t = LONG; this.since = 0; this.u.seed.value = Math.random() * 90; return true; }
  update(dt) {
    this.since += dt; if (this.t <= 0) { if (this.m.visible) this.off(); return; } const first = this.t > LONG * .5; this.t -= dt; SHOCK.value = first ? 1 : 2; this.m.visible = true; this.u.flip.value = first ? 0 : 1; if (!first) this.u.seed.value += .7;
    const q = this.p.clone().project(this.cam); this.u.at.value.set(q.x / 2 + .5, q.y / 2 + .5); this.u.aspect.value = this.cam.aspect;
  }
  off() { this.t = 0; this.m.visible = false; SHOCK.value = 0; }
}
