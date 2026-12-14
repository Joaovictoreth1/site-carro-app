import assert from 'node:assert/strict'
import { access, readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import vm from 'node:vm'

const dist = new URL('../../dist/', import.meta.url)
const origin = 'https://example.test/site-carro-app/'

async function output(name) {
  return readFile(new URL(name, dist), 'utf8')
}

function references(markup, expression) {
  return [...markup.matchAll(expression)].map(match => match[1])
}

async function workerShell() {
  const source = await output('sw.js')
  const installed = []
  const hooks = new Map()
  const worker = {
    registration: { scope: origin },
    caches: {
      async open() {
        return { async addAll(addresses) { installed.push(...addresses) } }
      },
    },
    addEventListener(event, handler) {
      hooks.set(event, handler)
    },
  }
  const position = source.indexOf('installWorker(self,')
  assert(position > 0, 'Expected an emitted worker installer')
  const bindingsRemoved = source.replace(/^export /gm, '')
  vm.runInNewContext(bindingsRemoved, { self: worker, URL })
  let wait
  hooks.get('install')({ waitUntil: promise => { wait = promise } })
  await wait
  return installed.map(address => new URL(address).pathname.slice(new URL(origin).pathname.length))
}

test('the emitted Pages document only references relative same-origin build files', async () => {
  const html = await output('index.html')
  const paths = references(html, /<(?:script|link)[^>]+(?:src|href)="([^"]+)"/g)
  assert(paths.length >= 4)
  assert(paths.some(path => path.endsWith('.webmanifest')))
  for (const path of paths) {
    assert(path.startsWith('./'), path)
    assert(new URL(path, origin).href.startsWith(origin))
    await access(new URL(path, dist))
  }
})

test('worker install list includes entry HTML, stylesheet and runtime but does not eagerly cache the renderer', async () => {
  const shell = await workerShell()
  const html = await output('index.html')
  const entry = references(html, /<script type="module"[^>]+src="\.\/([^"]+)"/g)
  const styles = references(html, /<link rel="stylesheet"[^>]+href="\.\/([^"]+)"/g)
  assert.equal(entry.length, 1)
  assert(styles.length)
  assert.equal(new Set(shell).size, shell.length)
  for (const expected of ['index.html', 'offline.html', '404.html', 'fallback.css', 'manifest.webmanifest', ...entry, ...styles]) {
    assert(shell.includes(expected), expected)
  }
  for (const path of shell) await access(new URL(path, dist))
  const assets = await readdir(new URL('assets/', dist))
  const scenes = assets.filter(file => /^scene-.+\.js$/.test(file))
  assert.equal(scenes.length, 1)
  assert(!shell.includes('assets/' + scenes[0]))
  assert((await output(entry[0])).includes(scenes[0]))
})

test('manifest is localized and resolves its launch, scope and icon inside the Pages deployment', async () => {
  const manifest = JSON.parse(await output('manifest.webmanifest'))
  assert.equal(manifest.lang, 'pt-BR')
  assert.equal(manifest.display, 'standalone')
  assert.equal(new URL(manifest.id, origin).href, origin)
  assert.equal(new URL(manifest.start_url, origin).href, origin)
  assert.equal(new URL(manifest.scope, origin).href, origin)
  const shell = await workerShell()
  for (const icon of manifest.icons) {
    assert(shell.includes(new URL(icon.src, origin).pathname.split('/').at(-1)))
    await access(new URL(icon.src, dist))
  }
})
