/* A Rumble with friends: who has one open, getting into it, who is who, and starting everybody together. Whoever opens it is the host and plays the real one (many.js); each of the others has a line of their own to him (link.js).
   If the host drops out, the one who has been in longest takes it over from the last thing everybody saw, and the others come across to them.
   It is found through the lobby (here.js): the host says every couple of seconds that his is open, and anybody who presses JOIN is given the code of a room for the two of them. */
import { Link } from './link.js';
import { code, word } from './meet.js';
import { Guest, Host } from './many.js';
import { CAST } from './lobby.js';
import { NAMES } from './sim.js';
import { fillTo, halves, line, split, tidy } from './rules.js';
import { PLACES } from '../world/world.js';
/* DEAD: how long somebody who has dropped out keeps their place. device: the same after the page has been loaded again, so whoever comes back is known to be the same man */
const DEAD = 20000, device = () => { try { return localStorage.fkdev ||= word(); } catch { return word(); } }, DEV = device();
const BUILD = document.querySelector('meta[name=build]')?.content || 'dev', MOST = 8, QUIET = 4500, SLOWEST = 60000, wait = ms => new Promise(r => setTimeout(r, ms)), mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export class Party {
  /* ring: the Rumble on the screen (ring.js). here(): the lobby. show(): something on the panel has changed */
  constructor(ring, here, show) { Object.assign(this, { ring, here, show, role: '', near: null, men: [], points: {} }); setInterval(() => this.call(), 2000); setInterval(() => this.beat(), 50); setInterval(() => { this.watch(); this.sweep(); this.behind(); }, 250); addEventListener('pagehide', () => this.quit()); }
  get host() { return this.role === 'host'; }
  get on() { return !!this.role; }
  /* somebody else's, if there is one */
  get seen() { return this.near && Date.now() - this.near.at < 7000 ? this.near : null; }
  get name() { return NAMES[this.role === 'guest' ? this.boss : this.near?.who] || 'SOMEBODY'; }
  call() { if (this.host) this.here()?.say('rum', { n: this.men.length, face: this.mine.who, of: this.of, k: this.wasK, live: this.kept }); this.show(); }
  /* host: is anybody really still here. A page that has been asleep thinks they all are, so that only counts from what it has heard since */
  get kept() { this.nap(); const t = performance.now(), from = Math.max(this.woke || 0, t - 5000); return t > (this.woke || 0) && this.men.some(m => m.k && m.on && m.link?.live && m.link.heard > from); }
  /* has this page been asleep just now */
  nap() { const now = Date.now(), slept = now - (this.eye || now) > 1500; this.eye = now; if (slept) this.woke = performance.now() + 1500; return slept; }
  /* ---- the street everybody waits in (yard.js) ---- */
  /* where everybody is, twenty times a second. The host hands round what he has been told, to whoever is not in a fight */
  beat() {
    const Y = this.ring.yard, me = Y?.on ? Y.say1() : null; if (this.role === 'guest') { if (me && this.link?.live) this.link.fast(Uint8Array.of(4, ...me).buffer); return; } if (!this.host) return; const now = performance.now(), all = []; if (me) all.push([0, me]); for (const m of this.men) if (m.k && m.on && m.rec && now - m.recT < 2500) all.push([m.k, m.rec]);
    for (const m of this.men) if (m.k && m.on && m.at === undefined && m.link?.live) { const b = [4]; for (const [k, r] of all) if (k !== m.k) b.push(...r); if (b.length > 1) m.link.fast(Uint8Array.from(b).buffer); }
  }
  around(m, b) { if (b.byteLength < 14) return; m.rec = new Uint8Array(b, 1, 13); m.recT = performance.now(); this.ring.yard?.take(b); }
  /* something one of them did, to all the others */
  yell(e, from) { if (this.host) { for (const m of this.men) if (m.k && m !== from && m.on && m.at === undefined) m.link?.send({ m: 'y', e }); } else this.link?.send({ m: 'y', e }); }
  up() { const m = this.mine; if (!m) return; m.up = m.up ? 0 : 1; if (this.host) this.room(); else this.link?.send({ m: 'up', on: m.up }); this.show(); }
  /* what everybody has on (rating.js): each of them says it for all his fighters, and the host puts the right one in the line-up */
  kitted() { if (this.role === 'guest') this.link?.send({ m: 'kits', l: this.ring.G.locker.r.kits }); }
  /* once it is over: who wants to go again. Whoever hosts it says when */
  vote() { const m = this.mine; if (!m || this.host || m.v) return; m.v = 1; this.link?.send({ m: 'vote', on: 1 }); this.show(); }
  /* what is said in the lobby about it */
  hear(m) {
    const me = this.here()?.id; if (m.t === 'rum') { if (this.other(m)) return; if (this.host) { this.merge(m); return; } if (this.seen && this.near.id !== m.id && (m.n | 0) <= this.near.n) return; { this.near = { id: m.id, who: String(m.face), n: m.n | 0, at: Date.now() }; /* there are eight of them to fetch, so it starts before he has even pressed JOIN */ this.ahead([String(m.face), ...CAST]); this.show(); } return; }
    if (m.to !== me) return; if (m.t === 'rjoin' && this.host) this.let(m.id, m.k, m.dev); else if (m.t === 'rcode' && this.role === 'guest' && !this.link) this.follow(m.code); else if (m.t === 'rfull' && this.role === 'guest') this.quit('It\'s full. Eight is the most.');
  }
  /* ---- whoever opens it ---- */
  open(who) { if (this.seen) { this.join(); return; } this.role = 'host'; this.word = ''; this.of = this.wasK = undefined; this.faces = {}; this.men = [{ k: 0, who, on: true, ready: true }]; this.next = 1; this.was1 = {}; this.spare = mix(CAST); this.points = {}; this.champ = undefined; this.here()?.set(true); this.call(); }
  /* two of them pressed PLAY WITH FRIENDS at the same moment. Whoever has nobody in yet goes over to the other one */
  merge(m) { if (this.men.length > 1 || this.net || this.line || this.ring.loading || !((m.n | 0) > 1 || m.id < this.here()?.id)) return; const w = { id: m.id, who: String(m.face), n: m.n | 0, at: Date.now() }; this.quit(); this.near = w; this.ring.choose(); this.join(); }
  /* somebody whose phone has died or who has shut the game without a word: they don't keep a place, a face or everybody waiting. In the middle of a Rumble the computer plays them, and they can still come back to it */
  sweep() { if (!this.host) return; const now = Date.now(), on = this.going && !this.done1; for (const m of [...this.men]) { if (!m.k || m.on || !m.who) { m.off = 0; continue; } m.off ||= now; if (now - m.off > DEAD && !(on && this.line?.keys.includes(m.k))) this.drop(m); } }
  /* k: who they were with the last host, or before their line went. dev: which phone it is */
  let(id, k, dev) {
    let m = this.men.find(q => q.id === id); if (!m && this.men.length >= MOST) { const g = this.men.find(q => q.k && dev && q.dev === dev) || this.men.find(q => q.k && q.who && !q.on); if (g) { if (g.dev === dev) k = g.k, this.faces[k] = g.who; this.drop(g); } } if (!m && k && this.men.some(q => q.k === k)) k = 0; if (!m) { if (this.men.length >= MOST) { this.here().say('rfull', { to: id }); return; } m = { k: k || this.next++, id, who: '', on: false, code: code() }; this.men.push(m); const l = m.link = new Link({ state() {}, open: () => { m.on = true; this.room(); }, lost: () => { m.on = m.ready = false; this.room(); }, say: q => this.said(m, q), quick: b => { if (new Uint8Array(b)[0] === 4) this.around(m, b); else if (this.net && m.at !== undefined) this.net.take(m.at, b); } }); l.open(m.code); setTimeout(() => { if (!m.who && this.men.includes(m)) this.drop(m); }, 45000); }
    this.here().say('rcode', { to: id, code: m.code });
  }
  drop(m) { this.men = this.men.filter(q => q !== m); m.link?.close(); this.room(); }
  free(who, m) { return CAST.includes(who) && !this.men.some(q => q !== m && q.who === who); }
  said(m, q) {
    if (q.m === 'stale') { this.word = 'THERE IS A NEW VERSION. TAP UPDATE, SO THE OTHERS CAN GET IN'; this.show(); dispatchEvent(new Event('oldgame')); return; } if (q.m === 'hello') { if (q.v !== BUILD) { m.link.send({ m: 'old' }); return; } if (Array.isArray(q.kits)) m.kits = q.kits; this.same(m, q.dev); if (!m.who) { const w = this.faces[m.k]; m.who = w && this.free(w, m) ? w : this.free(q.who, m) ? q.who : CAST.find(w => this.free(w, m)); } this.room(); /* only one that is still going: a line that dropped while they were back in the street must not put anybody into the last one */ if (this.going && this.line.keys.includes(m.k) && (q.n === this.line.n || !this.done1)) m.link.send(this.lineFor(m)); else if (q.n) m.link.send({ m: 'back' }); }
    else if (q.m === 'kits') { if (Array.isArray(q.l)) m.kits = q.l; } else if (q.m === 'face') { if (this.free(q.who, m)) m.who = q.who; this.room(); } else if (q.m === 'y') { this.ring.yard?.got(q.e); this.yell(q.e, m); } else if (q.m === 'vote') { m.v = q.on ? 1 : 0; this.room(); } else if (q.m === 'up') { m.up = q.on ? 1 : 0; this.room(); } else if (q.m === 'load') { m.load = q.p; if (q.p >= 100 && q.n === this.line?.n) this.seat(m); this.show(); } else if (q.m === 'bye') { /* loading the page again says this as well */ if (m.dev && m.who) (this.was1 ||= {})[m.dev] = { k: m.k, who: m.who }; this.drop(m); }
  }
  /* the same phone as somebody who is in already: that is him coming back, before anybody noticed he had gone. He gets his place, his face and his points back, and the fight he was in */
  same(m, dev) { if (!dev) return; m.dev = dev; const g = this.men.find(q => q !== m && q.k && q.dev === dev), w = this.was1?.[dev]; if (!g) { if (w && !m.who && !this.men.some(q => q !== m && q.k === w.k)) { m.k = w.k; if (this.free(w.who, m)) m.who = w.who; } return; } m.k = g.k; m.who = g.who; this.men = this.men.filter(q => q !== m).map(q => q === g ? m : q); g.link?.send({ m: 'twice' }); setTimeout(() => g.link?.close(), 400); }
  /* the one on the screen has been won already */
  get done1() { return !!this.net && this.net.sim.ended; }
  get fill() { return this.spare.filter(w => !this.men.some(q => q.who === w)).slice(0, fillTo(this.rules, this.men.filter(q => q.who).length)); }
  /* how it is set up: the host's own choice, or what he has told us */
  get rules() { return this.role === 'guest' ? this.rules1 || tidy() : tidy(this.ring.G.opt.rules); }
  said2() { return this.on ? line(this.rules) : ''; }
  /* which side somebody is on as things stand now, for the street. -1: there are no sides */
  team(who, x) { const r = this.rules; return halves(r) ? x < 0 ? 0 : 1 : r.mode !== 'rumble' || r.teams !== 'pairs' ? -1 : this.men.filter(q => q.who).findIndex(q => q.who === who) >> 1; }
  /* everybody's list, to everybody */
  room() { if (!this.host) return; const men = this.men.filter(q => q.who).map(({ k, who, up, v, on }) => ({ k, who, up: up || 0, v: v || 0, gone: on ? 0 : 1 })); for (const m of this.men) if (m.on) m.link?.send({ m: 'room', men, you: m.k, fill: this.fill, rules: this.rules, place: this.ring.G.opt.place, busy: !!this.net, points: this.points, champ: this.champ }); this.show(); this.ahead([...men.map(q => q.who), ...this.fill]); }
  lineFor(m) { return { ...this.line, m: 'line', me: this.line.keys.indexOf(m.k) }; }
  /* off they go. The next time the ones who came in last go first, so nobody always has to wait */
  start() {
    if (!this.host || this.ring.loading) return; const men = this.men.filter(q => q.who && (q.on || !q.k)), r = this.rules, pair = new Map(men.map((q, i) => [q, i >> 1])); if (this.line) men.reverse(); this.men = [...men, ...this.men.filter(q => !men.includes(q))]; for (const m of men) { m.at = undefined; m.ready = !m.k; m.load = m.up = m.v = 0; }
    const rest = this.fill, all = men.length + rest.length, S = r.mode === 'rumble' && r.teams === 'pairs' ? [...men.map(q => pair.get(q)), ...rest.map((_, i) => men.length + i >> 1)] : split(r, men.map((q, i) => this.ring.yard?.where(q.who) ?? (i % 2 ? 1 : -1)), all), place = r.place === 'any' ? PLACES[Math.random() * PLACES.length | 0].id : this.ring.G.opt.place;
    this.line = { n: (this.line?.n || 0) + 1, line: [...men.map(q => q.who), ...rest], rules: r, sides: S, people: men.map((_, i) => i), keys: men.map(q => q.k), kits: men.map(q => q.k ? q.kits?.find(k => k?.id === q.who) : this.ring.G.locker.kit(q.who)).filter(Boolean), seed: Math.random() * 1e9 | 0, place, king: men.find(q => q.k === this.champ)?.who || '' }; for (const m of men) if (m.k) m.link.send(this.lineFor(m)); this.net = null; this.going = 1; this.play({ ...this.line, me: this.line.keys.indexOf(0) });
  }
  seat(m) { m.ready = true; const at = this.line.keys.indexOf(m.k); if (this.net && at >= 0 && m.at === undefined) { this.net.seat(at, b => m.link.fast(b)); m.at = at; } this.show(); }
  /* ---- whoever joins ---- */
  async join() {
    const q = this.seen; if (!q || this.on) return; this.role = 'guest'; this.boss = q.who; this.bossId = q.id; this.bossAt = Date.now(); this.you = undefined; this.lost = 0; this.men = []; this.word = 'GETTING YOU IN'; this.here()?.set(true); this.show(); for (let i = 0; this.role === 'guest' && !this.link && i < 12; i++) { this.here().say('rjoin', { to: q.id, dev: DEV }); await wait(2000); } if (this.role === 'guest' && !this.link) this.quit('That didn\'t work. Try again.');
  }
  follow(c) {
    const S = { calling: 'CONNECTING', round: 'THE QUICK WAY IS BLOCKED. GOING ANOTHER WAY', blocked: 'COULDN\'T CONNECT. TRY WIFI OR PHONE DATA INSTEAD', down: 'NO CONNECTION. TRY WIFI OR PHONE DATA INSTEAD' }, l = this.link = new Link({ state: s => { if (S[s] && !this.net) { this.word = S[s]; this.show(); } }, open: () => { if (l !== this.link) return; this.word = ''; this.lost = 0; l.send({ m: 'hello', v: BUILD, who: this.mine?.who || this.ring.who(), n: this.game, dev: DEV, kits: this.ring.G.locker.r.kits }); if (this.done && !this.moved) l.send({ m: 'load', p: 100, n: this.done }); this.show(); }, lost: () => { if (l !== this.link) return; this.lost = Date.now(); this.word = 'LOST THEM. TRYING AGAIN'; this.show(); }, say: m => { if (l === this.link) this.told(m); }, quick: b => { if (l !== this.link) return; if (new Uint8Array(b)[0] === 4) this.ring.yard?.take(b); else if (!this.moved) this.net?.take(b); } }); l.join(c);
  }
  told(m) {
    if (m.m === 'y') this.ring.yard?.got(m.e); else if (m.m === 'room') { this.men = m.men; this.you = m.you; this.fills = m.fill; this.word = ''; this.boss = m.men.find(q => !q.k)?.who || this.boss; this.busy = m.busy; this.points = m.points || {}; this.champ = m.champ; this.rules1 = tidy(m.rules); if (!this.net && !this.ring.loading) this.ring.moved(m.place); this.show(); this.ahead([...m.men.map(q => q.who), ...m.fill]); }
    else if (m.m === 'line') { this.line1 = m; if (m.n !== this.game) { this.game = m.n; this.done = this.moved = 0; this.net = null; this.play(m); } else if (this.moved) { this.moved = 0; if (this.net) { if (m.from !== undefined) this.net.cut(m.from); this.link.send({ m: 'load', p: 100, n: m.n }); } } } else if (m.m === 'end') { this.score = m.score; this.points = m.points || {}; this.champ = m.champ; this.ring.scores(); } else if (m.m === 'back') { this.net = null; this.game = this.done = this.moved = 0; this.ring.away(); } else if (m.m === 'bye') this.left(); else if (m.m === 'twice') this.quit('YOU\'RE IN IT ON ANOTHER SCREEN');
    else if (m.m === 'old') { if (sessionStorage.fkr === BUILD) { this.link?.send({ m: 'stale' }); setTimeout(() => this.quit(`${this.name} HAS THE OLD VERSION AND NEEDS TO TAP UPDATE FIRST`), 300); } else { sessionStorage.fkr = BUILD; location.reload(); } }
  }
  /* ---- when the host drops out ---- */
  /* everybody who was in it apart from the host, the one who has been in longest first */
  get heirs() { return this.men.filter(q => q.k && (!q.gone || q.k === this.you)).map(q => q.k).sort((a, b) => a - b); }
  /* have they gone: nothing from them on the line and nothing in the lobby either. Not counted while this page was asleep itself */
  watch() {
    const now = Date.now(), slept = this.nap(); if (this.role !== 'guest' || this.you === undefined) { this.gone = 0; return; }
    if (slept || document.hidden) { this.bossAt = now; if (this.net) this.net.fresh = performance.now(); if (this.lost) this.lost = now; this.gone = 0; return; }
    if (this.lost && !this.link?.live && !this.moved && this.you !== undefined && now - this.lost > 12000 && now - this.bossAt < 5000) { this.lost = now; this.link?.close(); this.link = null; this.here()?.say('rjoin', { to: this.bossId, k: this.you, dev: DEV }); return; }
    const dumb = this.net && !this.moved ? performance.now() - this.net.fresh > (/* a slow phone has everything to put up in the first moments, and that is not the same as being gone */ this.net.got < 300 ? QUIET * 2.2 : QUIET) : !this.link?.live && this.lost && now - this.lost > QUIET; if (!this.bye && !(dumb && now - this.bossAt > QUIET + 500)) { this.gone = 0; return; }
    this.gone ||= now; if (this.taking || now - this.gone < Math.max(0, this.heirs.indexOf(this.you)) * 3500) return; this.taking = true; (this.here()?.alive() || Promise.resolve(false)).then(ok => { this.taking = false; if (ok && this.gone && this.role === 'guest') this.inherit(); });
  }
  /* they have said so themselves */
  left() { if (this.you === undefined || !this.net && this.heirs.length < 2) { this.quit(`${this.name} STOPPED THE RUMBLE`); return; } this.bye = 1; this.word = `${this.name} LEFT. FINDING A NEW HOST`; this.show(); this.watch(); }
  /* this one is the host from now on */
  inherit() {
    const old = `${this.name} ${this.bye ? 'LEFT' : 'DROPPED OUT'}`, k0 = this.you, me = this.mine, go = k => k === k0 ? 0 : k === 0 ? -1 : k, l = this.line1, was = this.net, men = this.men.filter(q => q.k && q.k !== k0); this.link?.close(); this.link = null; this.of = [...(this.of || []), this.bossId]; this.wasK = k0; this.role = 'host'; this.word = `${old}. YOU'RE THE HOST NOW`; this.gone = this.bye = this.moved = this.lost = 0;
    this.faces = Object.fromEntries(men.map(q => [q.k, q.who])); this.points = Object.fromEntries(Object.entries(this.points || {}).map(([k, n]) => [go(+k), n])); if (this.champ !== undefined) this.champ = go(this.champ); this.men = [{ k: 0, who: me.who, on: true, ready: true }]; this.next = Math.max(k0, ...men.map(q => q.k)) + 1; this.spare = mix(CAST);
    if (was && l) { const keys = l.keys.map(go), from = was.got; this.net = Host.heir(was, { brains: this.brains, hold: men.map(q => keys.indexOf(q.k)).filter(i => i >= 0) }); this.going = 1; this.line = { ...l, keys, from }; this.ring.heir(`${old}. YOU'RE HOSTING`); } else { this.line = null; this.net = null; if (this.game) this.ring.away(); } this.game = this.done = 0; { const w = this.word; setTimeout(() => { if (this.word === w) { this.word = ''; this.show(); } }, 8000); } this.call(); this.room();
  }
  /* something said by a host about their Rumble. True if it was about this one */
  other(m) {
    if (this.role === 'guest' && m.id === this.bossId) this.bossAt = Date.now(); const of = m.of || [];
    if (this.role === 'guest' && of.includes(this.bossId) && m.id !== this.bossId) { this.move(m); return true; }
    if (!this.host) return false; const mine = this.here()?.id;
    /* back from wherever this was, and they have gone on without it. Unless somebody is still here, and then it is the other one who is wrong */
    if (of.includes(mine)) { if (!this.kept && performance.now() > (this.woke || 0)) { const w = { id: m.id, who: String(m.face), n: m.n | 0, at: Date.now() }; this.quit(`${NAMES[m.face] || 'SOMEBODY'} CARRIED ON WITHOUT YOU. PRESS JOIN TO GET BACK IN`); this.near = w; this.show(); } return true; }
    if (this.of?.includes(m.id) && m.live || this.of?.some(q => of.includes(q)) && m.k < this.wasK) { this.quit('SOMEBODY ELSE IS HOSTING. PRESS JOIN'); return true; } return false;
  }
  /* over to the new one */
  async move(m) {
    const old = `${this.name} ${this.bye ? 'LEFT' : 'DROPPED OUT'}`; this.of = m.of; this.bossId = m.id; this.bossAt = this.lost = Date.now(); this.boss = String(m.face); this.gone = this.bye = 0; this.moved = 1; this.link?.close(); this.link = null; if (this.net) this.net.fresh = performance.now(); this.word = `${old}. ${this.name} IS THE HOST NOW`; if (this.net) this.ring.heir(`${old}. ${this.name} IS HOSTING`); this.show();
    const on = () => this.role === 'guest' && this.bossId === m.id && !this.link; for (let i = 0; on() && i < 12; i++) { this.here().say('rjoin', { to: m.id, k: this.you, dev: DEV }); await wait(1500); } if (on()) this.quit('That didn\'t work. Try again.');
  }
  /* ---- both ---- */
  face(who) { if (this.host) { if (this.free(who, this.men.find(q => !q.k))) { this.men.find(q => !q.k).who = who; this.room(); } } else this.link?.send({ m: 'face', who }); }
  /* everybody who is really here. gone: what the host has said, on: what he knows himself */
  get present() { return this.men.filter(m => m.who && !m.gone && m.on !== false); }
  get mine() { return this.men.find(q => q.k === (this.host ? 0 : this.you)); }
  /* pictures are fetched while everybody is still picking, so there is less to wait for */
  async ahead(ids) { this.got ||= new Set(); for (const id of ids) { if (this.got.has(id) || this.net) continue; this.got.add(id); try { const b = this.ring.G.base, j = await (await fetch(new URL(`${id}.json`, b))).json(); for (let k = 0; k < j.sheets; k++) await (await fetch(new URL(`s/${id}-${k}.webp`, b))).blob(); } catch { this.got.delete(id); } } }
  async play(l) {
    this.score = null; this.king = l.king || ''; const step = p => { if (!this.host && p !== this.said1) { this.said1 = p; this.link?.send({ m: 'load', p: Math.min(99, p), n: l.n }); } }, ok = await this.ring.net1(l, step).catch(e => { console.warn(e); return null; }); if (!this.on || this.game !== l.n && !this.host || this.host && this.line?.n !== l.n) return;
    if (!ok) { this.going = 0; this.word = 'That didn\'t load. Check your connection.'; this.ring.away(); return; } const { sim, brains, hear, make } = ok; this.brains = brains;
    if (this.host) { const t0 = Date.now(); while (this.host && this.line?.n === l.n && Date.now() - t0 < SLOWEST && this.men.some(q => l.keys.includes(q.k) && q.on && !q.ready)) { this.ring.waiting(this.men.filter(q => l.keys.includes(q.k) && q.on && !q.ready).map(q => `${NAMES[q.who]} ${q.load || 0}%`)); await wait(200); } if (!this.host || this.line?.n !== l.n) return; this.net = new Host(sim, { me: l.me, brains, n: l.n, hear }); for (const m of this.men) if (m.k && m.ready) this.seat(m); }
    else { this.net = new Guest(sim, { me: l.me, all: l.line.length, n: l.n, hear, again: make, send: (b, f) => this.link?.fast(b, f) }); this.done = l.n; this.link?.send({ m: 'load', p: 100, n: l.n }); } this.ring.begin();
  }
  /* it is over: a point for everybody you threw out (in a tournament, every fight you won and every one you called right), and three for being the last one. Whoever won the last one wears the crown, and is worth two more */
  over(sim) { if (!this.host) return; const F = sim.old || sim.f, won = sim.cup ? sim.cup.champ : sim.old ? sim.f[sim.win].seat : sim.win, w = F[won]; this.line.keys.forEach((k, i) => { const f = F[i]; if (f) this.points[k] = (this.points[k] || 0) + f.outs + (f.right || 0) + (won === i || sim.mates(f, w) ? 3 : 0) + (F.some(g => g.id === this.king && (g.out || g.gone) && g.from === i && g !== f) ? 2 : 0); }); this.champ = this.line.keys[won]; this.score = this.men.filter(q => q.who).map(q => [q.who, this.points[q.k] || 0]).sort((a, b) => b[1] - a[1]); for (const m of this.men) if (m.on && m.k) m.link.send({ m: 'end', score: this.score, points: this.points, champ: this.champ }); this.ring.scores(); }
  /* back to picking, together */
  /* the host has changed something about it */
  ruled() { if (this.host) this.room(); this.show(); }
  back() { this.going = 0; if (this.host) for (const m of this.men) if (m.k && m.on) m.link.send({ m: 'back' }); this.net = null; this.done = 0; for (const m of this.men) m.at = undefined; if (this.host) this.room(); }
  quit(word = '') {
    if (!this.on) return; const ls = this.host ? this.men.map(m => m.link) : [this.link]; for (const l of ls) l?.send({ m: 'bye' }); setTimeout(() => ls.forEach(l => l?.close()), 400); this.role = ''; this.going = 0; this.link = null; this.net = null; this.line = null; this.game = this.done = this.moved = this.gone = this.bye = 0; this.you = this.of = this.line1 = undefined; this.men = []; this.near = null; this.word = word; this.here()?.set(false); this.ring.gone(word); this.show();
  }
  /* the host has gone to another window for a moment, where the page gets no pictures to draw: it goes on without them, or everybody would stop */
  behind() { const now = performance.now(), n = Math.min(120, (now - (this.tick || now)) * .06 | 0); this.tick = now; if (document.hidden && this.host && this.net) for (let i = 0; i < n; i++) this.net.step(() => this.ring.nothing()); }
}
