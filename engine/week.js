/* Days going past behind somebody who has been hit very hard: a sky that turns from night to day and back, streaks of cloud, and the sun and the moon coming over. An ending with `week` uses it (engine/film.js). */
import * as THREE from 'three';
export class Week {
  constructor(scene) {
    this.u = { day: { value: 0 }, run: { value: 0 }, dir: { value: 1 }, full: { value: 1 } };
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.ShaderMaterial({ uniforms: this.u, depthWrite: false, depthTest: false, transparent: true, fog: false,
      vertexShader: 'varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 p; uniform float day, run, dir, full;
        float h(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
        void main() {
          float t = fract(day), up = clamp(p.y / 5. + .5, 0., 1.), sun = smoothstep(.2, .36, t) - smoothstep(.66, .82, t), low = exp(-pow((t - .27) / .07, 2.)) + exp(-pow((t - .75) / .07, 2.));
          vec3 c = mix(mix(vec3(.075, .07, .19), vec3(.015, .02, .075), up), mix(vec3(.62, .85, .97), vec3(.13, .45, .85), up), sun); c = mix(c, mix(vec3(1., .42, .16), vec3(.42, .16, .42), up), clamp(low, 0., 1.) * .85);
          /* stars, then the sun by day and the moon by night, over his head from one side to the other */
          vec2 s = vec2(p.x + dir * run * .25, p.y) * 7., g = floor(s); float star = step(.965, h(g)) * smoothstep(.16, .02, length(fract(s) - .5)); c += star * (1. - sun) * .9;
          float a = fract(t + .5), q = (sun > .5 || (t > .25 && t < .75)) ? (t - .25) * 2. : fract(t + .25) * 2.; vec2 o = vec2(dir * (3.6 - q * 7.2), sin(q * 3.1416) * 1.1 - .1) ; float r = length(p - o); bool d = t > .25 && t < .75;
          c = mix(c, d ? vec3(1., .93, .62) : vec3(.93, .95, 1.), smoothstep(.36, .34, r)); c += (d ? vec3(1., .7, .3) : vec3(.4, .5, .9)) * exp(-r * 2.2) * .35;
          /* cloud and wind, streaming past */
          for (int i = 0; i < 3; i++) { float n = float(i), k = 9. + n * 13., row = floor(p.y * k + n * 7.), v = h(vec2(row, n)), x = p.x * (.22 + .1 * n) + dir * run * (.5 + v * .9) * (1. + n * .5) + v * 40., l = h(vec2(floor(x), row + n * 90.)), f = fract(x); float w = step(.62 + n * .1, l) * smoothstep(0., .25, f) * smoothstep(1., .55, f) * (1. - abs(fract(p.y * k + n * 7.) - .5) * 2.); c = mix(c, mix(vec3(.45, .48, .75), vec3(1.), sun), w * (.5 - n * .1)); }
          gl_FragColor = vec4(c, full);
        }` })); this.m.renderOrder = 1; this.m.visible = false; this.m.frustumCulled = false; scene.add(this.m);
  }
  /* day: how many have gone, with the part of one. run: how far he has flown. null: put away */
  set(day, run = 0, dir = 1, x = 0, y = 1, z = 0, cam) { this.m.visible = day !== null; if (day === null) return; this.u.day.value = day; this.u.run.value = run; this.u.dir.value = dir; this.m.position.set(x, y, z - .6); this.m.quaternion.copy(cam.quaternion); }
}
