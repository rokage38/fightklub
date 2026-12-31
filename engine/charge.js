/* The face-off without any cards (the rules are in steal.js, and nothing here changes one): the two of them are thrown apart and come at each other in slow motion, low, one arm back, in a pose that could still become a blow, a throw or a guard. Whatever is picked grows out of that very pose, and the fight carries on from the picture it ends on.
   One against one it is cut like a film: they jump apart in the street, then the screen is split and each of them comes running at you out of his own world, then one arm is back and it could still be anything. A hit that gets through is the filmed one. A throw, a guard and whoever has never been filmed are the drawn pictures, big, in front of that same world (Sky).
   The normal one since 31 December (data-charge on body in index.html). ?oldsteal on the address: the old one, with cards.
   The pictures (art/charge, tools/slowmo.py) are the ones that lie between the pictures he already has, so it really is slow and not a row of stills. Until they are here he stands behind his guard, as he did.
   It only reads the fight. Where the two of them stand in it does not move: how far apart they are drawn is made up here */
import * as THREE from 'three';
import { FaceOff, WORD, OVER, icon } from './faceoff.js';
import { WORLDS } from '../world/worlds.js';
import { FILMED, story } from './scenes.js';
import { LEN, LEN8, SHOW, SHOW8 } from './steal.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, soft = k => k * k * (3 - 2 * k);
const APART = 1.2, NEAR = .5, BACK = 13, QUICK = 11;      // metres each of them is moved out: at first, and when they are about to meet. Ticks: to get out there, and through what is left of the run once both have picked
/* POSE: made for this and nothing else (filmed, tools/pose-film.py, or one still moved like a puppet, tools/pose-puppet.py): one pose, and out of it all three. There is no run before it: another drawing of the same face next to this one shows. SLOW: ticks the pose takes. OUT: ticks each of them has his own half for once both have picked. WIDE: how long the one who wins it takes to fill the screen. MEET: when it lands. OVERLAP: the film stays up this much longer at most, the fight itself ends it when the blow is there (on). CLOSE: drawn further away than the others */
const OUT = 8, WIDE = 12, MEET = 24, OVERLAP = 24, SLOW = 126, CLOSE = { ro: 1.12 };
/* OTHER: who has a second set of these, for while his power is on (part x): Pun, green. Which one it is, is settled when the screen splits and stays so to the end of it */
/* CUT: ticks in the street before the screen splits. RUN: how long they run at you, WIND: how long the arm takes to go back; after that it only creeps, for as long as it takes. ARM: the filmed punch */
const CUT = 20, RUN = 60, WIND = 74, ARM = 22, LONG = 1200, REEL = new Set(['ro', 'pun', 'gus', 'yas', 'aram', 'bk', 'hass', 'ahmz', 'scribz']), POSE = new Set(['ro', 'aram', 'pun', 'gus', 'yas', 'bk', 'hass', 'ahmz', 'scribz', 'mo', 'wishah', 'aliab']), OTHER = new Set(['pun']), calm = matchMedia('(prefers-reduced-motion:reduce)');
/* behind the drawn ones: the colours of where each of them is from, torn sideways by how fast they come. on: 0 to 1. cut: where the two worlds meet, 0 left to 1 right */
class Sky {
  constructor(scene) {
    const c = () => ({ value: new THREE.Color() }), u = this.u = { on: { value: 0 }, cut: { value: .5 }, t: { value: 0 }, wide: { value: 1.7 } }; for (const k of ['a', 'b']) for (let i = 0; i < 6; i++) u[k + i] = c();
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `precision highp float; varying vec2 v; uniform float on, cut, t, wide; ${['a', 'b'].map(k => `uniform vec3 ${[0, 1, 2, 3, 4, 5].map(i => k + i).join()};`).join('')}
float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
vec3 world(vec2 p, float d, vec3 top, vec3 mid, vec3 low, vec3 g0, vec3 g1, vec3 lit) {
  float x = p.x * wide * d - t, y = p.y - .3, c = n(vec2(x * .9, p.y * 9.)) * .6 + n(vec2(x * 2.3, p.y * 27.)) * .4; vec3 q = mix(low, mid, smoothstep(0., .3, y + c * .12)); q = mix(q, top, smoothstep(.25, .72, y + (c - .5) * .3));
  q = mix(q, low, .75 * smoothstep(.56, .66, c) * smoothstep(.02, .2, y)); q = mix(q, top * .6, .8 * smoothstep(.0, .03, .11 * n(vec2(x * 1.6, 3.)) + .05 * n(vec2(x * 5., 9.)) - y));
  float f = max(.02, .32 - p.y), z = n(vec2(x * .7, 30. * log(f))) * .6 + n(vec2(x * 1.9, 74. * log(f))) * .4; if (y < 0.) { q = mix(g0, g1, smoothstep(.3, .7, z)); q = mix(q, lit, .7 * smoothstep(.72, .78, z)); }
  float s = n(vec2(x * .45, p.y * 130.)); return mix(q, lit, .55 * smoothstep(.86, .94, s)); }
void main() { float e = v.x + (v.y - .5) * .12 - cut, k = smoothstep(-.002, .002, e); vec3 c = mix(world(v, 1., a0, a1, a2, a3, a4, a5), world(v, -1., b0, b1, b2, b3, b4, b5), k); c = mix(c, vec3(.93, .91, .87), smoothstep(.006, .004, abs(e))); vec2 q = v - .5; gl_FragColor = vec4(c * (1. - .9 * dot(q, q)), on);
#include <colorspace_fragment>
}` })); this.m.frustumCulled = false; this.m.renderOrder = .95; this.m.visible = false; scene.add(this.m);
  }
  of(ids, colour) { ids.forEach((id, i) => { const W = WORLDS[id], K = 'ab'[i], c = new THREE.Color(colour(id)), dark = q => c.clone().multiplyScalar(q); [W?.sky[0] ?? dark(.08), W?.sky[1] ?? dark(.3), W?.sky[2] ?? c, W?.ground[0] ?? dark(.06), W?.ground[1] ?? dark(.2), W?.sunc ?? '#ffffff'].forEach((q, j) => this.u[K + j].value.set(q)); }); }
}
export class ChargeOff extends FaceOff {
  /* and: scene, art, loadArt(path), Z, tall(), fx, snd, guarded(f) somebody ran on to his guard, landed(f) his blow is there */
  constructor(G) { super(G); this.plain = 1; this.run = {}; this.after = null; this.k = 0; this.sky = new Sky(G.scene); this.lines(); }
  /* the ones in this fight, and nobody else's: they are large */
  load(ids, many) { if (!many) { if (ids.every(id => POSE.has(id))) { this.G.cine.warm(ids, 'p'); this.G.cine.warm(ids.filter(id => OTHER.has(id)), 'x'); } else this.G.cine.warm(ids.filter(id => REEL.has(id)), 'c'); } for (const id in this.run) if (!ids.includes(id)) { this.run[id].then(a => a?.tex?.forEach(t => t.dispose())); delete this.run[id]; } for (const id of ids) this.run[id] ||= this.G.loadArt(`charge/${id}`, many).then(a => { if (this.run[id]) this.run[id].art = a; return a; }, () => null); }
  /* ---- the picture ---- */
  now(s, f) { const P = s.face || f.lock; return P && (P.by === f.i || P.of === f.i) ? P : null; }
  /* 0 to 1, how far into the run, and then 0 to 1 how far into what was picked. Nothing of a pick is ever drawn before it is certain online too */
  when(s, P, acc) {
    const len = s.rumble ? LEN8 : LEN, end = P.done + (s.rumble ? SHOW8 : SHOW), t = Math.min(P.t + acc, P.done ? end : len), run = t => 1 - (1 - cl((t - BACK * .6) / (len - BACK), 0, 1)) ** 1.55; if (this.said?.at !== P.at) return { t, run: run(P.done && !this.said ? P.done + (t - P.done) * .2 : t), out: 0 };
    const S = this.said, a = S.t, r = run(a), q = cl((t - a) / QUICK, 0, 1), out = cl((t - a - QUICK) / Math.max(8, end - a - QUICK), 0, 1); return { t, run: mix(r, 1, soft(q)), from: r, q, out };
  }
  far(s, P, w) {
    if (!s.rumble && this.G.tall() <= 1.5 && w.t >= CUT) { const r = mix(.56, .3, w.run); return w.out ? r * (1 - w.out ** 1.25) : r; } const wide = s.rumble ? .55 : this.G.tall() > 1.5 ? .42 : 1, a = APART * wide, b = NEAR * wide; if (w.t < BACK) return a * (1 - (1 - w.t / BACK) ** 3); const r = mix(a, b, w.run); return w.out ? r * (1 - w.out ** 1.25) : r;
  }
  /* what to draw of f instead of what the fight says, or nothing: { A, n, from, faint, dx, lean } */
  pose(f, s, acc) {
    const P = this.now(s, f), A = this.run[f.id]?.art; if (!P) return this.on(f, s); const w = this.when(s, P, acc), dx = -f.d * this.far(s, P, w), back = w.t < BACK ? Math.sin(w.t / BACK * Math.PI) * .16 * f.d : 0; if (!A) return { dx, lean: back };
    const k = w.out > 0 && this.said.pick[P.by === f.i ? 0 : 1], L = k ? A.moves[k] : A.moves.charge, at = k ? (1 - (1 - w.out) ** 1.9) * L.length : w.run * (L.length - 1), i = Math.floor(at), q = at - i, pic = i => i < 0 ? A.moves.charge.at(-1) : L[Math.min(L.length - 1, i)], n = k ? i : i + 1;
    /* the last part is quick enough to need no blending, and two heads would show */ return { A, n: pic(n), from: pic(n - 1), faint: k || q > .97 ? 0 : 1 - q, dx, lean: back - (k ? 0 : f.d * .05 * w.run) };
  }
  /* it is over and the blow is on its way: he stays in the picture the charge ended on until the fight has caught up with it */
  on(f, s) {
    const a = this.after; if (!a || a.i !== f.i) return null; const A = this.G.art[f.id], M = A.moves, m = s.m(f); if (s.t - a.t > 40) { this.cutaway(); return this.after = null; }
    if (a.k === 'H' && f.mv === 'cross' && f.p < m.hit[0]) return { n: m.f[m.hit[0] - 1] }; if (a.k === 'G' && /^toss/.test(f.mv) && f.p < this.reach(f.id)) return { n: m.f[this.reach(f.id)] }; if (a.k === 'B' && f.mv === 'idle' && f.since < 14) return { n: M.block.f[M.block.hold] }; if (a.k === 'H' && f.mv === 'cross') this.G.landed(f); this.cutaway(); this.after = null; return null;
  }
  reach(id) { return this.run[id]?.art?.reach || 0; }
  /* ---- the film ---- */
  /* each on his own half. If only one of them was ever filmed the other half is left open, and there the drawn one is seen. Upright there is no such half, so it is both or nobody */
  set(f) { return f.pow > 0 && this.G.cine.has(f.id, 'x', 'pose') && this.G.cine.has(f.id, 'x', 'T') ? 'x' : 'p'; }
  film(s, P) {
    this.parts = this.sides.map(i => this.set(s.f[i])); const { cine } = this.G, L = this.sides.map(i => s.f[i].id), ready = L.every(id => cine.has(id, 'p', 'pose') && cine.has(id, 'p', 'B')), has = L.map(id => ready || cine.has(id, 'c', 'run')); if (!has.some(Boolean) || !has.every(Boolean) && innerHeight >= innerWidth) return; const cuts = [], both = has[0] && has[1]; this.posed = ready; if (this.posed) { L.forEach((id, i) => cuts.push({ id, part: this.parts[i], shot: 'pose', for: LONG, side: i ? 'r' : 'l', flip: i, push: 0, ...i ? { with: 1 } : null, time: [[0, 0], [SLOW / LONG, 1], [1, 1]], look: [[0, 1, .5, .5], [SLOW / LONG, 1.07, .5, .47], [3 * SLOW / LONG, 1.12, .5, .46], [1, 1.14, .5, .46]].map(([u, z, ...q]) => [u, z * (CLOSE[id] || 1), ...q]) })); this.reel = cine.play(cuts) ? 1 : 0; return; }
    for (const [shot, n, o] of [['run', RUN, { time: [[0, 0], [1, 1]], look: [[0, 1.02, .5, .46], [1, 1.22, .5, .4]] }], ['wind', LONG, { time: [[0, 0], [WIND / LONG, 1], [1, 1]], look: [[0, 1.02, .5, .5], [WIND / LONG, 1.16, .5, .46], [3 * WIND / LONG, 1.26, .5, .44], [1, 1.3, .5, .44]] }]]) L.forEach((id, i) => { if (has[i]) cuts.push({ id, part: 'c', shot, for: n, side: i ? 'r' : 'l', flip: i, push: 0, ...i && both ? { with: 1 } : null, ...o }); });
    this.reel = cine.play(cuts) ? 1 : 0;
  }
  /* both have picked, and both do it, out of the pose they are in, each on his own half and landing at the same moment. Then the one who wins it takes the whole screen, still in the same shot. left: ticks until the fight has it land */
  act(s, S, left) {
    const { cine } = this.G, at = i => S.pick[i === S.e.by ? 0 : 1], cuts = [], win = S.w, all = Math.round(left); for (const i of [...this.sides].sort((a, b) => (a === win) - (b === win))) {
      const k = at(i), id = s.f[i].id, n = this.sides.indexOf(i), z = 1.08 * (CLOSE[id] || 1); if (!k) continue;
      const part = this.parts[n], u = cine.key(id, part, k), won = i === win, face = won && k === 'H' ? this.face(s, i) : null, len = face ? Math.max(MEET + 10, all - 26) : all, more = won && !face && k !== 'B' ? OVERLAP : 0, T = len + more, at0 = t => Math.min(1, t / T);
      cuts.push({ id, part, shot: k, for: T, side: n ? 'r' : 'l', flip: n, push: 0, ...cuts.length ? { with: 1 } : null, ...won ? { open: WIDE, wait: OUT, heard: 'pose' + k } : null, time: [[0, 0], [at0(MEET), u], [at0(len + (more && 14)), 1], [1, 1]], look: [[0, z, .5, .47], [at0(MEET), 1.02, .5, .5], [1, 1.06, .5, .5]], quake: [[0, 0], [at0(MEET - 1), 0], [at0(MEET), won ? .02 : .008], [at0(MEET + 14), 0]], ...won ? { blur: [[0, 0], [at0(MEET - 5), 0], [at0(MEET), .02], [at0(MEET + 8), 0]] } : null });
      if (face) cuts.push({ ...face, look: face.shot === 'T' ? [[0, 1.04, .5, .5], [1, 1, .5, .5]] : [[0, 1, .5, .3], [1, 1.05, .5, .3]], for: all - len + OVERLAP, at0: len });
    }
    return !!cuts.length && cine.add(cuts);
  }
  /* the face of whoever takes it */
  face(s, w) { const l = this.sides.find(i => i !== w), a = s.f[w].id, b = s.f[l].id; if (this.G.cine.has(b, 'p', 'T')) return { id: b, part: this.parts[this.sides.indexOf(l)], shot: 'T', flip: this.sides.indexOf(l), push: 0, heard: 'poseT', time: [[0, 0], [.66, 1], [1, 1]], quake: [[0, .03], [.4, 0]] }; return FILMED.has(b) && story(a, b, 0, WORLDS[a]?.tint).find(c => c.shot === 'hit' && this.G.cine.has(c.id, c.part, c.shot)) || null; }
  /* a hit got through: the arm, and the other one's face. for: from now until the fight has it land */
  strike(s, w, l, left) {
    const { cine } = this.G, a = s.f[w].id, b = s.f[l].id, L = !FILMED.has(b) || a === 'mo' || !FILMED.has(a) ? [] : story(a, b, 0, WORLDS[a]?.tint).filter(c => c.shot === 'fist' || c.shot === 'hit' && a !== 'gus'); if (!L.length || !L.every(c => cine.has(c.id, c.part, c.shot))) return this.cutaway();
    if (L[1]) { L[0].for = ARM; L[1].for = Math.max(18, left - ARM) + 8; } this.cutaway(); this.reel = cine.play(L) ? 2 : 0;
  }
  cutaway() { if (this.reel && this.G.cine.on) this.G.cine.stop(); this.reel = 0; }
  /* streaks of light behind them, going the other way from each */
  lines() {
    const N = this.N = 44, m = this.st = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }), N); m.frustumCulled = false; m.renderOrder = 1.4; m.visible = false; this.G.scene.add(m);
    this.sp = Array.from({ length: N }, (_, i) => ({ s: i & 1 ? 1 : -1, x: Math.random() * 4.5, y: .08 + Math.random() ** 1.3 * 2.7, w: .35 + Math.random() * 1.5, h: .004 + Math.random() ** 3 * .022, v: .5 + Math.random() * 1.6 }));
  }
  light(s, dt) {
    const F = s && !s.rumble && s.face, S = this.sky, U = S.u; if (F && this.sides && F.t >= CUT) {
      if (S.at !== F.at) { S.at = F.at; S.of(this.sides.map(i => s.f[i].id), this.G.colour); U.cut.value = .5; U.t.value = 0; if (!this.said) this.film(s, F); } U.on.value = 1; U.wide.value = innerWidth / innerHeight; const said = this.said?.at === F.at, w = said ? this.said.w : -1; U.t.value += dt * (calm.matches ? .002 : said ? .06 : .014); U.cut.value += ((w < 0 ? .5 : w === this.sides[0] ? 1.15 : -.15) - U.cut.value) * (1 - Math.pow(.84, dt));
    } else U.on.value = F ? 0 : Math.max(0, U.on.value - dt / 7); S.m.visible = U.on.value > 0;
    const P = s && s.face, m = this.st, k = this.k += ((P ? 1 : 0) - this.k) * (1 - Math.pow(P ? .86 : .7, dt)); m.visible = k > .02; if (!m.visible) return; if (P && this.hue !== P.at) { this.hue = P.at; const c = new THREE.Color(), [a, b] = this.sides || [P.by, P.of]; this.sp.forEach((q, i) => m.setColorAt(i, c.set(this.G.colour(s.f[q.s < 0 ? a : b].id)).lerp(new THREE.Color('#fff'), .35))); m.instanceColor.needsUpdate = true; }
    m.material.opacity = k * .5; const v = P ? this.said?.at === P.at ? 1.5 : P.t < BACK ? 5 : .7 : 3, M = this.mx ||= new THREE.Matrix4(), mid = this.mid || 0; this.sp.forEach((q, i) => { q.x += q.v * v * dt / 60; if (q.x > 4.6) q.x = .1; m.setMatrixAt(i, M.makeScale(q.w * (.4 + v * .5), q.h, 1).setPosition(mid + q.s * (q.x + .25), q.y, this.G.Z - .35)); }); m.instanceMatrix.needsUpdate = true;
  }
  /* the camera: low, coming in with them, and round a little. C: main.js's own, left where the fight can take it back without a jump */
  camera(s, cam, C, aim, acc, dt, shake) {
    const P = s?.face; if (!P) { this.cam = 0; return false; } const w = this.when(s, P, acc), [a, b] = [s.f[P.by], s.f[P.of]], mid = this.mid = (a.x + b.x) / 2, sep = Math.abs(a.x - b.x) + 2 * this.far(s, P, w), view = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect, high = this.G.tall() > 1.5, film = !high && w.t >= CUT, need = film ? Math.max(2.15, sep + mix(1.05, 1.15, w.run)) / view : Math.max(high ? 0 : mix(3.9, 3.35, w.run), (sep + (high ? .95 : 1.7)) / view), jump = film && this.cam !== 2, e = this.cam && !jump ? 1 - Math.pow(.8, dt) : 1; if (!this.cam) { this.p0 = cam.position.clone(); this.a0 = aim.clone(); } this.cam = film ? 2 : 1;
    const go = w.run + w.out * .5; C.x += (mid - C.x) * e; C.d += (need - C.d) * (need > C.d ? 1 : e); C.y += ((film ? Math.max(this.G.art[a.id].tall || 1.8, this.G.art[b.id].tall || 1.8) - need * Math.tan(cam.fov * Math.PI / 360) * .72 : mix(high ? .68 : .98, high ? .8 : 1.12, w.run)) - C.y) * e; const j = () => (Math.random() - .5) * shake, side = (a.x < b.x ? 1 : -1) * mix(.75, -.45, go / 1.5) * (high ? .5 : film ? .4 : 1), tilt = mix(-.035, .03, go / 1.5) * (film ? 1.8 : 1); cam.up.set(Math.sin(tilt), Math.cos(tilt), 0); cam.position.set(C.x + side + j(), (film ? mix(.7, 1.05, go / 1.5) : mix(.42, .8, go / 1.5)) + j(), this.G.Z + C.d); aim.set(C.x, C.y, this.G.Z); { const k = 1 - (1 - cl(w.t / 12, 0, 1)) ** 2; cam.position.lerpVectors(this.p0, cam.position.clone(), k); aim.lerpVectors(this.a0, aim.clone(), k); } cam.lookAt(aim); return true;
  }
  /* ---- the words ---- */
  open(s, P, me, two, none) { super.open(s, P, me, two, none); this.box.classList.add('ch'); this.said = null; this.after = null; }
  /* both picks. The two of them do it now, so all it has to say is who is doing what */
  reveal(s, e, none, me) {
    if (!this.P || this.P.by !== e.by) return; const at = i => e.pick[i === e.by ? 0 : 1], w = e.w > 0 ? e.by : e.w < 0 ? e.of : -1; this.said = { at: this.P.at, t: Math.max(this.P.t, this.P.done), pick: e.pick, w, k: w < 0 ? '' : at(w), e, none, me };
    this.q('.fr').innerHTML = this.sides.map((i, n) => `<div class="pk ${n ? 'r' : 'l'}">${at(i) ? icon(at(i)) + `<b>${WORD[at(i)]}</b>` : '<b>NOTHING</b>'}</div>`).join(''); this.box.classList.add('shown');
    if (!s.rumble) { const S = this.said, len = this.P.done + SHOW - S.t; if (this.reel === 1 && this.posed && this.act(s, S, len + (S.k === 'H' ? this.lead(s, s.f[S.w]) : 0))) this.reel = 2; else if (S.k === 'H') this.strike(s, S.w, S.w === e.by ? e.of : e.by, len + this.lead(s, s.f[S.w])); else this.cutaway(); }
  }
  /* ticks from the end of it until his blow lands */
  lead(s, f) { const m = this.G.art[f.id].moves.cross; return m.hit[0] * (m.q?.[0] || 60 / m.fps); }
  shut() {
    const S = this.said, s = this.s; if (S && !S.told && s) { S.told = 1; if (S.w >= 0) this.after = { i: S.w, k: S.k, t: s.t }; const { G } = this, name = i => G.names[s.f[i].id], l = S.w === S.e.by ? S.e.of : S.e.by, x = S.w < 0 ? '' : S.e.pick[l === S.e.by ? 0 : 1], good = S.w < 0 ? '' : S.none || this.two || S.w === S.me ? 'good' : 'bad';
      const why = S.w < 0 ? !S.k && !S.pick[0] ? 'NOBODY PICKED' : S.pick[0] === 'B' ? 'BOTH GUARD' : 'DEAD EVEN' : S.e.same ? S.k === 'H' ? `BOTH HIT. ${name(S.w)} IS FASTER` : `BOTH THROW. ${name(S.w)} IS STRONGER` : x ? `${WORD[S.k]} BEATS ${WORD[x]}` : `${name(l)} DIDN'T PICK`;
      this.told ||= (() => { const d = document.createElement('div'); d.id = 'fv'; G.$('#hud').before(d); return d; })(); this.told.innerHTML = `<h2 class="${good}">${S.w < 0 ? 'PUSHED APART' : S.w === S.e.by ? 'STOLEN' : 'KEPT IT'}</h2><p>${why}</p>`; this.told.className = 'go'; this.told.t = s.t; if (S.k === 'B') G.guarded(s.f[S.w]); }
    if (this.reel === 1 || !S || S.w < 0 || S.k === 'B' || S.k === 'G' && this.reel !== 2) this.cutaway(); super.shut();
  }
  draw(s, me, o) { this.s = s; if (this.f !== s.f) { this.f = s.f; if (!s.rumble || !this.G.coarse) this.load(s.f.map(f => f.id), !!s.rumble); } super.draw(s, me, o); if (this.told?.className && !(s.t - this.told.t < 72 && s.t >= this.told.t)) this.told.className = ''; }
  still() { this.cutaway(); this.said = this.after = this.s = null; this.k = 0; this.sky.u.on.value = 0; this.sky.m.visible = false; this.st.visible = false; if (this.told) this.told.className = ''; super.still(); }
}
