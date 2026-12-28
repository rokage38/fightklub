/* The Royal Rumble on the screen: who comes in, the camera round all of them, their faces along the top, the buzzer, and the end of it. The rules are in rumble.js; main.js draws the fighters.
   G: what main.js lends it. mine: which one the player is, 0 but with friends (party.js) */
import { GRIP, HANG, MOST, Rumble, Rumbler } from './rumble.js';
import { all as anthems, anthemOf } from './anthems.js';
import { JUNK, LITTER, wait } from './heckle.js';
import { Walkout } from './walkout.js';
import { WALK } from '../world/world.js';
import { EDGE, NONE } from './sim.js';
import { CAST } from './lobby.js';
import { Party } from './party.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, face = id => new URL(`../art/${id}-face.webp`, import.meta.url).href, TH = ['', '1ST', '2ND', '3RD'], nth = n => TH[n] || n + 'TH';
export class Ring {
  constructor(G) { this.G = G; this.on = false; this.quiet = 0; this.size = MOST; this.mine = 0; this.v = new G.THREE.Vector3(); const { $ } = G; this.party = new Party(this, G.lobby1, () => this.panel()); $('#rface').onclick = () => { if (this.party.on) { this.party.quit(); return; } this.shut(); }; $('#rfr').onclick = () => { this.wake(); this.party.open(this.who()); this.panel(); }; $('#rgo').onclick = () => { this.wake(); this.party.start(); this.panel(); }; $('#rjoin').onclick = () => { this.wake(); this.choose(); this.party.join(); this.panel(); }; $('#rumb').onclick = () => { this.wake(); this.choose(); }; }
  wake() { this.G.full(true); this.G.snd.start(); }
  who() { const { kept } = this.G, w = kept(); return CAST.includes(w) ? w : this.G.opt.who; }
  shut() { const { $ } = this.G; $('#rpick').hidden = true; this.panel(); }
  /* who are you: on your own one press and it starts. With friends it is the list of who is in */
  choose() { const { $ } = this.G; $('#test').hidden = true; $('#rpick').hidden = false; this.bad = ''; this.sig = ''; this.panel(); }
  panel() {
    const { G } = this, { $, NAMES, opt } = G, P = this.party; if (!P) return; const q = P.seen, idle = !P.on && !this.on && (G.state === 'title' || G.state === 'pick'), J = $('#rjoin'); J.hidden = !(idle && q); if (q) J.textContent = `JOIN ${NAMES[q.who] || 'THE'}${NAMES[q.who] ? '\'S' : ''} RUMBLE`; if ($('#rpick').hidden) return;
    const men = P.men.filter(m => m.who), me = P.mine, fill = P.host ? P.fill : P.fills || [], sig = JSON.stringify([P.role, P.word, P.busy, men.map(m => [m.k, m.who, m.on, m.load]), me?.who, fill, this.loading, !!P.net, this.bad, !!q]); if (sig === this.sig) return; this.sig = sig;
    $('#rpick p').textContent = this.loading && P.on ? this.loading : P.on ? P.word || (P.host ? men.length > 1 ? `${men.length} OF YOU ARE IN${fill.length ? `, AND ${fill.length} FROM THE COMPUTER` : ''}` : 'EVERYBODY WITH THE GAME OPEN SEES A JOIN BUTTON NOW' : P.busy ? 'THEY\'RE IN THE MIDDLE OF ONE. YOU\'RE IN THE NEXT' : `YOU'RE IN. WAITING FOR ${P.name} TO START`) : P.word || this.bad || this.loading || 'Pick who you are to play the computer, or bring your friends in.';
    $('#rfr').hidden = P.on || !!this.loading; $('#rfr').textContent = q ? `JOIN ${P.name}` : 'PLAY WITH FRIENDS'; $('#rgo').hidden = !P.host || !!this.loading; $('#rgo').textContent = men.length > 1 ? 'START' : 'START WITHOUT THEM'; $('#rface').textContent = P.on ? 'LEAVE' : 'BACK';
    $('#rpick .men').replaceChildren(...CAST.map(id => { const b = document.createElement('button'), m = men.find(k => k.who === id), own = m && m === me; b.className = 'mate' + (own ? ' me' : m ? ' in' : ''); b.innerHTML = `<img src="${face(id)}" alt=""><b>${NAMES[id]}</b>${P.on ? `<i>${own ? 'YOU' : m ? 'IN' : fill.includes(id) ? 'COMPUTER' : '&nbsp;'}</i>` : ''}`; b.disabled = !!this.loading || P.on && !!m; b.onclick = () => { if (P.on) { P.face(id); return; } opt.who = id; this.wake(); G.snd.play('scratch'); this.go().catch(e => { console.warn(e); this.loading = ''; this.bad = 'That didn\'t load. Check your connection and try again.'; this.panel(); }); }; return b; }));
  }
  /* the small set of pictures for everybody, on a computer too: eight sets of the big ones is more than a graphics card should have to hold, and a phone gets them smaller still. Everybody is in from the start, so they all have to be there */
  async go() {
    if (this.party.on) { if (this.party.host) this.party.start(); return; } const { opt } = this.G, who = opt.who, line = [who, ...CAST.filter(id => id !== who).sort(() => Math.random() - .5).slice(0, this.size - 1)], ok = await this.set(line, line.length, { seed: Math.random() * 1e9 | 0, people: [0], me: 0, start: line.length }); if (ok) this.begin();
  }
  /* the end of a story: who has got this far, and whoever is still after them */
  async tale(who, size, step) {
    this.G.opt.who = who; this.hush = 1; const line = [who, ...CAST.filter(id => id !== who).sort(() => Math.random() - .5).slice(0, size - 1)], ok = await this.set(line, 2, { seed: Math.random() * 1e9 | 0, people: [0], me: 0, start: 2 }, step).finally(() => { this.hush = 0; }); if (!ok) return false; const { sim, run, get } = ok; this.begin();
    (async () => { for (const id of line.slice(2)) { if (this.run !== run) return; await get(id).catch(() => { const i = sim.line.indexOf(id); if (i >= 0) sim.line.splice(i, 1); }); } })(); return true;
  }
  /* with friends everybody has to have all of them before it starts */
  net1(l, step) { this.G.travel(l.place); this.G.$('#rpick').hidden = false; return this.set(l.line, l.line.length, { seed: l.seed, people: l.people, me: l.me, start: Math.min(MOST, l.line.length) }, step); }
  async set(line, first, { seed, people, me, start }, step) {
    this.G.snd.bring(WALK); const { G } = this, { $, opt, art } = G, run = this.run = {}; G.begun(); G.full(true); G.sim = null; G.state = 'load'; document.body.classList.remove('play', 'rumble'); $('#won').hidden = $('#pause').hidden = true; $('#test').hidden = true; $('#rjoin').hidden = true; $('#rpick').hidden = !!this.hush; this.on = true; this.sig = this.bad = ''; this.loading = 'LOADING'; this.panel(); for (const k in art) if (!line.includes(k) || !art[k].low) { G.drop(art[k]); delete art[k]; } for (const c of [...G.cards, G.both, G.arms, G.arms2]) c.forget();
    const parts = {}, tell = () => { if (this.run !== run || G.state !== 'load') return; const p = Math.round(line.slice(0, first).reduce((a, k) => a + (art[k] ? 1 : parts[k] || 0), 0) / first * 100); step?.(p); this.loading = `LOADING ${p}%`; this.panel(); }, get = async id => { art[id] ||= Object.assign(await G.loadArt(id, G.base, true, q => { parts[id] = q; tell(); }, false, G.coarse && line.length > 5 ? .7 : 1), { low: 1 }); tell(); }, sure = id => get(id).catch(() => new Promise(r => setTimeout(r, 1500)).then(() => get(id)));
    if (first > 2) for (const id of line.slice(0, first)) { await sure(id); if (this.run !== run) return null; } else await Promise.all(line.slice(0, first).map(get)); if (this.run !== run) return null;
    this.mine = me; const make = () => new Rumble(art, seed, line, { start, people, walk: !this.hush && start === line.length ? Math.round(start * WALK.each * 60) : 0 }), sim = this.sim1 = make(); this.brains = line.map((_, i) => new Rumbler(i, G.LEVEL[opt.lvl] * .85)); return { sim, run, get, brains: this.brains, make, hear: e => { try { G.hear(e); } catch (x) { console.warn('A noise went wrong', e.k, x); } } };
  }
  waiting(l) { this.loading = l.length ? 'WAITING FOR ' + l.join(', ') : 'READY'; this.panel(); }
  begin() {
    const { G } = this, { $ } = G, sim = G.sim = this.sim1; this.loading = ''; this.sig = ''; $('#rpick').hidden = true; $('#won').hidden = $('#pause').hidden = true; for (const a of [G.green, G.inkT, G.back, G.heat]) a.fill(0); G.faced.fill(0); G.rails.still(); G.thrown.still(); G.state = 'play'; const B = document.body; B.dataset.at = ''; B.classList.add('play', 'rumble'); B.classList.toggle('many', sim.all > 5); $('#hud').classList.add('on'); $('.a .nm').textContent = G.NAMES[sim.f[this.mine]?.id || sim.line[this.mine - sim.f.length]]; $('.a .pips').innerHTML = ''; $('#ask').textContent = ''; this.seen = {}; $('#rum').replaceChildren(); this.mark = this.mark || ['me', 'him'].map(k => { const d = document.createElement('div'); d.className = 'mk ' + k; $('#hud').append(d); return d; });
    for (const c of G.cards) c.mat.color.set(G.here().tint); G.wake(); G.snd.duck(1); G.snd.score(G.tuneOf()); G.snd.play('bell', 1, 0, 1.6); G.snd.anthem(null); for (const A of anthems([...sim.f.map(f => f.id), ...sim.line])) G.snd.bring(A); this.king = this.party.on && this.party.king || ''; const out = sim.walk > sim.t; if (!out) G.say('ROYAL RUMBLE', 1500); this.walker ||= new Walkout($('#walk'), G.base); if (out) { this.full = sim.walk; const ids = sim.f.map(f => f.id).sort((a, b) => (a === this.king) - (b === this.king)); this.walker.begin(ids, WALK.each * 60, sim.f[this.mine]?.id, this.king); G.snd.anthem(WALK, (sim.walk - sim.t) / 60); } if (this.king && !out) G.later(1700, () => { if (G.sim === sim) G.say(this.king === sim.f[this.mine]?.id ? 'YOU HAVE THE CROWN' : `${G.NAMES[this.king]} HAS THE CROWN`, 1300, 'low lime'); }); if (!this.crown) { this.crown = document.createElement('div'); this.crown.className = 'mk crown'; $('#hud').append(this.crown); } G.settle(); this.spect = 0; this.place = 0;
  }
  /* the host has gone, and it goes on with another */
  heir(word) { const { G } = this, { $ } = G; G.say(word, 3500, 'low lime'); if (G.state === 'won') { const P = this.party; $('#again').disabled = !P.host; $('#again').textContent = P.host ? 'GO AGAIN' : `WAITING FOR ${P.name}`; } }
  /* what main.js steps when it is not only on this device */
  get net() { return this.on && this.party.net || null; }
  nothing() { return NONE(); }
  /* back to the list of who is in, or out of it altogether */
  away() { this.loading = ''; if (this.on) this.G.leave(); this.choose(); }
  gone(word) { this.loading = ''; if (this.on) this.G.leave(); if (word) { this.choose(); this.bad = word; this.panel(); } else this.shut(); }
  stop() { this.walker?.end(); this.on = false; this.run = null; this.loading = ''; this.mine = 0; const { G } = this; document.body.classList.remove('rumble', 'many'); for (const k in G.art) { G.drop(G.art[k]); delete G.art[k]; } for (const c of G.cards) { c.forget(); c.at(0, 0, 0, false); } for (const c of [G.both, G.arms, G.arms2]) c.forget(); G.arms.m.visible = G.arms2.m.visible = false; for (const m of G.aura) if (m) m.visible = false; }
  /* somebody still waiting to come in has nobody of their own yet */
  me() { return this.G.sim.f[this.mine] || this.none(); }
  none() { const { sim } = this.G, i = this.mine, id = sim.line[i - sim.f.length]; return { i, id, at: -1, on: 0, out: 0, hp: 100, lag: 100, pw: 0, pow: 0, outs: 0, x: 0, x0: 0, up: 0, mv: 'idle', yet: 1 }; }
  /* is it worth stopping the street for: something the player is in, or watching */
  near(f) { const s = this.G.sim; return !s.rumble || f.i === this.mine || f.at === this.mine || !this.me().on; }
  hands(p) { const { sim } = this.G, u = this.own(p); return sim.f.map((f, i) => i ? this.brains[i].think(sim) : u); }
  own(p = [...(navigator.getGamepads?.() || [])].filter(Boolean)[0]) {
    const { G } = this, { held, pad, edge } = G, u = NONE(), ax = (a, b) => (held[b] ? 1 : 0) - (held[a] ? 1 : 0); u.x = ax('KeyA', 'KeyD') || pad.x || ax('ArrowLeft', 'ArrowRight'); u.y = ax('KeyS', 'KeyW') || pad.y || ax('ArrowDown', 'ArrowUp');
    if (p) { const x = p.axes[0] || 0, y = p.axes[1] || 0, d = i => p.buttons[i]?.pressed; if (Math.abs(x) > .3) u.x = x; if (Math.abs(y) > .55) u.y = -Math.sign(y); if (d(12)) u.y = 1; if (d(13)) u.y = -1; if (d(14)) u.x = -1; if (d(15)) u.x = 1; const was = this.was ||= {}; for (const [b, k] of [[2, 'L'], [3, 'H'], [0, 'H'], [1, 'G'], [4, 'S'], [6, 'X']]) { if (d(b) && !was[b]) G.press(0, k); was[b] = d(b); } }
    const e = edge[0]; Object.assign(u, { L: e.L, H: e.H, G: e.G, S: e.S, X: e.X }); edge[0] = {}; edge[1] = {}; return u;
  }
  /* true when main.js has nothing to add. Whatever the player has no part in is quieter, and never slows the game down */
  hear(e) {
    if (this.quiet) return false; const { G } = this, { sim, snd, fx, say, juice, Z, $ } = G, f = sim.f[e.i], x = e.x ?? f?.x ?? 0, name = f && G.NAMES[f.id], M = this.mine, mine = e.i === undefined || e.i === M || e.by === M || sim.f[e.i]?.at === M && e.k !== 'swing';
    if (e.k === 'buzzer') { snd.play('ko', 1.5, 0); snd.play('rail', .8, x, .2); snd.play('cheer', 1, x, .1); G.rails.hit(x > 0 ? 1 : -1, .8); G.crowdUp(); say(e.i === M ? 'YOU\'RE IN' : name + ' IS IN', 1300, 'low lime'); return true; }
    if (e.k === 'aim') { if (e.i === M) snd.play('tick', 1.2, x); return true; }
    if (e.k === 'weak') { if (mine) snd.play('parry', .7, x); return true; }
    if (e.k === 'hang') { snd.play('rail', 1.2, x); snd.play('ooh', 1, x); G.rails.hit(e.d, 1); fx.burst('wall', x - e.d * .2, 1, Z + .1, 1.4); G.crowdUp(); if (e.i !== M) say(name + ' HANGS ON', 1100, 'low up'); if (mine) juice.slow = [.45, 20, 1.6, .1, 1]; if (e.i === M) navigator.vibrate?.(60); return true; }
    if (e.k === 'junk') { snd.play('whip', e.i === M ? 1 : .6, x); return true; }
    if (e.k === 'missed') { G.thrown.land(LITTER[e.what], 'j' + e.i, x, false); snd.play('clatter', .5, x); return true; }
    if (e.k === 'junked') { G.thrown.land(LITTER[e.what], 'j' + e.by, x, true); snd.play('clatter', 1, x); snd.play(e.held ? 'block' : 'light', 1, x); fx.burst(e.held ? 'block' : 'light', x, 1.4, Z + .15, .9, 0); if (e.i === M) navigator.vibrate?.(40); if (e.i === M || e.by === M) say(e.i === M ? `THAT WAS ${G.NAMES[sim.f[e.by].id]}` : e.held ? `${name} BLOCKED IT` : `GOT ${name}`, 900, 'low lime'); return true; }
    if (e.k === 'pull') { if (e.i === M) snd.play('tick', 1 + f.climb * .8, x); G.rails.hit(f.hang, .12); return true; }
    if (e.k === 'slips') { G.rails.hit(f.hang, .5); snd.play('rail', .5, x); return true; }
    if (e.k === 'climb') { snd.play('cheer', .9, x); snd.play('rail', .7, x); G.rails.hit(x > 0 ? 1 : -1, .6); say(e.i === M ? 'BACK IN' : name + ' IS BACK IN', 1100, 'low lime'); return true; }
    if (e.k === 'sent') { snd.play('boom', .9, x); snd.play('whip', 1, x); fx.burst('heavy', x, 1.1, Z + .15, 2.2, e.d * Math.PI / 2); juice.slow = mine ? [.35, 24, 1.6, .12, 1] : [juice.slow[0], juice.slow[1], juice.slow[2], .07, 1]; return true; }
    if (e.k === 'out') { snd.play('rail', 1.2, x); snd.play('slam', 1, x, .05); snd.play('ooh', 1.1, x); snd.play('cheer', 1, x, .3); G.rails.hit(e.d, 1.2); fx.burst('wall', x + e.d * .3, 1, Z + .1, 1.8); G.crowdUp(); say(e.i === M ? 'YOU\'RE OUT' : f.id === this.king && sim.f[e.by] && e.by !== e.i ? e.by === M ? 'YOU TOOK THE CROWN' : `${G.NAMES[sim.f[e.by].id]} TOOK THE CROWN` : name + ' IS OUT', 1400, 'hot'); if (mine) juice.slow = [.35, 34, 2, .13, 1]; if (e.i === M) { this.spect = 1; this.place = e.place; if (!this.net) G.later(2400, () => this.end(e.place)); } return true; }
    if (e.k === 'over') { if (this.spect && !this.net) return true; if (this.net) this.party.over(sim); juice.slow = [.4, 50, 2, .05, 1]; say('LAST ONE STANDING', 1800, 'lime'); G.another(); { const A = anthemOf(sim.f[e.w].id); if (A) snd.anthem(A, .5); } snd.duck(.1); snd.play('ko', 1); snd.play('cheer', 1, 0, .4); G.later(2400, () => this.end(this.place || 1)); return true; }
    if (mine) return false; if (['ready', 'hold', 'misread'].includes(e.k)) return true;
    const was = juice.slow; this.quiet = 1; G.hear(e); this.quiet = 0; const now = juice.slow; juice.slow = [was[0], was[1], was[2], Math.max(was[3], Math.min(now[3], .025)), now[4]]; return true;
  }
  /* what is in the air from the ones who are out, where it is going to land, and where the player is aiming if he is one of them */
  /* who is walking out now */
  parade() {
    const { G } = this, { sim } = G, W = this.walker; if (!W?.on) return; const n = sim.people.length, seen = sim.people.filter(i => sim.f[i]?.past).length, me = sim.f[this.mine]?.past;
    if (W.at(sim.t, sim.walk, me ? n > 1 ? `WAITING FOR ${n - seen} MORE` : '' : G.coarse ? 'TAP A PUNCH TO SKIP' : 'PRESS A PUNCH TO SKIP')) G.snd.play('beat', 1, 0); if (!W.on) { G.say('ROYAL RUMBLE', 1300); if (sim.walk < this.full) G.snd.anthem(WALK, 0); G.snd.play('bell', 1, 0); G.crowdUp(); const f = G.$('#flash'); f.className = ''; void f.offsetWidth; f.className = 'go'; }
  }
  litter() {
    const { G } = this, { THREE, sim, Z, thrown, scene } = G, me = this.me(), spot = (i, colour) => { const m = (this.spots ||= [])[i] ||= (() => { const g = new THREE.Mesh(new THREE.RingGeometry(.26, .36, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false })); g.renderOrder = -.2; scene.add(g); return g; })(); m.visible = true; m.material.color.set(colour); return m; }; for (const m of this.spots || []) if (m) m.visible = false; let n = 1; const flying = new Set();
    for (const J of sim.junk) { const kind = LITTER[J.what], i = 'j' + J.by, q = Math.min(1, J.t / JUNK.FLY), m = spot(n++, '#ff5a3c'); thrown.lob(kind, i, J.x, q); flying.add(kind + i); m.position.set(J.x, .02, Z); m.scale.setScalar(1.5 - q * .6); m.material.opacity = .25 + q * .5; }
    /* a guess about somebody else's press that turned out wrong */
    for (const k of this.flew || []) if (!flying.has(k) && thrown.made[k] && !thrown.loose.some(o => o.g === thrown.made[k])) thrown.made[k].visible = false; this.flew = flying;
    if (this.heckling) { const m = spot(0, '#c8ff2e'), ready = me.tw <= 0; m.position.set(me.tx, .022, Z); m.scale.setScalar(ready ? 1.25 + .1 * Math.sin(performance.now() / 110) : 1); m.material.opacity = ready ? .95 : .3; }
  }
  get heckling() { const m = this.me(), { sim, state } = this.G; return !!this.net && !!m.out && !m.on && m.tx !== undefined && sim.phase === 'fight' && state === 'play'; }
  end(place) {
    const { G } = this, { $, sim } = G; if (G.state !== 'play' && G.state !== 'pause') return; if (G.tale(place)) return; G.state = 'won'; document.body.classList.remove('play'); $('#big').className = ''; $('#won').hidden = false; const n = this.me().outs; $('#won b').textContent = place === 1 ? 'YOU WIN' : 'YOU CAME ' + nth(place); $('#won span').textContent = `${n ? `You threw out ${n}` : 'You threw nobody out'}. ${place === 1 ? 'Last one standing' : `Last ${sim.all > 4 ? 'of ' + sim.all : 'one standing wins'}`}.`.replace('Last of', 'Out of'); $('#won p').textContent = ''; $('#pause').hidden = true; const P = this.party; $('#again').disabled = P.on; /* not straight away: somebody is still hammering that button */ if (P.host) setTimeout(() => { $('#again').disabled = false; }, 2500); $('#again').textContent = P.on && !P.host ? `WAITING FOR ${P.name}` : 'GO AGAIN'; this.scores(); if (!P.on) $('#again').focus(); G.snd.play('bell', 1); G.snd.duck(1);
  }
  scores() { const { $, NAMES, state } = this.G, l = this.party.score; if (l && state === 'won') $('#won p').textContent = 'POINTS SO FAR: ' + l.map(([w, n]) => `${NAMES[w]} ${n}`).join(', '); }
  /* everybody in the picture on a wide screen; on an upright phone the player and whoever is near */
  camera(dt) {
    this.parade(); this.litter(); const { G } = this, { sim, cam, C, Z, aim } = G, e = r => 1 - Math.pow(1 - r, dt), T = G.tall(), me = this.me(), L = sim.left(), q = me.on && !me.out ? me : this.heckling ? { x: me.tx, at: -1 } : L[0] || me, near = T > 1.7 ? L.filter(f => f === q || f.i === q.at || Math.abs(f.x - q.x) < 1.6) : L, hung = f => f.hang * (EDGE + (T > 1.7 ? .75 : 1.15)), xs = near.length ? near.map(f => f.hang ? hung(f) : f.enter ? cl(f.x, -EDGE, EDGE) : f.x) : [q.x || 0]; for (const f of sim.f) if (f.on && f.out && f.outT < 60) xs.push(cl(f.x, -EDGE - .8, EDGE + .8));
    const lo = Math.min(...xs), hi = Math.max(...xs), wide = hi - lo, half = Math.tan(cam.fov * Math.PI / 360) * cam.aspect, want = Math.max(4.7 * T * (T > 1.7 ? .82 : 1), (wide / 2 + .95) / half); const J = G.juice.slow, dt1 = Math.pow(.95, dt); J[2] *= dt1; J[3] *= Math.pow(.84, dt); G.juice.slow = J; C.d += (want - J[2] * .22 - C.d) * e(.045); const far = T > 1.7 && near.some(f => f.hang) ? 3.8 : 3; C.x += (cl((lo + hi) / 2, -far, far) - C.x) * e(.07); C.y += (1.2 + Math.max(0, C.d - 6) * .05 - C.y) * e(.05);
    const j = () => (Math.random() - .5) * J[3]; cam.up.set(0, 1, 0); cam.position.set(C.x * .94 + j(), C.y + .3 + j(), Z + C.d); aim.set(C.x, C.y - .02 * T, Z); cam.lookAt(aim);
  }
  hud() {
    const { G } = this, { $, sim, bar, put, NAMES, POWERS } = G, me = this.me(), box = $('#rum'); bar('.a .bar i', me.hp / 100); bar('.a .bar b', me.lag / 100); bar('.a .mt i', me.pw / 100); put('.afull', me.pw >= 100 || me.pow > 0, v => $('.a').classList.toggle('full', v)); put('.alow', me.hp <= GRIP, v => $('.a').classList.toggle('low', v)); put('.atag', me.out ? '' : me.pow ? POWERS[me.id].name : me.pw >= 100 ? G.choice(me) : '', v => { $('.a .tag').textContent = v; });
    for (const f of sim.f) if (f.i !== this.mine) { let q = this.seen[f.i]; if (!q) { const d = document.createElement('div'); d.innerHTML = `<img src="${face(f.id)}" alt=""><span>${NAMES[f.id]}</span><u><i></i></u>${f.id === this.king ? '<em></em>' : ''}`; q = this.seen[f.i] = { d, b: d.querySelector('i') }; box.append(d); } const c = (f.out ? 'out' : (f.hp <= GRIP ? 'low' : '') + (f.hang ? ' hang' : '')) + (me.at === f.i && !f.out && !me.out ? ' at' : ''); if (q.c !== c) q.d.className = q.c = c; const w = Math.round(f.hp); if (q.w !== w) { q.w = w; q.b.style.transform = `scaleX(${w / 100})`; } }
    const R = $('.a .read'), P = me.grip; if (R.classList.contains('held') && !(P && P.by !== this.mine && P.n <= P.till)) R.className = 'read';
    const n = sim.wait4(), now = this.net && !this.net.t ? 'WAITING FOR THE OTHERS' : sim.phase === 'intro' ? '' : me.yet ? `YOU'RE IN SOON. NEXT ${n}` : n ? `NEXT ${n}` : sim.left().length > 1 ? sim.all > 5 && sim.left().length > 2 ? `${sim.left().length} LEFT` : 'LAST ONE WINS' : ''; put('rnext', now, v => { $('#rnext').textContent = v; }); put('rsoon', n > 0 && n <= 3, v => { $('#rnext').classList.toggle('soon', v); });
    /* YOU over his head, and a mark over whoever he is going for */
    const W = innerWidth, H = innerHeight, at = (d, f, on) => { if (d.hidden !== !on) d.hidden = !on; if (!on) return; this.v.set(G.glide(f.x, f.x0), (sim.art[f.id].tall || 1.8) * (f.mv === 'down' ? .5 : 1) + .16 + f.up, G.Z + f.z).project(G.cam); const x = (this.v.x + 1) / 2 * W, y = (1 - this.v.y) / 2 * H, side = Math.min(W * .24, 100); d.style.transform = `translate(${cl(x, side, W - side).toFixed(1)}px,${Math.max(y, d === this.mark[1] || x < W * .4 ? H * .24 : 70).toFixed(1)}px)`; }, him = me.yet ? me : sim.foe(me), play = sim.phase !== 'over' && me.on && !me.out; at(this.mark[0], me, play && !me.hang); const K1 = this.king && sim.f.find(f => f.id === this.king); at(this.crown, K1 || me, !!K1 && K1.on && !K1.out && !K1.hang && sim.phase !== 'over'); at(this.mark[1], him, play && !me.hang && him !== me && him.on && !him.out && !him.enter); put('rgo', him.hang ? 'KNOCK THEM OFF' : him.weak ? 'ONE BIG HIT' : him.hp <= GRIP ? 'INTO THE RAILS' : '', v => { this.mark[1].classList.toggle('go', !!v); this.mark[1].dataset.t = v; });
    /* he is on the rail himself: what to do, how far up he is, and how long his arms will last */
    { const h = this.heckling, J = $('#junk'); put('rjunk', h, v => { J.hidden = !v; }); if (h) { put('rjn', !!me.tn, v => J.classList.toggle('done', v)); put('rjr', me.tw <= 0, v => J.classList.toggle('ready', v)); J.querySelector('i').style.transform = `scaleX(${(1 - Math.min(1, me.tw / (me.tn ? wait(sim) : JUNK.FIRST))).toFixed(3)})`; } }
    const K = $('#cling'), on = !!me.hang && play; put('rcling', on, v => { K.hidden = !v; }); if (on) { K.querySelector('i').style.transform = `scaleX(${Math.min(1, me.climb).toFixed(3)})`; put('rlate', me.hangT > HANG * .7, v => K.classList.toggle('late', v)); }
  }
}
