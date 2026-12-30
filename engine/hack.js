/* For an ending that breaks into the game itself (world/fighters/aliab.js). The one he is fighting is deleted a block at a time, the bars and the clock come off the wall, the picture sticks and tears, everything is black and silent for a moment, and then it says who did it.
   All of it is worked out from which frame of the film it is, so skipping, a slow phone and the next round all come out right. The only thing it remembers is the last picture before it stuck.
   What it breaks are copies: the real bars are underneath the whole time (.film hides them), so there is nothing to mend afterwards.
   When there is a filmed part in front of it (drawn), it only starts once that is over.
   hack: { name: [from, to] his name and his bar go wrong, gone: [from, to] he is deleted, fall: the bars let go, stick: the picture stops, tear: it comes apart, dark: nothing at all, type: the words, back: the street again, say: the words, lines } */
import { NAMES } from './sim.js';
const $ = q => document.querySelector(q), cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const JUNK = '#%&/0?X<>[]!=+*', GRAPH = 420;
export class Hack {
  /* gl: the game's own canvas. snd: audio.js */
  constructor(gl, snd) {
    this.gl = gl; this.snd = snd; const d = this.box = document.createElement('div'); d.id = 'hack'; d.hidden = true; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<canvas></canvas><div class="hb"></div><div class="ht"><b></b><p></p></div>';
    $('#hud').after(d); this.cv = d.querySelector('canvas'); this.g = this.cv.getContext('2d'); this.bars = d.querySelector('.hb'); this.head = d.querySelector('b'); this.list = d.querySelector('p'); this.keep = document.createElement('canvas'); this.film = null;
  }
  /* copies of what is on the screen, each on its own so it can fall on its own. The outer ones only carry the names the page's styles go by */
  copy(film) {
    const hud = document.createElement('div'); hud.id = 'hud'; hud.className = 'on'; this.p = [];
    ['a', 'b'].forEach((s, i) => { const from = $(`#hud .side.${s}`), side = from.cloneNode(true), low = from.cloneNode(true); for (const q of ['.tag', '.mt', '.hits', '.read']) side.querySelector(q)?.remove(); for (const e of [...low.children]) if (!e.classList.contains('mt')) e.remove(); hud.append(side, low);
      this.p.push({ e: side.querySelector('.bar'), i, k: 'bar' }, { e: side.querySelector('.und'), i, k: 'und' }, { e: low.querySelector('.mt'), i, k: 'mt' }); if (i === film.v.i) { this.hp = side.querySelector('.bar i'); this.lag = side.querySelector('.bar b'); this.nm = side.querySelector('.nm'); } });
    const c = this.clock = $('#clock').cloneNode(true); hud.append(c); this.p.push({ e: c, i: 2, k: 'clock' }); this.time = c.textContent; this.bars.replaceChildren(hud); this.name = NAMES[film.v.id]; this.left = Math.max(.06, film.v.hp / 100);
  }
  start(film) {
    this.film = film; this.kept = false; this.was = ''; this.copy(film); this.box.hidden = false; document.body.classList.add('hacked'); const H = film.F.hack; this.head.textContent = '';
    this.rows = H.lines.map(([a, b]) => { const s = document.createElement('span'), i = document.createElement('i'), u = document.createElement('u'); i.textContent = a.replace('*', this.name); u.textContent = b.replace('*', NAMES[film.w.id]); s.append(i, u); return s; }); this.list.replaceChildren(...this.rows);
  }
  stop() { if (!this.film) return; const f = this.film; this.film = null; this.box.hidden = true; this.bars.replaceChildren(); document.body.classList.remove('hacked', 'blank'); f.k.cards.forEach(c => c.lose(0)); this.snd.cut(1); this.snd.hush(0); }
  /* before the picture is drawn: how much of him is left */
  before(film) {
    if (!film?.F.hack || film.reeling) { this.stop(); return; } if (this.film !== film) { this.stop(); this.start(film); }
    const H = film.F.hack, t = film.t, [a, b] = H.gone, k = cl((t - a) / (b - a)), c = film.k.cards[film.v.i]; c.lose(t < H.name[0] + 14 ? 0 : k >= 1 ? 1 : k > 0 ? .12 + k * .9 : .03 + .09 * rnd(t / 5 | 0), t / 4 | 0, film.k.art[film.v.id].ppm); if (k > .55) c.sh.visible = false; if (k >= 1) c.m.visible = false;
  }
  /* and once it is: what lies over it */
  after(film) {
    if (this.film !== film || !film) return; const H = film.F.hack, t = film.t, on = t < H.back, box = this.box; if (box.hidden === on) box.hidden = !on; document.body.classList.toggle('hacked', on); const blank = t >= H.name[0] && t < H.type; /* a button to skip the film would give it away */ document.body.classList.toggle('blank', blank); if (!on) return;
    this.wall(H, t); this.picture(H, t); this.words(H, t);
  }
  wall(H, t) {
    const dark = t >= H.dark; this.bars.hidden = t >= H.stick && this.kept && t >= H.tear || dark; if (this.bars.hidden) return;
    const [a, b] = H.name, k = cl((t - a) / (b - a)); if (k > 0) {
      const n = t / 5 | 0, gone = t >= H.gone[1]; this.nm.textContent = gone ? '' : [...this.name].map((c, i) => rnd(n * 3 + i * 7) < k * .85 ? JUNK[rnd(n + i * 13) * JUNK.length | 0] : c).join(''); const hp = gone ? 0 : k < 1 && rnd(n + 5) < .7 ? rnd(n * 2 + 1) : this.left * (1 - k); this.hp.style.transform = this.lag.style.transform = `scaleX(${hp})`;
      this.clock.textContent = t < H.gone[0] ? this.time : t < H.fall ? rnd(n) < .5 ? JUNK[rnd(n + 3) * JUNK.length | 0] + (rnd(n + 9) * 10 | 0) : String(rnd(n + 21) * 99 | 0) : '--';
    }
    /* each lets go at one end, hangs there swinging, and then the other end goes too */
    for (const q of this.p) {
      const at = H.fall + { bar: q.i === this.film.v.i ? 0 : 16, und: q.i === this.film.v.i ? 9 : 27, mt: q.i === this.film.v.i ? 22 : 36, clock: 32 }[q.k], u = t - at, e = q.e; if (u <= 0) { if (e.style.transition) e.style.transition = ''; continue; }
      const L = q.i === 0 ? 1 : -1, hang = q.k === 'bar' ? 34 : 0, v = Math.max(0, u - hang), y = .062 * v * v, skew = { bar: 14, mt: -14 }[q.k] || 0, turn = hang ? 38 * (1 - Math.exp(-u / 11) * Math.cos(u / 5.2)) + v * 1.1 : v * (q.k === 'clock' ? 1.7 : .8);
      e.style.transformOrigin = hang ? L > 0 ? '0 0' : '100% 0' : '50% 50%'; e.style.transform = `translateY(${y}vh) rotate(${L * turn}deg) skewX(${L * skew}deg)`;
    }
  }
  /* the picture itself: torn into strips that slide, the colours coming apart. Before it sticks only now and then, and never the whole screen at once */
  picture(H, t) {
    const cv = this.cv, g = this.g, src = this.gl, dark = t >= H.dark, n = t / 4 | 0, early = t >= H.name[0] && t < H.stick, hit = early && rnd(n * 1.7) < (t < H.gone[1] ? .34 : .1), stuck = t >= H.stick && !dark; cv.hidden = !(hit || stuck || dark); if (cv.hidden) return;
    const W = Math.min(1280, src.clientWidth || innerWidth), h = Math.round(W * innerHeight / innerWidth); if (cv.width !== W || cv.height !== h) { cv.width = W; cv.height = h; this.was = ''; } if (dark) { if (this.was !== 'dark') { this.was = 'dark'; g.fillStyle = '#000'; g.fillRect(0, 0, W, h); } return; }
    let from = src; if (stuck) { const K = this.keep; if (!this.kept) { this.kept = true; K.width = W; K.height = h; K.getContext('2d').drawImage(src, 0, 0, W, h); } from = K; if (t < H.tear) { if (this.was !== 'still') { this.was = 'still'; g.drawImage(K, 0, 0); } return; } }
    const key = (stuck ? 's' : 'e') + n; if (key === this.was) return; this.was = key; const k = stuck ? cl((t - H.tear) / (H.dark - H.tear)) : 0; if (stuck) g.drawImage(from, 0, 0, W, h); else g.clearRect(0, 0, W, h); const N = stuck ? 5 + k * 26 | 0 : 3, sw = from === src ? src.width : W, sh = from === src ? src.height : h;
    for (let i = 0; i < N; i++) { const y = rnd(n * 9.1 + i) * h | 0, H1 = Math.max(3, rnd(n + i * 5.3) * h * (stuck ? .05 + k * .12 : .035)) | 0, dx = (rnd(n * 3.3 + i * 2.1) - .5) * W * (stuck ? .08 + k * .6 : .09); g.drawImage(from, 0, y / h * sh, sw, H1 / h * sh, dx, y, W, H1); if (i % 3 === 0) { g.globalCompositeOperation = 'screen'; g.fillStyle = i % 2 ? '#ff2bd655' : '#22f0ff4d'; g.fillRect(dx, y, W, H1); g.globalCompositeOperation = 'source-over'; } }
    /* pieces of it that never came back */
    if (stuck) { g.fillStyle = '#000'; for (let i = 0; i < k * k * GRAPH; i++) g.fillRect((rnd(i * 1.31) * 24 | 0) / 24 * W, (rnd(i * 2.77 + 4) * 14 | 0) / 14 * h, W / 24 + 1, h / 14 + 1); }
  }
  words(H, t) {
    const T = t - H.type, on = t >= H.type - 46; this.box.classList.toggle('w', on); if (!on) return; const s = H.say, n = cl(T / 1.9 | 0, 0, s.length), blink = (t / 16 | 0) % 2 || T > 0 && n < s.length; this.head.textContent = s.slice(0, n); this.head.classList.toggle('on', !!blink);
    const first = s.length * 1.9 + 16; this.rows.forEach((r, i) => { const u = T - first - i * 15; r.className = u < 0 ? '' : u < 9 ? 'x' : 'x y'; });
  }
}
