/* The game: flat animated fighters in 3D arenas. The rules are in sim.js, the pictures in art/, and everything that makes it this game and not another in world/. */
import * as THREE from 'three';
import { buildStage } from './stage.js';
import { Wreck } from './scenery.js';
import { buildCrowd } from './crowd.js';
import { FX } from './fx.js';
import * as snd from './audio.js';
import { Monkey } from './monkey.js';
import { Sim, Brain, NONE, NAMES, POWERS, ROLL } from './sim.js';
import { SPECIAL } from './specials.js';
import { Lights } from './lights.js';
import { behind, front } from './grip.js';
import { GRABS, lands, thrown as throwOf } from './grabs.js';
import { ALT, CALL, CALL2, HURT, OPEN_AT, SILENCE, TIME } from './call.js';
import { Beam } from './beam.js';
import { Card, Front, Still, loadArt, drop, unpack, GPU } from './sprite.js';
import { sitting } from './chains.js';
import { named } from './combos.js';
import { Rails } from './rails.js';
import { Thrown, make } from './thrown.js';
import { all as anthems, anthemOf, HITS, keyOf } from './anthems.js';
import { SHOT, winding } from './shot.js';
import { Props } from './props.js';
import { Cannon } from './cannon.js';
import { Motor } from './motor.js';
import { Week } from './week.js';
import { Vault } from './vault.js';
import { Cell } from './cell.js';
import { CAST, Lobby } from './lobby.js';
import { FIGHTS, GAME, PLACES, START } from '../world/world.js';
import { of } from './cast.js';
import { Film } from './film.js';
import { Hack } from './hack.js';
import { FIN, FIN2, ending, version } from './fin.js';
import { Demolish } from './demolish.js';
import { Online } from './online.js';
import { Story } from './story.js';
import { School } from './school.js';
import { FaceOff } from './faceoff.js';
import { ChargeOff } from './charge.js';
import { Ring } from './ring.js';
import { Drama } from './drama.js';
import { coming, HEARD, Reel, last as winner, nose, triumph, walkon, walks } from './reel.js';
import { FILMED, instead, LEAD, story as scenes } from './scenes.js';
import { WORLDS } from '../world/worlds.js';
import { pace } from './net.js';
import { Locker, plate } from './locker.js';
import { Hand } from './hand.js';
import { brawl, wear, worth } from './rating.js';
import './steady.js';

const $ = s => document.querySelector(s), body = document.body, tick = () => new Promise(r => setTimeout(r)), cl = (v, a, b) => v < a ? a : v > b ? b : v;
/* who: the one you play, or player one. foe: the other. The drawings face right, so whoever stands on the right is turned round, and turned round the lettering on their clothes reads backwards.
   So a fighter with something to read can say which side it reads right on: stands: 'left' or 'right' in their file */
let net = null;      // online.js, while there is somebody at the other end
const opt = { who: START[0], foe: START[1], mode: 'cpu', place: PLACES[0].id, lvl: 'normal', boost: 1, ...JSON.parse((() => { try { return localStorage[GAME.id]; } catch { } })() || '{}') }, save = () => { try { localStorage[GAME.id] = JSON.stringify(net ? { ...opt, mode: 'cpu' } : opt); } catch { } }, LEVEL = { easy: .15, normal: .45, hard: .85 };
const coarse = matchMedia('(pointer:coarse)').matches, gl = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); let dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
GPU.gl = gl; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; body.prepend(gl.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60); let tall = 1;
/* the drawings have about 1000 lines to a man, so past this many points a bigger picture only costs time */
const MOST = 6.5e6; function size() { const w = gl.domElement.clientWidth || innerWidth, h = gl.domElement.clientHeight || innerHeight; gl.setPixelRatio(Math.min(dpr, Math.sqrt(MOST / (w * h)))); gl.setSize(w, h, false); cam.aspect = w / h; tall = cl(1.5 / cam.aspect, 1, 2.6); cam.updateProjectionMatrix(); } addEventListener('resize', size); size();
if (!PLACES.some(p => p.id === opt.place)) opt.place = PLACES[0].id; const here = () => PLACES.find(p => p.id === opt.place);
await tick(); const stage = buildStage(scene); stage.go(opt.place); await tick();
if (coarse && opt.mode === 'two' || opt.mode === 'net') opt.mode = 'cpu'; if (!CAST.includes(opt.who)) opt.who = START[0]; if (!CAST.includes(opt.foe) || opt.foe === opt.who) opt.foe = START.find(id => id !== opt.who); const small = coarse || navigator.deviceMemory < 4 || new URLSearchParams(location.search).has('small');
const STANDS = of('stands'), rank = id => ({ left: 0, right: 2 })[STANDS[id]] ?? 1, sides = () => { if (sim?.duel && ring.on) return sim.f.map(f => f.id); const [a, b] = net && !net.host ? [opt.foe, opt.who] : [opt.who, opt.foe]; return rank(b) < rank(a) ? [b, a] : [a, b]; }, mine = () => sim?.rumble ? ring.mine : sim?.duel ? sim.f.findIndex(f => f.seat === ring.mine) : sides().indexOf(opt.who);
const base = new URL('../art/', import.meta.url), art = {};
/* only the two who are fighting are kept: more men at once is too much for a phone. Everything they can need in the match is loaded before it starts, so nothing arrives in the middle of a round */
let asked = 0; const get = (id, step) => art[id] || loadArt(id, base, small, step, id.endsWith('-fin')).then(a => art[id] = a);
async function dress(told) {
  const S = sides(), [l, r] = S, F = S.map((id, i) => FIN[id + '>' + S[1 - i]] || FIN[id]), first = [...new Set([...S, ...F.map(q => q.art), ...F.map(q => q.pair?.id)].filter(Boolean))], me = ++asked;
  for (const k in art) if (!first.includes(k)) { drop(art[k]); delete art[k]; [...cards, ...third, both, arms, arms2].forEach(c => c.forget()); }
  /* two devices: the endings load with the men, so that both have them. On one they come right behind (rest), while the first round is on: half as much to wait for. Until his is here he can't call it in (ready) */
  const wait = net ? first : S.filter((k, i) => S.indexOf(k) === i);
  const got = Object.fromEntries(first.filter(k => art[k]).map(k => [k, 1])); await Promise.all(wait.map(id => get(id, q => { got[id] = q; told?.(wait.reduce((a, k) => a + (got[k] || 0), 0) / wait.length); }))); if (me !== asked) return false;
  if (F.some(q => q.ruin)) { ruin ||= new Demolish(scene, Z); await ruin.warm(gl); if (me !== asked) return false; }
  rest = async () => { for (const k of first) if (!art[k] && me === asked) await get(k).catch(e => console.warn('No ending', k, e)); }; return true;
}
let rest = async () => {};
/* true once everything his ending needs has arrived */
const finArt = i => art[(FIN[sim.f[i].id + '>' + sim.f[1 - i].id] || FIN[sim.f[i].id]).art];
const ready = (w, v) => { const F = FIN[w + '>' + v] || FIN[w]; return (!F.art || !!art[F.art]) && (!F.pair || !!art[F.pair.id]); };
await tick(); const crowd = buildCrowd(scene); crowd.go(opt.place); await Promise.all([snd.prepare(), Promise.race([crowd.ready, new Promise(r => setTimeout(r, 6000))])]); const fx = new FX(scene, cam);
const shared = new Set(scene.children), scenery = () => scene.children.filter(o => shared.has(o) || o.userData.arena);      // the arena, its lights and its people: what goes when it is taken apart
const cards = [0, 1].map(() => new Card(scene)), both = new Card(scene), arms = new Front(scene), arms2 = new Front(scene), Z = .55, rails = new Rails(scene, Z), wreck = new Wreck(scene), thrown = new Thrown(scene, Z), week = new Week(scene), vault = new Vault(scene), cell = new Cell(scene), props = new Props(scene), cannon = new Cannon(scene), motor = new Motor(scene), beam = new Beam(scene, Z), third = [0, 1].map(() => new Card(scene)), THROWS = of('throws');
const stills = {}, still = id => { const A = art[id]; if (!A?.big) return null; const S = stills[id] ||= new Still(scene, A); S.m.material.color.set(here().tint); return S; };
/* light behind a man, for a full meter being spent, and for shoes on fire */
const halo = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, '#ffffffc0'); r.addColorStop(.45, '#ffffff50'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); m.visible = false; m.renderOrder = 1; scene.add(m); return m; }, aura = [0, 1].map(halo);
function glow(i, x, y, colour, size = 1, z = 0, left = 999) { const m = aura[i] ||= halo(); m.visible = !!colour; if (!colour) return; const q = 1 + .12 * Math.sin(time * .5) + .06 * Math.sin(time * 1.3); /* it flickers when it is nearly out */ m.material.opacity = left < 100 && Math.sin(time * .75) < 0 ? .25 : 1; m.material.color.set(colour); m.position.set(x, y, Z + z - .04); m.scale.set(1.5 * size * q, 1.1 * size * q, 1); m.quaternion.copy(cam.quaternion); if (Math.random() < .3) fx.spray(x, y, Z + z + .05, undefined, 1, 1.4, ember); }
const ember = new THREE.MeshBasicMaterial({ color: '#ffb050' });
/* the finishing tape, streaming off the man who broke it */
const tape = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 40; const g = c.getContext('2d'); g.fillStyle = '#f1ebdf'; g.fillRect(0, 0, 512, 40); g.fillStyle = '#2f6bff'; g.font = '900 32px "Big Shoulders Display", Impact'; g.fillText(`${GAME.tape}   ${GAME.tape}   ${GAME.tape}`, 6, 31, 500); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .12, 28, 1), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, fog: false })), x0 = m.geometry.attributes.position.array.slice(); m.visible = false; m.frustumCulled = false; m.renderOrder = 4; scene.add(m);
  return (on, x, y, d, t) => { m.visible = !!on; if (!on) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const u = (x0[i * 3] / 1.7 + .5), v = d > 0 ? 1 - u : u; P.setXYZ(i, x0[i * 3], x0[i * 3 + 1] + Math.sin(v * 7 - t * .16) * .12 * v - v * v * .35, Math.cos(v * 6 - t * .13) * .1 * v); } P.needsUpdate = true; m.position.set(x - d * .68, y, Z + .16); }; })();
let lamps = null, ruin = null, film = null; const hack = new Hack(gl.domElement, snd);
const drama = new Drama({ gl, scene, cam, cards, wide: small ? 2048 : 3072, Z, arena: () => scenery().filter(o => !rails.r.some(r => r.g === o)), plain: () => here().tint, near: f => !sim.rumble || f.i === ring.mine, tall: () => tall, ground: (a, b) => fx.ground(a, b), rails: on => { if (!on) for (const d of [-1, 1]) rails.open(d); }, high: f => (art[f.id]?.tall || 1.8) * (cards[f.i]?.grow || 1) });

/* full-screen shots, cut together from whoever is fighting whoever. While one is on, the film behind it waits */
const cine = new Reel($('#reel'), c => { if (!film?.whole) for (const [n, k, t] of [...HEARD[c.heard || c.shot] || [], ...c.struck ? HEARD.hit : []]) snd.play(n, k, 0, t); });
/* a special has landed (sim.show): what he does to them, in full. The fight's own clock turns the pages, so it can't run ahead of it or behind. If the drawings aren't here there are the ones in drama.js */
const cut = (i, n) => { const f = sim.f[i]; return scenes(f.id, sim.f[other(i)].id, n, WORLDS[f.id]?.tint); }; let acted = null;
function acting() {
  const S = sim?.show; if (!S || film) { if (acted) { acted = null; cine.stop(); body.classList.remove('scene'); } return false; } const line = net?.s || ring.net; if (S.t < LEAD || line?.firm && !line.firm(S)) return false;
  /* which special this is, from when it landed. Never from sim.seed: that moves every time the computer thinks, and each time the film would begin again with nothing to show */ const k = `${S.at} ${S.by} ${S.n}`; if (acted !== k) { acted = k; body.classList.add('scene'); const f = sim.f[S.by]; if (!cine.play(cut(S.by, S.n))) { drama.look(f, f.d, POWERS[f.id].colour); struck({ i: other(S.by), by: S.by, x: sim.f[other(S.by)].x, y: 1.2, d: f.d }); } }
  if (!cine.on) return false; cine.at(S.t - LEAD + acc); return true;
}
/* ratings (rating.js, locker.js). gear: what the two of them have on. The computer comes as he is, two players at one keyboard leave the extra strength out of it, and online it is what the host said for both */
/* CARDS: the other way of getting better, one card at a time (deck.js, hand.js). Only with ?cards on the address until it has been tried out */
const CARDS = new URLSearchParams(location.search).has('cards') || 'cards' in body.dataset;
const locker = new (CARDS ? Hand : Locker)({ coarse, $, snd, opt, net: () => net, changed: () => { net?.kitted(); if (school.gym.open) school.gym.fill(); else if (lobby.at === 'pick') lobby.fill(); } });
const gear = () => { if (net) return net.worn?.kits || []; if (school.on) return [school.kit()]; return opt.mode === 'watch' ? [] : opt.mode === 'two' ? [locker.kit(opt.who), locker.kit(opt.foe)] : [locker.kit(opt.who)]; }, geared = () => net ? !!net.worn?.boost : opt.mode !== 'two', suit = () => wear(gear(), geared());
/* what this fight was worth to whoever is sitting here. Once a match, and nothing for one that was given up */
function earned() {
  if (match.paid || school.on || opt.mode === 'watch') return; match.paid = 1; const w = sim.win, me = mine(), two = opt.mode === 'two', kind = story.on ? 'story' : net ? 'net' : two ? 'two' : opt.lvl, extra = { combos: match.named || 0, fin: film && w === me };
  if (CARDS) { const id = sim.f[me].id; if (w === me) locker.r.win(id); match.gain = { id, won: w === me, got: match.got }; if (net) net.kitted(); return; }
  if (two) for (const i of [0, 1]) if (i !== me) locker.r.add(sim.f[i].id, worth(kind, i === w)); match.gain = locker.r.add(sim.f[me].id, worth(kind, w === me, extra)); if (net) net.kitted();
}
/* the card he is learning: what counts for it, and only when he really does it in a fight. t: c a combo, p his power, s a round won */
function played(t, name) { if (!CARDS || school.on || !sim || opt.mode === 'watch' && !ring.on) return; const f = sim.f[mine()]; if (!f) return; const g = locker.did(f.id, t, name); if (g?.done) { if (match) match.got = g.c; crowdUp = 1; if (!net && !ring.net) { slow = .35; slowT = 34; } } }
/* a match: first to two rounds. The meters carry over */
let match = { wins: [0, 0], n: 1, pw: [0, 0] };
let sim = null, brains, state = 'title', roll = 0, turn = 0, time = 0, acc = 0, last = 0, slow = 1, slowT = 0, shake = 0, zoom = 0, seen = 0, ended = 0; const C = { x: 0, d: 5, y: 1.2 };
const Q0 = new URLSearchParams(location.search), CHAINS = Q0.has('chains') || 'chains' in body.dataset, still0 = Q0.has('still'), held = {}, edge = [{}, {}], K1 = { KeyJ: 'L', KeyK: 'H', KeyL: 'G', KeyI: 'S', KeyO: 'X', Space: 'C' }, K2 = { Comma: 'L', Period: 'H', Slash: 'G', KeyM: 'S', KeyN: 'X', Enter: 'C' };
/* the ending waits until its pictures are ready to be drawn */
const unpacked = w => { const A = finArt(w.i); if (A) unpack(A); return A && !A.tex; };
function fresh() {
  faceoff.still();  cine.stop(); film?.stop(cam); film = null; body.classList.remove('film'); sim = new Sim(art, (Math.random() * 1e9) | 0, sides()); sim.free = CHAINS ? 1 : 0; sim.plus = 1; sim.cine = 1; if (net) { sim.fin = [true, true]; net.session(sim, mine(), hear); } else sim.wait = unpacked; for (const i of [0, 1]) { const A = finArt(i); if (A) drop(A); } both.forget(); cards.forEach(c => c.forget()); aura.forEach(m => { m.visible = false; }); green.fill(0);
  beam.off(); snd.hush(0); body.classList.remove('dial'); sim.f.forEach((f, i) => { f.pw = school.on && i === mine() ? 60 : match.pw[i]; f.picks = match.picks?.[i] || ''; if (match.hurt?.[i]) f.hp = f.lag = 100 - HURT; still(f.id); $(i ? '.b .nm' : '.a .nm').innerHTML = (story.on && i !== mine() && story.called || NAMES[f.id]) + (net && f.id === opt.who ? ' <small>YOU</small>' : '') + (k => k && !school.on ? ' ' + plate(k.b, 'sm') : '')(gear().find(k => k.id === f.id)); $(i ? '.b .pips' : '.a .pips').innerHTML = [0, 1].map(k => `<s${k < match.wins[i] ? ' class="y"' : ''}></s>`).join(''); });      // the still pictures are fetched now, so the close-ups are there when the ending starts
  { const l = story.on ? story.level : LEVEL[opt.lvl]; brains = [new Brain(0, l), new Brain(1, l)]; if (story.on) story.set(sim); } slow = 1; slowT = 0; crowdUp = 0; rails.still(); thrown.still(); snd.anthem(null); for (const A of anthems(sim.f.map(f => f.id))) snd.bring(A); fx.mend(); wreck.still(); $('#ask').textContent = ''; for (const c of [...cards, ...third, both]) c.mat.color.set(here().tint);
}
/* a blow the whole street feels. k: how big, 1 is as big as it gets. owed: he was hit in the air, and it happens when he reaches the ground */
let owed = 0;
/* the hardest ones: black and white for a moment, and the camera knocked over to one side */
let inked = -999;
function struck(e) { const f = sim.f[e.i]; if (e.sp && e.sp < SPECIAL[sim.f[e.by].id].by.length) return; /* in a Rumble only his own, and not often: there is a big blow landing somewhere all the time */ if (sim.rumble && (e.i !== mine() && e.by !== mine() || sim.t >= inked && sim.t < inked + 300)) return; if (drama.hit(e.x, e.y, Z)) { inked = sim.t; roll = (e.d || 1) * .13; zoom = Math.max(zoom, 2); } }
function smash(x, y, z, k) {
  snd.play('burst', .9, x); snd.play('slam', .8, x, .03); snd.play('clatter', .7, x, .12); fx.burst('heavy', x, y, z, 1.6 + k * 1.4, 0); fx.floor(x, Z, 2 + k * 2); k > .55 && !ring.on ? fx.crater(x, Z, .75 + k * .45) : fx.crack(x, Z, .9 + k * 1.1); fx.bits(x, .1, Z, Math.round(6 + k * 16), 1.6 + k * 1.6, fx.greyM, 2.5 + k * 2);
  shake = .08 + k * .16; crowdUp = 1; if (k > .8) { $('#flash').className = ''; void $('#flash').offsetWidth; $('#flash').className = 'go'; slow = .4; slowT = 24; zoom = 2.4; }
}
/* TRAINING, from the title: school.js. on is '' in a real match */
const school = new School({ $, snd, coarse, opt, save, locker, wear: () => suit(), sim: () => sim, mine: () => mine(), think: i => brains[i].think(sim), begin: () => { snd.start(); full(true); opt.mode = 'cpu'; return begin(); }, again: () => { match = { wins: [0, 0], n: 1, pw: [0, 0] }; say('', 0); $('#big').className = ''; round(); }, leave: () => leave(), later: (ms, f) => later(sim, ms, f) });
/* the full-screen shots these two could need: the poses and the specials first, they are small and come first, and then the two endings. Asked for again it only fetches what is missing */
const filmed = async (ids, told) => {
  const each = parts => [...parts].flatMap(p => ids.map(id => [id, p])).filter(([id, p]) => 'st'.includes(p) || FILMED.has(id)), ends = ids.flatMap(id => { const E = [FIN[id], FIN2[id]].find(q => q?.drawn); return E ? [...E.drawn.part || 'f'].map(p => [id, p]) : []; });
  await cine.bring(each('stvah'), q => told?.(q * .5)); await cine.bring(ends, q => told?.(.5 + q * .5));
};
/* the cuts of the ending that has just been called in, with the other one in it */
const pagesOf = () => { const w = sim.f[sim.win], him = sim.foe(w).id, E = ending(w.id, him, sim.alt), K = E.drawn?.holes; return E.drawn?.reel.cuts.map(c => ({ ...c, ...K && !c.by && c.shot in K && c.part !== 'a' ? { part: 'k', fill: K[c.shot] } : null, by1: w.id, foe: him, stand: c.by === 'v' ? null : c.stand || E.drawn.stand?.[c.shot], id: c.by === 'v' ? him : w.id, tint: c.by === 'v' ? WORLDS[w.id]?.tint : null })).map((c, k) => c.by === 'v' && !cine.has(c.id, c.part, c.shot) && !coming(c.id, c.part) ? instead(c, w.id, k) : c); };
/* on a slow line the film of it can still be on its way: up to eight seconds for it, and then it goes on without */
const roll1 = async () => { const s = sim, a0 = asked, w = s.f[s.win], P = pagesOf() || [], late = () => P.some(c => coming(c.id, c.part || 'f') || c.stand && coming(c.foe, c.stand.from || 's')); for (let n = 0; n < 40 && late(); n++) { await new Promise(r => setTimeout(r, 200)); if (s !== sim || a0 !== asked) return; } rollFilm(); };
/* a Rumble that is coming down to its last two: what their endings need, fetched behind the fight. Asked for again it only looks at what is missing */
const final = async ids => {
  const F = ids.flatMap(a => [FIN[a], ...ids.map(b => FIN[a + '>' + b])]).filter(Boolean), s = sim; cine.warm(ids, 'n').then(() => filmed(ids)); drama.warm(ids); wreck.warm();
  for (const k of new Set(F.flatMap(q => [q.art, q.pair?.id]).filter(Boolean))) if (!art[k]) await get(k).catch(e => console.warn('No ending', k, e)); if (sim !== s) return; for (const id of ids) { if (FIN[id].cannon) cannon.build(); if (FIN[id].motor) motor.build(FIN[id].motor.kind); } if (F.some(q => q.ruin)) { ruin ||= new Demolish(scene, Z); await ruin.warm(gl); }
};
/* they face up: nothing left over from the others */
const second = ids => { final(ids); thrown.still(); rails.still(); fx.warm(gl); both.forget(); cards.forEach(c => { c.forget(); c.at(0, 0, 0, false); }); for (const c of [arms, arms2]) { c.forget(); c.m.visible = false; } aura.forEach(m => { if (m) m.visible = false; }); for (const a of [green, inkT, back, heat, faced]) a.fill(0); for (const q of dq) q.length = 0; ids.forEach(still); drama.next(false); if (!ring.net) sim.wait = unpacked; settle(); };
/* and the winner walks out of the smoke, if the ending wasn't a film of its own */
const lastly = (w, card) => later(sim, film ? 1500 : 900, () => { if (!victory(w, card)) later(sim, film ? 800 : 1, card); });
/* whoever has a win of his own gets it however it ended, everybody else only if the ending wasn't a film already */
const victory = (w, card) => { const own = cine.has(w.id, 'w', 'sun'), reel = film?.F.reel; if (!own && (reel || !film) || !cine.play(own ? triumph(w.id, reel) : winner(w.id), card)) return false; cine.tail = 1; body.classList.add('tail'); return true; };
let busy = false; async function begin() {
  const N = net, R = N?.run, off = () => net !== N || !!N && N.run !== R;      // off: he has backed out of this one, or they have
  /* the last one was backed out of and is still loading: it has to be out of the way first */ if (N) while (busy && !off()) await new Promise(r => setTimeout(r, 100)); if (busy || off()) return false; let ok = false; busy = true; snd.start(); snd.play('grab'); const go = $('#fight'); go.disabled = true; go.textContent = 'LOADING'; body.classList.add('busy');
  if (CARDS && !net && !school.on && !story.on && opt.mode !== 'watch') for (const id of opt.mode === 'two' ? [opt.who] : [opt.who]) await locker.choose(id);
  suit(); locker.hide(); let met = null; if (CARDS && !school.on && !story.on && opt.mode !== 'watch') { const G = gear(); met = locker.meet(sides(), Object.fromEntries(G.map(k => [k.id, k])), opt.who); } cine.warm(sides(), 'n'); try { if (await dress(q => { $('#bar').style.transform = `scaleX(${q})`; if (met) locker.load(q); if (!off()) N?.load(q * .6); story.load(Math.round(q * 99)); })) { if (sides().some(id => FIN[id].cannon)) cannon.build(); for (const id of sides()) if (FIN[id].motor) motor.build(FIN[id].motor.kind); await Promise.race([crowd.ready, new Promise(r => setTimeout(r, 8000))]); drama.warm(sides()); /* the walk-on on its own and first: it is waited for, and the films behind it (eighty megabytes for two who have never been here) would leave it no room on the line */ { const W = sides().filter(id => walks(id)); if (W.length) await Promise.race([cine.warm(W, 'w'), new Promise(r => setTimeout(r, 5000))]); } let here1 = false; const F = rest().then(() => filmed(sides(), q => { if (!off()) N?.load(.6 + q * .39); })).then(() => { here1 = true; }); wreck.warm(); /* two devices: the specials and the endings are here before the bell, or as much of them as comes in half a minute */ if (N) for (let i = 0; i < 150 && !here1 && !off(); i++) await Promise.race([F, new Promise(r => setTimeout(r, 200))]);  await met; if (off()) throw new Error('Backed out'); match = { wins: [0, 0], n: 1, pw: [0, 0] }; go.textContent = 'FIGHT'; ok = true; if (net) { net.load(1); net.next(); } else round(); } } catch (e) { console.warn(e); go.textContent = 'TRY AGAIN'; } if (CARDS) locker.met(); busy = false; go.disabled = false; body.classList.remove('busy'); $('#bar').style.transform = 'scaleX(0)'; return ok;
}
/* which of the fight tunes (FIGHTS in world/world.js) is on. After every fight it is another one's turn */
/* shuffled like a deck: all of them once before any comes round again, never the same one twice running, and it carries on where it was the next time the game is opened */
let deck = (() => { try { return JSON.parse(localStorage.fktunes || '[]').filter(k => FIGHTS.includes(k)); } catch { return []; } })();
const shuffle = () => { const was = deck.shift(); if (!deck.length) { deck = [...FIGHTS]; for (let i = deck.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; } if (deck.length > 1 && deck[0] === was) deck.push(deck.shift()); } try { localStorage.fktunes = JSON.stringify(deck); } catch { /* not allowed here */ } }; shuffle(); const tuneOf = () => deck[0], another = () => { shuffle(); snd.ahead(tuneOf()); };
function round() { if (match.n > 1) filmed(sides()); suit(); locker.hide(); if (CARDS) locker.up(opt.who, !school.on && opt.mode !== 'watch'); state = 'play'; if (net) net.busy = ''; body.dataset.at = ''; body.classList.add('play'); $('#won').hidden = true; $('#pause').hidden = true; $('#hud').classList.add('on'); fresh(); drama.next(match.n > 1 && !story.on && !school.on); settle(); thrown.warm(sim.f.map(f => THROWS[f.id]?.things)); fx.warm(gl); snd.duck(1); /* whoever ended the last one with their own ending still has their song on */ snd.score(tuneOf(), match.song); loose = 0; entering = 0; const W = match.n === 1 && !school.on && !story.on && sides().filter(id => walks(id)); if (W?.length) { entering = 1; body.classList.add('enter'); sim.enter(W.reduce((n, id) => n + walks(id), 0), net || mode() === 'two' ? [0, 1] : [mine()], net ? 2 : 1); snd.play('drone', 1, 0); cine.play(W.flatMap(walkon)); } else opening(); }
/* the walk-on is over, or there was none: the bell, and the two of them nose to nose */
let entering = 0; function opening() { if (entering) { entering = 0; body.classList.remove('enter'); cine.stop(); } snd.play('bell', 1, 0, 1.6); const stare = match.n === 1 && !school.on && !story.hid && cine.play(nose(...sides())); if (school.on) school.round(); else say(story.on ? 'ONE ROUND' : match.wins[0] && match.wins[1] ? 'LAST ROUND' : 'ROUND ' + match.n, 1300, stare ? 'low' : ''); }
/* the camera and the people who step out of its way start where they should be */
function settle() { C.d = 0; for (let i = 0; i < 40; i++) { camera(3); crowd.update(time, .3, cam, aim); } }
function leave(at = 'pick') { if (sim && state !== 'won') shuffle(); faceoff.still(); state = at; entering = 0; body.classList.remove('enter'); locker.hide(); if (CARDS) locker.quiet(); snd.anthem(null); cine.stop(); if (ring.on) { ring.stop(); at = state = 'title'; } film?.stop(cam); film = null; sim = null; thrown.still(); wreck.still(); body.classList.remove('film', 'play'); $('#hud').classList.remove('on'); $('#won').hidden = $('#pause').hidden = true; clearTimeout(sayT); $('#big').className = ''; both.at(0, 0, 0, false); cards.forEach(c => c.at(0, 0, 0, false)); aura.forEach(m => { m.visible = false; }); code = null; beam.off(); snd.hush(0); body.classList.remove('dial'); night.visible = false; for (const k in stills) stills[k].m.visible = false; snd.duck(1); snd.score('menu'); lobby.show(at); C.d = 0; }
/* online there is somebody at the other end, so the fight goes on behind the list of moves */
function pause(on = state === 'play') { if (net || ring.net) { if (state !== 'play' || !sim.f[mine()]) on = false; if (on) moveList(); $('#pause').hidden = !on; $('#pause').classList.toggle('live', on); for (const k in held) held[k] = 0; return; } $('#pause').classList.remove('live'); if (on ? state !== 'play' : state !== 'pause') return; state = on ? 'pause' : 'play'; $('#pause').hidden = !on; body.classList.toggle('play', !on); if (on) { if (sim.f[mine()]) moveList(); $('#res').focus(); } for (const k in held) held[k] = 0; snd.play('ui'); }
let sayT; function say(t, ms = 900, cls = '') { if (ring?.quiet) return; const b = $('#big'); b.textContent = t; b.className = ''; void b.offsetWidth; b.className = 'go ' + cls; clearTimeout(sayT); if (ms) sayT = setTimeout(() => { b.className = ''; }, ms); }

/* ---- hands ---- */
/* in the last two of a Rumble there is only ever one player here, or none */
const mode = () => sim?.duel ? 'cpu' : opt.mode, press = (i, k) => { const e = edge[sim?.rumble || i < 0 ? 0 : i]; if (e) e[k] = 1; }, dq = [[], []], dial = (i, k) => { if (code && dq[i]?.length < 8) dq[i].push(k); };
const A1 = { KeyW: 'U', KeyS: 'D', KeyA: 'L', KeyD: 'R' }, A2 = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' };
/* an ending can be cut short, but not by a man still hammering his buttons */
const skip = () => { if (entering) { press(mine(), 'L'); return; } if (cine.on && (cine.tail || film && !film.F.reel)) { cine.skip(); return; } if (state === 'play' && film && !film.done && film.beat > 30) { film.t = Math.max(film.t, film.F.len - 60); if (film.whole) { snd.film(null); snd.play('cheer', 1); film.whole = false; } } }; $('#skip').onclick = skip;
addEventListener('keydown', e => {
  if (e.repeat || !$('#room').hidden) return; held[e.code] = 1; const c = e.code;
  if (ring.menu(c, e)) return;
  if (state === 'title' || state === 'pick') { if (c === 'Tab') return; if (locker.open || school.gym.open) { if (c === 'Escape') { if (locker.open) locker.close(); else school.gym.shut(); } return; } const k = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', Space: 'ok', KeyJ: 'ok', Escape: 'back' }[c]; if (k && !(k === 'ok' && c !== 'KeyJ' && document.activeElement?.closest?.('.opt,.tile,.place,#backb,#backm,#story button,#gearb,#boostb'))) { e.preventDefault(); lobby.key(k); } return; }
  if (state === 'pause') { if (c === 'Escape') { e.preventDefault(); pause(false); } return; } if (state === 'won' && CARDS && locker.open) return; if (state === 'won') { if (c === 'KeyJ') { /* not straight away: that's somebody still punching */ if (performance.now() - ended > 1200) $('#again').click(); } else if (['Space', 'Enter'].includes(c) && performance.now() - ended < 1200) e.preventDefault(); else if (c === 'Escape') $('#other').click(); return; }
  if (school.on === 'over' && ['Enter', 'Space', 'Tab'].includes(c)) return;
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Slash', 'Enter'].includes(c)) e.preventDefault(); if (c === 'Escape' || c === 'KeyP') { pause(!(net || ring.net) || $('#pause').hidden); return; }
  if (A1[c]) dial(mine(), A1[c]); if (A2[c]) dial(mode() === 'two' ? 1 - mine() : mine(), A2[c]);
  if ((film || entering || cine.tail) && c === 'Enter') skip(); if (c === 'Space' && sim?.yard) press(0, 'S'); if (K1[c]) press(mine(), K1[c]); if (mode() === 'two' && K2[c]) press(1 - mine(), K2[c]);
}); addEventListener('keyup', e => { held[e.code] = 0; }); addEventListener('blur', () => { for (const k in held) held[k] = 0; if (state === 'play' && !still0 && !net && !ring.net) pause(true); });
const pad = { x: 0, y: 0, v: 0 }; { const st = $('#stick'), nub = $('#nub'); const mv = e => { const r = st.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (r.top + r.height / 2 - e.clientY) / (r.height / 2); const n = Math.max(1, Math.hypot(x, y)); x /= n; y /= n; pad.x = Math.abs(x) > (sim?.yard ? .15 : .3) ? x : 0; pad.v = Math.abs(y) > .15 ? y : 0; pad.y = y > .55 ? 1 : y < -.5 ? -1 : 0; nub.style.transform = `translate(${x * 44}px,${-y * 44}px)`; }; st.onpointerdown = e => { st.setPointerCapture(e.pointerId); mv(e); }; st.onpointermove = e => { if (st.hasPointerCapture(e.pointerId)) mv(e); }; st.onpointerup = st.onpointercancel = () => { pad.x = pad.y = pad.v = 0; nub.style.transform = ''; };
  for (const b of document.querySelectorAll('.tb')) { b.onpointerdown = e => { e.preventDefault(); b.classList.add('x'); press(mine(), b.dataset.k === 'G' && body.classList.contains('cansteal') ? 'C' : b.dataset.k); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => b.classList.remove('x'); } if (coarse) body.classList.add('touch'); for (const b of document.querySelectorAll('#arr button')) b.onpointerdown = e => { e.preventDefault(); tap = b; dial(mine(), b.dataset.k); }; }
function hands() {
  const g = [...(navigator.getGamepads?.() || [])].filter(Boolean), out = [NONE(), NONE()]; if (sim.rumble) return ring.hands(g[0]);
  for (const i of [0, 1]) {
    const two = mode() === 'two', me = i === mine(), human = mode() !== 'watch' && (two || me); if (me && school.demo) { if (Object.keys(edge[i]).length) school.yours(); else { out[i] = school.play(sim.f[i]); dq[i].length = 0; continue; } } if (!human) { if (!net && !ring.net) out[i] = sim.duel ? ring.brains[sim.f[i].seat].think(sim) : school.on ? school.foe(sim.f[i]) : brains[i].think(sim); edge[i] = {}; dq[i].length = 0; continue; } const u = out[i], ax = (a, b) => (held[b] ? 1 : 0) - (held[a] ? 1 : 0);
    if (me) { u.x = ax('KeyA', 'KeyD') || pad.x; u.y = ax('KeyS', 'KeyW') || pad.y; } if (!two || !me) { u.x ||= ax('ArrowLeft', 'ArrowRight'); u.y ||= ax('ArrowDown', 'ArrowUp'); }
    const p = g[two ? me ? 0 : 1 : 0]; if (p) { const x = p.axes[0] || 0, y = p.axes[1] || 0; if (Math.abs(x) > .3) u.x = x; if (Math.abs(y) > .55) u.y = -Math.sign(y); if (p.buttons[12]?.pressed) u.y = 1; if (p.buttons[13]?.pressed) u.y = -1; if (p.buttons[14]?.pressed) u.x = -1; if (p.buttons[15]?.pressed) u.x = 1; const was = p.was = hands['w' + i] ||= {}; for (const [b, k] of [[2, 'L'], [3, 'H'], [0, 'H'], [1, 'G'], [4, 'S'], [6, 'X'], [5, 'X'], [7, 'X']]) { const d = !!p.buttons[b]?.pressed; if (d && !was[b]) press(i, k); was[b] = d; } }
    Object.assign(u, { L: edge[i].L, H: edge[i].H, G: edge[i].G, S: edge[i].S, X: edge[i].X, C: edge[i].C }); edge[i] = {};
    /* the ending being called in: what counts is each press of an arrow, one a tick, however slow the moment is running */
    if (code && sim.phase === 'finish' && sim.win === i) { if (!p || !(Math.abs(p.axes[0]) > .3 || Math.abs(p.axes[1]) > .55 || [12, 13, 14, 15].some(b => p.buttons[b]?.pressed))) u.x = u.y = 0; if (dq[i].gap) dq[i].gap = 0; else if (dq[i].length && !sim.stop && sim.pt >= sim.from - 1) { const k = dq[i].shift(); u.x = k === 'R' ? 1 : k === 'L' ? -1 : 0; u.y = k === 'U' ? 1 : k === 'D' ? -1 : 0; dq[i].gap = 1; } } else dq[i].length = 0;
  } return out;
}
/* ---- what the fight sets off ---- */
/* whose corner of the screen it goes in */
const side = i => sim?.rumble ? 'a' : i ? 'b' : 'a';
const other = i => sim.rumble ? sim.f[i].at : 1 - i;
function hear(e) {
  if (CARDS && e.i === mine()) { if (e.k === 'combo' && e.name && !e.whole) played('c', e.name); else if (e.k === 'power') played('p'); }
  if ((sim.rumble || sim.duel) && ring.hear(e)) return;
  const x = e.x ?? sim.f[e.i ?? 0].x, z = Z + .12 + (sim.rumble ? sim.f[e.i]?.z || 0 : 0);
  if (e.k === 'go') { say('FIGHT', 700, 'hot'); }
  else if (e.k === 'intro') { const L = sim.f.filter(f => snd.speaks(f.id, 'start')), f = L[match.n % 2 % L.length]; if (f) snd.voice(f.id, 'start', f.x); }
  else if (e.k === 'ready') { snd.play('ready', 1, x); }
  else if (e.k === 'land') { snd.play('step', 3, x); fx.floor(x, Z, .8); }
  else if (e.k === 'power') { const f = sim.f[e.i], W = POWERS[f.id]; /* eight of them, and the screen would never stop flashing */ if (!sim.rumble || e.i === mine()) { $('#flash').className = ''; void $('#flash').offsetWidth; $('#flash').className = 'go'; } snd.surge(f.id, x); snd.voice(f.id, 'power', x); snd.play('cheer', 1, x, .1); if (!sim.rumble || e.i === mine()) say(W.name, 1000, 'low lime'); fx.floor(x, Z, 2.2); crowdUp = 1; zoom = 1; if (!sim.rumble) drama.look(f, f.d, W.colour); drama.ring(x, Z, 1); }
  /* his power has run out */
  else if (e.k === 'spent') { snd.play('lamp', .9, x); fx.floor(x, Z, 1.1); note(e.i, 'POWER OUT'); }
  /* the second half of a double blow */
  else if (e.k === 'twice') { snd.play('light', 1.3, x); fx.burst('light', x, e.y, z, 1.1, e.d * Math.PI / 2); shake = Math.max(shake, .03); }
  /* the free kick: shot.js */
  else if (e.k === 'breath') { snd.duck(.1); snd.play('inhale', 1, x); }
  else if (e.k === 'exhale') { const f = sim.f[e.i], y = (art[f.id].tall || 1.8) * .93; snd.play('exhale', 1, x); for (let i = 0; i < 7; i++) fx.smoke(x + e.d * (.2 + i * .055), y - i * .012, z, .5 + i * .16); }
  else if (e.k === 'stride') { snd.play('step', 3, x); fx.floor(x, Z, .6); }
  else if (e.k === 'shot') { snd.duck(1); snd.play('smash', 1.2, x); snd.play('heavy', .8, x); snd.play('bigswing', 1.2, x); snd.play('ooh', 1, x, .1); fx.burst('heavy', x, .3, z, 1.6, e.d * Math.PI / 2); fx.gust(x, .4, z, e.d * Math.PI / 2, 30); fx.floor(x, Z, 2); shake = .1; zoom = 0; crowdUp = 1; }
  else if (e.k === 'scored') { struck(e); snd.play('heavy', .7, x); snd.play('burst', 1.1, x); snd.play('cheer', 1.2, x, .15); fx.burst('heavy', x, e.y, z, 2.6, e.d * Math.PI / 2); say('GOAL', 1000, 'low lime'); shake = .14; crowdUp = 1; if (!net) { slow = .4; slowT = 22; } }
  else if (e.k === 'saved') { snd.play('block', 1.3, x); snd.play('ooh', 1, x, .05); fx.burst('block', x, e.y, z, 1.6, 0); shake = .05; note(e.i, 'SAVED'); }
  else if (e.k === 'returned') { snd.play('snap', 1.1, x); snd.play('smash', .9, x); snd.play('ooh', 1.2, x, .05); fx.burst('parry', x, e.y, z, 2, 0); shake = .07; zoom = 1; note(e.i, 'SENT IT BACK'); }
  else if (e.k === 'dodged') { snd.play('bigswing', 1.3, x); snd.play('ooh', 1, x, .1); note(e.i, 'DODGED'); }
  else if (e.k === 'wide') { snd.play('rail', 1.2, x); snd.play('clatter', 1, x, .04); snd.play('ooh', .8, x, .1); rails?.hit?.(e.d, 1); fx.burst('wall', Math.max(-4.1, Math.min(4.1, x)), 1, z, 1.3); shake = .04; }
  else if (e.k === 'stuffed') { snd.duck(1); note(e.i, 'STOPPED'); }
  else if (e.k === 'swing') snd.play(e.h ? 'bigswing' : 'swing', 1, x);
  else if (e.k === 'hit') { swung(e.i, e.h); reeled(e.i, e.h); if (art[sim.f[e.by].id].moves[e.mv]?.throws) { thrown.bounce(e.by); if (e.mv === 'coal') { fx.spray(x, e.y, z, undefined, 34, 3.4, ember); fx.spray(x, e.y, z, -Math.PI / 2, 14, 2, ember); snd.play('draw', 1.6, x); snd.play('ooh', 1, x, .1); } else snd.play('clatter', .9, x, .03); } snd.play(e.h ? 'heavy' : 'light', e.mv === 'cross' ? 1.15 : 1, x); fx.burst(e.h ? 'heavy' : 'light', x, e.y, z, e.h ? 1.5 : .95, e.d * Math.PI / 2); if (e.hang) { inkT[e.i] = 30; snd.play('snap', .7, x); } shake = e.h ? .07 : .022; if (e.end === 'launch') shake = .1; if (e.smash || e.end === 'launch' || e.sp && e.end === 'floor' || e.h && e.counter) { struck(e); if (!ring.on) snd.slam(); } if (e.smash) { if (sim.f[e.i].bounce) { owed = e.smash; shake = .14; slow = .3; slowT = 22; snd.play('smash', 1.1, x); fx.burst('heavy', x, e.y, z, 2.6, e.d * Math.PI / 2); } else smash(x, e.y, z, e.smash); } if (e.h) { snd.play('ooh', 1, x, .1); zoom = 1; crowdUp = 1; } }
  else if (e.k === 'rewind') { inkT[e.i] = 40; snd.play('parry', .6, x); snd.play('swing', .5, x, .1); shake = .03; }
  else if (e.k === 'combo') { count(e); if (CHAINS && !e.whole) lies(e.i); if (e.name) { snd.play('ooh', 1, x); crowdUp = 1; if (e.i === mine() && !e.whole) match.named = (match.named || 0) + 1; } }
  else if (e.k === 'block') { if (sim.m(sim.f[other(e.i)])?.throws) { thrown.bounce(other(e.i)); snd.play('clatter', .7, x, .03); } snd.play('block', 1, x); fx.burst('block', x, e.y, z, .8, 0); shake = .015; }
  else if (e.k === 'parry') { snd.play('snap', 1.1, x); fx.burst('parry', x, e.y, z, 1.2, 0); shake = .03; zoom = 1; note(e.i, 'PARRY'); }
  /* the guard slapped down (the punch itself is heard as a hit), and an arm felt coming and turned away */
  else if (e.k === 'pry') { snd.play('block', 1.4, x); snd.play('smash', .8, x); snd.play('ooh', .8, x, .1); fx.burst('block', x, e.y, z, 2, 0); fx.burst('heavy', x, e.y, z, 1.5, sim.f[e.i].d * Math.PI / 2); shake = .1; zoom = 2; note(e.i, 'GUARD DOWN'); }
  else if (e.k === 'unmet') { if (e.i === mine()) note(e.i, ['TOO EARLY', 'TOO LATE', 'CAN&rsquo;T CATCH THAT'][e.why]); }
  else if (e.k === 'stuck') { const w = POWERS[sim.f[e.i].id]; if (!sim.rumble || e.i === mine()) { say('CHI SAO', 800, 'low lime'); heat[e.i] = 42; night.material.color.set(w.colour).multiplyScalar(.05); } snd.duck(.6); snd.play('snap', 1.4, x); snd.play('grab', 1.2, x, .02); snd.play('beat', 1.4, x, .05); snd.play('ooh', 1, x, .2); fx.burst('parry', x, e.y, z, 2.4, 0); fx.floor(x, Z, 2); shake = .08; zoom = 3; crowdUp = 1; }
  else if (e.k === 'lift') { snd.play('bigswing', 1.35, x); snd.play('snap', .7, x, .03); fx.floor(x + sim.f[e.i].d * .3, z, .7); note(e.i, 'TOO LOW'); }
  else if (e.k === 'learnt') { snd.play('snap', 1.2, x); snd.play('swing', .7, x, .05); fx.burst('parry', x, e.y, z, 1.3, 0); shake = .03; zoom = 1; note(e.i, 'LEARNT THAT'); }
  else if (e.k === 'catch') { snd.play('snap', .9, x); snd.play('grab', 1, x); fx.burst('parry', x, e.y, z, 1.3, 0); for (let i = 0; i < 3; i++) if (sim.f[e.i].pow) fx.smoke(x + (i - 1) * .2, e.y - .1 + i * .1, z, 1.2); shake = .03; zoom = 1; note(e.i, 'CAUGHT YOU'); }
  /* both of them landed, and nobody has stolen anything */
  else if (e.k === 'trade') { snd.play('heavy', 1.1, x); snd.play('light', 1, x, .02); snd.play('ooh', .8, x, .1); fx.burst('heavy', x, e.y, z, e.h ? 2 : 1.5, 0); fx.burst('parry', x, e.y, z, 1.2, 0); shake = e.h ? .12 : .07; zoom = 1; inkT[e.a] = inkT[e.b] = 12; for (const i of [e.a, e.b]) note(i, e.i === undefined ? 'BOTH LANDED' : e.i === i ? 'UP FIRST' : 'BOTH LANDED'); }
  /* the face-off: steal.js has the rules, faceoff.js the screen */
  else if (e.k === 'face') { snd.duck(.1); snd.play('rush', 1, x); snd.play('smash', .9, x, .12); snd.play('beat', 1.2, x, .5); snd.play('beat', 1.2, x, 1.2); shake = .1; zoom = 2.2; note(e.i, ''); note(e.by, ''); say('', 0); $('#big').className = ''; }
  else if (e.k === 'picked') { snd.play('lock', e.i === mine() ? 1.1 : .8, x); if (e.i === mine()) navigator.vibrate?.(25); }
  else if (e.k === 'faced' && CHARGE) { snd.play('rush', 1.2, x); snd.play('bigswing', 1.2, x, .3); snd.play('beat', 1.5, x, .55); later(sim, 850, () => snd.duck(1)); if (mode() !== 'watch' && (e.by === mine() || e.of === mine())) navigator.vibrate?.(40); crowdUp = 1; faceoff.reveal(sim, e, nobody(), mine()); }
  else if (e.k === 'faced') { snd.duck(1); snd.play(e.w ? 'smash' : 'block', 1.2, x, .1); snd.play(e.w ? 'taken' : 'swing', .9, x, .14); snd.play('ooh', 1, x, .3); if (e.w > 0) snd.play('cheer', 1, x, .4); crowdUp = 1; if (mode() !== 'watch' && (e.by === mine() || e.of === mine())) navigator.vibrate?.(60); faceoff.reveal(sim, e, nobody(), mine()); }
  else if (e.k === 'early') { snd.play('wrong', .8, x); note(e.i, 'TOO SOON'); }
  else if (e.k === 'stalled') { snd.play('ooh', 1, x, .05); later(sim, 350, () => note(e.i, 'WIDE OPEN')); }
  else if (e.k === 'shoved') { snd.play('grab', 1, x); fx.floor(x, Z, 1); }
  else if (e.k === 'slip') { snd.play('swing', .8, x); fx.floor(x, Z, .7); note(e.i, 'SLIPPED OUT'); }
  else if (e.k === 'hold') { holding(e); }
  else if (e.k === 'harder') { snd.play('burst', 1, x); snd.play('drone', 1.2, x); note(e.i, 'HARDER'); fx.floor(x, Z, 1.8); const w = POWERS[sim.f[e.i].id]; night.material.color.set(w.colour).multiplyScalar(.05); shake = .05; zoom = 2.6; heat[e.i] = 60; reading(other(e.i)); }
  else if (e.k === 'burst') { const w = POWERS[sim.f[e.i].id], f = $('#flash'); if (!sim.rumble || e.i === mine()) { f.className = ''; void f.offsetWidth; f.className = 'go'; } snd.play('burst', 1.3, x); snd.play('ooh', 1, x, .1); fx.burst('parry', x, 1.2, z, 2.6, 0); fx.floor(x, Z, 2.6); say('BREAK OUT', 800, 'low lime'); reading(e.i); heat[e.i] = 50; shake = .12; zoom = 1.6; crowdUp = 1; night.material.color.set(w.colour).multiplyScalar(.05); }
  else if (e.k === 'away') { loose = time + 240; code = null; beam.off(); $('#ask').textContent = ''; body.classList.remove('dial'); snd.duck(1); snd.play('ooh', 1, x); snd.play('swing', 1, x); snd.play('hey', 1, x, .3); say('GOT AWAY', 1200, 'hot'); note(e.i, 'STILL IN IT'); crowdUp = 1; }
  else if (e.k === 'escape') { snd.play('snap', .7, x); snd.play('grab', .8, x); fx.burst('block', x, 1.25, z, 1, 0); shake = .03; note(e.i, 'BROKE FREE'); }
  else if (e.k === 'roll') { snd.play('step', 2.4, x); fx.floor(x, Z, .7); }
  else if (e.k === 'rail') { snd.play('rail', 1.1, x); snd.play('slam', .7, x); snd.play('clatter', .6, x, .12); snd.play('ooh', 1, x, .1); rails.hit(e.d, e.m); fx.burst('wall', x + e.d * .25, .95, z, 1.5); fx.floor(x + e.d * .3, Z, 1.8); shake = .1 + .03 * e.m; zoom = 1.4; crowdUp = 1; }
  else if (e.k === 'shove') { snd.play('light', .8, x); snd.play('step', 1.8, x, .04); fx.floor(x, Z, 1); shake = .035; }
  else if (e.k === 'grab') { snd.play('grab', 1, x); if (sim.toss) snd.voice(sim.f[sim.toss.by].id, 'grab', x); }
  else if (e.k === 'slam' && owed) { smash(x, .2, z, owed); owed = 0; }
  else if (e.k === 'slam') { if (!ring.on) snd.slam(); if (e.floor) { fx.crack(x, Z, 1.1); fx.bits(x, .1, Z, 9, 1.8, fx.greyM, 2.6); snd.play('quake', .9, x); zoom = 1.6; } snd.play('slam', e.soft ? .75 : 1, x); snd.play('cheer', 1, x, .15); fx.floor(x, Z, e.soft ? 1.6 : 2.6); shake = e.soft ? .04 : .12; crowdUp = 1; }
  else if (e.k === 'thump') { snd.play(e.kick ? 'heavy' : 'slam', .8, x); snd.play('ooh', 1, x, .1); if (e.kick) fx.burst('heavy', x, e.y, z, 1.4, 0); else fx.floor(x, Z, 1.6); shake = .07; }
  else if (e.k === 'thud') { snd.play('thud', 1, x); fx.floor(x, Z, 1.6); shake = Math.max(shake, .04); }
  else if (e.k === 'finish') { const A = finArt(e.w); if (A) unpack(A); snd.duck(.1); slow = .4; slowT = 44; snd.play('drone', 1.2, x); snd.play('ooh', 1, x, .2); crowdUp = 1; dialling(e.w); }
  else if (e.k === 'note') {
    if (!code) return; const c = code, kept = e.why === 'saved'; tapped(e);
    if (e.got) { (c.rows[sim.alt] || c.rows[0]).at[e.n].className = 'in'; if (c.q.className === 'off') { c.q.textContent = ''; c.q.className = ''; } snd.play('lock', .9 + e.n * .16, x); snd.play('tick', 1, x); zoom = 1 + e.n * .45; shake = .008 + e.n * .004; return; }
    c.q.textContent = kept ? 'SAVED BY THE BAR' : 'WRONG. START AGAIN'; c.q.className = kept ? 'up' : 'off'; snd.play('wrong', 1.1, x); shake = .05; if (!kept) { c.wrong = time; c.n = e.n; c.el.classList.remove('miss'); void c.el.offsetWidth; c.el.classList.add('miss'); zoom = 0; }
  }
  else if (e.k === 'coded') { landing(e); }
  else if (e.k === 'wait') { if (code) code.q.textContent = 'WAIT FOR THE RING'; }
  else if (e.k === 'special') { const f = sim.f[e.i], near = sim.gap() < 1.5; if (sim.rumble || !cine.has(f.id, 'a', 'rush')) snd.play('rush', 1.2, x); snd.voice(f.id, 'special', x); snd.play('drone', 1.4, x); snd.play('hey', 1, x, .15); if (!sim.rumble || e.i === mine()) say(e.name, 1300, 'low lime'); fx.floor(x, Z, 2); crowdUp = 1; zoom = 3; night.material.color.set(POWERS[f.id].colour).multiplyScalar(.05); /* in a Rumble there are seven others to keep an eye on, so nothing goes across the screen */ if (!sim.rumble) { if (!cine.play([{ id: f.id, part: 'a', shot: near ? 'stomp' : 'rush', for: 32, rate: 1.25, push: .1 }])) { drama.look(f, f.d, POWERS[f.id].colour); drama.rise(f); } cine.prime(cut(f.i, sim.shows[f.i] + 1)[0]); } }
  /* back from the drawings: he comes down where the last of them left him */
  else if (e.k === 'landed') { cards.forEach(c => c.forget()); C.x = x; /* the drawings have just shown it and it has been heard: what is left is the hole or the dent, and the dust */ if (!e.car) { fx.crater(x, Z, 1.1, 1); fx.floor(x, Z, 1.6); crowdUp = 1; } else { wreck.at(x, Z - .5, e.d); fx.smoke(x - .3, .7, Z - .4, 1.6); fx.smoke(x + .4, .6, Z - .4, 1.3); crowdUp = 1; } }
  else if (e.k === 'fin') { beam.off(); snd.hush(0); const s = sim, a0 = asked, A = finArt(s.win), p = (net || ring.net) && A && unpack(A); if (ring.net && !ready(sim.f[s.win].id, s.foe(s.f[s.win]).id)) { /* his ending hasn't arrived on this device: a few seconds for it, and then it goes on without */ let n = 0; const go = () => { if (s !== sim || a0 !== asked) return; if (ready(s.f[s.win].id, s.foe(s.f[s.win]).id)) { const q = finArt(s.win), u = q && unpack(q); if (u) u.then(() => { if (s === sim && a0 === asked) roll1(); }); else roll1(); } else if (n++ < 20) setTimeout(go, 200); else { body.classList.remove('dial'); code = null; $('#ask').textContent = ''; say('K.O.', 1500, 'hot'); scored(); } }; go(); return; } if (p) p.then(() => { if (s === sim && a0 === asked) roll1(); }); else roll1(); }
  else if (e.k === 'over') { body.classList.remove('dial'); code = null; beam.off(); snd.hush(0); slow = .3; slowT = 70; $('#ask').textContent = ''; snd.duck(.1); snd.play('ko', 1, x); snd.play('cheer', 1, x, .5); say(e.how === 'time' ? 'TIME' : e.how === 'missed' ? 'TOO SLOW' : e.how === 'fumbled' ? 'FUMBLED IT' : 'K.O.', 1500, 'hot'); const s = sim; later(s, 2000, scored); }
}
/* setting off the ending: five buttons in a row. One ring at a time closes in, in the row and round the button under his thumb, and it has to be pressed as the ring reaches it. The name of the ending is written out as he gets them right */
let code = null;
/* the ending called in (call.js): his own arrows in a row, and the time that is left. On a phone four big arrows take the place of the stick and the buttons */
const ARROW = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 36 21H27V36H13V21H4Z"/></svg>', heat = Array(9).fill(0);
function dialling(w) {
  const f = sim.f[w], v = sim.foe(f), human = mode() !== 'watch' && (mode() === 'two' || w === mine()), d = document.createElement('div'), rows = [CALL[f.id] || CALL.any, CALL2[f.id]].filter(Boolean); d.id = 'call'; d.className = human ? '' : 'his'; body.style.setProperty('--fk', POWERS[f.id].colour);
  d.innerHTML = `<div class="bnd"><div class="rows">${rows.map((C, alt) => `<div class="row"><h4>${ending(f.id, v.id, rows.length > 1 ? alt : sim.alt).name}</h4><div class="ars">${C.split('').map((k, i) => `<span data-k="${k}" style="--i:${i}">${ARROW}</span>`).join('')}</div></div>`).join('')}</div><b></b></div><u><i></i></u><q${sim.saved ? ' class="up"' : ''}>${sim.saved && human ? 'FULL BAR SAVED: ONE MISTAKE FORGIVEN' : human ? (rows[1] ? 'PICK ONE. ' : '') + (coarse ? 'TAP THE ARROWS IN ORDER' : 'TYPE THE ARROWS IN ORDER') : NAMES[f.id] + ' IS CALLING IT IN'}</q>`; $('#ask').replaceChildren(d);
  body.classList.remove('sent'); body.classList.add('dial'); body.classList.toggle('mine', human); dq[w].length = 0; code = { el: d, rows: [...d.querySelectorAll('.row')].map(el => ({ el, at: [...el.querySelectorAll('span')] })), bar: d.querySelector('u i'), sec: d.querySelector('b'), q: d.querySelector('q') }; code.rows.forEach(r => { r.at[0].className = 'on'; });
}
/* on a phone: the arrow under his thumb says whether it was the right one */
const pads = [...document.querySelectorAll('#arr button')]; let tap = null;
function tapped(e) { if (!coarse || !tap || e.i !== mine()) return; tap.classList.remove('yes', 'no'); void tap.offsetWidth; tap.classList.add(e.got ? 'yes' : 'no'); }
/* it is in: nothing to be heard, the light comes down on them, and then it lands */
function landing(e) { const f = sim.f[e.i], c = code; drama.look(f, f.d, POWERS[f.id].colour); snd.play('lock', 1.2, e.x); snd.hush(1); snd.play('beat', 1.4, e.x, .32); snd.play('beat', 1.4, e.x, .8); beam.on(POWERS[f.id].colour); const R = c?.rows[sim.alt] || c?.rows[0]; if (c) say(R.el.querySelector('h4').textContent, 950, 'low call'); night.material.color.set('#05060c'); shake = 0; if (c) { c.rows.forEach(r => r.el.classList.toggle('no', r !== R)); R.at.forEach(a => { a.className = 'in'; }); c.el.classList.add('done'); body.classList.add('sent'); } }
function ringing() {
  if (!code || sim.phase !== 'finish' || sim.called) return; const left = cl(TIME - (sim.pt + acc - OPEN_AT), 0, TIME), t = left / TIME, n = sim.note, s = (left / 60).toFixed(1), bad = code.wrong !== undefined && time - code.wrong < 14;
  code.bar.style.transform = `scaleX(${t})`; if (code.s !== s) { if (left < 125 && code.s && Math.ceil(left / 60) < Math.ceil(+code.s)) snd.play('tick', .7, 0); code.s = s; code.sec.textContent = s; } code.el.classList.toggle('late', t < .36);
  /* two endings: both are open until the first arrow, and the other one steps back after it */ code.rows.forEach((r, j) => { const mine = j === sim.alt || code.rows.length < 2; r.el.classList.toggle('no', !mine && (n > 0 || bad)); r.at.forEach((a, k) => { const want = bad ? mine && k === code.n ? 'bad' : '' : !mine && n ? '' : k < n ? 'in' : k === n ? 'on' : ''; if (a.className !== want) a.className = want; }); });
}
/* everything behind the two of them goes dark while a special runs */
const night = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); night.renderOrder = .9; night.visible = false; scene.add(night);
const green = Array(9).fill(0);      // how much of his other colour each of them has on
const inkT = Array(9).fill(0);      // a man who has just been rewound is a blueprint for a moment
/* something for later, unless the round has gone by then */
let due = null; const later = (s, ms, f) => { due = { s, t: time + ms / 16.667, f }; };
function scored() { if (school.on) { school.over(); return; } if (sim.duel) { ring.crowned(); return; } const w = sim.win; if (w === mine()) played('s'); match.wins[w]++; match.hurt = sim.saved && sim.called ? [w === 1, w === 0] : null; match.pw = (net?.s?.end || sim).f.map(f => f.pow ? 0 : f.pw); match.picks = (net?.s?.end || sim).f.map(f => f.picks); $(w ? '.b .pips' : '.a .pips').innerHTML = [0, 1].map(k => `<s${k < match.wins[w] ? ' class="y"' : ''}></s>`).join(''); if ((match.wins[w] > 1 || story.on)) { won(); return; } if (!match.song) another(); /* the next round has another tune, unless somebody's own song goes on */ say(NAMES[sim.f[w].id] + ' TAKES IT', 1500); snd.play('taken', 1); later(sim, 1700, () => { match.n++; const f = $('#flash'); f.className = ''; void f.offsetWidth; f.className = 'dark'; if (net) net.next(); else round(); }); }
function won() {
  another(); earned(); if (CARDS) locker.strip.hidden = true;
  const w = sim.f[sim.win]; if (!film) say('', 0), $('#big').className = ''; snd.play('bell', 1); const s0 = sim, card = () => { if (sim !== s0) return; snd.anthem(null); if (story.on) { story.over(sim.win === mine()); locker.gain(match.gain, 5000); return; } state = 'won'; locker.gain(match.gain); ended = performance.now(); body.classList.remove('play'); $('#big').className = ''; $('#won').hidden = false; $('#won b').textContent = NAMES[w.id] + ' WINS'; $('#won span').textContent = `${match.wins[sim.win]} rounds to ${match.wins[1 - sim.win]}`; $('#won p').textContent = net ? net.report() : ''; $('#pause').hidden = true; $('#again').textContent = 'REMATCH'; $('#again').disabled = false; $('#again').classList.remove('now', 'wait'); voted({}); $('#again').focus(); if (net) net.tally(); snd.duck(1); if (CARDS && w.id === opt.who && sim.win === mine()) locker.choose(opt.who, `YOU BEAT ${NAMES[sim.foe(w).id]}`).then(c => { if (c) { net?.kitted(); locker.gain({ id: opt.who }); ended = performance.now(); $('#again').focus(); } }); }; later(sim, film ? 1500 : 500, () => { if (story.mo || !victory(w, card)) later(sim, film ? 800 : 1, card); });
}
/* whose face is over which button on the last screen: { id: 'again', 'pick' or 'home' } */
function voted(V, me) { const any = Object.keys(V).length; $('#won').classList.toggle('vote', !!any); for (const k of ['again', 'pick', 'home']) { const box = $('#v-' + k), ids = Object.keys(V).filter(id => V[id] === k); for (const e of [...box.children]) if (!ids.includes(e.dataset.id)) e.remove(); for (const id of ids) if (![...box.children].some(e => e.dataset.id === id)) { const e = document.createElement('span'); e.dataset.id = id; e.title = NAMES[id]; e.innerHTML = `<img src="art/${id}-face.webp" alt="${NAMES[id]}">`; box.append(e); } box.parentNode.classList.toggle('mine', !!me && V[me] === k); } }
function rematch() { if (ring.on) { ring.go(); return; } match = { wins: [0, 0], n: 1, pw: [0, 0] }; snd.play('ui'); if (net) net.next(); else round(); }
/* the ending: the screen goes wide and the film takes the camera */
function rollFilm() {
  const w = sim.f[sim.win]; $('#ask').textContent = ''; say('', 0); $('#big').className = ''; body.classList.remove('dial'); code = null; body.classList.add('film'); slow = 1; slowT = 0; shake = zoom = 0; aura.forEach(m => { m.visible = false; }); night.visible = false; night.material.opacity = 0;
  const E = ending(w.id, sim.foe(w).id, sim.alt), him = sim.foe(w).id, pages = pagesOf(), drawn = !!pages?.every(c => cine.has(c.id, c.part, c.shot) && (!c.stand || cine.has(him, c.stand.from || 's', c.stand.pose))) && cine.play(pages);
  const A = anthemOf(w.id, sim.alt), cut = version(E, drawn, true).beats && version(E, drawn, true), song = A && snd.anthem(A, cut ? A.drop - cut.beats[0][1] : HITS[keyOf(w.id, sim.alt)]), whole = !!cut && song && !!A.film && snd.film(A.film); match.song = song ? A : null;
  thrown.still(); wreck.still(); film = new Film(w, sim.foe(w), { alt: sim.alt, song, drawn, clock: snd.heard, art, lights: ending(w.id, sim.foe(w).id, sim.alt).dark && (lamps ||= new Lights(scene)), cards, both, arms, still, glow, tape, fx, snd: whole ? { ...snd, play() {}, deep() {} } : snd, say, Z, ruin, week, vault, cell, props, cannon, motor, third, rails, wreck, spot: (a, b) => drama.stay && drama.worlds.spot(a, b), snap: () => ruin?.snap(gl, scene, cam, scene.children.filter(o => !shared.has(o) && !o.userData.arena)), flash: () => { const f = $('#flash'); f.className = ''; void f.offsetWidth; f.className = 'go'; } }); film.whole = whole; if (!whole) snd.play('ko', 1);
}
/* one blow straight after another: he comes out of the first and winds up for the next without a jump, on the pictures that lie between the two (tools/joins.py). How long it takes is up to sim.js */
const back = Array(9).fill(0), faced = [1, -1, 1, 1, 1, 1, 1, 1, 1];      // how far he still has to turn back to face the other man
function through(f, A, m) {
  const [mv, at] = f.was || [], a = A.moves[mv], J = art[f.id].join?.[mv]?.[f.mv], hit = m.hit?.[0], first = f.mod?.from || 0; if (!J || !a?.hit || !hit || f.p >= hit || at < a.hit[0]) return;
  const out = Math.max(0, J[0] - at), into = Math.min(Math.max(J[1], first), hit - 1), k = (f.p - first) / (hit - first) * (out + hit - into) | 0; return k < out ? a.f[at + 1 + k] : m.f[Math.min(hit - 1, into + k - out)];
}
let crowdUp = 0;
/* how near an ending is, 0 to 1, for the song that is carrying on: it holds its breath. loose: somebody has just got away, and for a moment all of it is back */
let loose = 0; const nearing = () => sim.phase === 'finish' ? 1 : sim.phase === 'fight' && time > loose ? cl((36 - Math.min(sim.f[0].hp, sim.f[1].hp)) / 30, 0, 1) : 0;
/* ---- draw ---- */
/* the DJ. A tap on him and he spins the record back and puts on the next one */
const monkey = new Monkey(snd, async () => { shuffle(); if (await snd.spin(tuneOf()) && match) match.song = null; });
/* he is drawn on his way from the last tick to this one, never past it, so he glides on a fast screen and in slow motion and stops dead where he stops */
const glide = (a, b) => b === undefined || Math.abs(a - b) > .6 ? a : b + (a - b) * cl(acc, 0, 1);
/* over backwards, tucked up: his crouching picture turned round its own middle */
const tumble = (c, f, A, x, ry) => { const q = cl((f.since + acc) / ROLL, 0, 1), a = q * Math.PI * 2, h = c.box.top * .5, flip = (A.side || 1) !== f.d, s = f.d > 0 ? 1 : -1; c.at(x + s * Math.sin(a) * h, Z, ry, true, 0, flip, Math.max(0, h - h * Math.cos(a) - Math.max(0, h - c.box.w / 2) * Math.abs(Math.sin(a))), flip ? -s * a : s * a); };
/* a man kept up in the air is swung round a little by every blow, one way and then the other, about his own middle */
const swing = green.map(() => ({ a: 0, v: 0, s: 1 })), swung = (i, big) => { const q = swing[i]; q.s = -q.s; q.v += q.s * (big ? .075 : .05); };
/* being marched backwards he leans away, and the one doing it leans into him */
/* the first blow of a special waits, arm back, until he has got to the other man. He runs there, he doesn't slide */
const running = (f, m) => f.sp === 1 && !f.mod?.leap && !f.landed && f.p < m.hit[0] && !(sim.stop > 0) && sim.ahead(f) - m.reach > .5, dashT = green.map(() => 0);
const lean = green.map(() => 0); function leaning(f, dt) { const P = f.grip || sim.toss, T = P && !P.o && throwOf(P, sim.f[P.by], sim.art), on = T?.run && P.t > T.run[0] && P.t < T.run[1], to = running(f, sim.m(f)) ? -.2 * f.d : on ? P.by === f.i ? -.13 * f.d : -.1 * f.d : 0; if (f.sp === 1 && to && time > dashT[f.i]) { dashT[f.i] = time + 9; snd.play('step', 2.6, f.x); fx.floor(f.x, Z, .5); } lean[f.i] += (to - lean[f.i]) * (1 - Math.pow(on ? .7 : .55, dt)); return Math.abs(lean[f.i]) < .004 ? 0 : lean[f.i]; }
function rock(f, dt) { const q = swing[f.i]; if (f.mv !== 'down' || !f.air) { q.v = 0; q.a *= Math.pow(.7, dt); if (Math.abs(q.a) < .01) q.a = 0; return q.a; } if (sim.stop > 0) dt *= .35; q.a = cl(q.a + q.v * dt, -.5, .5); q.v = (q.v - q.a * .012 * dt) * Math.pow(.93, dt); return q.a * cl(f.up / .35, 0, 1); }
/* how far somebody is knocked off his feet's line by a blow while he is still standing: back from one to the head, folded over one to the body, and never quite the same twice */
const reel = green.map(() => ({ a: 0, v: 0, s: 0 })), LEAN = { bent: -.052, turn: .07 }, reeled = (i, big) => { const f = sim.f[i], q = reel[i]; if (f.mv !== 'hit') return; q.v += (f.look ? .015 : LEAN[f.pose] || (big ? .05 : .03)) * (.75 + Math.random() * .5); q.s = Math.max(q.s, big ? .07 : .035); };
function sway(f, dt) { const q = reel[f.i]; if (f.mv !== 'hit') { q.a *= Math.pow(.72, dt); q.s *= Math.pow(.72, dt); q.v = 0; if (Math.abs(q.a) < .004) q.a = q.s = 0; return q; } if (sim.stop > 0) dt *= .4; q.a = cl(q.a + q.v * dt, -.3, .36); q.v = (q.v - q.a * .02 * dt) * Math.pow(.84, dt); q.s *= Math.pow(.9, dt); return q; }
/* feet on the ground: once each time one comes down, twice round a walk */
const foot = green.map(() => -1); function tread(f, m) { const on = (f.mv === 'walk' || f.mv === 'back') && !f.up, k = on ? Math.floor(f.p / m.f.length * 2) % 2 : -1; if (on && k !== foot[f.i] && foot[f.i] >= 0) snd.play('step', f.dash || f.rush || f.run ? 2.2 : 1.5, f.x); foot[f.i] = on ? k : -1; }
/* the ball of a free kick: on the floor in front of him while he gets ready, and then in the air with a tail of light behind it */
let shotBall = null, tail = null, spin = 0;
function freekick(men, dt) {
  const B = sim.ball, f = !B && men.find(winding); if (!B && !f) { if (shotBall) shotBall.visible = tail.visible = false; return; } if (!shotBall) { shotBall = make('ball'); shotBall.scale.setScalar(1.25); scene.add(shotBall); tail = halo(); tail.renderOrder = 40; } shotBall.visible = true;
  if (!B) { shotBall.position.set(f.spot, .14, Z + (f.z || 0) + .06); shotBall.rotation.set(0, .5, 0); tail.visible = false; return; }
  const by = sim.f[B.by], still = sim.stop > 0 ? 0 : acc * SHOT.FAST, x = B.x + B.d * still, far = Math.abs(x - by.x), y = .14 + (SHOT.HIGH - .14) * Math.min(1, far / 1.5), z = Z + (B.z || 0) + .06; spin -= B.d * dt * .5; shotBall.position.set(x, y, z); shotBall.rotation.set(.4, 0, spin);
  tail.visible = true; tail.material.color.set(POWERS[by.id].colour); tail.position.set(x - B.d * .55, y, z - .02); tail.scale.set(2, .55, 1); tail.quaternion.copy(cam.quaternion); fx.spray(x - B.d * .1, y, z, undefined, 2, 1.2, ember);
}
function draw(dt) {
  const P = sim.toss, ry = Math.atan2(cam.position.x - C.x, cam.position.z - Z) * .6, sh = sim.stop > 0;
  both.at(0, 0, 0, false); if (sim.duel) for (let i = 2; i < cards.length; i++) { cards[i].at(0, 0, 0, false); if (aura[i]) aura[i].visible = false; } const men = sim.men(); if (sim.rumble) { cards.forEach((c, i) => { if (!sim.f[i]?.on) { c.at(0, 0, 0, false); if (aura[i]) aura[i].visible = false; } }); men.sort((a, b) => a.z - b.z); }
  for (const f of men) {
    const A = art[f.id], m = sim.m(f), turned = f.pose === 'turn' && !f.look, spun = f.mv === 'hit' && turned, about = spun && f.since > 5 && A.moves.bent, run = running(f, m), n = run ? A.moves.walk.f[Math.floor((time + f.i * 7) * .6) % A.moves.walk.f.length] : about ? about.f[0] : through(f, A, m) ?? m.f[sim.pic(f)], c = cards[f.i] ||= new Card(scene), z = Z + (f.z || 0), deep = sim.rumble ? men.indexOf(f) * 2 : 0, still = sim.rumble ? f.halt > 0 : sh, hurt = f.mv === 'hit' || f.mv === 'down'; let from, faint = 0; if (f.was && f.since < 4 && !A.moves[f.mv]?.hit && !/hit|down|jolt|daze/.test(f.mv)) { const w = A.moves[f.was[0]] || A.moves.idle; from = w.f[Math.min(w.f.length - 1, f.was[1])]; faint = [.6, .5, .3, .15][f.since] ?? 0; }
    c.tone(green[f.i] = cl(green[f.i] + (f.pow > 0 || f.sp && SPECIAL[f.id].tone ? dt : -dt) / 24, 0, 1), POWERS[f.id]); const ch = CHARGE && faceoff.pose(f, sim, acc); c.show(ch?.A || A, ch?.n ?? n, ch?.n ? ch.from : from, ch?.n ? ch.faint : faint); if (CHARGE) { const u = c.mat.userData; u.rim.value = ch?.A ? f.d : 0; if (ch?.A) u.rimc.value.set(POWERS[sim.foe(f).id].colour); } const top = sim.att(f), fx0 = glide(f.x, f.x0) + (net?.s?.err[f.i] || 0) + (ch?.dx || 0), up = glide(f.up, f.up0) > 0 ? glide(f.up, f.up0) : about ? -about.sink[0] : m.sink ? -m.sink[sim.pic(f)] : 0; c.m.renderOrder = deep + (top ? 3 : 2); c.at(fx0, z + (top ? .03 : 0), ry, true, still && hurt ? Math.sin(time * 2.6) * .016 : 0, (A.side || 1) !== (turned && (!spun || about) ? -f.d : f.d), up); if (faced[f.i] !== f.d) { faced[f.i] = f.d; if (!sim.toss && !f.grip && !hurt && sim.t > 1) back[f.i] = 1; } if (turned) back[f.i] = 1; else if (back[f.i] > 0 && f.mv !== 'down') { back[f.i] = f.mv === 'hit' || top ? 0 : back[f.i] - dt / 5; const q = 1 - 2 * cl(back[f.i], 0, 1); c.m.scale.x *= (q < 0 ? -1 : 1) * Math.max(.45, Math.abs(q)); } else back[f.i] = 0; if (f.hang) dangle(c, f); else if (f.mv === 'roll' && !m.own) tumble(c, f, A, fx0, ry); else { tread(f, m); { const q = sway(f, dt); if (q.a || q.s) { c.m.rotation.z += q.a * f.d; c.m.scale.y *= 1 - q.s; c.m.scale.x *= 1 + q.s * .6; } } const a = rock(f, dt) + leaning(f, dt) + (ch?.lean || 0); if (a) { c.m.rotation.z += a; const h = (c.box?.up || 0) + .6; c.m.position.x += Math.sin(a) * h; c.m.position.y += h - h * Math.cos(a); } }
    { const T = THROWS[f.id], g = sim.foe(f); if (T) thrown.hold(f.i, T, m.throws ? m : null, f.p + (still ? 0 : acc * .5), fx0, f.d, [g.x - f.d * .12, (sim.art[g.id].tall || 1.8) * .84 + g.up], dt); }
    /* a coal down his shirt */
    if (f.burn > 0) { const h = (art[f.id].tall || 1.8) * (f.mv === 'down' ? .2 : .66) + f.up; if (Math.random() < .55 * dt) fx.spray(fx0 + (Math.random() - .5) * .3, h, z + .06, undefined, 2, 1.3, ember); if (f.burn % 40 === 0 && f.i === mine()) shake = Math.max(shake, .012); }
    { const o = thrown.now[f.i]; if (o?.kind === 'coal' && Math.random() < .8 * dt) fx.spray(o.g.position.x, o.g.position.y, z + .05, undefined, 1, .9, ember); }
    c.mat.userData.ink.value = cl((inkT[f.i] = Math.max(0, inkT[f.i] - dt)) / 18, 0, 1); const W = POWERS[f.id]; glow(f.i, ch?.dx ? fx0 : f.x, .95 + f.up, f.out ? null : f.pow || f.sp || winding(f) || heat[f.i] > 0 || f.pw >= 100 && (P && P.by === f.i || sim.phase === 'finish' && sim.saved && f.i === sim.win) ? W.colour : null, 1.5, f.z || 0, f.pow || 999);
  }
  freekick(men, dt); if (CHARGE) { faceoff.light(sim, dt); if (sim.face) { night.material.color.set('#060a1c'); if (sim.face.t < 12 && Math.random() < .5 * dt) for (const f of men) fx.dust(cards[f.i].m.position.x, .1, Z + .05, 1, .3, .5, .2); } }
  { const call = sim.phase === 'finish' && sim.called, on = sim.men().some(f => (f.sp || heat[f.i] > 0) && ring.near(f)) || call || CHARGE && !!sim.face; if (call) { beam.draw(cards[1 - sim.win].m.position.x, cl((sim.pt + acc - sim.called) / SILENCE, 0, 1), time); zoom = Math.max(zoom, 1 + (sim.pt - sim.called) / SILENCE * 3.4); } for (const i in heat) heat[i] = Math.max(0, heat[i] - dt); const o = night.material; o.opacity += ((on && !drama.on ? .74 : 0) - o.opacity) * (1 - Math.pow(on ? .78 : .86, dt)); night.visible = o.opacity > .01; if (night.visible) { night.quaternion.copy(cam.quaternion); night.position.set(cam.position.x, cam.position.y, Z - .5); } if (on) zoom = Math.max(zoom, 1.3); }
  /* a throw: the other man goes where the thrower's hands are, and the arms that hold him come in front of him */
  const grips = sim.grips || [P]; for (let i = 0; i < Math.max(2, grips.length); i++) {
    const P = grips[i], arm = i ? arms2 : arms; if (!P?.o || i > 1) { arm.m.visible = false; continue; } const f = sim.f[P.by], g = sim.foe(f), T = throwOf(P, f, sim.art), o = P.o, c = cards[f.i], q = cards[g.i], x = glide(f.x, f.x0), z = Z + (f.z || 0), deep = sim.rumble ? men.indexOf(f) * 2 : 0;
    c.m.renderOrder = deep + 2; q.m.renderOrder = deep + (behind(T, o) ? 1.5 : 2.5); q.show(art[g.id], o.f); q.held(x, z + .01, ry, f.d, o, art[g.id].side || 1, (sim.rumble ? f.halt > 0 : sh) ? Math.sin(time * 2.6) * .016 : 0, c.grow); arm.show(art[f.id], sim.m(f).f[sim.pic(f)], c, front(T, o)); arm.m.renderOrder = deep + 3;
  }
}
/* over the rail with his arms across it, swinging, and pulling himself up by the length of his chest */
function dangle(c, f) { const a = f.hang * (.16 - f.climb * .3) + Math.sin(time * .11) * .05 * (1.2 - f.climb), h = 1.1; c.m.rotation.z += a; c.m.position.x += Math.sin(a) * h; c.m.position.y += h - h * Math.cos(a); }
let lift = 0; const aim = new THREE.Vector3(), by = P => sim.f[P.by], slamAt = P => lands(throwOf(P, by(P), sim.art)), startOf = P => throwOf(P, by(P), sim.art).start;
function camera(dt) {
  if (!sim) { const s = Math.sin(time * .004); cam.up.set(0, 1, 0); cam.fov = 30; cam.updateProjectionMatrix(); cam.position.set(s * .8, 1.35, Z + 5.6 * tall); aim.set(s * .3, 1.25, Z); cam.lookAt(aim); return; }
  if (sim.rumble) { ring.camera(dt); return; } if (CHARGE && faceoff.camera(sim, cam, C, aim, acc, dt, shake)) { shake *= Math.pow(.84, dt); zoom = turn = roll = 0; return; } const e = r => 1 - Math.pow(1 - r, dt), [a, b] = sim.f, P = sim.toss, hand = P && by(P), on = P ? cl((P.t - startOf(P)) / (slamAt(P) - startOf(P)), 0, 1.3) : 0, low = f => f.mv === 'down' ? -f.d * .7 : 0, mid = P?.o ? hand.x + hand.d * (Math.min(-.4, P.o.from) + Math.max(.4, P.o.to)) / 2 : P ? (a.x + b.x) / 2 : (a.x + low(a) + b.x + low(b)) / 2, sep = P?.o ? Math.max(.4, P.o.to) - Math.min(-.4, P.o.from) - .6 : Math.abs(b.x - a.x), over = sim.phase === 'over' || sim.phase === 'finish', intro = sim.phase === 'intro' ? 1 - sim.t / 130 : 0;
  /* somebody held up over a head has to fit in the picture */
  const huge = Math.max(...cards.map(c => c.grow || 1)) - 1, tip = P?.o ? cl(P.o.high - 2.05, 0, 1) : 0; if (!P) lift = 0; zoom *= Math.pow(.95, dt); const want = (4.55 + Math.max(0, sep - 1.3) * .95 - (P ? .1 - tip * .9 : 0) - (sim.phase === 'finish' ? -.15 : over ? .5 : 0) + huge * 7 + intro * 1.6) * tall - zoom * .25; C.d += (want - C.d) * e(.07); const way = P ? hand.d : 0; turn += (way * (on - .35) * 1.7 - turn) * e(.06); roll += (way * (on < 1 ? -.05 : .045) - roll) * e(.08); C.x += (cl(mid, -3, 3) - C.x) * e(P ? .16 : .1); C.y += ((P ? .62 + tip * .45 : sim.phase === 'finish' ? 1.02 : over ? .92 : 1.12) + huge - C.y) * e(.05);
  shake *= Math.pow(.84, dt); const hop = Math.max(a.up, b.up), s = shake, j = () => (Math.random() - .5) * s; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.position.set(C.x * .9 + turn + j(), C.y + .16 + hop * .42 + j(), Z + C.d + hop * 1.5); aim.set(C.x, (P ? 1.12 + (lift += (tip * .42 - lift) * e(.12)) : C.y) - .02 * tall + hop * .42, Z); cam.lookAt(aim); drama.shot(cam, aim, dt, tall, Z);
}
const seenH = {}, E = {}, el = s => E[s] ||= $(s), put = (k, v, f) => { if (seenH[k] !== v) { seenH[k] = v; f(v); } }, bar = (s, v) => put(s, Math.round(v * 500) / 500, q => { el(s).style.transform = `scaleX(${q})`; });
function hud() {
  faceoff.draw(sim, mine(), { two: mode() === 'two', none: nobody(), live: state === 'play' && !film });
  { const f = sim.f[mine()]; put('rdy', !!f && f.pw >= 100 && !f.pow && !f.out, v => body.classList.toggle('loaded', v)); }
  if (ring.on && sim.cup) ring.cup.show(sim); if (sim.rumble) { ring.hud(); return; } ringing();
  sim.f.forEach((f, i) => {
    const s = i ? '.b' : '.a'; bar(s + ' .bar i', f.hp / 100); bar(s + ' .bar b', f.lag / 100); bar(s + ' .mt i', f.pw / 100); put(s + 'full', f.pw >= 100 || f.pow > 0, v => el(s).classList.toggle('full', v)); put(s + 'low', f.hp <= 25 && f.hp > 0, v => el(s).classList.toggle('low', v));
    put(s + 'tag', f.pow ? POWERS[f.id].name : f.pw < 100 ? '' : mode() === 'watch' || mode() !== 'two' && i !== mine() ? 'READY' : choice(f, i), v => { el(s + ' .tag').textContent = v; });
  }); put('clock', Math.max(0, Math.ceil(sim.clock / 60)), v => { el('#clock').textContent = v; });
}
/* what a full meter would do right now. Two buttons: POWER, and SPECIAL */
const own = f => POWERS[f.id].shot ? POWERS[f.id].name : 'POWER UP', choice = (f, i) => { const [k, x] = coarse ? ['POWER', 'SPECIAL'] : i === mine() ? ['I', 'O'] : ['M', 'N'], P = sim.toss; return sim.phase !== 'fight' ? '' : P ? P.hard ? '' : P.by === i ? `${k}: THROW HARDER` : `${k}: BREAK OUT` : sim.held(f) ? `${k}: BREAK OUT` : coarse ? 'POWER, SPECIAL, OR SAVE IT' : `${k} ${own(f)}   ${x} SPECIAL   OR SAVE IT FOR THE FINISHER`; };
/* somebody has hold of him. For whoever is being held, if it is not the computer: which way out */
const WAY = { f: d => d > 0 ? 'R' : 'L', b: d => d > 0 ? 'R' : 'L', u: () => 'U', d: () => 'D' };
function holding(e) { if (sim.rumble && e.i !== mine() || mode() === 'watch' || mode() !== 'two' && e.i !== mine()) return; const q = el(`.${side(e.i)} .read`), a = WAY[e.way]?.(e.d), key = coarse ? 'THROW' : e.i === mine() ? 'L' : '/'; clearTimeout(readT[e.i]); q.innerHTML = `BREAK FREE<span class="out">${a ? `<b data-k="${a}">${ARROW}</b>` : ''}<kbd>${key}</kbd></span>`; q.className = 'read on ask held'; if (slow === 1 && !net && a) { slow = .7; slowT = 26; } }
/* how many in a row, and what it is called if it is one he is known for */
/* a word on his side of the screen: what he just got away with */
const note = (i, t) => { if (sim?.rumble && i !== mine()) return; const b = el(`.${side(i)} .hits`); b.innerHTML = `<em>${t}</em>`; b.className = 'hits on'; clearTimeout(hitT[i]); hitT[i] = setTimeout(() => { b.className = 'hits'; }, 900); };
/* the way out of a hold goes again once it is no use any more */
const readT = [0, 0]; function reading(i) { if (sim?.rumble && i !== mine()) return; clearTimeout(readT[i]); el(`.${side(i)} .read`).className = 'read'; }
function letgo() { if (sim && !sim.rumble && !(sim.toss && sim.toss.n <= sim.toss.till)) for (const c of 'ab') { const q = el(`.${c} .read`); if (q.classList.contains('held')) q.className = 'read'; } }
/* the face-off, and the word over the head of whoever could call one. nobody: the computer is on both sides, or he has been thrown out and is watching */
const nobody = () => mode() === 'watch' || !!(ring.on && ring.spect), headV = new THREE.Vector3(), CHARGE = new URLSearchParams(location.search).has('charge') || 'charge' in body.dataset, faceoff = new (CHARGE ? ChargeOff : FaceOff)({ scene, art, cine, Z, tall: () => tall, loadArt: (k, many) => loadArt(k, base, small || many, null, false, many ? .7 : small ? 1 : .8), guarded: f => { const x = f.x + f.d * .42; snd.play('block', 1.3, x); snd.play('snap', 1, x, .02); fx.burst('parry', x, 1.35, Z, .8, 0); fx.spray(x, 1.35, Z, 0, 14, 3); shake = .07; zoom = 1; }, landed: f => { const x = f.x + f.d * .6; snd.play('smash', 1.1, x); snd.play('ooh', 1, x, .1); fx.burst('heavy', x, 1.4, Z, 2, 0); shake = .13; zoom = 1.6; if (!net && !ring.on) { slow = .4; slowT = 16; } }, $, base, names: NAMES, coarse, press, colour: id => POWERS[id].colour, head: f => { headV.set(glide(f.x, f.x0), (art[f.id].tall || 1.8) + .22 + f.up, Z + (f.z || 0)).project(cam); return [(headV.x + 1) / 2 * innerWidth, (1 - headV.y) / 2 * innerHeight]; } });
/* where the last one left him, for whoever is doing the hitting: it decides what the next button does */
const LIES = { stand: 'ON THEIR HEELS', bent: 'DOUBLED OVER', turn: 'TURNED ROUND', air: 'IN THE AIR', floor: 'ON THE FLOOR' };
function lies(i) { if (mode() === 'watch' || mode() !== 'two' && i !== mine()) return; const b = el(`.${side(i)} .hits`); b.insertAdjacentHTML('beforeend', `<i>${LIES[sitting(sim.f[other(i)])]}</i>`); }
const hitT = [0, 0]; function count(e) { if (sim.rumble && e.i !== mine()) return; const b = el(`.${side(e.i)} .hits`); b.innerHTML = `${e.n > 1 ? `<b>${e.n}</b> HITS` : ''}${e.name ? `<em>${e.name}</em>` : ''}`; b.className = 'hits on' + (e.name ? ' named' : ''); clearTimeout(hitT[e.i]); hitT[e.i] = setTimeout(() => { b.className = 'hits'; }, e.name ? 1700 : 1000); }
export function frame(ms) {
  /* screens tick at 60 or 120, never quite evenly. Within a few hundredths of a whole tick, call it a whole tick, or now and then a picture shows twice */
  let raw = (ms - last) / 16.667; for (const q of [.5, 1, 2]) if (Math.abs(raw - q) < q * .12) raw = q; const dt = cl(raw, 0, 5); last = ms; time += dt; if (due && time > due.t) { const d = due; due = null; if (d.s === sim && sim) d.f(); }
  if (state === 'pause') { acc = 0; show(); return; } if (slowT > 0 && (slowT -= dt) <= 0) slow = 1; if (net?.s) { slow = film ? 1 : pace(sim, slamAt); slowT = 0; } else if (ring.net) { slow = 1; slowT = 0; } acc += dt * slow * (net?.s?.rate || ring.net?.rate || 1); let n = 0;
  while (acc >= .999 && n++ < 6) { acc -= 1; if (!sim) continue; if (ring.net) { if (!ring.net.step(() => ring.asked && (sim.phase !== 'draw' || $('#pause').hidden) ? ring.says() : state !== 'play' || !$('#pause').hidden ? ring.nothing() : !sim.duel ? ring.own() : hands()[mine()] || ring.nothing())) { acc = 0; break; } letgo(); continue; } if (net) { if (state === 'play' && net.s && !net.s.step(() => hands()[mine()])) { acc = 0; break; } letgo(); continue; } if (state === 'play') { for (const f of sim.f) { f.x0 = f.x; f.up0 = f.up; if (!sim.rumble) sim.fin[f.i] = !story.hid && !(story.mo && f.id === 'mo') && ready(f.id, sim.foe(f).id); } if (!sim.rumble && !sim.show && !story.hid) sim.cine = cine.full(sides()) ? 1 : 0; if (school.on) school.tick(); sim.step(sim.duel && ring.on ? ring.asked ? ring.between() : ring.seats(hands()) : hands()); } for (const e of sim.ev) { hear(e); if (school.on) school.hear(e); } sim.ev = []; letgo(); if (CARDS && sim && state === 'play') locker.tick(sim, sim.f[mine()]); const P = sim?.toss; if (P && slow === 1 && !P.slowed && P.t > slamAt(P) - 3) { P.slowed = 1; slow = .42; slowT = 26; } } if (acc > 1) acc = 0; acc = Math.max(0, acc);
  if (entering && sim && !(sim.hold > 0)) opening(); crowdUp *= Math.pow(.985, dt); let fr = Math.max(.4, slow);
  const act = acting(), shot = act || !sim?.show && (!film?.F.reel || cine.tail) && cine.step(dt); if (act || shot && film) { drama.update(dt, time, sim, film); return; }
  if (film) { const was = film.done; fr = film.step(dt); if (film.done && !was) { film.end = film.beat; scored(); } if (film.reeling) { cine.at(film.t); fx.update(dt); drama.update(dt, time, sim, film); return; } if (film.F.reel && cine.on) cine.stop(); drama.ends(film); if (film.camera(cam, dt, tall)) for (let i = 0; i < 12; i++) crowd.update(time, .6, cam, aim); aim.set(film.at(1), 1, Z); film.draw(cam); crowdUp = Math.max(crowdUp, .5); } else { camera(dt); if (sim) draw(dt); } drama.update(dt, time, sim, film); if (story.on) story.watch(sim, i => cards[i].mat);
  thrown.update(dt * fr * (sim?.stop > 0 ? 0 : slow)); wreck.update(dt * fr, drama.wet); rails.update(dt * fr * (sim?.stop > 0 ? .5 : 1)); stage.update(time, dt); monkey.update(!!sim && state === 'play' && !ring.on && !school.on && !film && opt.mode !== 'watch'); crowd.update(time, .3 + crowdUp * .7, cam, aim); fx.update(dt * fr); snd.hype(sim ? .3 + crowdUp * .6 : 0); if (sim && !ring.on) snd.tense(nearing()); if (sim) hud(); else lobby.pad(); ease(raw); show();
}
/* with the arena taken apart there is only what is left of it to draw */
function show() { hack.before(film); render(); hack.after(film); }
function render() {
  if (!ruin?.on) { gl.render(scene, cam); return; } const all = scenery(), was = all.map(o => o.visible), bg = scene.background; all.forEach(o => { if (!o.isLight) o.visible = false; }); scene.background = ruin.back; gl.render(scene, cam); all.forEach((o, i) => { o.visible = was[i]; }); scene.background = bg;
}
/* only if the machine really cannot keep up */
let slowN = 0; function ease(raw) { if (raw > 6) slowN = 0; else if (raw > 1.7) { if (++slowN > 50 && dpr > 1) { dpr = Math.max(1, dpr * .82); slowN = 0; size(); } } else slowN = Math.max(0, slowN - .5); }
/* ---- menus ---- */
let alias = null;      // what a chapter of the story calls them instead
const ring = new Ring({ voted, locker, wear, brawl, THREE, scene, $, another, art, base, get sim() { return sim; }, set sim(v) { sim = v; }, get state() { return state; }, set state(v) { state = v; }, C, Z, cam, aim, fx, snd, say, hear, press, edge, held, pad, coarse, opt, cards, aura, arms, arms2, both, thrown, rails, green, inkT, back, faced, foot, heat, glide, here, LEVEL, drop, loadArt, final, second, stare: ids => cine.play(nose(...ids)), last: lastly, begun: () => { cine.stop(); film?.stop(cam); film = null; body.classList.remove('film', 'dial', 'scene'); code = null; beam.off(); snd.hush(0); drama.next(false); slow = 1; slowT = 0; crowdUp = 0; shake = zoom = 0; asked++; due = null; }, juice: { get slow() { return [slow, slowT, zoom, shake, crowdUp]; }, set slow(v) { [slow, slowT, zoom, shake, crowdUp] = v; } }, tall: () => tall, crowd, time: () => time, settle: () => settle(), wide: on => stage.wide(on), save, later: (ms, f) => later(sim, ms, f), full, tuneOf, crowdUp: () => { crowdUp = 1; }, wake: () => fx.warm(gl), leave: () => leave('title'), tale: place => story.on && (story.over(place === 1), true), lobby1: () => online.here, kept: () => { try { return localStorage.fkme; } catch { return ''; } }, travel: p => travel(p), get NAMES() { return alias || NAMES; }, POWERS, bar, put, el, choice: f => coarse ? `POWER UP   ${f.d > 0 ? '\u2192' : '\u2190'} BIG HIT` : `I: POWER UP   ${f.d > 0 ? 'D' : 'A'} I: BIG HIT` });
const lobby = new Lobby(opt, sides, { locker, two: () => opt.mode === 'two', sound: (k, p) => snd.play(k, p), wake: () => { full(true); state = 'pick'; snd.start(); snd.score('menu'); }, tale: k => story.key(k), save, travel: () => { snd.ahead(tuneOf()); stage.go(opt.place); crowd.go(opt.place); }, begin: () => net ? net.start() : begin() });
{ const show = lobby.show.bind(lobby); lobby.show = at => { show(at); if (school.on) { school.stop(); if (at === 'pick') { lobby.show('title'); school.menu(); } } }; }
const KEYS = [['A D', 'move. Tap twice to dash: some can keep running, or roll away'], ['Back', 'hold away to block, and crouch too for low ones. Tap it just as a blow lands to parry'], ['W', 'jump'], ['S', 'crouch'], ['J', 'punch'], ['K', 'kick'], ['L', 'throw, or break out of one'], ['SPACE', 'steal a chain, when it says so'], ['I', 'power up, when the meter is full'], ['O', 'special, when the meter is full'], ['S J K', 'when down: stay there, or get up hitting. Back rolls away']], KEYS2 = [['&larr; &rarr;', 'move. Tap twice to dash: some can keep running, or roll away'], ['Back', 'hold away to block. Tap it just in time to parry'], ['&uarr;', 'jump'], ['&darr;', 'crouch'], [',', 'punch'], ['.', 'kick'], ['/', 'throw, or break out of one'], ['ENTER', 'steal a chain, when it says so'], ['M', 'power up'], ['N', 'special'], ['&darr; , .', 'when down: stay there, or get up hitting. Back rolls away']], list = (h, k) => `<h3>${h}</h3><div class="keys">${k.map(([a, b]) => `<p>${a.split(' ').map(x => `<kbd>${x}</kbd>`).join('')} ${b}</p>`).join('')}</div>`;
/* what the man you are playing is known for */
const GOOD = of('good'), BAD = of('bad');
function moveList() {
  $('#quit').textContent = story.on ? 'Give up on this one' : 'Change fighters';
  const d = sim?.f[mine()].d || 1, one = (k, two) => { const b = k.at(-1), word = { L: 'PUNCH', H: 'KICK', G: 'THROW' }[b], key = two ? { L: ',', H: '.', G: '/' }[b] : { L: 'J', H: 'K', G: 'L' }[b], way = k[0] === 'f' ? (coarse ? (d > 0 ? '&rarr;' : '&larr;') : two ? (d > 0 ? '&rarr;' : '&larr;') : d > 0 ? 'D' : 'A') : k[0] === 'd' ? (coarse || two ? '&darr;' : 'S') : ''; return `<i>${way ? `<kbd>${way}</kbd>` : ''}<kbd>${coarse ? word : key}</kbd></i>`; };
  const line = (name, keys, c = '') => `<p${c && ` class="${c}"`}><b>${name}</b><span class="ks">${keys}</span></p>`, kb = (...k) => `<i>${k.map(q => `<kbd>${q}</kbd>`).join('')}</i>`;
  const grabs = (id, fw, bk, ar, own) => { const G = GRABS[id] || {}, t = coarse ? 'THROW' : own ? 'L' : '/', call = (name, C) => line(name, C.split('').map(k => `<i class="ar" data-k="${k}">${ARROW}</i>`).join('')); return (CALL2[id] ? call(FIN[id].name, CALL[id]) + call(ending(id, '', 1).name, CALL2[id]) : call(sim.f.some(f => f.id === id && sim.f.length === 2) ? ending(id, '', sim.alt && ALT[id]).name : 'THE FINISHER', CALL[id] || CALL.any)) + line('THROW', kb(t)) + line(G.f?.[0] || 'DRIVE THEM BACK', kb(fw, t)) + line('THROW THEM BEHIND', kb(bk, t)) + line(G.u?.[0] || 'KNOCK THEM UP', kb(ar ? '&uarr;' : 'W', t)) + line(G.d?.[0] || 'PUT THEM DOWN', kb(ar ? '&darr;' : 'S', t)); };
  const who = i => { const f = sim.f[i], right = f.d > 0, own = i === mine(), ar = coarse || !own, fw = ar ? right ? '&rarr;' : '&larr;' : right ? 'D' : 'A', bk = ar ? right ? '&larr;' : '&rarr;' : right ? 'A' : 'D'; return `<h3>${NAMES[f.id]}</h3>${GOOD[f.id] ? `<p class="know"><b>GOOD</b> ${GOOD[f.id]}<br><b>WEAK</b> ${BAD[f.id]}</p>` : ''}<div class="moves">${line(SPECIAL[f.id].name, kb(coarse ? 'SPECIAL' : own ? 'O' : 'N'), 'sp')}${line('BLOCK', 'HOLD ' + kb(bk))}${art[f.id]?.moves.coal ? line('HOT COAL', kb(bk, coarse ? 'PUNCH' : own ? 'J' : ',')) : ''}${art[f.id]?.moves.trap ? line('TRAPPING HANDS', kb(fw, coarse ? 'PUNCH' : own ? 'J' : ',')) : ''}${art[f.id]?.moves.stick ? line('CHI SAO', kb(bk, coarse ? 'PUNCH' : own ? 'J' : ',')) : ''}${grabs(f.id, fw, bk, ar, own)}${line('JUMP OVER THEM', kb(ar ? '&uarr;' : 'W', fw))}${named(f.id).map(([n, k]) => line(n, k.map((q, i) => { const run = k.slice(i).findIndex(z => z !== q), many = run < 0 ? k.length - i : run; /* the same button five times or more is written once, with how many */ return k.length < 5 || q !== k[i - 1] && many < 4 ? one(q, !own) : q === k[i - 1] ? '' : one(q, !own) + `<b>&times; ${many}</b>`; }).join(''))).join('')}</div>`; };
  const foes = [...sim.f.filter(f => f.i !== mine() && !f.out).map(f => f.id), ...(sim.line || [])].filter(id => BAD[id]);
  $('#combos').innerHTML = who(mine()) + (opt.mode === 'two' ? who(1 - mine()) : '') + (foes.length && opt.mode !== 'two' ? `<div class="free"><h3>HOW TO BEAT ${foes.length > 1 ? 'THEM' : NAMES[foes[0]]}</h3>${foes.map(id => `<p>${foes.length > 1 ? `<b>${NAMES[id]}</b> ` : ''}${BAD[id]}</p>`).join('')}</div>` : '') + (`<div class="free"><h3>A FULL POWER BAR</h3><p>${coarse ? 'POWER' : 'I'} powers you up. ${coarse ? 'SPECIAL' : 'O'} is the big hit. Which way you're moving makes no difference. Press ${coarse ? 'POWER' : 'I'} while you have hold of them and the throw hits harder and they can't get out. Press it while you're being hit or held and you break out. Or keep it: the finisher forgives one mistake and they start the next round hurt.</p><p>Somebody has hold of you? Hold the way the arrow points and press ${coarse ? 'THROW' : 'L'}. One try.</p></div>`) + (CHAINS ? `<div class="free"><h3>FREE CHAINS</h3><p>Keep hitting. What a button does depends on where the last one left them: on their heels, doubled over, turned round, in the air or on the floor. The same button in the same place twice and they slip out.</p><p>Getting hit? After three, STEAL IT comes up over your head. ${coarse ? 'Tap STEAL' : 'Press SPACE'} as a hit lands. You get one go at it in a chain, and too soon is a go.</p><p>Then you both pick in secret: HIT beats THROW, THROW beats GUARD, GUARD beats HIT. Win it and you hit back with a chain of your own. Lose it and their next hit hurts more. Both HIT and the faster one gets it, both THROW and it's the stronger one, both GUARD and you're pushed apart.</p></div>` : '');
  $('#keys').innerHTML = opt.mode === 'two' ? list('PLAYER 1', KEYS) + list('PLAYER 2', KEYS2) : list('CONTROLS', KEYS); $('#sheet').scrollTop = 0;
}
$('#pb').onclick = () => pause(true); $('#res').onclick = () => pause(false); $('#quit').onclick = $('#other').onclick = () => { if (ring.yard?.on) ring.party.quit(); else if (story.on) story.quit(); else if (ring.on && ring.party.on) { if (ring.party.host) { ring.party.back(); ring.away(); } else ring.party.quit(); } else if (ring.on) ring.gone(), ring.modes(); else if (net) { if (state === 'won') net.vote('pick'); else net.back(); } else leave(); }; $('#again').onclick = () => { if (net) net.vote('again'); else if (ring.on && ring.party.on && !ring.party.host) ring.party.vote(); else rematch(); }; $('#home').onclick = () => ring.party.on ? ring.party.quit() : net ? state === 'won' ? net.vote('home') : net.quit() : leave('title');
/* the whole screen, from the first press on the title. Browsers only allow it as the answer to a press, and an iPhone not at all: there it is what a home screen icon gives. Whoever comes out of it is not dragged back in */
const root = document.documentElement, isFull = () => document.fullscreenElement || document.webkitFullscreenElement, can = root.requestFullscreen || root.webkitRequestFullscreen; let tried = 0;
function full(on) {
  if (!can || on && (tried || isFull() || matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches)) return; tried = 1;
  try { const p = on ? can.call(root, { navigationUI: 'hide' }) : (document.exitFullscreen || document.webkitExitFullscreen).call(document); p?.then?.(() => on && screen.orientation?.lock?.('landscape').catch(() => {}))?.catch?.(() => {}); } catch { /* not allowed here */ }
}
document.body.classList.toggle('canfull', !!can); $('#fs').onclick = () => { tried = 0; full(!isFull()); }; for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, () => { $('#fs').setAttribute('aria-pressed', !!isFull()); size(); });
$('#mb').onclick = () => { snd.setMute(!snd.muted()); $('#mb').style.opacity = snd.muted() ? .4 : 1; }; addEventListener('visibilitychange', () => { if (document.hidden) { if (!net && !ring.net) pause(true); snd.sleep(true); } else snd.sleep(false); });
/* ---- somebody somewhere else ---- */
const out = at => { if (sim) leave(at); else { state = at; lobby.show(at); } };
const travel = place => { if (PLACES.some(p => p.id === place) && place !== opt.place) { opt.place = place; stage.go(place); crowd.go(place); } snd.ahead(tuneOf()); };
const story = new Story({ $, snd, opt, travel, wake: () => { full(true); snd.start(); snd.score('menu'); }, get state() { return state; }, begin: () => begin(), rumble: (who, size, first, step, bring) => ring.tale(who, size, step, first, bring), names: l => { alias = l ? { ...NAMES, ...l } : null; }, brain: (i, l) => { brains[i] = new Brain(i, l); }, say, clear: () => leave('title') });
const online = new Online({
  opt, lobby, locker, begin, round, rematch, sim: () => sim, state: () => state, wake: () => { full(true); snd.start(); snd.score('menu'); }, leave: () => out('pick'), hold: () => pause(true), bell: () => snd.play('bell', 1, 0, 1.6), travel, rum: m => ring.party.hear(m),
  /* somebody at the other end is waiting for an answer */
  nudge() { snd.play('ready', 1.6); navigator.vibrate?.(60); }, asked(them, me, he, left, gone) {
    if (state !== 'won') return; const W = { again: 'WANTS A REMATCH', pick: 'WANTS TO CHANGE FIGHTERS', home: 'WENT TO THE TITLE SCREEN' }, b = $('#again'); voted({ [opt.who]: me, [opt.foe]: he }, opt.who); b.disabled = !!gone; b.classList.toggle('wait', me === 'again' && !he); b.classList.toggle('now', he === 'again' && !me);
    $('#won span').textContent = he ? `${them} ${W[he]}` : me ? `WAITING FOR ${them}` : `${them} IS STILL CHOOSING`; $('#won p').textContent = gone ? '' : left ? `You two don't agree. Changing fighters in ${left}` : he && !me ? 'What about you?' : '';
  },
  enter() { story.shut(); locker.close(); school.gym.shut(); locker.hide(); net = lobby.net = online; opt.mode = 'net'; lobby.turn = 0; out('pick'); }, exit() { net = lobby.net = null; opt.mode = 'cpu'; if (busy) asked++; out('title'); },
});
document.title = GAME.name; camera(1); frame(0); gl.compile(scene, cam); $('#load').remove(); if (!still0) (function loop(ms) { requestAnimationFrame(loop); if (ms) frame(ms); })(); else last = 0;
window.__drawn = { school, locker, gear, get sim() { return sim; }, get film() { return film; }, get state() { return state; }, get match() { return match; }, art, lobby, dress, round, frame, begin, online, opt, leave, gl, press, held, cam, cards, ring, story, drama, cine, fx };
