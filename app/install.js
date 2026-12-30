/* The game as an app: saving its files (sw.js), coming on to a new build, and the way on to the home screen. Added to the page by tools/app.py when the game is published, so a copy opened any other way runs without it. */
const GAME = document.title, KEEP = 'app:' + location.pathname, body = document.body, el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const build = document.querySelector('meta[name=build]')?.content, inApp = navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
const mem = { get: k => { try { return sessionStorage[k]; } catch { } }, set: (k, v) => { try { sessionStorage[k] = v; } catch { } } };
body.classList.toggle('inapp', inApp); performance.setResourceTimingBufferSize?.(2000);

/* ---- a line of news over the menus ---- */
const note = el('button', '', ''); note.id = 'note'; note.hidden = true; body.append(note); let noteT;
function say(text, act, ms) { clearTimeout(noteT); note.textContent = text; note.onclick = act || (() => { note.hidden = true; }); note.hidden = false; if (ms) noteT = setTimeout(() => { note.hidden = true; }, ms); }

/* ---- new builds ----
   Opening the game always gets the newest one. This is for a game left open: it starts again by itself on the bare title and when the phone is picked up on a menu, and everywhere else it is offered, on top of whatever is on the screen. In a fight nothing happens by itself */
const at = () => body.classList.contains('play') || body.classList.contains('film') ? 'fight' : document.querySelector('#story:not([hidden])') ? 'pick' : body.dataset.at || 'loading', menu = () => ['title', 'pick', 'map'].includes(at());
/* bare: the title with nothing opened over it. fighting: there is a fight to lose by leaving, and that goes for one that is paused */
const bare = () => at() === 'title' && ![...document.querySelectorAll('[role=dialog],.over')].some(e => e.getClientRects().length), started = () => !document.getElementById('load'), fighting = () => at() === 'fight' && document.getElementById('won').hidden || !document.getElementById('pause').hidden;
let looked = 0, fresh = null;
function again(id) { if (mem.get(KEEP) === id) return false; mem.set(KEEP, id); location.reload(); return true; }      // once for each build, so it can't go round and round
async function look(auto, soon) {
  if (!build || !soon && Date.now() - looked < 20000) return; looked = Date.now();
  try { await newest(); } catch { return; }
  if (!fresh || busy || (auto && menu() || bare()) && again(fresh)) return; upd.textContent = 'UPDATE NOW'; upd.classList.add('new'); offer();
}
/* asks the site. The answer is when the newest build went up, and fresh is its name if this is not it */
async function newest() { const r = await fetch('build.json?' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error(r.status); const b = await r.json(); fresh = b.id && b.id !== build ? b.id : null; return new Date(r.headers.get('last-modified') || NaN); }

/* ---- the offer: on top of every screen once there is a newer build ----
   Wide, it has the two buttons. Small, it is one word at the edge, and pressing it makes it wide. On a menu it comes up wide, and LATER makes it small. In a fight it starts small, away from the thumbs, and always takes two presses: one stray tap must never drop somebody out of a fight with a friend. It is out of sight while a film runs or arrows have to be pressed (app.css) */
const box = el('div', '', '<button class="o-s">UPDATE</button><div class="o-w"><b role="status"></b><button class="o-y">UPDATE NOW</button><button class="o-n">LATER</button></div>'); box.id = 'offer'; box.hidden = true; body.append(box);
const said = box.querySelector('b'), yes = box.querySelector('.o-y'), nay = box.querySelector('.o-n'); let wide = null, was = null, state = '';
function offer() {
  if (!busy && !fresh || !started()) { box.hidden = true; return; } const f = fighting(); if (f !== was) { was = f; wide = f ? false : wide === false && later === fresh ? false : true; }
  const text = busy ? state || 'UPDATING...' : state || (f ? 'UPDATING LEAVES THIS FIGHT' : 'NEW VERSION'); if (said.textContent !== text) said.textContent = text; box.classList.toggle('wide', !!(wide || busy)); box.classList.toggle('busy', !!busy); box.classList.toggle('fight', at() === 'fight'); box.classList.toggle('plain', text === 'NEW VERSION'); if (box.hidden) { box.hidden = false; note.hidden = true; }
}
let later = null; box.querySelector('.o-s').onclick = () => { wide = true; offer(); }; nay.onclick = () => { wide = false; state = ''; if (!fighting()) later = fresh; offer(); }; yes.onclick = () => take();
/* the title starts the game on any key, and a fight reads the keys too: a press on this is only for this */
box.addEventListener('click', () => document.activeElement?.blur()); for (const k of ['pointerdown', 'pointerup', 'touchstart']) box.addEventListener(k, e => e.stopPropagation(), { passive: true });

/* ---- the update button on the title: for whoever wants to know, or whose line was too slow for it to happen by itself ---- */
const upd = el('button', '', 'UPDATE'), PLAIN = 'UPDATE'; upd.id = 'upd'; upd.hidden = !build; document.getElementById('prac')?.after(upd); let busy = 0, updT;
function show(text, ms) { clearTimeout(updT); upd.textContent = text; if (ms) updT = setTimeout(() => { upd.textContent = PLAIN; }, ms); }
/* gets the whole of the new build first, however long it takes, and only then starts again */
async function take() {
  if (busy) return; busy = 1; state = ''; show('UPDATING...'); offer(); const sw = navigator.serviceWorker, c = sw?.controller;
  const ok = !c || await new Promise(done => { const hear = e => { const m = e.data?.game; if (m?.share) { state = `UPDATING ${m.share}%`; show(state); offer(); } if (m === 'taken' || m === 'not taken') { sw.removeEventListener('message', hear); done(m === 'taken'); } }; sw.addEventListener('message', hear); c.postMessage({ game: { take: 1 } }); setTimeout(done, 130000, false); });
  if (ok) location.reload(); else { busy = 0; show('TRY AGAIN', 6000); state = 'NO LUCK. TRY AGAIN'; wide = true; offer(); }
}
upd.onclick = async () => {
  if (busy) return; show('CHECKING...'); let when; try { when = await newest(); } catch { return show('NO INTERNET', 4000); }
  if (fresh) return take(); upd.classList.remove('new'); show('UP TO DATE', 6000);
  if (!isNaN(when)) say(`NEWEST VERSION, FROM ${when.toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).toUpperCase()}`, null, 6000);
};
/* it came on to a new build since the last time it was open here: say so, once */
if (build) try { const k = KEEP + ':build', was = localStorage[k]; localStorage[k] = build; if (was && was !== build) (async () => { while (document.getElementById('load') || !body.dataset.at) await new Promise(r => setTimeout(r, 200)); if (menu()) say('UPDATED TO THE NEWEST VERSION', null, 5000); })(); } catch { }
new MutationObserver(() => { if (menu()) look(false); else note.hidden = true; offer(); }).observe(body, { attributes: true, attributeFilter: ['data-at', 'class'] });
for (const id of ['won', 'pause']) new MutationObserver(offer).observe(document.getElementById(id), { attributes: true, attributeFilter: ['hidden'] });
addEventListener('oldgame', () => look(false, true));      // a friend turned out to have a newer one (online.js, party.js)
setInterval(() => { if (!document.hidden && started()) look(false); }, 60000);      // whatever is on the screen
let left = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (started()) look(Date.now() - left > 60000, true); });

/* ---- saving ---- */
if (build && 'serviceWorker' in navigator) (async () => {
  const sw = navigator.serviceWorker; let told = 0;
  const send = () => sw.controller?.postMessage({ game: { build, used: performance.getEntriesByType('resource').map(r => r.name) } });
  sw.addEventListener('message', e => {
    const m = e.data?.game; if (m === 'saved' && !told++) send();      // and again, for whatever was loading while the first lot was being saved
    if (m === 'missing' && menu()) say('NO INTERNET, AND THAT FIGHTER ISN\'T SAVED HERE YET', null, 5000);
    if (m === 'old') look(true, true);
  });
  try { await sw.register('sw.js', { updateViaCache: 'none' }); await sw.ready; if (!sw.controller) await new Promise(r => sw.addEventListener('controllerchange', r, { once: true })); } catch (e) { console.warn('Not saved for offline:', e); return; }
  while (!body.dataset.at || document.getElementById('load')) await new Promise(r => setTimeout(r, 500)); send();
  if (inApp) navigator.storage?.persist?.().catch(() => {});
})();

/* ---- on to the home screen ----
   On a phone this comes up by itself once, on the first visit, and stays behind a button on the title after that. Android hands over its own question, so there it is one press. An iPhone has none and opens no menu of Safari's for a page (its share sheet, asked for from here, is said to leave the home screen out), so it gets the steps, for the Safari it has, and an arrow to where they start.
   On a computer it comes up once as well, wherever the browser can do it: one press in Chrome and Edge, two steps in Safari on a Mac.
   Inside a chat app's own browser neither works, and the way on is out to Safari or Chrome first */
const UA = navigator.userAgent, ipad = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, ios = /iPhone|iPad|iPod/.test(UA) || ipad, android = /Android/.test(UA), phone = ios || android, dock = !phone && /Macintosh/.test(UA) && /Version\/(\d+)/.exec(UA)?.[1] >= 17 && !/Chrome|Firefox|Edg/.test(UA);
const boxed = /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Snapchat|musical_ly|TikTok|BytedanceWebview|Twitter|Line\/|LinkedInApp|GSA\//.test(UA) || /; wv\)/.test(UA) || /iPhone|iPad|iPod/.test(UA) && !/Safari\//.test(UA), browser = ios ? 'Safari' : 'Chrome';
const seen = { get: () => { try { return localStorage[KEEP]; } catch { } }, set: () => { try { localStorage[KEEP] = '1'; } catch { } } };
const DOTS = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" role="img" aria-label="three dots"><circle cx="5" cy="12" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="19" cy="12" r="2.4"/></svg>', UPDOTS = DOTS.replace('<svg', '<svg style="transform:rotate(90deg)"');
const SHARE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" role="img" aria-label="Share"><path d="M8 9H5v12h14V9h-3M12 15V2.5M7.5 6.5 12 2l4.5 4.5"/></svg>';
let ask = null;
const V = +(/Version\/(\d+)/.exec(UA)?.[1] || 0), chr = /CriOS/.test(UA), low = ios && !ipad && !chr && !boxed && V >= 15;      // which Safari, and whether what has to be pressed is at the bottom of the screen
const get = el('button', '', ios ? 'ADD TO HOME SCREEN' : 'GET THE APP'); get.id = 'getapp'; get.hidden = !phone && !dock || inApp;
const how = el('div', 'over'); how.id = 'how'; how.hidden = true; how.setAttribute('role', 'dialog'); how.setAttribute('aria-label', `Put ${GAME} on your phone`); if (!upd.isConnected) body.append(get); else upd.after(get); body.append(how);
const steps = () => boxed ? [`Tap ${ios ? DOTS : UPDOTS} or the menu at the edge of this screen`, `Tap <b>Open in ${browser}</b><small>It may say Open in browser.</small>`, `Then add it to your home screen from there`]
  : ios && chr ? [`Tap Share ${SHARE} next to the address, up here`, 'Tap <b>Add to Home Screen</b><small>Scroll down to find it, or tap More.</small>', `Tap <b>Add</b>, then open ${GAME} from its icon`]
  : ios && V >= 26 ? [`Tap ${DOTS} in the corner of Safari, then <b>Share</b> ${SHARE}`, 'Tap <b>Add to Home Screen</b><small>Not there? Tap <b>More</b> first.</small>', `Tap <b>Add</b>, then open ${GAME} from its icon`]
  : ios ? [`Tap Share ${SHARE} in Safari`, 'Tap <b>Add to Home Screen</b><small>Scroll down to find it.</small>', `Tap <b>Add</b>, then open ${GAME} from its icon`]
  : dock ? [`Click Share ${SHARE} at the top of Safari`, 'Click <b>Add to Dock</b>', `Open ${GAME} from its icon`]
  : [`Tap ${UPDOTS} in your browser`, 'Tap <b>Add to Home screen</b><small>It may say Install app.</small>', `Open ${GAME} from its icon`];
function fill() {
  how.innerHTML = `<div class="top"><img src="icon-192.png" alt="" width="112" height="112"><div><h2>${boxed ? `OPEN IT IN ${browser.toUpperCase()}` : `PUT IT ON YOUR ${phone ? 'PHONE' : dock ? 'MAC' : 'COMPUTER'}`}</h2><p>${boxed ? 'You are inside another app. Get out of it to play full screen.' : ios ? 'Apple doesn\'t let a button do this for you. Three taps and it\'s done.' : 'Full screen, faster to open, and no browser in the way.'}</p></div></div>${ask ? '' : `<ol>${steps().map(s => `<li><div>${s}</div></li>`).join('')}</ol>`}<div class="row">${ask ? '<button class="go1" data-do="add">ADD THE GAME</button>' : boxed ? '<button class="go1" data-do="copy">COPY THE LINK</button>' : ''}<button class="opt" data-do="shut">${ask || boxed ? 'Play here instead' : 'Close and play here'}</button></div>${low ? `<i class="dn${V >= 26 ? ' r' : ''}" aria-hidden="true">${V >= 26 ? DOTS : SHARE}<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3.4"><path d="M12 2v18M4 13l8 8 8-8"/></svg></i>` : ''}`;
}
function open() { fill(); how.hidden = false; seen.set(); how.querySelector('.row button').focus({ preventScroll: true }); }
const shut = () => { how.hidden = true; };
async function add() { const a = ask; ask = null; if (!a) return; a.prompt(); const { outcome } = await a.userChoice; shut(); if (outcome === 'accepted') get.hidden = true; }
how.onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.do === 'add') add(); else if (b.dataset.do === 'shut') shut();
  else { try { await navigator.clipboard.writeText(location.origin + location.pathname); b.textContent = 'COPIED'; } catch { b.outerHTML = `<b class="link">${location.host}</b>`; } }
};
get.onclick = open;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; get.hidden = inApp; if (!how.hidden) fill(); else if (!phone) first(); }); addEventListener('appinstalled', () => { ask = null; get.hidden = true; shut(); });
/* the title starts the game on any key: not while this is up */
addEventListener('keydown', e => { if (how.hidden) return; e.stopImmediatePropagation(); if (e.key === 'Escape') shut(); }, true);
const invited = new URLSearchParams(location.search).has('room');      // somebody is waiting for this one: straight in, nothing in the way
async function first() { if (inApp || invited || seen.get()) return; while (document.getElementById('load') || !body.dataset.at) await new Promise(r => setTimeout(r, 200)); if (at() === 'title' && how.hidden) open(); }
if (phone || dock) first();
