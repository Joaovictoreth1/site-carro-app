import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const staticFiles = ['favicon.svg', 'manifest.webmanifest', 'offline.html', '404.html', 'fallback.css']

export function offlinePlugin() {
  return {
    name: 'rota03-offline',
    apply: 'build',
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        const entry = Object.values(bundle).find(output => output.type === 'chunk' && output.isEntry)
        if (!entry) this.error('Missing client entry for the offline shell')
        const files = new Set(['index.html', ...staticFiles])
        function include(chunk) {
          if (!chunk || files.has(chunk.fileName)) return
          files.add(chunk.fileName)
          for (const css of chunk.viteMetadata?.importedCss ?? []) files.add(css)
          for (const asset of chunk.viteMetadata?.importedAssets ?? []) files.add(asset)
          for (const dependency of chunk.imports) include(bundle[dependency])
        }
        include(entry)
        const source = await readFile(new URL('../src/offline.js', import.meta.url), 'utf8')
        const fingerprint = createHash('sha256').update(source)
        for (const name of files) {
          const file = bundle[name]
          const value = file?.type === 'chunk' ? file.code : file?.source
          const path = name === 'index.html' ? '../index.html' : '../public/' + name
          fingerprint.update(name).update(value ?? await readFile(new URL(path, import.meta.url)))
        }
        const revision = fingerprint.digest('hex').slice(0, 14)
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: source + '\ninstallWorker(self, ' + JSON.stringify([...files]) + ', ' + JSON.stringify(revision) + ')\n',
        })
      },
    },
  }
}
