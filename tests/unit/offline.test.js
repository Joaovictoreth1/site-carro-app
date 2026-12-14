import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cacheAddress, installWorker, scopedCache, shouldHandle } from '../../src/offline.js'

const scope = 'https://example.test/site-carro-app/'
const shell = ['index.html', 'offline.html', 'assets/app.js']
const request = (path, mode = 'navigate', method = 'GET') => ({
  url: new URL(path, scope).href,
  mode,
  method,
})

function harness({ fetch = async () => { throw new TypeError('offline') }, initial = [] } = {}) {
  const listeners = new Map()
  const caches = new Map(initial.map(key => [key, new Map()]))
  const fetched = []
  const actions = []
  const worker = {
    registration: { scope },
    addEventListener: (type, handler) => listeners.set(type, handler),
    async fetch(input) {
      fetched.push(input.url)
      return fetch(input)
    },
    caches: {
      async open(key) {
        if (!caches.has(key)) caches.set(key, new Map())
        const cache = caches.get(key)
        return {
          match: async url => cache.get(url)?.clone(),
          addAll: async urls => {
            for (const url of urls) {
              const content = url.endsWith('/offline.html') ? '<head></head><a href="index.html">Abrir</a>' : url
              cache.set(url, new Response(content))
            }
          },
        }
      },
      keys: async () => [...caches.keys()],
      delete: async key => caches.delete(key),
    },
    clients: { claim: async () => actions.push('claim') },
    skipWaiting: async () => actions.push('skip'),
  }
  function dispatch(type, params = {}) {
    let result
    listeners.get(type)({
      ...params,
      waitUntil: value => { result = value },
      respondWith: value => { result = value },
    })
    return result
  }
  installWorker(worker, shell, 'revision')
  return { dispatch, caches, fetched, actions }
}

test('worker routes only reads within the exact Pages scope', () => {
  for (const input of [
    request('/site-carro-app-other/'),
    request('https://example.org/site-carro-app/'),
    request('index.html', 'navigate', 'POST'),
    request('index.html', 'navigate', 'HEAD'),
  ]) assert.equal(shouldHandle(scope, input), false)
  assert(shouldHandle(scope, request('index.html?tracao=awd')))
  assert.equal(cacheAddress(scope, request('?tracao=rwd#tracoes')), scope + 'index.html')
  assert.equal(cacheAddress(scope, request('index.html?tracao=awd')), scope + 'index.html')
  assert.equal(cacheAddress(scope, request('assets/app.js?v=2', 'cors')), scope + 'assets/app.js?v=2')
})

test('installation preloads exactly the provided shell and does not skip confirmation', async () => {
  const { dispatch, actions, caches } = harness()
  await dispatch('install')
  assert.deepEqual([...caches.get(scopedCache(scope, 'revision')).keys()], shell.map(path => scope + path))
  assert.deepEqual(actions, [])
  assert.equal(dispatch('message', { data: 'skip' }), undefined)
  await dispatch('message', { data: 'activate-update' })
  assert.deepEqual(actions, ['skip'])
})

test('activation deletes old revisions only for its own scope', async () => {
  const adjacent = scopedCache('https://example.test/other/', 'old')
  const old = scopedCache(scope, 'old')
  const active = scopedCache(scope, 'revision')
  const { dispatch, actions, caches } = harness({ initial: [adjacent, old, active, 'unrelated'] })
  await dispatch('activate')
  assert.deepEqual([...caches.keys()], [adjacent, active, 'unrelated'])
  assert.deepEqual(actions, ['claim'])
})

test('navigation uses cached HTML, preserves online statuses, and makes nested offline links safe', async () => {
  const online = harness({ fetch: async () => new Response('Not found', { status: 404 }) })
  await online.dispatch('install')
  const home = await online.dispatch('fetch', { request: request('?tracao=awd') })
  assert.equal(await home.text(), scope + 'index.html')
  assert.equal((await online.dispatch('fetch', { request: request('missing') })).status, 404)
  assert.deepEqual(online.fetched, [scope + 'missing'])

  const offline = harness()
  await offline.dispatch('install')
  const fallback = await offline.dispatch('fetch', { request: request('uncached/nested/page') })
  assert.equal(fallback.status, 503)
  assert.equal(fallback.headers.get('content-type'), 'text/html; charset=utf-8')
  assert.match(await fallback.text(), /<base href="https:\/\/example.test\/site-carro-app\/">/)
  await assert.rejects(offline.dispatch('fetch', { request: request('assets/scene.js', 'cors') }), /offline/)
  assert.equal(offline.dispatch('fetch', { request: request('https://other.test/') }), undefined)
})
