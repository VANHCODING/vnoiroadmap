import { mkdirSync, copyFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export function setupPython() {
  const from = dirname(fileURLToPath(import.meta.resolve('pyodide')))
  const to = resolve('public/runtime')
  mkdirSync(to, { recursive: true })
  for (const name of [
    'pyodide.js',
    'pyodide.asm.js',
    'pyodide.asm.wasm',
    'pyodide-lock.json',
    'python_stdlib.zip',
  ]) {
    copyFileSync(resolve(from, name), resolve(to, name))
  }
}
