/* The line between two players. They find each other in a room (meet.js), then try for a straight connection between the two devices, which is the quickest there is.
   Some countries and some phone networks do not let two devices talk straight to each other. Then everything goes through whichever of the room's servers answers quickest, over an ordinary secure web connection.
   Either way there are two ways to send: sure, in order and never lost, for who picked whom and when to start, and quick and careless, for button presses (net.js makes good what gets lost).
   The guest makes the offer: whoever opened the room leaves the page to send the link, and an offer made before that would have gone stale by the time anyone came. */
import { CODE, Meet, code as fresh, word } from './meet.js';
const ICE = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }], SILENT = 9000, DIRECT = 5000, wait = ms => new Promise(r => setTimeout(r, ms));
export { CODE };
/* every way to reach this device, in one note. Once the outside world has told him his address there is nothing more worth waiting for, and two seconds is plenty in any case */
const all = pc => pc.iceGatheringState === 'complete' ? null : Promise.race([wait(2000), new Promise(r => { pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && r()); pc.addEventListener('icecandidate', e => / typ srflx/.test(e.candidate?.candidate || '') && setTimeout(r, 250)); })]);

export class Link {
  /* on: { state(what), open(), lost(), say(message), quick(packet) }. state: opening, waiting, joining, asleep, calling, round, gone, down, blocked */
  constructor(on) { this.on = on; this.host = false; this.live = false; this.ms = 80; this.shut = false; this.turn = 0; this.way = ''; }
  get url() { const u = new URL(location.href); const c = u.searchParams.has('cards'); u.search = ''; u.hash = ''; if (c) u.searchParams.set('cards', ''); if ('next' in document.body.dataset) u.searchParams.set('next', ''); u.searchParams.set('room', this.code); return u.href; }
  tell(s) { if (!this.shut) this.on.state(s); }
  room(host) { this.meet = new Meet(this.code, host, { up: () => this.came(), say: (m, s) => this.hear(m, s), bytes: b => { if (this.live && this.via) this.got(b); } }); }
  came() { if (!this.met) { this.met = true; if (this.host) this.tell('waiting'); } if (this.host && !this.live) this.meet.say({ t: 'here' }); }
  /* nobody to meet through: say so instead of waiting for ever */
  async doubt(me) { await wait(14000); if (!this.met && !this.shut && me === this.turn) { this.tell('down'); return; } }

  /* ---- whoever opens the room ---- */
  open(code) { this.host = true; this.code = code || fresh(); this.tell('opening'); this.room(true); this.doubt(this.turn); }
  async answer(m) {
    if (m.id === this.id) { if (this.note) this.meet.say(this.note); return; } if (this.live && performance.now() - this.heard < 4000) return; if (this.live) this.cut();
    this.id = m.id; this.note = null; this.tell('calling'); /* a phone that allows no straight lines at all (an iPhone in Lockdown Mode), this one or the other: he still has to hear back, or he waits for ever instead of going by way of the server */
    const none = () => { this.note = { t: 'answer', id: m.id, sdp: '' }; this.meet.say(this.note); }, pc = this.peer(); if (!pc || !m.sdp) { none(); return; } pc.ondatachannel = e => this.channel(e.channel);
    try { await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await all(pc); if (pc !== this.pc) return; this.sdp = pc.localDescription.sdp; this.note = { t: 'answer', id: m.id, sdp: this.sdp }; this.meet.say(this.note); } catch (e) { console.warn('No straight line', e); if (pc === this.pc) none(); }
  }

  /* ---- whoever follows the link ---- */
  async join(code) {
    this.code = code; const me = ++this.turn, on = () => !this.shut && me === this.turn, late = () => on() && !this.live; if (!this.meet) { this.room(false); this.doubt(me); } this.tell('joining');
    for (let n = 0; late(); n++) {
      const id = this.id = word(); this.reply = null; this.pongs = new Map(); let sdp = ''; const pc = this.peer(); if (pc) try { this.channel(pc.createDataChannel('sure')); this.channel(pc.createDataChannel('quick', { ordered: false, maxRetransmits: 0 })); await pc.setLocalDescription(await pc.createOffer()); await all(pc); sdp = this.sdp = pc.localDescription.sdp; } catch (e) { console.warn('No straight line', e); }
      /* he may be a while: he is still in the chat he sent the link from. A new offer now and then, because an old one stops working */
      this.ask = () => this.meet.say({ t: 'offer', id, sdp }); for (let i = 0; i < 200 && late() && !this.reply; i++) { if (i % 6 === 0) this.ask(); if (i === 28) this.tell('asleep'); await wait(250); } this.ask = null; if (!late()) return; if (!this.reply) continue;
      this.tell('calling'); let tried = false; if (sdp && this.reply.sdp) try { await pc.setRemoteDescription({ type: 'answer', sdp: this.reply.sdp }); tried = true; } catch (e) { console.warn('No straight line', e); }
      /* while that is being tried, how quick is each server, in case it comes to that */
      const t0 = performance.now(); for (let i = 0; late() && performance.now() - t0 < (tried ? DIRECT : 1500) && !(pc?.connectionState === 'failed' && i > 8); i++) { if (i % 2 === 0 && i < 24) for (const s of this.meet.up) this.meet.say({ t: 'ping', at: performance.now() }, s); await wait(150); } if (!late()) return;
      this.tell('round'); for (let i = 0; i < 40 && late(); i++) { const s = this.best(); if (s && i % 4 === 0) this.meet.say({ t: 'round', id, s: this.meet.servers.indexOf(s) }); await wait(250); } if (!late()) return;
      if (n > 1) { this.tell('blocked'); return; }
    }
  }
  /* the quickest, there and back and with how often it can be used */
  best() { let b, ms = 1e9; for (const [s, l] of this.pongs) if (s.up && l.length) { const m = [...l].sort((a, b) => a - b)[l.length >> 1] - l.length * 4 + (s.at.gap || 45) * 2; if (m < ms) { ms = m; b = s; } } return b; }

  /* ---- what is said in the room ---- */
  hear(m, s) {
    if (this.shut) return;
    if (m.t === 'here' && !this.host) this.ask?.(); else if (m.t === 'offer' && this.host) this.answer(m); else if (m.t === 'answer' && !this.host && m.id === this.id && !this.reply) this.reply = m;
    else if (m.t === 'ping') this.meet.say({ t: 'pong', at: m.at }, s); else if (m.t === 'pong') { const l = this.pongs?.get(s) || []; l.push(performance.now() - m.at); this.pongs?.set(s, l); }
    else if (m.t === 'round' && this.host && m.id === this.id) { this.meet.say({ t: 'rounded', id: m.id, s: m.s }); if (!this.via) this.around(this.meet.servers[m.s]); } else if (m.t === 'rounded' && !this.host && m.id === this.id && !this.via) this.around(this.meet.servers[m.s]);
    /* the sure way, by the servers: numbered, said again until it is answered, and heard in order */
    else if (m.t === 'sure' && m.id === this.id && this.via) { this.heard = performance.now(); this.meet.say({ t: 'ok', id: m.id, n: m.n }); if (m.n >= this.next) this.early.set(m.n, m.m); while (this.early.has(this.next)) { const q = this.early.get(this.next); this.early.delete(this.next++); this.on.say(q); } } else if (m.t === 'ok' && m.id === this.id) this.owed?.delete(m.n);
  }

  /* ---- straight ---- */
  peer() {
    this.pc?.close(); this.sure = this.quick = null; this.up = 0; let pc; try { pc = this.pc = new RTCPeerConnection({ iceServers: ICE }); } catch { return this.pc = null; } let t;
    pc.onconnectionstatechange = () => { if (pc !== this.pc || this.via) return; clearTimeout(t); const s = pc.connectionState; if (s === 'failed') { if (this.live) this.drop(); } else if (s === 'disconnected') t = setTimeout(() => { if (pc === this.pc && this.live) this.drop(); }, SILENT); }; return pc;
  }
  channel(c) {
    c.binaryType = 'arraybuffer'; const pc = this.pc; this[c.label === 'sure' ? 'sure' : 'quick'] = c; c.onopen = () => { if (pc === this.pc && ++this.up === 2 && !this.live) this.begin('direct'); }; c.onclose = () => { if (pc === this.pc && this.live && !this.via) this.drop(); };
    c.onmessage = ({ data }) => { if (pc !== this.pc || this.via) return; if (typeof data !== 'string') { this.got(data); return; } this.heard = performance.now(); let m; try { m = JSON.parse(data); } catch { return; } this.on.say(m); };
  }
  /* ---- by way of a server. Once one of them has said so both go round, even if the straight way has just opened for one: they must not end up on different lines ---- */
  around(s) { if (!s) return; this.live = false; this.via = s; this.pc?.close(); this.pc = null; this.n = 0; this.next = 0; this.early = new Map(); this.owed = new Map(); this.begin('relay'); }

  /* what this device knows about why there is no straight line: if the outside world never told it its address, the network it is on does not let that kind of traffic through */
  get seen() { return / typ srflx/.test(this.sdp || ''); }
  begin(way) { this.way = way; this.live = true; this.heard = performance.now(); this.beat(++this.pulse || (this.pulse = 1)); this.on.open(); }
  got(b) {
    this.heard = performance.now(); const d = new DataView(b), k = b.byteLength && d.getUint8(0); if (k === 1 || k === 4) this.on.quick(b); else if (b.byteLength === 9 && k === 2) { d.setUint8(0, 3); this.fast(b, true); } else if (b.byteLength === 9 && k === 3) { const at = d.getFloat64(1), ms = performance.now() - at; if (at === this.echo) return; this.echo = at; if (ms >= 0 && ms < 5000) this.ms = this.clocked ? this.ms + (ms - this.ms) * .15 : ms; this.clocked = true; }
  }
  /* how long there and back, twice a second, and whether he is still there at all */
  async beat(me) {
    this.clocked = false; while (this.live && me === this.pulse) {
      const b = new ArrayBuffer(9), d = new DataView(b); d.setUint8(0, 2); d.setFloat64(1, performance.now()); this.fast(b, true); if (this.owed) for (const [n, q] of this.owed) if (performance.now() - q.at > 900) { q.at = performance.now(); this.meet.say({ t: 'sure', id: this.id, n, m: q.m }); }
      await wait(500); if (!document.hidden && performance.now() - this.heard > SILENT * (this.via ? 1.2 : 2)) this.drop();
    }
  }
  send(m) { if (this.via) { const n = this.n++; this.owed.set(n, { m, at: performance.now() }); this.meet.say({ t: 'sure', id: this.id, n, m }); } else if (this.sure?.readyState === 'open') this.sure.send(JSON.stringify(m)); }
  /* no queue: every packet says again whatever he has not said he has. now: there is a new press in it. By way of a server, the ones with nothing new are thinned out */
  fast(b, now) {
    /* it goes by every server that can keep up, and whichever gets it there first counts. The same packet twice does no harm */
    if (this.via) { const t = performance.now(); for (const s of this.meet.up) { const gap = s.at.gap || 45; if (s !== this.via && gap > 200 || t - (s.sent || 0) < (now ? s === this.via ? 0 : gap / 2 : gap)) continue; if (!now || b.byteLength > 9) s.sent = t; this.meet.bytes(b, s); } return; }
    const q = this.quick; if (q?.readyState === 'open' && q.bufferedAmount < 4000) try { q.send(b); } catch { /* closing */ }
  }
  cut() { this.live = false; this.pulse++; this.via = null; this.owed = null; this.pc?.close(); this.pc = null; this.on.lost(); }
  /* he has gone. The room stays, so both go back to where they can meet again */
  drop() { if (!this.live) return; this.cut(); if (this.shut) return; if (this.host) { this.id = null; this.meet.say({ t: 'here' }); } else this.join(this.code); }
  close() { this.shut = true; this.turn++; this.live = false; this.pc?.close(); this.pc = null; this.meet?.close(); }
}
