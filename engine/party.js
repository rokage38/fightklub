/* A Rumble with friends: who has one open, getting into it, who is who, and starting everybody together. Whoever opens it is the host and plays the real one (many.js); each of the others has a line of their own to him (link.js).
   It is found through the lobby (here.js): the host says every couple of seconds that his is open, and anybody who presses JOIN is given the code of a room for the two of them. */
import { Link } from './link.js';
import { code } from './meet.js';
import { Guest, Host } from './many.js';
import { CAST } from './lobby.js';
import { NAMES } from './sim.js';
const BUILD = document.querySelector('meta[name=build]')?.content || 'dev', MOST = 8, SLOWEST = 60000, wait = ms => new Promise(r => setTimeout(r, ms)), mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export class Party {
  /* ring: the Rumble on the screen (ring.js). here(): the lobby. show(): something on the panel has changed */
  constructor(ring, here, show) { Object.assign(this, { ring, here, show, role: '', near: null, men: [], points: {} }); setInterval(() => this.call(), 2000); setInterval(() => this.behind(), 250); addEventListener('pagehide', () => this.quit()); }
  get host() { return this.role === 'host'; }
  get on() { return !!this.role; }
  /* somebody else's, if there is one */
  get seen() { return this.near && Date.now() - this.near.at < 7000 ? this.near : null; }
  get name() { return NAMES[this.role === 'guest' ? this.boss : this.near?.who] || 'SOMEBODY'; }
  call() { if (this.host) this.here()?.say('rum', { n: this.men.length, face: this.mine.who }); this.show(); }
  /* what is said in the lobby about it */
  hear(m) {
    const me = this.here()?.id; if (m.t === 'rum') { if (!this.host) { this.near = { id: m.id, who: String(m.face), n: m.n | 0, at: Date.now() }; /* there are eight of them to fetch, so it starts before he has even pressed JOIN */ this.ahead([String(m.face), ...CAST]); this.show(); } return; }
    if (m.to !== me) return; if (m.t === 'rjoin' && this.host) this.let(m.id); else if (m.t === 'rcode' && this.role === 'guest' && !this.link) this.follow(m.code); else if (m.t === 'rfull' && this.role === 'guest') this.quit('It\'s full. Eight is the most.');
  }
  /* ---- whoever opens it ---- */
  open(who) { if (this.seen) { this.join(); return; } this.role = 'host'; this.word = ''; this.men = [{ k: 0, who, on: true, ready: true }]; this.next = 1; this.spare = mix(CAST); this.points = {}; this.champ = undefined; this.here()?.set(true); this.call(); }
  let(id) {
    let m = this.men.find(q => q.id === id); if (!m) { if (this.men.length >= MOST) { this.here().say('rfull', { to: id }); return; } m = { k: this.next++, id, who: '', on: false, code: code() }; this.men.push(m); const l = m.link = new Link({ state() {}, open: () => { m.on = true; this.room(); }, lost: () => { m.on = m.ready = false; this.room(); }, say: q => this.said(m, q), quick: b => { if (this.net && m.at !== undefined) this.net.take(m.at, b); } }); l.open(m.code); setTimeout(() => { if (!m.who && this.men.includes(m)) this.drop(m); }, 45000); }
    this.here().say('rcode', { to: id, code: m.code });
  }
  drop(m) { this.men = this.men.filter(q => q !== m); m.link?.close(); this.room(); }
  free(who, m) { return CAST.includes(who) && !this.men.some(q => q !== m && q.who === who); }
  said(m, q) {
    if (q.m === 'hello') { if (q.v !== BUILD) { m.link.send({ m: 'old' }); return; } if (!m.who) m.who = this.free(q.who, m) ? q.who : CAST.find(w => this.free(w, m)); this.room(); if (this.line && this.line.keys.includes(m.k)) m.link.send(this.lineFor(m)); }
    else if (q.m === 'face') { if (this.free(q.who, m)) m.who = q.who; this.room(); } else if (q.m === 'load') { m.load = q.p; if (q.p >= 100 && q.n === this.line?.n) this.seat(m); this.show(); } else if (q.m === 'bye') this.drop(m);
  }
  get fill() { return this.spare.filter(w => !this.men.some(q => q.who === w)).slice(0, Math.max(0, MOST - this.men.filter(q => q.who).length)); }
  /* everybody's list, to everybody */
  room() { if (!this.host) return; const men = this.men.filter(q => q.who).map(({ k, who }) => ({ k, who })); for (const m of this.men) if (m.on) m.link?.send({ m: 'room', men, you: m.k, fill: this.fill, busy: !!this.net }); this.show(); this.ahead([...men.map(q => q.who), ...this.fill]); }
  lineFor(m) { return { ...this.line, keys: undefined, m: 'line', me: this.line.keys.indexOf(m.k) }; }
  /* off they go. The next time the ones who came in last go first, so nobody always has to wait */
  start() {
    if (!this.host || this.ring.loading) return; const men = this.men.filter(q => q.who && (q.on || !q.k)); if (this.line) men.reverse(); this.men = [...men, ...this.men.filter(q => !men.includes(q))]; for (const m of men) { m.at = undefined; m.ready = !m.k; m.load = 0; }
    this.line = { n: (this.line?.n || 0) + 1, line: [...men.map(q => q.who), ...this.fill], people: men.map((_, i) => i), keys: men.map(q => q.k), seed: Math.random() * 1e9 | 0, place: this.ring.G.opt.place, king: men.find(q => q.k === this.champ)?.who || '' }; for (const m of men) if (m.k) m.link.send(this.lineFor(m)); this.net = null; this.play({ ...this.line, me: this.line.keys.indexOf(0) });
  }
  seat(m) { m.ready = true; const at = this.line.keys.indexOf(m.k); if (this.net && at >= 0 && m.at === undefined) { this.net.seat(at, b => m.link.fast(b)); m.at = at; } this.show(); }
  /* ---- whoever joins ---- */
  async join() {
    const q = this.seen; if (!q || this.on) return; this.role = 'guest'; this.boss = q.who; this.men = []; this.word = 'GETTING YOU IN'; this.here()?.set(true); this.show(); for (let i = 0; this.role === 'guest' && !this.link && i < 12; i++) { this.here().say('rjoin', { to: q.id }); await wait(2000); } if (this.role === 'guest' && !this.link) this.quit('That didn\'t work. Try again.');
  }
  follow(c) {
    const S = { calling: 'CONNECTING', round: 'THE QUICK WAY IS BLOCKED. GOING ANOTHER WAY', blocked: 'COULDN\'T CONNECT. TRY WIFI OR PHONE DATA INSTEAD', down: 'NO CONNECTION. TRY WIFI OR PHONE DATA INSTEAD' }, l = this.link = new Link({ state: s => { if (S[s] && !this.net) { this.word = S[s]; this.show(); } }, open: () => { this.word = ''; l.send({ m: 'hello', v: BUILD, who: this.ring.who() }); if (this.done) l.send({ m: 'load', p: 100, n: this.done }); this.show(); }, lost: () => { this.word = 'LOST THEM. TRYING AGAIN'; this.show(); }, say: m => this.told(m), quick: b => this.net?.take(b) }); l.join(c);
  }
  told(m) {
    if (m.m === 'room') { this.men = m.men; this.you = m.you; this.fills = m.fill; this.word = ''; this.boss = m.men.find(q => !q.k)?.who || this.boss; this.busy = m.busy; this.show(); this.ahead([...m.men.map(q => q.who), ...m.fill]); }
    else if (m.m === 'line') { if (m.n !== this.game) { this.game = m.n; this.done = 0; this.net = null; this.play(m); } } else if (m.m === 'end') { this.score = m.score; this.ring.scores(); } else if (m.m === 'back') this.ring.away(); else if (m.m === 'bye') this.quit(`${this.name} STOPPED THE RUMBLE`);
    else if (m.m === 'old') { if (sessionStorage.fkr === BUILD) this.quit('You have a different version. Close the game and open it again.'); else { sessionStorage.fkr = BUILD; location.reload(); } }
  }
  /* ---- both ---- */
  face(who) { if (this.host) { if (this.free(who, this.men.find(q => !q.k))) { this.men.find(q => !q.k).who = who; this.room(); } } else this.link?.send({ m: 'face', who }); }
  get mine() { return this.men.find(q => q.k === (this.host ? 0 : this.you)); }
  /* pictures are fetched while everybody is still picking, so there is less to wait for */
  async ahead(ids) { this.got ||= new Set(); for (const id of ids) { if (this.got.has(id) || this.net) continue; this.got.add(id); try { const b = this.ring.G.base, j = await (await fetch(new URL(`${id}.json`, b))).json(); for (let k = 0; k < j.sheets; k++) await (await fetch(new URL(`s/${id}-${k}.webp`, b))).blob(); } catch { this.got.delete(id); } } }
  async play(l) {
    this.score = null; this.king = l.king || ''; const step = p => { if (!this.host && p !== this.said1) { this.said1 = p; this.link?.send({ m: 'load', p: Math.min(99, p), n: l.n }); } }, ok = await this.ring.net1(l, step).catch(e => { console.warn(e); return null; }); if (!this.on || this.game !== l.n && !this.host || this.host && this.line?.n !== l.n) return;
    if (!ok) { this.word = 'That didn\'t load. Check your connection.'; this.ring.away(); return; } const { sim, brains, hear, make } = ok;
    if (this.host) { const t0 = Date.now(); while (this.host && this.line?.n === l.n && Date.now() - t0 < SLOWEST && this.men.some(q => l.keys.includes(q.k) && q.on && !q.ready)) { this.ring.waiting(this.men.filter(q => l.keys.includes(q.k) && q.on && !q.ready).map(q => `${NAMES[q.who]} ${q.load || 0}%`)); await wait(200); } if (!this.host || this.line?.n !== l.n) return; this.net = new Host(sim, { me: l.me, brains, n: l.n, hear }); for (const m of this.men) if (m.k && m.ready) this.seat(m); }
    else { this.net = new Guest(sim, { me: l.me, all: l.line.length, n: l.n, hear, again: make, send: (b, f) => this.link?.fast(b, f) }); this.done = l.n; this.link?.send({ m: 'load', p: 100, n: l.n }); } this.ring.begin();
  }
  /* it is over: a point for everybody you threw out, and three for being the last one. Whoever won the last one wears the crown, and is worth two more */
  over(sim) { if (!this.host) return; this.line.keys.forEach((k, i) => { const f = sim.f[i]; if (f) this.points[k] = (this.points[k] || 0) + f.outs + (sim.win === i ? 3 : 0) + (sim.f.some(g => g.id === this.king && g.out && g.from === i && g !== f) ? 2 : 0); }); this.champ = this.line.keys[sim.win]; this.score = this.men.filter(q => q.who).map(q => [q.who, this.points[q.k] || 0]).sort((a, b) => b[1] - a[1]); for (const m of this.men) if (m.on && m.k) m.link.send({ m: 'end', score: this.score }); this.ring.scores(); }
  /* back to picking, together */
  back() { if (this.host) for (const m of this.men) if (m.k && m.on) m.link.send({ m: 'back' }); this.net = null; this.done = 0; if (this.host) this.room(); }
  quit(word = '') {
    if (!this.on) return; const ls = this.host ? this.men.map(m => m.link) : [this.link]; for (const l of ls) l?.send({ m: 'bye' }); setTimeout(() => ls.forEach(l => l?.close()), 400); this.role = ''; this.link = null; this.net = null; this.line = null; this.game = this.done = 0; this.men = []; this.near = null; this.word = word; this.here()?.set(false); this.ring.gone(word); this.show();
  }
  /* the host has gone to another window for a moment, where the page gets no pictures to draw: it goes on without them, or everybody would stop */
  behind() { const now = performance.now(), n = Math.min(120, (now - (this.tick || now)) * .06 | 0); this.tick = now; if (document.hidden && this.host && this.net) for (let i = 0; i < n; i++) this.net.step(() => this.ring.nothing()); }
}
