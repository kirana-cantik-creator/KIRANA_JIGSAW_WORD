const V = 'kirana-v2';
const F = ['./', 'index.html', 'style.css', 'storage.js', 'audio.js', 'gallery.js',
  'puzzle-generator.js', 'puzzle-engine.js', 'ui.js', 'game.js', 'manifest.json',
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => c.addAll(F)));
});

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x != V).map(x => caches.delete(x))))
));

self.addEventListener('fetch', e => {
  if (e.request.method != 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) {
      const salinan = r.clone();
      caches.open(V).then(c => c.put(e.request, salinan));
    }
    return r;
  }).catch(() => caches.match(e.request)));
});
