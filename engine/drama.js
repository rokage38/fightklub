/* What makes a big moment big: his own world opening round them (worlds.js), the black and white instant of a blow (impact.js), his eyes across the screen, and the camera going in low under him.
   Only for the eye: it reads the match and changes nothing in it. */
import * as THREE from 'three';
import { Worlds } from './worlds.js';
import { Impact } from './impact.js';
import { WORLDS, ENDS } from '../world/worlds.js';
const HOLD = 46, HERO = 37, PLAIN = new THREE.Color(.42, .66, 1), ART = new URL('../img/', import.meta.url);
export class Drama {
  /* k: gl, scene, cam, cards, wide (how fine the skies are painted), Z, arena() what a world hides, plain() the light of the street, near(f) whether it matters to whoever is looking, tall() how much further off a narrow screen looks from, rails(on) */
  constructor(k) { this.k = k; this.worlds = new Worlds(k.gl, k.scene, k.cam, k.wide); this.impact = new Impact(k.scene, k.cam); this.last = null; this.hero = null; this.el = document.querySelector('#eyes'); this.c = new THREE.Color(); this.lit = false; }
  /* before the bell, so nothing is painted in the middle of a round */
  warm(ids) { for (const id of ids) if (WORLDS[id]) { this.worlds.paint(id); this.worlds.fetch(id); new Image().src = new URL(`eyes-${id}.webp`, ART).href; } }
  get on() { return this.worlds.open > 0; }
  /* whose world it is just now */
  whose(sim, dt) {
    if (!sim) return ''; if (sim.phase === 'finish' && sim.win >= 0 && sim.f[sim.win]) return (this.last = { f: sim.f[sim.win], t: HOLD }).f.id;
    let best = null; for (const f of sim.men()) if (!f.out && f.sp && this.k.near(f)) best = f; if (best) { this.last = { f: best, t: HOLD }; return best.id; }
    if (this.last && (this.last.t -= dt) > 0) return this.last.f.id; this.last = null;
    for (const f of sim.men()) if (!f.out && f.pow > 0 && this.k.near(f) && (!best || f.pow > best.pow)) best = f; this.at = best || this.at; return best ? best.id : '';
  }
  /* his eyes, across the screen. d: which way he is looking */
  look(f, d, colour) { const e = this.el, i = e.firstElementChild; if (!WORLDS[f.id]) return; i.style.backgroundImage = `url(${new URL(`eyes-${f.id}.webp`, ART).href})`; e.style.setProperty('--k', colour); e.className = ''; void e.offsetWidth; e.className = d > 0 ? 'go' : 'go l'; }
  /* the camera goes in low under him for as long as the pose lasts */
  rise(f) { this.hero = { f, t: 0 }; }
  shot(cam, aim, dt, tall, Z) {
    const h = this.hero; if (!h) return false; h.t += dt; if (h.t > HERO) { this.hero = null; return false; } const { f } = h, q = h.t / HERO, far = 2.35 * Math.min(tall, 1.75) - q * .3;
    cam.up.set(-.13 * f.d, 1, 0).normalize(); cam.position.set(f.x + f.d * (.75 - q * .15), .55, Z + far); aim.set(f.x + f.d * .16, this.k.high(f) * .8, Z); cam.lookAt(aim); return true;
  }
  hit(x, y, z) { return this.impact.hit(x, y, z); }
  ring(x, z, k) { if (this.on) this.worlds.ring(x, z, k); }
  /* the fight goes on where the film ended (ENDS in world/worlds.js). True from the first picture after the film, before anybody is put in their place */
  ends(film) { const k = film.F.place, W = this.worlds; if (film.reeling) return false; if (!k || !W.has(k)) { if (this.stay) { this.stay = null; this.soil(); } return false; } if (this.film !== film) { this.film = film; this.stay = { k, x: film.at(film.F.mid || 0), d: film.d }; W.stand(k, this.stay.x, film.d, this.k.Z, this.k.tall()); W.behind(film.F.locked ? film.v.id : ''); this.k.rails(false); this.soil(ENDS[k]); } return true; }
  soil(P) { this.k.ground(P?.rock, P?.soil); }
  /* the next round is there as well, and the next match is back in the street */
  next(same) { this.film = null; if (!same) this.stay = null; if (!this.stay) { if (this.worlds.place) { this.worlds.place = null; this.worlds.off(); this.soil(); } return; } this.worlds.stand(this.stay.k, 0, this.stay.d, this.k.Z, this.k.tall()); this.worlds.behind(''); }
  /* after the camera and the men have been placed */
  update(dt, time, sim, film) {
    const { arena, Z } = this.k, W = this.worlds; if (this.stay && (!sim || sim.rumble)) { this.stay = null; this.soil(); } if (this.stay && !film?.reeling) { if (film) { this.impact.off(); this.hero = null; } else this.impact.update(dt); this.last = null; W.hold(dt, time, arena); this.light(W.now); return; }
    if (!sim || film) { if (this.on) W.off(); this.impact.off(); this.hero = null; this.last = null; if (this.lit) this.light(null); return; }
    const id = this.whose(sim, dt), f = sim.men().find(q => q.id === id) || sim.f[0]; W.update(dt, time, id, f.x, Z, arena); const now = W.open > .45 ? W.now : null; if (now || this.lit) this.light(now); this.impact.update(dt);
  }
  light(now) {
    const { cards } = this.k, plain = this.k.plain(); this.lit = !!now; this.wet = !!now && this.worlds.full && now.wet > 0; this.c.set(now ? now.tint : plain);
    for (const c of cards) { if (!c) continue; c.mat.color.copy(this.c); const u = c.mat.userData; u.rimc.value.copy(now ? new THREE.Color(now.rim) : PLAIN); u.rim.value = now ? .85 * Math.sign(now.sun[0] || 1) * (c.m.matrixAutoUpdate && c.m.scale.x < 0 ? -1 : 1) : 0; c.mirror(this.wet); }
  }
}
