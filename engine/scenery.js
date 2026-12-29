/* The drawn parts of an arena, stood up like the flats of a theatre: the street behind, and vehicles seen from the side with wheels that turn. The pictures are in img/: back-*, car-* and crowd-*, cut out by tools/draw/place.py. */
import * as THREE from 'three';
import { mono } from './mono.js';
import { GPU } from './sprite.js';
const load = new THREE.TextureLoader(), all = {}, wait = new Set();
/* one picture, fetched once. arrived() is done when everything asked for so far is here, or has failed */
export function picture(name) {
  if (all[name]) return all[name]; let done; const p = new Promise(r => { done = r; }); wait.add(p); p.then(() => wait.delete(p));
  const t = all[name] = load.load(new URL(`../img/${name}.webp`, import.meta.url).href, () => { try { GPU.gl?.initTexture(t); } catch {} done(); }, undefined, () => { delete all[name]; done(); }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export const arrived = () => Promise.all([...wait]);
const flat = (map, o) => mono(new THREE.MeshBasicMaterial({ map, fog: false, ...o }));
/* the whole street behind. w, h: metres. low: how far under the pavement it starts */
export function backdrop(name, w, h, low, z, colour = '#ffffff') { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2 - low, 0), flat(picture(name), { color: colour })); m.position.z = z; m.renderOrder = -9; return m; }
/* size of each picture, how long the real thing is in metres, and the hub of each wheel: across, down, how much of it turns */
const CARS = {
  bus: { px: [1600, 747], long: 9.9, hubs: [[407, 662, 54], [1156, 662, 54]] },
  taxi: { px: [900, 377], long: 4.7, hubs: [[163, 307, 42], [709, 305, 42]] },
  four: { px: [900, 408], long: 4.7 },
  orange: { px: [1100, 278], long: 4.8, hubs: [[185, 189, 62], [835, 194, 62]] },
  van: { px: [1400, 499], long: 5.14, hubs: [[303, 405, 67], [1165, 405, 67]] },
  wreck: { px: [1400, 428], long: 4.7 },      // what somebody has just been put into: see Wreck
  lime: { px: [1100, 285], long: 4.7, hubs: [[179, 199, 64], [836, 199, 64]] },
};
/* stands on the road at 0, 0 and faces right. order: which is in front of which, more negative is further back */
export function vehicle(kind, order = -4, colour = '#ffffff') {
  const C = CARS[kind], [W, H] = C.px, k = C.long / W, g = new THREE.Group(), map = picture('car-' + kind), m = flat(map, { transparent: true, depthWrite: false, color: colour }), body = new THREE.Mesh(new THREE.PlaneGeometry(W * k, H * k).translate(0, H * k / 2, 0), m); body.renderOrder = order; g.add(body);
  g.userData.wheels = (C.hubs || []).map(([x, y, r]) => { const c = new THREE.CircleGeometry(r * k, 28), u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + (u.getX(i) * 2 - 1) * r) / W, 1 - (y - (u.getY(i) * 2 - 1) * r) / H); const w = new THREE.Mesh(c, m); w.position.set((x - W / 2) * k, (H - y) * k, .004); w.renderOrder = order + .1; g.add(w); return w; });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(W * k * 1.02, .9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shadow(), transparent: true, depthWrite: false, fog: false })); s.position.set(0, .012, 0); s.renderOrder = order - .1; g.add(s); return g;
}
let dark; function shadow() { if (dark) return dark; const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.filter = 'blur(7px)'; x.fillStyle = 'rgba(8,6,16,.75)'; x.beginPath(); x.ellipse(128, 32, 104, 14, 0, 0, 7); x.fill(); return dark = new THREE.CanvasTexture(c); }

/* the car a special put somebody into (scenes.js), stood behind them with its caved-in side to the front. It is there until the round is over or the next one hits another */
export class Wreck {
  constructor(scene) { this.scene = scene; }
  warm() { if (!this.g) { this.g = vehicle('wreck', -.1); const m = this.mir = this.g.children[0].clone(); m.material = m.material.clone(); mono(m.material); m.material.side = THREE.DoubleSide; m.scale.y = -1; m.renderOrder = -.3; this.g.add(m); this.g.visible = false; this.scene.add(this.g); } }
  /* d: which way they were thrown. The whole thing gives as they come out of it */
  at(x, z, d) { this.warm(); this.g.position.set(x, 0, z); this.g.scale.x = d; this.g.visible = true; this.t = 0; this.d = d; }
  still() { if (this.g) this.g.visible = false; }
  /* wet: he is stood on water, which shows it upside down (worlds.js draws the water over that) */
  update(dt, wet) { if (!this.g?.visible) return; this.mir.visible = !!wet; if (this.t > 40) return; this.t += dt; const q = Math.max(0, 1 - this.t / 40) ** 2; this.g.rotation.z = this.d * .035 * q * Math.cos(this.t * .5); this.g.position.y = .05 * q * Math.abs(Math.sin(this.t * .4)); }
}
