import { useEffect, useMemo, useState } from 'react'
import {
  Play,
  Shuffle,
  ChevronDown,
  SlidersHorizontal,
  Keyboard,
  ArrowUpRight,
  Maximize,
  Minimize,
  Repeat2,
  CodeXml,
} from 'lucide-react'
import { sorting, catalog, options, graphs } from './catalog'
import {
  needsTarget,
  initialValues,
  arrayTrace,
  sieveTrace,
  generate,
  parseSequence,
  ascending,
} from './arrays'
import { sortingTrace } from './sorting'
import { graphInput, graphTrace, mst, nameOf, shortest } from './graphs'
import { pythonSource } from './python'
import { usePlayer, Playback } from './Playback'
import { PythonIcon } from '../Art'
import Board from './Board'
import './sim.css'

const distribution = {
  random: 'Ngẫu nhiên',
  increasing: 'Tăng dần',
  reverse: 'Giảm dần',
  almost: 'Gần có thứ tự',
  repeat: 'Nhiều số trùng',
}
const chooseTarget = (id, a) =>
  id === 'two'
    ? a[1] + a[a.length > 3 ? a.length - 2 : 0]
    : a[Math.floor(a.length * 0.65)]
const normalize = (id, values) =>
  needsTarget(id) ? [...values].sort(ascending) : values

function initialData(id) {
  const graph = graphs.includes(id)
  const values = normalize(id, initialValues)
  const n = graph ? 7 : id === 'sieve' ? 50 : values.length
  return {
    values,
    n,
    mode: 'random',
    edges: graph ? graphInput(n) : [],
    start: 0,
    end: n - 2,
    target: chooseTarget(id, values),
  }
}
function traceFor(type, data) {
  const { values, target, n, edges, start, end } = data
  if (sorting.includes(type)) return sortingTrace(type, values)
  if (type === 'sieve') return sieveTrace(n)
  if (graphs.includes(type)) return graphTrace(type, n, edges, start, end)
  return arrayTrace(type, values, target)
}

function NumberBox({ label, min, max, value, change }) {
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])
  function commit() {
    const v = Math.max(min, Math.min(max, Math.round(Number(draft) || 0)))
    const next = draft === '' ? value : v
    setDraft(String(next))
    if (next !== value) change(next)
  }
  return (
    <input
      type="number"
      aria-label={label}
      value={draft}
      min={min}
      max={max}
      onChange={(e) => {
        const text = e.target.value
        setDraft(text)
        if (
          text !== '' &&
          Number.isInteger(+text) &&
          +text >= min &&
          +text <= max &&
          +text !== value
        )
          change(+text)
      }}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.target.blur()
      }}
    />
  )
}

function DataControls({ type, data, update, launch, pause }) {
  const { mode, n, start, end, target, values } = data
  const graph = graphs.includes(type),
    sieve = type === 'sieve',
    array = !graph && !sieve
  const [custom, edit] = useState(false)
  const [draft, write] = useState('')
  const [error, report] = useState('')
  const label = graph ? 'Số đỉnh' : sieve ? 'Giới hạn n' : 'Số phần tử'
  const min = graph ? 4 : 2,
    max = graph ? 10 : sieve ? 100 : 64
  function refresh(count = n, kind = mode) {
    edit(false)
    report('')
    if (sieve) {
      update({ n: count })
      return
    }
    if (graph) {
      const first = Math.min(start, count - 1)
      let last = Math.min(end, count - 1)
      if (first === last) last = first === 0 ? count - 1 : 0
      update({
        n: count,
        start: first,
        end: last,
        edges: graphInput(count, true),
      })
      return
    }
    if (kind === 'manual') kind = 'random'
    useArray(generate(count, kind), kind)
  }
  function useArray(input, kind) {
    const a = normalize(type, input)
    update({
      values: a,
      n: a.length,
      mode: kind,
      target: chooseTarget(type, a),
    })
  }
  function enter(e) {
    e.preventDefault()
    try {
      const a = parseSequence(draft)
      useArray(a, 'manual')
      edit(false)
      report('')
    } catch (err) {
      report(err.message)
    }
  }
  function vertex(key, title) {
    return (
      <label className="sim-vertex">
        {title}
        <select
          aria-label={title}
          value={data[key]}
          onChange={(e) => {
            const val = Number(e.target.value)
            const other = key === 'end' ? 'start' : 'end'
            update({
              [key]: val,
              ...(val === data[other] ? { [other]: data[key] } : {}),
            })
          }}
        >
          {Array.from({ length: n }, (_, i) => (
            <option key={i} value={i}>
              {nameOf(i)}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <div className="sim-inputs">
      <div className="sim-title">
        <SlidersHorizontal size={17} />
        Dữ liệu đầu vào
      </div>
      <div className="sim-setting">
        {label}
        <NumberBox
          value={n}
          label={label}
          min={min}
          max={max}
          change={(v) => refresh(v)}
        />
      </div>
      <input
        className="sim-range"
        aria-label={'Điều chỉnh ' + label.toLowerCase()}
        type="range"
        value={n}
        min={min}
        max={max}
        style={{ '--progress': ((n - min) * 100) / (max - min) + '%' }}
        onChange={(e) => refresh(+e.target.value)}
      />
      <div className="sim-ends">
        <span>{min}</span>
        <span>{max}</span>
      </div>
      {array && !needsTarget(type) && (
        <label className="sim-distribution">
          Kiểu dữ liệu
          <select value={mode} onChange={(e) => refresh(n, e.target.value)}>
            {mode === 'manual' && <option value="manual">Dãy tự nhập</option>}
            {Object.entries(distribution).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      )}
      {needsTarget(type) && (
        <>
          <div className="sim-setting">
            {type === 'binary' ? 'Giá trị cần tìm' : 'Tổng cần tìm'}
            <NumberBox
              value={target}
              label="Mục tiêu"
              min={0}
              max={type === 'binary' ? 99 : 198}
              change={(v) => update({ target: v })}
            />
          </div>
          <small>Dãy được xếp tăng dần trước khi chạy.</small>
        </>
      )}
      {graph && type !== 'kruskal' && (
        <div className="sim-vertices">
          {vertex('start', 'Bắt đầu')}
          {shortest.includes(type) && vertex('end', 'Đích')}
        </div>
      )}
      {!sieve && (
        <button className="secondary sim-new" onClick={() => refresh()}>
          <Shuffle size={16} />
          {graph ? 'Tạo đồ thị mới' : 'Tạo dãy mới'}
        </button>
      )}
      {array && (
        <button
          className="sim-text-button"
          aria-expanded={custom}
          onClick={() => {
            pause()
            write(values.join(', '))
            edit(!custom)
            report('')
          }}
        >
          <Keyboard size={16} />
          {custom ? 'Đóng ô nhập' : 'Nhập dãy riêng'}
        </button>
      )}
      {custom && (
        <form onSubmit={enter}>
          <label>
            Nhập 2–64 số từ 0 đến 99
            <textarea
              aria-label="Dãy tùy chọn"
              value={draft}
              onChange={(e) => write(e.target.value)}
              rows={3}
            />
          </label>
          {error && (
            <div className="sim-warning" role="alert">
              {error}
            </div>
          )}
          <button className="primary" type="submit">
            Áp dụng
          </button>
        </form>
      )}
      <div className="sim-facts">
        <div>
          Thời gian xấu nhất <b>{catalog[type][3]}</b>
        </div>
        {type === 'quick' && <small>Trung bình O(n log n).</small>}
        {type === 'counting' && (
          <small>k là số giá trị trong miền từ 0 đến số lớn nhất.</small>
        )}
        {type === 'radix' && <small>d là số chữ số của số lớn nhất.</small>}
        {graph && <small>V là số đỉnh, E là số cạnh. Đồ thị vô hướng.</small>}
      </div>
      <button className="sim-lab" onClick={launch}>
        <PythonIcon />
        Mở trong Python Lab <ArrowUpRight size={15} />
      </button>
    </div>
  )
}

function Comparison({ values, selected, choose }) {
  const results = useMemo(
    () =>
      sorting.map((id) => {
        const frames = sortingTrace(id, values)
        const { compares, swaps, writes } = frames.at(-1)
        const grouped = ['counting', 'radix'].includes(id)
        const copies = grouped || id === 'merge'
        return {
          id,
          compares: grouped ? null : compares,
          swaps: copies ? null : swaps,
          writes: copies ? writes : null,
        }
      }),
    [values],
  )
  return (
    <div className="sim-comparison">
      <table>
        <thead>
          <tr>
            <th>Thuật toán</th>
            <th>So sánh</th>
            <th>Đổi chỗ</th>
            <th>Ghi lại</th>
          </tr>
        </thead>
        <tbody>
          {results.map(({ id, compares, swaps, writes }) => (
            <tr key={id} className={id === selected ? 'current' : ''}>
              <td>
                <button
                  type="button"
                  aria-pressed={id === selected}
                  onClick={() => choose(id)}
                >
                  {catalog[id][0]}
                  <Play size={12} />
                </button>
              </td>
              <td>{compares ?? '–'}</td>
              <td>{swaps ?? '–'}</td>
              <td>{writes ?? '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Chọn tên thuật toán để chạy lại trên cùng {values.length} số. Bảng tính
        cho cả lượt chạy. Cột “So sánh” chỉ đếm phép so sánh giữa các giá trị.
        Cột “Ghi lại” đếm số phần tử chép từ bộ đệm về dãy chính. Dấu “–” nghĩa
        là thao tác không áp dụng.
      </p>
    </div>
  )
}

function Metrics({ frame, type, n }) {
  const { compares, swaps, writes } = frame
  let readings
  if (sorting.includes(type)) {
    readings =
      type === 'counting' || type === 'radix'
        ? [['Lần ghi', writes]]
        : [
            ['So sánh', compares],
            type === 'merge' ? ['Lần ghi', writes] : ['Đổi chỗ', swaps],
          ]
  } else if (mst.includes(type))
    readings = [
      ['Số cạnh', frame.chosen.length],
      ['Tổng', frame.cost],
    ]
  else if (type === 'sieve') readings = [['Đã loại', frame.excluded.length]]
  else if (graphs.includes(type))
    readings = [
      ['Số đỉnh', n],
      ['Số cạnh', frame.edges.length],
    ]
  else readings = [['Phần tử', n]]
  return (
    <div className="sim-metrics">
      {readings.map(([k, v]) => (
        <span key={k}>
          {k} <b>{v}</b>
        </span>
      ))}
    </div>
  )
}

export default function Visualizer({ initial, active, openLab, pythonUrl }) {
  const [type, changeType] = useState(initial)
  const [compare, showComparison] = useState(false)
  const [data, setData] = useState(() => initialData(initial))
  const frames = useMemo(() => traceFor(type, data), [type, data])
  const player = usePlayer(active, frames.length - 1)
  const {
    index,
    animate,
    delay,
    setRunning,
    running,
    expanded,
    toggleFull,
    keyboard,
    settings,
    toggleSettings,
    seek,
  } = player
  const frame = frames[Math.min(index, frames.length - 1)]
  const algorithms = options(type)
  const [name, meaning] = catalog[type]
  function update(changes) {
    seek(0)
    setData((prev) => ({ ...prev, ...changes }))
  }
  function choose(id) {
    changeType(id)
    update({ target: chooseTarget(id, data.values) })
  }
  function launch() {
    setRunning(false)
    openLab({ initial: pythonSource(type, data, frames[0]), title: name })
  }
  return (
    <section
      className={'simulation ' + (expanded ? 'theater' : '')}
      aria-label="Mô phỏng thuật toán"
      hidden={!active}
      tabIndex={0}
      onKeyDown={keyboard}
    >
      <div className="sim-main">
        <div className="sim-head">
          <div className="sim-algo">
            {algorithms.length > 1 ? (
              <label>
                <span>{name}</span>
                <ChevronDown size={17} />
                <select
                  aria-label="Thuật toán"
                  value={type}
                  onChange={(e) => choose(e.target.value)}
                >
                  {algorithms.map((k) => (
                    <option value={k} key={k}>
                      {catalog[k][0]} · {catalog[k][1]}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <strong>{name}</strong>
            )}
            <small>{meaning}</small>
          </div>
          <Metrics frame={frame} type={type} n={data.n} />
          <button
            className="icon sim-expand"
            title={expanded ? 'Thu nhỏ' : 'Phóng to'}
            onClick={() => toggleFull(!expanded)}
          >
            {expanded ? <Minimize /> : <Maximize />}
          </button>
        </div>
        <button
          className="sim-compact"
          aria-expanded={settings}
          onClick={() => {
            setRunning(false)
            toggleSettings(!settings)
          }}
        >
          <SlidersHorizontal size={16} />
          {graphs.includes(type)
            ? data.n + ' đỉnh'
            : type === 'sieve'
              ? 'n = ' + data.n
              : data.n + ' phần tử'}
          <span>
            {needsTarget(type)
              ? 'Mục tiêu ' + data.target
              : graphs.includes(type)
                ? 'Đồ thị'
                : type === 'sieve'
                  ? 'Sàng số'
                  : distribution[data.mode] || 'Tự nhập'}
          </span>
          <ChevronDown size={15} />
        </button>
        <Board
          type={type}
          frame={frame}
          delay={animate ? delay : 0}
          {...data}
        />
        <Playback player={player} message={frame.text} />
        <a href={pythonUrl} className="sim-code-link">
          <CodeXml size={16} /> Xem từng dòng của ví dụ Python{' '}
          <ArrowUpRight size={15} />
        </a>
      </div>
      <div className={'sim-config ' + (settings ? 'visible' : '')}>
        <DataControls
          key={type}
          type={type}
          data={data}
          update={update}
          launch={launch}
          pause={() => setRunning(false)}
        />
        <button
          className="secondary sim-close-settings"
          onClick={() => toggleSettings(false)}
        >
          Xong
        </button>
      </div>
      {sorting.includes(type) && !expanded && (
        <div className="sim-compare-panel">
          <button
            className="sim-compare-toggle"
            aria-expanded={compare}
            onClick={() => showComparison(!compare)}
          >
            <Repeat2 size={17} />
            So sánh 8 thuật toán trên dãy này
            <ChevronDown size={16} />
          </button>
          {compare && (
            <Comparison
              values={data.values}
              selected={type}
              choose={(id) => {
                choose(id)
                document
                  .querySelector('.sim-head')
                  ?.scrollIntoView({ block: 'start' })
              }}
            />
          )}
        </div>
      )}
      <button className="sim-mobile-lab sim-lab" onClick={launch}>
        <PythonIcon />
        Mở trong Python Lab <ArrowUpRight size={15} />
      </button>
    </section>
  )
}
