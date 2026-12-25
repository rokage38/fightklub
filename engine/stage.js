/* The arena. One set of lights for every place, turned to suit it. The places themselves are in world/arenas, listed in world/world.js. */
import * as THREE from 'three';
import { PLACES } from '../world/world.js';
import { GREY } from './mono.js';
const code = Object.fromEntries(await Promise.all(PLACES.map(async p => [p.id, (await import(`../world/arenas/${p.id}.js`)).default])));
export function buildStage(scene) {
  const hemi = new THREE.HemisphereLight(), key = new THREE.DirectionalLight(), rim = new THREE.DirectionalLight(); key.target.position.set(0, .4, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7.5, right: 7.5, top: 6, bottom: -6, near: 1, far: 20 }); key.shadow.bias = -.0006; key.shadow.normalBias = .025; scene.add(hemi, key, key.target, rim); scene.background = new THREE.Color(); scene.fog = new THREE.Fog('#000', 1, 2);
  const made = {}; let now;
  return {
    go(id) {
      if (!made[id]) { const g = new THREE.Group(); g.userData.arena = true; made[id] = { g, update: code[id](g) }; scene.add(g); } now = made[id]; for (const k in made) made[k].g.visible = k === id;
      const L = PLACES.find(p => p.id === id).light; GREY.value = L.grey || 0; scene.background.set(L.sky); scene.fog.color.set(L.fogc || L.sky); [scene.fog.near, scene.fog.far] = L.fog; hemi.color.set(L.up); hemi.groundColor.set(L.down); hemi.intensity = L.hemi; key.color.set(L.key); key.position.set(...L.kp); key.intensity = L.ki; rim.color.set(L.rim); rim.position.set(...L.rp); rim.intensity = L.ri;
    },
    update(t, dt) { now.update?.(t, dt); },
  };
}
