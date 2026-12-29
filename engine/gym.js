/* TRAINING, the screen: whose turn it is, how good he is by now, and everything there is to learn with him. What happens once one is pressed is in school.js. */
import { NAMES } from './sim.js';
import { of } from './cast.js';
import { FIN, FIN2 } from './fin.js';
import { calls, LEARN, LESSON, NEW, REPS, road, two } from './rating.js';
import { face, finisherOf, plate, powerOf, STYLES } from './locker.js';
import { CAST } from './lobby.js';
import { PARTS, STEPS } from './school.js';
const WORD = { L: 'PUNCH', H: 'KICK', G: 'THROW' }, KEY = { L: 'J', H: 'K', G: 'L' }, ROLE = of('role');
export const ARROW = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 36 21H27V36H13V21H4Z"/></svg>';
/* a string of presses, one box for each. The same one four times or more is written once, with how many. d: which way is towards them */
export function presses(keys, coarse, d = 1) {
  const out = []; for (let i = 0; i < keys.length;) { let n = 1; while (keys[i + n] === keys[i]) n++; if (n < 4) n = 1; const k = keys[i], b = k.at(-1), way = k[0] === 'f' ? d > 0 ? 'R' : 'L' : k[0] === 'd' ? 'D' : ''; out.push(`<span class="pr" data-n="${n}">${way ? coarse ? `<kbd class="w" data-k="${way}">${ARROW}</kbd>` : `<kbd class="w">${{ R: 'D', L: 'A', D: 'S' }[way]}</kbd>` : ''}<kbd class="b${b}">${coarse ? WORD[b] : KEY[b]}</kbd>${n > 1 ? `<small>×${n}</small>` : ''}</span>`); i += n; } return out.join('');
}
/* the endings he can practise calling in */
export const endings = id => [[FIN[id].name, 1, calls(id)[0]], ...two(id) ? [[FIN2[id].name, 2, calls(id)[1]]] : []];

export class Gym {
  /* G: $, snd, coarse, opt, save(), locker. school: what does the teaching */
  constructor(G, school) {
    this.G = G; this.s = school; const { $, snd } = G; this.box = $('#test'); this.box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); this.shut(); } });
    $('#tback').onclick = () => { snd.play('ui'); this.shut(); }; $('#tfree').onclick = () => school.start(-1); $('#tkit').onclick = () => { snd.play('ui'); G.locker.show(G.opt.who); };
    $('#twho').append(...CAST.map(id => { const b = document.createElement('button'); b.dataset.id = id; b.className = 'tw'; b.onclick = () => this.pick(id); return b; }));
  }
  get open() { return !this.box.hidden; }
  shut() { this.box.hidden = true; }
  show() { this.box.hidden = false; this.fill(); this.G.$('#tlist').scrollTop = 0; const n = this.G.$('#tgo'); n.focus({ preventScroll: true }); this.G.$(`#twho [data-id="${this.G.opt.who}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  pick(id) { const { opt, snd, save } = this.G; if (opt.foe === id) opt.foe = opt.who; opt.who = id; snd.play('scratch'); save(); this.fill(); }
  /* the next thing worth doing: the lessons for whoever has never done them, then the combos he hasn't got yet, then the finisher. more: he has just done one of those, so not back to the lessons */
  next(more) {
    const { opt, locker } = this.G, id = opt.who, i = STEPS.findIndex(q => !this.s.done.has(q.name)); if (i >= 0 && !more) return { name: STEPS[i].name, go: () => this.s.start(i) };
    const c = locker.r.combos(id).find(c => c.open && !c.done); if (c) return { name: c.name, go: () => this.s.drill(c) }; const f = endings(id).find(([n]) => !locker.r.has(id, n)); if (f) return { name: f[0], go: () => this.s.finisher(f) }; return null;
  }
  fill() {
    const { $, opt, coarse, locker } = this.G, id = opt.who, k = locker.kit(id), { r, q, left } = locker.r.rate(id), L = locker.r.combos(id), got = L.filter(c => c.done).length, next = road(id).find(([a]) => a > r), n = this.next(), E = endings(id);
    for (const b of $('#twho').children) { b.innerHTML = `<img src="${face(b.dataset.id)}" alt=""><b>${NAMES[b.dataset.id]}</b>${locker.plate(b.dataset.id, 'sm')}`; b.setAttribute('aria-pressed', b.dataset.id === id); }
    $('#tcard').innerHTML = `<img src="${new URL(`../art/${id}-big.webp`, import.meta.url).href}" alt=""><div class="ti">${plate(r, 'big')}<h2>${NAMES[id]}</h2><p>${ROLE[id] || ''}</p><u class="xp"><s style="transform:scaleX(${q})"></s></u><p class="to">${locker.cards ? `<b>${locker.say(id).join(' of ')}</b> cards` : left ? `<b>${left} XP</b> to ${r + 1}` : 'As good as it gets'}</p>${next && !locker.cards ? `<p class="nx">AT ${next[0]}<b>${next[1]}: ${next[2]}</b></p>` : ''}</div>`;
    $('#tkit').innerHTML = locker.cards ? locker.word(id) : `SKILL SET<small>${powerOf(k).name} · ${STYLES[k.s].name}${two(id) ? ' · ' + (k.f ? finisherOf(k) : 'BOTH FINISHERS') : ''}</small>`;
    $('#tgo').innerHTML = n ? `${this.s.done.size ? 'CARRY ON' : 'START'}<small>${n.name}</small>` : 'FREE TRAINING<small>He knows it all</small>'; $('#tgo').onclick = () => n ? n.go() : this.s.start(-1);
    const part = (h, small, cls, ...l) => { const d = document.createElement('section'); d.className = cls; d.innerHTML = `<h3>${h}<small>${small}</small></h3><div></div>`; d.lastChild.append(...l); return d; }, card = (cls, html, go) => { const b = document.createElement('button'); b.className = 'tc ' + cls; b.innerHTML = html; b.onclick = () => go(b); return b; };
    const done = STEPS.filter(q => this.s.done.has(q.name)).length, basics = PARTS.map(([name, what], p) => { const l = STEPS.filter(q => q.part === p), n = l.filter(q => this.s.done.has(q.name)).length, all = n === l.length; return card(all ? 'ok' : '', `<b>${name}</b><span>${what}</span><i>${all ? 'DONE' : `${n} OF ${l.length}`}</i>`, () => this.s.start(STEPS.indexOf(all ? l[0] : l.find(q => !this.s.done.has(q.name))))); });
    const combos = L.map(c => card((c.done ? 'ok' : '') + (c.open ? '' : ' shut') + (c.fresh ? ' fresh' : ''), `<b>${c.name}</b><span class="ks">${presses(c.keys, coarse)}</span><i>${locker.cards ? c.now ? 'LEARNING THIS ONE' : c.done ? 'YOURS' : 'STILL TO WIN' : c.done ? 'LEARNT' : c.open ? `+${c.fresh ? NEW : LEARN} XP` : `OPENS AT ${plate(c.at)}`}</i>`, b => { if (c.open) { this.s.drill(c); return; } this.G.snd.play('lock'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); }));
    const fins = E.map(f => card(locker.r.has(id, f[0]) ? 'ok' : '', `<b>${f[0]}</b><span class="ks">${f[2].split('').map(k => `<span class="pr"><kbd class="w" data-k="${k}">${ARROW}</kbd></span>`).join('')}</span><i>${locker.cards ? 'YOURS' : locker.r.has(id, f[0]) ? 'LEARNT' : `+${LEARN} XP`}</i>`, () => this.s.finisher(f)));
    const at = $('#tlist').scrollTop; $('#tlist').replaceChildren(part('COMBOS', `${locker.cards ? `${got} of ${L.length} are yours. Practise here, win the rest in fights` : `${got} of ${L.length} learnt. Land one ${REPS} times and it's yours`}`, 'tcs', ...combos), part(E.length > 1 ? 'FINISHERS' : 'FINISHER', 'The arrows, against the clock', 'tcs', ...fins), part('THE BASICS', done === STEPS.length ? 'All done' : `${done} of ${STEPS.length}${locker.cards ? '' : `. +${LESSON} XP each`}`, 'tbs', ...basics)); if (done < STEPS.length) $('#tlist').prepend($('#tlist').lastChild); $('#tlist').scrollTop = at;
  }
}
