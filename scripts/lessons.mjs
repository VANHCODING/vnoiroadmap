// The GitHub upload edition stores the individual source and recording files
// together. Expand them before Vite scans examples or copies public assets.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const bundle = join(root, 'lessons.json')
const manifest = join(root, '.work', 'expanded.json')
const load = (path) => readFileSync(path, 'utf8')
const hash = (s) => createHash('sha256').update(s).digest('hex')

if (existsSync(bundle)) {
  const repack = process.argv[2] === '--repack'
  const data = JSON.parse(load(bundle))
  const previous = existsSync(manifest) ? JSON.parse(load(manifest)) : {}
  const current = {}
  const pending = []
  for (const [id, entry] of Object.entries(data)) {
    if (!/^\d\d-\d\d(?:_\d+)?$/.test(id)) throw Error('Invalid lesson id')
    const files = {
      program: 'examples/' + id + '.py',
      recording: 'public/steps/' + id + '.json',
    }
    for (const [key, name] of Object.entries(files)) {
      const path = join(root, name)
      const disk = existsSync(path) ? load(path) : null
      if (repack) {
        if (disk === null) throw Error('Missing ' + name)
        entry[key] = disk
      }
      const content = entry[key]
      current[name] = hash(content)
      if (disk === content) continue
      if (disk === null || previous[name] === hash(disk)) {
        pending.push([path, content])
      } else if (previous[name] && previous[name] !== current[name]) {
        throw Error('Local edits conflict with lessons.json in ' + name)
      }
    }
  }
  for (const dir of ['examples', 'public/steps', '.work']) {
    mkdirSync(join(root, dir), { recursive: true })
  }
  for (const [path, content] of pending) writeFileSync(path, content)
  if (repack) writeFileSync(bundle, JSON.stringify(data))
  if (pending.length || repack || !existsSync(manifest)) {
    writeFileSync(manifest, JSON.stringify(current))
  }
}
