// Offline support. The page is network-first (a deploy shows up on the next
// visit), hashed build assets and remote images are cache-first, and the API
// and Supabase are left to the network: the app keeps its own copy of the
// showcase and stock in localStorage.
const VERSION = 'v2'
const SHELL = `shell-${VERSION}`
const ASSETS = `assets-${VERSION}`
const IMAGES = `images-${VERSION}`
const MAX_ENTRIES = { [ASSETS]: 60, [IMAGES]: 400 }
const IMAGE_HOSTS = ['enka.network', 'gi.yatta.moe', 'fonts.googleapis.com', 'fonts.gstatic.com']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL)
      .then((c) => c.addAll(['/', '/favicon.svg', '/manifest.webmanifest', '/icon-192.png']))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  const keep = new Set([SHELL, ASSETS, IMAGES])
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

/** Cache-first, keeping at most MAX_ENTRIES[name] responses (oldest dropped). */
async function cacheFirst(request, name) {
  const cache = await caches.open(name)
  const hit = await cache.match(request)
  if (hit) return hit
  const res = await fetch(request)
  if (res.ok || res.type === 'opaque') {
    await cache.put(request, res.clone())
    const keys = await cache.keys()
    for (const old of keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES[name]))) await cache.delete(old)
  }
  return res
}

/** Network-first for the page, falling back to the last copy when offline. */
async function page(request) {
  const cache = await caches.open(SHELL)
  try {
    const res = await fetch(request)
    if (res.ok) await cache.put('/', res.clone())
    return res
  } catch {
    return (await cache.match('/')) ?? Response.error()
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith(page(request))
  } else if (url.origin === self.location.origin && url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request, ASSETS))
  } else if (IMAGE_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirst(request, IMAGES))
  } else if (url.origin === self.location.origin && !url.pathname.startsWith('/api/')) {
    // Icons and manifest: the network, or the copy cached at install.
    event.respondWith(fetch(request).catch(async () => (await caches.match(request)) ?? Response.error()))
  }
})
