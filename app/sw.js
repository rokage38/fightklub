/* The game on the home screen: keeps the game's files on the phone, each from the first time it is used.
   The game is published over and over at one address, so two rules come before speed:
   1. Every opening asks the site which build is newest (build.json, written by tools/app.py). A saved page is only the answer when there is no line.
   2. A build is taken on whole or not at all. Its page and code are fetched and checked against build.json before any of it is used, and until then the build before it is used, whole.
   Every file is kept under its own fingerprint, so a file that did not change is not fetched again and an old one can't be mistaken for a new one.
   No build.json on the site (somebody published without running app.py): everything goes straight to the site, as if none of this were here. */
const HOME = new URL('./', self.registration.scope).href, NAME = new URL(HOME).pathname, FILES = NAME + 'files', STATE = NAME + 'state', LIBS = NAME + 'libs';      // other games may live at other paths of the same site
const NOW = HOME + '__now', LIB = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const key = (path, print) => `${HOME}${path}?print=${print}`, wait = (ms, v) => new Promise(r => setTimeout(r, ms, v));

self.addEventListener('install', () => self.skipWaiting());
/* this file reaches a phone even when the build around it doesn't. So whenever it is new it fetches the newest build ahead, and then has the open page start again if it is on a menu */
self.addEventListener('activate', e => e.waitUntil((async () => {
  await self.clients.claim(); const old = await current(); if (!old) return; const b = await newest(15000).catch(() => null);
  if (b && b.id !== old.id && await adopt(b, 100000, null, true)) for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage({ game: 'old' });
})()));

/* the build in use. Kept in a cache as well, because the browser stops and starts this file as it likes */
let now;
async function current() { if (now === undefined) { const r = await (await caches.open(STATE)).match(NOW), b = r ? await r.json() : null; if (now === undefined) now = b; } return now; }
async function use(build) { const c = await caches.open(STATE); if (build) await c.put(NOW, new Response(JSON.stringify(build))); else await c.delete(NOW); now = build; }

/* the newest build on the site. null: the site answered and has none. Throws when there is no line, or not in time */
async function newest(ms) {
  const r = await fetch(HOME + 'build.json?' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(ms) });
  if (r.status >= 500) throw Error(r.status); if (!r.ok) return null;
  const text = await r.text(); try { const b = JSON.parse(text); return b.id && b.files ? b : null; } catch { return null; }
}

/* one file of a build, from the phone or else from the site. right: it is the file the build means */
const coming = {};
async function file(build, path) {
  const k = key(path, build.files[path]), hit = await (await caches.open(FILES)).match(k); if (hit) return { r: hit, right: true };
  const got = await (coming[k] ||= bring(build, path, k).finally(() => { delete coming[k]; })); return { r: new Response(got.data, got.init), right: got.right };
}
async function bring(build, path, k) {
  const r = await fetch(`${HOME}${path === 'index.html' ? '' : path}?${build.files[path]}`, { cache: 'no-cache' }), data = await r.arrayBuffer(), init = { status: r.status, headers: { 'Content-Type': r.headers.get('Content-Type') || '' } };
  if (!r.ok) return { data, init, right: false };
  /* the page carries its build's name. Everything else is known by its fingerprint */
  const right = path === 'index.html' ? new TextDecoder().decode(data).includes(`name="build" content="${build.id}"`) : [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map(b => b.toString(16).padStart(2, '0')).join('').startsWith(build.files[path]);
  if (right) try { await (await caches.open(FILES)).put(k, new Response(data, init)); } catch { if (build.code.includes(path)) { await room(build).catch(() => {}); await (await caches.open(FILES)).put(k, new Response(data, init)).catch(() => {}); } /* anything else: play on without saving */ }
  return { data, init, right };
}
/* the phone is full, and without its code a build can never be taken on: the game would stay on an old one for ever. So the drawings and the music go, and come back as they are used */
let clearing; function room(build) { return clearing ||= (async () => { const c = await caches.open(FILES), code = new Set(build.code.map(p => key(p, build.files[p]))), mine = await current(), now = new Set((mine?.code || []).map(p => key(p, mine.files[p]))); for (const q of await c.keys()) if (!code.has(q.url) && !now.has(q.url)) await c.delete(q); })().finally(() => { clearing = null; }); }
const has = async (build, path) => !!await (await caches.open(FILES)).match(key(path, build.files[path]));
const each = async (list, n, f) => { list = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (list.length) await f(list.shift()); })); };

/* take a build on: its page and all its code first, and only then does it count. ahead: only fetch it. Too late, and what arrived is kept for next time but not used */
async function adopt(build, ms, far, ahead) {
  let late = false, n = 0; const all = (async () => { let ok = true; await each(build.code, 8, async p => { if (ok && !(await file(build, p)).right) ok = false; far?.(Math.floor(++n / build.code.length * 100)); }); for (const p of build.code) ok &&= await has(build, p); return ok; })().catch(() => false);
  const ok = await Promise.race([all, wait(ms, false).then(v => { late = true; return v; })]); if (!ok || late) return false;
  if (ahead) return true; await use(build); const keep = new Set(Object.entries(build.files).map(([p, h]) => key(p, h))), c = await caches.open(FILES);
  for (const q of await c.keys()) if (!keep.has(q.url)) await c.delete(q); return true;
}

async function page(req) {
  const old = await current(); let b;
  try { b = await newest(old ? 8000 : 15000); } catch { b = undefined; }
  if (b === null) { await use(null); return fetch(req); }
  if (b && b.id !== old?.id && !await adopt(b, 25000) && !old) return fetch(req);
  const mine = await current(); if (!mine) return fetch(req);
  const hit = await (await caches.open(FILES)).match(key('index.html', mine.files['index.html'])); return hit || fetch(req);
}

const tell = async (id, what) => (await self.clients.get(id))?.postMessage({ game: what });
async function part(req, path, who) {
  const b = await current(); if (!b?.files[path]) return fetch(req);
  let got; try { got = await file(b, path); } catch { if (path.startsWith('art/')) tell(who, 'missing'); return Response.error(); }
  /* not what this build means by it. A fighter's drawings and the list of where each one sits have to be from the same build, so a newer picture is refused and the page starts again on the new build */
  if (!got.right && path.startsWith('art/')) { const n = await newest(5000).catch(() => null); if (n && n.id !== b.id) { tell(who, 'old'); return new Response('', { status: 409 }); } }
  return got.r;
}
async function lib(url) {
  const c = await caches.open(LIBS), hit = await c.match(url); if (hit) return hit;
  const r = await fetch(url, { mode: 'cors', credentials: 'omit' }); if (r.ok) await c.put(url, r.clone()).catch(() => {}); return r;
}

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || q.headers.has('range')) return;
  if (LIB.test(q.url)) { e.respondWith(lib(q.url)); return; }
  if (!q.url.startsWith(HOME)) return; const path = decodeURIComponent((u.origin + u.pathname).slice(HOME.length));
  if (q.mode === 'navigate') { if (path === '' || path === 'index.html') e.respondWith(page(q)); return; }
  if (path === 'build.json' || path === 'sw.js') return;
  e.respondWith(part(q, path, e.clientId));
});

/* The first visit loads before this file is running, so the page says what it used and that is saved now, with the small things every match needs */
self.addEventListener('message', e => {
  const m = e.data?.game; if (!m) return;
  /* the update button: the new build, with all the time it needs */
  if (m.take) { e.waitUntil((async () => { let ok = false, was = 0; try { const b = await newest(15000), old = await current(); ok = !!b && (b.id === old?.id || await adopt(b, 110000, q => { if (q >= was + 5) { was = q; e.source?.postMessage({ game: { share: q } }); } })); } catch { /* no line */ } e.source?.postMessage({ game: ok ? 'taken' : 'not taken' }); })()); return; }
  e.waitUntil((async () => {
    let b = await current(); if (!b) { const n = await newest(15000).catch(() => null); if (n?.id !== m.build || !await adopt(n, 60000)) return; b = n; } if (b.id !== m.build) return;
    const want = new Set(b.early); for (const url of m.used) { if (LIB.test(url)) await lib(url).catch(() => {}); else if (url.startsWith(HOME)) want.add(decodeURIComponent(url.slice(HOME.length).split(/[?#]/)[0])); }
    await each([...want].filter(p => b.files[p]), 4, async p => { if (now?.id === b.id && !await has(b, p)) await file(b, p).catch(() => {}); });
    e.source?.postMessage({ game: 'saved' });
  })());
});

/* a friend is calling, and the game is shut (engine/calls.js). Pressing it opens the game on the way into his room */
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch { /* shown all the same: a phone stops taking calls that show nothing */ } const who = String(m.who || 'A FRIEND').slice(0, 20), url = String(m.url || '').startsWith(HOME) ? m.url : HOME;
  e.waitUntil(self.registration.showNotification(`${who} WANTS TO FIGHT`, { body: 'Tap to get in.', tag: 'call ' + who, renotify: true, icon: HOME + 'icon-192.png', badge: HOME + 'icon-192.png', vibrate: [90, 60, 90, 60, 220], data: { url } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const { url } = e.notification.data || {}; e.waitUntil((async () => { const c = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(c => c.url.startsWith(HOME)); if (!c) return self.clients.openWindow(url || HOME); try { await c.focus(); } catch { /* not allowed */ } if (url) c.postMessage({ go: url }); })());
});
