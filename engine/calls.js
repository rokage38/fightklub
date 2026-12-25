/* Calling a friend whose game is shut: a notification on their phone, by way of our own relay (relay/). A phone is only on a crew's board if whoever it belongs to pressed the button for it.
   What is on the board is locked with the crew's code, and the call itself is locked for that one phone, so neither the relay nor Google or Apple can read who is calling whom. */
import { RELAY, lockbox } from './meet.js';
const enc = new TextEncoder(), S = globalThis.crypto?.subtle, EC = { name: 'ECDH', namedCurve: 'P-256' }, raw = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
const join = (...p) => { const o = new Uint8Array(p.reduce((n, q) => n + q.length, 0)); let i = 0; for (const q of p) { o.set(q, i); i += q.length; } return o; };
const base = () => (globalThis.RELAY || RELAY).replace(/^ws/, 'http');
/* one message, locked for one phone: RFC 8291 */
export async function seal(sub, text) {
  const his = raw(sub.keys.p256dh), me = await S.generateKey(EC, true, ['deriveBits']), mine = new Uint8Array(await S.exportKey('raw', me.publicKey)), salt = crypto.getRandomValues(new Uint8Array(16));
  const both = new Uint8Array(await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', his, EC, false, []) }, me.privateKey, 256)), out = async (ikm, salt, info, n) => new Uint8Array(await S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await S.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
  const ikm = await out(both, raw(sub.keys.auth), join(enc.encode('WebPush: info\0'), his, mine), 32), key = await S.importKey('raw', await out(ikm, salt, enc.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']), iv = await out(ikm, salt, enc.encode('Content-Encoding: nonce\0'), 12);
  return join(salt, [0, 0, 16, 0, 65], mine, new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, key, join(enc.encode(text), [2]))));
}
/* one crew's board */
export class Board {
  constructor(crew) { this.box = lockbox('calls ' + crew); }
  get on() { return !!base(); }
  async ask(method, m) { const { name } = await this.box, r = await fetch(`${base()}/calls/${name}`, { method, headers: m ? { 'content-type': 'application/json' } : {}, body: m && JSON.stringify(m), signal: AbortSignal.timeout(9000) }); if (!r.ok) throw Error('relay ' + r.status); return r.json(); }
  /* [{ id, who, sub }], and the key a phone has to be told before it takes calls from here */
  async read() { const { open } = await this.box, { key, phones } = await this.ask('GET'), l = []; for (const [k, note] of Object.entries(phones)) try { l.push({ ...JSON.parse(await open(note)), id: k.slice(1) }); } catch { /* not ours */ } return { key: raw(key), phones: l }; }
  async put(id, who, sub) { await this.ask('PUT', { id, note: await (await this.box).shut(JSON.stringify({ who, sub })) }); }
  async drop(id) { await this.ask('DELETE', { id }); }
  /* true if it is on its way */
  async call(phone, m) { const { status } = await this.ask('POST', { to: phone.sub.endpoint, body: b64(await seal(phone.sub, JSON.stringify(m))) }); if (status === 404 || status === 410) this.drop(phone.id).catch(() => {}); return status >= 200 && status < 300; }
}
