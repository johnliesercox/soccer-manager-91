// Soccer Manager '91 service worker: offline copy of the app shell, always revalidated against the server when online.
const VERSION = 'sm91-v1.8.0-matchday-qd2b';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Stage Q, Q-d2 (Q56; John, 23 December 2026, 17:09): with a whole copy here, a poor network never stands between the player and the game.
// The server is still asked first, as always. Its answer is used only when it is a good one and has arrived WHOLE; an error, a line that
// drops half way, or more than LIMIT without the whole of it, and the copy is opened instead. An answer that comes whole after that is put
// away for next time and nothing more: it is never handed to a page already open. Only a whole answer ever replaces the copy.
// With no copy here yet (a first visit) the answer is passed straight on, as it always was.
const LIMIT = 4000;
const kept = req => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
async function whole(res, page){   // reads it to its end: an answer cut short fails here (and a page must close its last tag)
  const text = page ? await res.text() : (await res.arrayBuffer(), null); if (page && !/<\/html>\s*$/.test(text.slice(-200))) throw new Error('cut short'); }
async function answer(e, req, page){
  const copy = await kept(e.request);
  if (!copy) return fetch(req).then(r => { if (r.ok){ const a = r.clone(), b = r.clone(); e.waitUntil(whole(a, page).then(() => caches.open(VERSION)).then(c => c.put(e.request, b)).catch(() => {})); } return r; });
  const asked = fetch(req).then(async r => { if (!r.ok) throw new Error('no good'); const a = r.clone(), b = r.clone(); await whole(a, page); await caches.open(VERSION).then(c => c.put(e.request, b)).catch(() => {}); return r; });
  e.waitUntil(asked.catch(() => {}));
  return Promise.race([asked, new Promise((_, no) => setTimeout(() => no(new Error('too slow')), LIMIT))]).catch(() => copy);
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  // Ask the server whether the file changed (cheap: it answers "not modified" when nothing has), fall back to the offline copy.
  const isPage = e.request.mode === 'navigate' || e.request.url.endsWith('/index.html') || e.request.url.endsWith('/');
  e.respondWith(answer(e, isPage ? new Request(e.request, { cache: 'no-cache' }) : e.request, isPage));
});
