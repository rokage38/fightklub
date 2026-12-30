/* The screen of the face-off (the rules are in steal.js): both faces, three cards, what the other one has picked lately, and then both picks at once. It only ever reads the fight.
   One against one it takes the whole screen. In a Rumble the street carries on, so there it is three cards and a clock, and a badge over the two who have locked up.
   What the other one has picked is never on the screen before the reveal, only that they have */
import { may, LEN, LEN8, FROM } from './steal.js';
export const WORD = { H: 'HIT', B: 'GUARD', G: 'THROW' }, OVER = { H: 'G', G: 'B', B: 'H' };
const ART = {
  H: '<path d="M11 21a5 5 0 0 1 10 0v13H11zM22 17a5 5 0 0 1 10 0v17H22zM33 17a5 5 0 0 1 10 0v17H33zM44 21a5 5 0 0 1 10 0v15H44z"/><path d="M11 37h29a5 5 0 0 1 0 10H28v3h15a10 10 0 0 0 10-10h1c1 9-3 14-7 16v5H18v-5c-5-3-7-8-7-13z"/>',
  B: '<path fill-rule="evenodd" d="M32 4 55 12v18c0 15-9 24-23 30C18 54 9 45 9 30V12zM32 13l-14 5v12c0 10 5 16 14 20z"/>',
  G: '<circle cx="9" cy="13" r="7"/><path d="M18 7h34l10 5-3 6-9-3H18z"/><circle cx="32" cy="32" r="7"/><path d="M17 19h7l1 14 7 9 7-9 1-14h7l-2 18-6 8 3 16h-8l-3-11-3 11h-8l3-16-6-8z"/>',
};
export const icon = k => `<svg viewBox="0 0 64 64" aria-hidden="true">${ART[k]}</svg>`;
const KEYS = [{ H: ['J', 'K'], B: ['SPACE'], G: ['L'] }, { H: [',', '.'], B: ['ENTER'], G: ['/'] }];
export class FaceOff {
  /* G: $, base, names, colour(id), coarse, press(i, k), snd, head(f) where his head is on the screen */
  constructor(G) {
    this.G = G; const d = this.box = document.createElement('div'); d.id = 'fo'; d.hidden = true; d.innerHTML = `<div class="fp l"><img alt=""></div><div class="fp r"><img alt=""></div><div class="seam"></div><div class="ft"><b></b><span></span><u><i></i></u></div><div class="fs l"></div><div class="fs r"></div><div class="fh"></div><div class="fr"></div>`; G.$('#hud').before(d);
    this.q = s => d.querySelector(s); this.tips = [0, 1].map(() => { const t = document.createElement('div'); t.className = 'tip'; t.hidden = true; G.$('#hud').append(t); return t; }); this.pool = []; this.P = null; this.said = null;
  }
  /* he is on this device, and not the computer. two: both of them are */
  hand(i, two, me) {
    const { coarse } = this.G, K = KEYS[two && i !== me ? 1 : 0]; return `<div class="cards" data-i="${i}">${['H', 'B', 'G'].map(k => `<button data-k="${k}" style="--n:${'HBG'.indexOf(k)}">${icon(k)}<b>${WORD[k]}</b><small>beats ${WORD[OVER[k]].toLowerCase()}</small>${coarse ? '' : `<span>${K[k].map(c => `<kbd>${c}</kbd>`).join('')}</span>`}</button>`).join('')}</div>`;
  }
  /* s: the fight. me: who is playing here, as his place in s.f. two: both are. none: nobody is */
  draw(s, me, { two, none, live }) {
    const { G } = this, F = s.f, P = live && (s.face || !none && F[me]?.lock) || null; this.hint(s, me, two, none, live && !P);
    if (P !== this.P && P?.at !== this.P?.at || !P !== !this.P) { this.P = P; if (P) this.open(s, P, me, two, none); else this.shut(); } this.P = P;
    if (P) {
      const len = s.rumble ? LEN8 : LEN; this.q('.ft i').style.transform = `scaleX(${P.done ? 0 : Math.max(0, 1 - P.t / len).toFixed(3)})`; this.box.classList.toggle('late', !P.done && P.t > len * .66);
      const sig = P.pick.map(k => k ? 1 : 0).join() + (P.done ? 1 : 0); if (sig !== this.sig) { this.sig = sig; this.picked(P, me, two, none); }
    }
    this.badges(s, P);
  }
  open(s, P, me, two, none) {
    const { G } = this, c = s.f[P.by], a = s.f[P.of], L = c.x < a.x ? [c, a] : [a, c], small = !!s.rumble, mine = !none && !two && (P.by === me ? 1 : P.of === me ? -1 : 0); this.sides = L.map(f => f.i); this.sig = ''; this.said = null; this.two = two;
    this.box.className = small ? 'small' : two ? 'two' : none ? 'none' : ''; this.box.hidden = false; document.body.classList.add('faceoff'); document.body.classList.toggle('fsmall', small);
    this.q('.ft b').textContent = mine < 0 ? 'KEEP IT' : 'STEAL IT'; this.q('.ft span').textContent = `${P.n} HITS ON THE LINE`; this.q('.fr').innerHTML = '';
    L.forEach((f, i) => {
      const p = this.q(i ? '.fp.r' : '.fp.l'), t = this.q(i ? '.fs.r' : '.fs.l'), im = p.firstChild; if (!small && !this.plain) { im.src = `${G.base}${f.id}-big.webp`; im.dataset.id = f.id; p.style.setProperty('--k', G.colour(f.id)); }
      t.innerHTML = `<b>${G.names[f.id]}</b><div class="last">${f.picks ? `<em>LAST PICKS</em>${[...f.picks].map(icon).join('')}` : '<em>NO PICKS YET</em>'}</div><strong></strong>`; t.classList.toggle('you', !none && !two && f.i === me); t.dataset.i = f.i;
    });
    const H = this.q('.fh'); H.innerHTML = none ? '' : two ? L.map(f => this.hand(f.i, 1, me)).join('') : P.by === me || P.of === me ? this.hand(me, 0, me) : ''; for (const b of H.querySelectorAll('button')) b.onpointerdown = e => { e.preventDefault(); G.press(+b.parentNode.dataset.i, { H: 'L', G: 'G', B: 'C' }[b.dataset.k]); };
  }
  picked(P, me, two, none) {
    for (const t of [this.q('.fs.l'), this.q('.fs.r')]) { const i = +t.dataset.i, k = P.pick[i === P.by ? 0 : 1], q = t.querySelector('strong'); q.textContent = k ? 'LOCKED IN' : P.done ? 'TOO SLOW' : ''; q.className = k ? 'ok' : ''; }
    for (const c of this.box.querySelectorAll('.cards')) { const k = P.pick[+c.dataset.i === P.by ? 0 : 1]; c.classList.toggle('set', !!k); if (!two) for (const b of c.children) b.classList.toggle('on', b.dataset.k === k); }
  }
  /* both picks, once it is certain online too (the event faced) */
  reveal(s, e, none, me) {
    if (!this.P || this.P.by !== e.by) return; const { G } = this, name = i => G.names[s.f[i].id], w = e.w > 0 ? e.by : e.w < 0 ? e.of : -1, at = i => e.pick[i === e.by ? 0 : 1], [l, r] = this.sides, k = w < 0 ? '' : at(w), lost = w < 0 ? '' : at(w === e.by ? e.of : e.by);
    const why = w < 0 ? !e.pick[0] ? 'NOBODY PICKED' : e.pick[0] === 'B' ? 'BOTH GUARD' : 'DEAD EVEN' : e.same ? k === 'H' ? `BOTH HIT. ${name(w)} IS FASTER` : `BOTH THROW. ${name(w)} IS STRONGER` : lost ? `${WORD[k]} BEATS ${WORD[lost]}` : `${name(w === e.by ? e.of : e.by)} DIDN'T PICK`;
    const card = i => `<div class="rc ${i === l ? 'l' : 'r'} ${w < 0 ? 'even' : i === w ? 'won' : 'lost'}">${at(i) ? icon(at(i)) + `<b>${WORD[at(i)]}</b>` : '<b class="q">?</b>'}</div>`;
    this.q('.fr').innerHTML = `${card(l)}${card(r)}<h2 class="${w < 0 ? '' : none || this.two || w === me ? 'good' : 'bad'}">${e.w > 0 ? 'STOLEN' : e.w < 0 ? 'KEPT IT' : 'PUSHED APART'}</h2><p>${why}</p>`; this.box.classList.add('shown'); this.box.dataset.w = w < 0 ? '' : w === l ? 'l' : 'r';
  }
  shut() { this.box.hidden = true; this.sides = null; document.body.classList.remove('faceoff', 'fsmall'); }
  /* over the head of whoever is in a chain and could stop it. It comes one blow early, so nobody is surprised by it */
  hint(s, me, two, none, live) {
    const { G } = this; let any = false; for (const t of [0, 1]) {
      const i = s.rumble || !two ? t ? -1 : me : t, f = s.f[i], on = live && !none && !!f && !f.out && s.free && s.phase === 'fight' && !s.show && !s.toss && may(s, f), b = this.tips[t]; if (on && t === 0 && !two || on && i === me) any = true; if (b.hidden !== !on) { b.hidden = !on; if (on) { b.innerHTML = `${G.coarse ? '' : `<kbd>${KEYS[two && i !== me ? 1 : 0].B[0]}</kbd>`}<b>STEAL IT</b>`; } }
      if (on) { const [x, y] = G.head(f), W = innerWidth; b.style.transform = `translate(${Math.max(90, Math.min(W - 90, x)).toFixed(1)}px,${Math.max(innerHeight * .16 + 52, y).toFixed(1)}px)`; b.classList.toggle('now', s.foe(f).combo >= FROM); }
    } if (any !== this.lit) { this.lit = any; document.body.classList.toggle('cansteal', any); const b = document.querySelector('.tb[data-k=G]'); if (b) b.textContent = any ? 'STEAL' : 'THROW'; }
  }
  /* in a Rumble: whoever has locked up, over their heads */
  badges(s, mine) {
    let n = 0; if (s.rumble) for (const f of s.f) { const P = f.lock; if (!P || P.by !== f.i || P === mine) continue; const g = s.f[P.of], b = this.pool[n] ||= this.badge(); n++; const [x, y] = this.G.head(f), [X, Y] = this.G.head(g), sig = `${P.at} ${P.done ? 1 : 0}`; if (b.sig !== sig) { b.sig = sig; const L = f.x < g.x ? [0, 1] : [1, 0]; b.innerHTML = L.map(i => `<i class="${P.done && (P.w > 0 ? i === 0 : P.w < 0 ? i === 1 : 0) ? 'won' : ''}">${P.done && P.pick[i] ? icon(P.pick[i]) : '?'}</i>`).join(''); } b.hidden = false; b.style.transform = `translate(${((x + X) / 2).toFixed(1)}px,${Math.max(innerHeight * .16, Math.min(y, Y)).toFixed(1)}px)`; }
    for (; n < this.pool.length; n++) this.pool[n].hidden = true;
  }
  badge() { const b = document.createElement('div'); b.className = 'fob'; this.G.$('#hud').append(b); return b; }
  still() { this.P = null; this.shut(); for (const t of this.tips) t.hidden = true; for (const b of this.pool) b.hidden = true; if (this.lit) { this.lit = false; document.body.classList.remove('cansteal'); const b = document.querySelector('.tb[data-k=G]'); if (b) b.textContent = 'THROW'; } }
}
