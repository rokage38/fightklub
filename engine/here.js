/* Who else has the game open. A crew is everybody who has opened a link from one of its members, and anybody can be in a few. They meet in a room that is only theirs (meet.js): its code comes with the link and is kept on each device, and everything said in it is locked with that code, so nobody else can read who is on or call them.
   What is said is only which of the faces somebody is, whether they are in a fight, and the code of a room when they call. The fight itself is link.js, in a room of its own. */
import { Meet, word } from './meet.js';
const EVERY = 8000, GONE = 21000;
export class Here {
  /* on: { list(people), call(m), knock(m), no(m), drop(m) }. people: [{ id, who, busy }] */
  constructor(crews, who, on) {
    this.who = who; this.on = on; this.id = word(); this.busy = false; this.people = new Map(); this.meets = crews.map(c => new Meet(c, true, { up: () => { this.say('on'); this.say('who'); }, say: m => this.hear(m), bytes() {} }, true));
    this.t = setInterval(() => { if (!document.hidden) this.say('on'); this.sweep(); }, EVERY); this.eye = () => this.say(document.hidden ? 'off' : 'on'); this.bye = () => this.say('off'); document.addEventListener('visibilitychange', this.eye); addEventListener('pagehide', this.bye);
  }
  get up() { return this.meets.some(m => m.up.length); }
  say(t, more) { for (const m of this.meets) m.say({ t, id: this.id, who: this.who, busy: this.busy, ...more }); }
  set(busy) { if (busy === this.busy) return; this.busy = busy; this.say('on'); }
  hear(m) {
    if (!m.id || m.id === this.id) return; const p = this.people;
    if (m.t === 'off') { if (p.delete(m.id)) this.tell(); return; }
    if (m.t === 'who') setTimeout(() => { if (!this.shut && !document.hidden) this.say('on'); }, Math.random() * 500);
    /* knocking: somebody has followed a link, and whoever sent it is in the game but not in the room */
    if (m.t === 'knock') { this.on.knock(m); return; }
    const was = p.get(m.id); p.set(m.id, { id: m.id, who: String(m.who), busy: !!m.busy, at: Date.now() }); if (!was || was.who !== m.who || was.busy !== !!m.busy) this.tell();
    if (m.to !== this.id) return; if (m.t === 'call') this.on.call(m); else if (m.t === 'no') this.on.no(m); else if (m.t === 'drop') this.on.drop(m);
  }
  sweep() { let n = 0; for (const [k, q] of this.people) if (Date.now() - q.at > GONE) { this.people.delete(k); n = 1; } if (n) this.tell(); }
  tell() { this.on.list(this.list); }
  get list() { return [...this.people.values()].sort((a, b) => a.busy - b.busy || (a.who < b.who ? -1 : 1)); }
  close() { this.say('off'); this.shut = true; clearInterval(this.t); document.removeEventListener('visibilitychange', this.eye); removeEventListener('pagehide', this.bye); setTimeout(() => this.meets.forEach(m => m.close()), 300); }
}
/* the same link gives the same mark, which does not give the link away */
export const mark = async code => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('knock ' + code))).subarray(0, 8), b => b.toString(16).padStart(2, '0')).join('');
