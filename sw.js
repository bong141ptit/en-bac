// Chơi được khi mất mạng: tệp của game lấy bản mới trên mạng trước, mất mạng mới dùng bản đã lưu.
// Thư viện và phông chữ có số phiên bản cố định nên dùng bản đã lưu luôn.
const C = 'enbac-118';
const FILES = ['./', 'style.css', 'icon.png', 'app.webmanifest', ...['audio', 'world', 'fx', 'models', 'gear', 'story', 'extra', 'mixer', 'sights', 'wonder', 'pad', 'tilt', 'photo', 'replay', 'rank', 'drops', 'season', 'foes', 'dragon', 'gold', 'boss', 'rush', 'race', 'rival', 'patrol', 'events', 'skill', 'gates', 'isle', 'mastery', 'legend', 'storm', 'ring', 'arena', 'arms', 'skies', 'week', 'village', 'war', 'calm', 'mate', 'land', 'gorge', 'twist', 'weave', 'echo', 'open', 'tales', 'cause', 'chase', 'hunt', 'codex', 'hangar', 'game'].map(f => `js/${f}.js`)];
const LIB = /cdn\.jsdelivr\.net|unpkg\.com|fonts\.(googleapis|gstatic)\.com/;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('enbac-') && x != C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, own = new URL(r.url).origin == location.origin; if (r.method != 'GET' || !(own || LIB.test(r.url))) return;
  const save = async p => { const s = await p; if (s.ok || s.type == 'opaque') (await caches.open(C)).put(r, s.clone()); return s; };
  e.respondWith(own ? save(fetch(r, { cache: 'no-cache' })).catch(async () => (await caches.match(r, { ignoreSearch: true })) || Response.error()) : caches.match(r).then(h => h || save(fetch(r))));
});
