import React, { useState, useEffect, useRef } from 'react'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import { Copy, Check, Play, RotateCcw, Square, Download } from 'lucide-react'
import { PythonIcon } from './Art'
import { read, save } from './model'
import '@fontsource/jetbrains-mono/400.css'
import 'highlight.js/styles/github-dark.css'
import './lab.css'
hljs.registerLanguage('python', python)
const colorize = (source) =>
  hljs.highlight(source, { language: 'python' }).value
const hello =
  'def hello(name):\n    return f"Xin chào, {name}!"\n\n\nprint(hello(input()))'
export function CopyCode({ code }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const box = document.createElement('textarea')
      box.value = code
      ;(document.querySelector('dialog[open]') || document.body).append(box)
      box.select()
      const ok = document.execCommand('copy')
      box.remove()
      if (!ok) return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button title="Sao chép mã" onClick={copy}>
      {copied ? <Check /> : <Copy />}
      {copied ? 'Đã chép' : 'Sao chép'}
    </button>
  )
}
export function Snippet({ code, title, openLab }) {
  return (
    <div className="snippet">
      <div className="codeTools">
        <span>
          <PythonIcon />
          Python 3
        </span>
        <CopyCode code={code} />
        <button onClick={() => openLab({ initial: code, title })}>
          <Play />
          Chạy thử
        </button>
      </div>
      <pre>
        <code dangerouslySetInnerHTML={{ __html: colorize(code) }} />
      </pre>
    </div>
  )
}
export default function Lab({ standalone, initial = hello, title }) {
  const [code, edit] = useState(() =>
    standalone ? read('lab', initial) : initial,
  )
  const [input, setInput] = useState(() =>
    standalone ? read('input', 'Python') : '',
  )
  const [result, setResult] = useState(null)
  const [running, setRunning] = useState(false)
  const worker = useRef(null),
    timer = useRef(),
    layer = useRef()
  function stop() {
    worker.current?.terminate()
    worker.current = null
    clearTimeout(timer.current)
  }
  useEffect(() => stop, [])
  useEffect(() => {
    if (standalone) {
      save('lab', code)
      save('input', input)
    }
  }, [code, input, standalone])
  function finish(data) {
    stop()
    setRunning(false)
    setResult(data)
  }
  function run() {
    if (running) return
    setRunning(true)
    setResult(null)
    const w = (worker.current = new Worker('./public/python-worker.js'))
    w.onmessage = (e) => finish(e.data)
    w.onerror = () =>
      finish({
        error: true,
        result: 'Không mở được Python. Hãy tải lại trang.',
      })
    w.postMessage({ code, input })
    timer.current = setTimeout(
      () =>
        finish({
          error: true,
          result:
            'Đã dừng sau 25 giây. Hãy kiểm tra vòng lặp hoặc giảm kích thước dữ liệu.',
        }),
      25000,
    )
  }
  function onKey(e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      run()
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      const area = e.currentTarget
      area.setRangeText('    ', area.selectionStart, area.selectionEnd, 'end')
      edit(area.value)
    }
  }
  function reset() {
    stop()
    setRunning(false)
    edit(initial)
    setInput(standalone ? 'Python' : '')
    setResult(null)
  }
  return (
    <div className={'lab ' + (standalone ? 'standalone' : '')}>
      <h2>
        <PythonIcon size={26} />
        {title || 'Python Lab'}
      </h2>
      <div className="snippet">
        <div className="codeTools">
          <span>main.py</span>
          <CopyCode code={code} />
          <a
            title="Tải tệp .py"
            href={
              'data:text/x-python;charset=utf-8,' + encodeURIComponent(code)
            }
            download="main.py"
          >
            <Download />
          </a>
          <button onClick={reset} title="Khôi phục ví dụ">
            <RotateCcw />
          </button>
        </div>
        <div className="edit">
          <pre
            aria-hidden="true"
            ref={layer}
            dangerouslySetInnerHTML={{ __html: colorize(code) + '\n' }}
          />
          <textarea
            value={code}
            aria-label="Mã Python"
            onKeyDown={onKey}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            wrap="off"
            onChange={(e) => edit(e.target.value)}
            onScroll={(e) => {
              layer.current.scrollLeft = e.target.scrollLeft
              layer.current.scrollTop = e.target.scrollTop
            }}
          />
        </div>
      </div>
      <div className="io">
        <label>
          Dữ liệu vào
          <textarea
            placeholder="Dữ liệu cho input(), mỗi lần đọc một dòng"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </label>
        <div>
          Kết quả
          <pre aria-live="polite" className={result?.error ? 'error' : ''}>
            {running
              ? 'Đang chạy…'
              : result
                ? result.result || 'Chương trình không in dữ liệu.'
                : 'Chưa chạy chương trình'}
          </pre>
        </div>
      </div>
      <div className="between">
        <small>Python 3 · Ctrl + Enter</small>
        {running ? (
          <button
            className="secondary"
            onClick={() => finish({ result: 'Đã dừng.' })}
          >
            <Square size={15} />
            Dừng
          </button>
        ) : (
          <button className="primary" onClick={run}>
            <Play size={16} />
            Chạy mã
          </button>
        )}
      </div>
    </div>
  )
}
