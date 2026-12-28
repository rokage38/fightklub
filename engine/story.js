/* Story mode: the group chat, the walk from one fight to the next, and what it has cost so far. What anybody says is in world/story.js.
   One round each, a little harder every time, then a Rumble. Losing is a cab home, on your bill, and you go back to the same one. Where you are and the cheapest night with each of them are kept on this device.
   G: what main.js lends it */
import { BETWEEN, BILL, END, HEROES, LAST, LEFT, NIGHT, RIVALS, STOPS } from '../world/story.js';
import { CAST, SHADOW } from './lobby.js';
import { NAMES } from './sim.js';
const KEY = 'fkstory', face = id => `<img src="${new URL(`../art/${id}-face.webp`, import.meta.url).href}" alt="">`, el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; }, wait = ms => new Promise(r => setTimeout(r, ms));
const ORDER = who => NIGHT.filter(id => id !== who && CAST.includes(id));

export class Story {
  constructor(G) {
    this.G = G; this.on = false; this.busy = ''; try { this.kept = JSON.parse(localStorage[KEY] || '{}'); } catch { this.kept = {}; } this.kept.best ||= {}; const { $ } = G;
    $('#tale').onclick = () => { G.wake(); G.snd.play('scratch'); this.open(); }; $('#sback').onclick = () => { G.snd.play('ui'); this.shut(); }; $('#sgo').onclick = () => this.go(); $('#schat').onclick = () => { this.quick = true; }; $('#story').onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); this.shut(); } }; this.front();
  }
  get shown() { return !this.G.$('#story').hidden; }
  get run() { return this.kept.run; }
  get foes() { return ORDER(this.run.who); }
  get last() { return this.run.n >= this.foes.length; }
  get foe() { return this.foes[this.run.n]; }
  get stop1() { return STOPS[this.last ? STOPS.length - 1 : this.run.n]; }
  get cost() { return BILL.each + this.run.lost * BILL.cab; }
  /* how good the other one is: a little better each time, and not quite so good to somebody who keeps losing to them */
  get level() { return Math.max(.08, .12 + this.run.n * .05 - this.run.here * .06); }
  save() { try { localStorage[KEY] = JSON.stringify(this.kept); } catch { /* not allowed here */ } this.front(); }
  /* how it says on the front page */
  front() { const n = Object.keys(this.kept.best).length; this.G.$('#tale small').textContent = this.run ? `CARRY ON AS ${NAMES[this.run.who]}` : n ? `${n} OF ${CAST.length} DONE` : BILL.name; }
  open() { this.G.$('#story').hidden = false; if (this.run && CAST.includes(this.run.who)) this.chat(); else this.pick(); }
  shut() { if (!this.on && !this.shown) return; this.talk = null; this.G.$('#story').hidden = true; if (this.on) this.leave(); if (this.G.state === 'title') this.G.$('#tale').focus({ preventScroll: true }); }
  top(big, small) { const { $ } = this.G; $('#story h2').textContent = big; $('#story h3').textContent = small; }
  button(t, f, busy = false) { const b = this.G.$('#sgo'); b.textContent = t; b.hidden = !t; b.disabled = busy; if (f) this.press = f; if (t && !busy) b.focus({ preventScroll: true }); }
  go() { this.press?.(); }
  extra(...l) { this.G.$('#sextra').replaceChildren(...l.map(([t, f]) => { const b = el('button', 'opt', t); b.onclick = () => { this.G.snd.play('ui'); f(); }; return b; })); }
  /* who are you tonight */
  pick(say = '') {
    this.talk = null; const { $ } = this.G, B = this.kept.best, done = Object.keys(B).length, men = $('#smen'); $('#story').className = 'over who'; this.top(BILL.name, say || `Dinner came to £${BILL.total}. Eight of you have disappeared. Who got left with it?`); this.button(''); this.extra(); men.hidden = false; $('#schat').replaceChildren();
    men.replaceChildren(...CAST.map(id => { const b = el('button', 'mate' + (B[id] ? ' me' : ''), `${face(id)}<b>${NAMES[id]}</b><i>${B[id] ? `PAID £${B[id]}` : '&nbsp;'}</i>`); b.onclick = () => { this.G.snd.play('grab'); this.kept.run = { who: id, n: 0, lost: 0, here: 0, new: 1 }; this.save(); this.chat(); }; return b; })); $('#sfoot').textContent = done ? `${done} OF ${CAST.length} NIGHTS DONE. THE CHEAPEST A NIGHT CAN BE IS £${BILL.each}` : ''; men.querySelector('button').focus({ preventScroll: true });
  }
  /* ---- the chat ---- */
  chat(how = '') {
    const { $ } = this.G, R = this.run, me = R.who, first = R.new, foe = this.foe, L = []; $('#story').className = 'over'; $('#story').hidden = false; $('#smen').hidden = true; $('#sfoot').textContent = '';
    if (how === 'won') { const was = this.foes[R.n - 1], W = RIVALS[was]; L.push([was, W.pays], ['pay', `${NAMES[was]} SENT £${BILL.each}`]); if (!this.last) L.push([was, this.fill(W.next)]); }
    if (how === 'lost') L.push(...this.last ? [['sys', 'NOT TONIGHT']] : [[foe, RIVALS[foe].wins]], ['cab', `CAB HOME: £${BILL.cab}`]);
    else if (this.last) L.push(...LAST.sys.map(t => ['sys', t]), ...LAST.say.filter(([w]) => w !== me).map(([w, t]) => [w, t]), ['sys', LAST.then]);
    else {
      if (first) { L.push(...this.foes.filter((_, i) => i % 3 !== 1).slice(0, 5).map(id => [id, LEFT[id]]), ['sys', `${NAMES[me]} HAS BEEN LEFT WITH THE BILL`], ['why', HEROES[me].why]); if (RIVALS[foe].near) L.push(['sys', RIVALS[foe].near]); }
      L.push(['me', HEROES[me].asks[R.n % HEROES[me].asks.length]], ...RIVALS[foe].chat.map(t => [foe, t])); const own = BETWEEN[`${me}>${foe}`]; if (own) L.push([foe, own]);
    }
    delete R.new; this.save(); this.top(BILL.chat, ''); this.owed(how === 'won' ? R.n - 1 : R.n); const [, , at] = this.stop1; this.button(this.last ? how === 'lost' ? 'GO BACK IN' : 'EVERYBODY OUTSIDE' : how === 'lost' ? `GO BACK FOR ${NAMES[foe]}` : `FIND ${NAMES[foe]}`, () => this.fight()); this.extra(['Start again', () => { delete this.kept.run; this.save(); this.pick(); }]); this.tell([['time', at], ...L]);
  }
  /* somebody who writes everything in capitals does that with names too */
  fill(t) { const N = NAMES[this.foe], q = t.replace(/\{N\}/g, N.length < 3 ? N : N[0] + N.slice(1).toLowerCase()).replace('{P}', this.stop1[1]); return /[a-z]/.test(t) || !/[A-Z]{3}/.test(t) ? q : q.toUpperCase(); }
  owed(n) { const left = (this.foes.length - Math.max(0, n)) * BILL.each; this.G.$('#story h3').innerHTML = `STILL OWED <b>£${left}</b><span>YOUR NIGHT SO FAR <b>£${this.cost}</b></span>`; }
  /* one message after another. A tap brings up the rest at once */
  async tell(L) {
    const me = this.run?.who, talk = this.talk = {}, box = this.G.$('#schat'), { snd } = this.G; box.replaceChildren(); this.quick = matchMedia('(prefers-reduced-motion:reduce)').matches; let was = '';
    const hold = async ms => { for (let t = 0; t < ms && !this.quick && this.talk === talk; t += 40) await wait(40); }, put = e => { box.append(e); box.scrollTop = box.scrollHeight; };
    for (const [who, t] of L) {
      if (this.talk !== talk) return; const man = NAMES[who] && who !== me || who === 'mo', own = who === 'me' || who === me;
      if (man && !this.quick) { const d = el('div', 'msg dots', `${who === 'mo' ? SHADOW : face(who)}<p><s></s><s></s><s></s></p>`); put(d); await hold(380 + Math.min(620, t.length * 14)); d.remove(); if (this.talk !== talk) return; } else await hold(own ? 520 : 420);
      if (this.talk !== talk) return; const e = own ? el('div', 'msg own', '<p></p>') : man ? el('div', 'msg' + (was === who ? ' same' : ''), `${who === 'mo' ? SHADOW : face(who)}<p></p>`) : el('div', 'note ' + who, '<p></p>'); e.querySelector('p').textContent = t; if (man && was !== who) e.querySelector('p').prepend(el('b', '', NAMES[who] || 'MO')); put(e); was = own ? 'me' : who;
      if (who === 'pay') { snd.play('bell', .45); this.owed(this.run.n); } else if (who === 'cab') snd.play('block', .7); else if (!this.quick && who !== 'time') snd.play('ui', .5); if (who !== 'time') await hold(who === 'pay' || who === 'cab' ? 700 : 380);
    }
    this.told = talk;
  }
  /* ---- off to find them ---- */
  async fight() {
    if (this.busy) return; const { G } = this, { opt, snd } = G, R = this.run; this.talk = null; snd.play('grab'); this.busy = 'LOADING'; if (!this.on) { this.on = true; this.was = { ...opt }; document.body.classList.add('tale'); } Object.assign(opt, { who: R.who, mode: 'cpu', lvl: 'normal' }); G.travel(this.stop1[0]); this.button('LOADING', null, true); this.extra(); const seq = this.seq = {}; let ok = false;
    if (this.last) { ok = await G.rumble(R.who, p => { if (this.seq === seq) this.load(p); }).catch(e => { console.warn(e); return false; }); } else { opt.foe = this.foe; ok = await G.begin(); } this.busy = ''; if (this.seq !== seq) return;
    if (!ok) { this.button('TRY AGAIN', () => this.fight()); return; } G.$('#story').hidden = true; if (!this.last) this.face();
  }
  load(p) { if (this.busy) this.button(`LOADING ${p}%`, null, true); }
  /* what they say to your face, under the two of them as they square up */
  face() { const { $ } = this.G, F = $('#face'); F.innerHTML = `<b>${NAMES[this.foe]}</b><span></span>`; F.lastChild.textContent = RIVALS[this.foe].face; F.hidden = false; clearTimeout(this.ft); this.ft = setTimeout(() => { F.hidden = true; }, 4200); }
  /* it is over, one way or the other */
  over(won) { const R = this.run; this.G.$('#face').hidden = true; if (won) { if (this.last) { this.end(); return; } R.n++; R.here = 0; } else { R.lost++; R.here++; } this.save(); this.G.clear(); this.G.snd.score('menu'); this.chat(won ? 'won' : 'lost'); }
  end() {
    const { G } = this, R = this.run, { $ } = G, cost = this.cost, B = this.kept.best, best = !B[R.who] || cost < B[R.who], who = R.who; if (best) B[who] = cost; const was = { ...R }; this.G.clear(); G.snd.score('menu'); $('#story').className = 'over'; $('#story').hidden = false; $('#smen').hidden = true; this.top(BILL.chat, ''); this.owed(this.foes.length); delete this.kept.run; this.save(); this.kept.run = was;
    const L = [['time', '23:58'], ['pay', 'SERVICE CHARGE: SOMEBODY ELSE\'S PROBLEM'], ...END.map(([w, t]) => w === 'me' ? ['me', HEROES[who].end] : [w, t])]; this.press = null; this.button('THE DAMAGE', () => this.damage(who, was.lost, cost, best)); this.extra(); this.tell(L).then(() => { delete this.kept.run; });
  }
  /* what it cost, to send to the others */
  damage(who, lost, cost, best) {
    this.talk = null; delete this.kept.run; const { $ } = this.G, n = Object.keys(this.kept.best).length; $('#story').className = 'over bill'; this.top(`£${cost}`, `${NAMES[who]}'S NIGHT`); const row = (a, b) => `<p><span>${a}</span><b>${b}</b></p>`; $('#schat').innerHTML = row('Your share', `£${BILL.each}`) + row(lost ? `Cabs home, ${lost}` : 'Cabs home, none', `£${lost * BILL.cab}`) + row('People found', '8') + (best ? '' : row('Your cheapest night', `£${this.kept.best[who]}`)); $('#sfoot').textContent = lost ? `IT CAN BE DONE FOR £${BILL.each}` : 'NOBODY CAN DO IT CHEAPER'; this.G.snd.play('cheer', .8);
    this.button(n < CAST.length ? 'NOW DO IT AS SOMEBODY ELSE' : 'GO AGAIN', () => this.pick()); this.extra(...(navigator.share ? [['Tell the others', () => navigator.share({ text: `My night as ${NAMES[who]} cost £${cost}. Beat that.`, url: location.origin + location.pathname }).catch(() => {})]] : []), ['Title screen', () => this.shut()]);
  }
  /* he has had enough half way through: the same as losing */
  quit() { this.over(false); }
  /* arrows, controllers and the keyboard */
  key(k) { const L = [...this.G.$('#story').querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled), i = L.indexOf(document.activeElement); if (k === 'back') this.shut(); else if (k === 'ok') (L[i] || L[0])?.click(); else L[(i + (k === 'left' ? L.length - 1 : 1)) % L.length]?.focus(); }
  /* out of it, back to the title. The night is kept */
  leave() { this.on = false; document.body.classList.remove('tale'); this.seq = null; this.busy = ''; clearTimeout(this.ft); this.G.$('#face').hidden = true; if (this.was) { Object.assign(this.G.opt, this.was); this.G.travel(this.was.place); this.was = null; } this.front(); }
}
