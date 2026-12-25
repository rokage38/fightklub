/* The Royal Rumble on the screen: who comes in, the camera round up to four, their faces along the top, the buzzer, and the end of it. The rules are in rumble.js; main.js draws the fighters.
   G: what main.js lends it. The player is always the first one in, number 0 */
import { GRIP, MOST, NEARLY, OVER, Rumble, Rumbler } from './rumble.js';
import { EDGE, NONE } from './sim.js';
import { CAST } from './lobby.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, face = id => new URL(`../art/${id}-face.webp`, import.meta.url).href, TH = ['', '1ST', '2ND', '3RD'], nth = n => TH[n] || n + 'TH';
export class Ring {
  constructor(G) { this.G = G; this.on = false; this.quiet = 0; this.size = 4; this.v = new G.THREE.Vector3(); const { $ } = G; $('#rface').onclick = () => { $('#rpick').hidden = true; $('#test').hidden = false; }; $('#swap').onpointerdown = e => { e.preventDefault(); this.swap(); }; }
  /* who are you: one press and it starts */
  choose() {
    const { $, opt, NAMES, snd } = this.G; $('#test').hidden = true; $('#rpick').hidden = false; const box = $('#rpick .men'); box.replaceChildren(...CAST.map(id => { const b = document.createElement('button'); b.className = 'mate'; b.innerHTML = `<img src="${face(id)}" alt=""><b>${NAMES[id]}</b>`; b.onclick = () => { opt.who = id; snd.start(); snd.play('scratch'); box.querySelectorAll('button').forEach(q => { q.disabled = true; }); this.go().catch(e => { console.warn(e); $('#rpick p').textContent = 'That didn\'t load. Check your connection and try again.'; box.querySelectorAll('button').forEach(q => { q.disabled = false; }); }); }; return b; }));
  }
  /* the small set of pictures for everybody, on a computer too: four sets of the big ones is more than a graphics card should have to hold. He starts as soon as the first two are in, and the others arrive while they fight */
  async go() {
    const { G } = this, { $, opt, art } = G; const who = opt.who, rest = CAST.filter(id => id !== who); for (let i = rest.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [rest[i], rest[j]] = [rest[j], rest[i]]; } const line = [who, ...rest.slice(0, this.size - 1)], run = this.run = {};
    G.begun(); G.full(true); G.sim = null; G.state = 'load'; this.on = true; $('#rpick p').textContent = 'LOADING'; for (const k in art) if (!line.includes(k) || !art[k].low) { G.drop(art[k]); delete art[k]; } for (const c of [...G.cards, G.both, G.arms, G.arms2]) c.forget();
    const parts = {}, get = async id => { art[id] ||= Object.assign(await G.loadArt(id, G.base, true, q => { parts[id] = q; if (this.run === run && G.state === 'load') $('#rpick p').textContent = `LOADING ${Math.round(line.slice(0, 2).reduce((a, k) => a + (parts[k] || 0), 0) * 50)}%`; }), { low: 1 }); };
    await Promise.all([get(line[0]), get(line[1])]); if (this.run !== run) return; $('#rpick').hidden = true; $('#rpick p').textContent = 'Pick who you are.'; $('#won').hidden = $('#pause').hidden = true; $('#test').hidden = true;
    const sim = G.sim = new Rumble(art, Math.random() * 1e9 | 0, line); this.brains = line.map((_, i) => new Rumbler(i, G.LEVEL[opt.lvl] * .85)); for (const a of [G.green, G.inkT, G.back, G.heat]) a.fill(0); G.faced.fill(0); G.rails.still(); G.thrown.still(); G.state = 'play'; const B = document.body; B.dataset.at = ''; B.classList.add('play', 'rumble'); $('#hud').classList.add('on'); $('.a .nm').textContent = G.NAMES[who]; $('.a .pips').innerHTML = ''; $('#ask').textContent = ''; this.seen = {}; $('#rum').replaceChildren(); this.mark = this.mark || ['me', 'him'].map(k => { const d = document.createElement('div'); d.className = 'mk ' + k; $('#hud').append(d); return d; });
    for (const c of G.cards) c.mat.color.set(G.here().tint); G.wake(); G.snd.duck(1); G.snd.score(G.tuneOf()); G.snd.play('bell', 1, 0, 1.6); G.say('ROYAL RUMBLE', 1500); G.settle(); this.spect = 0;
    for (const id of line.slice(2)) { if (this.run !== run) return; await get(id).catch(() => new Promise(r => setTimeout(r, 1500)).then(() => get(id))).catch(() => { const i = sim.line.indexOf(id); if (i >= 0) sim.line.splice(i, 1); }); }
  }
  stop() { this.on = false; this.run = null; const { G } = this; document.body.classList.remove('rumble'); for (const k in G.art) { G.drop(G.art[k]); delete G.art[k]; } for (const c of G.cards) { c.forget(); c.at(0, 0, 0, false); } for (const c of [G.both, G.arms, G.arms2]) c.forget(); G.arms.m.visible = G.arms2.m.visible = false; for (const m of G.aura) if (m) m.visible = false; }
  swap() { if (this.on && this.G.state === 'play') this.sw = 1; }
  me() { return this.G.sim.f[0]; }
  /* is it worth stopping the street for: something the player is in, or watching */
  near(f) { const s = this.G.sim; return !s.rumble || f.i === 0 || f.at === 0 || !this.me().on; }
  hands(p) {
    const { G } = this, { sim, held, pad, edge } = G, out = sim.f.map((f, i) => i ? this.brains[i].think(sim) : NONE()), u = out[0], ax = (a, b) => (held[b] ? 1 : 0) - (held[a] ? 1 : 0); u.x = ax('KeyA', 'KeyD') || pad.x || ax('ArrowLeft', 'ArrowRight'); u.y = ax('KeyS', 'KeyW') || pad.y || ax('ArrowDown', 'ArrowUp');
    if (p) { const x = p.axes[0] || 0, y = p.axes[1] || 0, d = i => p.buttons[i]?.pressed; if (Math.abs(x) > .3) u.x = x; if (Math.abs(y) > .55) u.y = -Math.sign(y); if (d(12)) u.y = 1; if (d(13)) u.y = -1; if (d(14)) u.x = -1; if (d(15)) u.x = 1; const was = this.was ||= {}; for (const [b, k] of [[2, 'L'], [3, 'H'], [0, 'H'], [1, 'G'], [4, 'S'], [6, 'S'], [5, 'T'], [7, 'T']]) { if (d(b) && !was[b]) { if (k === 'T') this.sw = 1; else G.press(0, k); } was[b] = d(b); } }
    const e = edge[0]; Object.assign(u, { L: e.L, H: e.H, G: e.G, S: e.S, T: this.sw }); edge[0] = {}; edge[1] = {}; this.sw = 0; return out;
  }
  /* true when main.js has nothing to add. Whatever the player has no part in is quieter, and never slows the game down */
  hear(e) {
    if (this.quiet) return false; const { G } = this, { sim, snd, fx, say, juice, Z, $ } = G, f = sim.f[e.i], x = e.x ?? f?.x ?? 0, name = f && G.NAMES[f.id], mine = e.i === undefined || e.i === 0 || e.by === 0 || sim.f[e.i]?.at === 0 && e.k !== 'swing';
    if (e.k === 'buzzer') { snd.play('ko', 1.5, 0); snd.play('rail', .8, x, .2); snd.play('cheer', 1, x, .1); G.rails.hit(x > 0 ? 1 : -1, .8); G.crowdUp(); say(name + ' IS IN', 1300, 'low lime'); return true; }
    if (e.k === 'aim') { if (!e.i) snd.play('tick', 1.2, x); return true; }
    if (e.k === 'weak') { if (mine) snd.play('parry', .7, x); return true; }
    if (e.k === 'sent') { snd.play('boom', .9, x); snd.play('whip', 1, x); fx.burst('heavy', x, 1.1, Z + .15, 2.2, e.d * Math.PI / 2); juice.slow = mine ? [.35, 24, 1.6, .12, 1] : [juice.slow[0], juice.slow[1], juice.slow[2], .07, 1]; return true; }
    if (e.k === 'out') { snd.play('rail', 1.2, x); snd.play('slam', 1, x, .05); snd.play('ooh', 1.1, x); snd.play('cheer', 1, x, .3); G.rails.hit(e.d, 1.2); fx.burst('wall', x + e.d * .3, 1, Z + .1, 1.8); G.crowdUp(); say(e.i ? name + ' IS OUT' : 'YOU\'RE OUT', 1400, 'hot'); if (mine) juice.slow = [.35, 34, 2, .13, 1]; if (!e.i) { this.spect = 1; G.later(2400, () => this.end(e.place)); } return true; }
    if (e.k === 'over') { if (this.spect) return true; juice.slow = [.4, 50, 2, .05, 1]; say('LAST ONE STANDING', 1800, 'lime'); snd.duck(.1); snd.play('ko', 1); snd.play('cheer', 1, 0, .4); G.later(2400, () => this.end(1)); return true; }
    if (mine) return false; if (['ready', 'hold', 'misread'].includes(e.k)) return true;
    const was = juice.slow; this.quiet = 1; G.hear(e); this.quiet = 0; const now = juice.slow; juice.slow = [was[0], was[1], was[2], Math.max(was[3], Math.min(now[3], .025)), now[4]]; return true;
  }
  end(place) {
    const { G } = this, { $, sim } = G; if (G.state !== 'play' && G.state !== 'pause') return; G.state = 'won'; document.body.classList.remove('play'); $('#big').className = ''; $('#won').hidden = false; const n = this.me().outs; $('#won b').textContent = place === 1 ? 'YOU WIN' : 'YOU CAME ' + nth(place); $('#won span').textContent = `${n ? `You threw out ${n}` : 'You threw nobody out'}. ${place === 1 ? 'Last one standing' : `Last ${sim.all > 4 ? 'of ' + sim.all : 'one standing wins'}`}.`.replace('Last of', 'Out of'); $('#won p').textContent = ''; $('#pause').hidden = true; $('#again').textContent = 'GO AGAIN'; $('#again').focus(); G.snd.play('bell', 1); G.snd.duck(1);
  }
  /* everybody in the picture on a wide screen; on an upright phone the player and whoever is near */
  camera(dt) {
    const { G } = this, { sim, cam, C, Z, aim } = G, e = r => 1 - Math.pow(1 - r, dt), T = G.tall(), me = this.me(), L = sim.left(), q = me.on && !me.out ? me : L[0] || me, near = T > 1.7 ? L.filter(f => f === q || f.i === q.at || Math.abs(f.x - q.x) < 1.6) : L, xs = near.length ? near.map(f => f.enter ? cl(f.x, -EDGE, EDGE) : f.x) : [0]; for (const f of sim.f) if (f.on && f.out && f.outT < 60) xs.push(cl(f.x, -EDGE - .8, EDGE + .8));
    const lo = Math.min(...xs), hi = Math.max(...xs), wide = hi - lo, half = Math.tan(cam.fov * Math.PI / 360) * cam.aspect, want = Math.max(4.7 * T * (T > 1.7 ? .82 : 1), (wide / 2 + .95) / half); const J = G.juice.slow, dt1 = Math.pow(.95, dt); J[2] *= dt1; J[3] *= Math.pow(.84, dt); G.juice.slow = J; C.d += (want - J[2] * .22 - C.d) * e(.045); C.x += (cl((lo + hi) / 2, -3, 3) - C.x) * e(.07); C.y += (1.2 + Math.max(0, C.d - 6) * .05 - C.y) * e(.05);
    const j = () => (Math.random() - .5) * J[3]; cam.up.set(0, 1, 0); cam.position.set(C.x * .94 + j(), C.y + .3 + j(), Z + C.d); aim.set(C.x, C.y - .02 * T, Z); cam.lookAt(aim);
  }
  hud() {
    const { G } = this, { $, sim, bar, put, NAMES, POWERS } = G, me = this.me(), box = $('#rum'); bar('.a .bar i', me.hp / 100); bar('.a .bar b', me.lag / 100); bar('.a .mt i', me.pw / 100); put('.afull', me.pw >= 100 || me.pow > 0, v => $('.a').classList.toggle('full', v)); put('.alow', me.hp <= 26, v => $('.a').classList.toggle('low', v)); put('.atag', me.out ? '' : me.pow ? POWERS[me.id].name : me.pw >= 100 ? G.choice(me) : '', v => { $('.a .tag').textContent = v; });
    for (const f of sim.f) if (f.i) { let q = this.seen[f.i]; if (!q) { const d = document.createElement('div'); d.innerHTML = `<img src="${face(f.id)}" alt=""><span>${NAMES[f.id]}</span><u><i></i></u>`; q = this.seen[f.i] = { d, b: d.querySelector('i') }; box.append(d); } const c = (f.out ? 'out' : f.hp <= 26 ? 'low' : '') + (me.at === f.i && !f.out && !me.out ? ' at' : ''); if (q.c !== c) q.d.className = q.c = c; const w = Math.round(f.hp); if (q.w !== w) { q.w = w; q.b.style.transform = `scaleX(${w / 100})`; } if (!f.on && sim.f.length > MOST && !q.gone) { q.gone = 1; q.d.remove(); } }
    const R = $('.a .read'), P = me.grip; if (R.classList.contains('held') && !(P && P.by && P.n <= P.till)) R.className = 'read';
    const n = sim.wait4(), now = sim.phase === 'intro' ? '' : n ? `NEXT ${n}` : sim.left().length > 1 ? 'LAST ONE WINS' : ''; put('rnext', now, v => { $('#rnext').textContent = v; }); put('rsoon', n > 0 && n <= 3, v => { $('#rnext').classList.toggle('soon', v); });
    /* YOU over his head, and a mark over whoever he is going for */
    const W = innerWidth, H = innerHeight, at = (d, f, on) => { if (d.hidden !== !on) d.hidden = !on; if (!on) return; this.v.set(G.glide(f.x, f.x0), (sim.art[f.id].tall || 1.8) * (f.mv === 'down' ? .5 : 1) + .16 + f.up, G.Z + f.z).project(G.cam); d.style.transform = `translate(${((this.v.x + 1) / 2 * W).toFixed(1)}px,${((1 - this.v.y) / 2 * H).toFixed(1)}px)`; }, him = sim.foe(me), play = sim.phase !== 'over' && me.on && !me.out; at(this.mark[0], me, play); at(this.mark[1], him, play && him !== me && him.on && !him.out && !him.enter); put('rgo', him.weak || him.hp <= OVER || him.hp <= GRIP && Math.abs(him.x) > EDGE - NEARLY - 1.4, v => { this.mark[1].classList.toggle('go', !!v); });
  }
}
