/* Story mode: the group chat, the two replies, and the fight each chapter ends up in. The words are not in here: they come out of world/sealed, with the code (lock.js).
   What was picked is remembered. The chat is one long chat: everything written in it so far can be scrolled up to, from the first message on.
   Where you are is kept on this device. G: what main.js lends it */
import { CAST as ALL, SHADOW } from './lobby.js';
import { NAMES } from './sim.js';
import { Clip } from './clip.js';
import { kept, turn } from './lock.js';
const KEY = 'fkstory', art = p => new URL(`../${p}`, import.meta.url).href, CAST = ALL.filter(id => ['ro', 'gus', 'yas', 'bk', 'aram', 'ahmz', 'hass', 'pun', 'scribz'].includes(id)), face = (id, seen) => id === 'mo' && !seen ? SHADOW : `<img src="${art(`art/${id}-face.webp`)}" alt="">`, el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; }, wait = ms => new Promise(r => setTimeout(r, ms));
let ALLOUT, CHAPTERS, GAME1, MO, NEXT, VERDICT, TOLD, TRUE, open = false;
/* the words are here */
function take(book) { ({ ALLOUT, CHAPTERS, GAME1, MO, NEXT, VERDICT } = book); TOLD = Object.keys(MO); TRUE = Object.fromEntries(CHAPTERS.flatMap(c => [...c.before, ...c.after]).filter(q => q.ask && TOLD.includes(q.ask)).map(q => [q.ask, q.a.true ? 'a' : 'b'])); open = true; }

export class Story {
  constructor(G) {
    this.G = G; this.clip = new Clip(G.$('#story'), G.snd, (who, t) => this.line(who, t, 1)); this.on = false; this.busy = ''; try { this.kept = JSON.parse(localStorage[KEY] || '{}'); } catch { this.kept = {}; } if (this.kept.v !== 3) this.kept = { v: 3, done: this.kept.done }; const { $ } = G;
    $('#tale').onclick = () => { G.wake(); G.snd.play('scratch'); this.clip.prime(); this.open(); }; $('#sback').onclick = () => { G.snd.play('ui'); this.shut(); }; $('#sgo').onclick = () => this.press?.(); $('#schat').onclick = () => { this.quick = true; }; $('#story').onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); if (this.clip.stop) this.clip.stop(); else this.shut(); } }; this.front(); kept().then(b => { if (b) { take(b); this.front(); } });
  }
  get shown() { return !this.G.$('#story').hidden; }
  get run() { return this.kept.run; }
  get ch() { return CHAPTERS[this.run.n]; }
  /* who you are in this one: the chapter says, or whoever you picked for the end */
  get me() { return this.ch.who || this.run.who; }
  /* the reply that decided how this fight starts */
  get heat() { const q = this.ch.before.findLast(b => b.ask && (b.a.hot || b.b.hot)); return q ? q[this.run.say[q.ask]] || {} : {}; }
  get foe() { return this.ch.fight.mo ? 'mo' : this.heat.foe || this.ch.fight.foe; }
  get truths() { return TOLD.filter(k => this.run.say[k] === TRUE[k]).length; }
  /* nobody has seen Mo's face until the jacket is off: a shape in the dark, no close-ups, no power-up */
  get hid() { return this.mo && !this.coat; }
  /* once they have, that is what the group chat shows as well */
  get known() { return !!this.kept.done || this.run?.seen; }
  get mo() { return open && this.on && !!this.ch?.fight.mo; }
  /* how good the other one is: better each chapter, up or down with what you said, and not quite so good to somebody who keeps losing to them */
  get level() { const R = this.run; return Math.max(.08, this.mo ? .36 + (this.run.hp <= 50 ? .2 : 0) + (TOLD.length - this.truths) * .03 : Math.min(.45, .12 + R.n * .042) + (this.heat.hot || 0) * .05 - R.here * .06); }
  save() { try { localStorage[KEY] = JSON.stringify(this.kept); } catch { /* not allowed here */ } this.front(); }
  /* how it says on the front page */
  front() { this.G.$('#tale small').textContent = !open ? 'LOCKED FOR NOW' : this.run ? `CARRY ON: CHAPTER ${this.run.n + 1} OF ${CHAPTERS.length}` : GAME1.name; }
  /* the way in while it is shut (lock.js) */
  door() {
    const { $, snd } = this.G; this.page('door'); this.top('LOCKED', 'Story mode is being rebuilt. It opens for everybody when it\'s ready.'); const f = el('form', 'code', '<input id="scode" aria-label="Code" placeholder="Code" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="go1">OPEN</button>'), i = f.firstChild;
    for (const k of ['keydown', 'keyup']) f.addEventListener(k, e => { if (e.key !== 'Escape') e.stopPropagation(); }); f.onsubmit = async e => { e.preventDefault(); if (!i.value.trim()) return; if (this.busy) return; this.busy = 'OPENING'; const b = f.lastChild, t = i.value; b.textContent = 'WAIT'; let got; try { got = await turn(t); } catch (e) { console.warn(e); got = null; } this.busy = ''; b.textContent = 'OPEN'; if (got) { take(got); snd.play('ready'); i.blur(); this.front(); this.open(); } else { snd.play('wrong'); i.value = ''; i.placeholder = got === null ? 'No connection' : 'Wrong code'; i.focus(); } }; $('#schat').replaceChildren(f);
  }
  async open() { if (!open) { const b = await kept(); if (b) take(b); else { this.door(); return; } } this.G.$('#story').hidden = false; if (this.run) this.play(); else this.start(); }
  start() { this.kept.run = { n: 0, at: 'before', say: {}, lost: 0, here: 0 }; this.save(); this.play(); }
  /* backing out while a fight loads: it has to finish loading first, and then it is left at once (fight) */
  shut() { if (!this.on && !this.shown) return; if (this.busy === 'LOADING') { this.backed = 1; this.button('GOING BACK', null, true); return; } this.talk = null; this.clip.off(1); this.G.$('#story').hidden = true; if (this.on) this.leave(); if (this.G.state === 'title') this.G.$('#tale').focus({ preventScroll: true }); }
  top(big, small) { const { $ } = this.G; $('#story h2').textContent = big; $('#story h3').textContent = small; }
  button(t, f, busy = false) { const b = this.G.$('#sgo'); b.textContent = t; b.hidden = !t; b.disabled = busy; if (f) this.press = f; if (t && !busy) b.focus({ preventScroll: true }); }
  extra(...l) { this.G.$('#sextra').replaceChildren(...l.map(([t, f]) => { const b = el('button', 'opt', t); b.onclick = () => { this.G.snd.play('ui'); f(); }; return b; })); }
  /* a page of it, with nothing on it yet */
  page(cls = '') { const { $ } = this.G; this.talk = null; this.clip.off(cls); $('#story').className = 'over ' + cls; $('#story').hidden = false; $('#smen').hidden = true; $('#sreply').hidden = true; $('#sfoot').textContent = ''; $('#sdrive').className = ''; this.button(''); this.extra(); }
  /* the last two chapters are anybody's: who are you now */
  pick(then, out = []) {
    this.page('who'); const { $ } = this.G, men = $('#smen'); men.hidden = false; $('#schat').replaceChildren();
    men.replaceChildren(...CAST.map(id => { const no = out.includes(id), b = el('button', 'mate' + (no ? ' no' : ''), `${face(id)}<b>${NAMES[id]}</b><i>${no ? 'DOWN' : '&nbsp;'}</i>`); b.disabled = no; b.onclick = () => { this.G.snd.play('grab'); this.run.who = id; this.save(); then(id); }; return b; })); men.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  }
  /* ---- the chat ---- */
  /* everything that has been written in the group so far, whatever chapter it was in. What was said out loud is gone, and so is what only the game said */
  history(lost) { const R = this.run, L = [...CHAPTERS[0].old]; for (const [i, c] of CHAPTERS.entries()) { if (i > R.n) break; for (const [part, l] of [['before', c.before], ['after', c.after]]) { if (i === R.n && (R.at === part && !lost || part === 'after')) break; let loud = false; for (const q of l) { if (q.loud !== undefined) loud = !!q.loud; else if (loud) continue; else if (q.ask) { const o = q[R.say[q.ask]]; if (o) L.push([c.who || R.who, o.say], ...o.then.filter(([w]) => NAMES[w] || w === 'mo')); } else if (Array.isArray(q) && (NAMES[q[0]] || q[0] === 'mo' || q[0] === 'time')) L.push(q); } if (part === 'before' && i === R.n && R.at === 'before') break; } } return L; }
  /* the chapter from where you left it: before the fight, or after it */
  play(lost = false) {
    const R = this.run, c = this.ch; if (!this.me || R.at === 'before' && c.id === 'table' && !R.sat) { this.clip.off(1); this.pick(() => { R.sat = 1; this.save(); this.play(); }); this.top(c.title, `${c.you} Who are you?`); return; }
    this.page(); this.top(GAME1.chat, ''); this.G.$('#story h3').innerHTML = `CHAPTER ${R.n + 1} <b>${c.title}</b>`; const box = this.G.$('#schat'); box.replaceChildren(); this.was = ''; for (const q of this.history(lost)) box.append(this.line(...q)); this.was = ''; const card = R.at === 'before' && !lost && c.you && c.who ? [{ card: 1 }] : [], cold = R.at === 'before' ? c.before.findIndex(q => !q.film) : 0; this.clip.ahead([...c.before, ...c.after, ...CHAPTERS[R.n + 1]?.before || []].filter(q => q.film).map(q => q.film)); if (R.at === 'before' && !lost) this.clip.behind.className = '';
    this.extra(['Start again', () => { if (R.n < 1 && R.at === 'before' || this.sure) { this.sure = 0; this.start(); } else { this.sure = 1; this.G.$('#sextra button').textContent = 'Lose all of it?'; } }]); this.sure = 0;
    if (lost) { const l = c.lost[this.foe] || Object.values(c.lost)[0], w = c.lost[this.foe] ? this.foe : Object.keys(c.lost)[0]; this.tell([[w, l]], () => this.button('GO AGAIN', () => this.fight())); return; }
    if (R.at === 'before') this.tell([...c.before.slice(0, cold), ...card, ...c.before.slice(cold).flatMap(q => q.mo ? this.kept1() : [q])], () => c.fight.mo ? this.next() : this.button(c.fight.go || (c.fight.crowd ? 'EVERYBODY OUTSIDE' : `FIGHT ${NAMES[this.foe]}`), () => this.fight()));
    else this.tell(c.after, () => c.fight.mo ? this.button('HOW MO REMEMBERS IT', () => this.verdict()) : this.button(CHAPTERS[R.n + 1].who ? `NEXT: ${NAMES[CHAPTERS[R.n + 1].who]}` : R.n + 1 === CHAPTERS.length - 1 ? 'THAT\'S MO' : 'GET EVERYBODY TOGETHER', () => { R.n++; R.at = 'before'; R.here = 0; this.save(); this.play(); }));
  }
  /* what Mo kept from every reply */
  kept1() { return TOLD.map(k => ['mo', MO[k][this.run.say[k] || (TRUE[k] === 'a' ? 'b' : 'a')]]); }
  /* one line of it */
  /* over: on top of a film, where nobody is you */
  line(who, t, over) {
    const was = this.was; if (over) this.was = ''; const own = !over && who === this.me || who === 'sent', man = !own && (NAMES[who] || who === 'mo'), e = own ? el('div', 'msg own', '<p></p>') : man ? el('div', 'msg' + (this.was === who ? ' same' : ''), `${face(who, this.known)}<p></p>`) : el('div', 'note ' + who, '<p></p>'); e.querySelector('p').textContent = t; if (man && this.was !== who) e.querySelector('p').prepend(el('b', '', NAMES[who] || 'MO')); this.was = who; if (who === 'mo' && t === 'yh take it bro') e.id = 'sproof'; if (over) this.was = was; return e;
  }
  /* one after another. A tap brings up the rest at once, as far as the next thing that is yours to say */
  async tell(said, then) {
    const L = [...said], talk = this.talk = {}, { snd, $ } = this.G, box = $('#schat'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; this.quick = still; let first = true, fast = false;
    const hold = async ms => { for (const end = performance.now() + ms; performance.now() < end && !this.quick && this.talk === talk;) await wait(40); }, put = e => { const low = box.scrollHeight - box.scrollTop - box.clientHeight < 90; box.append(e); if (low || first) box.scrollTop = box.scrollHeight; first = false; };
    for (let i = 0; i < L.length; i++) {
      const q = L[i]; if (this.talk !== talk) return;
      if (q.card) { put(el('div', 'note card', `${face(this.me)}<p><b>YOU ARE ${NAMES[this.me]}</b>${this.ch.you}</p>`)); this.was = ''; snd.play('taken', .6); await hold(1700); continue; }
      if (q.loud !== undefined) { if (q.loud) { put(el('div', 'note loud', `<p>${q.loud}</p>`)); this.was = ''; } await hold(700); continue; }
      if (q.film) { box.style.visibility = 'hidden'; await this.clip.play(q.film, q.said); box.style.visibility = ''; if (this.talk !== talk) return; this.quick = still; this.was = ''; continue; }
      if (q.fast !== undefined) { fast = !!q.fast; continue; }
      if (q.van) { this.drive(still); await hold(1900); if (this.talk !== talk) return; put(el('div', 'note sys', q.van === 'all' ? '<p>TEN OF YOU. SEVEN SEATS.</p>' : '<p>BK DRIVES PAST. BK DOES NOT STOP.</p>')); this.was = ''; continue; }
      if (q.dark) { $('#story').classList.add('dark'); snd.play('drone', 1); await hold(900); continue; }
      if (q.up) { await hold(900); const at = box.querySelector('#sproof'); if (at) { at.classList.add('found'); box.scrollTo({ top: Math.max(0, at.offsetTop - box.offsetTop - box.clientHeight / 2.6), behavior: still ? 'auto' : 'smooth' }); snd.play('rush', .6); const quick = this.quick; this.quick = false; await hold(4200); this.quick = quick; } if (this.talk !== talk) return; box.scrollTop = box.scrollHeight; continue; }
      if (q.ask) { const o = await this.reply(q, talk); if (!o) return; this.quick = still; first = true; put(this.line(this.me, o.say)); snd.play('ui', .7); await hold(500); L.splice(i + 1, 0, ...o.then); continue; }
      const [who, t] = q, own = who === this.me, man = !own && (NAMES[who] || who === 'mo');
      if (fast) { put(this.line(who, t)); if (!this.quick) snd.play('ui', .5); await hold(who === 'time' ? 420 : 190); continue; }
      if (man && !this.quick) { const d = el('div', 'msg dots', `${face(who, this.known)}<p><s></s><s></s><s></s></p>`); put(d); await hold(360 + Math.min(700, t.length * 15)); d.remove(); } else await hold(own ? 520 : 380); if (this.talk !== talk) return;
      put(this.line(who, t)); if (who === 'left') snd.play('clatter', .7); else if (man || own) { if (!this.quick) snd.play('ui', .5); } await hold(who === 'why' ? 900 + t.length * 22 : who === 'left' ? 1300 : 340);
    }
    if (this.talk === talk) { this.told = talk; const low = box.scrollHeight - box.scrollTop - box.clientHeight < 90; then(); if (low) box.scrollTop = box.scrollHeight; }
  }
  /* two to pick from. What is sent stays sent */
  reply(q, talk) {
    return new Promise(done => { const { $, snd } = this.G, R = this.run, bar = $('#sreply'), box = $('#schat'), at = performance.now(), low = box.scrollHeight - box.scrollTop - box.clientHeight < 90; bar.replaceChildren(...['a', 'b'].map(k => { const b = el('button', '', '<span></span>'); b.firstChild.textContent = q[k].say; b.onclick = () => { if (performance.now() - at < 350) return; bar.hidden = true; if (this.talk !== talk) { done(null); return; } R.say[q.ask] = k; this.save(); done(q[k]); }; return b; })); bar.hidden = false; if (low) box.scrollTop = box.scrollHeight; snd.play('ready', .4); });
  }
  /* there he goes again */
  drive(still) { if (still) return; const d = this.G.$('#sdrive'); d.innerHTML = `<img src="${art('img/car-van.webp')}" alt=""><b>...</b>`; d.className = ''; void d.offsetWidth; d.className = 'go'; this.G.snd.play('rush', .5); }
  /* ---- the fight ---- */
  async fight() {
    if (this.busy) return; const { G } = this, { opt, snd } = G, R = this.run, F = this.ch.fight; this.talk = null; snd.play('grab'); this.busy = 'LOADING'; this.backed = 0; if (!this.on) { this.on = true; this.was1 = { ...opt }; document.body.classList.add('tale'); } Object.assign(opt, { who: this.me, mode: 'cpu', lvl: R.here > 1 || this.heat.hot < 0 ? 'easy' : 'normal' }); G.travel(this.ch.place); this.button('LOADING', null, true); this.extra(); G.$('#smen').hidden = true; const seq = this.seq = {}; let ok = false;
    G.names(F.names); if (F.crowd) { ok = await G.rumble(this.me, F.crowd, this.heat.first, p => { if (this.seq === seq) this.load(p); }, F.with).catch(e => { console.warn(e); return false; }); } else { opt.foe = this.foe; ok = await G.begin(); } this.busy = ''; if (this.seq !== seq) return; if (this.backed) { this.backed = 0; G.clear(); this.shut(); return; }
    if (!ok) { this.button('TRY AGAIN', () => this.fight()); return; } G.$('#story').hidden = true; if (!F.crowd) this.face();
  }
  load(p) { if (this.busy && !this.backed) this.button(`LOADING ${p}%`, null, true); }
  /* the start of a round: what you said has got there first. Mo is a shadow in it until the jacket comes off */
  set(sim) { const g = sim.f.find(f => f.id !== this.me) || sim.f[1], R = this.run; if (this.mo) { sim.cine = 0; sim.fin = [false, false]; g.hp = g.lag = R.hp ?? 100 - this.truths * 5; this.coat = g.hp <= 50; this.lit = this.coat ? 0 : .93; } else if (this.heat.hot > 0) g.pw = 100; else if (this.heat.hot < 0) g.hp = g.lag = 88; }
  /* every picture: Mo is a shadow, and half way down the jacket comes off and there he is */
  watch(sim, card) {
    if (!sim || sim.rumble || !this.mo) return; const i = sim.f.findIndex(f => f.id !== this.me), g = sim.f[i]; if (this.coat) this.lit = Math.max(0, this.lit - .02); card(i).userData.shade?.value.set(.012, .012, .03, this.lit); this.left = g.hp; if (!this.coat) g.pw = 0;
    if (!this.coat && g.hp <= 50 && g.hp > 0 && sim.phase === 'fight') { this.coat = true; this.run.seen = 1; this.save(); g.pw = 100; this.G.brain(i, this.level + .22); this.G.say('THE JACKET COMES OFF', 1700, 'low lime'); this.G.snd.play('drone', 1.4); this.G.snd.play('hey', 1.2); }
  }
  get called() { return this.mo ? 'MO' : ''; }
  /* what they say to your face, under the two of them as they square up */
  face() { const { $ } = this.G, F = $('#face'), t = this.mo ? this.run.out?.length ? NEXT[this.me] : 'who first' : [...this.heat.then || []].reverse().find(([w]) => w === this.foe)?.[1]; if (!t) return; F.innerHTML = '<b></b><span></span>'; F.firstChild.textContent = this.mo && this.run.out?.length ? NAMES[this.me] : this.called || NAMES[this.foe]; F.lastChild.textContent = t; F.hidden = false; clearTimeout(this.ft); this.ft = setTimeout(() => { F.hidden = true; }, 4200); }
  /* it is over, one way or the other */
  over(won) {
    const R = this.run, { G } = this, mo = this.mo; G.$('#face').hidden = true; G.names(null); if (mo && !won) { R.hp = Math.max(4, Math.round(this.left ?? 100)); (R.out ||= []).push(this.me); } if (won) { R.at = 'after'; R.here = 0; } else { R.lost++; R.here++; } this.save(); G.clear(); G.snd.score('menu'); if (mo && !won) this.next(); else this.play(!won);
  }
  /* Mo is still standing. Who's next */
  next() {
    const R = this.run, out = R.out ||= []; if (out.length >= CAST.length) { R.out = []; delete R.hp; this.save(); this.page(); this.G.$('#story').classList.add('dark'); this.top('ALL NINE OF YOU', ''); this.G.$('#schat').replaceChildren(); this.was = ''; this.tell(ALLOUT.map(t => ['mo', t]), () => this.button('EVERYBODY UP', () => this.next())); return; }
    this.pick(() => this.fight(), out); this.G.$('#story').classList.add('dark'); this.top('MO', out.length ? `${NAMES[out.at(-1)]} is down. Mo has ${R.hp}% left. Who's next?` : 'All of you, one after another. Who goes first?');
  }
  /* what he will always remember, to send to the others */
  verdict() {
    const R = this.run, n = this.truths, out = R.out?.length || 0, row = (a, b) => `<p><span>${a}</span><b>${b}</b></p>`; this.page('bill'); this.top(VERDICT[n], 'HOW MO REMEMBERS IT'); this.G.$('#schat').innerHTML = [['whose', 'Yas'], ['seen', 'Ahmz'], ['shopvan', 'Pun'], ['seat', 'Aram'], ['club', 'Scribz']].map(([k, w]) => row(w, R.say[k] === TRUE[k] ? 'TOLD HIM' : 'LIED')).join('') + row('It took', out ? `${out + 1} of you` : `${NAMES[R.who]}, alone`) + row('Fights lost', R.lost);
    this.kept.done = (this.kept.done || 0) + 1; delete this.kept.run; this.save(); this.G.snd.play('cheer', .8); this.button('TELL IT ANOTHER WAY', () => this.start()); this.extra(...(navigator.share ? [['Tell the others', () => navigator.share({ text: `${VERDICT[n]}. ${n} of 5 told Mo the truth and it took ${out + 1} of us. What did you say to him?`, url: location.origin + location.pathname }).catch(() => {})]] : []), ['Title screen', () => this.shut()]);
  }
  /* he has had enough half way through: the same as losing */
  quit() { this.over(false); }
  /* arrows, controllers and the keyboard */
  key(k) { const L = [...this.G.$('#story').querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled), i = L.indexOf(document.activeElement); if (k === 'back') this.shut(); else if (k === 'ok') (L[i] || L.find(b => b.id !== 'sback' && !b.closest('#sextra')))?.click(); else L[(i + (k === 'left' ? L.length - 1 : 1)) % L.length]?.focus(); }
  /* out of it, back to the title. Where you were is kept */
  leave() { this.on = false; document.body.classList.remove('tale'); this.seq = null; this.busy = ''; clearTimeout(this.ft); this.G.$('#face').hidden = true; this.G.names(null); if (this.was1) { Object.assign(this.G.opt, this.was1); this.G.travel(this.was1.place); this.was1 = null; } this.front(); }
}
