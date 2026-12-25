/* Impact bursts, dust, gusts, water and flying bits. */
import * as THREE from 'three';
import { textTex, toon } from './kit.js';
/* a soft cloud, never the same twice, and the glint of a hard contact */
const cloud = seed => textTex(192, 192, (g, w) => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * w * .27, x = w / 2 + Math.cos(a) * d, y = w / 2 + Math.sin(a) * d, q = w * (.08 + r() * .13), c = g.createRadialGradient(x, y, 0, x, y, q); c.addColorStop(0, 'rgba(255,255,255,.34)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.fillRect(x - q, y - q, q * 2, q * 2); } });
const glow = () => textTex(128, 128, (g, w) => { const c = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); c.addColorStop(0, 'rgba(255,255,255,1)'); c.addColorStop(.25, 'rgba(255,246,228,.5)'); c.addColorStop(1, 'rgba(255,240,215,0)'); g.fillStyle = c; g.fillRect(0, 0, w, w); });
const _d = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
export class FX {
  constructor(scene, cam) {
    this.s = scene; this.cam = cam; this.p = []; this.clouds = [7, 71, 713].map(cloud); this.glow = glow(); this.dropG = new THREE.IcosahedronGeometry(1, 0); this.dropM = new THREE.MeshBasicMaterial({ color: '#e6eef5', transparent: true, opacity: .9 }); this.wetM = new THREE.MeshBasicMaterial({ color: '#3fa3d6' }); this.foamM = new THREE.MeshBasicMaterial({ color: '#f1fbff' }); this.chipG = new THREE.BoxGeometry(.075, .04, .055); this.bitM = toon({ color: '#8d4a36' }); this.doorM = toon({ color: '#1f58b4' }); this.greyM = toon({ color: '#6f6a74' });
  }
  sprite(map, x, y, z, d, f, front, color = '#ffffff', add) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthTest: !front, depthWrite: false, rotation: Math.random() * 6.3, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.position.set(x, y, z); m.renderOrder = front ? 9 : 3; this.s.add(m); this.p.push({ m, t: 0, d, f }); return m; }
  /* a hit: a blink of light where it lands, sweat thrown off the way the blow was going, a breath of dust.
     dir: the way the blow travels */
  burst(kind, x, y, z, size, dir) {
    const big = kind === 'heavy' || kind === 'wall', guard = kind === 'block', parry = kind === 'parry';
    this.sprite(this.glow, x, y, z, big ? 5 : 3.5, (o, k) => { o.m.scale.setScalar(size * (parry ? 1.1 : .62) * (.7 + k * .5)); o.m.material.opacity = (big ? .75 : parry ? .8 : .42) * (1 - k); }, true, parry ? '#d8ecff' : '#fff0da', true);
    if (!guard && !parry && kind !== 'wall') this.spray(x, y, z, dir, big ? 34 : 11, big ? 4.6 : 2.8);
    if (big || guard) this.dust(x, y, z, big ? 3 : 1, .35 * size, .5, .3);
  }
  /* sweat: small drops that stretch along their path and fall */
  spray(x, y, z, dir, n, sp, mat = this.dropM, fat = 1) {
    const m = new THREE.InstancedMesh(this.dropG, mat, n), D = []; m.frustumCulled = false; for (let i = 0; i < n; i++) { const a = dir === undefined ? Math.random() * 6.3 : dir + (Math.random() - .5) * 1.7, v = sp * (.25 + Math.random() ** 2), s = (.0035 + Math.random() ** 2 * .008) * fat; D.push({ x, y, z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: (Math.random() * .75 - .1) * sp * .7, s }); }
    this.s.add(m); this.p.push({ m, t: 0, d: 34, f: (o, k, dt) => { const h = dt / 60; D.forEach((d, i) => { if (d.y > .02) { d.vy -= 9.8 * h; d.x += d.vx * h; d.y += d.vy * h; d.z += d.vz * h; } const v = Math.hypot(d.vx, d.vy, d.vz), f = d.y > .02 ? 1 + v * .55 : 1, q = d.s * (1 - k * k); _d.set(d.vx, d.vy, d.vz).normalize(); _q.setFromUnitVectors(UP, _d); m.setMatrixAt(i, _m.compose(_x.set(d.x, Math.max(.015, d.y), d.z), _q, _y.set(q, q * f, q))); }); m.instanceMatrix.needsUpdate = true; } });
  }
  /* water thrown up: blue drops, white ones, and mist */
  splash(x, y, z, size = 1, dir) { this.spray(x, y, z, dir, Math.round(34 * size), 3.4 + size, this.wetM, 3.2); this.spray(x, y, z, dir, Math.round(26 * size), 4 + size, this.foamM, 2.2); for (let i = 0; i < 3 * size; i++) this.sprite(this.clouds[i % 3], x + (Math.random() - .5) * .4, y + .1, z + (Math.random() - .5) * .3, 26, (q, k) => { q.m.scale.setScalar(size * (.35 + k * .7)); q.m.material.opacity = .5 * (1 - k); }, false, '#e6f7ff'); }
  /* soft dust. spread: how fast it moves out, up: how fast it rises */
  dust(x, y, z, n, size, spread = 1, up = .25, ring) {
    for (let i = 0; i < n; i++) { const a = ring ? i / n * 6.283 + Math.random() * .5 : Math.random() * 6.283, v = spread * (.6 + Math.random() * .7), s = size * (.75 + Math.random() * .6), r = ring || 0, w = Math.random() - .5, o = .42 + Math.random() * .2;
      const m = this.sprite(this.clouds[i % 3], x + Math.sin(a) * r, y, z + Math.cos(a) * r, 44 + Math.random() * 30, (q, k, dt) => { const h = dt / 60, e = (1 - k) ** 2; m.position.x += Math.sin(a) * v * e * h * 2; m.position.z += Math.cos(a) * v * e * h * 2; m.position.y += up * e * h; m.material.rotation += w * h; m.scale.setScalar(s * (.55 + (1 - (1 - k) ** 2) * 1.25)); m.material.opacity = o * Math.min(1, k * 9) * (1 - k) ** 1.4; }, false, this.tone || '#8d8894'); }
  }
  /* fire off a shoe: licks that rise and lean back from the way he is going, with a little smoke over them */
  flame(x, y, z, vx = 0, vz = 0, size = 1) {
    const s = size * (.13 + Math.random() * .11), r = Math.random() - .5, hot = Math.random(), up = .5 + Math.random() * .9;
    const m = this.sprite(this.clouds[Math.random() * 3 | 0], x + r * .07, y, z + (Math.random() - .5) * .07, 13 + Math.random() * 10, (q, k, dt) => { const h = dt / 60; m.position.x += vx * h * (1 - k); m.position.z += vz * h * (1 - k); m.position.y += up * h; m.scale.set(s * (1.1 - k * .75), s * (1.5 + k * .7), 1); m.material.rotation = r * (.5 + k); m.material.color.setHSL(.115 - k * .1, 1, .62 - k * .3); m.material.opacity = .95 * (1 - k) ** .8; }, false, '#ffd070', true);
    if (hot > .86) this.sprite(this.glow, x, y + .05, z, 6, (q, k) => { q.m.scale.setScalar(.8 * size); q.m.material.opacity = .3 * (1 - k); }, false, '#ff8a30', true);
    if (hot < .16) this.smoke(x, y + .15, z, size);
  }
  smoke(x, y, z, size = 1) { const v = .3 + Math.random() * .35, w = (Math.random() - .5) * .3, m = this.sprite(this.clouds[Math.random() * 3 | 0], x, y, z, 50 + Math.random() * 30, (q, k, dt) => { const h = dt / 60; m.position.y += v * h; m.position.x += w * h; m.scale.setScalar(size * (.14 + k * .5)); m.material.opacity = .3 * Math.min(1, k * 6) * (1 - k); }, false, '#77737c'); }
  /* a wall of air: dust and breath driven hard one way */
  gust(x, y, z, dir, n = 34) {
    for (let i = 0; i < n; i++) { const a = dir + (Math.random() - .5) * .75, v = 4 + Math.random() * 6, e = (Math.random() - .5) * 1.7, s = .22 + Math.random() * .3, r = Math.random() - .5, w = Math.random() * 12;
      const m = this.sprite(this.clouds[i % 3], x, y, z, 30 + Math.random() * 22, (q, k, dt) => { if (q.t < w) { m.material.opacity = 0; return; } const h = dt / 60, d = (1 - k) ** 1.6; m.position.x += Math.sin(a) * v * d * h; m.position.z += Math.cos(a) * v * d * h; m.position.y += e * d * h; m.material.rotation += r * h * 3; m.scale.setScalar(s * (.4 + k * 3.4)); m.material.opacity = .34 * Math.min(1, (q.t - w) / 3) * (1 - k); }, false, '#dfe3ea'); }
  }
  /* bits of wall that fly, bounce once and lie there. With no material it is only dust */
  bits(x, y, z, n, sp, mat, up = 2) {
    if (!mat) { this.dust(x, Math.max(y, .12), z, Math.ceil(n * .5), .5, sp * .5, up * .3); return; }
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(this.chipG, mat), a = Math.random() * 6.3, v = sp * (.3 + Math.random()), sz = .25 + Math.random() ** 2 * 1.1, sx = mat === this.doorM ? 1.6 + Math.random() * 3 : .6 + Math.random() * .9, sy = mat === this.doorM ? .35 : .4 + Math.random() * .7, rx = Math.random() * 16 - 8, ry = Math.random() * 16 - 8; let vx = Math.cos(a) * v, vz = Math.sin(a) * v, vy = up * (.3 + Math.random()); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.castShadow = true; this.s.add(m);
      this.p.push({ m, t: 0, d: 80 + Math.random() * 50, f: (o, k, dt) => { const h = dt / 60; vy -= 9.8 * h; m.position.x += vx * h; m.position.y += vy * h; m.position.z += vz * h; if (m.position.y < .02) { m.position.y = .02; vy = Math.abs(vy) > .8 ? -vy * .3 : 0; vx *= .5; vz *= .5; } else { m.rotation.x += rx * h; m.rotation.y += ry * h; } const q = sz * (k > .85 ? (1 - k) / .15 : 1); m.scale.set(q * sx, q * sy, q); } }); }
  }
  /* a body lands: dust pushed out low along the ground */
  floor(x, z, r = 2.4) { this.dust(x, .14, z, Math.round(6 + r * 2.6), .42 + r * .1, r * .85, .12, .25); }
  /* the ground breaks: black cracks running out from where the blow came down, which close again after a while */
  crack(x, z, r = 1.6) {
    this.split ||= textTex(512, 512, (g, w) => { let s = 41; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, line = (x, y, a, l, t) => { g.lineWidth = t; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 5; i++) { a += (R() - .5) * .9; x += Math.cos(a) * l / 5; y += Math.sin(a) * l / 5; g.lineTo(x, y); if (i === 2 && t > 3) { const b = [x, y, a + (R() < .5 ? -.8 : .8), l * .5, t * .5]; g.stroke(); line(...b); g.lineWidth = t; g.beginPath(); g.moveTo(x, y); } } g.stroke(); }; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#0b0910'; for (let i = 0; i < 13; i++) line(w / 2, w / 2, i / 13 * 6.283 + R() * .3, w * (.3 + R() * .16), 5 + R() * 6); g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q = w * (.07 + R() * .05); g.lineTo(w / 2 + Math.cos(a) * q, w / 2 + Math.sin(a) * q); } g.fill(); });
    const m = new THREE.Mesh(this.splitG ||= new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.split, transparent: true, depthWrite: false })); m.position.set(x, .012, z); m.rotation.y = Math.random() * 6; m.renderOrder = -.8; this.s.add(m); this.p.push({ m, t: 0, d: 260, f: (o, k) => { const q = Math.min(1, .35 + o.t / 5); m.scale.set(r * q, 1, r * q * .8); m.material.opacity = .9 * Math.min(1, (1 - k) * 4); } });
  }
  /* made ready before the fight, and kept: a kind of effect with nobody left using it is thrown away by the graphics card, and making it again takes a moment, right as a blow lands */
  warm(gl) {
    this.keep ||= [new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, transparent: true, depthWrite: false })), new THREE.InstancedMesh(this.dropG, this.dropM, 1), new THREE.Mesh(this.dropG, this.dropM)];
    this.s.add(...this.keep); gl.compile(this.s, this.cam); for (const t of [this.glow, ...this.clouds]) gl.initTexture(t); this.s.remove(...this.keep);
  }
  update(dt) { this.p = this.p.filter(o => { o.t += dt; const k = o.t / o.d; o.m.visible = k >= 0; if (k >= 1) { this.s.remove(o.m); if (o.m.isInstancedMesh) o.m.dispose(); if (![this.bitM, this.greyM, this.doorM, this.dropM, this.wetM, this.foamM].includes(o.m.material)) o.m.material.dispose(); return false; } if (k >= 0) o.f(o, k, dt); return true; }); }
}
