/* The platform fight: choosing, the controls, the sounds and the clock. Rules in sim.js, pictures in draw.js, the computer in brain.js. Being tried out: open the game with ?brawl */
import { Brawl, NONE, WHO, TICK } from './sim.js';
import { Brain } from './brain.js';
import { COLOUR, STREETS, View, man, tidy } from './draw.js';
import * as snd from '../audio.js';
const $ = q => document.querySelector(q), art = f => new URL(`../../${f}`, import.meta.url).href, ids = Object.keys(WHO), coarse = matchMedia('(pointer:coarse)').matches, body = document.body, keep = 'fkbrawl', any = L => L[Math.random() * L.length | 0];
const old = (() => { try { return JSON.parse(localStorage[keep]) || {}; } catch { return {}; } })(), O = { who: (old.who || []).filter(i => WHO[i]), many: [2, 3, 4].includes(old.many) ? old.many : 2, two: !coarse && !!old.two, level: [0, 1, 2].includes(old.level) ? old.level : 1, place: STREETS[old.place] ? old.place : 'edgware' }; for (const d of ['ro', 'pun', 'gus', 'yas']) if (O.who.length < 4) O.who.push(O.who.includes(d) ? any(ids.filter(i => !O.who.includes(i))) : d);
const save = () => { try { localStorage[keep] = JSON.stringify(O); } catch { /* private window */ } };
const V = new View($('#c')); let sim = null, men = {}, brains = [], state = 'pick', slot = 0, was = [], acc = 0, last = 0, slow = 1, over = 0; V.faces = {}; for (const i of ids) { const m = new Image(); m.src = art(`art/${i}-face.webp`); m.onload = () => { V.faces[i] = m; }; }
const whole = id => art(`art/${id}${id === 'ro' ? '-big' : '-card'}.webp`), HIGH = Math.max(...ids.map(i => WHO[i].tall));

/* ---- choosing ---- */
const tag = i => i === 0 ? 'YOU' : i === 1 && O.two ? 'PLAYER 2' : 'COMPUTER';
function pick() {
  $('#men').className = 'n' + O.many; $('#men').replaceChildren(...O.who.slice(0, O.many).map((id, i) => { const b = document.createElement('button'); b.className = 'man' + (i === slot ? ' on' : '') + (i >= O.many / 2 ? ' l' : ''); b.style.setProperty('--c', COLOUR[i]); b.innerHTML = `<img src="${whole(id)}" alt="" style="height:${(WHO[id].tall / HIGH * 100).toFixed(1)}%"><span><i>${tag(i)}</i><b>${WHO[id].name}</b></span>`; b.onclick = () => { slot = i; snd.play('tick'); pick(); }; return b; }));
  $('#tiles').replaceChildren(...ids.map(id => { const b = document.createElement('button'), at = O.who.slice(0, O.many).map((w, i) => w === id ? i : -1).filter(i => i >= 0); b.className = 'tile'; b.setAttribute('aria-label', WHO[id].name); b.setAttribute('aria-pressed', O.who[slot] === id); b.style.setProperty('--c', COLOUR[slot]); b.innerHTML = `<img src="${art(`art/${id}-face.webp`)}" alt=""><b>${WHO[id].name}</b>${at.map(i => `<s style="background:${COLOUR[i]}"></s>`).join('')}`; b.onclick = () => { O.who[slot] = id; save(); snd.play('ui'); if (slot + 1 < O.many) slot++; pick(); }; return b; }));
  const seg = (q, L, now, set) => $(q).replaceChildren(...L.map(([v, t]) => { const b = document.createElement('button'); b.className = 'opt'; b.textContent = t; b.setAttribute('aria-pressed', v === now); b.onclick = () => { set(v); save(); snd.play('tick'); pick(); }; return b; }));
  seg('#many', [[2, '1 V 1'], [3, '3 PLAYERS'], [4, '4 PLAYERS']], O.many, v => { O.many = v; slot = Math.min(slot, v - 1); }); if (!coarse) seg('#two', [[false, 'COMPUTER'], [true, '2 ON THIS KEYBOARD']], O.two, v => { O.two = v; }); seg('#level', [[0, 'EASY'], [1, 'NORMAL'], [2, 'HARD']], O.level, v => { O.level = v; }); seg('#place', Object.entries(STREETS).map(([k, S]) => [k, S.name]), O.place, v => { O.place = v; V.street(v); });
}
function menu() { state = 'pick'; sim = null; body.dataset.at = 'pick'; $('#over').hidden = $('#pause').hidden = true; snd.score('menu'); pick(); }

/* ---- a fight ---- */
let going = 0; async function begin() {
  const me = ++going, who = O.who.slice(0, O.many); body.dataset.at = 'load'; state = 'load'; $('#over').hidden = $('#pause').hidden = true; let k = 0; const need = new Set(who), show = q => { k += q; $('#load i').style.transform = `scaleX(${Math.min(1, k / need.size)})`; }; $('#load p').textContent = 'Hoisting the bus'; show(0);
  try { const [L] = await Promise.all([Promise.all([...need].map(id => man(id, show).then(j => [id, j]))), V.street(O.place), snd.ahead('fight')]); if (me !== going) return; men = Object.fromEntries(L); tidy(who); } catch { if (me === going) { $('#load p').textContent = 'That didn\'t load. Tap to try again.'; $('#load').onclick = () => { $('#load').onclick = null; begin(); }; } return; }
  sim = new Brawl(men, who, Date.now() % 1e6 + 1); sim.f.forEach((f, i) => { f.tag = i === 0 ? O.two ? 'P1' : 'YOU' : i === 1 && O.two ? 'P2' : ''; }); brains = sim.f.map((f, i) => i === 0 || i === 1 && O.two ? null : new Brain(i, O.level)); was = []; acc = 0; over = 0; slow = 1; V.bits = []; V.beams = []; V.jump(sim); for (const p of pads) p.clear(); state = 'play'; body.dataset.at = 'play'; hud(true); snd.score('fight'); snd.hype(.3); say('READY', 1200); hint(true);
}
/* everybody's face in a corner, the colour of how much he has taken, and what lives are left */
const heat = h => { const S = [[0, 255, 255, 255], [45, 255, 226, 92], [90, 255, 150, 40], [140, 235, 48, 40], [220, 110, 8, 22], [400, 40, 0, 12]]; let i = 0; while (i < S.length - 2 && h > S[i + 1][0]) i++; const a = S[i], b = S[i + 1], k = Math.min(1, (h - a[0]) / (b[0] - a[0])); return `rgb(${[1, 2, 3].map(j => Math.round(a[j] + (b[j] - a[j]) * k)).join()})`; };
let cards = []; function hud(fresh) {
  if (fresh) { $('#hud').replaceChildren(...cards = sim.f.map(f => { const d = document.createElement('div'); d.className = 'card'; d.style.setProperty('--c', COLOUR[f.i]); d.innerHTML = `<div class="face"><img src="${art(`art/${f.id}-face.webp`)}" alt=""></div><div><b>${f.W.name}</b><span></span><u></u></div>`; return d; })); }
  sim.f.forEach((f, i) => { const d = cards[i], h = Math.round(f.hurt), sig = `${h},${f.lives},${f.pw > 0}`; if (d.sig === sig) return; if (d.sig && h > (d.h || 0)) { d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit'); } d.sig = sig; d.h = h; d.classList.toggle('gone', !f.lives); d.classList.toggle('pow', f.pw > 0); d.querySelector('.face').style.background = heat(f.hurt); d.querySelector('span').textContent = f.lives ? h : 'OUT'; d.querySelector('span').style.color = heat(Math.min(f.hurt, 130)); d.querySelector('u').innerHTML = Array.from({ length: 3 }, (_, n) => `<s class="${n < f.lives ? 'y' : ''}"></s>`).join(''); });
}
let saying; function say(t, ms = 900, c = '') { const b = $('#big'); b.textContent = t; b.className = ''; void b.offsetWidth; b.className = 'go ' + c; clearTimeout(saying); saying = setTimeout(() => { b.className = ''; }, ms); }
function hint(on) { $('#hint').hidden = !on; if (!on) return; const k = t => `<kbd>${t}</kbd>`; $('#hint').innerHTML = coarse ? '<b>HIT</b> quick, <b>HEAVY</b> sends them flying. Push the stick a way for a different move. Off the bus? Jump, jump, then <b>HEAVY</b> to climb.' : O.two ? `P1 ${k('A')}${k('D')} move ${k('W')} jump ${k('J')} hit ${k('K')} heavy ${k('L')} dodge &nbsp; P2 ${k('←')}${k('→')} move ${k('↑')} jump ${k(',')} hit ${k('.')} heavy ${k('/')} dodge` : `${k('A')}${k('D')} move ${k('W')} jump, twice more in the air ${k('J')} hit ${k('K')} heavy ${k('L')} dodge. Hold a way for a different move. Off the bus? ${k('K')} climbs.`; }

/* ---- controls ---- */
class Pad { constructor() { this.clear(); } clear() { this.k = {}; this.tap = {}; this.sx = this.sy = 0; } read() { const k = this.k, t = this.tap, g = this.g || {}, u = NONE(), b = q => k[q] || t[q] || g[q] ? 1 : 0; u.x = (k.r ? 1 : 0) - (k.l ? 1 : 0) || this.sx || g.x || 0; u.y = (k.u ? 1 : 0) - (k.d || t.d ? 1 : 0) || this.sy || g.y || 0; u.jump = b('jump') || (k.u ? 1 : 0); u.L = b('L'); u.H = b('H'); u.D = b('D'); this.tap = {}; return u; } }
const pads = [new Pad(), new Pad()], K1 = { KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd', Space: 'jump', KeyJ: 'L', KeyK: 'H', KeyL: 'D', ShiftLeft: 'D' }, ARROWS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }, K2 = { ...ARROWS, Comma: 'L', Period: 'H', Slash: 'D', Numpad1: 'L', Numpad2: 'H', Numpad3: 'D', Numpad0: 'jump' }, ALONE = { ...K1, ...ARROWS, KeyZ: 'L', KeyX: 'H', KeyC: 'D' };
const key = (e, on) => { const m = O.two ? [K1, K2] : [ALONE]; for (let i = 0; i < m.length; i++) { const k = m[i][e.code]; if (k) { pads[i].k[k] = on; if (on && !e.repeat) pads[i].tap[k] = 1; return true; } } return false; };
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; snd.start(); if (state === 'play') { if (e.code === 'Escape' || e.code === 'KeyP') { pause(); return; } if (key(e, true)) e.preventDefault(); } else if (state === 'pause' && e.code === 'Escape') carry(); else if (e.code === 'Enter' && e.target.tagName !== 'BUTTON') { if (state === 'pick') begin(); else if (state === 'over') begin(); } }); addEventListener('keyup', e => key(e, false)); addEventListener('blur', () => { for (const p of pads) p.clear(); if (state === 'play' && !over) pause(); });
/* a phone: the stick is wherever the left thumb lands */
if (coarse) {
  body.classList.add('touch'); const st = $('#stick'), nub = $('#nub'); let id = null, ox = 0, oy = 0; const R = 46, P = pads[0]; $('#left').onpointerdown = e => { if (id !== null) return; id = e.pointerId; ox = e.clientX; oy = e.clientY; st.style.left = ox + 'px'; st.style.top = oy + 'px'; st.classList.add('x'); $('#left').setPointerCapture(id); };
  $('#left').onpointermove = e => { if (e.pointerId !== id) return; let x = (e.clientX - ox) / R, y = (oy - e.clientY) / R; const n = Math.hypot(x, y); if (n > 1.35) { ox += (x - x / n * 1.35) * R; oy -= (y - y / n * 1.35) * R; } const m = Math.max(1, n); x /= m; y /= m; P.sx = Math.abs(x) > .28 ? x > 0 ? Math.min(1, x * 1.25) : Math.max(-1, x * 1.25) : 0; const up = y > .68; if (up && !P.k.jump2) P.tap.jump = 1; P.k.jump2 = up; P.sy = y < -.55 ? -1 : y > .5 ? 1 : 0; nub.style.transform = `translate(${x * 34}px,${-y * 34}px)`; }; $('#left').onpointerup = $('#left').onpointercancel = e => { if (e.pointerId !== id) return; id = null; P.sx = P.sy = 0; P.k.jump2 = false; st.classList.remove('x'); st.style.left = st.style.top = ''; nub.style.transform = ''; };
  for (const b of document.querySelectorAll('.tb')) { b.onpointerdown = e => { e.preventDefault(); b.classList.add('x'); P.k[b.dataset.k] = true; P.tap[b.dataset.k] = 1; }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => { b.classList.remove('x'); P.k[b.dataset.k] = false; }; }
}
function gamepads() { const L = [...navigator.getGamepads?.() || []].filter(Boolean); pads.forEach((p, i) => { const g = L[i]; if (!g) { p.g = null; return; } const b = n => g.buttons[n]?.pressed, x = b(14) ? -1 : b(15) ? 1 : Math.abs(g.axes[0]) > .3 ? g.axes[0] : 0, y = b(13) ? -1 : b(12) ? 1 : Math.abs(g.axes[1]) > .5 ? -g.axes[1] : 0; p.g = { x, y, jump: b(0), L: b(2), H: b(3) || b(1), D: b(5) || b(7) || b(4) || b(6) }; }); }

/* ---- what happens is heard and seen ---- */
function tell(e) {
  const x = e.x || 0;
  switch (e.k) {
    case 'go': say('KNOCK THEM OFF', 1000, 'hot'); snd.play('bell'); break;
    case 'jump': snd.play('swing', .5, x); V.dust(x, e.y, e.wall ? 3 : 5, 1.6); break; case 'again': snd.play('swing', .7, x); V.add('ring', x, e.y, { r: .6, for: .22, c: '#ffffff' }); break;
    case 'land': snd.play('step', Math.min(1.4, .5 + e.v * .05), x); if (e.v > 8) V.dust(x, e.y, 5, 2); break;
    case 'dodge': snd.play('swing', .8, x); if (e.go) V.dust(x, e.y, 4, 2); break; case 'swing': snd.play('swing', .8, x); break; case 'heave': case 'thrown': snd.play('bigswing', .9, x); break;
    case 'hit': { V.hit(e, COLOUR[e.by]); snd.play(e.big ? 'smash' : e.heavy ? 'heavy' : 'light', e.big ? 1.15 : .8 + Math.min(.5, e.v * .03), x); if (e.big) { snd.play('ooh', .9, x); snd.hype(.9); } break; }
    case 'slam': snd.play('slam', .8, x); V.dust(x, e.y, 8, 3); V.shake = Math.max(V.shake, .16); break; case 'quake': snd.play('quake', .9, x); V.dust(x, e.y, 12, 5); V.add('ring', x, e.y + .1, { r: 1.5, for: .28, c: '#fff' }); V.shake = Math.max(V.shake, .3); break; case 'bounce': snd.play('thud', .5, x); break;
    case 'gift': snd.play('ready', .9); break; case 'power': { const f = sim.f[e.i]; snd.surge(f.id, x); snd.voice(f.id, 'power', x); say(f.B.name, 1100, 'small'); for (let i = 0; i < 18; i++) V.add('spark', x, e.y + 1, { vx: Math.cos(i / 18 * 6.28) * 9, vy: Math.sin(i / 18 * 6.28) * 9, for: .35, c: f.B.colour, r: .09 }); V.shake = .25; break; }
    case 'ko': V.ko(e, COLOUR[e.i]); snd.play('epic', .9, x); snd.play('cheer', 1, x); snd.hype(1); if (e.last && sim.done) slow = .3; else if (e.i !== 0 && e.by === 0 || O.two) say(`${sim.f[e.i].W.name} IS OFF`, 900, 'small'); break;
    case 'won': break;
  }
}
function finish() { state = 'over'; const f = sim.f[sim.won]; $('#over img').src = whole(f.id); $('#over').style.setProperty('--c', COLOUR[f.i]); $('#over b').textContent = `${f.W.name} WINS`; const M = sim.f[0]; $('#over p').textContent = `You knocked ${M.kos} off and went over ${M.falls} ${M.falls === 1 ? 'time' : 'times'}.`; $('#over').hidden = false; body.dataset.at = 'over'; snd.play('taken'); snd.voice(f.id, 'start'); }
function pause() { if (state !== 'play') return; state = 'pause'; $('#pause').hidden = false; snd.duck(.3); } function carry() { state = 'play'; $('#pause').hidden = true; snd.duck(1); for (const p of pads) p.clear(); last = performance.now(); }
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; gamepads(); if (!sim || !V.back) return; if (state === 'play' || state === 'over') {
    acc += dt * slow; let n = 0; while (acc >= TICK && n++ < 7) { acc -= TICK; was = sim.f.map(f => [f.x, f.y]); const U = sim.f.map((f, i) => sim.done ? NONE() : brains[i] ? brains[i].think(sim) : pads[i].read()); sim.step(U); for (const e of sim.ev) tell(e); sim.ev = []; if (sim.t === 60 * 9) hint(false); } if (acc > .1) acc = 0;
    if (sim.done > 24) slow = Math.min(1, slow + dt); if (sim.done > 95 && state === 'play') { const w = sim.f[sim.won]; if (w && w.on && w.st === 'free' && w.mv !== 'roar') w.mv = 'idle'; finish(); } hud();
  }
  V.draw(sim, men, state === 'pause' ? 0 : dt * slow, state === 'pause' ? 1 : acc / TICK, was);
}
addEventListener('pointerdown', () => snd.start(), true); document.addEventListener('visibilitychange', () => snd.sleep(document.hidden)); for (const e of ['gesturestart', 'dblclick', 'contextmenu']) addEventListener(e, q => q.preventDefault(), { passive: false });
$('#go').onclick = () => { snd.play('ready'); begin(); }; $('#again').onclick = begin; $('#other').onclick = $('#quit').onclick = () => { going++; menu(); }; $('#res').onclick = carry; $('#pb').onclick = pause; for (const b of document.querySelectorAll('.home')) b.href = './';
snd.prepare().then(() => { if (state === 'pick') snd.score('menu'); }); $('#pick').style.backgroundImage = `url(${art('img/street.webp')})`; menu(); requestAnimationFrame(loop);
/* for the tests */ window.BRAWL = { get sim() { return sim; }, get state() { return state; }, V, O, begin, pads };
