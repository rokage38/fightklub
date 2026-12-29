/* Practice: one thing at a time. It says what to do, lights up the button for it, counts it when it is done right, and goes on to the next by itself. After the last one, or from the start for whoever knows it all, there is a free one where the other man does as he is told.
   The words are in STEPS. Nothing in here changes a rule of the fight: it only gives health back, fills the bar, and says what the other one does. */
import { NONE, POWERS } from './sim.js';
import { SPECIAL } from './specials.js';
import { left, sitting } from './chains.js';

const ARROW = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 36 21H27V36H13V21H4Z"/></svg>';
/* what the other one does. s: the fight, f: him, g: whoever is practising */
const to = (s, f) => s.side(f), near = (s, f, u, far = .98) => { if (s.gap() > far) { u.x = to(s, f); return false; } return true; };
let told = 0;
const DOES = {
  still: () => NONE(),
  punch: (s, f) => { const u = NONE(); if (near(s, f, u) && s.t % 80 === 0) u.L = 1; return u; },
  grab: (s, f, g) => { const u = NONE(); if (s.toss || g.mv === 'down' || !near(s, f, u, 1)) return u; if (s.t % 90 === 0) { const k = Math.random() * 5 | 0; u.G = 1; u.y = k === 1 ? 1 : k === 2 ? -1 : 0; u.x = k === 3 ? f.d : k === 4 ? -f.d : 0; } return u; },
  block: (s, f) => ({ ...NONE(), block: 2 }),
  /* a chain that goes on until it is stopped: never the same twice */
  chain: (s, f, g) => { const u = NONE(), go = k => { u.L = 1; if (k[0] === 'f') u.x = to(s, f); if (k[0] === 'd') u.y = -1; }; if (f.landed && s.att(f) && f.combo) { if (told !== f.combo) { told = f.combo; const L = left(f, sitting(g)).filter(k => k.at(-1) === 'L'); if (L.length) go(L[f.combo % L.length]); } return u; } told = 0; if (near(s, f, u, .9) && s.t % 55 === 0) go('L'); return u; },
};
/* part: which chapter. say: what to do. on: the buttons to light up, and ways: f towards them, b away, u up, d down. n: how many times. foe: what the other one does. full: with a full bar. nearly: one hit from the end
   hear(e, me, S): true when that was one of them. look(S): the same, looked at every moment. help(S): what is going wrong just now */
const far = S => S.gap > 1.15 ? 'Too far away. Walk in.' : '';
export const STEPS = [
  { part: 0, name: 'WALK IN', say: 'Hold towards them until you\'re face to face.', on: ['f'], n: 1, look: S => S.gap < .95 },
  { part: 0, name: 'WALK BACK', say: 'Now hold away from them. That\'s how you get out of trouble.', on: ['b'], n: 1, look: S => S.gap > 2.1 },
  { part: 0, name: 'DASH', say: 'Tap towards them twice, quickly. It closes the gap in one go.', on: ['f', 'f'], n: 1, seq: 1, look: S => S.dashed(), help: S => S.gap < 1.3 ? 'Too close. Walk back a bit, then try it.' : '' },
  { part: 0, name: 'PUNCH', say: 'Quick, and it doesn\'t leave you open. Land three.', on: ['L'], n: 3, hear: (e, me) => e.k === 'hit' && e.by === me && !e.sp, help: far },
  { part: 0, name: 'KICK', say: 'Slower, but it reaches further and hurts more. Land three.', on: ['H'], n: 3, hear: (e, me, S) => e.k === 'hit' && e.by === me && !e.sp && S.f.str?.at(-1) === 'H', help: S => S.gap > 1.5 ? 'Too far away. Walk in.' : '' },
  { part: 1, name: 'BLOCK', say: 'Hold away from them as the punch comes. Block three.', on: ['b'], n: 3, foe: 'punch', hear: (e, me) => (e.k === 'block' || e.k === 'parry') && e.i === me, help: S => S.hurt ? 'You got hit. Hold away before it lands.' : '', done: () => 'Good. Tap it at the last moment instead and you knock the punch away.' },
  { part: 1, name: 'DUCK', say: 'Hold down. Punches go straight over your head. Dodge two.', on: ['d'], n: 2, foe: 'punch', look: S => S.ducked(), help: S => S.hurt ? 'Stay down until the punch has gone.' : '' },
  { part: 1, name: 'JUMP OVER', say: 'Stuck in a corner? Get close, then up and towards them together.', on: ['u', 'f'], n: 1, look: S => S.crossed(), help: S => S.gap > 1.2 ? 'Get closer first.' : '' },
  { part: 2, name: 'COMBO', say: 'Punch, punch, kick, one straight after the other. Do it twice.', on: ['L', 'L', 'H'], n: 2, seq: 1, hear: (e, me) => e.k === 'combo' && e.i === me && e.n === 3, help: far },
  { part: 2, name: 'THROW', say: 'For somebody who won\'t stop blocking. Walk right up and grab them.', on: ['f', 'G'], n: 1, foe: 'block', look: S => S.threw(), help: S => S.gap > 1.05 ? 'Closer. You have to be right on them.' : '' },
  { part: 2, name: 'MORE THROWS', say: 'Any arrow and throw together. Each way is a different one. Do two.', on: ['any', 'G'], n: 2, look: S => S.threw(true), help: S => S.gap > 1.05 && S.g.mv !== 'down' ? 'Closer. You have to be right on them.' : S.f.mv === 'air' ? 'Press both at the same moment.' : '' },
  { part: 2, name: 'BREAK OUT', say: 'They\'ll grab you. Hold the way the arrow points and press throw. You get one try.', on: ['G'], n: 1, foe: 'grab', hear: (e, me) => e.k === 'escape' && e.i === me, help: S => S.hurt ? 'Missed it. They\'ll try again.' : '' },
  { part: 2, name: 'STEAL A CHAIN', say: 'Let them hit you. When STEAL IT comes up over your head, press it as a hit lands. Then pick: hit beats throw, throw beats guard, guard beats hit. Win one.', on: ['C'], n: 1, foe: 'chain', hear: (e, me) => e.k === 'faced' && e.by === me && e.i === me, help: S => S.lost ? 'They won that one. Go again.' : S.soon ? 'Too soon. Wait for the hit.' : '', done: () => 'Stolen. Now it\'s your chain, so keep hitting.' },
  { part: 3, name: 'POWER', say: 'Fighting fills your bar at the bottom. It\'s full now, so use it.', on: ['S'], n: 1, full: 1, hear: (e, me) => e.k === 'power' && e.i === me, done: S => `That's ${POWERS[S.f.id].name}. It lasts a few seconds.` },
  { part: 3, name: 'SPECIAL', say: 'Same full bar, one big hit instead. Get near them first.', on: ['X'], n: 1, full: 1, hear: (e, me) => e.k === 'landed' && e.by === me, help: S => S.gap > 2.4 ? 'Get nearer first.' : '', done: S => `That's ${SPECIAL[S.f.id].name}.` },
  { part: 3, name: 'THE FINISHER', say: 'One hit and they\'re gone. Then put in the arrows you see, in order.', on: ['L'], n: 1, nearly: 1, hear: (e, me) => e.k === 'coded' && e.i === me, help: far },
];
export const PARTS = [['MOVE AND HIT', 'Walk, dash, punch, kick'], ['DON\'T GET HIT', 'Block, duck, jump over'], ['COMBOS AND THROWS', 'And how to break out of one'], ['POWER AND FINISHERS', 'The bar, the special, the ending']];
const FREE = [['still', 'STANDS STILL'], ['block', 'BLOCKS'], ['punch', 'PUNCHES'], ['grab', 'GRABS'], ['fight', 'FIGHTS BACK']];

export class School {
  /* G: $, snd, coarse, sim(), mine(), think(i) the computer's own idea, begin(), leave(), later(ms, f), again() a new round */
  constructor(G) {
    this.G = G; this.on = ''; this.n = 0; try { this.done = new Set(JSON.parse(localStorage.fkschool || '[]')); } catch { this.done = new Set(); }
    const { $ } = G, T = $('#test'); this.box = $('#coach'); $('#prac').onclick = () => { G.snd.start(); G.snd.play('ui'); this.menu(); }; $('#tback').onclick = () => { T.hidden = true; }; T.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); T.hidden = true; } };
    $('#tgo').onclick = () => this.start(this.next()); $('#tfree').onclick = () => this.start(-1);
  }
  /* where to carry on: the first one not done yet */
  next() { const i = STEPS.findIndex(q => !this.done.has(q.name)); return i < 0 ? 0 : i; }
  menu() {
    const { $ } = this.G, i = this.next(), all = STEPS.every(q => this.done.has(q.name)), some = STEPS.some(q => this.done.has(q.name)); $('#test').hidden = false; $('#test p').textContent = all ? 'You\'ve done the lot. Any of it again?' : 'One thing at a time. It shows you which button, you do it, it moves on. About three minutes.';
    $('#tgo').innerHTML = all ? 'START AGAIN' : some ? `CARRY ON<small>${STEPS[i].name}</small>` : 'START'; $('#test .picks').replaceChildren(...PARTS.map(([name, what], p) => { const L = STEPS.filter(q => q.part === p), k = L.filter(q => this.done.has(q.name)).length, b = document.createElement('button'); b.className = k === L.length ? 'ok' : ''; b.innerHTML = `<b>${name}</b><span>${what}</span><i>${k === L.length ? 'DONE' : `${k} OF ${L.length}`}</i>`; b.onclick = () => this.start(STEPS.indexOf(L[0]), k === L.length); return b; })); $('#tgo').focus();
  }
  start(i) { this.on = i < 0 ? 'free' : 'step'; this.n = Math.max(0, i); this.G.$('#test').hidden = true; this.G.begin().then(ok => { if (!ok) { this.stop(); this.menu(); } }); }
  stop() { this.on = ''; this.box.hidden = true; this.light([]); document.body.classList.remove('school'); }
  /* a round has begun: the same step again */
  round() { this.box.hidden = false; document.body.classList.add('school'); if (this.on === 'free') this.free(); else this.show(); }
  get step() { return this.on === 'step' ? STEPS[this.n] : null; }
  show() {
    const q = this.step, { $ } = this.G; this.got = 0; this.t = 0; this.won = 0; this.ways = new Set(); this.seen = null; this.hurt = this.lost = this.soon = 0; this.air = 0; this.mark = null; this.under = 0; this.was = ''; this.k = '';
    this.box.className = ''; this.box.innerHTML = `<b>${q.name} <i>${this.n + 1} of ${STEPS.length}</i></b><p>${q.say}</p><div class="ks"></div><div class="dots">${q.n > 1 ? '<s></s>'.repeat(q.n) : ''}</div><button class="opt">SKIP</button>`; this.box.querySelector('button').onclick = () => { this.G.snd.play('ui'); this.go(); }; this.keys();
  }
  /* the buttons for it: on the keyboard as keys, on a phone the real ones light up. Which way is towards them changes when they swap sides */
  keys() {
    const q = this.step; if (!q) return; const s = this.G.sim(), f = s?.f[this.G.mine()]; if (!f) return; const d = s.side(f), k = `${this.n}${d}`; if (k === this.k) return; this.k = k; const { coarse } = this.G;
    const way = c => ({ f: d > 0 ? 'R' : 'L', b: d > 0 ? 'L' : 'R', u: 'U', d: 'D' })[c], word = { L: 'PUNCH', H: 'KICK', G: 'THROW', S: 'POWER', X: 'SPECIAL', C: 'STEAL' }, key = { L: 'J', H: 'K', G: 'L', S: 'I', X: 'O', C: 'SPACE', f: d > 0 ? 'D' : 'A', b: d > 0 ? 'A' : 'D', u: 'W', d: 'S' };
    const one = c => c === 'any' ? `<kbd class="k pad">${coarse ? 'URDL'.split('').map(w => `<i data-k="${w}">${ARROW}</i>`).join('') : 'W A S D'}</kbd>` : word[c] ? `<kbd class="k">${coarse ? word[c] : key[c]}</kbd>` : `<kbd class="k w"${coarse ? ` data-k="${way(c)}">${ARROW}` : `>${key[c]}`}</kbd>`;
    this.box.querySelector('.ks').innerHTML = q.on.map(one).join(q.seq ? '' : '<em>+</em>') + (!coarse && q.on.length === 1 && word[q.on[0]] && q.on[0] !== 'C' ? `<em>${word[q.on[0]].toLowerCase()}</em>` : ''); this.light(q.on, way);
  }
  light(on, way = c => c) { for (const b of document.querySelectorAll('.tb')) b.classList.toggle('lit', on.includes(b.dataset.k)); const st = this.G.$('#stick'), w = on.filter(c => 'fbud'.includes(c)).map(way); st.classList.toggle('lit', w.length > 0 || on.includes('any')); st.dataset.way = [...new Set(w)].join(''); }
  /* what the other one does this moment */
  foe(f) {
    const s = this.G.sim(), g = s.foe(f); if (s.phase !== 'fight') return NONE(); if (s.face) return this.G.think(f.i); const how = this.on === 'free' ? FREE[this.mode || 0][0] : this.won ? 'still' : this.step?.foe || 'still'; if (how === 'fight') return this.G.think(f.i); if (g.mv === 'down') return NONE(); const u = DOES[how](s, f, g);
    /* knocked down: up again, without a fuss */ if (f.mv === 'down') u.y = 1; return u;
  }
  /* every moment of the fight, before it moves on */
  tick() {
    const s = this.G.sim(); if (!this.on || !s || s.phase === 'intro') return; const me = this.G.mine(), f = s.f[me], g = s.foe(f), q = this.step; if (s.phase !== 'fight') return; s.clock = 99 * 60;
    const nearly = q?.nearly && !this.won; if (nearly) { if (g.hp > 1) g.hp = g.lag = 1; } else if (g.hp < 60) g.hp = 100; if (f.hp < 50) f.hp = 100; if (this.on === 'free' || q?.full && !this.won) { if (!f.pow && !s.toss && !f.sp) f.pw = 100; } else if (!f.pow && f.pw >= 100 && !q?.full) f.pw = 60; if (g.pw >= 100 && this.on !== 'free') g.pw = 0;
    if (!q) return; this.f = f; this.g = g; this.s = s; this.gap = s.gap(); this.keys(); if (this.won) { if (++this.won > (q.done ? 130 : 62) && f.mv !== 'down' && !s.toss && !s.show && !f.sp) this.go(); return; }
    this.t++; if (this.hurt) this.hurt--; if (this.lost) this.lost--; if (this.soon) this.soon--; if (q.look?.(this)) this.count(); else { const h = this.t > 50 && q.help?.(this) || ''; if (h !== this.was) { this.was = h; const p = this.box.querySelector('p'); p.textContent = h || q.say; p.className = h ? 'no' : ''; } }
  }
  /* what has just happened */
  hear(e) { const q = this.step, me = this.G.mine(); if (!q || this.won) return; if (e.k === 'hit' && e.i === me) this.hurt = 110; if (e.k === 'faced' && e.i !== me) this.lost = 160; if (e.k === 'early' && e.i === me) this.soon = 110; if (q.hear?.(e, me, this)) this.count(); }
  /* a punch has gone over him: he was down low at the moment it would have landed */
  ducked() { const { s, f, g, gap } = this; if (s.att(g)) { const at = s.m(g).hit[0]; if (g.p < at - 1) this.under = 0; else if (g.p < at + 2 && gap < 1.4) this.under = f.mv === 'crouch' ? 1 : 0; return false; } const ok = this.under && !this.hurt; this.under = 0; return !!ok; }
  /* he has jumped, and come down on the other side */
  crossed() { const { f, g } = this, d = f.x < g.x; if (f.mv === 'air' || f.mv === 'airkick') this.air = 40; else if (this.air) this.air--; const ok = this.mark !== null && this.mark !== d && this.air > 0; this.mark = d; return ok; }
  dashed() { return this.f.dash > 0; }
  /* a throw of his has gone through. other: only one he has not done yet */
  threw(other) { const P = this.s.toss; if (P && P.by === this.f.i && P !== this.seen && P.n > P.till) { this.seen = P; if (!other) return true; if (P.k === 'toss' || this.ways.has(P.k)) return false; this.ways.add(P.k); return true; } return false; }
  count() {
    const q = this.step, { snd } = this.G; this.got++; this.box.querySelectorAll('.dots s').forEach((s, i) => s.classList.toggle('y', i < this.got)); this.hurt = 0; if (this.got < q.n) { snd.play('lock', .9 + this.got * .15); return; }
    this.won = 1; this.done.add(q.name); try { localStorage.fkschool = JSON.stringify([...this.done]); } catch { /* full */ } snd.play('right', 1); this.box.className = 'ok'; const p = this.box.querySelector('p'); p.className = ''; p.textContent = q.done ? q.done(this) : ['Good.', 'That\'s it.', 'Yes.', 'Got it.'][this.n % 4]; this.light([]);
  }
  go() { if (this.n + 1 >= STEPS.length) { this.end(); return; } this.n++; const f = this.G.sim()?.f[this.G.mine()]; if (f?.pow) f.pow = 1; this.show(); }
  /* the finisher has played, or the last one was skipped */
  end() {
    const { snd } = this.G; this.light([]); this.box.hidden = false; this.box.className = 'end'; snd.play('cheer', 1); this.on = 'over'; this.box.innerHTML = '<b>THAT\'S ALL OF IT</b><p>Every combo your fighter has is on the pause screen, and so is how to beat the other one.</p><div class="row"><button class="go1">FREE PRACTICE</button><button class="opt">DONE</button></div>'; const [a, b] = this.box.querySelectorAll('button'); a.onclick = () => { snd.play('ui'); this.on = 'free'; this.G.again(); }; b.onclick = () => { snd.play('ui'); this.G.leave(); }; a.focus();
  }
  /* the round is over. True if it is up to this what comes next */
  over() { if (this.on === 'over') return true; if (this.on === 'step' && this.won) { this.G.later(900, () => this.end()); return true; } this.G.later(1400, () => this.G.again()); return true; }
  free() {
    const m = this.mode || 0; this.box.className = 'loose'; this.box.innerHTML = `<b>FREE PRACTICE</b><p>Your bar is always full.</p><div class="row">${FREE.map(([, name], i) => `<button class="opt" aria-pressed="${i === m}">${name}</button>`).join('')}</div>`; this.light([]);
    this.box.querySelectorAll('button').forEach((b, i) => { b.onclick = () => { this.mode = i; this.G.snd.play('ui'); this.free(); }; });
  }
}
