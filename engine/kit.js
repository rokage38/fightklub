/* What the arenas are built from: flat cartoon shading, ink outlines, painted textures. */
import * as THREE from 'three';
import { mono } from './mono.js';
let ramp; const steps = () => { if (!ramp) { ramp = new THREE.DataTexture(new Uint8Array([70, 128, 205, 255]), 4, 1, THREE.RedFormat); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true; } return ramp; };
export const toon = (o = {}) => mono(new THREE.MeshToonMaterial({ gradientMap: steps(), ...o }));
/* th: how thick the line is, in metres */
const lines = {}; export function ink(th = .006) {
  if (lines[th]) return lines[th]; const m = new THREE.MeshBasicMaterial({ color: '#0a090c', side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${th.toFixed(4)};`); }; m.customProgramCacheKey = () => 'ink' + th; return lines[th] = m;
}
/* a texture drawn by code: draw(context, width, height) */
export function textTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
/* a box, w wide, h high and d deep, its middle at x, y, z. line: 0 for no outline */
export function box(w, h, d, m, x, y, z, line = 1) { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y, z); g.receiveShadow = g.castShadow = true; if (line) g.add(new THREE.Mesh(g.geometry, ink(.014))); return g; }
/* something bright whatever the light is */
export const lit = (color, o = {}) => mono(new THREE.MeshBasicMaterial({ color, ...o }));
/* the same random numbers every time, so a place always looks the same */
export const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* a flat floor with a picture on it */
export function ground(map, size = 24) { const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), toon({ map })); g.receiveShadow = true; g.userData.floor = size; return g; }
