/* The cards, on the screen: picking one of three after a win, each of them done in front of you outside its own shop on Edgware Road (show.js, img/street.webp), the one that is up during a fight, the moment it is his, everything he has, and what the two of them bring before a fight. What a card is and how it is won is in deck.js.
   It stands in for the locker (locker.js) and answers to the same names. */
import { NAMES } from './sim.js';
import { FIN, FIN2 } from './fin.js';
import { two } from './rating.js';
import { Locker, plate } from './locker.js';
import { cards, Deck, HOW } from './deck.js';
import { presses } from './gym.js';
import { forget, Show } from './show.js';
const art = f => new URL(`../art/${f}.webp`, import.meta.url).href, pic = (id, c) => `<u class="pc t-${c.t}" style="--c:${c.colour || ''}"><img src="${art(`cards/${id}-${c.mv}`)}" alt=""></u>`;
const ends = id => [FIN[id]?.name, two(id) && FIN2[id].name].filter(Boolean);
/* what somebody has on, from his kit alone, so it works for the one at the other end too */
export const bringing = (id, k) => { const l = cards(id, ends(id)); return [...l.filter(c => c.k[0] === 'c' && k.c & 1 << c.i), l.find(c => c.t === 'p' && c.i === (k.p || 0)), k.s ? l.find(c => c.t === 's' && c.i === k.s) : null, ...l.filter(c => c.k[0] === 'o')].filter(Boolean); };

export class Hand extends Locker {
  constructor(G) {
    super(G); this.r = new Deck(); this.cards = true; const { $, snd, coarse } = G, mk = (id, cls = '') => { const d = document.createElement('div'); d.id = id; d.className = cls; d.hidden = true; document.body.append(d); return d; }; document.body.classList.add('decked');
    this.pick = mk('pick3', 'over'); this.pick.setAttribute('role', 'dialog'); this.pick.setAttribute('aria-label', 'Pick a card'); this.strip = mk('inhand'); this.stamp = mk('stamp'); this.stamp.setAttribute('role', 'status'); this.duel = mk('duel');
    this.pick.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1, a: -1, d: 1 }[e.key], l = this.shops?.length; e.stopPropagation(); if (n && l) { e.preventDefault(); this.look((this.at + n + l) % l); } });
    this.box.classList.add('album'); this.scene = document.createElement('div'); this.scene.id = 'kscene'; this.scene.innerHTML = '<canvas></canvas><div class="wh"></div><div class="ab"></div>'; this.box.prepend(this.scene); this.act = new Show(this.scene.firstChild, { small: coarse, at: .42, tall: 2.75, foot: innerHeight > innerWidth ? .3 : .31, step: i => this.light(this.scene, i) }); this.small = coarse;
    this.box.setAttribute('aria-label', 'Cards'); this.snd = snd;
  }
  get open() { return !this.box.hidden || !this.pick.hidden; }
  close() { if (!this.pick.hidden) return; this.act.clear(); forget(); super.close(); }
  /* the key that goes with the blow he is on lights up. i: which one, -1 for none */
  light(el, i) { let n = 0; for (const e of el.querySelectorAll('.pr')) { const m = +e.dataset.n; e.classList.toggle('in', i >= n && i < n + m); n += m; } }
  say(id) { return this.r.tally(id, ends(id)); }
  due(id) { return this.r.due(id); }
  /* what the button on the fighter screen says */
  word(id) { const N = this.r.now(id), [a, b] = this.say(id); return this.due(id) ? `LEARN SOMETHING NEW<small>Knows ${a} of ${b}</small>` : N ? `LEARNING ${N.c.name}<small>${N.n} of ${N.need} so far. See all his moves</small>` : `HIS MOVES<small>Knows ${a} of ${b}</small>`; }
  show(id = this.G.opt.who) { if (this.due(id)) { this.choose(id).then(() => this.G.changed()); return; } this.sel = ''; super.show(id); this.box.querySelector('#kdone').focus({ preventScroll: true }); }
  /* ---- one of three ---- */
  /* why: the line above. Resolves once he has picked. Nothing can be pressed for a moment, because somebody who has just won is still hammering his buttons */
  choose(id, why = '') {
    if (!this.due(id)) return Promise.resolve(); const L = this.r.offer(id), { snd, coarse } = this.G, el = this.pick, t0 = performance.now(), [a, b] = this.say(id); this.hide();
    el.innerHTML = `<header><h2>PICK ONE TO LEARN</h2><p>${why ? `${why}. ` : ''}${NAMES[id]} knows ${a} of ${b}</p></header><div class="p3">${L.map((c, i) => `<div class="shop s${i}" style="--c:${c.colour || ''}"><u class="bg"></u><canvas></canvas><button class="face" aria-label="${c.name}"></button><div class="tx"><b${c.name.length > 13 ? ' class="long"' : ''}>${c.name}</b>${c.keys ? `<span class="ks">${presses(c.keys, coarse)}</span>` : `<i>${c.kind}</i>`}<div class="mo"><p>${c.text}${c.minus ? `, but ${c.minus}` : ''}</p><button class="go1 take">LEARN THIS</button><small>${HOW[c.t]} in real fights and it's his</small></div></div></div>`).join('')}</div>`;
    el.hidden = false; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); snd.play('scratch'); this.cards3 = [id, L]; this.shops = [...el.querySelectorAll('.shop')]; this.at = -1; el.tabIndex = -1;
    this.acts = this.shops.map((d, i) => { const w = new Show(d.querySelector('canvas'), { small: this.small, tall: 2.1, foot: .06, at: innerHeight > innerWidth ? .3 : .44, step: n => this.light(d, n) }); d.classList.toggle('pw', L[i].t === 'p'); return w; });
    this.look(0); el.focus({ preventScroll: true });
    return new Promise(ok => this.shops.forEach((d, i) => { const f = d.querySelector('.face'), take = () => { if (performance.now() - t0 < 700 || el.classList.contains('done') || !this.r.take(id, L[i].k)) return; el.classList.add('done'); snd.play('right', 1); snd.play('grab', .8); setTimeout(() => { this.acts.forEach(w => w.stop()); forget(); this.shops = this.acts = null; el.hidden = true; el.classList.remove('done'); el.textContent = ''; ok(L[i]); }, 620); };
      if (!coarse) f.onpointermove = () => this.look(i); f.onfocus = () => this.look(i); f.onclick = e => { if (e.detail === 0 && this.at === i) take(); else this.look(i); }; d.querySelector('.take').onclick = take; }));
  }
  /* the one he is looking at does it, the other two wait */
  look(i) {
    if (i === this.at || !this.shops || this.pick.classList.contains('done')) return; const [id, L] = this.cards3, first = this.at < 0; this.at = i; if (!first) this.snd.play('scratch', .5); this.shops.forEach((d, j) => { const on = j === i; if (!first && d.classList.contains('on') === on) return; d.classList.toggle('on', on); this.light(d, -1); this.acts[j].stop(); this.acts[j].set(id, L[j], on).catch(e => console.warn(e)); }); if (!first) this.shops[i].querySelector('.face').focus({ preventScroll: true });
  }
  /* ---- in the fight ---- */
  /* the one he is learning, along the top. str: what he has pressed so far, for the keys to light up */
  up(id, on) { const N = on && this.r.now(id), el = this.strip; this.id1 = id; if (!N) { el.hidden = true; this.N = null; return; } this.N = N; const { coarse } = this.G; el.innerHTML = `<div><b>${N.c.name}</b><span class="pp">${'<s></s>'.repeat(N.need)}</span></div>${N.c.keys ? `<span class="ks">${presses(N.c.keys, coarse, this.d || 1)}</span>` : `<em>${N.c.t === 'p' ? 'Fill your bar, then press POWER' : 'It\'s on. Win rounds with it'}</em>`}`; this.pips(N.n); el.hidden = false; this.lit = -1; }
  pips(n) { this.strip.querySelectorAll('.pp s').forEach((e, i) => e.classList.toggle('y', i < n)); }
  /* every picture of the fight. s: the fight, f: him */
  tick(s, f) {
    const N = this.N; if (!N?.c.keys || !f) return; const d = s.rumble ? 1 : s.side(f); if (d !== this.d) { this.d = d; this.strip.querySelector('.ks').innerHTML = presses(N.c.keys, this.G.coarse, d); this.lit = -1; }
    const K = N.c.keys, str = s.att(f) && f.str || s.tail?.(f) || '', T = str ? str.split(' ') : [], n = T.length <= K.length && T.every((t, i) => t === K[i] || t.replace('f', '') === K[i]) ? T.length : 0; if (n === this.lit) return; this.lit = n; let i = 0; for (const e of this.strip.querySelectorAll('.pr')) { const m = +e.dataset.n; e.classList.toggle('in', n >= i + m); e.classList.toggle('on', n > 0 && n >= i && n < i + m); i += m; }
  }
  /* it came off, once more or for good. The fight goes on behind it */
  did(id, t, name) {
    const g = this.r.did(id, t, name); if (!g) return null; const { snd } = this.G, el = this.strip; if (!g.done) { this.N && (this.N.n = g.n); this.pips(g.n); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); snd.play('lock', .9 + g.n * .15); return g; }
    el.hidden = true; this.N = null; const st = this.stamp; st.innerHTML = `<div class="slab"></div><img src="${art(`cards/${id}-${g.c.mv}`)}" alt=""><div class="w"><b>${g.c.name}</b><strong>IT'S YOURS</strong></div><div class="up">${plate(g.was)}<s></s>${plate(g.now, 'big')}</div>`; st.hidden = false; st.classList.remove('go'); void st.offsetWidth; st.classList.add('go'); snd.play('right', 1); snd.play('cheer', 1, 0, .1); clearTimeout(this.st); this.st = setTimeout(() => { st.hidden = true; }, 2600); return g;
  }
  /* the fight is over: how far he is, or what is next. g: { id, won, got } */
  gain(g, ms = 0) {
    if (!g?.id) return; clearTimeout(this.t); clearTimeout(this.t2); const N = this.r.now(g.id), [a, b] = this.say(g.id), el = this.card, c = g.got || N?.c; if (!c && !this.r.left(g.id).length && !g.got) return;
    el.className = g.got ? 'up' : ''; el.innerHTML = `${c ? pic(g.id, c) : ''}<div class="gt"><div class="gl"><b>${c ? c.name : NAMES[g.id]}</b><em>${g.got ? 'LEARNT' : N ? `${N.n}/${N.need}` : ''}</em></div><p>${g.got ? `${a} of ${b} moves. ${this.r.left(g.id).length ? this.due(g.id) ? '' : 'Win a fight to pick the next one' : `That's all of them`}` : N ? `${HOW[N.c.t]}. It stays with you until you have` : 'Win a fight to learn something new'}</p></div>${plate(this.r.rate(g.id).r, 'big')}`; el.hidden = false; void el.offsetWidth; el.classList.add('on'); if (ms) this.t = setTimeout(() => this.hide(), ms);
  }
  quiet() { this.strip.hidden = true; this.stamp.hidden = true; clearTimeout(this.st); this.N = null; }
  /* ---- before a fight ---- */
  /* S: left and right. K: their kits, or nothing for whoever comes as he is. How far the loading is goes to load() */
  meet(S, K, you) {
    const el = this.duel, line = (a, b, cls = '') => b ? `<li class="${cls}"><span>${a}</span><b>${b}</b></li>` : '', half = (id, i) => { const k = K[id], l = k ? bringing(id, k) : [], N = id === you && this.r.now(id)?.c, p = l.find(c => c.t === 'p'), s = l.find(c => c.t === 's'), n = l.filter(c => c.t === 'c').length; return `<div class="hf ${i ? 'b' : 'a'}"><img class="man" src="${art(id + '-big')}" alt=""><div class="tx"><h3${NAMES[id].length > 5 ? ' class="mid"' : ''}>${NAMES[id]}${k ? plate(k.b, 'big') : ''}</h3>${k ? `<ul>${line('LEARNING', N?.name, 'n')}${N?.t === 'p' ? '' : line('POWER-UP', p?.name)}${N?.t === 's' ? '' : line('SKILL SET', s?.name)}${line('MOVES', n)}</ul>` : ''}</div></div>`; };
    el.innerHTML = S.map(half).join('') + '<i class="v" aria-hidden="true">V</i><u class="ld"></u>'; el.hidden = false; el.classList.remove('out', 'go'); void el.offsetWidth; el.classList.add('go'); return new Promise(r => setTimeout(r, 2800));
  }
  load(q) { const u = this.duel.querySelector('.ld'); if (u) u.style.transform = `scaleX(${q})`; }
  met() { if (!this.duel.hidden) { this.duel.classList.add('out'); setTimeout(() => { if (this.duel.classList.contains('out')) this.duel.hidden = true; }, 260); } }
  /* ---- everything he has ---- */
  fill() {
    const { $, snd, coarse } = this.G, id = this.id, r = this.r, k = r.kit(id), N = r.now(id), [a, b] = this.say(id), L = cards(id, ends(id)), rows = $('#krows'), at = rows.scrollTop, mine = c => r.has1(id, c), learning = c => c.k === N?.c.k, fins = L.filter(c => c.t === 'f'), isOn = c => c.t === 'c' ? false : N?.c.t === c.t ? learning(c) : c.t === 'f' ? !k.f || k.f === c.i : k[c.t] === c.i;
    $('#khead').innerHTML = `<h2>${NAMES[id]}</h2>${plate(r.rate(id).r, 'big')}<p>Knows ${a} of ${b}.${b > a ? ' Every one he learns puts his rating up.' : ' That\'s all of them.'}</p>`; let C = L.find(c => c.k === this.sel) || N?.c || L[0];
    const row = c => { const e = document.createElement('button'), got = mine(c), le = learning(c), on = isOn(c); e.className = 'mv' + (got || le ? '' : ' no') + (le ? ' le' : '') + (on ? ' on' : ''); e.dataset.k = c.k; e.setAttribute('aria-current', c.k === C.k); e.innerHTML = `<b>${c.name}</b>${le ? `<i>${N.n} OF ${N.need}</i>` : on && c.t !== 'c' ? '<i>ON</i>' : ''}${c.keys ? `<span class="ks">${presses(c.keys, coarse)}</span>` : ''}`; e.onclick = () => { if (this.sel === c.k) return; this.sel = c.k; snd.play('scratch', .6); this.fill(); rows.querySelector(`[data-k="${c.k}"]`)?.focus({ preventScroll: true }); }; return e; };
    const part = (h, l) => { const d = document.createElement('section'); d.innerHTML = `<h3>${h}</h3>`; l.sort((x, y) => (learning(y) - learning(x)) || (mine(y) - mine(x))); d.append(...l.map(row)); return d; }, of = t => L.filter(c => c.t === t); rows.replaceChildren(part('MOVES', of('c')), part('POWER-UPS', of('p')), part('SKILL SETS', of('s')), part(fins.length > 1 ? 'FINISHERS' : 'FINISHER', fins)); rows.scrollTop = at;
    /* what he is looking at, on the left, and what can be done with it */
    const got = mine(C), le = learning(C), on = isOn(C), lock = N?.c.t === C.t, el = this.scene.lastChild; this.scene.classList.toggle('no', !got && !le); this.scene.classList.toggle('pw', C.t === 'p'); this.scene.style.setProperty('--c', C.colour || '');
    el.innerHTML = `<b${C.name.length > 13 ? ' class="long"' : ''}>${C.name}</b>${C.keys ? `<span class="ks">${presses(C.keys, coarse)}</span>` : ''}<p>${C.text}${C.minus ? `, but ${C.minus}` : ''}</p>`; const btn = (t, f) => { const e = document.createElement('button'); e.className = 'opt big'; e.textContent = t; e.onclick = f; el.append(e); }, note = t => { const e = document.createElement('small'); e.textContent = t; el.append(e); }, set = (t, v) => { snd.play('grab', .8); r.set(id, t, v); this.fill(); };
    if (le) { note(`${HOW[C.t]} in real fights: ${N.n} so far`); if (r.left(id).length > 1) btn('LEARN SOMETHING ELSE', () => { snd.play('ui'); r.swap(id); this.act.clear(); this.box.hidden = true; this.choose(id).then(() => { this.box.hidden = false; this.sel = this.shown = ''; this.fill(); }); }); }
    else if (!got) note('Win a fight and he can pick this one up'); else if (C.t === 'c') note('His. Works in every fight'); else if (C.t === 'f') { if (fins.length < 2) note('His way of ending it'); else if (!k.f) { note('He brings both, and you pick in the fight'); btn('BRING ONLY THIS ONE', () => set('f', C.i)); } else { note(on ? 'The only one he brings' : 'Left at home'); btn('BRING BOTH', () => set('f', 0)); } }
    else if (on) note('On'); else if (lock) note(`${N.c.name} is on while he learns it`); else btn('USE THIS ONE', () => set(C.t, C.i));
    if (this.shown !== id + C.k || !this.act.raf) { this.shown = id + C.k; this.act.stop(); this.act.set(id, C, got || le).catch(e => console.warn(e)); }
  }
}
