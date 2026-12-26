// Checks public/content/pack.json and publishes version.json, which tells the
// app whether it needs to download the questions again.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { packProblems } from './src/data/validate.js'

function info() {
  const source = readFileSync('public/content/pack.json')
  const pack = JSON.parse(source)
  const problems = packProblems(pack)
  if (problems.length) throw new Error(`public/content/pack.json: ${problems.slice(0, 5).join('; ')}`)
  return JSON.stringify({
    version: createHash('sha1').update(source).digest('hex').slice(0, 12),
    questions: pack.questions.length,
    bytes: source.length,
  })
}

export default function contentInfo() {
  return {
    name: 'content-info',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: info() })
    },
    configureServer(server) {
      server.middlewares.use('/version.json', (_, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(info())
      })
    },
  }
}
