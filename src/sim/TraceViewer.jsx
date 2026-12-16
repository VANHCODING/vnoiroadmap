import { useState, useEffect, useMemo, useRef } from 'react'
import {
  ChevronDown,
  ArrowUpRight,
  Maximize,
  Minimize,
  SlidersHorizontal,
  ChartColumnIncreasing,
  CodeXml,
  RotateCcw,
} from 'lucide-react'
import { Playback, usePlayer } from './Playback'
import { simUrl } from './catalog'
import { PythonIcon } from '../Art'
import recorder from './record.py?raw'
import TraceBoard, { explain, framesOf } from './TraceBoard'
import './trace.css'

function withInputs(template, values) {
  const lines = template.code.split('\n')
  // Replace from right to left, so offsets stay valid after each edit.
  for (let i = template.fields.length - 1; i >= 0; i--) {
    const [line, start, original] = template.fields[i]
    const text = lines[line]
    lines[line] =
      text.slice(0, start) + values[i] + text.slice(start + original.length)
  }
  return lines.join('\n')
}
const labelFor = (sample) =>
  ({
    '08-03_90': 'Cây đỏ đen nghiêng trái',
    '09-07_90': 'Tarjan · Thành phần liên thông mạnh',
    '09-07': 'Kosaraju · Thành phần liên thông mạnh',
  })[sample.stem] || sample.title

function Editor({ template, source, apply, close, busy, cancel, error }) {
  const [advanced, setAdvanced] = useState(
    !template.fields.length || source.manual,
  )
  const [values, setValues] = useState(source.values)
  const [text, setText] = useState(source.code)
  function update(i, v) {
    const next = values.slice()
    next[i] = v
    setValues(next)
    setText(withInputs(template, next))
  }
  const submit = (e) => {
    e.preventDefault()
    if (!busy) apply(text, values, advanced)
  }
  return (
    <form className="trace-editor" onSubmit={submit}>
      <div className="trace-editor-head">
        <strong>Dữ liệu đầu vào</strong>
        <button
          type="button"
          onClick={() => {
            setValues(template.fields.map((f) => f[2]))
            setText(template.code)
            setAdvanced(!template.fields.length)
          }}
          disabled={busy}
        >
          <RotateCcw size={14} /> Khôi phục
        </button>
      </div>
      {!advanced ? (
        <>
          <p>
            Nhập theo cú pháp Python của mẫu. Giữ dấu nháy quanh chuỗi và dấu
            ngoặc quanh danh sách.
          </p>
          <div className="trace-fields">
            {template.fields.map((field, i) => {
              const [line, , , label, kind] = field
              let array
              try {
                if (kind === 'array') {
                  const v = JSON.parse(values[i])
                  if (Array.isArray(v)) array = v
                }
              } catch {}
              return (
                <label key={i}>
                  <span>
                    {label} <small>Dòng {line + 1}</small>
                  </span>
                  <textarea
                    rows={Math.min(4, Math.ceil(values[i].length / 38) || 1)}
                    aria-label={label}
                    value={values[i]}
                    disabled={busy}
                    onChange={(e) => update(i, e.target.value)}
                    spellCheck="false"
                  />
                  {array && (
                    <span className="trace-count">
                      Số phần tử
                      <input
                        type="range"
                        aria-label={'Số phần tử ' + label}
                        min={1}
                        max={32}
                        disabled={busy}
                        value={array.length}
                        onChange={(e) => {
                          const next = array.slice(0, +e.target.value)
                          while (next.length < +e.target.value)
                            next.push(Math.floor(Math.random() * 10))
                          update(i, '[' + next.join(', ') + ']')
                        }}
                      />
                      <b>{array.length}</b>
                    </span>
                  )}
                </label>
              )
            })}
          </div>
          <button
            type="button"
            className="sim-code-link"
            onClick={() => setAdvanced(true)}
          >
            <CodeXml size={16} />
            Sửa toàn bộ mã
          </button>
        </>
      ) : (
        <textarea
          className="trace-source"
          aria-label="Mã mô phỏng"
          value={text}
          onChange={(e) => setText(e.target.value)}
          readOnly={busy}
          spellCheck="false"
        />
      )}
      <p>Chỉ chạy mã bạn tin cậy. Dùng dữ liệu nhỏ để theo dõi từng bước.</p>
      {error && <pre role="alert">{error}</pre>}
      <div className="trace-buttons">
        <button className="primary" disabled={busy || !text.trim()}>
          {busy ? 'Đang chạy Python…' : 'Áp dụng'}
        </button>
        <button
          type="button"
          className="secondary"
          onClick={busy ? cancel : close}
        >
          {busy ? 'Dừng' : 'Đóng'}
        </button>
      </div>
    </form>
  )
}

function Code({ code, line }) {
  const lines = useMemo(() => code.split('\n'), [code])
  const box = useRef()
  useEffect(() => {
    const el = box.current
    const current = el.children[line - 1]
    if (current) {
      el.scrollTop =
        current.offsetTop - el.clientHeight / 2 + current.offsetHeight / 2
    }
  }, [line, code])
  return (
    <div
      className="trace-code"
      ref={box}
      tabIndex={0}
      aria-label="Mã Python đang chạy"
    >
      {lines.map((s, i) => (
        <div key={i} className={line === i + 1 ? 'now' : ''}>
          <span>{i + 1}</span>
          <code>{s || ' '}</code>
        </div>
      ))}
    </div>
  )
}

function TraceRun({
  sample,
  template,
  samples,
  lesson,
  original,
  active,
  openLab,
}) {
  const [source, setSource] = useState(() => ({
    ...template,
    values: template.fields.map((f) => f[2]),
  }))
  const frames = useMemo(() => framesOf(source), [source])
  const player = usePlayer(active, frames.length - 1)
  const { index, expanded, toggleFull, keyboard, setRunning, seek } = player
  const [editor, edit] = useState(false)
  const [error, warn] = useState('')
  const [busy, working] = useState(false)
  const worker = useRef(null),
    timer = useRef()
  const frame = frames[index] || frames[0]
  function stop() {
    clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
  }
  useEffect(() => stop, [])
  useEffect(() => {
    if (!active) {
      stop()
      working(false)
    }
  }, [active])
  function cancel() {
    stop()
    working(false)
  }
  function apply(code, values, manual) {
    warn('')
    function done(out) {
      cancel()
      if (!out?.steps?.length) {
        warn('Không có bước nào. Hãy thêm lệnh tính toán hoặc in kết quả.')
        return
      }
      seek(0)
      setSource({ ...out, code, values, manual })
      edit(false)
    }
    if (code === template.code) {
      done(template)
      return
    }
    working(true)
    const w = (worker.current = new Worker('/python-worker.js'))
    function fail(err) {
      cancel()
      warn(err)
    }
    w.onerror = () => fail('Không mở được Python. Thử tải lại trang.')
    w.onmessage = ({ data }) => {
      if (data.error)
        fail(data.result.split('File "lesson.py"').at(-1).trim().slice(-650))
      else done(data.trace)
    }
    timer.current = setTimeout(
      () =>
        fail(
          'Đã dừng sau 25 giây. Hãy giảm kích thước dữ liệu hoặc kiểm tra vòng lặp.',
        ),
      25000,
    )
    w.postMessage({ recorder, code, input: '' })
  }
  function launch() {
    setRunning(false)
    openLab({ initial: source.code, title: labelFor(sample) })
  }
  return (
    <section
      className={'simulation trace-view ' + (expanded ? 'theater' : '')}
      data-stem={sample.stem}
      hidden={!active}
      tabIndex={0}
      onKeyDown={editor ? undefined : keyboard}
      aria-label="Mô phỏng thuật toán"
    >
      <div className="sim-main">
        <div className="sim-head">
          {samples.length > 1 ? (
            <label className="trace-picker">
              <span>{labelFor(sample)}</span>
              <ChevronDown size={16} />
              <select
                aria-label="Ví dụ mô phỏng"
                value={sample.stem}
                onChange={(e) =>
                  (location.hash = simUrl(lesson.id, 'py-' + e.target.value))
                }
              >
                {samples.map((s) => (
                  <option key={s.stem} value={s.stem}>
                    {labelFor(s)}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <strong className="trace-label">
              <PythonIcon /> Python 3
            </strong>
          )}
          <button
            className="secondary trace-edit"
            aria-expanded={editor}
            onClick={() => {
              setRunning(false)
              warn('')
              if (editor) cancel()
              edit(!editor)
            }}
          >
            <SlidersHorizontal size={15} /> {editor ? 'Đóng' : 'Sửa dữ liệu'}
          </button>
          <button
            className="icon sim-expand"
            title={expanded ? 'Thu nhỏ' : 'Phóng to'}
            onClick={() => toggleFull(!expanded)}
          >
            {expanded ? <Minimize /> : <Maximize />}
          </button>
        </div>
        {editor ? (
          <Editor
            {...{ source, template, apply, cancel, busy, error }}
            close={() => edit(false)}
          />
        ) : (
          <>
            <TraceBoard
              frame={frame}
              stem={sample.stem}
              finished={player.finished}
            />
            <Playback
              player={player}
              message={explain(frame, sample, player.finished, source.cut)}
            />
            <div className="trace-details">
              {original && (
                <a className="sim-code-link" href={simUrl(lesson.id)}>
                  <ChartColumnIncreasing size={16} /> Trở về mô phỏng trực quan
                </a>
              )}
              {source.cut && (
                <p>
                  Chỉ phát {source.steps.length} bước đầu. Kết quả cuối được lấy
                  từ toàn bộ lần chạy.
                </p>
              )}
              <p>{sample.summary !== sample.title && sample.summary}</p>
            </div>
          </>
        )}
      </div>
      <div className="trace-side">
        <div className="trace-side-head">
          <span>
            <CodeXml size={17} /> Mã Python
          </span>
          <b>Dòng {frame.line}</b>
        </div>
        <Code code={source.code} line={frame.line} />
        <button className="sim-lab" onClick={launch}>
          <PythonIcon />
          Mở trong Python Lab <ArrowUpRight size={15} />
        </button>
        <details className="trace-list">
          <summary>Tất cả biến ở bước này</summary>
          {Object.entries(frame.values).map(([k, v]) => (
            <p key={k}>
              <b>{k}</b> = {JSON.stringify(v)}
            </p>
          ))}
          <p>
            Danh sách dài hiển thị tối đa 64 phần tử. Dấu … đánh dấu phần rút
            gọn.
          </p>
        </details>
      </div>
    </section>
  )
}

export default function TraceViewer(props) {
  const [template, setTemplate] = useState()
  const [retry, again] = useState(0)
  const { sample } = props
  useEffect(() => {
    const ctrl = new AbortController()
    setTemplate(null)
    fetch('/steps/' + sample.stem + '.json', { signal: ctrl.signal })
      .then((r) => r.json())
      .then((r) => {
        if (!ctrl.signal.aborted)
          setTemplate(r.code === sample.code.replace(/\r\n/g, '\n') ? r : false)
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setTemplate(false)
      })
    return () => ctrl.abort()
  }, [sample, retry])
  if (!template)
    return props.active ? (
      <div className="loading">
        {template === false ? (
          <button className="secondary" onClick={() => again(retry + 1)}>
            Không tải được mô phỏng · Thử lại
          </button>
        ) : (
          'Đang dựng mô phỏng…'
        )}
      </div>
    ) : null
  return <TraceRun template={template} {...props} />
}
