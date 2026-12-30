/* What to play with more than two: four pictures to pick from, each one the drawn fighters doing what the game is, and what can be changed about the one that is picked. ring.js opens it and says what happens. The list of settings itself is in rules.js */
import { FIGHTERS, PLACES } from '../world/world.js';
import { CAST } from './lobby.js';
import { RULES, fresh, shown, tidy } from './rules.js';
const art = f => new URL(`../${f}`, import.meta.url).href, face = id => art(`art/${id}-face.webp`), MEN = Object.fromEntries(FIGHTERS.map(f => [f.id, f])), whole = id => art(`art/${id}${MEN[id].card ? '-card' : '-big'}.webp`), HIGH = Math.max(...CAST.map(id => MEN[id].tall)), tall = id => MEN[id].tall / HIGH;
export const MODES = [
  { id: 'rumble', name: 'ROYAL RUMBLE', who: '2 to 8 of you', say: 'All in at once. Throw everybody over the rails.' },
  { id: 'king', name: 'KING OF THE STREET', who: '2 to 8 of you', say: 'One against one. The winner stays on, the loser goes to the back of the line.' },
  { id: 'tag', name: 'TAG TEAMS', who: '2 v 2, up to 4 v 4', say: 'Hurt? Get to your corner and swap. Your partner gets health back while they wait.' },
  { id: 'cup', name: 'TOURNAMENT', who: '2 to 8 of you', say: 'A bracket with all your faces on it. Lose and you\'re out. Everybody else watches.' },
];
const man = (id, x, h, c = '') => `<img class="${c}" src="${whole(id)}" alt="" style="left:${x}%;height:${(h * tall(id)).toFixed(1)}%">`;
/* L: who is in first, then the rest of them, so the people you are playing with are the ones in the picture */
const PICS = {
  rumble: L => [[4, 56], [96, 56], [20, 62], [80, 62], [36, 58], [64, 58], [28, 76], [70, 76]].map(([x, h], i) => man(L[7 - i], x, h, (x > 50 ? 'l' : '') + (i < 6 ? ' far' : ''))).join('') + '<u></u>',
  king: L => [[97, 47], [86, 52], [75, 57], [63, 62]].map(([x, h], i) => man(L[4 - i], x, h, 'l far')).join('') + man(L[0], 28, 68, 'top') + '<em></em>',
  tag: L => '<s class="blue"></s><s class="red"></s>' + man(L[1], 11, 58, 'far') + man(L[3], 89, 58, 'l far') + man(L[0], 34, 72) + man(L[2], 66, 72, 'l'),
  cup: L => `<div class="tree">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<b style="--n:${i}"><img src="${face(L[i])}" alt=""></b>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M18 11.5H30V36.5H18M30 24H42V76M18 63.5H30V88.5H18M30 76H42M82 11.5H70V36.5H82M70 24H58V76M82 63.5H70V88.5H82M70 76H58M42 50H58"/></svg><b class="won"><img src="${face(L[0])}" alt=""><em></em></b></div>`,
};
export class Modes {
  /* say(k): somebody has picked this one. go(k): play it. set(rules): something about it is different */
  constructor($, on) { this.$ = $; this.on = on; }
  /* mode: which one is up. first: who is in it already */
  draw(box, mode, first = []) {
    const L = [...first, ...CAST.filter(id => !first.includes(id))], sig = L.slice(0, 8).join(); if (box.dataset.sig !== sig) { box.dataset.sig = sig; box.replaceChildren(...MODES.map(M => { const b = document.createElement('button'); b.className = 'door d-' + M.id; b.dataset.k = M.id; b.innerHTML = `<span class="pic">${PICS[M.id](L)}</span><span class="tx"><b>${M.name}</b><i>${M.who}</i><q>${M.say}</q></span>`; b.onclick = () => this.on.say(M.id); return b; })); }
    for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.k === mode);
  }
  /* the settings of one mode. place: which street it is now. people: how many of you there are */
  sheet(box, r, place, people) {
    const M = MODES.find(m => m.id === r.mode), rows = RULES.filter(q => q.k !== 'mode' && q.k !== 'place' && shown(q, r, people)), base = fresh(r.mode, people), pick = (k, v) => this.on.set(tidy({ ...r, [k]: v }), k, v), now = r.place === 'any' ? 'any' : place;
    const S = document.createElement('div'); S.className = 'streets'; S.setAttribute('role', 'group'); S.setAttribute('aria-label', 'Street'); for (const p of [...PLACES, { id: 'any', name: 'SURPRISE US' }]) { const b = document.createElement('button'); b.setAttribute('aria-pressed', p.id === now); b.innerHTML = `${p.id === 'any' ? `<span class="mix">${PLACES.map(q => `<i style="background-image:url(${art(`img/arena-${q.id}.webp`)})"></i>`).join('')}</span>` : `<img src="${art(`img/arena-${p.id}.webp`)}" alt="">`}<b>${p.name}</b>`; b.onclick = () => pick('place', p.id === 'any' ? 'any' : p.id); S.append(b); }
    const T = document.createElement('div'); T.className = 'rules'; for (const q of rows) { const d = document.createElement('div'); d.className = 'rule' + (r[q.k] !== base[q.k] ? ' new' : ''); d.innerHTML = `<div><b>${q.name}</b>${q.say ? `<span>${q.say}</span>` : ''}</div>`; const g = document.createElement('div'); g.className = 'seg'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', q.name); for (const [v, t] of q.of) { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-pressed', v === r[q.k]); b.onclick = () => pick(q.k, v); g.append(b); } d.append(g); T.append(d); }
    box.replaceChildren(S, T); this.$('#rset>b').textContent = M.name; this.$('#sback').disabled = !rows.some(q => r[q.k] !== base[q.k]);
  }
}
