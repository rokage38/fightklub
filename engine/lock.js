/* Story mode is shut while it is being rebuilt. Whoever has the code types it once and that device keeps it.
   To open it for everybody: set LOCKED to false. It is a curtain and not a safe: the words are in this public repository.
   MARK is the SHA-256 of the code, small letters and digits only */
export const LOCKED = true;
const MARK = 'f50f2899e33fd1d33f070f35288daf2f769eef5813f2ee932608d64e362fd280', KEY = 'fkstorykey';
export const shut = () => { try { return LOCKED && localStorage[KEY] !== MARK; } catch { return LOCKED && !let_in; } };
let let_in = false;
export async function turn(code) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code.toLowerCase().replace(/[^a-z0-9]/g, ''))), h = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  if (h !== MARK) return false; let_in = true; try { localStorage[KEY] = MARK; } catch { /* only until it is closed, then */ } return true;
}
