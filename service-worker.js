const CACHE = 'control-asistencias-demo-v1';
const CORE = ['./index.html','./manifest.json','./css/styles.css','./js/app.js','./js/db.js','./js/helpers.js','./images/icono.svg'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE))));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const scopedFiles = CORE.map(path => new URL(path, self.registration.scope).href);
  if (event.request.mode === 'navigate' && scopedFiles.includes(new URL('./index.html', self.registration.scope).href) && (url.href === self.registration.scope || url.href === new URL('./index.html', self.registration.scope).href)) {
    event.respondWith(fetch(event.request).catch(() => caches.match(new URL('./index.html', self.registration.scope).href)));
  } else if (scopedFiles.includes(url.href)) {
    event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request)));
  }
});
