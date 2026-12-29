/* For an ending with ruin (world/fighters/ro.js). Time stops, whichever arena it is turns into its own blueprint, comes apart in pieces, and goes back together.
   The arena is photographed once, from where the camera stands, and the photograph is what breaks: every piece knows its own way out, so it costs next to nothing and works in any arena.
   Under it, for the fall: the first three arenas one above the other, far below the real one. */
import * as THREE from 'three';
import { PLACES as ALL } from '../world/world.js';
const COLS = 18, ROWS = 11, WIDE = 1.7, NAVY = '#07112c', LINE = '#d5e6ff', cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/* what a drawing looks like as a blueprint: white wherever it changes, blue everywhere else. Shared with the fighters' cards: see sprite.js */
export const BLUE = `vec3 blueprint(sampler2D m, vec2 u, vec2 px){ vec3 W = vec3(.3,.59,.11); vec4 c = texture2D(m,u), a = texture2D(m,u+vec2(px.x,0.)), b = texture2D(m,u-vec2(px.x,0.)), d = texture2D(m,u+vec2(0.,px.y)), e = texture2D(m,u-vec2(0.,px.y));
  float l = sqrt(max(0.,dot(c.rgb,W))), g = abs(sqrt(max(0.,dot(a.rgb,W)))-sqrt(max(0.,dot(b.rgb,W)))) + abs(sqrt(max(0.,dot(d.rgb,W)))-sqrt(max(0.,dot(e.rgb,W)))) + abs(a.a-b.a) + abs(d.a-e.a);
  return mix(mix(vec3(.006,.022,.11), vec3(.022,.115,.42), l), vec3(.62,.8,1.), smoothstep(.12,.5,g)); }`;
const PLACES = [0, 1, 2].map(i => ALL[i % ALL.length].id), HIGH = 5.4, SLAB = .55, TOP = -14;
/* where he goes through each floor */
export const FLOORS = PLACES.map((_, i) => TOP - HIGH * (i + 1) - SLAB * i);

export class Demolish {
  constructor(scene, z) {
    this.z = z; const g = this.g = new THREE.Group(); g.visible = false; scene.add(g); this.on = false; this.cam = new THREE.PerspectiveCamera();
    this.rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: true, samples: 4 });
    /* a grid with its corners pushed about, so no two pieces are alike and none of them leaves a gap */
    let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, P = [], U = [], C = [], S = [], E = [], X = [], at = []; for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) at.push([(i + (i && i < COLS ? (rnd() - .5) * .6 : 0)) / COLS, (j + (j && j < ROWS ? (rnd() - .5) * .6 : 0)) / ROWS]);
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const n = j * (COLS + 1) + i, q = [at[n], at[n + 1], at[n + COLS + 2], at[n + COLS + 1]], c = [0, 1].map(k => q.reduce((a, v) => a + v[k], 0) / 4), k = P.length / 3, r = [rnd(), rnd(), rnd(), rnd()]; q.forEach((v, m) => { P.push(v[0] - .5, v[1] - .5, 0); U.push(...v); C.push(c[0] - .5, c[1] - .5); S.push(...r); E.push(m === 1 || m === 2 ? 1 : 0, m > 1 ? 1 : 0); }); X.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setAttribute('mid', new THREE.Float32BufferAttribute(C, 2)); G.setAttribute('seed', new THREE.Float32BufferAttribute(S, 4)); G.setAttribute('rim', new THREE.Float32BufferAttribute(E, 2)); G.setIndex(X);
    this.u = { m: { value: this.rt.texture }, px: { value: new THREE.Vector2() }, e: { value: 0 }, t: { value: 0 }, r: { value: 0 }, o: { value: new THREE.Vector2() }, size: { value: new THREE.Vector2(1, 1) } };
    this.wall = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true,
      vertexShader: `attribute vec2 mid, rim; attribute vec4 seed; uniform vec2 size; uniform float e, t; varying vec2 vU, vR; varying float vK;
        void main(){ vU = uv; vR = rim; float far = length(mid*vec2(1.5,1.)), t0 = clamp(far*.55 + seed.x*.16, 0., .62), k = clamp((e - t0)/(1. - t0), 0., 1.); k = k*k*(3. - 2.*k); vK = k;
          vec3 c = vec3(mid*size, 0.), p = position*vec3(size,1.) - c; vec3 ax = normalize(seed.yzw - .5 + .001); float a = k*(seed.x*2.4 + .5) + k*.08*sin(t*.02 + seed.y*6.), s = sin(a), q = cos(a); p = p*q + cross(ax,p)*s + ax*dot(ax,p)*(1. - q);
          vec3 v = vec3(mid.x*size.x*(.35 + seed.y*.5), mid.y*size.y*(.3 + seed.z*.6) + .5*(seed.w - .4), -2.5 + seed.w*4.5); p *= 1. - .25*k; c += v*k; c.y += k*.1*sin(t*.025 + seed.z*6.); gl_Position = projectionMatrix*modelViewMatrix*vec4(p + c, 1.); }`,
      fragmentShader: `uniform sampler2D m; uniform vec2 px, o, size; uniform float r; varying vec2 vU, vR; varying float vK; ${BLUE}
        void main(){ float d = length((vU - o)*size); vec3 c = d < r ? blueprint(m, vU, px) : texture2D(m, vU).rgb; c = mix(c, vec3(.85,.95,1.), smoothstep(.09,.0,abs(d - r))*step(.01,r)); vec2 q = min(vR, 1. - vR); if (vK > .002) c = mix(c, vec3(.62,.8,1.), smoothstep(.035,.01,min(q.x,q.y))*min(1.,vK*8.)); gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
        }` })); this.wall.frustumCulled = false; this.wall.renderOrder = -3; g.add(this.wall);
    /* stars, for what is behind it */
    const st = []; for (let i = 0; i < 130; i++) st.push((rnd() - .5) * 34, (rnd() - .5) * 18 + 1, -9 - rnd() * 4); this.stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(st, 3)), new THREE.PointsMaterial({ color: '#7ea9e8', size: .045, fog: false, depthTest: false, transparent: true })); this.stars.renderOrder = -4; this.stars.frustumCulled = false; g.add(this.stars);
    /* the piece of floor the two of them are left standing on: his half stays */
    const top = new THREE.MeshBasicMaterial({ color: '#12336f', fog: false }), rim = new THREE.LineBasicMaterial({ color: LINE, fog: false }); this.half = [1, -1].map(q => { const h = new THREE.Group(), b = new THREE.CylinderGeometry(1.55, 1.35, .24, 18, 1, false, q > 0 ? 0 : Math.PI, Math.PI); h.add(new THREE.Mesh(b, top), new THREE.LineSegments(new THREE.EdgesGeometry(b, 12), rim)); const L = []; for (let i = -5; i <= 5; i++) { const x = i * .28, w = Math.sqrt(1.5 * 1.5 - x * x); L.push(0, .122, x, q * w, .122, x); if (i > 0) { const z = i * .28, v = Math.sqrt(1.5 * 1.5 - z * z); L.push(q * z, .122, -v, q * z, .122, v); } } h.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(L, 3)), new THREE.LineBasicMaterial({ color: '#5d92e0', fog: false }))); h.children.forEach(c => { c.renderOrder = -2; }); g.add(h); return h; });
    /* rings from the touch */
    this.rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 56), new THREE.MeshBasicMaterial({ color: '#ffe89a', transparent: true, fog: false, depthTest: false, side: THREE.DoubleSide })); m.renderOrder = 6; g.add(m); return m; });
    /* the way down */
    this.shaft = new THREE.Group(); g.add(this.shaft); const load = new THREE.TextureLoader(); this.pics = PLACES.map((id, i) => { const y = TOP - i * (HIGH + SLAB), t = load.load(new URL(`../img/arena-${id}.webp`, import.meta.url).href); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(HIGH * 4 / 3, HIGH), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(0, y - HIGH / 2, -1.2); const b = new THREE.Mesh(new THREE.PlaneGeometry(HIGH * 4 / 3, SLAB), new THREE.MeshBasicMaterial({ color: '#16203a', fog: false })); b.position.set(0, y - HIGH - SLAB / 2, -1.2);
      const l = []; for (let x = -3.6; x < 3.6; x += .22) l.push(x, -SLAB / 2, .01, x + .3, SLAB / 2, .01); l.push(-3.6, SLAB / 2, .01, 3.6, SLAB / 2, .01, -3.6, -SLAB / 2, .01, 3.6, -SLAB / 2, .01); b.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l, 3)), new THREE.LineBasicMaterial({ color: '#6f98d8', fog: false })));
      const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 9).scale(1.05, .5, 1), new THREE.MeshBasicMaterial({ color: '#050914', fog: false })); hole.position.set(0, y - HIGH - SLAB / 2, -1.17); hole.visible = false; this.shaft.add(m, b, hole); return { t, hole }; });
    this.back = new THREE.Color(NAVY);
    /* what is left where somebody went through the floor */
    const jag = (n, r, w) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = r * (1 - w * rnd()); p.push(new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q * .62)); } return new THREE.ShapeGeometry(new THREE.Shape(p)); }, flat = (g, c, o, y) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, fog: false, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
    const h = this.hollow = new THREE.Group(), cr = []; h.add(flat(jag(26, 1.12, .5), '#1a1513', .55, .014), flat(jag(17, .82, .22), '#060507', 1, .018)); for (let i = 0; i < 13; i++) { let a = i / 13 * 6.283 + rnd() * .3, r = .7; for (let j = 0; j < 3; j++) { const b = a + (rnd() - .5) * .4, s = r + .2 + rnd() * .25; cr.push(Math.cos(a) * r, .02, Math.sin(a) * r * .62, Math.cos(b) * s, .02, Math.sin(b) * s * .62); a = b; r = s; } }
    h.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(cr, 3)), new THREE.LineBasicMaterial({ color: '#0b090a', fog: false }))); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + rnd() * .4, m = new THREE.Mesh(new THREE.TetrahedronGeometry(.05 + rnd() * .09), new THREE.MeshStandardMaterial({ color: '#6b6460', roughness: 1 })); m.position.set(Math.cos(a) * (.8 + rnd() * .35), .04, Math.sin(a) * (.5 + rnd() * .2)); m.rotation.set(rnd() * 6, rnd() * 6, 0); h.add(m); } h.visible = false; scene.add(h);
  }
  /* everything sent to the graphics card before the match, not in the middle of it */
  warm(gl) { return Promise.all(this.pics.map(({ t }) => new Promise(r => { let n = 0; (function w() { if (t.image?.complete || n++ > 80) { if (t.image?.complete) gl.initTexture(t); r(); } else setTimeout(w, 50); })(); }))); }
  /* the photograph. cam: from here. others: what must not be in it */
  snap(gl, scene, cam, others) {
    const c = this.cam; c.copy(cam); c.fov = 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * WIDE) * 180 / Math.PI; c.updateProjectionMatrix(); c.updateMatrixWorld(true); const v = gl.getDrawingBufferSize(new THREE.Vector2()), k = Math.min(1.4, 2048 / Math.max(v.x, v.y)); this.rt.setSize(Math.round(v.x * k), Math.round(v.y * k)); this.u.px.value.set(1.3 / this.rt.width, 1.3 / this.rt.height);
    const was = others.map(o => o.visible), g = this.g.visible; others.forEach(o => { o.visible = false; }); this.g.visible = false; gl.setRenderTarget(this.rt); gl.render(scene, c); gl.setRenderTarget(null); others.forEach((o, i) => { o.visible = was[i]; }); this.g.visible = g;
    /* hung where it fills exactly what the camera saw, a little behind the two of them */
    const D = c.position.distanceTo(new THREE.Vector3(c.position.x, c.position.y, this.z - 1)), H = 2 * D * Math.tan(c.fov * Math.PI / 360), W = H * c.aspect; this.wall.quaternion.copy(c.quaternion); this.wall.position.copy(c.position).add(new THREE.Vector3(0, 0, -D).applyQuaternion(c.quaternion)); this.u.size.value.set(W, H); this.W = W; this.H = H; this.mid = this.wall.position.clone();
  }
  /* e: how far apart. r: how far the blueprint has spread from him, in metres. drop: how far the other half of the floor has gone. ring: 0 to 1 */
  set({ x, d, e, r, t, drop = 0, ring = -1, rx = 0, ry = 1.3, fall = false, down = 0 }) {
    const g = this.g, z = this.z; g.visible = this.on = true; this.shaft.visible = fall; this.wall.visible = this.stars.visible = !fall; const u = this.u; u.e.value = e; u.t.value = t; u.r.value = r; if (this.mid) u.o.value.set((x - this.mid.x) / this.W + .5, (1.2 - this.mid.y) / this.H + .5); this.stars.position.set(x, 0, z);
    const isle = !fall && e > .02, bob = .012 * Math.sin(t * .05); this.half.forEach((h, i) => { const his = (i ? -1 : 1) === -d; h.visible = isle; h.position.set(x + d * .75, -.135 * cl(e * 12) - .4 * (1 - cl(e * 12)) + (his ? bob : -drop), z); h.rotation.z = his ? 0 : -d * cl(drop * .16, 0, 1.2); });
    this.rings.forEach((m, i) => { const q = ring - i * .16; m.visible = q > 0 && q < 1; if (m.visible) { m.position.set(rx, ry, z + .2); m.scale.setScalar(.1 + q ** .7 * 1.7); m.material.opacity = 1 - q; } });
    this.shaft.position.set(x, 0, z); this.pics.forEach((p, i) => { p.hole.visible = fall && down <= FLOORS[i] + .3; });
  }
  /* x: where the hole is, nothing to take it away */
  pit(x) { this.hollow.visible = x !== null; if (x !== null) this.hollow.position.set(x, 0, this.z); }
  off() { this.g.visible = this.on = false; }
}
