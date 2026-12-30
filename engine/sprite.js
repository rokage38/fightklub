/* A drawn fighter standing in the 3D arena: the picture is painted on to a flat card that always faces the camera. */
import * as THREE from 'three';
import { BLUE } from './demolish.js';
import { mono } from './mono.js';
/* small: the phone's set of pictures, SMALL times the size (tools/pack.py). step: told how much has arrived, 0 to 1 */
export const PPM = 360, SMALL = .5625;
/* a file, asked for again if the line breaks, and not waited for longer than a minute at a time */
const pull = async (u, n = 0) => { try { const r = await fetch(u, { signal: AbortSignal.timeout?.(60000) }); if (!r.ok) throw Object.assign(Error('No ' + u), { none: r.status === 404 }); return await r.blob(); } catch (e) { if (e.none || n > 1) throw e; await new Promise(r => setTimeout(r, 600 * (n + 1))); return pull(u, n + 1); } };
export async function loadArt(id, base, small = false, step, late = false, fit = 1) {
  const j = JSON.parse(await (await pull(new URL(`${id}.json`, base))).text());
  if (small) { j.ppm *= SMALL; for (const s of j.spots) for (let i = 1; i < 7; i++) s[i] *= SMALL; }
  let n = 0; const got = await Promise.all(Array.from({ length: j.sheets }, async (_, k) => { const b = await pull(new URL(`${small ? 's/' : ''}${id}-${k}.webp`, base)), t = late ? b : await sheet(b, fit); step?.(++n / j.sheets); return t; })); if (late) j.packed = got; else j.tex = got;
  j.id = id; if (j.big) j.still = new URL(`${id}-big.webp`, base).href; return j;
}
/* A sheet goes to the graphics card once, while the bar is filling, and stays there. Drawing a man is then only a matter of pointing at another part of it.
   (It used to be painted on to a canvas and sent across again for every new picture, and the browser kept throwing the unpacked sheets away and unpacking them again in the middle of a fight.) */
export const GPU = { gl: null };
/* one number for every fighter at once. 0 as they are drawn, 1 white ink on black, 2 black ink on white: the instant of a very hard blow (engine/impact.js) */
export const SHOCK = { value: 0 };
/* fit: less than 1 and it is made that much smaller on the way in, for a phone with eight of them to hold. Everything is measured in the sheet's own pixels (userData), so nothing else has to know */
async function sheet(b, fit = 1) {
  let img, t, w = 0, h = 0; const O = { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' };
  if (fit < 1) try { img = await createImageBitmap(b, O); w = img.width; h = img.height; const q = await createImageBitmap(img, { ...O, resizeWidth: Math.round(w * fit), resizeHeight: Math.round(h * fit), resizeQuality: 'medium' }); img.close(); img = q; t = new THREE.Texture(img); } catch { img?.close?.(); img = t = null; w = h = 0; }
  if (!t) try { img = await createImageBitmap(b, O); t = new THREE.Texture(img); }
  catch { img = new Image(); img.src = URL.createObjectURL(b); await img.decode(); t = new THREE.Texture(img); t.premultiplyAlpha = true; }
  t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.userData = { w: w || img.width, h: h || img.height }; t.needsUpdate = true;
  await new Promise(q => setTimeout(q)); GPU.gl?.initTexture(t); if (img.close) img.close(); else URL.revokeObjectURL(img.src); return t;
}
export function drop(art) { art.tex?.forEach(t => t.dispose()); art.tex = art.opening = null; }
/* pictures only an ending uses: unpacked when somebody is out on his feet, and put away again for the next round. All of them at once is more than a laptop should have to hold */
export const unpack = art => art.tex || !art.packed ? null : art.opening ||= Promise.all(art.packed.map(b => sheet(b))).then(t => { if (art.opening) art.tex = t; else t.forEach(q => q.dispose()); }, () => { art.opening = null; });
/* one picture on a card of exactly its own size, feet at 0,0 */
const STRIPS = 14;
const pane = (shadow, part, name = 'part') => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, STRIPS, 1), new THREE.MeshBasicMaterial({ transparent: true, premultipliedAlpha: true, alphaTest: .02, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.castShadow = shadow;
  /* ink: 0 as he is drawn, 1 as a blueprint of himself */
  const u = m.material.userData.ink = { value: 0 };
  /* shade: painted over in one colour, by so much. rim: light along the edge on one side of him, + or - for which */
  /* skin: somebody whose skin changes colour (power.skin): that colour, and how much of it. Only skin is that much redder than it is green: clothes, hair and shoes stay as they are */
  const sk = m.material.userData.skin = { value: new THREE.Vector4(0, 0, 0, 0) };
  const sh = m.material.userData.shade = { value: new THREE.Vector4(0, 0, 0, 0) }, ri = m.material.userData.rim = { value: 0 }, rc = m.material.userData.rimc = { value: new THREE.Color(.42, .66, 1) };
  /* lost: how much of him has been deleted, 0 to 1, a block at a time, and a number that changes for the blocks to flicker by */
  const lo = m.material.userData.lost = { value: new THREE.Vector3(0, 0, 26) }; m.material.onBeforeCompile = s => { s.uniforms.lost = lo; s.uniforms.ink = u; s.uniforms.shade = sh; s.uniforms.rim = ri; s.uniforms.rimc = rc; s.uniforms.shock = SHOCK; s.uniforms.skin = sk; s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform float ink, rim, shock; uniform vec3 rimc; uniform vec4 shade, skin; uniform vec3 lost; float speck(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); } ${BLUE}\nvoid main() {`).replace('#include <map_fragment>', '#include <map_fragment>\n if (skin.a > .001) { vec3 c = diffuseColor.rgb / max(diffuseColor.a, .02); float q = smoothstep(1.42, 1.85, c.r / max(c.g, .004)) * smoothstep(.02, .06, c.r - c.g); diffuseColor.rgb = mix(diffuseColor.rgb, skin.rgb * (c.r * 1.05 + .02) * diffuseColor.a, q * skin.a); } if (ink > .001) diffuseColor.rgb = mix(diffuseColor.rgb, blueprint(map, vMapUv, vec2(1.6)/vec2(textureSize(map,0)))*diffuseColor.a, ink); diffuseColor.rgb = mix(diffuseColor.rgb, shade.rgb * diffuseColor.a, shade.a); if (abs(rim) > .001) { vec2 px = 1. / vec2(textureSize(map, 0)); float e = clamp(diffuseColor.a - texture2D(map, vMapUv + vec2(4.5 * sign(rim), -3.) * px).a, 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb, rimc * diffuseColor.a, e * abs(rim)); } if (shock > .5) { vec2 px = 1. / vec2(textureSize(map, 0)); vec3 c = diffuseColor.rgb / max(diffuseColor.a, .02); float l = pow(dot(c, vec3(.3, .59, .11)), .45), n = speck(floor(vMapUv / px / vec2(2., 9.))), k = smoothstep(.5, .56, l + (n - .5) * .34), e = 1. - texture2D(map, vMapUv + vec2(5., 0.) * px).a * texture2D(map, vMapUv - vec2(5., 0.) * px).a * texture2D(map, vMapUv + vec2(0., 5.) * px).a * texture2D(map, vMapUv - vec2(0., 5.) * px).a; k = max(k, e); if (shock > 1.5) k = 1. - k; diffuseColor.rgb = vec3(k) * diffuseColor.a; } if (lost.x > .001) { vec2 b = floor(vMapUv * vec2(textureSize(map, 0)) / lost.z); float q = speck(b), f = speck(b + lost.y); if (q < lost.x - .1) discard; if (q < lost.x) { diffuseColor.rgb = f < .34 ? vec3(1., .03, .62) : f < .67 ? vec3(0., .8, 1.) : f < .85 ? vec3(1.) : vec3(0.); diffuseColor.rgb *= diffuseColor.a; } }'); if (part) part(s); }; if (part) m.material.customProgramCacheKey = () => name; return m;      // alphaTest: his shadow is cut to his shape, not to the card's
};
/* hang: a man lying across somebody's hands is held in the middle, and the rest of him gives. How far, in metres at an arm's length */
/* an ending's sheets are thrown away with the round and unpacked afresh for the next one, so the same picture can be on another sheet by then. Whoever still holds the old one draws nothing */
const stale = (m, art, n) => m.material.map !== art.tex[art.spots[n][0]];
function paint(m, art, n, hang = 0) {
  const [a, x, y, w, h, ox, oy] = art.spots[n], t = art.tex[a], p = art.ppm, { w: W, h: H } = t.userData, P = m.geometry.attributes.position, U = m.geometry.attributes.uv, l = ox / p, r = (ox + w) / p, u = -oy / p, d = -(oy + h) / p;
  for (let i = 0; i <= STRIPS; i++) { const k = i / STRIPS, X = l + (r - l) * k, q = hang ? hang * Math.max(0, Math.abs(X) - .16) ** 1.5 * (X < 0 ? 1.15 : .85) : 0, j = i + STRIPS + 1, v = (x + w * k) / W, c = X * (1 - Math.abs(q) * .12); P.setXY(i, c, u - q); P.setXY(j, c, d - q); U.setXY(i, v, y / H); U.setXY(j, v, (y + h) / H); } P.needsUpdate = U.needsUpdate = true;
  const was = !!m.material.map; m.material.map = t; if (!was) m.material.needsUpdate = true;
  return { x: (ox + w / 2) / p, w: w / p, up: Math.max(0, -(oy + h) / p), top: -oy / p };
}
const A = new THREE.Matrix4(), TINT = new THREE.Color();
export class Card {
  constructor(scene) {
    this.m = pane(true); this.mat = this.m.material; this.old = pane(false); this.old.visible = false; this.m.add(this.old); this.m.visible = false; scene.add(this.m); this.key = this.was = '';
    const s = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), r = q.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(8,6,14,.62)'); r.addColorStop(.6, 'rgba(8,6,14,.3)'); r.addColorStop(1, 'rgba(8,6,14,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128);
    this.sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mono(new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(s), transparent: true, depthWrite: false }))); this.sh.position.y = .012; this.sh.visible = false; scene.add(this.sh);
  }
  /* n: which picture. from: the one it is leaving, still faintly there for a moment, so a change of move reads as movement */
  show(art, n, from, faint = 0, other = art, hang = 0) {
    const k = art.id + ':' + n + (hang ? ':' + hang.toFixed(3) : ''); if (k !== this.key || stale(this.m, art, n)) { this.key = k; this.box = paint(this.m, art, n, hang); }
    const o = this.old; o.visible = faint > 0 && from !== undefined; if (o.visible) { const q = other.id + ':' + from; if (q !== this.was || stale(o, other, from)) { this.was = q; paint(o, other, from); } o.material.opacity = faint; o.material.color.copy(this.mat.color); }
  }
  /* how much of his other colour he has on, and how much bigger he is with it. W: his power */
  tone(k, W) { this.grow = 1 + ((W?.grow || 1) - 1) * k; for (const m of [this.m, this.old]) { const s = m.material.userData.skin.value; if (W?.skin && k) { TINT.set(W.skin); s.set(TINT.r, TINT.g, TINT.b, k); } else s.w = 0; } }
  /* k: how much of him is gone. n: changes when the blocks should flicker (engine/hack.js). ppm: his art's, so a block is the same size on a phone */
  lose(k, n = 0, ppm = PPM) { this.mat.userData.lost.value.set(k, n, Math.max(4, 26 * ppm / PPM)); this.m.castShadow = k < .5; }
  /* upside down underneath him, for water. The same picture and the same material: engine/worlds.js draws the water over it */
  mirror(on) {
    if (!on) { if (this.mir) this.mir.visible = false; return; } const m = this.m; if (!this.mir) { this.mir = new THREE.Mesh(m.geometry, m.material); this.mir.frustumCulled = false; this.mir.matrixAutoUpdate = false; this.mir.renderOrder = -.3; m.parent.add(this.mir); }
    this.mir.visible = m.visible; if (m.visible) { if (m.matrixAutoUpdate) m.updateMatrix(); this.mir.matrix.makeScale(1, -1, 1).multiply(m.matrix); this.mir.matrixWorldNeedsUpdate = true; }
  }
  /* before the first fight, so nothing is built while it is going on */
  forget() { this.key = this.was = ''; }
  /* in another man's hands: turned and moved round the point he is held by. x: the thrower's feet. d: which way the thrower faces. o: from grip.js */
  held(x, z, ry, d, o, side, jx = 0, by = 1) {      // by: how big the thrower is just now
    const m = this.m, M = m.matrix; m.visible = true; m.matrixAutoUpdate = false; M.makeTranslation(x + jx, 0, z).multiply(A.makeRotationY(ry)).multiply(A.makeScale(d, 1, 1)).multiply(A.makeTranslation(o.x * by + (o.slip || 0), o.up * by, 0)).multiply(A.makeScale(o.q, 1, 1)).multiply(A.makeRotationZ(o.r)).multiply(A.makeScale(-1, 1, 1)).multiply(A.makeTranslation(-o.pin[0], -o.pin[1], 0)).multiply(A.makeScale(side, 1, 1)); m.matrixWorldNeedsUpdate = true;
    const w = o.to - o.from, f = Math.max(.35, 1 - o.low * .9); this.sh.visible = true; this.sh.position.set(x + d * ((o.from + o.to) / 2 + (o.slip || 0)), .012, z); this.sh.scale.set(w * 1.05 * f, 1, .62 * f); this.sh.material.opacity = f;
  }
  at(x, z, ry, on = true, jx = 0, flip = false, up = 0, lean = 0) { this.m.visible = this.sh.visible = on; if (!on) return; this.m.matrixAutoUpdate = true; this.m.position.set(x + jx, up, z); this.m.rotation.y = ry; this.m.rotation.z = flip ? -lean : lean; { const g = this.grow || 1; this.m.scale.set(flip ? -g : g, g, 1); } this.old.renderOrder = this.m.renderOrder - .5; const b = this.box; if (b) { this.sh.position.set(x + (flip ? -b.x : b.x), .012, z); const f = Math.max(.35, 1 - (b.up + up) * .9); if (up < -.5) this.sh.visible = false; this.sh.scale.set(b.w * 1.05 * f, 1, .62 * f); this.sh.material.opacity = f; } }
}
/* What of the thrower comes in front of the man he holds: the same picture again, cut to his arms */
const LINES = 8;
export class Front {
  constructor(scene) {
    const l = this.l = { value: Array.from({ length: LINES }, () => new THREE.Vector4()) }, r = this.r = { value: new Float32Array(LINES) };
    this.m = pane(false, s => { s.uniforms.lines = l; s.uniforms.radii = r; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vArm;\nvoid main() { vArm = position.xy;'); s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform vec4 lines[${LINES}]; uniform float radii[${LINES}]; varying vec2 vArm;\nvoid main() {`).replace('#include <map_fragment>', `#include <map_fragment>\n float arm = 0.; for (int i = 0; i < ${LINES}; i++) { if (radii[i] <= 0.) continue; vec2 a = lines[i].xy, b = lines[i].zw - a, q = vArm - a; arm = max(arm, 1. - smoothstep(radii[i] - .025, radii[i] + .005, length(q - b * clamp(dot(q, b) / max(dot(b, b), 1e-5), 0., 1.)))); } diffuseColor *= arm;`); });
    this.m.renderOrder = 3; this.m.visible = false; scene.add(this.m); this.key = '';
  }
  forget() { this.key = ''; }
  /* like: the card he is on. lines: see grip.js */
  show(art, n, like, lines) {
    this.m.visible = !!lines.length; if (!lines.length) return; const k = art.id + ':' + n, s = art.side || 1; if (k !== this.key || stale(this.m, art, n)) { this.key = k; paint(this.m, art, n); }
    for (let i = 0; i < LINES; i++) { const q = lines[i]; this.r.value[i] = q ? q[4] : 0; if (q) this.l.value[i].set(q[0] * s, q[1], q[2] * s, q[3]); }
    this.m.position.copy(like.m.position); this.m.position.z += .02; this.m.rotation.copy(like.m.rotation); this.m.scale.copy(like.m.scale); this.m.material.color.copy(like.mat.color); this.m.material.userData.skin.value.copy(like.mat.userData.skin.value);
  }
}
/* the large still drawing, for close-ups */
export class Still {
  constructor(scene, art) {
    const b = art.big, t = new THREE.TextureLoader().load(art.still, () => { GPU.gl?.initTexture(t); this.ready = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.premultiplyAlpha = true;
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(b.w, b.h).translate(b.x + b.w / 2, b.top - b.h / 2, 0), new THREE.MeshBasicMaterial({ map: t, transparent: true, premultipliedAlpha: true, depthWrite: false, fog: false, side: THREE.DoubleSide })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 3; scene.add(this.m);
  }
  /* breath: he is standing still, not frozen */
  at(x, z, ry, on, flip, up = 0, breath = 0) { this.m.visible = on; if (!on) return; this.m.position.set(x, up, z); this.m.rotation.y = ry; this.m.scale.set(flip ? -1 : 1, 1 + breath, 1); }
}
