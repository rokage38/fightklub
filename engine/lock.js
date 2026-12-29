/* Story mode is only for whoever has the code, for now. Its words and films are in world/sealed, encrypted with that code (AES-256), and nothing in this repository can open them: tools/seal.mjs makes them from a folder that is kept elsewhere.
   A device where the code was typed once keeps the key. */
export const TURNS = 600000, plain = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const KEY = 'fkstorybox', at = n => new URL(`../world/sealed/${n}.bin`, import.meta.url).href;
let key = null, films = {}, all = null;
const get = async n => { const r = await fetch(at(n)); if (!r.ok) throw Error(`${n}: ${r.status}`); return new Uint8Array(await r.arrayBuffer()); }, undo = (k, d) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.subarray(0, 12) }, k, d.subarray(12)), whole = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
/* the words, if this key fits. false: it doesn't. Throws if the file could not be fetched */
async function read(k, d) { try { const b = JSON.parse(new TextDecoder().decode(await undo(k, d.subarray(16)))); key = k; films = b.films; return b; } catch { return false; } }
/* with the key this device kept, if it has one */
export const kept = () => all ||= (async () => { let s; try { s = localStorage[KEY]; } catch { /* not allowed here */ } if (!s) return false; return read(await whole(Uint8Array.from(atob(s), c => c.charCodeAt(0))), await get('book')); })().catch(e => { console.warn(e); all = null; return false; });
/* with a code somebody typed */
export async function turn(code) {
  const d = await get('book'), base = await crypto.subtle.importKey('raw', new TextEncoder().encode(plain(code)), 'PBKDF2', false, ['deriveBits']), raw = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: d.subarray(0, 16), iterations: TURNS }, base, 256)), b = await read(await whole(raw), d);
  if (b) { all = Promise.resolve(b); try { localStorage[KEY] = btoa(String.fromCharCode(...raw)); delete localStorage.fkstorykey; } catch { /* only until it is closed, then */ } } return b;
}
/* one film, ready to play */
export const film = async id => { if (!films[id]) throw Error('No film'); return new Blob([await undo(key, await get(films[id]))], { type: 'video/mp4' }); };
