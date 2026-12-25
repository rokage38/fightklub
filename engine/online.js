/* Playing a mate somewhere else: the room, who picked whom, and starting every round together. The line is link.js, the fight on it is net.js.
   The host is whoever opened the room. The host picks the arena and says go; everything else is the same for both. */
import { CODE, Link } from './link.js';
import { Here, mark } from './here.js';
import { code } from './meet.js';
import { MOST, Session, delayFor } from './net.js';
import { NAMES } from './sim.js';
import { CAST, SHADOW } from './lobby.js';
import { FIGHTERS, GAME, ROWS } from '../world/world.js';
/* what is kept on this device. me: which of the faces this is. crew: the codes of the rooms where his friends see each other (here.js), his first one goes with his links. mine: the code of his own room, always the same, so a link he has sent goes on working. open: he had it open when the page was loaded again, which a phone does when you go off to send the link. back: the room he was in with somebody, to walk back into the same way */
const store = (box, k, v) => { try { const b = globalThis[box]; if (v === undefined) return b[k] || ''; if (v) b[k] = v; else delete b[k]; } catch { /* not allowed here */ } return v || ''; }, kept = (k, v) => store('localStorage', 'fk' + k, v), tab = (k, v) => store('sessionStorage', 'fk' + k, v), own = k => CODE.test(kept(k)) ? kept(k) : kept(k, code());
const crews = () => kept('crew').split(' ').filter(c => CODE.test(c)), crew = c => { const l = crews(); if (c && CODE.test(c) && !l.includes(c)) kept('crew', [...l, c].slice(-4).join(' ')); return crews()[0] || kept('crew', code()); }, inApp = navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
const $ = s => document.querySelector(s), BUILD = document.querySelector('meta[name=build]')?.content || 'dev', OUT = ['CLOSE', 'out'], el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const EVERYBODY = ROWS.flatMap(([, l]) => l.map(w => typeof w === 'string' ? [w, NAMES[w]] : w)), FACE = new Set(FIGHTERS.map(f => f.id)), called = id => EVERYBODY.find(q => q[0] === id)?.[1] || 'A FRIEND';
/* what the panel says: heading, a line under it, what goes in the middle (faces: everybody, on: who is on), and the buttons. THEM: whoever it is about */
const SEND = [['SEND ON WHATSAPP', 'whatsapp'], ['COPY LINK', 'copy'], ['SHARE', 'share'], ['I\'VE BEEN SENT ONE', 'paste'], OUT];
const SAYS = {
  me: ['WHO ARE YOU?', 'So your friends can see it\'s you.', 'faces', OUT],
  opening: ['FIGHT A FRIEND', 'Looking for who\'s on.', 'on', ...SEND], waiting: ['FIGHT A FRIEND', '', 'on', ...SEND],
  ringing: ['CALLING THEM', 'It\'s coming up on their screen.', 0, ['STOP', 'hang']], called: ['THEM WANTS TO FIGHT', '', 0, ['FIGHT', 'take'], ['NOT NOW', 'no']], silent: ['NO ANSWER', 'They didn\'t pick up.', 0, ['BACK', 'open'], OUT], busy: ['NOT NOW', 'THEM can\'t fight right now.', 0, ['BACK', 'open'], OUT],
  paste: ['PASTE THE LINK', 'The app on your home screen can\'t open links by itself, so paste it here. Once is enough.', 'box', ['GO', 'pasted'], ['BACK', 'open']],
  joining: ['GETTING YOU IN', '', 0, OUT], asleep: ['WAITING FOR THEM', 'Still trying. The game has to be open on their screen, so if they went back to the chat, tell them to open it again.', 0, OUT], calling: ['CONNECTING', '', 0, OUT], round: ['CONNECTING', 'The quick way is blocked where one of you is. Going another way.', 0, OUT],
  blocked: ['COULDN\'T CONNECT', 'You can both be reached, but the fight won\'t go through. Try the other network, wifi or phone data, on either side.', 0, ['TRY AGAIN', 'retry'], OUT], down: ['NO CONNECTION', 'Couldn\'t reach any of the places players meet. Check your internet, or try the other network, wifi or phone data.', 0, ['TRY AGAIN', 'retry'], OUT], lost: ['LOST THEM', 'The connection dropped. If they come back to the game, so will this.', 0, OUT],
  left: ['THEY\'VE GONE', 'They left the fight.', 0, ['WHO\'S ON', 'open'], OUT], split: ['THE TWO GAMES FELL OUT OF STEP', 'That fight doesn\'t count. Pick again and carry on.', 0, ['CARRY ON', 'shut']],
  old: ['ONE OF YOU HAS AN OLD VERSION', 'Refresh the page on both sides, then call them again.', 0, ['REFRESH', 'reload'], OUT],
};
const RING = 45000, HUNG = 9000;

export class Online {
  /* game: what main.js lets this do. { opt, lobby, wake, enter, exit, leave, hold, begin, round, state, sim } */
  constructor(game) {
    this.g = game; this.on = false; this.people = []; this.reset(); $('#onb').onclick = () => { game.wake(); this.act('open'); };
    /* a link carries the code of the room it was sent from, and of the crew whoever opens it is in from then on */
    const back = tab('back'); if (back) { game.wake(); if (back[0] === 'g') { this.code = back.slice(1); this.act('join'); } else { tab('room', back.slice(1)); this.act('open'); } addEventListener('pointerup', () => game.wake(), { once: true }); } else if (this.link1(location.href)) { addEventListener('pointerup', () => game.wake(), { once: true }); } else if (tab('open') && kept('me')) this.act('open'); this.hall();
    setInterval(() => this.watch(), 250);
  }
  link1(url) {
    let q; try { q = new URL(url.trim().split(/\s+/).find(w => w.startsWith('http'))).searchParams; } catch { return false; } const room = q.get('room')?.toUpperCase(), c = q.get('crew')?.toUpperCase(); if (c) crew(c); if (!CODE.test(room || '') || room === kept('mine')) return false;
    this.code = room; if (kept('me')) this.act('join'); else this.panel('me'); return true;
  }
  reset() { this.k = 0; this.ready = this.his = false; this.want = this.hisWant = 0; this.more = this.hisMore = false; this.s = null; }
  get host() { return !!this.link?.host; }
  get open() { return !$('#room').hidden; }
  get url() { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('room', own('mine')); u.searchParams.set('crew', crew()); return u.href; }
  /* ---- the panel ---- */
  panel(k) {
    if (k === 'joining' && this.was && !this.on) k = 'lost'; if (this.to && (k === 'opening' || k === 'waiting')) k = 'ringing'; const R = $('#room'); this.at = k; if (!k) { R.hidden = true; return; } const [h, p, mid, ...b] = SAYS[k], them = called(this.them), put = t => t.replace('THEM', () => them); R.hidden = false;
    $('#room h2').classList.toggle('wait', ['ringing', 'joining', 'asleep', 'calling', 'round', 'lost'].includes(k)); $('#room h2').textContent = k === 'ringing' ? 'CALLING ' + them : put(h); this.line1(put(p)); $('#mates').replaceChildren(); $('#mates').className = ''; if (mid === 'faces') this.faces(); else if (mid === 'on') this.show(); else if (mid === 'box') { const i = el('input', 'link'); i.setAttribute('aria-label', 'The link'); $('#mates').replaceChildren(i); }
    $('#room .row').replaceChildren(...b.filter(([, a]) => a === 'share' ? navigator.share : a !== 'paste' || inApp).map(([t, a], i) => { const e = el('button', i || b.length < 2 ? 'opt' : 'go1'); e.textContent = t; e.onclick = () => this.act(a, e); return e; })); if (mid !== 'faces') $('#room button')?.focus({ preventScroll: true });
  }
  line1(t) { const p = $('#room p'); p.textContent = t; p.hidden = !t; }
  face(id, name, press, more = '') { const b = el('button', 'mate', `${FACE.has(id) && id !== 'mo' ? `<img src="${new URL(`../art/${id}-face.webp`, import.meta.url).href}" alt="">` : SHADOW}<b>${name}</b>${more}`); b.onclick = press; return b; }
  faces() { $('#mates').className = 'small'; $('#mates').replaceChildren(...EVERYBODY.map(([id, name]) => this.face(id, name, () => this.iam(id))), this.face('', 'SOMEONE ELSE', () => this.iam('guest'))); }
  iam(id) { const { opt, lobby } = this.g; kept('me', id); if (CAST.includes(id) && id !== opt.who) { if (opt.foe === id) opt.foe = opt.who; opt.who = id; lobby.fill(); } this.g.wake(); this.hall(); this.act(this.code ? 'join' : 'open'); }
  /* who is on */
  show() {
    if (this.at !== 'waiting' && this.at !== 'opening') return; const L = this.people; $('#mates').replaceChildren(...L.map(q => { const b = this.face(q.who, called(q.who), () => this.call(q), `<i>${q.busy ? 'IN A FIGHT' : 'FIGHT'}</i>`); b.disabled = q.busy; return b; }));
    $('#mates').append(...kept('last') ? [el('small', 'last', 'Last fight: ' + kept('last'))] : []); this.line1(L.some(q => !q.busy) ? 'Tap them and it comes up on their screen.' : L.length || this.here?.up || this.at === 'waiting' ? 'Nobody\'s free right now. Send them the link and keep this open. After the first time you\'ll see each other here.' : 'Looking for who\'s on.');
  }
  hall() {
    const l = crews(), key = l.join(' '); if (!kept('me') || !l.length || this.here?.key === key && this.here.who === kept('me')) return; this.here?.close(); this.people = [];
    this.here = new Here(l, kept('me'), { list: l => { this.people = l; this.show(); this.count(); }, call: m => this.rung(m), knock: async m => { if (m.mark === await mark(own('mine')) && !this.link?.host) this.rung({ ...m, knock: 1 }); }, no: m => { if (this.to?.id === m.id) { this.hang(true); this.panel('busy'); } }, drop: m => { if (this.from?.id === m.id) this.unrung(); } }); this.here.key = key; this.here.busy = this.on; this.count();
  }
  count() { const n = this.people.filter(q => !q.busy); $('#onb small').textContent = !n.length ? '' : n.length > 1 ? n.length + ' ARE ON' : called(n[0].who) + ' IS ON'; }
  /* ---- calling somebody from the list: a room for the two of them, and its code on their screen ---- */
  call(q) {
    this.g.wake(); this.link?.close(); this.to = q; this.them = q.who; const c = code(), at = Date.now(); this.link = this.line(); this.link.open(c); this.panel('ringing');
    const ring = () => { if (this.to !== q) return; if (Date.now() - at > RING) { this.hang(true); this.panel('silent'); return; } if (this.link?.live || ['calling', 'round'].includes(this.at)) return; this.here?.say('call', { to: q.id, code: c }); }; clearInterval(this.bell); this.bell = setInterval(ring, 2500); ring();
  }
  hang(told) { const q = this.to; clearInterval(this.bell); this.to = null; if (!q) return; if (!told) this.here?.say('drop', { to: q.id }); this.link?.close(); this.link = null; }
  /* somebody is calling. If the two of them are calling each other, one of the calls wins, the same one on both sides */
  rung(m) {
    if (this.on || !m.knock && !CODE.test(m.code || '')) { if (this.on && !m.knock) this.here.say('no', { to: m.id }); return; } if (this.to) { if (this.to.id === m.id && m.id < this.here.id) { this.hang(true); this.from = m; this.act('take'); } return; }
    /* he is waiting for somebody already, on a link: no need to ask him. If both are waiting in each other's rooms, one of them goes back to his own */
    if (this.link && !this.link.host) { if (!m.knock) { this.code = m.code; this.act('join'); } else if (this.here.id < m.id && ['joining', 'asleep', 'lost'].includes(this.at)) this.act('open'); return; } if (this.no === m.code && !m.knock || this.no === m.id && m.knock) return;
    const fresh = this.from?.id !== m.id; this.from = m; clearTimeout(this.fade); this.fade = setTimeout(() => this.unrung(), HUNG); if (!fresh && this.at === 'called') return; this.them = m.who; this.g.hold(); this.panel('called'); this.g.bell();
  }
  unrung() { clearTimeout(this.fade); this.from = null; if (this.at === 'called') this.panel(this.link ? 'waiting' : null); }
  async act(a, b) {
    if (a === 'whatsapp') globalThis.open('https://wa.me/?text=' + encodeURIComponent(`Fight me on ${GAME.name}: ${this.url}`), '_blank', 'noopener'); else if (a === 'share') try { await navigator.share({ text: `Fight me on ${GAME.name}`, url: this.url }); } catch { /* changed his mind */ }
    else if (a === 'copy') try { await navigator.clipboard.writeText(this.url); b.textContent = 'COPIED'; } catch { const L = el('div', 'link', this.url.replace('&', '&amp;')); $('#mates').replaceChildren(L); getSelection().selectAllChildren(L); b.textContent = 'HOLD THE LINK TO COPY'; }
    else if (a === 'open') { if (!kept('me')) { this.panel('me'); return; } this.hang(); crew(); this.hall(); this.link?.close(); this.code = null; this.link = this.line(); this.link.open(tab('room') || own('mine')); tab('room', ''); tab('open', '1'); this.here?.say('who'); }
    else if (a === 'join') { this.g.wake(); this.link?.close(); this.link = this.line(); this.link.join(this.code); this.knock(); }
    else if (a === 'take') { const m = this.from; clearTimeout(this.fade); this.from = null; this.g.wake(); if (!m) { this.panel(null); return; } if (m.knock) this.act('open'); else { this.code = m.code; this.act('join'); } }
    else if (a === 'no') { const m = this.from; if (m) { this.no = m.knock ? m.id : m.code; this.here.say('no', { to: m.id }); } this.unrung(); } else if (a === 'hang') { this.hang(); this.act('open'); }
    else if (a === 'retry') this.act(this.code ? 'join' : 'open'); else if (a === 'out') this.quit(); else if (a === 'shut') this.panel(null); else if (a === 'reload') location.reload(); else if (a === 'paste') this.panel('paste'); else if (a === 'pasted') { if (!this.link1($('#mates input').value)) this.line1('That isn\'t a link to a fight. Copy the whole message and paste it again.'); }
  }
  /* he has followed a link. Whoever sent it may be in the game without having the room open, so it comes up on their screen too */
  async knock() { const l = this.link, m = await mark(this.code); for (let i = 0; i < 20 && l === this.link && !this.on && !l.reply; i++) { this.here?.say('knock', { mark: m }); await new Promise(r => setTimeout(r, 3000)); } }
  line() { const l = new Link({ state: s => { if (l === this.link) this.panel(s); }, open: () => l === this.link && this.met(), lost: () => l === this.link && this.lost(), say: m => l === this.link && this.take(m), quick: p => l === this.link && this.s?.take(p, l.ms / 33.3) }); return l; }
  /* ---- together, and apart ---- */
  met() { this.on = this.was = true; tab('back', (this.host ? 'h' : 'g') + this.link.code); clearInterval(this.bell); this.to = this.from = null; this.reset(); this.top = 0; this.word = ''; this.panel(null); this.here?.set(true); this.g.enter(); this.send({ m: 'hello', v: BUILD, who: this.g.opt.who, me: kept('me'), crew: crews() }); }
  lost() { this.on = false; this.here?.set(false); this.reset(); this.g.exit(); this.panel('lost'); }
  quit(told) {
    if (this.on && !told) this.send({ m: 'bye' }); this.hang(); const l = this.link, was = this.on; this.on = this.was = false; this.here?.set(false); this.link = null; tab('open', ''); tab('back', ''); setTimeout(() => l?.close(), 200); this.reset(); this.code = null; this.panel(null);
    if (location.search.includes('room=')) { const u = new URL(location.href); u.searchParams.delete('room'); u.searchParams.delete('crew'); history.replaceState(null, '', u); } if (was) this.g.exit();
  }
  send(m) { this.link?.send(m); }
  /* ---- who and where ---- */
  pick() { this.send({ m: 'pick', who: this.g.opt.who }); }
  set(ready) { if (ready === this.ready) return; this.ready = ready; this.send({ m: 'ready', on: ready }); this.both(); }
  /* both ready: off they go, in the arena either of them chose last */
  both() { this.g.lobby.fill(); clearTimeout(this.soon); if (this.host && this.ready && this.his) this.soon = setTimeout(() => this.start(), 500); }
  place() { this.send({ m: 'place', place: this.g.opt.place }); }
  start() { if (!this.on || !this.host || !this.ready || !this.his || this.busy) return; const { opt } = this.g; this.delay = delayFor(this.link.ms); this.send({ m: 'start', who: opt.who, foe: opt.foe, place: opt.place, delay: this.delay }); this.fight(); }
  async fight() { this.busy = true; this.g.lobby.show('map'); this.more = this.hisMore = false; const ok = await this.g.begin(); this.busy = false; if (!ok && this.on) this.back(); }
  /* ---- rounds: nobody starts until both are there ---- */
  next() { this.want++; this.send({ m: 'here', n: this.want }); this.go(); }
  go() { if (!this.host || !this.want || this.hisWant !== this.want || this.k === this.want) return; this.k = this.want; this.delay = delayFor(this.link.ms); this.send({ m: 'go', n: this.k, delay: this.delay }); const k = this.k; setTimeout(() => { if (this.on && this.k === k) this.g.round(); }, Math.min(300, this.link.ms / 2)); }
  session(sim, me, hear) { this.s = new Session(sim, { me, n: this.k, delay: this.delay, send: (p, fresh) => this.link?.fast(p, fresh), hear }); return this.s; }
  again() { this.more = true; this.send({ m: 'again' }); this.rematch(); }
  rematch() { if (this.more && this.hisMore) { this.more = this.hisMore = false; this.g.rematch(); } }
  /* back to the fighters, both of them */
  back(told) { if (!told) this.send({ m: 'back' }); this.reset(); this.g.leave(); }
  take(m) {
    const { opt, lobby } = this.g;
    if (m.m === 'hello') { if (m.v !== BUILD) { this.renew(); return; } this.theirs(m.who); if (Array.isArray(m.crew) && !this.host && !m.crew.some(c => crews().includes(c))) { crew(String(m.crew[0] || '')); this.hall(); } }
    else if (m.m === 'pick') this.theirs(m.who);
    else if (m.m === 'ready') { this.his = !!m.on; this.both(); }
    else if (m.m === 'start' && !this.host) { if (!NAMES[m.who] || !NAMES[m.foe] || m.who === m.foe) return; opt.foe = m.who; opt.who = m.foe; this.delay = Math.max(2, Math.min(MOST, m.delay | 0)); this.g.travel(m.place); this.fight(); }
    else if (m.m === 'place') { this.g.travel(m.place); lobby.fill(); }
    else if (m.m === 'here') { this.hisWant = m.n; this.go(); } else if (m.m === 'go' && !this.host) { this.k = m.n; this.delay = Math.max(2, Math.min(MOST, m.delay | 0)); this.g.round(); }
    else if (m.m === 'again') { this.hisMore = true; this.rematch(); } else if (m.m === 'back') this.back(true); else if (m.m === 'bye') { this.quit(true); this.panel('left'); }
  }
  /* one of them has an older game. Loading the page again gets the newest, and the two find each other again by themselves. Once: after that it is up to them */
  renew() { if (tab('renew') === BUILD) { this.quit(true); this.panel('old'); return; } tab('renew', BUILD); location.reload(); }
  /* both can't be the same man. If both reach for him at once, the host has him */
  theirs(id) { const { opt, lobby } = this.g; if (!CAST.includes(id)) return; if (id === opt.who) { if (this.host) { this.pick(); return; } opt.who = CAST.find(k => k !== id && k !== opt.foe); this.pick(); } opt.foe = id; lobby.fill(); }
  /* ---- a word about the line, in the corner ---- */
  watch() {
    const e = $('#line2'); e.hidden = !this.on; if (!this.on) return; const s = this.s, sim = this.g.sim(); this.held = s?.stuck && sim?.phase === 'fight' ? (this.held || 0) + 1 : 0;
    const waiting = this.held > 2 || this.want > this.k && this.want && this.g.state() === 'play' || this.more && !this.hisMore; e.textContent = waiting ? 'WAITING FOR ' + NAMES[this.g.opt.foe] : `${Math.round(this.link.ms)} ms${this.link.way === 'relay' ? ', by way of a server' : ', straight'}`; e.classList.toggle('late', !!waiting);
    this.noted(); if (s?.split) { console.warn('Out of step', s.t, s.marks, s.theirs); this.back(); this.panel('split'); }
  }
  /* how the line did, on the last screen */
  report() { return this.word || ''; }
  /* kept, so it can still be read once the fight is over: FIGHT A FRIEND shows it */
  noted() {
    const s = this.s?.stats, l = this.link; if (!s || !l || s.steps < 300) return; const ms = Math.round(l.ms); this.top = Math.max(this.top || 0, ms);
    this.word = `${l.way === 'relay' ? `By way of a server (${l.seen ? 'your two networks wouldn\'t join up' : 'your network blocks straight connections'})` : 'Straight to each other'}, ${ms} ms there and back, ${this.top} at worst, froze for ${(s.waits / 60).toFixed(1)} s`; kept('last', this.word);
  }
}
