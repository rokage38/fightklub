/* The face-off without any cards (the rules are in steal.js, and nothing here changes one): the two of them are thrown apart and come at each other in slow motion, low, one arm back, in a pose that could still become a blow, a throw or a guard. Whatever is picked grows out of that very pose, and the fight carries on from the picture it ends on.
   Only with ?charge on the address until it has been tried out.
   The pictures (art/charge, tools/slowmo.py) are the ones that lie between the pictures he already has, so it really is slow and not a row of stills. Until they are here he stands behind his guard, as he did.
   It only reads the fight. Where the two of them stand in it does not move: how far apart they are drawn is made up here */
import * as THREE from 'three';
import { FaceOff, WORD, OVER, icon } from './faceoff.js';
import { LEN, LEN8, SHOW, SHOW8 } from './steal.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, soft = k => k * k * (3 - 2 * k);
const APART = 1.2, NEAR = .5, BACK = 13, QUICK = 11;      // metres each of them is moved out: at first, and when they are about to meet. Ticks: to get out there, and through what is left of the run once both have picked
export class ChargeOff extends FaceOff {
  /* and: scene, art, loadArt(path), Z, tall(), fx, snd, guarded(f) somebody ran on to his guard, landed(f) his blow is there */
  constructor(G) { super(G); this.plain = 1; this.run = {}; this.after = null; this.k = 0; this.lines(); }
  /* the ones in this fight, and nobody else's: they are large */
  load(ids, many) { for (const id in this.run) if (!ids.includes(id)) { this.run[id].then(a => a?.tex?.forEach(t => t.dispose())); delete this.run[id]; } for (const id of ids) this.run[id] ||= this.G.loadArt(`charge/${id}`, many).then(a => { if (this.run[id]) this.run[id].art = a; return a; }, () => null); }
  /* ---- the picture ---- */
  now(s, f) { const P = s.face || f.lock; return P && (P.by === f.i || P.of === f.i) ? P : null; }
  /* 0 to 1, how far into the run, and then 0 to 1 how far into what was picked. Nothing of a pick is ever drawn before it is certain online too */
  when(s, P, acc) {
    const len = s.rumble ? LEN8 : LEN, end = P.done + (s.rumble ? SHOW8 : SHOW), t = Math.min(P.t + acc, P.done ? end : len), run = t => 1 - (1 - cl((t - BACK * .6) / (len - BACK), 0, 1)) ** 1.55; if (this.said?.at !== P.at) return { t, run: run(P.done && !this.said ? P.done + (t - P.done) * .2 : t), out: 0 };
    const S = this.said, a = S.t, r = run(a), q = cl((t - a) / QUICK, 0, 1), out = cl((t - a - QUICK) / Math.max(8, end - a - QUICK), 0, 1); return { t, run: mix(r, 1, soft(q)), from: r, q, out };
  }
  far(s, P, w) {
    const wide = s.rumble ? .55 : this.G.tall() > 1.5 ? .42 : 1, a = APART * wide, b = NEAR * wide; if (w.t < BACK) return a * (1 - (1 - w.t / BACK) ** 3); const r = mix(a, b, w.run); return w.out ? r * (1 - w.out ** 1.25) : r;
  }
  /* what to draw of f instead of what the fight says, or nothing: { A, n, from, faint, dx, lean } */
  pose(f, s, acc) {
    const P = this.now(s, f), A = this.run[f.id]?.art; if (!P) return this.on(f, s); const w = this.when(s, P, acc), dx = -f.d * this.far(s, P, w), back = w.t < BACK ? Math.sin(w.t / BACK * Math.PI) * .16 * f.d : 0; if (!A) return { dx, lean: back };
    const k = w.out > 0 && this.said.pick[P.by === f.i ? 0 : 1], L = k ? A.moves[k] : A.moves.charge, at = k ? (1 - (1 - w.out) ** 1.9) * L.length : w.run * (L.length - 1), i = Math.floor(at), q = at - i, pic = i => i < 0 ? A.moves.charge.at(-1) : L[Math.min(L.length - 1, i)], n = k ? i : i + 1;
    /* the last part is quick enough to need no blending, and two heads would show */ return { A, n: pic(n), from: pic(n - 1), faint: k || q > .97 ? 0 : 1 - q, dx, lean: back - (k ? 0 : f.d * .05 * w.run) };
  }
  /* it is over and the blow is on its way: he stays in the picture the charge ended on until the fight has caught up with it */
  on(f, s) {
    const a = this.after; if (!a || a.i !== f.i) return null; const A = this.G.art[f.id], M = A.moves, m = M[f.mv]; if (s.t - a.t > 40) return this.after = null;
    if (a.k === 'H' && f.mv === 'cross' && f.p < m.hit[0]) return { n: m.f[m.hit[0] - 1] }; if (a.k === 'G' && /^toss/.test(f.mv) && f.p < this.reach(f.id)) return { n: m.f[this.reach(f.id)] }; if (a.k === 'B' && f.mv === 'idle' && f.since < 14) return { n: M.block.f[M.block.hold] }; if (a.k === 'H' && f.mv === 'cross') this.G.landed(f); this.after = null; return null;
  }
  reach(id) { return this.run[id]?.art?.reach || 0; }
  /* streaks of light behind them, going the other way from each */
  lines() {
    const N = this.N = 44, m = this.st = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }), N); m.frustumCulled = false; m.renderOrder = 1.4; m.visible = false; this.G.scene.add(m);
    this.sp = Array.from({ length: N }, (_, i) => ({ s: i & 1 ? 1 : -1, x: Math.random() * 4.5, y: .08 + Math.random() ** 1.3 * 2.7, w: .35 + Math.random() * 1.5, h: .004 + Math.random() ** 3 * .022, v: .5 + Math.random() * 1.6 }));
  }
  light(s, dt) {
    const P = s && s.face, m = this.st, k = this.k += ((P ? 1 : 0) - this.k) * (1 - Math.pow(P ? .86 : .7, dt)); m.visible = k > .02; if (!m.visible) return; if (P && this.hue !== P.at) { this.hue = P.at; const c = new THREE.Color(), [a, b] = this.sides || [P.by, P.of]; this.sp.forEach((q, i) => m.setColorAt(i, c.set(this.G.colour(s.f[q.s < 0 ? a : b].id)).lerp(new THREE.Color('#fff'), .35))); m.instanceColor.needsUpdate = true; }
    m.material.opacity = k * .5; const v = P ? this.said?.at === P.at ? 1.5 : P.t < BACK ? 5 : .7 : 3, M = this.mx ||= new THREE.Matrix4(), mid = this.mid || 0; this.sp.forEach((q, i) => { q.x += q.v * v * dt / 60; if (q.x > 4.6) q.x = .1; m.setMatrixAt(i, M.makeScale(q.w * (.4 + v * .5), q.h, 1).setPosition(mid + q.s * (q.x + .25), q.y, this.G.Z - .35)); }); m.instanceMatrix.needsUpdate = true;
  }
  /* the camera: low, coming in with them, and round a little. C: main.js's own, left where the fight can take it back without a jump */
  camera(s, cam, C, aim, acc, dt, shake) {
    const P = s?.face; if (!P) { this.cam = 0; return false; } const w = this.when(s, P, acc), [a, b] = [s.f[P.by], s.f[P.of]], mid = this.mid = (a.x + b.x) / 2, sep = Math.abs(a.x - b.x) + 2 * this.far(s, P, w), view = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect, high = this.G.tall() > 1.5, need = Math.max(high ? 0 : mix(3.9, 3.35, w.run), (sep + (high ? .95 : 1.7)) / view), e = this.cam ? 1 - Math.pow(.8, dt) : 1; if (!this.cam) { this.p0 = cam.position.clone(); this.a0 = aim.clone(); } this.cam = 1;
    const go = w.run + w.out * .5; C.x += (mid - C.x) * e; C.d += (need - C.d) * (need > C.d ? 1 : e); C.y += (mix(high ? .68 : .98, high ? .8 : 1.12, w.run) - C.y) * e; const j = () => (Math.random() - .5) * shake, side = (a.x < b.x ? 1 : -1) * mix(.75, -.45, go / 1.5) * (high ? .5 : 1), tilt = mix(-.035, .03, go / 1.5); cam.up.set(Math.sin(tilt), Math.cos(tilt), 0); cam.position.set(C.x + side + j(), mix(.42, .8, go / 1.5) + j(), this.G.Z + C.d); aim.set(C.x, C.y, this.G.Z); { const k = 1 - (1 - cl(w.t / 12, 0, 1)) ** 2; cam.position.lerpVectors(this.p0, cam.position.clone(), k); aim.lerpVectors(this.a0, aim.clone(), k); } cam.lookAt(aim); return true;
  }
  /* ---- the words ---- */
  open(s, P, me, two, none) { super.open(s, P, me, two, none); this.box.classList.add('ch'); this.said = null; this.after = null; }
  /* both picks. The two of them do it now, so all it has to say is who is doing what */
  reveal(s, e, none, me) {
    if (!this.P || this.P.by !== e.by) return; const at = i => e.pick[i === e.by ? 0 : 1], w = e.w > 0 ? e.by : e.w < 0 ? e.of : -1; this.said = { at: this.P.at, t: Math.max(this.P.t, this.P.done), pick: e.pick, w, k: w < 0 ? '' : at(w), e, none, me };
    this.q('.fr').innerHTML = this.sides.map((i, n) => `<div class="pk ${n ? 'r' : 'l'}">${at(i) ? icon(at(i)) + `<b>${WORD[at(i)]}</b>` : '<b>NOTHING</b>'}</div>`).join(''); this.box.classList.add('shown');
  }
  shut() {
    const S = this.said, s = this.s; if (S && !S.told && s) { S.told = 1; if (S.w >= 0) this.after = { i: S.w, k: S.k, t: s.t }; const { G } = this, name = i => G.names[s.f[i].id], l = S.w === S.e.by ? S.e.of : S.e.by, x = S.w < 0 ? '' : S.e.pick[l === S.e.by ? 0 : 1], good = S.w < 0 ? '' : S.none || this.two || S.w === S.me ? 'good' : 'bad';
      const why = S.w < 0 ? !S.k && !S.pick[0] ? 'NOBODY PICKED' : S.pick[0] === 'B' ? 'BOTH GUARD' : 'DEAD EVEN' : S.e.same ? S.k === 'H' ? `BOTH HIT. ${name(S.w)} IS FASTER` : `BOTH THROW. ${name(S.w)} IS STRONGER` : x ? `${WORD[S.k]} BEATS ${WORD[x]}` : `${name(l)} DIDN'T PICK`;
      this.told ||= (() => { const d = document.createElement('div'); d.id = 'fv'; G.$('#hud').before(d); return d; })(); this.told.innerHTML = `<h2 class="${good}">${S.w < 0 ? 'PUSHED APART' : S.w === S.e.by ? 'STOLEN' : 'KEPT IT'}</h2><p>${why}</p>`; this.told.className = 'go'; this.told.t = s.t; if (S.k === 'B') G.guarded(s.f[S.w]); }
    super.shut();
  }
  draw(s, me, o) { this.s = s; if (this.f !== s.f) { this.f = s.f; if (!s.rumble || !this.G.coarse) this.load(s.f.map(f => f.id), !!s.rumble); } super.draw(s, me, o); if (this.told?.className && !(s.t - this.told.t < 72 && s.t >= this.told.t)) this.told.className = ''; }
  still() { this.said = this.after = this.s = null; this.k = 0; this.st.visible = false; if (this.told) this.told.className = ''; super.still(); }
}
