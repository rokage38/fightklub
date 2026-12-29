/* The meeting place for FIGHT KLUB. It runs on Cloudflare, close to whoever is playing, and does two things:
   1. Rooms, for people whose phone companies do not let two devices talk straight to each other. Whatever one side sends is handed on to the other.
   2. Calls: a crew keeps here how to reach each other's phones, and a call is passed on to a phone whose game is shut.
   It can't read any of it: the game locks everything with a code that only the players have. The one key it needs, to sign calls with, it makes for itself the first time and never shows, so there is nothing to look after. How to put it up: README.md */
import { DurableObject } from 'cloudflare:workers';
/* pages that may use it. Anybody can say they are one of these, so it is a fence and not a lock: the size and the numbers below are what keep it from being worth abusing */
const FROM = /^https:\/\/rokage38\.github\.io$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/, PATH = /^\/([0-9a-f]{28})\/([abh])$/, BOARD = /^\/calls\/([0-9a-f]{28})$/;
const MOST = 8, HALL = 48, BIG = 16384;      // people in a room, in the one everybody with the game open is in (h), and bytes in a message: a hello is about 4000, a press 80. A phone that has gone out of range still counts for some minutes
const PHONES = 24, NOTE = 3000, HOURLY = 120;      // on a crew's board: phones, letters about each, and calls an hour
/* the only places a call may be passed on to: Google, Apple, Mozilla and Microsoft, who run the notifications of every browser */
const POST = /^https:\/\/(fcm\.googleapis\.com|[\w-]+\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[\w.-]+\.notify\.windows\.com)\//;
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), EC = { name: 'ECDSA', namedCurve: 'P-256' };

export class Room extends DurableObject {
  constructor(state, env) { super(state, env); state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('?', '!')); }      // still there? answered without waking the room up
  fetch(request) {
    const side = new URL(request.url).pathname.slice(-1); if (this.ctx.getWebSockets().length >= (side === 'h' ? HALL : MOST)) return new Response('Full', { status: 429 });
    const { 0: his, 1: ours } = new WebSocketPair(); this.ctx.acceptWebSocket(ours, [side]); return new Response(null, { status: 101, webSocket: his });
  }
  /* a is whoever opened the room and b whoever came: each hears the other. In h everybody hears everybody */
  webSocketMessage(from, data) {
    if (typeof data === 'string' || data.byteLength > BIG) { from.close(1009, 'No'); return; }
    const [side] = this.ctx.getTags(from), to = side === 'a' ? 'b' : side === 'b' ? 'a' : 'h';
    for (const ws of this.ctx.getWebSockets(to)) if (ws !== from) try { ws.send(data); } catch { /* he has just gone */ }
  }
  webSocketClose(ws) { try { ws.close(); } catch { /* closed already */ } }

  /* ---- a crew's board: a locked note for each phone, by a name that means nothing here ---- */
  async phones() { return Object.fromEntries(await this.ctx.storage.list({ prefix: 'p' })); }
  async put(id, note) { const k = 'p' + id; if (!await this.ctx.storage.get(k) && (await this.ctx.storage.list({ prefix: 'p' })).size >= PHONES) return false; await this.ctx.storage.put(k, note); return true; }
  async drop(id) { await this.ctx.storage.delete('p' + id); }
  /* may there be another call this hour */
  async another() { const h = Math.floor(Date.now() / 3600000), c = await this.ctx.storage.get('calls'), n = c?.h === h ? c.n + 1 : 1; if (n > HOURLY) return false; await this.ctx.storage.put('calls', { h, n }); return true; }

  /* ---- the key, in one object of its own ---- */
  async key() {
    if (this.pair) return this.pair; let k = await this.ctx.storage.get('key'); if (!k) { const p = await crypto.subtle.generateKey(EC, true, ['sign', 'verify']); k = { own: await crypto.subtle.exportKey('jwk', p.privateKey), open: b64(await crypto.subtle.exportKey('raw', p.publicKey)) }; await this.ctx.storage.put('key', k); }
    return this.pair = { open: k.open, own: await crypto.subtle.importKey('jwk', k.own, EC, false, ['sign']) };
  }
  async open() { return (await this.key()).open; }
  async signed(place) {
    const { own, open } = await this.key(), say = o => b64(new TextEncoder().encode(JSON.stringify(o))), t = `${say({ typ: 'JWT', alg: 'ES256' })}.${say({ aud: place, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://rokage38.github.io/fightklub/' })}`;
    return `vapid t=${t}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, own, new TextEncoder().encode(t)))}, k=${open}`;
  }
}

const room = (env, name) => env.ROOM.get(env.ROOM.idFromName(name), { locationHint: 'me' });
async function calls(request, env, name) {
  const board = room(env, 'calls ' + name), from = request.headers.get('Origin'), say = (o, status = 200) => Response.json(o, { status, headers: { 'Access-Control-Allow-Origin': from, 'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } });
  if (request.method === 'OPTIONS') return say({}); if (request.method === 'GET') return say({ key: await room(env, 'key').open(), phones: await board.phones() });
  const text = await request.text(); if (text.length > BIG) return say({}, 413); let m; try { m = JSON.parse(text); } catch { return say({}, 400); } if (!m || typeof m !== 'object') return say({}, 400);
  const id = /^[0-9a-f]{12}$/.test(m.id); if (request.method === 'PUT') return id && typeof m.note === 'string' && m.note.length <= NOTE ? say({}, await board.put(m.id, m.note) ? 200 : 429) : say({}, 400); if (request.method === 'DELETE') { if (id) await board.drop(m.id); return say({}); }
  /* a call: already locked for that one phone, so only the envelope is put on here */
  if (request.method !== 'POST' || typeof m.to !== 'string' || typeof m.body !== 'string' || !(POST.test(m.to) || env.TRY && m.to.startsWith(env.TRY))) return say({}, 400); if (!await board.another()) return say({}, 429);
  const r = await fetch(m.to, { method: 'POST', headers: { Authorization: await room(env, 'key').signed(new URL(m.to).origin), TTL: '180', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream' }, body: Uint8Array.from(atob(m.body), c => c.charCodeAt(0)) });
  return say({ status: r.status });      // 201: on its way. 404 or 410: that phone has turned them off
}

export default {
  fetch(request, env) {
    const at = new URL(request.url).pathname, way = at.match(PATH), board = at.match(BOARD); if (!way && !board) return new Response('FIGHT KLUB relay: working. If you can read this, online play works for you.\n', { headers: { 'content-type': 'text/plain' } });
    if (!FROM.test(request.headers.get('Origin') || '')) return new Response('No', { status: 403 }); if (board) return calls(request, env, board[1]);
    return request.headers.get('Upgrade') === 'websocket' ? room(env, way[1]).fetch(request) : new Response('No', { status: 426 });
  },
};
