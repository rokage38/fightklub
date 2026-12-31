/* The computer in the platform fight. level: 0 easy, 1 normal, 2 hard */
import { NONE, STAGE } from './sim.js';
const SHARP = [{ think: 24, hit: .4, dodge: .06, big: .35 }, { think: 13, hit: .7, dodge: .25, big: .5 }, { think: 7, hit: .92, dodge: .55, big: .6 }];
export class Brain {
  constructor(i, level = 1) { this.i = i; this.S = SHARP[level]; this.plan = NONE(); this.wait = 0; this.r = i * 977 + 31; this.held = 0; }
  rnd() { this.r = (this.r * 48271) % 2147483647; return this.r / 2147483647; }
  think(s) {
    const f = s.f[this.i], u = NONE(), S = this.S, B = STAGE.bus; if (!f.lives || f.out) return u; /* a heavy one held back: longer when nobody is near, and all the way when his power is on */
    if (f.st === 'hit' && f.m.hold && !f.m.gone && this.load > 0) { this.load--; const n = Math.min(...s.f.filter(q => q !== f && q.lives && !q.out).map(q => Math.hypot(q.x - f.x, q.y - f.y)), 9); if (!(f.m.ch === 1 && n < 4.4)) { this.last = { H: 1 }; const q = s.f.filter(q => q !== f && q.lives && !q.out).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0]; return { ...u, H: 1, x: q ? Math.sign(q.x - f.x) * .5 : 0 }; } } if (f.st === 'special') return u;
    if (this.held) { this.held--; return { ...this.plan, x: this.plan.x }; }
    /* off the bus: nothing else matters until he is back on it */
    const off = f.x < B.x0 ? 1 : f.x > B.x1 ? -1 : 0;
    if (!f.on && off && (f.y < 1.2 || Math.abs(f.x) > 9)) {
      u.x = off; const deep = f.y < -.4 && f.vy < -1.5, far = Math.abs(f.x) - B.x1;
      if (deep || f.wall && f.y < -.1) { if (f.wall && f.walls || f.jumps) { if (f.wall || f.y < -1 - this.rnd() * 1.5 || far > 3) u.jump = 1; } else if (f.rise && f.y < -1.4) { u.H = 1; } else if (f.dodged && !f.dodge) { u.D = 1; u.y = 1; } }
      return this.press(u);
    }
    const foes = s.f.filter(q => q !== f && q.lives && !q.out); if (!foes.length) return u; let q = foes.reduce((a, b) => Math.hypot(b.x - f.x, b.y - f.y) < Math.hypot(a.x - f.x, a.y - f.y) ? b : a);
    const dx = q.x - f.x, dy = q.y - f.y, gap = Math.abs(dx), way = Math.sign(dx) || 1, o = s.orb;
    /* somebody is swinging at him */
    if (q.st === 'hit' && q.n < q.m.a.hit[0] && gap < 2 && Math.abs(dy) < 1.6 && !f.dodge && this.t !== q.m) { this.t = q.m; if (this.rnd() < S.dodge) { u.D = 1; u.x = this.rnd() < .5 ? way : 0; return this.press(u); } }
    if (this.wait-- > 0) { this.plan.L = this.plan.H = this.plan.jump = this.plan.D = 0; return this.edge(f, { ...this.plan }); }
    this.wait = S.think * (.6 + this.rnd() * .8) | 0;
    if (o && !f.pw && Math.abs(o.x - f.x) < gap + 1 && this.rnd() < .7) { u.x = Math.sign(o.x - f.x); if (o.y - f.y > 2 && Math.abs(o.x - f.x) < 1.5) u.jump = 1; }
    else if (q.inv > 20) u.x = gap < 3.5 ? -way : 0;
    else if (gap < 1.45 && Math.abs(dy) < 1.3) { if (this.rnd() < S.hit) { const r = this.rnd(), ripe = q.hurt > 70; if (f.on) { if (ripe && r < S.big) { u.H = 1; const w = this.rnd(); if (w < .55) u.x = way; else if (w < .75) u.y = -1; } else { u.L = 1; if (r < .35) { u.x = way * .5; } else if (r < .55) u.y = -1; else if (r < .75) u.x = way; } } else { u.L = 1; u.x = way * .5; if (dy < -.6) u.y = -1; } } }
    else if (gap < 1.4 && dy >= 1.3 && dy < 4) { if (f.on) u[this.rnd() < .5 && dy < 2 ? 'H' : 'jump'] = 1; else if (this.rnd() < .5) u.H = 1; else u.L = 1; }
    else if (gap < 1.2 && dy < -1.3) { if (f.on && f.on !== B) { u.y = -1; this.held = 6; } else if (!f.on && this.rnd() < S.hit * .6 && Math.abs(f.x) < B.x1) { u.y = -1; u.H = 1; } }
    else { u.x = way; if (gap < 3.4 && gap > 2.2 && f.on && this.rnd() < S.big * .4 && Math.abs(dy) < 1) u.H = 1; else if (dy > 1.6 && this.rnd() < .6 || this.rnd() < .08) u.jump = 1; else if (gap > 4 && !f.dodge && this.rnd() < .15) u.D = 1; }
    this.load = u.H && f.on ? f.pw > 60 && this.rnd() < S.big + .2 ? 70 : this.rnd() < S.big * .4 ? 6 + this.rnd() * 40 | 0 : 0 : 0; if (f.pw > 80 && f.on && !u.H && gap > 1.6 && gap < 6 && Math.abs(dy) < 1.2 && this.rnd() < S.big * .5) { u.jump = u.L = u.D = 0; u.H = 1; u.x = way; u.y = 0; this.load = 70; }
    this.plan = u; return this.edge(f, { ...u });
  }
  /* he doesn't follow anybody over the edge */
  edge(f, u) { const B = STAGE.bus, n = f.x + f.vx * .25; if (u.x > 0 && n > B.x1 - .4 || u.x < 0 && n < B.x0 + .4) { u.x = f.on ? 0 : -Math.sign(f.x); if (u.H && f.on) u.H = 0; } return this.press(u); }
  press(u) { const k = { ...u }; for (const b of ['jump', 'L', 'H', 'D']) if (k[b] && this.last?.[b]) k[b] = 0; this.last = k; return k; }
}
