/* A car that pulls up behind them. An ending with `motor` uses it (engine/film.js): { kind, from, to, keys: [[frame, forward, how far it dips on its springs]] }. The kinds are in engine/scenery.js */
import * as THREE from 'three';
import { vehicle } from './scenery.js';
export class Motor {
  constructor(scene) { this.scene = scene; this.cars = {}; }
  /* made while the match loads, so its picture is there in time */
  build(kind) { if (this.cars[kind]) return this.cars[kind]; const g = this.cars[kind] = vehicle(kind, -.6); g.visible = false; g.traverse(o => { o.frustumCulled = false; if (o.material) o.material.side = THREE.DoubleSide; }); this.scene.add(g); return g; }
  set(kind, at, x, d) { for (const k in this.cars) this.cars[k].visible = false; if (!kind) return; const g = this.build(kind); g.visible = true; g.position.set(x + d * at[1], 0, -.85); g.scale.x = d; g.rotation.z = -d * (at[2] || 0); for (const w of g.userData.wheels) w.rotation.z = -at[1] / .35; }
}
