import { readdirSync, readFileSync } from 'node:fs'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import assert from 'node:assert/strict'

const server = await createServer({
  configFile: false,
  cacheDir: 'node_modules/.vite-render-tests',
  plugins: [react()],
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
})
let n = 0,
  diagrams = 0
try {
  const {
    default: Board,
    framesOf,
    explain,
  } = await server.ssrLoadModule('/src/sim/TraceBoard.jsx')
  for (const file of readdirSync('./public/steps')) {
    const stem = file.split('.')[0]
    const data = JSON.parse(readFileSync('public/steps/' + file))
    const frames = framesOf(data)
    assert(frames.length >= 2 && frames.at(-1).output === data.output, stem)
    for (const [i, frame] of frames.entries()) {
      try {
        const result = renderToStaticMarkup(
          createElement(Board, { stem, frame, finished: frame.complete }),
        )
        assert(
          result.includes('trace-board') && !result.includes('NaNpx'),
          stem,
        )
        assert(explain(frame, { stem }, frame.complete, data.cut), stem)
        if (result.includes('trace-diagram')) diagrams++
        n++
      } catch (err) {
        console.error(stem, i)
        throw err
      }
    }
  }
  console.log(n, 'frames rendered, including', diagrams, 'with SVG diagrams')
} finally {
  await server.close()
}
