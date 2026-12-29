/* A bank at night, for sending somebody into: a marble hall, a round vault standing open with the gold glowing inside, and a door that shuts behind him. An ending with `vault` uses it (engine/film.js).
   It is built far above the arena, on height H, so nothing of the arena is in the way. Plain colours with the shade painted on, so it looks the same whatever the light is down there. */
import * as THREE from 'three';
import { lit, ink, textTex, rng } from './kit.js';
export const H = 40;
const R = 1.12, TURN = .84, AT = [-1.55, 1.42, -.35];      // the opening: how wide, how far the wall is turned towards the flight, and where its middle is
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export class Vault {
  constructor(scene) { this.scene = scene; }
  build() {
    const g = this.g = new THREE.Group(), r = rng(91), add = (geo, m, x, y, z, to = g, line = .012) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); if (line) q.add(new THREE.Mesh(geo, ink(line))); to.add(q); return q; };
    /* the hall: marble pillars, brass lamps, a polished floor with the light of the vault on it */
    const wall = textTex(1024, 512, (c, w, h) => {
      const k = c.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#0e1620'); k.addColorStop(.55, '#1f3140'); k.addColorStop(1, '#2b4352'); c.fillStyle = k; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const x = i * 128 - 20; c.fillStyle = '#48606b'; c.fillRect(x, 60, 46, h); c.fillStyle = '#6d8790'; c.fillRect(x + 6, 60, 9, h); c.fillStyle = '#2c414c'; c.fillRect(x + 34, 60, 12, h); c.fillStyle = '#c59a4a'; c.fillRect(x - 7, 50, 60, 12); c.fillStyle = '#7d5f2b'; c.fillRect(x - 7, 60, 60, 4);
        const l = c.createRadialGradient(x + 87, 190, 3, x + 87, 190, 66); l.addColorStop(0, 'rgba(255,214,140,.95)'); l.addColorStop(.16, 'rgba(255,190,100,.5)'); l.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = l; c.fillRect(x + 20, 120, 134, 140); }
      c.fillStyle = '#15212b'; c.fillRect(0, h - 26, w, 26);
    });
    add(new THREE.PlaneGeometry(22, 9), lit('#ffffff', { map: wall }), 0, 4.3, -5.4, g, 0);
    const floor = textTex(512, 512, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#2a3d49' : '#a9b6b8'; c.fillRect(x * 64, y * 64, 64, 64); c.strokeStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(x * 64 + r() * 64, y * 64); c.lineTo(x * 64 + r() * 64, y * 64 + 64); c.stroke(); } const k = c.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(8,14,22,.75)'); k.addColorStop(1, 'rgba(8,14,22,.25)'); c.fillStyle = k; c.fillRect(0, 0, w, h); });
    add(new THREE.PlaneGeometry(20, 14).rotateX(-Math.PI / 2), lit('#ffffff', { map: floor }), 0, 0, 1.4, g, 0);
    /* the strongroom, turned to meet him. Everything from here is measured from the middle of the opening */
    const v = this.v = new THREE.Group(); v.position.set(...AT); v.rotation.y = TURN; g.add(v);
    const steel = textTex(512, 512, (c, w, h) => { const k = c.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#8fa3ad'); k.addColorStop(.5, '#647984'); k.addColorStop(1, '#43545f'); c.fillStyle = k; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${r() > .5 ? '255,255,255' : '0,0,0'},.05)`; c.fillRect(r() * w, r() * h, 60 + r() * 160, 1); } });
    steel.wrapS = steel.wrapT = THREE.MirroredRepeatWrapping; steel.repeat.set(.3, .3);
    const face = new THREE.Shape(); face.moveTo(-3.4, -AT[1]); face.lineTo(3, -AT[1]); face.lineTo(3, 3.4); face.lineTo(-3.4, 3.4); face.closePath(); const hole = new THREE.Path(); hole.absarc(0, 0, R, 0, Math.PI * 2, true); face.holes.push(hole);
    add(new THREE.ExtrudeGeometry(face, { depth: .3, bevelEnabled: false, curveSegments: 40 }), [lit('#ffffff', { map: steel }), lit('#33434d')], 0, 0, -.3, v);
    add(new THREE.TorusGeometry(R + .09, .085, 10, 48), lit('#c99f4e'), 0, 0, .02, v);
    const rivet = new THREE.SphereGeometry(.05, 10, 8), brass = lit('#e3bd6b'); for (let i = 0; i < 16; i++) add(rivet, brass, Math.cos(i / 16 * 6.2832) * (R + .32), Math.sin(i / 16 * 6.2832) * (R + .32), .01, v, .008);
    /* inside: walls of little numbered doors, and the gold */
    const boxes = textTex(512, 512, (c, w, h) => { c.fillStyle = '#7a4d14'; c.fillRect(0, 0, w, h); for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) { c.fillStyle = ['#d6a244', '#c89338', '#e2b45a'][(x * 3 + y * 5) % 3]; c.fillRect(x * 64 + 3, y * 51 + 3, 58, 45); c.fillStyle = '#7a4d14'; c.fillRect(x * 64 + 26, y * 51 + 20, 12, 5); } const k = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 360); k.addColorStop(0, 'rgba(255,246,200,.55)'); k.addColorStop(1, 'rgba(60,30,0,.45)'); c.fillStyle = k; c.fillRect(0, 0, w, h); });
    const room = new THREE.Mesh(new THREE.BoxGeometry(4.9, 4, 3.9), lit('#ffffff', { map: boxes, side: THREE.BackSide })); room.position.set(-1, .55, -2.27); v.add(room);
    const bar = new THREE.BoxGeometry(.42, .13, .2), gold = [lit('#ffd34f'), lit('#ffe48a'), lit('#f0b52f')]; for (let s = 0; s < 5; s++) for (let y = 0; y < 5; y++) for (let x = 0; x < 3 - (y > 3); x++) add(bar, gold[(x + y + s) % 3], -1.9 + s * .95 + (x - 1) * .06, -1.36 + y * .14, -1.5 - x * .24 - (s % 2) * .5, v, .008);
    /* what the open vault throws on the floor */
    const beam = textTex(128, 128, (c, w) => { const k = c.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); k.addColorStop(0, 'rgba(255,206,110,.75)'); k.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = k; c.fillRect(0, 0, w, w); });
    this.pool = add(new THREE.PlaneGeometry(4.6, 3.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: beam, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), .2, -AT[1] + .012, 1.3, v, 0);
    /* the door, on its hinge at the far side */
    const hinge = this.door = new THREE.Group(); hinge.position.set(R + .16, 0, .1); v.add(hinge); const D = this.leaf = new THREE.Group(); D.position.set(-R - .16, 0, .14); hinge.add(D);
    const flat = (a, m, z, t) => add(new THREE.CylinderGeometry(a, a, t, 44).rotateX(Math.PI / 2), m, 0, 0, z, D);
    const shine = textTex(256, 256, (c, w) => { const k = c.createLinearGradient(0, 0, w, w); ['#c7d5db', '#8da1ab', '#dfe9ec', '#7c909b', '#a9bac2'].forEach((q, i) => k.addColorStop(i / 4, q)); c.fillStyle = k; c.fillRect(0, 0, w, w); }), side = lit('#5b6d77');
    flat(R + .03, [side, lit('#ffffff', { map: shine }), lit('#6d808a')], 0, .26); flat(R * .8, [lit('#a37c34'), lit('#d2a855'), side], .14, .06); flat(R * .72, [side, lit('#ffffff', { map: shine }), side], .17, .06);
    for (let i = 0; i < 12; i++) add(rivet, brass, Math.cos(i / 12 * 6.2832) * R * .9, Math.sin(i / 12 * 6.2832) * R * .9, .14, D, .008);
    this.bolts = Array.from({ length: 8 }, (_, i) => { const b = new THREE.Group(); b.rotation.z = i / 8 * 6.2832 + .39; D.add(b); return add(new THREE.CylinderGeometry(.055, .055, .5, 10).rotateZ(Math.PI / 2), brass, R * .56, 0, .23, b, .008); });
    const wheel = this.wheel = new THREE.Group(); wheel.position.z = .36; D.add(wheel); add(new THREE.TorusGeometry(.36, .04, 8, 32), lit('#d2a855'), 0, 0, 0, wheel, .01); for (let i = 0; i < 5; i++) { const s = new THREE.Group(); s.rotation.z = i / 5 * 6.2832; wheel.add(s); add(new THREE.CylinderGeometry(.03, .03, .46, 8), lit('#c3984a'), 0, .24, 0, s, .008); add(rivet, lit('#f1d28a'), 0, .49, 0, s, .008); } add(new THREE.SphereGeometry(.1, 14, 10), lit('#f1d28a'), 0, 0, .02, wheel, .01);
    g.visible = false; g.traverse(o => { o.frustumCulled = false; }); this.scene.add(g);
  }
  /* open: 1 wide open, 0 shut. spin: turns of the wheel. home: how far the bolts have gone in. x, d: where the winner stands and which way he faces. open null: put away */
  set(open, spin = 0, home = 0, x = 0, d = 1, z = 0) {
    if (open === null) { if (this.g) this.g.visible = false; return; } if (!this.g) this.build(); const { g, door, wheel, bolts, pool } = this; g.visible = true; g.position.set(x, H, z); g.scale.x = d;
    door.rotation.y = open * 1.95; wheel.rotation.z = -spin * Math.PI * 2; bolts.forEach(b => b.position.x = R * (.56 + .2 * cl(home))); pool.material.opacity = cl(open * 1.3); pool.visible = open > .02;
  }
}
