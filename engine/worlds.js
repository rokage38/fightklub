/* A fighter's own world, opening around the two of them in the middle of a fight. What each one looks like is in world/worlds.js.
   The sky is painted once, by the graphics card, on to a picture that is kept: a fight only ever shows it, so it costs less than the street does. The street is put away while a world is all the way open.
   Everything here is for the eye. sim.js knows nothing about it, so it is never the reason two phones online disagree. */
import * as THREE from 'three';
import { WORLDS as OWN, ENDS } from '../world/worlds.js';
/* the places the finishers end in are worlds too, called end-<whose> */
const WORLDS = { ...OWN }; for (const k in ENDS) WORLDS['end-' + k] = ENDS[k];

/* the picture: 104 degrees across, from 8 below the horizon to 62 above it */
const ACROSS = 104, LOW = -8, HIGH = 62, FLOORS = { water: 0, earth: 1, pitch: 2, grass: 3, stone: 4 }, AIR = { rain: 1, petals: 2, embers: 3, flecks: 4, smoke: 5, notes: 6 };
const NOISE = `
float h1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h2(vec2 p) { return vec2(h1(p), h1(p + 37.7)); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }`;
const FULL = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

const SKY = `precision highp float; varying vec2 vUv; ${NOISE}
uniform vec3 sky[3], cloudc[3], sunc, top[3], foot[3], groundc; uniform vec4 sun, land[3]; uniform vec3 cloud; uniform float glow, rays, bite, stars, lamps, flags, ink, seed;
float puff(vec2 p) { vec2 q = vec2(p.x / cloud.z, p.y) * .1 / cloud.y + seed; q += (vec2(fbm(q * 1.7), fbm(q * 1.7 + 9.)) - .5) * .9; return fbm(q * 1.6 + 4.); }
float ridge(vec4 L, float x, float s) {
  float q = x * .05 * L.z + s * 17.;
  if (L.x < .5) return L.y * (.45 + .75 * fbm(vec2(q * 1.4, s)));
  if (L.x < 1.5) { float m = 0.; for (int k = 0; k < 2; k++) { float w = 11. - float(k) * 3.5, c = floor(x / w + s * .37 + float(k) * .5), u = fract(x / w + s * .37 + float(k) * .5) - .5, r = h1(vec2(c, s + float(k) * 7.)), z = .2 + .2 * r; if (r > .32) { float e = abs(u + (r - .5) * .25) / z; m = max(m, (.35 + .75 * h1(vec2(c, s + 5.))) * pow(clamp(1. - pow(e, 3.4), 0., 1.), .55)); } } return L.y * m + (fbm(vec2(x * 1.3, s)) - .5) * 1.3 * step(.02, m); }
  if (L.x < 2.5) { float a = 0., k = .55; vec2 p = vec2(q, s); for (int i = 0; i < 6; i++) { a += k * (1. - abs(vn(p) * 2. - 1.)); p = p * 2.05 + 1.7; k *= .5; } return L.y * (.1 + a * a * 1.15); }
  if (L.x < 3.5) return L.y * (.86 + .1 * cos(x * .05));
  float c = floor(x * .55 * L.z), w = h1(vec2(c, s)); return L.y * (.18 + .8 * w * w * (.5 + .5 * vn(vec2(c * .13, s))));
}
void main() {
  vec2 p = vec2((vUv.x - .5) * ${ACROSS}., ${LOW}. + vUv.y * ${HIGH - LOW}.), b = p; 
  /* the brush: everything is pulled about a little, along the strokes */
  b += (vec2(vn(p * 1.9), vn(p * 2.1 + 40.)) - .5) * vec2(.34, .22) + (vec2(vn(p * 7.), vn(p * 6. + 9.)) - .5) * .1;
  float e = max(b.y, 0.); vec3 c = mix(sky[2], sky[1], smoothstep(0., 19., e)); c = mix(c, sky[0], smoothstep(14., 48., e)); c += (vn(p * vec2(.5, 7.)) - .5) * .035;
  if (stars > .5) { vec2 g = p * 1.5, i = floor(g); float r = h1(i); vec2 o = fract(g) - .15 - .7 * h2(i + 3.); c += step(.72, r) * smoothstep(.07 + .1 * h1(i + 8.) , .0, length(o)) * smoothstep(3., 22., p.y) * .9; }
  vec2 s = b - sun.xy; float d = length(p - sun.xy);
  c = mix(c, sunc, glow * .75 * exp(-max(d - sun.z, 0.) / (sun.z * 1.9)));
  if (rays > .5) { float a = atan(p.y - sun.y, p.x - sun.x) * rays / 6.2832, w = abs(fract(a) - .5) * 2.; c = mix(c, sunc, smoothstep(.42, .62, 1. - w * (.6 + d * .012)) * .62 * exp(-d / 26.)); }
  float disc = smoothstep(.16, -.16, length(p - sun.xy + (vn(p * 3.) - .5) * .25) - sun.z); vec3 face = sunc; if (bite > .5) { float m = fbm((p - sun.xy) * .42 + 5.); face = mix(sunc, sky[1], smoothstep(.47, .52, m) * .3 + smoothstep(.56, .6, m) * .18); } c = mix(c, face, disc);
  /* clouds in three flat tones, lit from where the sun is */
  float v = puff(b), th = mix(.72, .3, cloud.x) + .05 * smoothstep(30., 60., p.y) + .2 * exp(-d * d / (sun.z * sun.z * 2.2)), a = smoothstep(th, th + .035, v); vec2 to = normalize(sun.xy - p + vec2(.01, 6.)); float l = v - puff(b + to * 2.3), depth = smoothstep(th, th + .2, v);
  vec3 k = mix(cloudc[1], cloudc[2], smoothstep(-.012, -.03, l) * depth); k = mix(k, cloudc[0], smoothstep(.014, .03, l + (1. - depth) * .035)); k = mix(k, sunc, .45 * glow * exp(-d / 13.)); a *= smoothstep(-1., 5., p.y); c = mix(c, k, a * .96);
  if (lamps > .5) for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i) * 26. - 39., 11.6 - 1.6 * mod(float(i) + 1., 2.)), q = p - o; float r = length(q * vec2(.8, 1.)); c += vec3(1., .97, .88) * (.5 * exp(-r / 4.) + .16 * exp(-r / 13.)); c = mix(c, foot[0] * .35, step(abs(q.x), .22) * step(q.y, -1.) * .9); vec2 g = q / vec2(.95, .8), n = fract(g) - .5; if (abs(q.x) < 2.85 && abs(q.y) < 1.6) c = mix(vec3(.12, .14, .16), vec3(1.), smoothstep(.42, .3, length(n))); }
  for (int i = 0; i < 3; i++) { vec4 L = land[i]; if (L.x < -.5) continue; float f = float(i) + seed + 1., r = ridge(L, b.x, f), y = p.y + (vn(p * 4.) - .5) * .12, m = smoothstep(.07, -.07, y - r); if (m < .001) continue; float t = clamp(y / max(r, .1), 0., 1.); vec3 h = mix(foot[i], top[i], smoothstep(0., .9, t));
    if (L.x > .5 && L.x < 2.5) { float g = fbm(vec2(b.x * .55 * L.z + y * .5, y * .16) + f * 9.), z = smoothstep(.5, .54, g + .10 * sign(sun.x - b.x) * (h1(vec2(floor(b.x / 6.), f)) - .5)); h = mix(h, mix(h, cloudc[0], .3), z * smoothstep(.1, .7, t)); h *= .92 + .16 * vn(vec2(b.x * 3., y * .6)); }
    if (L.x > 2.5 && L.x < 3.5) { float row = floor(y * 1.7), u = b.x * 2.1 + row * .5; float n = h1(vec2(floor(u), row + f * 31.)); vec2 o = vec2(fract(u) - .5, fract(y * 1.7) - .5); float man = smoothstep(.36, .26, length(o * vec2(1., .9))) ; vec3 w = mix(top[i] * .7, mix(foot[i], sunc, .65 * step(.72, n)), step(.25, n)); if (row > .5 && t < .86) h = mix(h, w, man * .85); if (t > .9) h = top[i] * .6; if (flags > .5 && i > 0) { vec2 gq = vec2(b.x / 7., 0.), gi = floor(gq); float hh = h1(gi + f), fx = (fract(gq.x) - .5) * 7.; float wave = sin(fx * 1.6 + hh * 6.) * .35; if (abs(fx) < 1.5 && abs(y - L.y * (.35 + .4 * hh) - wave) < .85) h = mix(vec3(.86, .1, .12), vec3(1.), step(.33, abs(fract((y - L.y * (.35 + .4 * hh) - wave) * .6) - .5)) * .95); } }
    if (L.x > 3.5) { vec2 g = vec2(b.x * .55 * L.z * 4., y * 2.2), q = fract(g) - .5; float n = h1(floor(g) + f); if (t < .95) h = mix(h, mix(sunc, vec3(1., .82, .5), h1(floor(g) + 3.)), step(.74, n) * step(abs(q.x), .26) * step(abs(q.y), .28) * .8); }
    h = mix(h, sky[2], (.42 - .16 * float(i)) * exp(-max(y, 0.) / 3.)); c = mix(c, h, m); }
  if (ink > .5) { float w = vn(p * vec2(.7, 9.) + fbm(p * .2) * 6.); c = mix(c, vec3(.03, .025, .04), smoothstep(.66, .74, w) * .55 * smoothstep(3., 26., p.y)); }
  c += (h1(p * 91.7) - .5) * .014; if (p.y < 0.) c = mix(c, mix(sky[2], groundc, .3), smoothstep(0., -1.5, p.y));
  gl_FragColor = vec4(c, 1.);
}`;

/* where on the picture a direction is, and what is under a ray that goes down */
const RAY = `uniform sampler2D map; uniform mat4 back; uniform vec3 eye, ground[3], horizon; uniform float time, wet, kind, open, aspect; uniform vec2 from; uniform vec3 edge; uniform vec4 rings[8]; uniform float inkw;
vec3 way() { vec4 b = back * vec4(vUv * 2. - 1., 1., 1.); return normalize(b.xyz / b.w - eye); }
vec3 at(vec3 r) { vec2 p = vec2(atan(r.x, -r.z) * 57.29578 + eye.x * 1.6, asin(clamp(r.y, -1., 1.)) * 57.29578); return texture2D(map, clamp(vec2(p.x / ${ACROSS}. + .5, (p.y - ${LOW}.) / ${HIGH - LOW}.), .001, .999)).rgb; }
/* the hole it opens through: torn like a brush stroke, with a burning edge */
float hole() { vec2 q = (vUv - from) * vec2(aspect, 1.); float a = atan(q.y, q.x), r = length(q) + (vn(vec2(a * 5., 3.)) - .5) * .2 + (vn(vec2(a * 26., 8.)) - .5) * .09; return open * 2.6 - r; }
float ring(vec2 g, vec4 k) { float d = length(g - k.xy) + (vn(g * 3.) - .5) * .05, r = k.z, w = .02 + r * .012; return (smoothstep(w, 0., abs(d - r)) + .6 * smoothstep(w, 0., abs(d - r * .62)) + .35 * smoothstep(w, 0., abs(d - r * .3))) * k.w; }
vec3 under(vec3 r, out float mark, out float far) {
  float t = -eye.y / min(r.y, -.0005); vec2 g = eye.xz + r.xz * t; far = 1. - exp(-t * .028); mark = 0.; vec3 c; 
  if (kind < .5) { float n = vn(g * vec2(.8, 3.4) + vec2(time * .006, time * .011)) - .5, m = vn(g * vec2(2.2, 9.) - vec2(time * .01, time * .016)) - .5; vec3 f = at(normalize(vec3(r.x + n * .1 + m * .05, max(.006, -r.y * 1.05 + n * .12), r.z))); c = mix(mix(ground[0], ground[1], .5 + n), f, .7); float s = smoothstep(.27, .33, m + n * .4) * exp(-t * .05); mark = s * .5; }
  else if (kind < 1.5) { vec2 q = g * .85 + (vec2(vn(g * 1.9), vn(g * 1.9 + 7.)) - .5) * .5, i = floor(q), f = fract(q); float a = 9., b = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 o = vec2(float(x), float(y)); float d = length(o + h2(i + o) - f); if (d < a) { b = a; a = d; } else b = min(b, d); } float k = b - a; c = mix(ground[0], ground[1], vn(g * 2.5) * .7 + .3 * h1(i)); c *= .55 + .45 * smoothstep(.02, .09, k); mark = smoothstep(.05, .012, k) * (.55 + .45 * sin(time * .06 + g.x)) * exp(-t * .06); }
  else if (kind < 2.5) { float s = step(.5, fract(g.x / 2.6)); c = mix(ground[0], ground[1], s) * (.9 + .2 * vn(g * vec2(5., 16.))); mark = .9 * max(smoothstep(.075, .05, abs(length(g - vec2(0., -1.5)) - 4.2)), smoothstep(.06, .04, abs(g.x))) * step(-14., g.y); }
  else if (kind < 3.5) { float a = fbm(g * vec2(.55, .4)), b = vn(vec2(g.x * 26. + a * 5., g.y * 5.)); c = mix(ground[0], ground[1], smoothstep(.36, .5, a) * .55 + smoothstep(.45, .8, b) * .45); vec2 q = g * 3.1, i = floor(q); vec2 o = fract(q) - .5 + (h2(i) - .5) * .6; mark = step(.72, h1(i + 4.)) * smoothstep(.085, .06, length(o * vec2(1., .8))) * .8 * exp(-t * .02); }
  else { vec2 q = g * vec2(.7, .7), i = floor(q), f = abs(fract(q) - .5); c = mix(ground[0], ground[1], h1(i)) * (.92 + .16 * vn(g * 7.)); mark = smoothstep(.485, .495, max(f.x, f.y)) * .3; }
  for (int i = 0; i < 8; i++) if (rings[i].w > .004) mark = max(mark, ring(g, rings[i]));
  c = mix(c, ground[2], clamp(mark, 0., 1.)); return mix(c, horizon, far * (kind < .5 ? .35 : .9));
}`;
/* a painted picture instead of a sky. It is stood up again round the camera it was painted from (ref: where that is, across, up and towards us, and how far off the wall at the back is. cut: how long its lens was, where the horizon is, its shape, and which way round):
   what is under a ray that goes down is the picture's own ground, or with plate at 2 one of the grounds above, and the rest of it is on the wall. Past its sides it carries on as in a mirror. Nearer than its front edge only the ground does, back and forth, and never what stands on it. peep: whose eyes are behind the bars */
const PLATE = `uniform vec4 ref, cut, slot; uniform vec3 topc; uniform float plate, peeps; uniform sampler2D peep;
vec3 pic(vec3 p) { float q = max(ref.z - p.z, .3); vec2 w = vec2(.5 + cut.w * cut.x * (p.x - ref.x) / q / cut.z, cut.y + cut.x * (p.y - ref.y) / q); float x = 1. - abs(mod(w.x, 2.) - 1.); vec3 c = texture2D(map, vec2(clamp(x, .002, .998), clamp(w.y < 0. ? abs(mod(w.y + .24, .48) - .24) : w.y, .003, .997))).rgb;
  if (peeps > .01) { vec2 e = (w - slot.xy) / slot.zw; if (e.x > 0. && e.x < 1. && e.y > 0. && e.y < 1.) { if (cut.w < 0.) e.x = 1. - e.x; vec4 f = texture2D(peep, vec2(.26 + .45 * e.x, .24 + .56 * e.y)); float l = dot(f.rgb, vec3(.35, .5, .15)); c = mix(c, vec3(1., .2, .2) * (.12 + l * 1.15), smoothstep(.3, .55, c.r - c.g) * f.a * peeps); } }
  return mix(c, topc, plate < 1.5 ? smoothstep(.94, 1.3, w.y) : smoothstep(slot.z > 0. ? .98 : .86, 1., w.y)); }
vec3 placed(vec3 r) { float w = (ref.z - ref.w - eye.z) / min(r.z, -.0005), f = r.y < 0. ? -eye.y / r.y : 1e6, m, k; if (f > w) return pic(eye + r * w); if (plate > 1.5) return under(r, m, k); vec3 p = eye + r * f, c = pic(p); m = 0.; for (int i = 0; i < 8; i++) if (rings[i].w > .004) m = max(m, ring(p.xz, rings[i])); return mix(c, ground[2], clamp(m, 0., 1.)); }`;
const BACK = `precision highp float; varying vec2 vUv; ${NOISE} ${RAY} ${PLATE}
void main() { float h = hole(); if (h < 0.) discard; vec3 r = way(), c; if (plate > .5) c = placed(r); else if (r.y > 0.) c = at(r); else { float m, f; c = under(r, m, f); } if (open < .999) c = mix(c, h < .035 ? vec3(1.) : edge, smoothstep(.11, .02, h)); gl_FragColor = vec4(c, 1.); }`;
/* over the men's reflections: the water they are standing in */
const OVER = `precision highp float; varying vec2 vUv; ${NOISE} ${RAY}
void main() { vec3 r = way(); if (r.y > -.002 || open < .999) discard; float m, f; vec3 c = under(r, m, f); gl_FragColor = vec4(c, clamp(mix(.9, .5, wet) + m, 0., 1.)); }`;
/* what is flying about in front of them. Three sheets of it, each nearer and faster than the last */
const FRONT = `precision highp float; varying vec2 vUv; ${NOISE} uniform float time, open, aspect, sort; uniform vec3 colour; uniform vec2 pan;
void main() { if (open < .7) discard; float a = 0.; vec3 c = colour; vec2 u = (vUv - .5) * vec2(aspect, 1.);
  if (sort > 4.5 && sort < 5.5) { vec2 q = u * 1.5 + pan * .5 + vec2(time * .0016, -time * .0011); float n = fbm(q + fbm(q * 1.3 + time * .002) * 1.2); a = smoothstep(.52, .78, n) * .42 * smoothstep(.5, -.25, u.y); }
  else for (int i = 0; i < 3; i++) { float k = float(i), z = 1. / (1. + k * .55); vec2 q, g, o; 
    if (sort < 1.5) { q = (u + pan * (.3 + .5 * z)) * vec2(26. * z + 9., 2.4 * z + 1.1); q.x += q.y * .55 + k * 7.3; q.y += time * (.085 - k * .012); g = floor(q); o = fract(q) - .5; float r = h1(g + k * 13.); a = max(a, step(.52, r) * smoothstep(.09, .0, abs(o.x + (r - .75) * .8)) * smoothstep(.5, .1, abs(o.y)) * (.16 + .34 * z)); continue; }
    float up = sort > 2.5 && sort < 3.5 ? -1. : 1.; q = (u + pan * (.3 + .6 * z)) * (3.2 + k * 2.4); q += vec2(time * .006 * (sort < 2.5 ? 1. : .35), time * (.007 + .004 * z) * up) + k * 5.7; q.x += sin(q.y * 1.6 + k * 2.) * .28; g = floor(q); o = fract(q) - .5; float r = h1(g + k * 19.); if (r < .56) continue; o += (h2(g + 5.) - .5) * .55; float w = time * (.03 + .05 * r) + r * 40.; mat2 m = mat2(cos(w), sin(w), -sin(w), cos(w)); vec2 e = m * o;
    if (sort < 2.5) { e.y /= .28 + .3 * abs(sin(w * .7)); float s = smoothstep(.1, .075, length(e) + e.x * .35); if (s > a) { a = s * (.6 + .4 * z); c = colour * (.82 + .3 * h1(g)); } }
    else if (sort < 3.5) { float d = length(o); a = max(a, (smoothstep(.045 * (.5 + r), .0, d) + .22 * smoothstep(.16, .0, d)) * (.55 + .45 * sin(w * 3.))); }
    else if (sort < 4.5) { e.y *= 2.6 + 2. * r; float s = smoothstep(.1, .08, length(e) + (vn(e * 30.) - .5) * .06); if (s > a) { a = s; c = mix(colour, vec3(.95), step(.86, r)); } }
    else { e.y /= .35 + .65 * abs(sin(w * .6)); float s = step(max(abs(e.x) * .52, abs(e.y)), .055); if (s > a) { a = s; c = mix(vec3(.42, .78, .5), colour, step(.78, r)) * (.75 + .5 * abs(sin(w * .6))); if (abs(length(e) - .028) < .007) c *= .6; } } }
  gl_FragColor = vec4(c, clamp(a, 0., 1.) * smoothstep(.7, 1., open)); }`;

const rgb = c => { const n = parseInt(c.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };      // as it is written, not made linear: these pictures go straight to the screen
const loader = new THREE.TextureLoader(), quad = (scene, frag, uniforms, order, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: FULL, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, transparent: true, fog: false, toneMapped: false, ...o })); m.frustumCulled = false; m.renderOrder = order; m.visible = false; m.userData.world = true; scene.add(m); return m; };
export class Worlds {
  constructor(gl, scene, cam, wide = 3072) {
    this.gl = gl; this.cam = cam; this.wide = wide; this.kept = new Map(); this.open = 0; this.id = ''; this.want = ''; this.n = 0; this.hidden = []; this.plates = {}; this.place = null;
    const v = () => new THREE.Vector3(), u = this.u = { map: { value: null }, back: { value: new THREE.Matrix4() }, eye: { value: v() }, ground: { value: [v(), v(), v()] }, horizon: { value: v() }, time: { value: 0 }, wet: { value: 0 }, kind: { value: 0 }, open: { value: 0 }, aspect: { value: 1 }, from: { value: new THREE.Vector2(.5, .4) }, edge: { value: v() }, rings: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, inkw: { value: 0 }, plate: { value: 0 }, ref: { value: new THREE.Vector4() }, cut: { value: new THREE.Vector4() }, slot: { value: new THREE.Vector4() }, topc: { value: v() }, peep: { value: null }, peeps: { value: 0 } };
    this.f = { time: u.time, open: u.open, aspect: u.aspect, sort: { value: 0 }, colour: { value: v() }, pan: { value: new THREE.Vector2() } };
    this.sky = quad(scene, BACK, u, -.5); this.base = quad(scene, BACK, u, -1e3, { transparent: false });      /* the first is laid over the street while it opens, the second goes down before anything else once the street is gone */
    this.sea = quad(scene, OVER, u, -.2); this.air = quad(scene, FRONT, this.f, 70); this.age = Array(8).fill(1e3); this.power = Array(8).fill(0);
  }
  /* the picture of a place, fetched before it is wanted */
  fetch(k) { const id = 'end-' + k; if (!WORLDS[id] || this.plates[id]) return; const t = this.plates[id] = { ready: false }; t.texture = loader.load(new URL(`../img/ends/${k}.webp`, import.meta.url).href, () => { t.ready = true; try { this.gl.initTexture(t.texture); } catch {} }, undefined, () => { delete this.plates[id]; }); t.texture.generateMipmaps = false; t.texture.minFilter = THREE.LinearFilter; }
  has(k) { return !!this.plates['end-' + k]?.ready; }
  /* stand it up. x: where across the street its middle is. d: which way round. z: the line they fight on. tall: how much further off a narrow screen looks from */
  stand(k, x, d, z, tall = 1) {
    const id = 'end-' + k, P = WORLDS[id].plate, t = P.flat ? 1 : tall, { u } = this, cam = P.from * t, far = P.flat ? P.from + P.flat : P.far * t; this.place = { id, x, d };
    u.ref.value.set(x, P.eye * t, z + cam, far); u.cut.value.set(P.flat ? far / P.high : P.lens, P.flat ? P.eye / P.high : P.level, P.px[0] / P.px[1], d); this.z = z;
  }
  /* where on the ground the spot is that is that far across the picture and that far up it */
  spot(a, b) { const { ref, cut } = this.u, q = cut.value.x * ref.value.y / (cut.value.y - b); return { x: ref.value.x + cut.value.w * (a - .5) * cut.value.z * q / cut.value.x, z: ref.value.z - q }; }
  /* whose eyes: a fighter, or nobody */
  behind(who) { const { u } = this; if (who === this.who) return; this.who = who; u.peeps.value = 0; if (who) loader.load(new URL(`../img/eyes-${who}.webp`, import.meta.url).href, t => { if (this.who !== who) { t.dispose(); return; } u.peep.value?.dispose(); u.peep.value = t; u.peeps.value = 1; }); }
  /* the place is there from one picture to the next, all of it */
  hold(dt, time, arena) { const { id } = this.place; if (this.id !== id || this.open < 1) { this.show(); this.id = id; this.swap = false; this.set(id, 0, 0); this.open = 1; } this.look(dt, time, arena); }
  /* painted the first time it is wanted. Two or three are kept */
  paint(id) {
    if (WORLDS[id]?.plate) return this.plates[id];
    const had = this.kept.get(id); if (had) { this.kept.delete(id); this.kept.set(id, had); return had; } const W = WORLDS[id]; if (!W) return null;
    const { gl } = this, t = new THREE.WebGLRenderTarget(this.wide, Math.round(this.wide * (HIGH - LOW) / ACROSS), { depthBuffer: false, generateMipmaps: false }), L = [0, 1, 2].map(i => W.land[i - 3 + W.land.length] || null), n = [...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 23, val = value => ({ value });
    const s = new THREE.Scene(), q = quad(s, SKY, { sky: val(W.sky.map(rgb)), cloudc: val(W.cloudc.map(rgb)), sunc: val(rgb(W.sunc)), top: val(L.map(l => rgb(l?.[3] || '#000000'))), foot: val(L.map(l => rgb(l?.[4] || '#000000'))), groundc: val(rgb(W.ground[0])), sun: val(new THREE.Vector4(...W.sun, 0)), land: val(L.map(l => l ? new THREE.Vector4(l[0], l[1], l[2], 0) : new THREE.Vector4(-1, 0, 0, 0))), cloud: val(new THREE.Vector3(...W.cloud)), glow: val(W.glow), rays: val(W.rays || 0), bite: val(W.bite || 0), stars: val(W.stars || 0), lamps: val(W.lamps || 0), flags: val(W.flags || 0), ink: val(W.ink || 0), seed: val(n) }, 0); q.visible = true;
    const was = gl.getRenderTarget(); gl.setRenderTarget(t); gl.render(s, this.cam); gl.setRenderTarget(was); q.geometry.dispose(); q.material.dispose(); this.kept.set(id, t); if (this.kept.size > 3) { const [k, o] = this.kept.entries().next().value; if (k !== this.id) { o.dispose(); this.kept.delete(k); } } return t;
  }
  get full() { return this.open >= 1; }
  get now() { return this.open > 0 ? WORLDS[this.id] : null; }
  /* a ring going out over the ground from x, z. k: how strong */
  ring(x, z, k = 1) { const i = this.n++ % 8; this.age[i] = 0; this.power[i] = k; this.u.rings.value[i].set(x, z, 0, k); }
  /* id: whose world it should be, or ''. x, y: where on the ground it opens from. arena: what is put away behind it */
  update(dt, time, id, x, z, arena) {
    if (id && !WORLDS[id]) id = ''; const { u, cam } = this;
    if (id && id !== this.id) { if (this.open <= 0 || this.swap) { this.id = id; this.set(id, x, z); this.open = Math.max(this.open * .0, .001); this.swap = false; } else { this.swap = true; } }
    const to = id && id === this.id && !this.swap ? 1 : 0; if (this.open > 0 || to) { this.open += (to ? 1 / 22 : -1 / 16) * dt; if (this.open >= 1) this.open = 1; if (this.open <= 0) { this.open = 0; if (!this.swap) this.id = ''; } }
    if (this.open <= 0) { if (this.base.visible || this.sky.visible) this.off(); return; } this.look(dt, time, arena);
  }
  look(dt, time, arena) {
    const { u, cam } = this;
    const full = this.open >= 1, k = this.open; u.open.value = full ? 1 : k * k * (3 - 2 * k) * .998; u.time.value = time; u.aspect.value = cam.aspect; cam.updateMatrixWorld(); u.eye.value.copy(cam.position); u.back.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); this.f.pan.value.set(cam.position.x * .12, cam.position.y * .1);
    for (let i = 0; i < 8; i++) { this.age[i] += dt; const a = this.age[i], r = u.rings.value[i]; r.z = .12 + a * .035; r.w = this.power[i] * Math.max(0, 1 - a / 75); }
    this.sky.visible = !full; this.base.visible = full; this.air.visible = this.f.sort.value > 0; this.sea.visible = full && u.wet.value > 0;
    if (full && !this.hidden.length) for (const o of arena()) if (o.visible && !o.isLight && !o.userData.stays) { o.visible = false; this.hidden.push(o); } if (!full) this.show();
  }
  set(id, x, z) {
    const W = WORLDS[id], { u, f } = this; u.map.value = this.paint(id).texture; u.ground.value = W.ground.map(rgb); u.horizon.value = rgb(W.sky[2]); u.wet.value = W.wet; u.kind.value = FLOORS[W.floor]; u.edge.value = rgb(W.airc); f.sort.value = AIR[W.air] || 0; u.plate.value = !W.plate ? 0 : W.plate.flat ? 2 : 1; if (W.plate) { u.topc.value = rgb(W.sky[0]); u.slot.value.set(...W.plate.slot || [0, 0, 0, 0]); } f.colour.value = rgb(W.airc); this.power.fill(0);
    const p = new THREE.Vector3(x, .8, z).project(this.cam); u.from.value.set(p.x / 2 + .5, p.y / 2 + .5);
  }
  show() { for (const o of this.hidden) o.visible = true; this.hidden.length = 0; }
  off() { this.show(); this.open = 0; this.id = ''; this.swap = false; this.sky.visible = this.base.visible = this.sea.visible = this.air.visible = false; }
}
