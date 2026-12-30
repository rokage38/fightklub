/* Everything round the fight: the title, picking who fights who, and the screen after. Plain page elements over the arena, so it is there before any fighter has loaded. */
import { NAMES } from './sim.js';
import { finisherOf, plate, powerOf, STYLES } from './locker.js';
import { two } from './rating.js';
import { FIGHTERS, GAME, PLACES, ROWS } from '../world/world.js';
const $ = s => document.querySelector(s), el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
export const CAST = ROWS.flatMap(([, l]) => l.filter(id => typeof id === 'string'));
const MEN = Object.fromEntries(FIGHTERS.map(f => [f.id, f])), TALLEST = Math.max(...FIGHTERS.filter(f => !f.hidden).map(f => f.tall)), high = id => MEN[id].tall / TALLEST * 100 + '%';
/* nobody in particular: a head and shoulders, and a padlock */
export const SHADOW = '<svg viewBox="0 0 92 104" aria-hidden="true"><path d="M46 18c12 0 18 9 18 21 0 8-3 15-8 19v7c14 4 27 8 30 39H6c3-31 16-35 30-39v-7c-5-4-8-11-8-19 0-12 6-21 18-21z" fill="#050406"/><g fill="none" stroke="#f1ebdf" stroke-width="5"><path d="M38 66v-7a8 8 0 0 1 16 0v7"/></g><rect x="33" y="65" width="26" height="20" rx="2" fill="#f1ebdf"/><rect x="44" y="71" width="4" height="8" fill="#050406"/></svg>';
const LOCK = '<svg class="lk" viewBox="0 0 26 32" aria-hidden="true"><path d="M6 14V9a7 7 0 0 1 14 0v5" fill="none" stroke="#f1ebdf" stroke-width="4"/><rect x="1" y="13" width="24" height="18" rx="2" fill="#f1ebdf"/><rect x="11" y="18" width="4" height="8" fill="#050406"/></svg>';
const bars = m => ['Speed', 'Power', 'Reach'].map((n, i) => `<i>${n}</i><u aria-label="${m.stats[i]} out of 5">${'<s></s>'.repeat(m.stats[i])}${'<s class="n"></s>'.repeat(5 - m.stats[i])}</u>`).join('');
const touch = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches;      // two players need a keyboard
/* somebody drawn but not animated yet shows the drawing here (card: 1, art/<id>-card.webp) and fights as a mannequin */
const whole = id => art(id + (MEN[id].card ? '-card' : '-big'));
const art = f => new URL(`../art/${f}.webp`, import.meta.url).href;

export class Lobby {
  /* on: { sound, wake, save, travel, begin }. sides(): who stands left and who right */
  constructor(opt, sides, on) {
    Object.assign(this, { opt, sides, on, at: 'title', turn: 0, tile: {}, pads: {} }); const line = $('#line');
    for (const id of CAST) { const i = el('img', ''); i.src = whole(id); i.alt = ''; i.style.height = high(id); line.append(i); }
    for (const [title, list] of ROWS) {
      const row = el('div', title ? 'band few' : 'band', title && `<h3>${title}</h3>`), box = el('div', 'men'); row.append(box); $('#tiles').append(row); row.setAttribute('role', 'group'); row.setAttribute('aria-label', title || 'Fighters');
      for (const who of list) {
        const open = typeof who === 'string', [id, name] = open ? [who, NAMES[who]] : who; if (open) { const b = this.tile[id] = el('button', 'tile', `<img src="${art(id + '-face')}" alt=""><u></u><span>${name}</span>`); b.onclick = () => this.pick(id); box.append(b); }
        else { const b = el('button', 'tile shut', (MEN[id]?.card ? `<img src="${art(id + '-face')}" alt="">${LOCK}` : SHADOW) + `<span>${name}</span>`); b.setAttribute('aria-label', name + ', coming soon'); b.onclick = () => this.shut(name, b); box.append(b); }
      }
    }
    document.querySelectorAll('.corner').forEach((b, i) => b.onclick = () => { if (this.net) return; this.turn = this.sides()[i] === opt.who ? 0 : 1; on.sound('ui'); this.fill(); });
    $('#gearb').onclick = () => { if (this.net?.ready || this.net?.busy) { on.sound('lock'); return; } on.sound('ui'); on.locker.show(this.gearOf()); }; $('#boostb').onclick = () => { const N = this.net; if (!N) return; if (N.ready || N.his || N.busy) { on.sound('lock'); return; } on.sound('ui'); N.boosted(!N.boost); };
    $('#title').onclick = $('#one').onclick = () => this.go('pick'); $('#start').onclick = () => this.done(); $('#backb').onclick = () => { if (this.net) this.net.quit(); else this.go('title'); }; $('#backm').onclick = () => this.go('pick'); $('#fight').onclick = () => on.begin();
    for (const { id, name, line } of PLACES) { const b = el('button', 'place', `<img src="${new URL(`../img/arena-${id}.webp`, import.meta.url).href}" alt=""><b>${name}</b><span>${line}</span>`); b.dataset.id = id; b.onclick = () => this.set('place', id); $('#places').append(b); }
    $('#places').classList.toggle('many', PLACES.length > 3); document.querySelectorAll('.logo').forEach(b => { b.textContent = GAME.name; });
    this.show('title'); const see = new ResizeObserver(() => this.fit()); for (const k of ['#set', '#tiles', '#pick']) see.observe($(k));
  }
  go(at) { if (at === this.at) return; if (at === 'map') this.on.sound('grab'); if (at === 'pick' && this.at === 'title') { this.on.wake(); this.on.sound('scratch'); this.on.sound('boom'); this.on.sound('cheer', .5); this.turn = 0; } this.show(at); }
  show(at) { this.at = at; this.soon = null; document.body.dataset.at = at; if (at === 'pick') { this.fill(); $('#start').focus({ preventScroll: true }); } if (at === 'map') { this.fill(); $('#fight').focus({ preventScroll: true }); } }
  /* whose skill set the button is about: two players at one keyboard each have their own */
  gearOf() { return this.on.two() && this.turn ? this.opt.foe : this.opt.who; }
  /* what somebody is bringing: his own from here, the other one's as he sent it, and nothing for the computer */
  kitOf(role) { const o = this.opt, N = this.net, id = role ? o.foe : o.who; return !role && o.mode !== 'watch' || o.mode === 'two' ? this.on.locker.kit(id) : role && N ? N.kits[id] : null; }
  /* happy with who he has. net: online.js, while playing somebody somewhere else */
  done() { if (this.net) { if (this.net.busy) return; if (!this.net.ready && this.on.locker.due?.(this.opt.who)) { this.on.locker.choose(this.opt.who).then(() => { this.on.locker.G.changed(); this.done(); }); return; } this.on.sound(this.net.ready ? 'ui' : 'grab'); this.net.set(!this.net.ready); } else this.go('map'); }
  pick(id) {
    if (this.net) { if (this.net.ready || id === this.opt.foe) { this.on.sound('lock'); if (this.net.ready && !this.net.busy) { const b = $('#start'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } return; } this.opt.who = id; this.soon = null; this.on.sound('scratch'); this.on.save(); this.net.pick(); this.fill(); return; }
    const o = this.opt, me = this.turn ? 'foe' : 'who', him = this.turn ? 'who' : 'foe'; if (o[him] === id) o[him] = o[me] === id ? CAST.find(k => k !== id) : o[me]; o[me] = id; this.soon = null; this.on.sound('scratch'); this.turn = 1; this.on.save(); this.fill();
  }
  shut(name, b) { this.on.sound('lock'); this.soon = name; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); this.fill(); clearTimeout(this.st); this.st = setTimeout(() => { this.soon = null; this.fill(); }, 1900); }
  set(key, v) { if (this.net && (key !== 'place' || this.net.busy)) return; const was = this.opt.place; this.opt[key] = v; this.on.sound('ui'); this.on.save(); if (this.opt.place !== was) { this.on.travel(); this.net?.place(); } this.fill(); }
  fill() {
    const o = this.opt, tags = { cpu: ['YOU', 'AGAINST'], two: ['PLAYER 1', 'PLAYER 2'], watch: ['FIRST', 'SECOND'], net: ['YOU', 'THEM'] }[o.mode], S = this.sides(), N = this.net; $('#pick').classList.toggle('net', !!N); $('#pick').classList.toggle('set', !!N?.ready);
    document.querySelectorAll('.corner').forEach((e, i) => {
      const id = S[i], role = id === o.who ? 0 : 1, K = this.kitOf(role), m = MEN[id], sel = role === this.turn, no = this.soon && sel, ok = N && (role ? N.his : N.ready); e.classList.toggle('sel', sel); e.classList.toggle('rdy', !!ok); e.classList.toggle('soon', !!no);
      e.innerHTML = no ? `<em>LOCKED</em><b${this.soon.length > 7 ? ' class="long"' : ''}>${this.soon}</b><span>COMING SOON</span>` : `<em>${tags[role]}${K ? plate(K.b) : ''}</em><b${NAMES[id].length > 6 ? ' class="mid"' : ''}>${NAMES[id]}</b><span>${m.role}</span><div class="st">${bars(m)}</div><p>${K && this.on.locker.cards && !role ? `Knows ${this.on.locker.say(id).join(' of ')}` : K ? `${powerOf(K).name}<br>${STYLES[K.s].name}` : `Power: ${powerOf({ id }).name}`}</p>` + (N ? ok ? '<strong class="ok">READY</strong>' : '<strong>CHOOSING</strong>' : '');
      const p = $('#man' + i); if (p.dataset.id !== id) { p.dataset.id = id; p.src = whole(id); p.style.height = high(id); p.style.setProperty('--f', i ? -1 : 1); p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); } p.style.opacity = no ? .15 : 1;
    });
    for (const id of CAST) { const b = this.tile[id]; b.classList.toggle('a', o.who === id); b.classList.toggle('b', o.foe === id); b.querySelector('u').innerHTML = N && o.foe === id && N.kits[id] ? plate(N.kits[id].b, 'sm') : this.on.locker.plate(id, 'sm'); b.setAttribute('aria-pressed', o.who === id || o.foe === id); }
    const row = (id, key, list) => { const r = $(id); r.innerHTML = ''; for (const [v, h] of list) { const b = el('button', 'opt', h); b.setAttribute('aria-pressed', o[key] === v); b.onclick = () => this.set(key, v); r.append(b); } };
    document.querySelectorAll('.place').forEach(b => { b.setAttribute('aria-pressed', o.place === b.dataset.id); }); $('#versus').textContent = S.map(id => NAMES[id]).join(' V '); row('#mode', 'mode', [['cpu', 'v Computer'], ...(touch ? [] : [['two', '2 Players']]), ['watch', 'Watch']]); { const b = el('button', 'opt big', 'Royal Rumble'); b.onclick = () => $('#rumb').click(); $('#mode').append(b); } if (this.net) this.street(); else row('#lvl', 'lvl', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']]); $('#lvl').style.display = o.mode === 'two' ? 'none' : ''; $('#mode').style.display = o.mode === 'net' ? 'none' : '';
    { const g = $('#gearb'), id = this.gearOf(), k = this.on.locker.kit(id), N = this.net; g.style.display = o.mode === 'watch' ? 'none' : ''; g.disabled = !!(N?.ready || N?.busy); g.innerHTML = `${o.mode === 'two' ? NAMES[id] + '\'S ' : ''}SKILL SET<small>${powerOf(k).name} · ${STYLES[k.s].name}${two(id) ? ' · ' + (k.f ? finisherOf(k) : 'BOTH FINISHERS') : ''}</small>`; if (this.on.locker.cards) { g.innerHTML = this.on.locker.word(id); g.classList.toggle('now', this.on.locker.due(id)); } const b = $('#boostb'); b.style.display = N ? '' : 'none'; b.disabled = !!(N?.ready || N?.his || N?.busy); b.innerHTML = `RATINGS ${N?.boost ? 'COUNT' : 'DON\'T COUNT'}<small>${N?.boost ? 'Higher hits harder' : 'Everybody hits the same'}</small>`; b.setAttribute('aria-pressed', !!N?.boost); }
    this.word(); this.fit();
  }
  /* online the street is chosen on this screen too: one at a time, there are too many to show them all */
  street() { const r = $('#lvl'), n = PLACES.length, i = Math.max(0, PLACES.findIndex(p => p.id === this.opt.place)); r.innerHTML = ''; for (const [d, h, say, c] of [[n - 1, '&lt;', 'The arena before', ''], [1, PLACES[i].name, `Arena: ${PLACES[i].name}. Next one`, ' on1'], [1, '&gt;', 'The next arena', '']]) { const b = el('button', 'opt' + c, h); b.setAttribute('aria-label', say); b.setAttribute('aria-pressed', !!c); b.onclick = () => this.set('place', PLACES[(i + d) % n].id); r.append(b); } }
  /* the button and the line at the top. Online they say who is being waited for, what the button does, and how to change your mind */
  word() {
    const N = this.net, b = $('#start'), h = $('#pick h2'), them = NAMES[this.opt.foe], put = (t, small = '') => { b.textContent = t; if (small) b.append(el('small', '', small)); }; b.classList.toggle('wait', !!N?.ready); b.classList.toggle('now', !!N && N.his && !N.ready);
    if (!N) { put('NEXT: ARENA'); h.textContent = 'CHOOSE YOUR FIGHTER'; } else if (N.busy || N.ready && N.his) { h.textContent = 'BOTH READY'; put(N.busy || 'HERE WE GO', `${NAMES[this.opt.who]} v ${them}`); } else if (N.ready) { h.textContent = `WAITING FOR ${them}`; put('YOU\'RE READY', 'Tap to change your fighter'); } else { h.textContent = N.his ? `${them} IS READY. ARE YOU?` : 'CHOOSE YOUR FIGHTER'; put('I\'M READY', N.his ? 'It starts when you press this' : 'It starts when you both are'); }
  }
  /* an upright phone: the two men get whatever height the buttons and tiles leave them */
  fit() { if (this.at !== 'pick') return; const s = $('#pick').style, set = $('#set').offsetHeight + 24; s.setProperty('--set', set + 'px'); s.setProperty('--floor', set + $('#tiles').offsetHeight + 14 + 'px'); $('#pick').classList.remove('flat'); $('#pick').classList.toggle('flat', $('#ring').offsetHeight < 80); }
  /* keys and controllers. Left and right move along the tiles, confirm picks, back goes back */
  key(k) {
    if (!$('#room').hidden) return; if (this.on.locker.open) { if (k === 'back') this.on.locker.close(); return; } if (!$('#test').hidden) { if (k === 'back') $('#tback').click(); return; } if (!$('#story').hidden) { this.on.tale(k); return; }
    if (this.at === 'title') { this.go('pick'); return; } if (this.at === 'map') { const L = PLACES.map(p => p.id), n = L.length; if (k === 'left' || k === 'right') this.set('place', L[(L.indexOf(this.opt.place) + (k === 'left' ? n - 1 : 1)) % n]); else if (k === 'ok') this.on.begin(); else if (k === 'back') $('#backm').click(); return; }
    if (this.at !== 'pick') return; const o = this.opt, me = this.turn ? 'foe' : 'who', him = this.turn ? 'who' : 'foe', t = this.turn;
    if (k === 'left' || k === 'right') { const n = CAST.length; let j = CAST.indexOf(o[me]); do j = (j + (k === 'left' ? n - 1 : 1)) % n; while (CAST[j] === o[him]); this.pick(CAST[j]); this.turn = t; this.fill(); }
    else if (this.net) { if (k === 'ok') this.done(); else if (k === 'back' && this.net.ready) this.net.set(false); }
    else if (k === 'ok') { if (t) this.go('map'); else { this.turn = 1; this.on.sound('grab'); this.fill(); } } else if (k === 'back') { if (t) { this.turn = 0; this.on.sound('ui'); this.fill(); } else this.go('title'); }
  }
  pad() { for (const g of [...(navigator.getGamepads?.() || [])].filter(Boolean)) { const w = this.pads[g.index] ||= {}, x = g.axes[0] || 0, now = { left: g.buttons[14]?.pressed || x < -.6, right: g.buttons[15]?.pressed || x > .6, ok: g.buttons[0]?.pressed || g.buttons[9]?.pressed, back: g.buttons[1]?.pressed }; for (const k in now) { if (now[k] && w[k] === false) this.key(k); w[k] = !!now[k]; } } }
}
