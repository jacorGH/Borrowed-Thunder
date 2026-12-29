// Installer writes only a new versioned cache. Serving switches on consent.
const prefix = 'borrowed-thunder-'
const base = self.registration.scope
const url = (file) => new URL(file, base).href
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const next = await caches.open(CACHE)
      try {
        const queue = [...FILES]
        async function load() {
          while (queue.length) {
            const [file, hash] = queue.shift()
            const request = new Request(url(file), {
              cache: 'no-cache',
            })
            const res = await fetch(request)
            if (!res.ok) throw Error(file)
            const bytes = await res.clone().arrayBuffer()
            const digest = await crypto.subtle.digest('SHA-256', bytes)
            const hex = Array.from(new Uint8Array(digest), (b) =>
              b.toString(16).padStart(2, '0')
            ).join('')
            if (hex !== hash)
              throw Error('Deployment pending for ' + file)
            await next.put(request, res)
          }
        }
        await Promise.all([load(), load(), load(), load()])
        if (!self.registration.active) await self.skipWaiting()
      } catch (err) {
        await caches.delete(CACHE)
        throw err
      }
    })()
  )
})
self.addEventListener('message', (event) => {
  if (event.data === 'ACTIVATE') event.waitUntil(self.skipWaiting())
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith(prefix) && name !== CACHE)
          await caches.delete(name)
      }
      await self.clients.claim()
    })()
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(base)) return
  const path = new URL(request.url)
  path.search = ''
  if (path.pathname.endsWith('/')) path.pathname += 'index.html'
  event.respondWith(
    (async () => {
      const hit = await (await caches.open(CACHE)).match(path.href)
      return hit || fetch(request)
    })()
  )
})
