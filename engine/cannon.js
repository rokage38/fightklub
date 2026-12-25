/* A van that pulls up, a side door that slides, and a ship's cannon that has no business being in there. An ending with `cannon` uses it (engine/film.js). The van and the cannon are drawings: img/car-van.webp and img/cannon.webp. */
import * as THREE from 'three';
import { textTex, lit, ink, rng } from './kit.js';
import { vehicle, picture } from './scenery.js';
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = q => 1 - (1 - q) ** 3;
const K = 5.14 / 1400, DOOR = [549, 741, 22, 412], SLIDE = 191;      // metres in one pixel of the van; the doorway in its picture. The door is the panel just behind it, which the picture has as already open
const LONG = 2.3, HIGH = LONG * 640 / 1100, MOUTH = [.955, .81], FUSE = [[.21, .95], [.24, .93], [.262, .85]];      // the cannon, and places on it as parts of its length and height
const PUFFS = 26;
export class Cannon {
  constructor(scene) { this.scene = scene; }
  build() {
    if (this.g) return; const g = this.g = new THREE.Group(), r = rng(23), soft = (m, order, blend = THREE.NormalBlending) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, transparent: true, depthWrite: false, depthTest: false, fog: false, blending: blend })); s.renderOrder = order; g.add(s); return s; };
    const van = this.van = vehicle('van', -.6); g.add(van); this.wheels = van.userData.wheels;
    const [a, b, top, low] = DOOR, w = b - a, h = low - top, pane = new THREE.PlaneGeometry(w * K, h * K), u = pane.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (a - SLIDE + u.getX(i) * w) / 1400, 1 - (low - u.getY(i) * h) / 499);
    const door = this.door = new THREE.Mesh(pane, van.children[0].material); door.position.set(((a + b) / 2 - 700) * K, (499 - (top + low) / 2) * K, .006); door.renderOrder = -.4; van.add(door);
    this.steel = new THREE.MeshBasicMaterial({ map: picture('cannon'), transparent: true, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide }); const gun = this.gun = new THREE.Mesh(new THREE.PlaneGeometry(LONG, HIGH).translate(LONG / 2, HIGH / 2, 0), this.steel); g.add(gun);
    const ball = this.ball = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), lit('#23242c')); ball.add(new THREE.Mesh(ball.geometry, ink(.014))); const shine = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), lit('#8d93a8')); shine.position.set(-.06, .08, .12); ball.add(shine); ball.traverse(o => { o.renderOrder = 3.2; }); g.add(ball);
    const dot = (c0, c1, at = 0) => textTex(64, 64, (c, n) => { const q = c.createRadialGradient(n / 2, n / 2, 1, n / 2, n / 2, n / 2); q.addColorStop(0, c0); q.addColorStop(at || .01, c0); q.addColorStop(1, c1); c.fillStyle = q; c.fillRect(0, 0, n, n); });
    this.spark = soft(dot('rgba(255,250,210,1)', 'rgba(255,130,20,0)', .12), 6, THREE.AdditiveBlending); this.flame = soft(dot('rgba(255,244,190,1)', 'rgba(255,96,10,0)', .25), 5.5, THREE.AdditiveBlending); const cloud = dot('rgba(240,238,246,.95)', 'rgba(200,196,214,0)', .45); this.puffs = Array.from({ length: PUFFS }, () => { const s = soft(cloud, 5); s.a = [r(), r(), r(), r()]; return s; });
    g.visible = false; g.traverse(o => { o.frustumCulled = false; if (o.material && !o.isSprite && o.material.side !== THREE.BackSide) o.material.side = THREE.DoubleSide; }); this.scene.add(g);
  }
  /* s: what film.js worked out for this frame, or null to put it all away. x, d: where the winner started and which way he faces. t: the clock that never slows down */
  set(s, x = 0, d = 1, z = 0, t = 0) {
    if (!s) { if (this.g) this.g.visible = false; return; } this.build(); const { g, van, gun, ball, spark, flame } = this; g.visible = true; g.position.set(x, 0, z); g.scale.x = d;
    van.position.set(s.van[0], 0, -.75); van.rotation.z = -s.van[1]; for (const w of this.wheels) w.rotation.z = -s.van[0] / .35; this.door.position.x = ((DOOR[0] + DOOR[1]) / 2 - 700 - SLIDE * s.door) * K; this.door.visible = s.door < .995;
    const back = s.shot > 0 ? -.42 * Math.exp(-s.shot / 26) * cl(s.shot / 3) : 0, G = s.gun; gun.visible = !!G; let m = [0, 0], f = [0, 0];
    if (G) { const [gx, gy, k, dark] = G; gun.position.set(gx + back, gy, -.12 - (1 - k) * .5); gun.scale.setScalar(k); gun.renderOrder = k < .55 ? -.5 : 2.4; this.steel.color.setScalar(1 - dark); m = [gx + LONG * MOUTH[0] * k, gy + HIGH * MOUTH[1] * k]; const q = cl(s.fuse) * 2, i = Math.min(1, Math.floor(q)), e = q - i; f = [0, 1].map(n => FUSE[i][n] + (FUSE[i + 1][n] - FUSE[i][n]) * e); f = [gx + LONG * f[0] * k, gy + HIGH * f[1] * k]; }
    spark.visible = s.fuse >= 0; spark.position.set(f[0], f[1], .1); spark.scale.setScalar(.2 + .12 * Math.sin(t * 1.9) * Math.sin(t * .83)); spark.material.rotation = t;
    const S = s.shot; flame.visible = S >= 0 && S < 14; flame.position.set(m[0] + .3 + S * .05, m[1], .1); flame.scale.set(1.9 * (1 - S / 18), 1.1 * (1 - S / 18), 1);
    for (const p of this.puffs) { const [a, b, c, e] = p.a, q = (S - a * 6) / (80 + b * 50); p.visible = q > 0 && q < 1; if (!p.visible) continue; const far = ease(cl(q * 1.6)); p.position.set(m[0] + far * (.2 + a * 1.9), m[1] + (b - .5) * (.3 + far * .9) + q * .5, .05 + c * .1); p.scale.setScalar(.35 + far * (.6 + e * .7)); p.material.opacity = .9 * (1 - q) ** 1.3; }
    ball.visible = !!s.ball; if (s.ball) ball.position.set(s.ball[0], s.ball[1], .06);
  }
}
