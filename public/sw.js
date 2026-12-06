// LawSaab Arc service worker: offline app shell + opt-in local daily reminder. No tracking, no push server, no data leaves the device.
const CACHE = 'asa-arena-v1'
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/hero.webp', '/icons/icon-192.png']
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())) })
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'asa-meta').map(k => caches.delete(k)))).then(() => self.clients.claim())) })
self.addEventListener('fetch', e => {
  const r = e.request; const u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== location.origin) return
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('/index.html', cp)); return res }).catch(() => caches.match('/index.html'))); return }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok && (u.pathname.startsWith('/assets/') || u.pathname.startsWith('/icons/') || u.pathname.startsWith('/hero'))) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)) } return res })))
})
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'daily-reminder') return
  e.waitUntil((async () => {
    const today = new Date().toLocaleDateString('en-CA')
    const c = await caches.open('asa-meta'); const hit = await c.match('/__meta/last-day'); const last = hit ? await hit.text() : ''
    if (last === today) return
    await self.registration.showNotification('Your law cards are ready', { body: '5 cards, about 10 minutes. Keep your streak going.', icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: 'daily-reminder' })
  })())
})
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(ws => ws.length ? ws[0].focus() : self.clients.openWindow('/#/'))) })
