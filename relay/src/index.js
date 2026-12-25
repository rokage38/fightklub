/* The meeting place for FIGHT KLUB, for people whose phone companies do not let two devices talk straight to each other. It runs on Cloudflare, close to both of them.
   Each room is one small object that hands on whatever one side sends to the other. It keeps nothing, and it can't read any of it: the game locks everything with a code that only the players have.
   Nothing in here is a secret, and there is no key to look after. How to put it up: README.md */
import { DurableObject } from 'cloudflare:workers';
/* pages that may use it. Anybody can say they are one of these, so it is a fence and not a lock: the size and the numbers below are what keep it from being worth abusing */
const FROM = /^https:\/\/rokage38\.github\.io$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/, PATH = /^\/([0-9a-f]{28})\/([abh])$/;
const MOST = 8, BIG = 16384;      // people in a room, and bytes in a message: a hello is about 4000, a press 80

export class Room extends DurableObject {
  constructor(state, env) { super(state, env); state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('?', '!')); }      // still there? answered without waking the room up
  fetch(request) {
    if (this.ctx.getWebSockets().length >= MOST) return new Response('Full', { status: 429 });
    const { 0: his, 1: ours } = new WebSocketPair(); this.ctx.acceptWebSocket(ours, [new URL(request.url).pathname.slice(-1)]); return new Response(null, { status: 101, webSocket: his });
  }
  /* a is whoever opened the room and b whoever came: each hears the other. In h everybody hears everybody */
  webSocketMessage(from, data) {
    if (typeof data === 'string' || data.byteLength > BIG) { from.close(1009, 'No'); return; }
    const [side] = this.ctx.getTags(from), to = side === 'a' ? 'b' : side === 'b' ? 'a' : 'h';
    for (const ws of this.ctx.getWebSockets(to)) if (ws !== from) try { ws.send(data); } catch { /* he has just gone */ }
  }
  webSocketClose(ws) { try { ws.close(); } catch { /* closed already */ } }
}

export default {
  fetch(request, env) {
    const way = new URL(request.url).pathname.match(PATH); if (!way) return new Response('FIGHT KLUB relay: working. Send this page\'s address to whoever looks after the game.\n', { headers: { 'content-type': 'text/plain' } });
    if (request.headers.get('Upgrade') !== 'websocket' || !FROM.test(request.headers.get('Origin') || '')) return new Response('No', { status: 403 });
    return env.ROOM.get(env.ROOM.idFromName(way[1]), { locationHint: 'me' }).fetch(request);
  },
};
