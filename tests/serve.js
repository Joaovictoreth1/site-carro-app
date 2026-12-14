import { createReadStream } from 'node:fs'
import { stat, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../dist/', import.meta.url))
const mount = '/site-carro-app/'
let alternateRevision = false
const media = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost')
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end()
      return
    }
    if (!url.pathname.startsWith(mount)) {
      response.writeHead(404).end()
      return
    }
    if (url.pathname === mount + '__test_revision') {
      alternateRevision = url.searchParams.get('alternate') === '1'
      response.writeHead(204).end()
      return
    }
    if (request.headers['x-rota-offline'] === 'true') {
      response.destroy()
      return
    }
    const path = decodeURIComponent(url.pathname.slice(mount.length)) || 'index.html'
    const file = resolve(root, path)
    const allowed = file.startsWith(resolve(root) + sep)
    const exists = allowed && (await stat(file).catch(() => null))?.isFile()
    const target = exists ? file : resolve(root, '404.html')
    response.writeHead(exists ? 200 : 404, {
      'Content-Type': media[extname(target)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    if (request.method === 'HEAD') {
      response.end()
    } else if (path === 'sw.js' && alternateRevision) {
      const script = await readFile(target, 'utf8')
      response.end(script.replace(/("[a-f0-9]{14}")\)\s*$/, '"alternate-test")'))
    } else {
      createReadStream(target).pipe(response)
    }
  } catch {
    response.destroy()
  }
})

server.listen(Number(process.env.PORT ?? 19327), '127.0.0.1')
