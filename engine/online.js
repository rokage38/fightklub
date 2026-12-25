/* Playing a mate somewhere else: the room, who picked whom, and starting every round together. The line is link.js, the fight on it is net.js.
   The host is whoever opened the room. The host picks the arena and says go; everything else is the same for both. */
import { CODE, Link } from './link.js';
import { MOST, Session, delayFor } from './net.js';
import { NAMES } from './sim.js';
import { CAST } from './lobby.js';
import { GAME } from '../world/world.js';
/* the room he has open, for as long as this tab lives */
const keep = c => { try { if (c) sessionStorage.fkroom = c; else delete sessionStorage.fkroom; } catch { /* not allowed here */ } }, kept = () => { try { return sessionStorage.fkroom || ''; } catch { return ''; } };
const $ = s => document.querySelector(s), BUILD = document.querySelector('meta[name=build]')?.content || 'dev', OUT = ['CLOSE', 'out'];
/* what the panel says: heading, a line under it, whether to show the link, and the buttons */
const SAYS = {
  call: ['YOU\'VE BEEN CALLED OUT', 'Somebody wants to fight you.', 0, ['STEP IN', 'join'], ['NOT NOW', 'out']],
  opening: ['OPENING A ROOM', '', 0, OUT], waiting: ['SEND THIS TO YOUR MATE', 'Then come back here and keep this page open. You connect as soon as they open it.', 1, ['SEND THE LINK', 'share'], ['COPY LINK', 'copy'], OUT],
  joining: ['FINDING THEM', '', 0, OUT], asleep: ['WAITING FOR THEM', 'Ask them to go back to the game. It has to be open on their screen.', 0, OUT], calling: ['CONNECTING', 'Trying the quickest way first.', 0, OUT], round: ['CONNECTING', 'The quick way is blocked where one of you is. Going another way.', 0, OUT],
  blocked: ['COULDN\'T CONNECT', 'You can both be reached, but the fight won\'t go through. Try the other network, wifi or phone data, on either side.', 0, ['TRY AGAIN', 'retry'], OUT],   down: ['NO CONNECTION', 'Couldn\'t reach any of the places players meet. Check your internet, or try the other network, wifi or phone data.', 0, ['TRY AGAIN', 'retry'], OUT], lost: ['LOST THEM', 'The connection dropped. If they come back to the game, so will this.', 0, OUT],
  left: ['THEY\'VE GONE', 'They left the room.', 0, OUT], split: ['THE TWO GAMES FELL OUT OF STEP', 'That fight doesn\'t count. Pick again and carry on.', 0, ['CARRY ON', 'shut']],
  old: ['ONE OF YOU HAS AN OLD VERSION', 'Refresh the page on both sides. The same link still works.', 0, ['REFRESH', 'reload'], OUT],
};

export class Online {
  /* game: what main.js lets this do. { opt, lobby, wake, enter, exit, leave, begin, round, state, sim } */
  constructor(game) {
    this.g = game; this.on = false; this.reset(); $('#onb').onclick = () => { game.wake(); this.act('open'); };
    const code = new URLSearchParams(location.search).get('room')?.toUpperCase(); if (CODE.test(code || '')) { this.code = code; this.panel('call'); } else if (CODE.test(kept())) this.act('open', kept());      // the page was loaded again while the room was open: a phone does that when you go off to send the link
    setInterval(() => this.watch(), 250);
  }
  reset() { this.k = 0; this.ready = this.his = false; this.want = this.hisWant = 0; this.more = this.hisMore = false; this.s = null; }
  get host() { return !!this.link?.host; }
  get open() { return !$('#room').hidden; }
  /* ---- the panel ---- */
  panel(k) {
    if (k === 'joining' && this.was && !this.on) k = 'lost'; const R = $('#room'); this.at = k; if (!k) { R.hidden = true; return; } const [h, p, link, ...b] = SAYS[k]; R.hidden = false; $('#room h2').textContent = h; $('#room p').textContent = p; $('#room p').hidden = !p; const L = $('#room .link'); L.hidden = !link; if (link) L.textContent = this.link.url;
    $('#room .row').replaceChildren(...b.filter(([, a]) => a !== 'share' || navigator.share).map(([t, a], i) => { const e = document.createElement('button'); e.className = i || b.length < 2 ? 'opt' : 'go1'; e.textContent = t; e.onclick = () => this.act(a, e); return e; })); $('#room button')?.focus({ preventScroll: true });
  }
  async act(a, b) {
    if (a === 'share') try { await navigator.share({ text: `Fight me on ${GAME.name}`, url: this.link.url }); } catch { /* changed his mind */ }
    else if (a === 'copy') try { await navigator.clipboard.writeText(this.link.url); b.textContent = 'COPIED'; } catch { getSelection().selectAllChildren($('#room .link')); b.textContent = 'HOLD THE LINK TO COPY'; }
    else if (a === 'open') { this.link?.close(); this.code = null; this.link = this.line(); this.link.open(b?.length === 10 ? b : ''); keep(this.link.code); } else if (a === 'join') { this.g.wake(); this.link?.close(); this.link = this.line(); this.link.join(this.code); }
    else if (a === 'retry') this.act(this.code ? 'join' : 'open'); else if (a === 'out') this.quit(); else if (a === 'shut') this.panel(null); else if (a === 'reload') location.reload();
  }
  line() { const l = new Link({ state: s => { if (l === this.link) this.panel(s); }, open: () => l === this.link && this.met(), lost: () => l === this.link && this.lost(), say: m => l === this.link && this.take(m), quick: p => l === this.link && this.s?.take(p, l.ms / 33.3) }); return l; }
  /* ---- together, and apart ---- */
  met() { this.on = this.was = true; this.reset(); this.panel(null); this.g.enter(); this.send({ m: 'hello', v: BUILD, who: this.g.opt.who }); }
  lost() { this.on = false; this.reset(); this.g.exit(); this.panel('lost'); }
  quit(told) {
    if (this.on && !told) this.send({ m: 'bye' }); const l = this.link, was = this.on; this.on = this.was = false; this.link = null; keep(''); setTimeout(() => l?.close(), 200); this.reset(); this.code = null; this.panel(null);
    if (location.search.includes('room=')) { const u = new URL(location.href); u.searchParams.delete('room'); history.replaceState(null, '', u); } if (was) this.g.exit();
  }
  send(m) { this.link?.send(m); }
  /* ---- who and where ---- */
  pick() { this.send({ m: 'pick', who: this.g.opt.who }); }
  set(ready) { if (ready === this.ready) return; this.ready = ready; this.send({ m: 'ready', on: ready }); this.both(); }
  both() { const { lobby } = this.g; if (this.ready && this.his && this.host) lobby.show('map'); else if (lobby.at === 'map' && !this.busy) lobby.show('pick'); lobby.fill(); }
  /* the host has pressed FIGHT */
  start() { if (!this.host || !this.ready || !this.his) return; const { opt } = this.g; this.delay = delayFor(this.link.ms); this.send({ m: 'start', who: opt.who, foe: opt.foe, place: opt.place, delay: this.delay }); this.fight(); }
  async fight() { this.busy = true; this.more = this.hisMore = false; const ok = await this.g.begin(); this.busy = false; if (!ok && this.on) this.back(); }
  /* ---- rounds: nobody starts until both are there ---- */
  next() { this.want++; this.send({ m: 'here', n: this.want }); this.go(); }
  go() { if (!this.host || !this.want || this.hisWant !== this.want || this.k === this.want) return; this.k = this.want; this.send({ m: 'go', n: this.k }); const k = this.k; setTimeout(() => { if (this.on && this.k === k) this.g.round(); }, Math.min(300, this.link.ms / 2)); }
  session(sim, me, hear) { this.s = new Session(sim, { me, n: this.k, delay: this.delay, send: (p, fresh) => this.link?.fast(p, fresh), hear }); return this.s; }
  again() { this.more = true; this.send({ m: 'again' }); this.rematch(); }
  rematch() { if (this.more && this.hisMore) { this.more = this.hisMore = false; this.g.rematch(); } }
  /* back to the fighters, both of them */
  back(told) { if (!told) this.send({ m: 'back' }); this.reset(); this.g.leave(); }
  take(m) {
    const { opt, lobby } = this.g;
    if (m.m === 'hello') { if (m.v !== BUILD) { this.quit(true); this.panel('old'); return; } this.theirs(m.who); }
    else if (m.m === 'pick') this.theirs(m.who);
    else if (m.m === 'ready') { this.his = !!m.on; this.both(); }
    else if (m.m === 'start' && !this.host) { if (!NAMES[m.who] || !NAMES[m.foe] || m.who === m.foe) return; opt.foe = m.who; opt.who = m.foe; this.delay = Math.max(2, Math.min(MOST, m.delay | 0)); this.g.travel(m.place); lobby.show('map'); this.fight(); }
    else if (m.m === 'here') { this.hisWant = m.n; this.go(); } else if (m.m === 'go' && !this.host) { this.k = m.n; this.g.round(); }
    else if (m.m === 'again') { this.hisMore = true; this.rematch(); } else if (m.m === 'back') this.back(true); else if (m.m === 'bye') { this.quit(true); this.panel('left'); }
  }
  /* both can't be the same man. If both reach for him at once, the host has him */
  theirs(id) { const { opt, lobby } = this.g; if (!CAST.includes(id)) return; if (id === opt.who) { if (this.host) { this.pick(); return; } opt.who = CAST.find(k => k !== id && k !== opt.foe); this.pick(); } opt.foe = id; lobby.fill(); }
  /* ---- a word about the line, in the corner ---- */
  watch() {
    const e = $('#line2'); e.hidden = !this.on; if (!this.on) return; const s = this.s, sim = this.g.sim(); this.held = s?.stuck && sim?.phase === 'fight' ? (this.held || 0) + 1 : 0;
    const waiting = this.held > 2 || this.want > this.k && this.want && this.g.state() === 'play' || this.more && !this.hisMore; e.textContent = waiting ? 'WAITING FOR ' + NAMES[this.g.opt.foe] : `${Math.round(this.link.ms)} ms${this.link.way === 'relay' ? ', the long way' : ''}`; e.classList.toggle('late', !!waiting);
    if (s?.split) { console.warn('Out of step', s.t, s.marks, s.theirs); this.back(); this.panel('split'); }
  }
  /* how the line did, on the last screen */
  report() { const s = this.s?.stats; return s ? `${this.link.way === 'relay' ? 'By way of a server' : 'Straight to each other'}, ${Math.round(this.link.ms)} ms there and back, waited ${(s.waits / 60).toFixed(1)} s` : ''; }
}
