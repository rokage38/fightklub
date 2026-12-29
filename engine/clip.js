/* The films between the messages (world/sealed, opened by lock.js). A film fills the screen, and what is written in the group while it runs slides in over the top of it, the way it does on a phone.
   One player for all of them: a phone lets a film have sound only if a tap started it, and after that the same player may go on by itself.
   When it ends its last picture stays behind the chat, so you are still in the same place. */
import { film } from './lock.js';
const kept = {};
/* the whole file first: no waiting halfway, and iPhones won't play one that comes out of the saved copy in pieces */
const fetched = id => kept[id] ||= film(id).then(b => URL.createObjectURL(b)).catch(e => { delete kept[id]; throw e; });

export class Clip {
  /* host: the page it plays in. note(who, words): one message, as an element */
  constructor(host, snd, note) {
    Object.assign(this, { host, snd, note }); this.behind = document.createElement('canvas'); this.behind.id = 'sstill'; host.prepend(this.behind);
    this.box = document.createElement('div'); this.box.id = 'sfilm'; this.box.hidden = true; this.box.innerHTML = '<video playsinline preload="auto"></video><div></div><button class="go1" hidden>PLAY</button><button class="opt">SKIP</button>'; host.append(this.box);
    [this.v, this.over, this.tap, this.skip] = this.box.children; this.v.disablePictureInPicture = true; host.addEventListener('click', () => this.prime(), true);
  }
  /* inside a tap: from then on this player may start with sound */
  prime() { if (!this.stop) this.v.load(); }
  ahead(ids) { for (const id of ids) fetched(id).catch(() => {}); }
  /* resolves when it is over, skipped or will not play. Never gets in the way of the story */
  async play(id, said = []) {
    this.stop?.(); const { v, box, over, tap, skip } = this; over.replaceChildren(); tap.hidden = true; box.hidden = false; box.className = ''; this.snd.hush(1); let stop;
    const over1 = new Promise(done => { stop = this.stop = done; }), left = said.map(q => [...q]), tick = setInterval(() => { while (left.length && v.currentTime >= left[0][0] && v.src) { const [, who, t] = left.shift(), e = this.note(who, t); over.append(e); this.snd.play('ready', .8); while (over.children.length > 3) over.firstChild.remove(); setTimeout(() => e.classList.add('gone'), 3000); } }, 60);
    skip.onclick = e => { e.stopPropagation(); stop(); }; v.onended = () => setTimeout(stop, 250); v.onerror = () => { if (v.getAttribute('src')) stop(); };
    const go = async () => { tap.hidden = true; try { await v.play(); } catch (e) { if (this.stop === stop && e.name === 'NotAllowedError') { tap.hidden = false; tap.focus({ preventScroll: true }); } else if (this.stop === stop && e.name !== 'AbortError') stop(); } }; tap.onclick = e => { e.stopPropagation(); go(); };
    fetched(id).then(src => { if (this.stop !== stop) return; v.src = src; go(); }).catch(e => { console.warn(e); stop(); });
    await over1; clearInterval(tick); if (this.stop !== stop) return; this.stop = null; v.pause(); this.keep(); box.hidden = true; this.snd.hush(0);
  }
  /* the last picture, behind the chat */
  keep() { const { v, behind } = this; if (!v.videoWidth) return; behind.width = v.videoWidth / 4; behind.height = v.videoHeight / 4; behind.getContext('2d').drawImage(v, 0, 0, behind.width, behind.height); behind.className = 'on'; }
  /* gone at once, whatever it was doing */
  off(all) { const s = this.stop; this.stop = null; if (s) { s(); this.v.pause(); this.box.hidden = true; this.snd.hush(0); } if (all) this.behind.className = ''; }
}
