import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { extname } from 'node:path'

const root = new URL('../', import.meta.url)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.zip': 'application/zip',
  '.woff2': 'font/woff2',
}
const port = 5173
const home = 'http://127.0.0.1:' + port + '/'
function openBrowser() {
  console.log('PyRoad · ' + home)
  if (process.argv.includes('--open') && process.platform === 'win32')
    spawn('explorer.exe', [home], {
      windowsHide: true,
      stdio: 'ignore',
    }).unref()
}
const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, home)
    const file = pathname === '/' ? 'index.html' : pathname.slice(1)
    if (
      !['GET', 'HEAD'].includes(req.method) ||
      !/^(?:index\.html|lessons\.json|(?:site\/(?:runtime\/)?|public\/)[\w-][\w.-]*)$/.test(
        file,
      )
    )
      throw Error()
    const data = await readFile(new URL(file, root))
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(req.method === 'HEAD' ? undefined : data)
  } catch {
    res.writeHead(404).end()
  }
})
server.on('error', async (err) => {
  if (err.code === 'EADDRINUSE') {
    try {
      const res = await fetch(home, { signal: AbortSignal.timeout(2000) })
      if ((await res.text()).includes('PyRoad')) {
        openBrowser()
        return
      }
    } catch {}
  }
  console.error(err.message)
  process.exitCode = 1
})
server.listen(port, '127.0.0.1', openBrowser)
