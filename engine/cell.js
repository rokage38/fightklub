/* A padded cell with one lamp, for being locked in with somebody. An ending with `cell` uses it (engine/film.js).
   It is built far above the arena, on height H, so nothing of the arena is in the way. How bright it is comes from the lamp, which swings, flickers and goes out. */
import * as THREE from 'three';
import { lit, ink, textTex, rng } from './kit.js';
export const H = 40;
const W = 5.7, TALL = 3.1, DEEP = 2.1, MID = 1.15, FRONT = 1.6;      // how wide, high and deep, where its middle is in front of the winner, and how far the floor comes forward
export class Cell {
  constructor(scene) { this.scene = scene; }
  build() {
    const g = this.g = new THREE.Group(), r = rng(37), mats = this.mats = [], pad = (o, tone = 1) => { const m = lit('#ffffff', o); m.userData.tone = tone; mats.push(m); return m; };
    /* one square of padding: four cushions with a button where they meet */
    const cushion = textTex(256, 256, (c, w) => {
      c.fillStyle = '#8a8272'; c.fillRect(0, 0, w, w);
      for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) { c.save(); c.beginPath(); c.moveTo(x, y - 125); c.quadraticCurveTo(x + 48, y - 48, x + 125, y); c.quadraticCurveTo(x + 48, y + 48, x, y + 125); c.quadraticCurveTo(x - 48, y + 48, x - 125, y); c.quadraticCurveTo(x - 48, y - 48, x, y - 125); c.clip();
        const k = c.createRadialGradient(x - 14, y - 30, 6, x, y, 118); k.addColorStop(0, '#f1ebdc'); k.addColorStop(.55, '#d9d1bf'); k.addColorStop(1, '#a39b89'); c.fillStyle = k; c.fillRect(x - 128, y - 128, 256, 256); c.restore(); }
      for (const [x, y] of [[128, 0], [0, 128], [256, 128], [128, 256]]) { c.fillStyle = '#4b463d'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = '#8d8574'; c.beginPath(); c.arc(x - 2, y - 2, 5, 0, 7); c.fill(); }
    });
    const quilt = (w, h) => { const t = cushion.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / .95, h / .95); t.needsUpdate = true; return t; };
    const wall = (w, h, tone, set) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), pad({ map: quilt(w, h) }, tone)); set(q); g.add(q); return q; };
    const D = DEEP + FRONT;
    wall(W, TALL, 1, q => q.position.set(MID, TALL / 2, -DEEP));
    wall(D, TALL, .72, q => { q.position.set(MID - W / 2, TALL / 2, (FRONT - DEEP) / 2); q.rotation.y = Math.PI / 2; });
    wall(D, TALL, .72, q => { q.position.set(MID + W / 2, TALL / 2, (FRONT - DEEP) / 2); q.rotation.y = -Math.PI / 2; });
    wall(W, D + 3, .62, q => { q.position.set(MID, 0, (FRONT - DEEP) / 2 + 1.5); q.rotation.x = -Math.PI / 2; });
    const lid = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(Math.PI / 2), pad({}, .16)); lid.position.set(MID, TALL, (FRONT - DEEP) / 2); g.add(lid);
    /* the door, shut, with a barred window and somebody's marks beside it */
    const door = textTex(256, 512, (c, w, h) => {
      const k = c.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#59636a'); k.addColorStop(.5, '#7d8a92'); k.addColorStop(1, '#4b545b'); c.fillStyle = k; c.fillRect(0, 0, w, h); c.strokeStyle = '#262c31'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.lineWidth = 4; c.strokeRect(24, 24, w - 48, h - 48);
      c.fillStyle = '#0b0f14'; c.fillRect(72, 92, 112, 74); c.fillStyle = '#93a0a8'; for (let i = 0; i < 4; i++) c.fillRect(86 + i * 25, 92, 8, 74); c.strokeStyle = '#262c31'; c.lineWidth = 6; c.strokeRect(72, 92, 112, 74); c.fillStyle = '#262c31'; for (let y = 48; y < h; y += 58) for (const x of [36, w - 36]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
    });
    const d = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.05), pad({ map: door }, .9)); d.position.set(MID + .35, 1.03, -DEEP + .02); g.add(d); const rim = new THREE.Mesh(new THREE.BoxGeometry(1.14, 2.14, .02), ink(.03)); rim.position.copy(d.position).setZ(-DEEP + .005); g.add(rim);
    const marks = textTex(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(70,48,44,.85)'; c.lineWidth = 4; c.lineCap = 'round'; for (let n = 0; n < 3; n++) { const x = 14 + n * 82; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 13, 24 + r() * 10); c.lineTo(x + i * 13 + r() * 6 - 3, 92 + r() * 10); c.stroke(); } c.beginPath(); c.moveTo(x - 8, 82); c.lineTo(x + 50, 36); c.stroke(); } });
    const tally = new THREE.Mesh(new THREE.PlaneGeometry(.8, .4), pad({ map: marks, transparent: true, depthWrite: false })); tally.position.set(MID - 1.15, 1.75, -DEEP + .03); g.add(tally);
    /* the lamp on its wire, the light it throws on the wall and the floor, and where the two of them block it */
    const arm = this.arm = new THREE.Group(); arm.position.set(MID, TALL, -.35); g.add(arm); const wire = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .5, 6), lit('#14161a')); wire.position.y = -.25; arm.add(wire); const hood = new THREE.Mesh(new THREE.ConeGeometry(.2, .16, 20, 1, true), this.hood = lit('#2d3a36', { side: THREE.DoubleSide })); hood.position.y = -.54; arm.add(hood);
    const spot = textTex(128, 128, (c, w) => { const k = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); k.addColorStop(0, 'rgba(255,240,196,1)'); k.addColorStop(.35, 'rgba(255,226,160,.42)'); k.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = k; c.fillRect(0, 0, w, w); }), glow = () => new THREE.MeshBasicMaterial({ map: spot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    this.bulb = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.bulb.position.y = -.62; this.bulb.scale.setScalar(.7); arm.add(this.bulb);
    this.wash = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.2), glow()); this.wash.position.set(MID, 1.9, -DEEP + .04); g.add(this.wash); this.pool = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6).rotateX(-Math.PI / 2), glow()); this.pool.position.set(MID, .01, 0); g.add(this.pool);
    const blob = textTex(64, 64, (c, w) => { const k = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); k.addColorStop(0, 'rgba(20,14,12,.7)'); k.addColorStop(1, 'rgba(20,14,12,0)'); c.fillStyle = k; c.fillRect(0, 0, w, w); }); this.feet = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, fog: false })); m.position.y = .02; g.add(m); return m; });
    g.visible = false; g.traverse(o => { o.frustumCulled = false; }); this.scene.add(g);
  }
  /* on: how bright the lamp is, 1 as usual, null puts the cell away. sway: how far it swings. t: for the swing. x, d, z: where the winner stands and which way he faces. at: how far in front of there each of them is */
  set(on, sway = 0, t = 0, x = 0, d = 1, z = 0, at = [0, 1]) {
    if (on === null) { if (this.g) this.g.visible = false; return; } if (!this.g) this.build(); const { g, arm, mats, wash, pool, bulb, feet } = this, s = Math.sin(t * .045) * sway, k = Math.max(0, on);
    g.visible = true; g.position.set(x, H, z); g.scale.x = d; arm.rotation.z = s; const b = .06 * Math.min(1, k * 4) + .44 * k; for (const m of mats) { const v = Math.min(1, b * m.userData.tone); m.color.setRGB(v, v * .95, v * .86); }
    this.hood.color.set('#2d3a36').multiplyScalar(Math.min(1, k * 1.5)); wash.position.x = MID + s * 2.6; pool.position.x = MID + s * 3; wash.material.opacity = .3 * k; pool.material.opacity = .42 * k; bulb.material.opacity = Math.min(1, k); feet.forEach((f, i) => { f.position.x = at[i] - s * .5; f.material.opacity = Math.min(1, k); });
  }
}
