/* The bracket of a tournament on the screen (the rules of it are in cup.js): everybody's face, who has gone through, and who is next. Between the fights it is what you look at. Whoever is not in the next one says here who is going to win it.
   On a wide screen it closes in from both sides, on an upright phone from the top and the bottom */
import { called, CUP } from './cup.js';
const face = id => new URL(`../art/${id}-face.webp`, import.meta.url).href, CROWN = '<em></em>';
export class Draw {
  /* ring: the Rumble on the screen (ring.js) */
  constructor(ring) { this.ring = ring; this.sig = ''; this.tap = null; const { $ } = ring.G; this.box = $('#cup'); for (const [q, x] of [['#cl', -1], ['#cr', 1]]) $(q).onclick = () => { this.tap = { x }; ring.G.snd.play('tick', 1.3); }; $('#cgo').onclick = () => { this.tap = { L: 1 }; ring.G.snd.play('ui'); }; }
  hide() { if (!this.box.hidden) this.box.hidden = true; this.sig = ''; this.tap = null; }
  /* what somebody has pressed on it since the last tick */
  press(u) { if (this.tap) Object.assign(u, this.tap); this.tap = null; return u; }
  /* every picture. The clock in the corner is the only thing on it that moves */
  show(sim) {
    const at = this.ring.G.state, on = (at === 'play' || at === 'pause') && (sim.phase === 'draw' || sim.cup.done && !sim.cup.last); if (!on) { this.hide(); return; } const { G, mine } = this.ring, { $ } = G, tall = innerWidth < innerHeight * .9, C = sim.cup, sig = JSON.stringify([tall, C.r, C.at, sim.old.map(f => [f.bet, f.past]), C.done]); if (this.box.hidden) { this.box.hidden = false; }
    const left = sim.phase === 'draw' ? Math.max(0, Math.ceil((CUP.SHOW - C.drawn) / 60)) : 0; $('#ct').textContent = left || ''; if (sig === this.sig) return; this.sig = sig; this.paint(sim, tall, mine);
  }
  paint(sim, tall, mine) {
    const { G } = this.ring, { $, NAMES } = G, C = sim.cup, R = C.r.length, F = sim.old, id = i => F[i].id, wide = 2 * R + 1, spot = (r, k) => { const half = 2 ** (R - 1 - r), left = k < half; return [left ? (r + .5) / wide : 1 - (r + .5) / wide, ((left ? k : k - half) + .5) / half]; }, now = C.at && !C.done ? C.r[C.at[0]][C.at[1]] : null, xy = ([a, b]) => tall ? [b, a] : [a, b], out = [], lines = [];
    const slot = (i, p, c, r) => { const [x, y] = xy(p); out.push(`<b class="${c}${i === mine ? ' me' : ''}" style="left:${(x * 100).toFixed(2)}%;top:${(y * 100).toFixed(2)}%">${i < 0 ? '' : `<img src="${face(id(i))}" alt=""><span>${i === mine ? 'YOU' : NAMES[id(i)]}</span>`}${c.includes('champ') ? CROWN : ''}</b>`); };
    C.r.forEach((M, r) => M.forEach((q, m) => [q.a, q.b].forEach((i, s) => { const k = m * 2 + s, p = spot(r, k), to = r === R - 1 ? [.5, .5] : spot(r + 1, m), mid = (p[0] + to[0]) / 2, won = q.w >= 0 && q.w === i, pts = [p, [mid, p[1]], [mid, to[1]], to].map(xy).map(([x, y]) => `${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`); lines.push([won ? 1 : 0, `<path class="${won ? 'won' : ''}" d="M${pts.join('L')}"/>`]); slot(i, p, i < 0 ? 'none' : q.w >= 0 ? won ? 'thru' : 'lost' : q === now ? 'now' : '', r); })));
    slot(C.champ, [.5, .5], 'champ' + (C.champ < 0 ? ' none' : ''));
    $('#cup .draw').className = `draw n${sim.all}${tall ? ' tall' : ''}`; $('#cup .draw').innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines.sort((a, b) => a[0] - b[0]).map(q => q[1]).join('')}</svg>${out.join('')}`;
    const me = F[mine], in1 = now && (now.a === mine || now.b === mine), name = i => i === mine ? 'YOU' : NAMES[id(i)]; $('#cup h2').textContent = now ? called(sim) : `${name(C.champ)} WON IT ALL`; $('#cnext').hidden = !now; if (!now) return;
    const watch = !!me && !in1; [['#cl', now.a, 0], ['#cr', now.b, 1]].forEach(([q, i, s]) => { const b = $(q), B = F.filter(f => f.bet === s); b.innerHTML = `<img src="${face(id(i))}" alt=""><span><b>${name(i)}</b>${watch ? `<i>${me.bet === s ? 'YOUR PICK' : B.length ? `${B.length} ${B.length > 1 ? 'PICKS' : 'PICK'}` : 'PICK THEM'}</i>` : B.length ? `<i>${B.length} ${B.length > 1 ? 'PICKS' : 'PICK'}</i>` : ''}</span>`; b.disabled = !watch; b.setAttribute('aria-pressed', watch && me.bet === s); });
    const wait = sim.people.filter(i => !F[i].past).length; $('#csay').textContent = in1 ? 'YOU\'RE UP' : 'WHO WINS IT? RIGHT IS WORTH A POINT'; $('#cgo').textContent = me?.past ? wait ? `WAITING FOR ${wait}` : 'HERE WE GO' : in1 ? 'I\'M READY' : 'READY'; $('#cgo').disabled = !!me?.past;
  }
}
