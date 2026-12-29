/* Where two players find each other, our own relay (relay/), if it is up, and free public message servers (MQTT over a secure web connection). Both sides join the same topic on all of them at once, so one that is down or blocked does not matter.
   Everybody can listen in on a public server, so what goes over it is locked with a key made from the room's code, and the topic does not give the code away.
   It carries the two notes a straight connection needs (link.js), and the fight itself if a straight connection can't be had. */
/* gap: how many ms apart it will carry packets before it starts to drop or hold them (tools/servers.mjs). Good for saying hello is not always good for a fight */
/* our own relay: its address, once somebody has put it up (relay/README.md). It is not a secret */
export const RELAY = 'wss://fightklub.fightklub-game.workers.dev';
export const SERVERS = [...(RELAY ? [{ url: RELAY, own: true, gap: 33 }] : []), { url: 'wss://broker.hivemq.com:8884/mqtt', gap: 45 }, { url: 'wss://broker.emqx.io:8084/mqtt', gap: 110 }, { url: 'wss://public.cloud.shiftr.io:443', user: 'public', pass: 'public', gap: 400 }, { url: 'wss://mqtt.eclipseprojects.io:443/mqtt', gap: 110 }];
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', enc = new TextEncoder(), dec = new TextDecoder(), PULSE = 15000;
export const CODE = /^[A-HJKMNP-Z2-9]{10}$/, code = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => LETTERS[b % LETTERS.length]).join('');
export const word = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('');

/* something kept on the relay for a while: the name to keep it under, and how to shut and open it. All from a code only the players have */
export async function lockbox(code) {
  const S = crypto.subtle, name = Array.from(new Uint8Array(await S.digest('SHA-256', enc.encode('box ' + code))).subarray(0, 14), b => b.toString(16).padStart(2, '0')).join(''), key = await S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(name), iterations: 60000 }, await S.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return { name, shut: async t => { const iv = crypto.getRandomValues(new Uint8Array(12)); return btoa(String.fromCharCode(...iv, ...new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(t))))); }, open: async t => { const b = Uint8Array.from(atob(t), c => c.charCodeAt(0)); return dec.decode(await S.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, key, b.subarray(12))); } };
}

/* ---- one server: just enough MQTT 3.1.1 to listen to one topic and send to another ---- */
const text = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
function packet(kind, ...parts) { const n = parts.reduce((a, p) => a + p.length, 0), head = [kind]; let v = n; do { const b = v & 127; v >>= 7; head.push(v ? b | 128 : b); } while (v); const out = new Uint8Array(head.length + n); out.set(head); let at = head.length; for (const p of parts) { out.set(p, at); at += p.length; } return out; }
class Server {
  /* on: { up(), got(bytes) } */
  constructor(at, hear, on, to, path) { Object.assign(this, { at, hear, on, to, path }); this.up = this.shut = false; this.fails = 0; this.open(); }
  open() {
    if (this.shut) return; clearTimeout(this.again); let ws; try { ws = new WebSocket(this.at.url, 'mqtt'); } catch { this.retry(); return; } this.ws = ws; this.up = false; this.rest = new Uint8Array(0); this.heard = Date.now(); ws.binaryType = 'arraybuffer';
    const late = setTimeout(() => { if (ws === this.ws && !this.up) this.lose(ws); }, 9000);
    ws.onopen = () => { const { user, pass } = this.at; ws.send(packet(0x10, text('MQTT'), [4, 2 | (user ? 0xC0 : 0), 0, 60], text('g' + word()), user ? text(user) : [], user ? text(pass) : [])); };
    ws.onmessage = e => { if (ws === this.ws) this.read(new Uint8Array(e.data), late); }; ws.onclose = ws.onerror = () => { clearTimeout(late); this.lose(ws); };
  }
  read(b, late) {
    this.heard = Date.now(); const all = new Uint8Array(this.rest.length + b.length); all.set(this.rest); all.set(b, this.rest.length); let i = 0;
    for (;;) {
      let n = 0, k = 1, m = 1, q; do { if (i + k >= all.length || k > 4) { this.rest = all.slice(i); return; } q = all[i + k++]; n += (q & 127) * m; m *= 128; } while (q & 128);
      if (i + k + n > all.length) { this.rest = all.slice(i); return; } const kind = all[i] >> 4, body = all.subarray(i + k, i + k + n); i += k + n;
      if (kind === 2) { if (body[1]) { this.lose(this.ws); return; } this.send(packet(0x82, [0, 1], text(this.hear), [0])); } else if (kind === 9) { clearTimeout(late); this.up = true; this.fails = 0; this.on.up(this); } else if (kind === 3) { const t = body[0] << 8 | body[1]; this.on.got(body.slice(2 + t), this); }
    }
  }
  /* to the other side: the one topic he listens to */
  pub(b) { return this.send(packet(0x30, this.to, b)); }
  send(b) { if (this.ws?.readyState === 1) try { this.ws.send(b); return true; } catch { /* closing */ } return false; }
  lose(ws) { if (ws !== this.ws || this.shut) return; this.up = false; this.ws = null; try { ws.close(); } catch { /* gone already */ } this.retry(); }
  retry() { this.again = setTimeout(() => this.open(), Math.min(8000, 700 * 2 ** this.fails++)); }
  /* a phone that has been away comes back to connections that look open and are not */
  poke(ms) { if (!this.ws) { this.fails = 0; this.open(); return; } const at = Date.now(), ws = this.ws; this.send(packet(0xC0)); setTimeout(() => { if (ws === this.ws && this.heard < at) { this.fails = 0; this.lose(ws); } }, ms); }
  close() { this.shut = true; clearTimeout(this.again); try { this.ws?.close(); } catch { /* gone already */ } this.ws = null; this.up = false; }
}

/* ---- our own relay: nothing to say hello to, whatever is sent is handed on. '?' is answered with '!' ---- */
class Relay extends Server {
  open() {
    if (this.shut) return; clearTimeout(this.again); let ws; try { ws = new WebSocket(`${this.at.url}/${this.path}`); } catch { this.retry(); return; } this.ws = ws; this.up = false; this.heard = Date.now(); ws.binaryType = 'arraybuffer';
    const late = setTimeout(() => { if (ws === this.ws && !this.up) this.lose(ws); }, 9000);
    ws.onopen = () => { if (ws !== this.ws) return; clearTimeout(late); this.up = true; this.fails = 0; this.on.up(this); };
    ws.onmessage = e => { if (ws !== this.ws) return; this.heard = Date.now(); if (typeof e.data !== 'string') this.on.got(new Uint8Array(e.data), this); }; ws.onclose = ws.onerror = () => { clearTimeout(late); this.lose(ws); };
  }
  pub(b) { return this.send(b); }
  poke(ms) { if (!this.ws) { this.fails = 0; this.open(); return; } const at = Date.now(), ws = this.ws; this.send('?'); setTimeout(() => { if (ws === this.ws && this.heard < at) { this.fails = 0; this.lose(ws); } }, ms); }
}

/* ---- the room, on all of them ---- */
export class Meet {
  /* host: which of the two this is. hall: a room for any number, where everybody hears everybody. on: { up(), say(message, server), bytes(buffer, server) } */
  constructor(code, host, on, hall) {
    this.hall = hall; this.on = on; this.shut = false; this.servers = []; this.seen = new Set(); this.ready = this.start(code, host);
    this.pulse = setInterval(() => { for (const s of this.servers) if (s.ws) s.poke(9000); }, PULSE); this.back = () => { if (!document.hidden) for (const s of this.servers) s.poke(2500); }; globalThis.document?.addEventListener('visibilitychange', this.back); globalThis.addEventListener?.('online', this.back);
  }
  async start(code, host) {
    const S = crypto.subtle, topic = 'fk/' + Array.from(new Uint8Array(await S.digest('SHA-256', enc.encode('topic ' + code))).subarray(0, 14), b => b.toString(16).padStart(2, '0')).join('');
    this.key = await S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(topic), iterations: 60000 }, await S.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    if (this.shut) return; const [mine, his] = this.hall ? ['h', 'h'] : host ? ['a', 'b'] : ['b', 'a']; const to = text(`${topic}/${mine}`);
    this.servers = (globalThis.MEET || SERVERS).map(at => new (at.own ? Relay : Server)(at, `${topic}/${his}`, { up: s => this.on.up(s), got: (b, s) => this.got(b, s) }, to, `${topic.slice(3)}/${mine}`));
  }
  get up() { return this.servers.filter(s => s.up); }
  /* is this device still on the internet at all: does anybody answer */
  async alive(ms = 2000) { const t = Date.now(); for (const s of this.servers) if (s.ws) s.poke(9000); while (Date.now() - t < ms) { await new Promise(r => setTimeout(r, 100)); if (this.servers.some(s => s.up && s.heard > t)) return true; } return false; }
  async lock(kind, data) { const iv = crypto.getRandomValues(new Uint8Array(12)), plain = new Uint8Array(1 + data.byteLength); plain[0] = kind; plain.set(new Uint8Array(data.buffer || data), 1); const shut = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, plain)), out = new Uint8Array(12 + shut.length); out.set(iv); out.set(shut, 12); return out; }
  async got(b, s) {
    let plain; try { plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, this.key, b.subarray(12))); } catch { return; } if (this.shut) return;
    if (plain[0]) { this.on.bytes(plain.slice(1).buffer, s); return; } let m; try { m = JSON.parse(dec.decode(plain.subarray(1))); } catch { return; }
    if (m.u) { if (this.seen.has(m.u)) return; this.seen.add(m.u); if (this.seen.size > 400) this.seen.delete(this.seen.values().next().value); } this.on.say(m, s);
  }
  /* to everyone who is up, heard once; or to one server only */
  async say(m, only) { if (!this.key) return; const p = await this.lock(0, enc.encode(JSON.stringify(only ? m : { ...m, u: word() }))); for (const s of only ? [only] : this.up) s.pub(p); }
  async bytes(b, s) { const p = await this.lock(1, b); if (s.ws && s.ws.bufferedAmount < 3000) s.pub(p); }
  close() { this.shut = true; clearInterval(this.pulse); globalThis.document?.removeEventListener('visibilitychange', this.back); globalThis.removeEventListener?.('online', this.back); for (const s of this.servers) s.close(); }
}
