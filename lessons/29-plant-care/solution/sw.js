// The Plant Care service worker: it lets the app open without a network.
//
// Scope: a service worker controls only the pages in its own folder and below. This file sits next to
// the app's index.html, so it controls lessons/29-plant-care/solution/ and nothing else on the site.
//
// Strategy: network first. Every file is asked from the network as usual, and a copy of each good
// answer is saved in the cache. Only when the network fails is the saved copy used. So while you are
// online you always see the newest version, and an update never gets stuck behind an old cache.

// Bump the version when the caching logic changes: the activate step below then deletes the old cache.
const CACHE = 'rika-plant-care-v1'

self.addEventListener('install', (event) => {
  // Save the page itself right away, then take over without waiting for old tabs to close.
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add('./'))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Cache Storage is shared by the whole site, so only this app's older caches are removed.
      const names = await caches.keys()
      await Promise.all(names.filter((name) => name.startsWith('rika-plant-care-') && name !== CACHE).map((name) => caches.delete(name)))
      // Control the page that is already open, not only the next one.
      await self.clients.claim()
    })(),
  )
})

// Asks the network first and keeps a copy; falls back to the copy when the network fails.
const networkFirst = async (request) => {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(request, response.clone())
    return response
  } catch (error) {
    // A page may be opened as ./ or ./?view=solution: for pages the query part does not matter.
    // ignoreVary: a server may answer "Vary: Origin" (this copy depends on request headers); offline,
    // any saved copy is better than none.
    const saved = await cache.match(request, { ignoreSearch: request.mode === 'navigate', ignoreVary: true })
    if (saved) return saved
    throw error
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  // Only plain downloads from this site; anything else goes to the network untouched.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  event.respondWith(networkFirst(request))
})

// The page sends the files it loaded before this worker existed (scripts, styles, the care guide),
// so they are saved too and the very next offline visit already works.
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'cache-urls') return
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        event.data.urls.map(async (url) => {
          try {
            const response = await fetch(url)
            if (response.ok) await cache.put(url, response)
          } catch {
            // one missing file is not a reason to stop the others
          }
        }),
      ),
    ),
  )
})

// A click on a reminder brings the app to the front (or opens it when it is closed).
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    (async () => {
      const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const app = open.find((client) => client.url.startsWith(self.registration.scope))
      if (app) return app.focus()
      return self.clients.openWindow(`${self.registration.scope}?view=solution`)
    })(),
  )
})
