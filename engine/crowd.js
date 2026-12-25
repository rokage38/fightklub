/* The people watching: nobody in particular, painted here as plain figures in the colours of the place. They sway, and throw their arms up when it gets good. Who stands where is in world/world.js. */
import * as THREE from 'three';
import { PLACES } from '../world/world.js';
import { textTex, rng } from './kit.js';
import { mono } from './mono.js';
const LOOKS = 6, W = 256, H = 512;
/* one picture: every figure twice, arms down above and arms up below. White, so each can be given its own colour; the shade is what is darker than white */
const sheet = () => textTex(W * LOOKS, H * 2, g => {
  const r = rng(31), limb = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  for (let i = 0; i < LOOKS; i++) {
    const wide = 40 + r() * 14, hair = i % 3, top = 118 + r() * 16, skin = '#d9d9d9', dark = '#8f8f8f', light = '#fff';
    for (const up of [0, 1]) {
      g.save(); g.translate(i * W + W / 2, up * H);
      for (const line of [1, 0]) {      // the outline first, then the figure on top of it
        const c = v => line ? '#1c1c1c' : v, o = line * 10; for (const s of [-1, 1]) limb([[s * 17, 300], [s * 21, 400], [s * 22, H - 27]], 32 + o, c(dark)); limb([[-wide + 26, 188], [wide - 26, 188]], 56 + o, c(light)); limb([[0, 200], [0, 292]], 66 + o, c(light));
        for (const s of [-1, 1]) { const a = up ? [[s * wide, 186], [s * (wide + 26), 128], [s * (wide + 16 + i * 2), 62]] : i % 2 ? [[s * wide, 186], [s * (wide + 14), 250], [s * 14, 262]] : [[s * wide, 186], [s * (wide + 10), 252], [s * (wide + 6), 312]]; limb(a, 23 + o, c(light)); limb([a[2], a[2]], 27 + o, c(skin)); }
        g.fillStyle = c(skin); g.beginPath(); g.ellipse(0, top, 26 + o / 2, 32 + o / 2, 0, 0, 7); g.fill(); limb([[0, top + 24], [0, top + 40]], 22 + o, c(skin));
        g.fillStyle = c('#4a4a4a'); g.beginPath(); if (hair === 0) g.ellipse(0, top - 12, 29 + o / 2, 25 + o / 2, 0, Math.PI, 0); else if (hair === 1) { g.ellipse(0, top - 14, 34 + o / 2, 28 + o / 2, 0, Math.PI * .95, .05 * Math.PI); } else { g.ellipse(0, top - 10, 31 + o / 2, 28 + o / 2, 0, Math.PI, 0); g.rect(-31 - o / 2, top - 12, 12, 44); g.rect(19 + o / 2, top - 12, 12, 44); } g.fill();
      }
      g.restore();
    }
  }
});
export function buildCrowd(scene) {
  const G = new THREE.Group(); G.userData.arena = true; scene.add(G); let map, all = [];
  const cut = (i, up) => { const g = new THREE.PlaneGeometry(.92, 1.84).translate(0, .92, 0), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, (i + u.getX(k)) / LOOKS, (u.getY(k) + (up ? 0 : 1)) / 2); return g; }, cuts = [];
  return {
    ready: Promise.resolve(true),
    go(id) {
      map ||= sheet(); for (const a of all) { a.m.material.dispose(); G.remove(a.m); } const P = PLACES.find(p => p.id === id).crowd, r = rng(77); all = [];
      (P?.at || []).forEach(([x, y, z], n) => { const i = (n * 5 + 1) % LOOKS, k = P.colours[n % P.colours.length], pair = cuts[i] ||= [cut(i, 0), cut(i, 1)], m = new THREE.Mesh(pair[0], mono(new THREE.MeshBasicMaterial({ map, color: k, transparent: true, alphaTest: .4 }))); m.position.set(x + (r() - .5) * .3, y, z + (r() - .5) * .25); m.renderOrder = -1; G.add(m); all.push({ m, pair, x: m.position.x, y, s: (.9 + r() * .14) * (r() < .5 ? -1 : 1), ph: r() * 7, e: .6 + r() * .7, till: 0, up: 0, pop: 0 }); });
    },
    /* hype: 0 quiet to 1 roaring. Each of them makes up their own mind when to jump up, and for how long */
    update(t, hype, cam, aim) {
      const face = Math.atan2(cam.position.x - aim.x, cam.position.z - aim.z) * .8;
      for (const a of all) {
        if (t > a.till) { const up = hype > .3 && Math.sin(a.ph * 91.7 + Math.floor(t / 40)) * .5 + .5 < (hype - .25) * 1.25 ? 1 : 0; if (up !== a.up) { a.up = up; a.pop = 1; a.m.geometry = a.pair[up]; } a.till = t + (up ? 70 : 24) + a.e * 40; }
        const j = a.up ? Math.abs(Math.sin(t * .13 * a.e + a.ph)) : 0, k = Math.abs(a.s); a.pop *= .86; a.m.position.y = a.y + j * j * (.03 + hype * .1); a.m.rotation.set(0, face, (a.up ? .035 : .014) * Math.sin(t * (a.up ? .1 : .022) * a.e + a.ph * 2)); a.m.scale.set(a.s * (1 + a.pop * .05), k * (1 + Math.sin(t * .045 * a.e + a.ph) * .005 - a.pop * .06), 1);
      }
    },
  };
}
