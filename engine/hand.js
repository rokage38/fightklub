/* The cards, on the screen: picking one of three after a win, the one that is up during a fight, the moment it is his, everything he has, and what the two of them bring before a fight. What a card is and how it is won is in deck.js.
   It stands in for the locker (locker.js) and answers to the same names. */
import { NAMES } from './sim.js';
import { FIN, FIN2 } from './fin.js';
import { two } from './rating.js';
import { Locker, plate } from './locker.js';
import { cards, Deck, HOW } from './deck.js';
import { presses } from './gym.js';
const art = f => new URL(`../art/${f}.webp`, import.meta.url).href, pic = (id, c) => `<u class="pc t-${c.t}" style="--c:${c.colour || ''}"><img src="${art(`cards/${id}-${c.mv}`)}" alt=""></u>`;
const ends = id => [FIN[id]?.name, two(id) && FIN2[id].name].filter(Boolean);
/* what somebody has on, from his kit alone, so it works for the one at the other end too */
export const bringing = (id, k) => { const l = cards(id, ends(id)); return [...l.filter(c => c.k[0] === 'c' && k.c & 1 << c.i), l.find(c => c.t === 'p' && c.i === (k.p || 0)), k.s ? l.find(c => c.t === 's' && c.i === k.s) : null, ...l.filter(c => c.k[0] === 'o')].filter(Boolean); };

export class Hand extends Locker {
  constructor(G) {
    super(G); this.r = new Deck(); this.cards = true; const { $, snd } = G, mk = (id, cls = '') => { const d = document.createElement('div'); d.id = id; d.className = cls; d.hidden = true; document.body.append(d); return d; }; document.body.classList.add('decked');
    this.pick = mk('pick3', 'over'); this.pick.setAttribute('role', 'dialog'); this.pick.setAttribute('aria-label', 'Pick a card'); this.strip = mk('inhand'); this.stamp = mk('stamp'); this.stamp.setAttribute('role', 'status'); this.duel = mk('duel');
    this.pick.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key], B = [...this.pick.querySelectorAll('button')], i = B.indexOf(document.activeElement); e.stopPropagation(); if (n) { e.preventDefault(); B[(i + n + B.length) % B.length].focus(); } }); $('#kit').classList.add('album');
    this.box.setAttribute('aria-label', 'Cards'); this.snd = snd;
  }
  get open() { return !this.box.hidden || !this.pick.hidden; }
  close() { if (!this.pick.hidden) return; super.close(); }
  say(id) { return this.r.tally(id, ends(id)); }
  due(id) { return this.r.due(id); }
  /* what the button on the fighter screen says */
  word(id) { const N = this.r.now(id), [a, b] = this.say(id); return `CARDS ${a} OF ${b}<small>${N ? `Learning ${N.c.name} ${N.n}/${N.need}` : this.due(id) ? 'PICK A NEW ONE' : 'Win a fight to pick another'}</small>`; }
  show(id = this.G.opt.who) { if (this.due(id)) { this.choose(id).then(() => this.G.changed()); return; } super.show(id); this.box.querySelector('#kdone').focus({ preventScroll: true }); }
  /* ---- one of three ---- */
  /* why: the line above. Resolves once he has picked. Nothing can be pressed for a moment, because somebody who has just won is still hammering his buttons */
  choose(id, why = 'YOUR FIRST CARD') {
    if (!this.due(id)) return Promise.resolve(); if (this.r.won(id) && why === 'YOUR FIRST CARD') why = NAMES[id]; const L = this.r.offer(id), { snd, coarse } = this.G, el = this.pick, t0 = performance.now(); this.hide();
    el.innerHTML = `<p class="why">${why}</p><h2>PICK ONE</h2><p class="sm">Learn it while you fight and it's yours.</p><div class="p3">${L.map(c => `<button class="cd big">${pic(id, c)}<span><i>${c.kind}</i><b>${c.name}</b><em>${c.text}${c.minus ? `, but ${c.minus}` : ''}</em>${c.keys ? `<span class="ks">${presses(c.keys, coarse)}</span>` : ''}<small>${HOW[c.t]}</small></span></button>`).join('')}</div><p class="sm">The other ${L.length > 2 ? 'two come' : 'one comes'} back later</p>`;
    if (L.length < 2) el.lastChild.remove(); el.hidden = false; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); snd.play('scratch'); const B = [...el.querySelectorAll('button')]; el.tabIndex = -1; el.focus({ preventScroll: true });
    return new Promise(ok => B.forEach((b, i) => { b.onclick = () => { if (performance.now() - t0 < 700 || el.classList.contains('done')) return; this.r.take(id, L[i].k); el.classList.add('done'); b.classList.add('on'); snd.play('right', 1); snd.play('grab', .8); setTimeout(() => { el.hidden = true; el.classList.remove('done'); ok(L[i]); }, 520); }; }));
  }
  /* ---- in the fight ---- */
  /* the one he is learning, along the top. str: what he has pressed so far, for the keys to light up */
  up(id, on) { const N = on && this.r.now(id), el = this.strip; this.id1 = id; if (!N) { el.hidden = true; this.N = null; return; } this.N = N; const { coarse } = this.G; el.innerHTML = `${pic(id, N.c)}<div><b>${N.c.name}</b>${N.c.keys ? `<span class="ks">${presses(N.c.keys, coarse, this.d || 1)}</span>` : `<em>${N.c.t === 'p' ? 'Fill your bar, then press POWER' : 'It\'s on. Win rounds with it'}</em>`}</div><strong>${N.n}/${N.need}</strong>`; el.hidden = false; this.lit = -1; }
  /* every picture of the fight. s: the fight, f: him */
  tick(s, f) {
    const N = this.N; if (!N?.c.keys || !f) return; const d = s.rumble ? 1 : s.side(f); if (d !== this.d) { this.d = d; this.strip.querySelector('.ks').innerHTML = presses(N.c.keys, this.G.coarse, d); this.lit = -1; }
    const K = N.c.keys, str = s.att(f) && f.str || s.tail?.(f) || '', T = str ? str.split(' ') : [], n = T.length <= K.length && T.every((t, i) => t === K[i] || t.replace('f', '') === K[i]) ? T.length : 0; if (n === this.lit) return; this.lit = n; let i = 0; for (const e of this.strip.querySelectorAll('.pr')) { const m = +e.dataset.n; e.classList.toggle('in', n >= i + m); e.classList.toggle('on', n > 0 && n >= i && n < i + m); i += m; }
  }
  /* it came off, once more or for good. The fight goes on behind it */
  did(id, t, name) {
    const g = this.r.did(id, t, name); if (!g) return null; const { snd } = this.G, el = this.strip; if (!g.done) { this.N && (this.N.n = g.n); const q = el.querySelector('strong'); if (q) q.textContent = `${g.n}/${g.need}`; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); snd.play('lock', .9 + g.n * .15); return g; }
    el.hidden = true; this.N = null; const st = this.stamp; st.innerHTML = `<div class="slab"></div><img src="${art(`cards/${id}-${g.c.mv}`)}" alt=""><div class="w"><b>${g.c.name}</b><strong>IT'S YOURS</strong></div><div class="up">${plate(g.was)}<s></s>${plate(g.now, 'big')}</div>`; st.hidden = false; st.classList.remove('go'); void st.offsetWidth; st.classList.add('go'); snd.play('right', 1); snd.play('cheer', 1, 0, .1); clearTimeout(this.st); this.st = setTimeout(() => { st.hidden = true; }, 2600); return g;
  }
  /* the fight is over: how far he is, or what is next. g: { id, won, got } */
  gain(g, ms = 0) {
    if (!g?.id) return; clearTimeout(this.t); clearTimeout(this.t2); const N = this.r.now(g.id), [a, b] = this.say(g.id), el = this.card, c = g.got || N?.c; if (!c && !this.r.left(g.id).length && !g.got) return;
    el.className = g.got ? 'up' : ''; el.innerHTML = `${c ? pic(g.id, c) : ''}<div class="gt"><div class="gl"><b>${c ? c.name : NAMES[g.id]}</b><em>${g.got ? 'LEARNT' : N ? `${N.n}/${N.need}` : ''}</em></div><p>${g.got ? `${a} of ${b} cards. ${this.r.left(g.id).length ? this.due(g.id) ? '' : 'Win a fight to pick the next one' : `That's all of them`}` : N ? `${HOW[N.c.t]}. It stays with you until you have` : 'Win a fight to pick a card'}</p></div>${plate(this.r.rate(g.id).r, 'big')}`; el.hidden = false; void el.offsetWidth; el.classList.add('on'); if (ms) this.t = setTimeout(() => this.hide(), ms);
  }
  quiet() { this.strip.hidden = true; this.stamp.hidden = true; clearTimeout(this.st); this.N = null; }
  /* ---- before a fight ---- */
  /* S: left and right. K: their kits, or nothing for whoever comes as he is. How far the loading is goes to load() */
  meet(S, K, you) {
    const el = this.duel, half = (id, i) => { const k = K[id], l = bringing(id, k || { c: 0 }), top = l.slice(0, 4), more = l.length - top.length; return `<div class="hf ${i ? 'b' : 'a'}"><img class="man" src="${art(id + '-big')}" alt=""><div class="tx"><h3${NAMES[id].length > 5 ? ' class="mid"' : ''}>${NAMES[id]}</h3>${k ? plate(k.b, 'big') : ''}<p>${id === you ? 'YOUR CARDS' : 'BRINGING'}</p><div class="hd">${top.map((c, j) => `<span class="mc" style="--j:${j}">${pic(id, c)}<b>${c.name}</b></span>`).join('')}</div>${more > 0 ? `<small>and ${more} more</small>` : ''}</div></div>`; };
    el.innerHTML = S.map(half).join('') + '<i class="v">V</i><u class="ld"></u>'; el.hidden = false; el.classList.remove('out', 'go'); void el.offsetWidth; el.classList.add('go'); return new Promise(r => setTimeout(r, 2800));
  }
  load(q) { const u = this.duel.querySelector('.ld'); if (u) u.style.transform = `scaleX(${q})`; }
  met() { if (!this.duel.hidden) { this.duel.classList.add('out'); setTimeout(() => { if (this.duel.classList.contains('out')) this.duel.hidden = true; }, 260); } }
  /* ---- everything he has ---- */
  fill() {
    const { $, snd, coarse } = this.G, id = this.id, r = this.r, k = r.kit(id), N = r.now(id), [a, b] = this.say(id), L = cards(id, ends(id)), mine = L.filter(c => r.has1(id, c)), rest = r.left(id).filter(c => c.k !== N?.c.k), rows = $('#krows'), at = rows.scrollTop;
    $('#khead').innerHTML = `<img src="${art(id + '-face')}" alt=""><div><b>${NAMES[id]}</b><span>${a} of ${b} cards. ${rest.length || N ? 'Each one you win puts the rating up' : 'That\'s all of them'}</span></div>${plate(r.rate(id).r, 'big')}`;
    const part = (h, small, list, cls = '') => { const d = document.createElement('section'); d.className = cls; d.innerHTML = `<h3>${h}<small>${small}</small></h3><div class="cs"></div>`; d.lastChild.append(...list); return d; };
    const card = (c, { on = null, dark = false, go } = {}) => { const e = document.createElement(go ? 'button' : 'div'); e.className = 'cd' + (dark ? ' dark' : '') + (on ? ' on' : ''); if (on !== null) e.setAttribute('aria-pressed', !!on); e.innerHTML = `${pic(id, c)}<span><b>${c.name}</b>${c.keys && !dark ? `<span class="ks">${presses(c.keys, coarse)}</span>` : `<em>${dark ? c.kind : c.text}${c.minus && !dark ? `, but ${c.minus}` : ''}</em>`}</span>`; if (go) { e.dataset.k = c.k; e.onclick = go; } return e; };
    const pickOf = (t, h, small) => { const l = mine.filter(c => c.t === t), lock = N?.c.t === t; if (l.length < 2 && !lock) return part(h, '', l.map(c => card(c, { on: true }))); return part(h, lock ? `You're learning ${N.c.name}, so that one's on` : small, l.map(c => card(c, { on: !lock && k[t] === c.i, go: () => { if (lock) { snd.play('lock'); return; } snd.play('scratch'); r.set(id, t, c.i); this.fill(); rows.querySelector(`[data-k="${c.k}"]`)?.focus({ preventScroll: true }); } }))); };
    const now = document.createElement('section'); if (N) { now.className = 'nw'; now.innerHTML = `<h3>LEARNING NOW<small>In real fights only</small></h3><div class="cd big on">${pic(id, N.c)}<span><i>${N.c.kind}</i><b>${N.c.name}</b><em>${N.c.text}</em>${N.c.keys ? `<span class="ks">${presses(N.c.keys, coarse)}</span>` : ''}<small>${HOW[N.c.t]}: ${N.n} so far</small></span></div>${rest.length ? '<button class="opt">SWAP IT FOR ANOTHER</button>' : ''}`; const s = now.querySelector('button'); if (s) s.onclick = () => { snd.play('ui'); r.swap(id); this.box.hidden = true; this.choose(id, 'SOMETHING ELSE').then(() => { this.box.hidden = false; this.fill(); }); }; }
    const f = mine.filter(c => c.t === 'f'), fins = f.length > 1 ? part('FINISHER', 'Bring both and pick in the fight, or only one', f.map(c => card(c, { on: !k.f || k.f === c.i, go: () => { snd.play('scratch'); r.set(id, 'f', k.f === c.i ? 0 : k.f ? 0 : c.i); this.fill(); } }))) : part('FINISHER', '', f.map(c => card(c, { on: true })));
    rows.replaceChildren(...[N && now, rest.length && part('STILL TO WIN', 'Win a fight, pick one of three', rest.map(c => card(c, { dark: true })), 'rs'), part('YOUR MOVES', 'They all work, all the time', mine.filter(c => c.t === 'c').sort((x, y) => (x.born || 0) - (y.born || 0)).map(c => card(c))), pickOf('p', 'YOUR POWER-UPS', 'Tap the one you want on'), pickOf('s', 'YOUR SKILL SETS', 'Tap the one you want on'), fins].filter(Boolean)); rows.scrollTop = at;
  }
}
