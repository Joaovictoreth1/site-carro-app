export function shouldHandle(scope, request) {
  if (request.method !== 'GET') return false
  const root = new URL(scope)
  const url = new URL(request.url)
  return url.origin === root.origin && url.pathname.startsWith(root.pathname)
}

export function scopedCache(scope, version) {
  return 'rota03:' + new URL(scope).href + ':' + version
}

export function cacheAddress(scope, request) {
  const url = new URL(request.url)
  if (request.mode === 'navigate' && url.pathname === new URL(scope).pathname) {
    return new URL('index.html', scope).href
  }
  if (request.mode === 'navigate') url.search = ''
  return url.href
}

export function installWorker(worker, shell, version) {
  const scope = worker.registration.scope
  const prefix = scopedCache(scope, '')
  const current = scopedCache(scope, version)
  const address = name => new URL(name, scope).href
  worker.addEventListener('install', event => {
    event.waitUntil(worker.caches.open(current).then(cache => cache.addAll(shell.map(address))))
  })
  worker.addEventListener('activate', event => {
    event.waitUntil((async () => {
      const keys = await worker.caches.keys()
      await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== current).map(key => worker.caches.delete(key)))
      await worker.clients.claim()
    })())
  })
  worker.addEventListener('message', event => {
    if (event.data === 'activate-update') event.waitUntil(worker.skipWaiting())
  })
  worker.addEventListener('fetch', event => {
    const request = event.request
    if (!shouldHandle(scope, request)) return
    event.respondWith((async () => {
      const cache = await worker.caches.open(current)
      const cached = await cache.match(cacheAddress(scope, request))
      if (cached) return cached
      try {
        return await worker.fetch(request)
      } catch (error) {
        if (request.mode !== 'navigate') throw error
        const fallback = await cache.match(address('offline.html'))
        if (!fallback) throw error
        const body = (await fallback.text()).replace('<head>', '<head><base href="' + scope + '">')
        return new Response(body, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
      }
    })())
  })
}
