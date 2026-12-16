import './scripts/lessons.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { setupPython } from './scripts/python.mjs'

const roadmap = JSON.parse(
  readFileSync(new URL('./src/roadmap.json', import.meta.url)),
)
const articles = new Map(
  roadmap
    .flatMap((s) => s.lessons)
    .filter((l) => l.path)
    .map((l) => [l.id, l.path]),
)
const cache = new Map()

// Keep this a fixed catalogue, never a general-purpose URL proxy.
async function readWiki(path) {
  const hit = cache.get(path)
  if (hit && Date.now() - hit.time < 3600000) return hit.body
  const response = await fetch('https://wiki.vnoi.info/' + path, {
    signal: AbortSignal.timeout(18000),
  })
  if (!response.ok) throw Error(String(response.status))
  const body = (await response.text()).match(
    /<template slot="contents">([\s\S]*?)<\/template>/,
  )?.[1]
  if (!body) throw Error('Missing article')
  if (cache.size > 20) cache.delete(cache.keys().next().value)
  cache.set(path, { time: Date.now(), body })
  return body
}

function setupReader(server) {
  server.middlewares.use('/api/lesson', async (req, res) => {
    const path = articles.get(req.url.slice(1))
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (!path || req.method !== 'GET') {
      res.writeHead(404).end('{}')
      return
    }
    try {
      const body = await readWiki(path)
      res.setHeader('Cache-Control', 'private, max-age=3600')
      res.end(JSON.stringify({ body }))
    } catch {
      res.writeHead(502).end('{}')
    }
  })
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'wiki-reader',
      configResolved: setupPython,
      configureServer: setupReader,
      configurePreviewServer: setupReader,
    },
  ],
  build: { chunkSizeWarningLimit: 850 },
})
