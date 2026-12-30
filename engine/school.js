/* Training, once something on the screen (gym.js) has been picked: one thing at a time. It says what to do, lights up the button for it, counts it when it is done right, and goes on to the next by itself. After the last one, or from the start for whoever knows it all, there is a free one where the other man does as he is told.
   The words are in STEPS. Nothing in here changes a rule of the fight: it only gives health back, fills the bar, and says what the other one does. */
import { NONE, POWERS } from './sim.js';
import { SPECIAL } from './specials.js';
import { left, sitting } from './chains.js';
import { ARROW, Gym, presses } from './gym.js';
import { LESSON, REPS, skills } from './rating.js';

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
  /* G: $, snd, coarse, sim(), mine(), opt, locker (what he goes in with, locker.js), wear() put it on, think(i) the computer's own idea, begin(), leave(), later(ms, f), again() a new round */
  constructor(G) {
    this.G = G; this.on = ''; this.n = 0; try { this.done = new Set(JSON.parse(localStorage.fkschool || '[]')); } catch { this.done = new Set(); }
    this.box = G.$('#coach'); this.lesson = null; this.gym = new Gym(G, this); G.$('#prac').onclick = () => { G.snd.start(); G.snd.play('ui'); this.menu(); };
  }
  menu() { this.gym.show(); }
  /* a step of the basics, or -1 for the free one */
  start(i) { this.lesson = null; this.n = Math.max(0, i); this.go1(i < 0 ? 'free' : 'step'); }
  /* one combo until it has landed often enough. It is shown first, the first time */
  drill(c) { this.lesson = { c, name: c.name, toks: c.keys, n: REPS, say: c.done ? 'You know this one. Again?' : `Land it ${REPS} times.`, hear: (e, me, S) => e.k === 'combo' && e.i === me && e.name === c.name, help: S => S.wrong() }; this.fresh = !c.done; this.go1('step'); }
  /* calling his ending in. which: 1, or 2 for the second one */
  finisher([name, which]) { this.lesson = { fin: which, name, say: 'One hit and they\'re gone. Then put in the arrows, in order, before the time runs out.', on: ['L'], n: 1, nearly: 1, hear: (e, me) => e.k === 'coded' && e.i === me, help: far }; this.go1('step'); }
  go1(on) { const was = this.on && this.who === this.G.opt.who && this.G.sim(); this.on = on; this.who = this.G.opt.who; this.demo = null; this.G.$('#test').hidden = true; if (was) { this.G.wear(); if (was.phase === 'fight') { document.body.classList.add('school'); this.round(); } else this.G.again(); return; } this.G.begin().then(ok => { if (!ok) { this.stop(); this.menu(); } }); }
  /* what he has on in here: his own, and the one that is being learnt */
  kit() { const k = this.G.locker.kit(this.G.opt.who), L = this.lesson; if (L?.c?.fresh) k.c |= 1 << skills(k.id).combos.findIndex(c => c.name === L.name); if (L?.fin) k.f = L.fin; else if (this.on === 'step') k.f = 0; return k; }
  stop() { this.on = ''; this.demo = null; this.box.hidden = true; this.light([]); document.body.classList.remove('school'); }
  /* a round has begun: the same step again */
  round() { this.box.hidden = false; document.body.classList.add('school'); if (this.on === 'free') this.free(); else this.show(); }
  get step() { return this.on === 'step' ? this.lesson || STEPS[this.n] : null; }
  show() {
    const q = this.step, { $ } = this.G; this.got = 0; this.t = 0; this.won = 0; this.ways = new Set(); this.seen = null; this.hurt = this.lost = this.soon = 0; this.air = 0; this.mark = null; this.under = 0; this.was = ''; this.k = ''; this.lit = -1; this.off = 0; this.str = ''; if (q.toks) { this.show1(); return; }
    this.box.className = ''; this.box.innerHTML = `<b>${q.name} <i>${this.lesson ? '' : `${this.n + 1} of ${STEPS.length}`}</i></b><p>${q.say}</p><div class="ks"></div><div class="dots">${q.n > 1 ? '<s></s>'.repeat(q.n) : ''}</div><button class="opt">${this.lesson ? 'BACK' : 'SKIP'}</button>`; this.box.querySelector('button').onclick = () => { this.G.snd.play('ui'); if (this.lesson) this.G.leave(); else this.go(); }; this.keys();
  }
  /* a combo: every press of it in a row, lighting up as they land, and somebody to show how it goes */
  show1() {
    const q = this.step, { snd } = this.G; this.box.className = 'combo'; this.box.innerHTML = `<b>${q.name}</b><p>${q.say}</p><div class="ks"></div><div class="dots">${'<s></s>'.repeat(q.n)}</div><div class="row"><button class="opt big">SHOW ME</button><button class="opt">BACK</button></div>`;
    const [a, b] = this.box.querySelectorAll('button'); a.onclick = () => { snd.play('ui'); a.blur(); this.watch(); }; b.onclick = () => { snd.play('ui'); this.G.leave(); }; this.keys(); if (this.fresh) { this.fresh = false; this.watch(); }
  }
  /* he does it by himself. Any press of a button and it is your go */
  watch() { this.demo = { t: -20, out: 0 }; this.box.classList.add('demo'); this.box.querySelector('p').textContent = 'Watch.'; this.box.querySelector('p').className = ''; this.was = 'demo'; }
  yours() { this.demo = null; this.off = 0; this.box.classList.remove('demo'); this.was = ''; const p = this.box.querySelector('p'); p.textContent = 'Your go. ' + this.step.say; }
  /* his hands while he is being shown: up to them, and then one press after another, no faster than anybody could */
  play(f) {
    const u = NONE(), D = this.demo, s = this.G.sim(), g = s.foe(f), K = this.step.toks, GAP = 13; if (s.phase !== 'fight') return u; D.out++; if (D.out > 900) { this.yours(); return u; }
    if (D.t < 0) { if (g.mv === 'down' || g.mv === 'hit' || s.att(f) || f.mv === 'hit' || f.mv === 'down') return u; if (s.gap() > .95) { u.x = s.side(f); return u; } D.t++; return u; }
    const i = D.t / GAP | 0, n = D.t % GAP, k = K[i]; D.t++; if (!k) { if (D.t > (K.length + 5) * GAP) this.yours(); return u; } if (n <= 5 || k.length < 2) { if (k[0] === 'd') u.y = -1; if (k[0] === 'f') u.x = f.d; } if (!n) u[k.at(-1)] = 1; return u;
  }
  /* how much of it has gone in, by what he is in the middle of */
  along() {
    const { s, f } = this, K = this.step.toks, str = s.att(f) && f.str || s.tail(f) || '', T = str ? str.split(' ') : [], plain = k => k.replace('f', ''), ok = T.every((t, i) => t === K[i] || K[i] && plain(t) === K[i]); if (str !== this.str) { this.str = str; if (T.length && !ok && !this.demo) this.off = 100; else if (T.length > 1) this.off = 0; } return ok ? T.length : 0;
  }
  wrong() { if (this.off) { this.off--; return 'Not that one. Start again from the first.'; } if (this.gap > 1.2 && !this.s.att(this.f) && !['hit', 'down'].includes(this.g.mv)) return 'Too far away. Walk in.'; return ''; }
  /* the buttons for it: on the keyboard as keys, on a phone the real ones light up. Which way is towards them changes when they swap sides */
  keys() {
    const q = this.step; if (!q) return; const s = this.G.sim(), f = s?.f[this.G.mine()]; if (!f) return; const d = s.side(f), k = `${this.n}${d}`, { coarse } = this.G;
    if (q.toks) { if (k !== this.k) { this.k = k; this.lit = -1; this.box.querySelector('.ks').innerHTML = presses(q.toks, coarse, d); } if (!this.f) return; const n = this.won ? q.toks.length : this.along(); if (n === this.lit) return; this.lit = n; let i = 0; for (const e of this.box.querySelectorAll('.pr')) { const m = +e.dataset.n; e.classList.toggle('in', n >= i + m); e.classList.toggle('on', n >= i && n < i + m); if (m > 1) e.querySelector('small').textContent = '×' + (m - Math.max(0, Math.min(m, n - i)) || m); i += m; } const t = q.toks[n]; this.light(!t || this.demo ? [] : [...t[0] === 'f' || t[0] === 'd' ? [t[0]] : [], t.at(-1)], c => ({ f: d > 0 ? 'R' : 'L', d: 'D' })[c]); return; }
    if (k === this.k) return; this.k = k;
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
    this.t++; if (this.hurt) this.hurt--; if (this.lost) this.lost--; if (this.soon) this.soon--; if (q.look?.(this)) this.count(); else { const h = this.t > 50 && q.help?.(this) || ''; if (this.was !== 'demo' && h !== this.was) { this.was = h; const p = this.box.querySelector('p'); p.textContent = h || q.say; p.className = h ? 'no' : ''; } }
  }
  /* what has just happened */
  hear(e) { const q = this.step, me = this.G.mine(); if (!q || this.won || this.demo) return; if (e.k === 'hit' && e.i === me) this.hurt = 110; if (e.k === 'faced' && e.i !== me) this.lost = 160; if (e.k === 'early' && e.i === me) this.soon = 110; if (q.hear?.(e, me, this)) this.count(); }
  /* a punch has gone over him: he was down low at the moment it would have landed */
  ducked() { const { s, f, g, gap } = this; if (s.att(g)) { const at = s.m(g).hit[0]; if (g.p < at - 1) this.under = 0; else if (g.p < at + 2 && gap < 1.4) this.under = f.mv === 'crouch' ? 1 : 0; return false; } const ok = this.under && !this.hurt; this.under = 0; return !!ok; }
  /* he has jumped, and come down on the other side */
  crossed() { const { f, g } = this, d = f.x < g.x; if (f.mv === 'air' || f.mv === 'airkick') this.air = 40; else if (this.air) this.air--; const ok = this.mark !== null && this.mark !== d && this.air > 0; this.mark = d; return ok; }
  dashed() { return this.f.dash > 0; }
  /* a throw of his has gone through. other: only one he has not done yet */
  threw(other) { const P = this.s.toss; if (P && P.by === this.f.i && P !== this.seen && P.n > P.till) { this.seen = P; if (!other) return true; if (P.k === 'toss' || this.ways.has(P.k)) return false; this.ways.add(P.k); return true; } return false; }
  count() {
    const q = this.step, { snd } = this.G; this.got++; this.box.querySelectorAll('.dots s').forEach((s, i) => s.classList.toggle('y', i < this.got)); this.hurt = 0; if (this.got < q.n) { snd.play('lock', .9 + this.got * .15); return; }
    this.won = 1; if (this.lesson) { this.learnt(); return; } if (!this.done.has(q.name)) this.G.locker.gain(this.G.locker.r.add(this.G.opt.who, LESSON), 2600); this.done.add(q.name); try { localStorage.fkschool = JSON.stringify([...this.done]); } catch { /* full */ } snd.play('right', 1); this.box.className = 'ok'; const p = this.box.querySelector('p'); p.className = ''; p.textContent = q.done ? q.done(this) : ['Good.', 'That\'s it.', 'Yes.', 'Got it.'][this.n % 4]; this.light([]);
  }
  /* he has it now, and it works in every fight from here on */
  learnt() { const { snd, locker, opt } = this.G, q = this.step, g = locker.r.learn(opt.who, q.name); this.new = !!g; snd.play('right', 1); snd.play('cheer', .7, 0, .1); this.box.classList.add('ok'); const p = this.box.querySelector('p'); p.className = ''; p.textContent = g ? q.c ? 'Learnt. It works in every fight now.' : 'Learnt. You can call it in.' : locker.cards && q.c && !locker.r.combos(opt.who).find(c => c.name === q.name)?.done ? 'That\'s it. Now do it in a real fight.' : 'Still got it.'; this.keys(); this.light([]); locker.gain(g, 4200); this.G.wear(); }
  go() { if (this.lesson) { this.end(); return; } if (this.n + 1 >= STEPS.length) { this.end(); return; } this.n++; const f = this.G.sim()?.f[this.G.mine()]; if (f?.pow) f.pow = 1; this.show(); }
  /* the finisher has played, or the last one was skipped */
  end() {
    const { snd } = this.G, L = this.lesson, n = this.gym.next(!!L); this.light([]); this.box.hidden = false; this.box.className = 'end'; this.on = 'over'; if (!L) snd.play('cheer', 1);
    this.box.innerHTML = `<b>${L ? L.name : 'THAT\'S THE BASICS'}</b><p>${L ? this.new ? 'Got it.' : 'That\'s it.' : this.G.locker.cards ? 'Now win a fight. Every win gets you something new to learn.' : 'Now the combos. Every one you learn puts the rating up, and the rating opens new ones.'}</p><div class="row">${n ? `<button class="go1">NEXT: ${n.name}</button>` : ''}${L ? '<button class="opt">AGAIN</button>' : ''}<button class="opt">TRAINING</button></div>`;
    const B = [...this.box.querySelectorAll('button')], on = (b, f) => { if (b) b.onclick = () => { snd.play('ui'); f(); }; }; if (n) on(B[0], n.go); if (L) on(B.at(-2), () => L.c ? this.drill({ ...L.c, done: true }) : this.finisher([L.name, L.fin])); on(B.at(-1), () => this.G.leave()); B[0].focus();
  }
  /* the round is over. True if it is up to this what comes next */
  over() { if (this.on === 'over') return true; if (this.on === 'step' && this.won) { this.G.later(900, () => this.end()); return true; } this.G.later(1400, () => this.G.again()); return true; }
  free() {
    const m = this.mode || 0; this.box.className = 'loose'; this.box.innerHTML = `<b>FREE TRAINING</b><p>Your bar is always full.</p><div class="row">${FREE.map(([, name], i) => `<button class="opt" aria-pressed="${i === m}">${name}</button>`).join('')}</div>`; this.light([]);
    this.box.querySelectorAll('button').forEach((b, i) => { b.onclick = () => { this.mode = i; this.G.snd.play('ui'); this.free(); }; });
  }
}
