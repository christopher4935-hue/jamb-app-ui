// Writes dist/sw.js listing this build's files, so the app opens with no network.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'

export default function offline() {
  return {
    name: 'offline',
    apply: (_, env) => env.command === 'build' && env.mode !== 'app',
    enforce: 'post',
    generateBundle(_, bundle) {
      const hash = createHash('sha1')
      // Admin screens are left out so students do not download them. Older font
      // formats are too: every supported browser reads woff2. The questions are
      // not here either, the app stores and updates those itself.
      const skip = (name) => name.includes('Admin-') || /\.(ttf|woff)$/.test(name) || name === 'version.json'
      const built = Object.values(bundle).filter((f) => !skip(f.fileName))
      for (const f of built) hash.update(f.fileName).update(f.code ?? f.source)
      const extra = readdirSync('public').filter((name) => name !== 'content')
      for (const name of extra) hash.update(name).update(readFileSync(`public/${name}`))
      const files = ['/', ...[...built.map((f) => f.fileName), ...extra].map((n) => `/${n}`)]

      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const CACHE = 'jamb-${hash.digest('hex').slice(0, 10)}'
const FILES = ${JSON.stringify(files)}

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))))

self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('jamb-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim())))

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  if (url.pathname === '/version.json' || url.pathname.startsWith('/content/')) return
  // Pages: newest from the network, saved copy when offline. Files: saved copy first.
  e.respondWith(e.request.mode === 'navigate'
    ? fetch(e.request).catch(() => caches.match('/', { ignoreVary: true }))
    : caches.match(e.request, { ignoreVary: true }).then((hit) => hit || fetch(e.request)))
})
`,
      })
    },
  }
}
