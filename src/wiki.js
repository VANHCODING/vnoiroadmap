import MarkdownIt from 'markdown-it'
import texmath from 'markdown-it-texmath'
import katex from 'katex'
import { lessons } from './model'

const md = new MarkdownIt({ html: true, linkify: false, typographer: false })
md.use(texmath, {
  engine: katex,
  delimiters: 'dollars',
  katexOptions: {
    throwOnError: false,
    trust: false,
    strict: 'ignore',
    maxExpand: 500,
    maxSize: 30,
  },
})
const sourceBase =
  'https://raw.githubusercontent.com/VNOI-Admin/vnoi_wiki/master/'
const known = new Set(lessons.map((l) => l.path).filter(Boolean))

// Only read the articles listed in the local roadmap. Reader sanitizes the
// rendered HTML before it is attached to the document.
export async function readWiki(path, signal) {
  if (!known.has(path)) throw Error('Unknown lesson')
  const key = path
    .replace(/^vi\//, '')
    .replace(/\/Binary-Search$/, '/binary-search')
  const url =
    sourceBase + key.split('/').map(encodeURIComponent).join('/') + '.md'
  const res = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(18000)]),
    credentials: 'omit',
  })
  if (!res.ok) throw Error('Wiki HTTP ' + res.status)
  const source = (await res.text())
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/^---\n[\s\S]*?\n---\s*\n/, '')
    .replace(/^\s*\{\.(?:is-[\w-]+|links-list|grid-list|btn)[^}]*\}\s*$/gm, '')
    .replace(
      /(<(?:details|summary)\b[^>]*>|<\/(?:summary|details)>)/gi,
      '\n\n$1\n\n',
    )
  if (!source.trim()) throw Error('Empty article')
  return md.render(source)
}
