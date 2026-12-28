/* The street you wait in before a Rumble with friends. Everybody who is in runs about in it as their own fighter: they can hit each other, throw what is lying about, and kick a ball at two goals. Nobody loses any health and nothing counts.
   Each device plays only its own fighter and says where he is twenty times a second (party.js passes it on). The others are shown a moment late, sliding between what they said, so a slow line looks smooth and never holds anybody up.
   What one does to another is said separately and is sure to arrive: whoever is hit is knocked about by their own device. It is never the same to the last centimetre on two screens and it does not have to be.
   It is a Sim so that main.js can draw it like any fight */
import { CAST } from './lobby.js';
import { make } from './thrown.js';
import { TEAMS } from './rules.js';
import { LITTER } from './heckle.js';
import { NONE, Sim } from './sim.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, sgn = v => v < 0 ? -1 : 1, FREE = new Set(['idle', 'walk', 'land']);
/* WIDE: how far to either side. BACK, FRONT: how deep. SPEED: metres a tick. FALL: gravity. LATE: how many ticks behind the others are shown. SIZE: bytes each one takes on the line */
const WIDE = 8.4, BACK = -1.85, FRONT = 1.75, SPEED = .058, FALL = .0052, JUMP = .102, LATE = 8, SIZE = 13, R = .175, GOAL = { x: 8.75, z: -.1, half: 1.15, high: 1.35 };
const PUNCHES = ['jab', 'cross', 'hook'], HEAVY = new Set(['chair', 'bin']);
export class Yard extends Sim {
  constructor(ring) { super(ring.G.art, 1, []); this.ring = ring; this.G = ring.G; this.rumble = 1; this.yard = 1; this.on = false; this.phase = 'fight'; this.line = []; this.people = [0]; this.grips = []; this.junk = []; this.names = {}; this.goals = {}; this.flying = []; this.ball0(); }
  /* ---- what main.js asks of a fight ---- */
  men() { return this.f.filter(f => f.on).sort((a, b) => a.z - b.z); }
  left() { return this.men(); }
  foe(f) { return f; }
  side(f) { return f.d; }
  gap() { return 9; }
  emit() { }
  strike() { }
  get me() { return this.f[0]; }
  get rate() { return 1; }
  /* ---- in and out ---- */
  open() {
    const { G } = this, { $ } = G, B = document.body; this.on = true; G.sim = this; G.state = 'play'; B.dataset.at = ''; B.classList.remove('rumble', 'many', 'loaded'); B.classList.add('play', 'yard'); $('#rpick').hidden = $('#won').hidden = $('#pause').hidden = true; $('#hud').classList.add('on'); $('#yard').hidden = false; for (const a of [G.green, G.inkT, G.back, G.heat]) a.fill(0); G.faced.fill(0); G.thrown.still(); G.rails.still(); for (const d of [-1, 1]) G.rails.open(d); G.wide(true); for (const c of G.cards) c.mat.color.set(G.here().tint);
    this.build(); this.sync(); G.C.x = 0; G.settle(); if (!this.told) { this.told = 1; $('#yhint').textContent = G.coarse ? 'Run about while you wait. KICK the ball, hit whoever you like, THROW whatever is lying about.' : 'Run about while you wait. J punch, K kick the ball, L throw something, SPACE jump, O show off.'; clearTimeout(this.hintT); this.hintT = setTimeout(() => { $('#yhint').textContent = ''; }, 11000); } this.panel();
  }
  close() { if (!this.on) return; this.on = false; const { G } = this, { $ } = G; document.body.classList.remove('yard'); $('#yard').hidden = true; for (const q of this.tags || []) q.hidden = true; for (const o of [this.bm, this.bs, ...this.nets || [], ...this.half || [], ...this.flying.map(q => q.g)]) if (o) G.scene.remove(o); this.bm = this.half = null; this.flying = []; G.wide(false); G.rails.still(); }
  /* the ball, its shadow and the two goals */
  build() {
    const { THREE, scene } = this.G; this.bm = make('ball'); this.bm.scale.setScalar(R / .11); this.bs = new THREE.Mesh(new THREE.CircleGeometry(R * 1.1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#08060e', transparent: true, opacity: .4, depthWrite: false })); scene.add(this.bm, this.bs);
    const post = new THREE.MeshBasicMaterial({ color: '#f7f6f2', fog: false }), dark = new THREE.MeshBasicMaterial({ color: '#0d0c10', side: THREE.BackSide, fog: false }), net = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .45, fog: false }), bar = (g, w, h, d, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), post), o = new THREE.Mesh(new THREE.BoxGeometry(w + .03, h + .03, d + .03), dark); q.position.set(x, y, z); q.castShadow = true; q.add(o); g.add(q); };
    this.nets = [-1, 1].map(d => { const g = new THREE.Group(), h = GOAL.high, w = GOAL.half, deep = .75; for (const s of [-1, 1]) bar(g, .07, h, .07, 0, h / 2, s * w); bar(g, .07, .07, w * 2 + .07, 0, h, 0); const P = [], L = (...p) => P.push(...p); for (let i = 0; i <= 12; i++) { const z = -w + i / 6 * w; L(d * .02, h, z, d * deep, 0, z); } for (let i = 1; i < 8; i++) { const q = i / 8; L(d * deep * q, h * (1 - q), -w, d * deep * q, h * (1 - q), w); for (const s of [-w, w]) L(d * deep * q, h * (1 - q), s, d * deep * q, 0, s, d * .02, h * (1 - q), s, d * deep * q, h * (1 - q), s); } g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), net)); g.position.set(d * GOAL.x, 0, this.G.Z + GOAL.z); scene.add(g); return g; });
  }
  body(id, i) { this.learn(id); this.names[id] ||= Object.keys(this.art[id].moves).filter(k => k !== 'daze').sort(); return Object.assign(this.man(id, i), { on: 1, z: 0, x: 0, x0: 0, up0: 0, at: i, halt: 0, grip: null, out: 0, outs: 0, weak: 0, fling: 0, hang: 0, climb: 0, enter: 0, vx: 0, vy: 0, vz: 0, p: 0, inv: 60, log1: [], head: 0 }); }
  /* who is in now. The pictures of the others are fetched while you run about, and they drop in out of the sky when theirs are here */
  sync() {
    if (!this.on) return; const { ring } = this, P = ring.party, men = P.men.filter(m => m.who), own = P.mine?.who; if (own && this.me?.id !== own) { if (this.art[own]) this.put(own, 0, true); else this.fetch(own); }
    for (const f of this.f) if (f.i && (f.id === own || !men.some(m => m.who === f.id))) f.on = f.wait = 0; for (const m of men) { if (m.who === own || this.f.some(f => f.i && (f.on || f.wait) && f.id === m.who)) continue; if (!this.art[m.who]) { this.fetch(m.who); continue; } let i = 1; while (this.f[i]?.on || this.f[i]?.wait) i++; while (this.f.length < i) this.f.push({ ...this.man(m.who, this.f.length), on: 0, z: 0 }); this.put(m.who, i); }
    this.panel(); this.rest();
  }
  /* and once everybody's are here, the ones the computer will play, so that there is nothing left to wait for when it starts */
  rest() { const { ring } = this, P = ring.party; if (this.asking || !P.men.length) return; const id = [...P.men.map(m => m.who), ...P.host ? P.fill : P.fills || []].find(w => w && !this.art[w]); if (id) this.fetch(id); }
  fetch(id) { if (this.asking === id) return; if (this.asking) { return; } this.asking = id; const run = this; this.ring.fetch(id).catch(() => new Promise(r => setTimeout(r, 2500))).then(() => { this.asking = ''; if (this.ring.yard === run && this.on) this.sync(); }); }
  put(id, i, own) { const old = this.f[i], f = this.f[i] = this.body(id, i); if (own && old) Object.assign(f, { x: old.x, z: old.z, d: old.d }); else if (own) { const n = CAST.indexOf(id); f.x = n * 1.5 - 6; f.z = n % 2 ? .6 : -.5; f.d = f.x > 0 ? -1 : 1; } f.x0 = f.x; if (own) { this.go(f, 'air'); f.up = f.up0 = own && old ? .5 : 4.6; f.vy = 0; } else f.on = 0, f.wait = 1; this.G.cards[i]?.forget(); }
  where(id) { return this.f.find(f => f.on && f.id === id)?.x; }
  /* ---- one tick ---- */
  step(press) {
    this.t++; for (const f of this.f) { f.x0 = f.x; f.up0 = f.up; } const u = press(); if (this.me) this.play1(this.me, u); for (const f of this.f) if (f.i && (f.on || f.wait)) this.shown1(f); this.roll1(); this.lobbed(); return true;
  }
  play1(f, u) {
    const pad = this.G.pad; if (pad.v && Math.abs(pad.v) > .3 && !u.y) u.y = pad.v; if (f.inv) f.inv--; for (const k of 'LHGSX') f.buf[k] = u[k] ? 11 : Math.max(0, (f.buf[k] || 0) - 1); const m = this.m(f), M = this.art[f.id].moves;
    if (f.push) { f.x += f.push / 60; f.push *= .88; if (Math.abs(f.push) < .05) f.push = 0; }
    let n = Math.hypot(u.x, u.y); if (n < .3) u.x = u.y = n = 0; else if (n > 1) { u.x /= n; u.y /= n; }
    if (f.mv === 'air' || f.mv === 'airkick') {
      f.vx += (u.x * SPEED * 1.25 - f.vx) * .05; f.vz += (-u.y * SPEED * .9 - f.vz) * .05; f.x += f.vx; f.z += f.vz; f.up += f.vy; f.vy -= FALL; if (f.mv === 'air') { f.since++; f.p = Math.min(m.f.length - 1, cl(.5 - f.vy / JUMP * .5, 0, 1) * m.f.length); if (f.buf.L || f.buf.H) { f.buf.L = f.buf.H = 0; this.go(f, 'airkick'); this.sound('bigswing', f); } } else { f.since++; f.p = Math.min(m.f.length - 1, f.p + m.fps / 60); if (f.p >= m.hit[0]) this.blow1(f, m, true); }
      if (f.up <= 0) { const hard = f.vy < -.17; f.up = f.vy = 0; this.go(f, 'land'); this.sound(hard ? 'slam' : 'step', f, hard ? .8 : 2.4); this.G.fx.floor(f.x, this.G.Z + f.z, hard ? 1.6 : .7); }
    } else if (FREE.has(f.mv)) {
      const d = u.x > .2 ? 1 : u.x < -.2 ? -1 : 0; if (d) f.d = d; const hit = (mv, h) => { this.go(f, mv); f.hot = h; f.vx *= .3; f.vz *= .3; this.sound(h ? 'bigswing' : 'swing', f); };
      if (f.buf.S) { f.buf.S = 0; this.go(f, 'air'); f.vy = JUMP; f.up = .01; this.sound('step', f, 2); } else if (f.buf.G) { f.buf.G = 0; hit('cross', 0); f.lob = 1; } else if (f.buf.H) { f.buf.H = 0; hit('kick', 1); } else if (f.buf.L) { f.buf.L = 0; f.n = this.t - (f.nT || 0) < 55 ? (f.n + 1) % 3 : 0; const mv = M[PUNCHES[f.n]] ? PUNCHES[f.n] : 'jab'; hit(mv, f.n === 2 ? 1 : 0); } else if (f.buf.X) { f.buf.X = 0; this.go(f, 'roar'); this.G.snd.voice(f.id, 'power'); this.send({ t: 'roar', by: f.id }); }
      else { f.vx += (u.x * SPEED - f.vx) * .28; f.vz += (-u.y * SPEED * .8 - f.vz) * .28; f.x += f.vx; f.z += f.vz; const v = Math.hypot(f.vx, f.vz); if (f.mv === 'land' && f.since < 5) this.play(f); else { const w = n || v > .02 ? 'walk' : 'idle'; if (f.mv !== w) this.go(f, w); this.play(f, w === 'walk' ? cl(v / SPEED * 1.55, .5, 1.7) : 1); f.x += 0; } }
    } else if (f.mv === 'hit') { if (this.play(f, 1.25)) this.go(f, 'idle'); }
    else if (f.mv === 'down') { if (f.air) { f.up += f.vy; f.vy -= .0042; f.p = Math.min(m.land - 1, f.p + .22); if (f.up <= 0) { f.up = f.air = 0; f.p = m.land; this.sound('slam', f, .6); this.G.fx.floor(f.x, this.G.Z + f.z, 1.4); } } else if (this.play(f, f.p > m.lie ? 2.1 : 1.3)) { f.inv = 30; this.go(f, 'idle'); } }
    else if (f.mv === 'roar') { if (this.play(f) || f.since > 22 && (n || f.buf.L || f.buf.H || f.buf.G || f.buf.S)) this.go(f, 'idle'); }
    else { const i = f.p | 0; if (m.hit && i >= m.hit[0] && i <= m.hit[1]) { if (f.lob) { f.lob = 0; this.lob(f); } else if (!f.threw) this.blow1(f, m, f.hot); } if (f.lob === 0) f.threw = 1; if (m.hit && i > m.hit[1] + 1 && (n || f.buf.L || f.buf.H || f.buf.G || f.buf.S) || this.play(f, 1.15)) { f.nT = this.t; f.threw = 0; f.lob = undefined; this.go(f, 'idle'); } }
    f.x = cl(f.x, -WIDE, WIDE); f.z = cl(f.z, BACK, FRONT);
  }
  /* a blow of mine, while it is out */
  blow1(f, m, big) {
    if (f.landed) return; const r = (m.reach || 1) + .22, near = (x, z, up, w) => (x - f.x) * f.d > -.15 && (x - f.x) * f.d < r && Math.abs(z - f.z) < w && Math.abs(up - f.up) < 1.1; for (const g of this.f) if (g.i && g.on && g.mv !== 'down' && near(g.x, g.z, g.up, .5)) { f.landed = 1; g.see = { mv: big ? 'down' : 'hit', t: this.t }; this.smack(g, big, f.d); this.send({ t: 'hit', by: f.id, to: g.id, big: big ? 1 : 0, d: f.d }); }
    const B = this.footy; if (!B.dead && this.t - (f.ballT || 0) > 14 && (big || f.mv === 'airkick') && near(B.x, B.z, 0, .75) && B.y < 1.9) { f.landed = 1; f.ballT = this.t; const u = this.G.held, up = (u.KeyW || u.ArrowUp ? 1 : 0) - (u.KeyS || u.ArrowDown ? 1 : 0) || this.G.pad.v || 0, run = Math.abs(f.vx) / SPEED; this.kick({ x: B.x, y: Math.max(B.y, R), z: B.z, vx: f.d * (.17 + .05 * run + (f.mv === 'airkick' ? .05 : 0)), vy: f.mv === 'airkick' ? .02 : .055 + Math.random() * .03, vz: -up * .05 + (Math.random() - .5) * .012, by: f.id }); this.sound('heavy', B, .7); this.G.fx.burst('light', B.x, B.y, this.G.Z + B.z + .1, 1.2, f.d * Math.PI / 2); }
  }
  /* somebody has been hit, wherever it came from: what it looks and sounds like here */
  smack(g, big, d) { const { G } = this, z = G.Z + g.z + .12; this.sound(big ? 'heavy' : 'light', g, big ? .9 : 1); G.fx.burst(big ? 'heavy' : 'light', g.x - d * .15, 1.25 + g.up, z, big ? 1.7 : 1.1, d * Math.PI / 2); if (big) { G.snd.play('ooh', .8, g.x, .05); G.crowdUp(); } }
  /* it is me */
  hurt(big, d) { const f = this.me; if (!f || f.inv || f.mv === 'down') return; f.d = -d; f.lob = undefined; f.threw = 0; f.vx = f.vz = 0; if (big || f.up > .1) { this.go(f, 'down', 1); f.air = 9; f.up = Math.max(.1, f.up); f.vy = .07; f.push = d * 11; navigator.vibrate?.(45); const J = this.G.juice.slow; J[3] = .07; this.G.juice.slow = J; } else { this.go(f, 'hit'); f.push = d * 4; navigator.vibrate?.(20); } }
  sound(k, o, v = 1) { this.G.snd.play(k, v * cl(1.25 - Math.abs(o.x - (this.me?.x || 0)) * .1, .3, 1), o.x); }
  /* ---- the ball. Whoever touched it last says where it is and where it is going, and everybody plays it on from there ---- */
  ball0() { this.footy = { x: 0, y: 2.5, z: .1, vx: 0, vy: 0, vz: 0, by: '', dead: 0 }; }
  kick(b) { Object.assign(this.footy, b, { dead: 0 }); this.send({ t: 'ball', ...b }); }
  roll1() {
    const B = this.footy, f = this.me; if (B.dead) { if (++B.dead > 90) this.ball0(); } B.x += B.vx; B.y += B.vy; B.z += B.vz; if (B.y > R) B.vy -= FALL * .8; if (B.y <= R) { B.y = R; if (B.vy < -.02) { this.sound('step', B, Math.min(2, -B.vy * 22)); B.vy *= -.58; } else B.vy = 0; B.vx *= .982; B.vz *= .982; } else { B.vx *= .996; B.vz *= .996; }
    const mouth = Math.abs(B.z - GOAL.z) < GOAL.half && B.y < GOAL.high; if (Math.abs(B.x) > GOAL.x - R) { if (mouth) { if (!B.dead) { B.dead = 1; if (B.by === f?.id || !this.f.some(g => g.i && g.on && g.id === B.by)) { this.goal(B.by); this.send({ t: 'goal', by: B.by }); } } B.vx *= .7; B.vz *= .7; B.x = sgn(B.x) * Math.min(Math.abs(B.x), GOAL.x + .5); } else if (!B.dead) { if (Math.abs(B.vx) > .05 && Math.abs(Math.abs(B.z - GOAL.z) - GOAL.half) < .16 && B.y < GOAL.high) { this.sound('rail', B, 1); this.G.snd.play('ooh', 1, B.x); } B.x = sgn(B.x) * (GOAL.x - R); B.vx *= -.62; } }
    if (B.z < BACK - .1 || B.z > FRONT + .15) { B.z = cl(B.z, BACK - .1, FRONT + .15); B.vz *= -.6; }
    /* running into it takes it along */
    if (f && !B.dead && B.y < .6 && f.up < .4 && f.mv === 'walk') { const dx = B.x - f.x, dz = B.z - f.z, n = Math.hypot(dx, dz * 1.2), into = f.vx * dx + f.vz * dz; if (n < .42 && into > 0 && this.t - (f.ballT || 0) > 9) { f.ballT = this.t; this.kick({ x: B.x, y: B.y, z: B.z, vx: f.vx * 1.55 + (Math.random() - .5) * .006, vy: .012, vz: f.vz * 1.5, by: f.id }); this.sound('step', B, 1.6); } }
    if (this.t % 180 === 0 && this.ring.party.host && !B.dead) this.send({ t: 'ball', x: B.x, y: B.y, z: B.z, vx: B.vx, vy: B.vy, vz: B.vz, by: B.by, soft: 1 });
  }
  goal(by) { const { G } = this, B = this.footy; B.dead ||= 1; if (by) this.goals[by] = (this.goals[by] || 0) + 1; G.snd.play('cheer', 1.2, B.x); G.snd.play('heavy', .6, B.x); G.crowdUp(); G.say(by ? `${G.NAMES[by]} SCORES` : 'GOAL', 1300, 'low lime'); this.panel(); }
  /* ---- things to throw ---- */
  lob(f) {
    const L = this.f.filter(g => g.i && g.on && (g.x - f.x) * f.d > .3 && Math.abs(g.x - f.x) < 8), g = L.sort((a, b) => Math.hypot(a.x - f.x, (a.z - f.z) * 2) - Math.hypot(b.x - f.x, (b.z - f.z) * 2))[0], x1 = g ? g.x + (g.gx || 0) * 14 : cl(f.x + f.d * 4.5, -9.5, 9.5), z1 = g ? g.z : f.z, e = { t: 'lob', by: f.id, k: Math.random() * LITTER.length | 0, x: f.x + f.d * .5, y: 1.35 + f.up, z: f.z, x1, z1, n: Math.round(13 + Math.abs(x1 - f.x) * 3.2) }; this.throw1(e); this.send(e);
  }
  throw1(e) { const kind = LITTER[e.k], g = make(kind); this.G.scene.add(g); this.flying.push({ ...e, kind, g, q: 0, spin: .16 + Math.random() * .12 }); this.sound('whip', e, 1); }
  lobbed() {
    const { G } = this; this.flying = this.flying.filter(o => {
      o.q++; if (o.q <= o.n) { const q = o.q / o.n; o.g.position.set(o.x + (o.x1 - o.x) * q, o.y + (.9 - o.y) * q + Math.sin(q * Math.PI) * (.35 + o.n * .012), G.Z + o.z + (o.z1 - o.z) * q); o.g.rotation.set(o.q * o.spin * .4, .5, -Math.sign(o.x1 - o.x) * o.q * o.spin); if (o.q < o.n) return true; }
      if (o.q === o.n) { const d = sgn(o.x1 - o.x), hit = this.men().filter(f => f.id !== o.by && Math.abs(f.x - o.x1) < .62 && Math.abs(f.z - o.z1) < .55 && f.up < 1 && f.mv !== 'down'); this.sound('clatter', { x: o.x1 }, 1); for (const f of hit) { const big = HEAVY.has(o.kind); this.smack(f, big, d); if (!f.i) this.hurt(big, d); else f.see = { mv: big ? 'down' : 'hit', t: this.t }; } o.vx = hit.length ? -d * .025 : d * .05; o.vy = hit.length ? .06 : .01; return true; }
      const p = o.g.position; o.vy -= FALL; p.x += o.vx; p.y += o.vy; if (p.y < .17) { p.y = .17; if (o.vy < -.02) { o.vy *= -.4; o.vx *= .6; } else { o.vy = 0; o.vx *= .85; } } else o.g.rotation.z -= o.vx * 4; const old = o.q - o.n; if (old > 100) o.g.scale.setScalar(Math.max(.01, 1 - (old - 100) / 20)); if (old > 120) { G.scene.remove(o.g); return false; } return true;
    });
  }
  /* ---- the others ---- */
  shown1(f) {
    const L = f.log1; if (!L.length) return; const last = L.at(-1); f.head += 1; const want = last.t - LATE; if (Math.abs(want - f.head) > 40) f.head = want; else f.head += cl((want - f.head) * .06, -.5, .5); while (L.length > 2 && L[1].t <= f.head) L.shift(); const a = L[0], b = L[1] || a, q = b.t > a.t ? cl((f.head - a.t) / (b.t - a.t), 0, 1) : 1, M = this.art[f.id].moves, mv = q < .5 ? a.mv : b.mv, was = f.x;
    f.x = a.x + (b.x - a.x) * q; f.z = a.z + (b.z - a.z) * q; f.up = Math.max(0, a.up + (b.up - a.up) * q); f.gx = f.x - was; f.d = q < .5 ? a.d : b.d; if (f.wait) { f.wait = 0; f.on = 1; f.x0 = f.x; f.up0 = f.up; this.G.fx.floor(f.x, this.G.Z + f.z, 1); this.sound('whip', f, .8); }
    /* he was hit here and his own device has not said so yet */
    if (f.see) { const k = f.see, n = this.t - k.t; if (n > 26 || mv === k.mv || mv === 'down') f.see = null; else { if (f.mv !== k.mv) this.go(f, k.mv, k.mv === 'down' ? 1 : 0); f.p = Math.min(M[k.mv].f.length - 1, f.p + .22); if (k.mv === 'down') f.p = Math.min(f.p, (M.down.land || 8) - 1); f.since++; return; } }
    const m = M[mv]; if (!m) return; let p = a.mv === b.mv ? a.p + (b.p - a.p) * q : mv === a.mv ? a.p + (m.fps / 60) * (f.head - a.t) : b.p - (m.fps / 60) * (b.t - f.head); if (a.mv === b.mv && b.p < a.p - .5) { const n = m.f.length; if (m.loop) { p = a.p + (b.p + n - a.p) * q; if (p >= n) p -= n; } else p = q < .5 ? a.p : b.p; } p = cl(p, 0, m.f.length - .01); if (f.mv !== mv) { this.go(f, mv, p); f.air = f.up > .05 ? 1 : 0; if (m.hit) this.sound('swing', f, .8); } else { f.p = p; f.since++; }
  }
  /* what is said about me: who, when, doing what, how far through it, and where */
  say1() { const f = this.me; if (!f) return null; const b = new Uint8Array(SIZE), d = new DataView(b.buffer); d.setUint8(0, CAST.indexOf(f.id)); d.setUint16(1, this.t & 65535); d.setUint8(3, Math.max(0, this.names[f.id].indexOf(f.mv))); d.setUint16(4, Math.round(f.p * 100)); d.setInt16(6, Math.round(f.x * 1000)); d.setInt16(8, Math.round(f.z * 1000)); d.setUint16(10, Math.round(f.up * 1000)); d.setUint8(12, f.d > 0 ? 1 : 0); return b; }
  hear1(b, at) {
    const d = new DataView(b), id = CAST[d.getUint8(at)], f = this.f.find(g => g.i && g.id === id && (g.on || g.wait)); if (!f) return; let t = d.getUint16(at + 1), L = f.log1, last = L.at(-1); if (last) { t += Math.round((last.t - t) / 65536) * 65536; if (t <= last.t && last.t - t < 600) return; if (last.t - t >= 600) f.log1 = L = []; } if (!L.length) f.head = t - LATE; L.push({ t, mv: this.names[id][d.getUint8(at + 3)] || 'idle', p: d.getUint16(at + 4) / 100, x: d.getInt16(at + 6) / 1000, z: d.getInt16(at + 8) / 1000, up: d.getUint16(at + 10) / 1000, d: d.getUint8(at + 12) ? 1 : -1 }); if (L.length > 40) L.shift();
  }
  take(b) { if (b instanceof ArrayBuffer) for (let i = 1; i + SIZE <= b.byteLength; i += SIZE) this.hear1(b, i); }
  send(e) { for (const k in e) if (typeof e[k] === 'number') e[k] = Math.round(e[k] * 1e4) / 1e4; this.ring.party.yell(e); }
  got(e) {
    if (!this.on || !e) return; const who = id => this.f.find(f => f.on && f.id === id); if (e.t === 'hit') { const g = who(e.to); if (!g) return; this.smack(g, e.big, e.d); if (!g.i) this.hurt(e.big, e.d); else g.see = { mv: e.big ? 'down' : 'hit', t: this.t }; }
    else if (e.t === 'ball') { const B = this.footy; if (e.soft && (B.dead || Math.hypot(B.x - e.x, B.z - e.z) < .5)) return; Object.assign(B, { x: e.x, y: e.y, z: e.z, vx: e.vx, vy: e.vy, vz: e.vz, by: e.by, dead: 0 }); if (!e.soft && Math.abs(e.vx) > .12) this.sound('heavy', B, .6); } else if (e.t === 'goal') this.goal(CAST.includes(e.by) ? e.by : ''); else if (e.t === 'lob' && LITTER[e.k] && e.n < 80) this.throw1(e); else if (e.t === 'roar' && CAST.includes(e.by)) this.G.snd.voice(e.by, 'power');
  }
  /* ---- the picture ---- */
  camera(dt) {
    const { G } = this, { cam, C, Z, aim } = G, f = this.me || { x: 0, z: 0, up: 0 }, e = r => 1 - Math.pow(1 - r, dt), T = G.tall(), D = T > 1.7 ? 13 : 8.6 * Math.min(1.15, T); if (!C.d) { C.x = f.x; C.d = D + 4; } C.d += (D - C.d) * e(.04); C.x += (cl(f.x + f.d * .35, -5.6, 5.6) - C.x) * e(.07); C.y += (f.z * .35 - C.y) * e(.05); const J = G.juice.slow; J[3] *= Math.pow(.84, dt); G.juice.slow = J; const j = () => (Math.random() - .5) * J[3];
    cam.up.set(0, 1, 0); cam.position.set(C.x * .97 + j(), 2.45 + (T > 1.7 ? .9 : 0) + j(), Z + C.y + C.d); aim.set(C.x, T > 1.7 ? 1.25 : 1.12, Z + C.y * .6); cam.lookAt(aim);
    this.halves(); const B = this.footy, m = this.bm; if (m) { m.visible = this.bs.visible = !(B.dead > 70); m.position.set(B.x, B.y, Z + B.z); m.rotation.z -= B.vx * dt / R; m.rotation.x += B.vz * dt / R; this.bs.position.set(B.x, .015, Z + B.z); this.bs.scale.setScalar(cl(1.15 - B.y * .25, .3, 1.1)); }
  }
  /* two sides: whichever half you are standing in when it starts */
  halves() { const { THREE, scene, Z } = this.G, on = this.on && this.ring.party.rules.teams === 'two' && this.ring.party.rules.mode !== 'king'; if (on && !this.half) { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const q = c.getContext('2d'), g = q.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, '#ffffff14'); g.addColorStop(1, '#ffffff'); q.fillStyle = g; q.fillRect(0, 0, 256, 8); const map = new THREE.CanvasTexture(c); this.half = [-1, 1].map((d, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, FRONT - BACK + .7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, color: TEAMS[i][1], transparent: true, opacity: .5, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.position.set(d * 4.52, .008, Z + (FRONT + BACK) / 2); m.scale.x = -d; m.renderOrder = -.3; scene.add(m); return m; }); } for (const m of this.half || []) m.visible = on; }
  /* a name over everybody, and a tick over whoever is ready */
  hud() {
    const { G, ring } = this, W = innerWidth, H = innerHeight, v = ring.v; this.tags ||= []; for (const f of this.f) { const t = this.tags[f.i] ||= (() => { const d = document.createElement('div'); d.className = 'ytag'; G.$('#yard').append(d); return d; })(); if (t.hidden !== !f.on) t.hidden = !f.on; if (!f.on) continue; const up = ring.party.men.find(m => m.who === f.id)?.up, s = `${G.NAMES[f.id]}${up ? ' \u2713' : ''}`, c = 'ytag' + (f.i ? '' : ' me') + (up ? ' up' : ''); if (t.textContent !== s) t.textContent = s; if (t.className !== c) t.className = c; const k = TEAMS[ring.party.team(f.id, f.x)]?.[1] || ''; if (t.dataset.k !== k) { t.dataset.k = k; t.style.boxShadow = k ? `0 4px 0 ${k}` : ''; } v.set(G.glide(f.x, f.x0), (this.art[f.id].tall || 1.8) * (f.mv === 'down' ? .45 : 1) + .2 + G.glide(f.up, f.up0), G.Z + f.z).project(G.cam); t.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px) translate(-50%,-100%)`; }
  }
  panel() {
    if (!this.on) return; const { G, ring } = this, { $, NAMES } = G, P = ring.party, men = P.men.filter(m => m.who), me = P.mine, up = men.filter(m => m.up).length, sig = JSON.stringify([P.role, P.word, P.busy, P.boss, ring.loading, men.map(m => [m.who, m.up, this.goals[m.who]]), me?.who, me?.up, (P.host ? P.fill : P.fills)?.length, P.said2?.()]); if (sig === this.sig) return; this.sig = sig; const others = men.length - 1;
    $('#ystat').textContent = ring.loading || P.word || (P.host ? others ? up >= others ? 'EVERYBODY IS READY' : `${up} OF ${others} READY` : 'THEY CAN ALL JOIN NOW FROM THE TITLE SCREEN' : P.busy ? 'THEY\'RE IN THE MIDDLE OF ONE. YOU\'RE IN THE NEXT' : me?.up ? `READY. WAITING FOR ${P.name} TO START` : `${P.name} IS HOSTING. PRESS READY`); $('#yrule').textContent = P.said2?.() || '';
    $('#ywho').replaceChildren(...men.map(m => { const d = document.createElement('div'); d.className = (m === me ? 'me ' : '') + (m.up || P.host && m === me || m.who === P.boss && !P.host ? 'up' : ''); const g = this.goals[m.who]; d.innerHTML = `<img src="${ring.face(m.who)}" alt="${NAMES[m.who]}">${g ? `<i>${g}</i>` : ''}`; return d; }));
    const go = $('#ygo'), busy = !!ring.loading; go.disabled = busy; go.textContent = P.host ? others ? 'START' : 'START ALONE' : me?.up ? 'NOT READY' : 'I\'M READY'; go.classList.toggle('now', P.host && others > 0 && up >= others); go.hidden = !P.host && P.busy; $('#yset').hidden = !P.host; $('#ywhoami').disabled = busy;
  }
}
