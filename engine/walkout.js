/* Before a Rumble everybody walks out, one after another, to a track of their own: a big picture and a name for each, two beats long, whoever has the crown last, and the bell goes when the beat drops.
   It runs on the fight's own clock (walk in rumble.js), so with friends everybody sees the same one. WALK in world/world.js is the track. */
import { of } from './cast.js';
import { NAMES } from './sim.js';
const ROLE = of('role'), LOOK = of('power');
export class Walkout {
  constructor(box, base) { this.box = box; this.base = base; this.on = false; }
  /* ids: who is in it, in the order they come out. each: ticks for every one of them. me, king: which of them they are */
  begin(ids, each, me, king) {
    this.ids = ids; this.each = each; this.n = -1; this.on = true; const { box } = this;
    box.replaceChildren(...ids.map(id => { const d = document.createElement('div'), role = ROLE[id]; d.className = 'wo'; d.style.setProperty('--c', LOOK[id]?.colour || '#fff'); d.style.setProperty('--l', Math.min(1, 4.6 / NAMES[id].length)); d.innerHTML = `<img src="${new URL(id + '-big.webp', this.base).href}" alt=""><h2>${NAMES[id]}</h2><p>${id === king ? 'HAS THE CROWN' : id === me ? 'THIS IS YOU' : role}</p>`; if (id === king) d.classList.add('king'); return d; }));
    const row = document.createElement('div'); row.className = 'row'; this.faces = ids.map(id => { const i = document.createElement('img'); i.src = new URL(id + '-face.webp', this.base).href; i.alt = ''; i.style.setProperty('--c', LOOK[id]?.colour || '#fff'); row.append(i); return i; }); this.tip = document.createElement('i'); this.tip.className = 'tip'; box.append(row, this.tip); box.hidden = false;
  }
  /* t: the fight's clock. walk: when it is over. Returns true on the tick somebody comes out */
  at(t, walk, tip = '') {
    if (!this.on) return false; if (t >= walk) { this.end(); return false; } if (this.tip.textContent !== tip) this.tip.textContent = tip; const n = Math.min(this.ids.length - 1, Math.floor(t / this.each)); if (n === this.n) return false; this.n = n;
    [...this.box.querySelectorAll('.wo')].forEach((d, i) => { d.classList.toggle('now', i === n); d.classList.toggle('left', i % 2 === 1); }); this.faces.forEach((f, i) => f.classList.toggle('in', i <= n)); return true;
  }
  end() { if (!this.on) return; this.on = false; this.box.hidden = true; this.box.replaceChildren(); }
}
