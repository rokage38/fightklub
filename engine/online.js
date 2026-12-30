/* Playing a mate somewhere else: the room, who picked whom, and starting every round together. The line is link.js, the fight on it is net.js.
   The host is whoever opened the room. The host picks the arena and says go; everything else is the same for both. */
import { CODE, Link } from './link.js';
import { Here, mark } from './here.js';
import { code, word } from './meet.js';
import { Board } from './calls.js';
import { MOST, Session, delayFor } from './net.js';
import { NAMES } from './sim.js';
import { CAST, SHADOW } from './lobby.js';
import { tidy } from './rating.js';
import { FIGHTERS, GAME, ROWS } from '../world/world.js';
/* LOBBY: the one room everybody who has the game open is in, and sees everybody else in. Its code is here for anyone to read, so it keeps nobody out. The game is only for friends, and all that is said in it is which face somebody is and whether they are fighting.
   The test page (?next) keeps to itself: its own lobby, its own codes, and links that lead back to it, so nobody on it meets somebody playing by the other rules.
   What is kept on this device. pals: the faces he has met. id and calls: this phone on his crews' boards (calls.js), if he asked for it. me: which of the faces this is. crew: codes from when friends saw each other only after opening a link. Phones that were put on a list then can still be called. mine: the code of his own room, always the same, so a link he has sent goes on working. open: he had it open when the page was loaded again, which a phone does when you go off to send the link. back: the room he was in with somebody, to walk back into the same way */
const store = (box, k, v) => { try { const b = globalThis[box]; if (v === undefined) return b[k] || ''; if (v) b[k] = v; else delete b[k]; } catch { /* not allowed here */ } return v || ''; }, BOX = 'fk', kept = (k, v) => store('localStorage', BOX + k, v), tab = (k, v) => store('sessionStorage', BOX + k, v), own = k => CODE.test(kept(k)) ? kept(k) : kept(k, code());
/* TEST: a browser that a program drives, or a copy of the game anywhere but at its own address. Those have a lobby and a list of phones to themselves: they used to turn up in everybody's as a crowd of SOMEONEs, and could have rung a friend's phone.
   PHONES: the list of phones that can be called. It has the name the lobby had until 30 December, so nobody has to put their phone on it again */
const TEST = navigator.webdriver || location.hostname !== 'rokage38.github.io', LOBBY = TEST ? 'FGHTKBTEST' : 'FGHTKBCREW', PHONES = TEST ? LOBBY : 'FGHTKBHERE', crews = () => [PHONES, ...kept('crew').split(' ').filter(c => CODE.test(c) && c !== PHONES)], crew = c => { const l = crews(); if (CODE.test(c) && !l.includes(c)) kept('crew', [...l.slice(1), c].slice(-3).join(' ')); }, pals = w => { const l = kept('pals').split(' ').filter(Boolean); if (w && w !== 'guest' && !l.includes(w)) kept('pals', [...l, w].join(' ')); return l; }, inApp = navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
const $ = s => document.querySelector(s), BUILD = document.querySelector('meta[name=build]')?.content || 'dev', OUT = ['CLOSE', 'out'], el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const FACE = new Set(FIGHTERS.map(f => f.id)), EVERYBODY = ROWS.flatMap(([, l]) => l.map(w => typeof w === 'string' ? [w, NAMES[w]] : w)).filter(([id]) => FACE.has(id)), called = id => EVERYBODY.find(q => q[0] === id)?.[1] || 'SOMEONE';
const THING = /iPhone|Android.*Mobile/.test(navigator.userAgent) ? 'PHONE' : 'DEVICE', CAN = 'PushManager' in globalThis && 'serviceWorker' in navigator && 'Notification' in globalThis, APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
/* what the panel says: heading, a line under it, what goes in the middle (faces: everybody, on: his friends, whoever is on first), and the buttons. THEM: whoever it is about */
const SEND = [['LET FRIENDS CALL THIS ' + THING, 'calls'], ['SEND ON WHATSAPP', 'whatsapp'], ['COPY LINK', 'copy'], ['SHARE', 'share'], ['I\'VE BEEN SENT ONE', 'paste'], ['TURN CALLS OFF', 'silence'], OUT];
const SAYS = {
  home: ['PUT IT ON YOUR HOME SCREEN FIRST', 'An iPhone only lets a game call you once it\'s on your home screen. Add it, open it from its icon, and press the button again.', 0, ['SHOW ME HOW', 'how'], ['BACK', 'open']], barred: ['NOTIFICATIONS ARE BLOCKED', 'This ' + THING.toLowerCase() + ' has been told not to show any from here. Allow them for this game in its settings, then press the button again.', 0, ['BACK', 'open']],
  me: ['WHO ARE YOU?', 'So everybody can see it\'s you.', 'faces', OUT],
  opening: ['INVITE A FRIEND', 'Looking for who\'s on.', 'on', ...SEND], waiting: ['INVITE A FRIEND', '', 'on', ...SEND],
  ringing: ['CALLING THEM', 'It\'s coming up on their screen.', 0, ['STOP', 'hang']], called: ['THEM WANTS TO FIGHT', '', 0, ['FIGHT', 'take'], ['NOT NOW', 'no']], silent: ['NO ANSWER', 'They didn\'t pick up.', 0, ['OK', 'out']], busy: ['NOT NOW', 'THEM can\'t fight right now.', 0, ['OK', 'out']],
  paste: ['PASTE THE LINK', 'The app on your home screen can\'t open links by itself, so paste it here. Once is enough.', 'box', ['GO', 'pasted'], ['BACK', 'open']],
  joining: ['GETTING YOU IN', '', 0, OUT], asleep: ['WAITING FOR THEM', 'Still trying. The game has to be open on their screen, so if they went back to the chat, tell them to open it again.', 0, OUT], calling: ['CONNECTING', '', 0, OUT], round: ['CONNECTING', 'The quick way is blocked where one of you is. Going another way.', 0, OUT],
  blocked: ['COULDN\'T CONNECT', 'You can both be reached, but the fight won\'t go through. Try the other network, wifi or phone data, on either side.', 0, ['TRY AGAIN', 'retry'], OUT], down: ['NO CONNECTION', 'Couldn\'t reach any of the places players meet. Check your internet, or try the other network, wifi or phone data.', 0, ['TRY AGAIN', 'retry'], OUT], lost: ['LOST THEM', 'The connection dropped. If they come back to the game, so will this.', 0, OUT],
  left: ['THEY\'VE GONE', 'They left the fight.', 0, ['WHO\'S ON', 'open'], OUT], split: ['THE TWO GAMES FELL OUT OF STEP', 'That fight doesn\'t count. Pick again and carry on.', 0, ['CARRY ON', 'shut']],
  stuck: ['THE FIGHT DIDN\'T LOAD', 'One of you couldn\'t get all of it. Pick again and it carries on from where it got to.', 0, ['CARRY ON', 'shut']],
  old: ['ONE OF YOU HAS AN OLD VERSION', 'Refresh the page on both sides, then call them again.', 0, ['REFRESH', 'reload'], OUT],
};
/* STUCK: this long with nothing new from the other one's loading, and both go back to the fighters instead of waiting for ever */
const STUCK = 75000, APART = 8, RING = 45000, HUNG = 9000;

export class Online {
  /* game: what main.js lets this do. { opt, lobby, wake, enter, exit, leave, hold, begin, round, state, sim } */
  constructor(game) {
    this.g = game; this.kits = {}; this.worn = null; this.boost = 1; this.on = false; this.people = []; this.phones = []; this.asked = {}; this.boards = new Map(); $('#you').onclick = () => { game.wake(); this.then = 1; this.panel('me'); }; this.reset(); $('#onb').onclick = () => { game.wake(); this.act('open'); };
    /* a link carries the code of the room it was sent from, and of the crew whoever opens it is in from then on */
    const back = tab('back'); if (back) { game.wake(); if (back[0] === 'g') { this.code = back.slice(1); this.act('join'); } else { tab('room', back.slice(1)); this.act('open'); } addEventListener('pointerup', () => game.wake(), { once: true }); } else if (this.link1(location.href)) { addEventListener('pointerup', () => game.wake(), { once: true }); } else if (tab('open') && kept('me')) this.act('open'); this.hall();
    setInterval(() => this.watch(), 250);
    /* he has pressed the call on his phone, and the game was open already */
    navigator.serviceWorker?.addEventListener('message', e => { const u = e.data?.go; if (u && !this.on) { this.g.wake(); this.hang(); this.link1(u); } });
  }
  link1(url) {
    let q; try { q = new URL(url.trim().split(/\s+/).find(w => w.startsWith('http'))).searchParams; } catch { return false; } const room = q.get('room')?.toUpperCase(), c = q.get('crew')?.toUpperCase(); if (c) crew(c); if (!CODE.test(room || '') || room === kept('mine')) return false;
    this.code = room; if (kept('me')) this.act('join'); else this.panel('me'); return true;
  }
  /* kits: what the other one has on each of his fighters (rating.js). worn: what the two of them went in with, the same on both sides. boost: whether a better rating hits harder, for both or for nobody */
  mine2() { const { locker, opt } = this.g; return locker.kit(opt.who); }
  kitted() { if (this.on) this.send({ m: 'kits', l: this.g.locker.r.kits }); }
  suits(l) { if (Array.isArray(l)) for (const q of l) { const k = tidy(q); if (k) this.kits[k.id] = k; } }
  boosted(on, told) { this.boost = on ? 1 : 0; this.g.opt.boost = this.boost; if (!told) this.send({ m: 'boost', on: this.boost }); this.g.lobby.fill(); }
  dressed() { const { opt } = this.g; return { kits: [this.mine2(), this.kits[opt.foe] || tidy({ id: opt.foe })], boost: this.boost }; }
  /* run: which try at a fight this is, on this device. What an earlier one was still loading must not count for the next. f: the same on both sides, made by the host, so nothing said about one fight is taken for another */
  reset() { this.run = (this.run || 0) + 1; this.f = 0; this.myQ = this.hisQ = this.hisAt = 0; this.k = 0; this.busy = ''; this.ready = this.his = false; this.want = this.hisWant = 0; this.unvote(); this.s = null; }
  get host() { return !!this.link?.host; }
  get open() { return !$('#room').hidden; }
  get url() { const u = new URL(location.href); const c = u.searchParams.has('cards'); u.search = ''; u.hash = ''; if (c) u.searchParams.set('cards', ''); u.searchParams.set('room', own('mine')); return u.href; }
  /* ---- the panel ---- */
  panel(k) {
    if (k === 'joining' && this.was && !this.on) k = 'lost'; if (this.to && (k === 'opening' || k === 'waiting')) k = 'ringing'; const R = $('#room'); this.at = k; if (!k) { R.hidden = true; return; } const [h, p, mid, ...b] = SAYS[k], them = called(this.them), put = t => t.replace('THEM', () => them); R.hidden = false;
    $('#room h2').classList.toggle('wait', ['ringing', 'joining', 'asleep', 'calling', 'round', 'lost'].includes(k)); $('#room h2').textContent = k === 'ringing' ? 'CALLING ' + them : put(h); this.line1(put(p)); $('#mates').replaceChildren(); $('#mates').className = ''; if (mid === 'faces') this.faces(); else if (mid === 'on') this.show(); else if (mid === 'box') { const i = el('input', 'link'); i.setAttribute('aria-label', 'The link'); $('#mates').replaceChildren(i); }
    $('#room .row').replaceChildren(...b.filter(([, a]) => a === 'share' ? navigator.share : a === 'calls' ? this.key && !this.mine : a === 'silence' ? this.mine : a !== 'paste' || inApp).map(([t, a], i) => { const e = el('button', i || b.length < 2 ? 'opt' : 'go1'); e.textContent = t; e.onclick = () => this.act(a, e); return e; })); if (mid !== 'faces') $('#room button')?.focus({ preventScroll: true });
  }
  line1(t) { const p = $('#room p'); p.textContent = t; p.hidden = !t; }
  face(id, name, press, more = '') { const b = el('button', 'mate', `${FACE.has(id) ? `<img src="${new URL(`../art/${id}-face.webp`, import.meta.url).href}" alt="">` : SHADOW}<b>${name}</b>${more}`); b.onclick = press; return b; }
  faces() { $('#mates').className = 'small'; $('#mates').replaceChildren(...EVERYBODY.map(([id, name]) => this.face(id, name, () => this.iam(id))), this.face('', 'SOMEONE ELSE', () => this.iam('guest'))); }
  iam(id) { const { opt, lobby } = this.g; kept('me', id); if (CAST.includes(id) && id !== opt.who) { if (opt.foe === id) opt.foe = opt.who; opt.who = id; lobby.fill(); } this.g.wake(); this.hall(); if (this.then) { this.then = 0; this.panel(null); this.title(); } else this.act(this.code ? 'join' : 'open'); }
  /* on the title screen: this one, and everybody else who has the game open. Press a face and it comes up on their screen. Then the phones that can be called */
  title() {
    const me = kept('me'), L = this.people, here = new Set([me, ...L.map(q => q.who)]), off = [...new Set(this.phones.map(q => q.who))].filter(w => w && w !== 'guest' && !here.has(w)), y = $('#you');
    y.replaceChildren(...this.face(me, me ? called(me) : 'WHO ARE YOU?', null, '<i>YOU</i>').childNodes); y.setAttribute('aria-label', me ? `You are ${called(me)}. Change` : 'Say who you are');
    $('#ons').replaceChildren(...L.map(q => { const b = this.face(q.who, called(q.who), () => this.call(q), `<i>${q.busy ? 'IN A FIGHT' : 'FIGHT'}</i>`); b.disabled = q.busy; return b; }), ...off.map(w => { const b = this.face(w, called(w), async () => { await this.act('open'); if (this.at !== 'me') this.invite(w); }, '<i>CALL PHONE</i>'); b.classList.add('off'); return b; }));
    const n = L.length; $('#hall h3').textContent = n ? `${n} ${n > 1 ? 'OTHERS' : 'OTHER'} ON. TAP TO FIGHT` : this.here?.up ? 'NOBODY ELSE ON RIGHT NOW' : 'LOOKING FOR WHO\'S ON';
  }
  /* his friends: whoever is on, then whoever can be called on their phone, then the rest of the faces he has met, who can be sent the link */
  show() {
    this.title(); if (this.at !== 'waiting' && this.at !== 'opening') return; const L = this.people, me = kept('me'), here = new Set(L.map(q => q.who)), phones = new Set(this.phones.map(q => q.who).filter(w => w !== me && !here.has(w))), rest = pals().filter(w => w !== me && !here.has(w) && !phones.has(w));
    const on = L.map(q => { const b = this.face(q.who, called(q.who), () => this.call(q), `<i>${q.busy ? 'IN A FIGHT' : 'FIGHT'}</i>`); b.disabled = q.busy; return b; }), away = [...phones].map(w => { const b = this.face(w, called(w), () => this.invite(w), `<i>${{ 1: 'CALLING', 2: 'CALLED', 3: 'NO LUCK' }[this.asked[w]] || 'INVITE'}</i>`); b.classList.add('off'); b.disabled = !!this.asked[w]; return b; }), link = rest.map(w => { const b = this.face(w, called(w), () => this.act('whatsapp'), '<i>SEND LINK</i>'); b.classList.add('off'); return b; });
    const part = (t, l) => l.length ? [el('h3', '', t), ...l] : []; $('#mates').replaceChildren(...part('ON NOW', on), ...part('NOT ON', [...away, ...link]), ...kept('last') ? [el('small', 'last', 'Last fight: ' + kept('last'))] : []);
    this.line1(L.some(q => !q.busy) ? 'Tap them and it comes up on their screen.' : Object.values(this.asked).includes(2) ? 'It\'s on their phone. Keep this open: they come straight in.' : phones.size ? 'Nobody\'s on. Tap a friend and their phone gets a notification.' : L.length || this.here?.up || this.at === 'waiting' ? 'Nobody\'s on right now. Send them the link and keep this open. After the first time you\'ll see each other here.' : 'Looking for who\'s on.');
  }
  /* ---- a friend whose game is shut: a notification on their phone (calls.js). It opens the way into his own room, which is open while this is up ---- */
  async invite(w) {
    this.g.wake(); this.asked[w] = 1; this.show(); let ok = false; for (const q of this.phones.filter(q => q.who === w)) ok = await this.board(q.crew).call(q, { who: called(kept('me')), url: this.url }).catch(() => false) || ok;
    this.asked[w] = ok ? 2 : 3; this.show(); setTimeout(() => { delete this.asked[w]; this.show(); }, 30000);
  }
  board(c) { if (!this.boards.has(c)) this.boards.set(c, new Board(c)); return this.boards.get(c); }
  /* who can be called, and is this one still on the list itself */
  async look() {
    const l = crews(); if (!l.length || !this.board(l[0]).on) return; const all = [], id = kept('id') || kept('id', word()), sub = CAN && Notification.permission === 'granted' && kept('calls') ? await (await this.worker())?.pushManager.getSubscription().catch(() => null) : null;
    for (const c of l) try { const { key, phones } = await this.board(c).read(); this.key = key; const own = phones.find(q => q.id === id); all.push(...phones.filter(q => q.id !== id && q.sub?.endpoint).map(q => ({ ...q, crew: c }))); if (sub && (own?.who !== (kept('me') || 'guest') || own.sub?.endpoint !== sub.endpoint)) await this.board(c).put(id, kept('me') || 'guest', sub.toJSON()); } catch { /* the relay is not there: nobody can be called */ }
    this.mine = !!sub; this.phones = all.filter((q, i) => all.findIndex(p => p.id === q.id) === i); this.title(); this.again();
  }
  /* what is on the panel has changed: the buttons too, if he is not in the middle of something */
  again() { if (this.at === 'waiting' || this.at === 'opening') this.panel(this.at); }
  worker() { return Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 4000))]); }
  async calls(on) {
    if (on && !CAN) { this.panel(APPLE && !inApp ? 'home' : 'barred'); return; } if (on && await Notification.requestPermission() !== 'granted') { if (Notification.permission === 'denied') this.panel('barred'); return; } const w = await this.worker(); if (!w) return;
    try { let sub = await w.pushManager.getSubscription(); if (on) { sub ||= await w.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: this.key }); kept('calls', '1'); } else { kept('calls', ''); await sub?.unsubscribe(); for (const c of crews()) await this.board(c).drop(kept('id')).catch(() => {}); } } catch (e) { console.warn('No calls', e); this.line1('That didn\'t work. Try again in a minute.'); return; } await this.look();
  }
  hall() {
    const l = [LOBBY], me = kept('me') || 'guest', key = l.join(' '); if (this.here?.key === key && this.here.who === me) return; this.here?.close(); this.people = [];
    this.here = new Here(l, me, { list: l => { this.people = l; for (const q of l) pals(q.who); this.show(); }, up: () => this.title(), rum: m => this.g.rum(m), call: m => this.rung(m), knock: async m => { if (m.mark === await mark(own('mine')) && !this.link?.host) this.rung({ ...m, knock: 1 }); }, no: m => { if (this.to?.id === m.id) { this.hang(true); this.panel('busy'); } }, drop: m => { if (this.from?.id === m.id) this.unrung(); } }); this.here.key = key; this.here.busy = this.on; this.title(); this.look();
  }
  /* ---- calling somebody from the list: a room for the two of them, and its code on their screen ---- */
  call(q) {
    this.g.wake(); this.link?.close(); this.to = q; this.them = q.who; const c = code(), at = Date.now(); this.link = this.line(); this.link.open(c); this.panel('ringing');
    const ring = () => { if (this.to !== q) return; if (Date.now() - at > RING) { this.hang(true); this.panel('silent'); return; } if (this.link?.live || ['calling', 'round'].includes(this.at)) return; this.here?.say('call', { to: q.id, code: c }); }; clearInterval(this.bell); this.bell = setInterval(ring, 2500); ring();
  }
  hang(told) { const q = this.to; clearInterval(this.bell); this.to = null; if (!q) return; if (!told) this.here?.say('drop', { to: q.id }); this.link?.close(); this.link = null; }
  /* somebody is calling. If the two of them are calling each other, one of the calls wins, the same one on both sides */
  rung(m) {
    const on = this.on || this.here.busy; if (on || !m.knock && !CODE.test(m.code || '')) { if (on && !m.knock) this.here.say('no', { to: m.id }); return; } if (this.to) { if (this.to.id === m.id && m.id < this.here.id) { this.hang(true); this.from = m; this.act('take'); } return; }
    /* he is waiting for somebody already, on a link: no need to ask him. If both are waiting in each other's rooms, one of them goes back to his own */
    if (this.link && !this.link.host) { if (!m.knock) { this.code = m.code; this.act('join'); } else if (this.here.id < m.id && ['joining', 'asleep', 'lost'].includes(this.at)) this.act('open'); return; } if (this.no === m.code && !m.knock || this.no === m.id && m.knock) return;
    const fresh = this.from?.id !== m.id; this.from = m; clearTimeout(this.fade); this.fade = setTimeout(() => this.unrung(), HUNG); if (!fresh && this.at === 'called') return; this.them = m.who; this.g.hold(); this.panel('called'); this.g.bell();
  }
  unrung() { clearTimeout(this.fade); this.from = null; if (this.at === 'called') this.panel(this.link ? 'waiting' : null); }
  async act(a, b) {
    if (a === 'whatsapp') globalThis.open('https://wa.me/?text=' + encodeURIComponent(`Fight me on ${GAME.name}: ${this.url}`), '_blank', 'noopener'); else if (a === 'share') try { await navigator.share({ text: `Fight me on ${GAME.name}`, url: this.url }); } catch { /* changed his mind */ }
    else if (a === 'copy') try { await navigator.clipboard.writeText(this.url); b.textContent = 'COPIED'; } catch { const L = el('div', 'link', this.url.replace('&', '&amp;')); $('#mates').replaceChildren(L); getSelection().selectAllChildren(L); b.textContent = 'HOLD THE LINK TO COPY'; }
    else if (a === 'open') { if (!kept('me')) { this.panel('me'); return; } this.hang(); this.hall(); this.link?.close(); this.code = null; this.link = this.line(); this.link.open(tab('room') || own('mine')); tab('room', ''); tab('open', '1'); this.here?.say('who'); this.look(); }
    else if (a === 'calls' || a === 'silence') { b.disabled = true; await this.calls(a === 'calls'); b.disabled = false; } else if (a === 'how') { this.quit(); $('#getapp')?.click(); }
    else if (a === 'join') { this.g.wake(); this.link?.close(); this.link = this.line(); this.link.join(this.code); this.knock(); }
    else if (a === 'take') { const m = this.from; clearTimeout(this.fade); this.from = null; this.g.wake(); if (!m) { this.panel(null); return; } if (m.knock) this.act('open'); else { this.code = m.code; this.act('join'); } }
    else if (a === 'no') { const m = this.from; if (m) { this.no = m.knock ? m.id : m.code; this.here.say('no', { to: m.id }); } this.unrung(); } else if (a === 'hang') this.quit();
    else if (a === 'retry') this.act(this.code ? 'join' : 'open'); else if (a === 'out') this.quit(); else if (a === 'shut') this.panel(null); else if (a === 'reload') location.reload(); else if (a === 'paste') this.panel('paste'); else if (a === 'pasted') { if (!this.link1($('#mates input').value)) this.line1('That isn\'t a link to a fight. Copy the whole message and paste it again.'); }
  }
  /* he has followed a link. Whoever sent it may be in the game without having the room open, so it comes up on their screen too */
  async knock() { const l = this.link, m = await mark(this.code); for (let i = 0; i < 20 && l === this.link && !this.on && !l.reply; i++) { this.here?.say('knock', { mark: m }); await new Promise(r => setTimeout(r, 3000)); } }
  line() { const l = new Link({ state: s => { if (l === this.link) this.panel(s); }, open: () => l === this.link && this.met(), lost: () => l === this.link && this.lost(), say: m => l === this.link && this.take(m), quick: p => l === this.link && this.s?.take(p, l.ms / 33.3) }); return l; }
  /* ---- together, and apart ---- */
  met() { this.on = this.was = true; tab('back', (this.host ? 'h' : 'g') + this.link.code); clearInterval(this.bell); this.to = this.from = null; this.reset(); this.top = 0; this.word = ''; this.panel(null); this.here?.set(true); this.kits = {}; this.worn = null; this.boost = this.g.opt.boost ? 1 : 0; this.g.enter(); this.send({ m: 'hello', v: BUILD, who: this.g.opt.who, me: kept('me'), kits: this.g.locker.r.kits, boost: this.boost }); }
  lost() { if (this.gone) return; this.on = false; this.here?.set(false); this.reset(); this.g.exit(); this.panel('lost'); }
  quit(told) {
    if (this.on && !told) this.send({ m: 'bye' }); this.hang(); const l = this.link, was = this.on; this.on = this.was = false; this.here?.set(false); this.link = null; tab('open', ''); tab('back', ''); setTimeout(() => l?.close(), 200); this.reset(); this.code = null; this.panel(null);
    if (location.search.includes('room=')) { const u = new URL(location.href); u.searchParams.delete('room'); u.searchParams.delete('crew'); history.replaceState(null, '', u); } if (was) this.g.exit();
  }
  send(m) { this.link?.send(m); }
  /* ---- who and where ---- */
  pick() { this.send({ m: 'pick', who: this.g.opt.who }); }
  set(ready) { if (ready === this.ready || this.busy) return; this.ready = ready; this.send({ m: 'ready', on: ready }); this.both(); }
  /* both ready: off they go, in the arena either of them chose last */
  both() { this.g.lobby.fill(); clearTimeout(this.soon); if (this.host && this.ready && this.his) this.soon = setTimeout(() => this.start(), 500); }
  place() { this.send({ m: 'place', place: this.g.opt.place }); }
  start() { if (!this.on || !this.host || !this.ready || !this.his || this.busy) return; const { opt } = this.g; this.delay = delayFor(this.link.ms); this.worn = this.dressed(); this.f = word(); this.send({ m: 'start', f: this.f, who: opt.who, foe: opt.foe, place: opt.place, delay: this.delay, worn: this.worn }); this.fight(); }
  async fight() { const run = this.run; this.myQ = this.hisQ = 0; this.hisAt = performance.now(); this.busy = 'LOADING'; this.g.lobby.show('pick'); this.unvote(); const ok = await this.g.begin(); if (!ok && run === this.run) { this.busy = ''; if (this.on) this.stuck(); } }
  stuck() { this.send({ m: 'back', f: this.f, why: 'load' }); this.back(true); this.panel('stuck'); }
  /* how much of the two fighters is here. 1: all of it, and now it is up to them */
  load(q) { if (!this.busy) return; if (q === 1 && this.myQ !== 1) { this.hisAt = performance.now(); this.send({ m: 'load', f: this.f, q: 1 }); } this.myQ = q; this.busy = q < 1 ? `LOADING ${Math.round(q * 100)}%` : `WAITING FOR ${NAMES[this.g.opt.foe]} TO LOAD${this.hisQ ? ` ${Math.round(this.hisQ * 100)}%` : ''}`; this.g.lobby.word(); }
  /* ---- rounds: nobody starts until both are there ---- */
  next() { this.want++; this.send({ m: 'here', f: this.f, n: this.want }); this.go(); }
  go() { if (!this.host || !this.want || this.hisWant !== this.want || this.k === this.want) return; this.k = this.want; this.delay = delayFor(this.link.ms); this.send({ m: 'go', f: this.f, n: this.k, delay: this.delay }); const k = this.k; setTimeout(() => { if (this.on && this.k === k) this.g.round(); }, Math.min(300, this.link.ms / 2)); }
  session(sim, me, hear) { this.s = new Session(sim, { me, n: this.k, delay: this.delay, send: (p, fresh) => this.link?.fast(p, fresh), hear }); return this.s; }
  /* after a fight: another one, other fighters, or home. Both see what the other one has pressed, and either can still change it. The same twice and off they go; not the same, and after a few seconds it is other fighters, so nobody is left waiting. The host says when, or a late change of mind would send them two ways */
  vote(v) { if (this.gone) { this.quit(true); return; } if (v === 'home') { this.send({ m: 'vote', v, n: this.want }); this.quit(); return; } if (this.mine1 === v) return; this.mine1 = v; this.send({ m: 'vote', v, n: this.want }); this.tally(); }
  tally() {
    const a = this.mine1, b = this.his1, apart = a && b && a !== b && !this.gone; if (!apart) { clearInterval(this.tick1); this.tick1 = 0; this.left1 = 0; } else if (!this.tick1) { this.left1 = APART; this.tick1 = setInterval(() => { this.left1--; if (this.left1 > 0) this.tally(); else if (this.host) this.agreed('pick'); else clearInterval(this.tick1); }, 1000); }
    this.g.asked(NAMES[this.g.opt.foe], a, b, this.left1, this.gone); if (a && a === b && this.host) this.agreed(a);
  }
  agreed(v, worn) { if (this.host) { this.worn = worn = this.dressed(); this.send({ m: 'both', v, worn }); } else if (worn) this.worn = worn; this.unvote(); if (v === 'again') this.g.rematch(); else { this.reset(); this.g.leave(); } }
  unvote() { clearInterval(this.tick1); clearTimeout(this.bye1); this.tick1 = this.left1 = 0; this.mine1 = this.his1 = ''; this.gone = false; }
  /* back to the fighters, both of them */
  back(told) { if (!told) this.send({ m: 'back', f: this.f }); this.reset(); this.g.leave(); }
  take(m) {
    const { opt, lobby } = this.g;
    if (m.m === 'hello') { if (m.v !== BUILD) { this.renew(); return; } this.suits(m.kits); if (!this.host) this.boost = m.boost ? 1 : 0; this.theirs(m.who); }
    else if (m.m === 'kits') { this.suits(m.l); if (this.g.state() === 'pick') lobby.fill(); } else if (m.m === 'boost') this.boosted(m.on, true);
    else if (m.m === 'pick') this.theirs(m.who);
    else if (m.m === 'ready') { this.his = !!m.on; if (this.his) this.g.nudge(); this.both(); }
    else if (m.m === 'start' && !this.host) { if (!NAMES[m.who] || !NAMES[m.foe] || m.who === m.foe) return; opt.foe = m.who; opt.who = m.foe; this.f = m.f; this.worn = m.worn; this.delay = Math.max(2, Math.min(MOST, m.delay | 0)); this.g.travel(m.place); this.fight(); }
    else if (m.m === 'place') { this.g.travel(m.place); lobby.fill(); }
    else if (['here', 'go', 'load'].includes(m.m) && m.f !== this.f) return;
    else if (m.m === 'load') { const q = Math.min(1, Math.max(0, +m.q || 0)); if (q !== this.hisQ) { this.hisQ = q; this.hisAt = performance.now(); if (this.myQ === 1) this.load(1); } }
    else if (m.m === 'here') { this.hisWant = m.n; /* he is asking again: the word to go never got there */ if (this.host && m.again && this.k === m.n) this.send({ m: 'go', f: this.f, n: this.k, delay: this.delay }); else this.go(); } else if (m.m === 'go' && !this.host) { if (this.k === m.n || this.want !== m.n) return; this.k = m.n; this.delay = Math.max(2, Math.min(MOST, m.delay | 0)); this.g.round(); }
    else if (m.m === 'vote') { if (m.n !== this.want) return; this.his1 = ['again', 'pick', 'home'].includes(m.v) ? m.v : ''; this.g.nudge(); this.tally(); } else if (m.m === 'both' && !this.host) this.agreed(m.v === 'again' ? 'again' : 'pick', m.worn); else if (m.m === 'back') { if (m.f && m.f !== this.f) return; this.back(true); if (m.why === 'load') this.panel('stuck'); }
    /* gone home from the last screen: that is shown there too, before it closes */
    else if (m.m === 'bye') { if (this.g.state() === 'won') { this.gone = true; this.his1 = 'home'; this.tally(); clearTimeout(this.bye1); this.bye1 = setTimeout(() => { if (this.gone) { this.quit(true); this.panel('left'); } }, 6000); } else { this.quit(true); this.panel('left'); } }
  }
  /* one of them has an older game. Loading the page again gets the newest, and the two find each other again by themselves. Once: after that it is up to them */
  renew() { if (tab('renew') === BUILD) { this.quit(true); this.panel('old'); dispatchEvent(new Event('oldgame')); return; } tab('renew', BUILD); location.reload(); }
  /* both can't be the same man. If both reach for him at once, the host has him */
  theirs(id) { const { opt, lobby } = this.g; if (!CAST.includes(id)) return; if (id === opt.who) { if (this.host) { this.pick(); return; } opt.who = CAST.find(k => k !== id && k !== opt.foe); this.pick(); } opt.foe = id; lobby.fill(); }
  /* ---- a word about the line, in the corner ---- */
  watch() {
    const e = $('#line2'); e.hidden = !this.on; if (!this.on) return; this.waits(); const s = this.s, sim = this.g.sim(); this.held = s?.stuck && sim?.phase === 'fight' ? (this.held || 0) + 1 : 0;
    const waiting = this.held > 2 || this.want > this.k && this.want && this.g.state() === 'play' || this.mine1 && !this.his1; e.textContent = waiting ? 'WAITING FOR ' + NAMES[this.g.opt.foe] : `${Math.round(this.link.ms)} ms${this.link.way === 'relay' ? ', by way of a server' : ', straight'}`; e.classList.toggle('late', !!waiting);
    this.noted(); if (s?.split) { console.warn('Out of step', s.t, s.marks, s.theirs); this.back(); this.panel('split'); }
  }
  /* while a fight is loading: once a second how far this side is, and now and then again that it is ready, in case that got lost */
  waits() {
    this.beats = (this.beats || 0) + 1; if (!this.f) return; if (this.busy && this.beats % 4 === 0) this.send({ m: 'load', f: this.f, q: this.myQ }); if (this.want > this.k && this.beats % 12 === 0) this.send({ m: 'here', f: this.f, n: this.want, again: 1 });
    if (this.busy && this.myQ === 1 && this.hisQ < 1 && performance.now() - this.hisAt > STUCK) this.stuck();
  }
  /* how the line did, on the last screen */
  report() { return this.word || ''; }
  /* kept, so it can still be read once the fight is over: INVITE A FRIEND shows it */
  noted() {
    const s = this.s?.stats, l = this.link; if (!s || !l || s.steps < 300) return; const ms = Math.round(l.ms); this.top = Math.max(this.top || 0, ms);
    this.word = `${l.way === 'relay' ? `By way of a server (${l.seen ? 'your two networks wouldn\'t join up' : 'your network blocks straight connections'})` : 'Straight to each other'}, ${ms} ms there and back, ${this.top} at worst, froze for ${(s.waits / 60).toFixed(1)} s`; kept('last', this.word);
  }
}
