/* What a rating looks like, and what he goes in with. The plate with the number on it, the screen where you pick his power-up, finisher and skill set, and the card that says what a fight or a lesson was worth.
   What it all means is in rating.js, what there is to open in world/skills.js. */
import { NAMES } from './sim.js';
import { of } from './cast.js';
import { FIN, FIN2 } from './fin.js';
import { does, LEAST, ownPower, Rating, road, skills, two } from './rating.js';
import { STYLES } from '../world/skills.js';
export { STYLES };
const GOOD = of('good'), art = f => new URL(`../art/${f}.webp`, import.meta.url).href;
export const face = id => art(id + '-face');
/* bronze, silver, gold, and then the last ten */
export const plate = (r, cls = '') => `<i class="plate t${r >= 90 ? 4 : r >= 80 ? 3 : r >= 70 ? 2 : 1} ${cls}" aria-label="rating ${r}">${r}</i>`;
export const powerOf = k => k?.p ? skills(k.id).powers[k.p - 1] : ownPower(k.id);
export const finisherOf = k => !two(k.id) || k.f === 1 ? FIN[k.id].name : k.f === 2 ? FIN2[k.id].name : 'PICK IN THE FIGHT';

export class Locker {
  /* G: $, snd, opt, net() online.js while there is somebody at the other end, changed() */
  constructor(G) {
    this.G = G; this.r = new Rating(); const { $ } = G; this.box = $('#kit'); this.card = $('#gain'); this.t = 0;
    this.box.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); this.close(); } }; $('#kdone').onclick = () => { G.snd.play('ui'); this.close(); }; this.card.onclick = () => this.hide();
  }
  get open() { return !this.box.hidden; }
  kit(id) { return this.r.kit(id); }
  plate(id, cls) { return plate(this.r.rate(id).r, cls); }
  /* from picking a fighter, or from training */
  show(id = this.G.opt.who) { this.id = id; this.was = document.activeElement; this.box.hidden = false; this.fill(); this.box.querySelector('.kc[aria-pressed=true]')?.focus({ preventScroll: true }); this.G.$('#krows').scrollTop = 0; }
  close() { if (!this.open) return; this.box.hidden = true; this.G.changed(); this.was?.isConnected && this.was.focus({ preventScroll: true }); }
  fill() {
    const { $, snd } = this.G, id = this.id, k = this.kit(id), { r, q, left } = this.r.rate(id), S = skills(id), next = road(id).find(([a]) => a > r);
    $('#khead').innerHTML = `<img src="${face(id)}" alt="">${plate(r, 'big')}<div><b>${NAMES[id]}</b><u class="xp"><s style="transform:scaleX(${q})"></s></u><span>${left ? `${left} XP to ${r + 1}${next ? `. Next: ${next[1].toLowerCase()} ${next[2]} at ${next[0]}` : ''}` : 'As good as it gets'}</span></div>`;
    const card = (key, v, at, name, text, minus = '') => ({ key, v, at, name, text, minus }), rows = [
      ['POWER-UP', 'What POWER does with a full bar', 'p', [card('p', 0, LEAST, ownPower(id).name, does(ownPower(id))), ...S.powers.map((p, i) => card('p', i + 1, p.at, p.name, does(p)))]],
      ['FINISHER', two(id) ? 'Keep both and pick in the fight, or bring only one' : 'One so far', 'f', two(id) ? [card('f', 0, LEAST, 'BOTH', 'The first arrow decides which'), card('f', 1, LEAST, FIN[id].name, 'Only this one'), card('f', 2, LEAST, FIN2[id].name, 'Only this one')] : [card('f', 0, LEAST, FIN[id].name, 'His own')]],
      ['SKILL SET', 'How he fights', 's', STYLES.map((s, i) => card('s', i, s.at, s.name, i ? s.plus : 'His own way, nothing traded', s.minus))]];
    $('#krows').replaceChildren(...rows.map(([name, about, key, list]) => {
      const d = document.createElement('div'); d.className = 'krow'; d.innerHTML = `<h3>${name}<small>${about}</small></h3><div class="kcs" role="group" aria-label="${name}"></div>`;
      d.lastChild.append(...list.map(c => { const b = document.createElement('button'), shut = c.at > r, on = k[key] === c.v; b.className = 'kc' + (shut ? ' shut' : ''); b.setAttribute('aria-pressed', on); b.innerHTML = `<b>${c.name}</b><span>${c.text}</span>${c.minus ? `<em>but ${c.minus}</em>` : ''}${shut ? `<i>OPENS AT ${plate(c.at)}</i>` : ''}`;
        b.onclick = () => { if (shut) { snd.play('lock'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; } if (on) return; snd.play('scratch'); this.r.set(id, key, c.v); this.fill(); [...this.box.querySelectorAll('.kc')].find(q => q.dataset.k === key + c.v)?.focus({ preventScroll: true }); }; b.dataset.k = key + c.v; return b; })); return d; }));
  }
  /* ---- what it was worth ---- */
  /* some of it, from add() or learn() in rating.js. ms: how long it stays, 0 until something else happens */
  gain(g, ms = 0, why = '') {
    if (!g) return; const { snd } = this.G, up = g.now.r > g.was.r, el = this.card, say = ([, what, name]) => what === 'COMBO' ? `<b>NEW COMBO: ${name}</b> Learn it in training` : `<b>NEW ${what}: ${name}</b> Pick it when you choose your fighter`;
    clearTimeout(this.t); clearTimeout(this.t2); el.className = up ? 'up' : ''; el.innerHTML = `<div class="gp">${plate(g.was.r, 'big')}</div><div class="gt"><div class="gl"><b>${NAMES[g.id]}</b><em>+${g.n} XP</em>${why ? `<span>${why}</span>` : ''}</div><u class="xp"><s style="transform:scaleX(${g.was.q})"></s></u><p>${g.open.length ? g.open.map(say).join('<br>') : g.next ? `At ${g.next[0]}: ${g.next[1].toLowerCase()} ${g.next[2]}` : g.now.r === 99 ? 'As good as it gets' : `${g.now.left} XP to ${g.now.r + 1}`}</p></div>`; el.hidden = false; void el.offsetWidth; el.classList.add('on');
    const bar = el.querySelector('.xp s'); this.t2 = setTimeout(() => { bar.style.transform = `scaleX(${up ? 1 : g.now.q})`; if (up) this.t2 = setTimeout(() => { el.querySelector('.gp').innerHTML = plate(g.now.r, 'big new'); snd.play(g.open.length ? 'cheer' : 'right', 1); bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)'; void bar.offsetWidth; bar.style.transition = ''; bar.style.transform = `scaleX(${g.now.q})`; }, 700); }, 350);
    if (ms) this.t = setTimeout(() => this.hide(), ms + (g.open.length ? 2500 : 0));
  }
  hide() { clearTimeout(this.t); clearTimeout(this.t2); this.card.hidden = true; }
}
