// Offline-Cache. VERSION wechselt bei jedem Update, dann holen sich alle Geräte den neuen Stand als Ganzes.
const VERSION = 'goldene-stunde-35ec67eb67';
const FILES = ["./", "ton/klang.mp3", "index.html", "manifest.webmanifest", "lib/three.min.js", "lib/schriften.css", "js/arsenal.js", "js/audio.js", "js/base.js", "js/battle.js", "js/cases.js", "js/data.js", "js/engine.js", "js/figures.js", "js/gfx.js", "js/kana.js", "js/klang.js", "js/leute.js", "js/main.js", "js/map.js", "js/neon.js", "js/post.js", "js/puppe.js", "js/raeume.js", "js/requisiten.js", "js/ui.js", "js/vogel.js", "js/waffen.js", "js/world.js", "js/wucht.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512-maskable.png", "icons/icon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('goldene-stunde-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(m => m || fetch(e.request)));
});
