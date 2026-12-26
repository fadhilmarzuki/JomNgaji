const CACHE = 'jomngaji-v14';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './quran.json', './hafs.woff2', './tajwid.js', './search.json', './qrcode.js', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
// Cache kekal (tidak dipadam semasa kemas kini): audio & terjemahan yang dimuat turun pengguna
const DATA = 'jn-data-v1';      // terjemahan tr/*.json
const KEEP = ['jn-audio-v1', DATA];
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    const data = await caches.open(DATA);
    for (const k of ks) {
      if (k === CACHE || KEEP.includes(k)) continue;
      if (k.startsWith('jomngaji')) {
        // pindahkan terjemahan dari cache versi lama sebelum dipadam
        try { const old = await caches.open(k); for (const r of await old.keys()) { if (/\/tr\/[a-z]+\.json$/.test(new URL(r.url).pathname)) { const res = await old.match(r); if (res && !(await data.match(r))) await data.put(r, res); } } } catch (err) {}
        await caches.delete(k);
      }
    }
    await self.clients.claim();
  })());
});
function timeout(ms, p) {
  return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // luar domain (API kumpulan, audio): biar pelayar urus terus
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(timeout(3500, fetch(req)).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // terjemahan: simpan dalam cache kekal
  if (/\/tr\/[a-z]+\.json$/.test(url.pathname)) {
    e.respondWith(caches.open(DATA).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && r.ok && url.origin === location.origin) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
