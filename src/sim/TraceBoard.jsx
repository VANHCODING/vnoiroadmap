import { useEffect, useRef } from 'react'
import Diagram, { hasDiagram } from './Diagrams'
import { illustration } from './Examples'
const arr = Array.isArray,
  obj = (v) => v !== null && typeof v === 'object'
const eq = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b)
const show = (v, max = 22) => {
  const text =
    v === null
      ? 'None'
      : typeof v === 'boolean'
        ? v
          ? 'True'
          : 'False'
        : obj(v)
          ? JSON.stringify(v)
          : String(v)
  return text.length > max ? text.slice(0, max - 1) + '…' : text
}
export function framesOf(source) {
  const lines = source.code.split('\n')
  let values = {},
    output = ''
  const frames = []
  for (const [line, event, stack, changes, remove, more] of source.steps) {
    const before = values
    values = { ...values, ...changes }
    for (const key of remove) delete values[key]
    output += more
    const statement = lines[line - 1]?.trim() || ''
    if (
      !Object.keys(changes).length &&
      !more &&
      event === 'line' &&
      (!Object.keys(values).length ||
        /^(def |import |from |@|class )/.test(statement))
    )
      continue
    frames.push({
      line,
      statement,
      event,
      stack,
      values,
      before,
      changed: Object.keys(changes),
      more,
      output,
    })
  }
  if (!frames.length)
    frames.push({
      line: 1,
      statement: lines[0],
      event: 'line',
      stack: [],
      values: {},
      before: {},
      changed: [],
      output: '',
    })
  const frame = frames.at(-1)
  for (const item of frames) {
    item.initial = frames[0].values
    item.parabola = source.code.includes('return (x - 2.5)**2 + 7')
  }
  frames.push({
    ...frame,
    before: frame.values,
    changed: [],
    output: source.output,
    complete: true,
  })
  return frames
}
function changeOf(frame) {
  const { values: v, changed, before } = frame
  return changed
    .slice(0, 3)
    .map((k) => {
      let x = v[k],
        y = before[k],
        name = k
      for (let d = 0; d < 2 && obj(x) && obj(y); d++) {
        const keys = Object.keys(x).filter((i) => !eq(x[i], y[i]))
        if (keys.length !== 1) break
        name += '[' + keys[0] + ']'
        x = x[keys[0]]
        y = y[keys[0]]
      }
      return (
        name +
        (y === undefined ? ' = ' + show(x) : ' từ ' + show(y) + ' → ' + show(x))
      )
    })
    .join(', ')
}
export function explain(frame, sample, finished, cut) {
  const { statement: s, event, values: v, stack, more } = frame
  const id = sample.stem
  if (finished)
    return cut
      ? 'Đã chạy toàn bộ mã. Các bước vượt giới hạn phát được lược bớt.'
      : 'Đã chạy xong. Xem kết quả in ra và tua lại để kiểm tra các bước trước.'
  if (more) return 'In ra ' + show(more.trim(), 100)
  if (event === 'return')
    return v['↩'] === null
      ? 'Kết thúc ' + stack.at(-1) + ' và quay lại nơi gọi.'
      : stack.at(-1) + ' trả về ' + show(v['↩'], 90) + '.'
  if (event === 'call') {
    if (id === '03-01' && v.b)
      return (
        'Xét cặp (' +
        v.a +
        ', ' +
        v.b +
        '). Số dư của ' +
        v.a +
        ' khi chia cho ' +
        v.b +
        ' là ' +
        (v.a % v.b) +
        '.'
      )
    return (
      'Gọi ' +
      stack.at(-1) +
      '(' +
      ')' +
      (frame.changed.length ? ' với ' + changeOf(frame) : '.')
    )
  }
  const change = changeOf(frame)
  let note
  if (id === '02-03' && s.startsWith('if x +'))
    return (
      'Thử cặp ' +
      v.x +
      ' và ' +
      v.a?.[v.j] +
      '. Tổng ' +
      (v.x + v.a?.[v.j]) +
      (v.x + v.a?.[v.j] === v.target ? ' bằng ' : ' khác ') +
      v.target +
      '.'
    )
  if (id === '05-01' && s.startsWith('if left'))
    return v.end === '−∞' || v.left >= v.end
      ? 'Hoạt động này có thể bắt đầu sau khi hoạt động trước kết thúc.'
      : 'Bỏ qua vì thời điểm bắt đầu ' + v.left + ' sớm hơn mốc ' + v.end + '.'
  if (id === '06-04' && s.startsWith('dp[x]'))
    note = 'Thử thêm đồng ' + v.c + ' vào phương án trả số tiền ' + (v.x - v.c)
  if (id === '03-05' && s.startsWith('if n %'))
    return v.n % v.d === 0
      ? 'Tìm thấy cặp ước ' + v.d + ' và ' + v.n / v.d + '.'
      : v.n + ' không chia hết cho ' + v.d + '.'
  if (id === '02-06' && s.startsWith('if bound'))
    return v.bound >= v.best
      ? 'Cắt nhánh vì cận dưới không tốt hơn lời giải hiện có.'
      : 'Cận dưới còn cho phép cải thiện đáp án, tiếp tục xét nhánh.'
  if (id === '20-02' && s === 'r = v')
    note = 'Thu hẹp khoảng tìm kiếm bằng cách bỏ phần bên phải'
  if (id === '20-02' && s === 'l = u')
    note = 'Thu hẹp khoảng tìm kiếm bằng cách bỏ phần bên trái'
  if (id === '06-05' && s.startsWith('if a'))
    return (
      'So sánh “' +
      v.a +
      '” và “' +
      v.b +
      '”. ' +
      (v.a === v.b
        ? 'Hai ký tự khớp, tăng độ dài từ ô chéo trên trái.'
        : 'Giữ kết quả tốt hơn giữa ô trên và ô bên trái.')
    )
  if (id === '06-06' && s.startsWith('dp[w]'))
    note =
      'So sánh hai cách bỏ qua hoặc lấy vật nặng ' +
      v.weight +
      ' với sức chứa ' +
      v.w
  if (id === '13-02' && s.startsWith('while'))
    return (
      'Đối chiếu s[' +
      v.i +
      '] và s[' +
      v.j +
      ']. Nếu lệch và j > 0, lùi về pi[j − 1].'
    )
  if (id === '10-02' && s.includes('min('))
    note = 'Thử đường từ ' + v.i + ' đến ' + v.j + ' qua đỉnh ' + v.k
  if (id === '09-05' && s.includes('low[u] = min'))
    note = 'Cập nhật thời điểm sớm nhất có thể quay về từ ' + v.u
  if (id === '09-06' && s.includes('-=')) note = 'Giảm bậc vào của đỉnh ' + v.v
  if (id === '23-01' && s.includes('cap[') && /[+-]=/.test(s))
    note = s.includes('-=')
      ? 'Giảm dung lượng dư trên cạnh xuôi'
      : 'Tăng dung lượng dư trên cạnh ngược'
  if (id === '08-03_90' && s === 't = child')
    note = 'Đặt nút con lên làm gốc của cây con sau phép xoay'
  if (id === '14-04' && s === 'hull.pop()')
    note = 'Bỏ điểm giữa vì ba điểm không rẽ trái'
  if (id === '07-05' && s.includes('.pop'))
    note = s.includes('left')
      ? 'Loại chỉ số đã ra khỏi cửa sổ'
      : 'Loại ứng viên không còn khả năng nhỏ nhất'
  if (!note) {
    if (/^(if |elif |while )/.test(s))
      return (
        'Kiểm tra điều kiện ' +
        s.replace(/^(if |elif |while )/, '').replace(/:$/, '') +
        '.'
      )
    if (s.startsWith('for '))
      note = change ? 'Xét lượt tiếp theo' : 'Kiểm tra còn phần tử để duyệt'
    else if (s.includes('.append(') || s.includes('.add('))
      note = 'Thêm phần tử'
    else if (s.includes('.pop')) note = 'Lấy phần tử ra'
    else if (s.startsWith('break')) note = 'Dừng vòng lặp hiện tại'
    else if (s.startsWith('continue')) note = 'Bỏ qua phần còn lại của lượt này'
    else if (s.includes('min(')) note = 'Chọn giá trị nhỏ hơn'
    else if (s.includes('max(')) note = 'Chọn giá trị lớn hơn'
    else if (s.includes('>>') || s.includes('<<')) note = 'Dịch các bit'
    else if (s.includes('%')) note = 'Tính với phép chia lấy dư'
    else if (s.includes('^')) note = 'Thực hiện phép XOR'
  }
  if (note) return note + (change ? ' · ' + change : '.')
  return change ? 'Cập nhật ' + change + '.' : 'Thực hiện ' + s
}

const titles = {
  dp: 'Bảng quy hoạch động',
  bit: 'Cây Fenwick',
  pi: 'Hàm tiền tố',
  radius: 'Bán kính đối xứng',
  z: 'Hàm Z',
  dist: 'Khoảng cách',
  q: 'Hàng đợi',
  parent: 'Nút cha',
  degree: 'Bậc vào',
  order: 'Thứ tự duyệt',
  freq: 'Tần suất',
  tin: 'Thời điểm vào',
  low: 'Giá trị low',
  stack: 'Ngăn xếp',
  up: 'Bảng tổ tiên',
  sa: 'Thứ tự hậu tố',
  cap: 'Dung lượng dư',
  items: 'Vật',
  match: 'Cặp ghép',
  a: 'Dữ liệu',
  mask: 'Mặt nạ',
  ans: 'Đáp án',
  seen: 'Đã thăm',
  s: 'Chuỗi',
  pattern: 'Mẫu',
  text: 'Văn bản',
  cols: 'Cột đã chọn',
  rank: 'Thứ hạng',
  link: 'Liên kết',
  heap: 'Hàng đợi ưu tiên',
  table: 'Bảng tra',
  values: 'Giá trị',
}
const focus = [
  'dp',
  'pi',
  'z',
  'radius',
  'bit',
  'dist',
  'd',
  'degree',
  'order',
  'q',
  'stack',
  'parent',
  'tin',
  'low',
  'up',
  'freq',
  'sa',
  'link',
  'match',
  'ans',
  'visited',
  'table',
  'cap',
  'length',
  'a',
  'tree',
  'head',
  'items',
  'values',
]
function Row({ name, data, old, indices = [], range, compact, changed }) {
  const list = arr(data) ? data : typeof data === 'string' ? [...data] : null
  const keys = list ? list.map((_, i) => i) : Object.keys(data)
  const ref = useRef()
  const nums =
    list?.every(Number.isFinite) &&
    !compact &&
    list.length > 1 &&
    list.length <= 32
  const max = nums ? Math.max(1, ...list.map(Math.abs)) : 1
  useEffect(() => {
    const box = ref.current,
      hot = box?.querySelector('.updated') || box?.querySelector('.pointed')
    if (hot && box.scrollWidth > box.clientWidth)
      box.scrollLeft = hot.offsetLeft - box.clientWidth / 2
  })
  return (
    <div className="trace-row">
      <div className="trace-caption">
        {titles[name] || ''} <b>{name}</b>
      </div>
      <div className={'trace-cells' + (nums ? ' bars' : '')} ref={ref}>
        {keys.length ? (
          keys.map((i) => {
            const x = (list || data)[i]
            const high = changed && old !== undefined && !eq(old?.[i], x)
            const inside = range && i >= range[0] && i <= range[1]
            return (
              <div
                key={i}
                className={
                  (high
                    ? 'updated '
                    : indices.includes(i)
                      ? 'pointed '
                      : inside
                        ? 'in-range '
                        : '') + (nums && x < 0 ? 'negative' : '')
                }
                title={name + '[' + i + '] = ' + show(x, 160)}
              >
                {nums && (
                  <i
                    style={{
                      height: Math.max(3, (Math.abs(x) * 54) / max) + 'px',
                    }}
                  />
                )}
                <strong>{show(x, 16) || '␣'}</strong>
                <small>{i}</small>
              </div>
            )
          })
        ) : (
          <em>Trống</em>
        )}
      </div>
    </div>
  )
}
function Matrix({ data, old, v, name, lcs }) {
  const ref = useRef()
  useEffect(() => {
    const box = ref.current,
      hot = box.querySelector('.updated') || box.querySelector('.pointed')
    if (!hot) return
    box.scrollLeft = hot.offsetLeft - box.clientWidth / 2
    box.scrollTop = hot.offsetTop - box.clientHeight / 2
  })
  const row = v.i ?? v.x,
    col = v.j ?? v.y
  return (
    <div className="trace-matrix" ref={ref}>
      <table>
        <thead>
          <tr>
            <th>{name}</th>
            {Array.from(
              { length: Math.max(...data.map((x) => x.length)) },
              (_, i) => (
                <th key={i}>{lcs && i > 0 ? show(v.t?.[i - 1]) : i}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((a, i) => (
            <tr key={i}>
              <th>{lcs && i > 0 ? show(v.s?.[i - 1]) : i}</th>
              {a.map((x, j) => {
                const updated = arr(old) && !eq(x, old[i]?.[j])
                return (
                  <td
                    key={j}
                    title={name + '[' + i + '][' + j + ']'}
                    className={
                      updated
                        ? 'updated'
                        : row === i && col === j
                          ? 'pointed'
                          : lcs && row === i + 1 && col === j + 1
                            ? 'in-range'
                            : ''
                    }
                  >
                    {show(x, 14)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function KeyValues({ frame, large }) {
  const { values, before, changed } = frame
  const simple = Object.keys(values).filter(
    (k) => !obj(values[k]) && show(values[k], 60).length < 52,
  )
  const keys = [
    ...new Set([...changed.filter((k) => simple.includes(k)), ...simple]),
  ].slice(0, large ? 9 : 6)
  return keys.length ? (
    <div className={'trace-scalars ' + (large ? 'large' : '')}>
      {keys.map((k) => (
        <div key={k} className={changed.includes(k) ? 'updated' : ''}>
          <small>{k}</small>
          {large && changed.includes(k) && before[k] !== undefined && (
            <span>{show(before[k], 10)} → </span>
          )}
          <b>{show(values[k], 22)}</b>
        </div>
      ))}
    </div>
  ) : null
}

function Special({ v, stem, before }) {
  if (
    stem === '02-04_7' &&
    arr(v.cols) &&
    Number.isInteger(v.n) &&
    v.n <= 10 &&
    v.n >= 1
  )
    return (
      <div
        className="trace-queens"
        style={{ gridTemplateColumns: 'repeat(' + v.n + ',1fr)' }}
      >
        {Array.from({ length: v.n ** 2 }, (_, i) => {
          const row = Math.floor(i / v.n),
            col = i % v.n
          return (
            <div
              key={i}
              className={
                row === v.row && col === v.c
                  ? 'updated'
                  : (row + col) % 2
                    ? 'dark-square'
                    : ''
              }
            >
              {v.cols[row] === col
                ? '♛'
                : row === v.row && col === v.c
                  ? '♕'
                  : ''}
            </div>
          )
        })}
      </div>
    )
  if (stem === '08-01') {
    const path = []
    for (let t = v.head; t && path.length < 10; t = t.next) path.push(t.value)
    if (path.length)
      return (
        <div className="trace-chain">
          {path.map((x, i) => (
            <span key={i}>
              <b>{show(x)}</b> →{' '}
            </span>
          ))}
          None
        </div>
      )
  }
  if (stem === '22-06' && arr(v.root?.next)) {
    const levels = v.root.next.map((head, i) => {
      const level = []
      for (let u = head; u && level.length < 12; u = u.next?.[i])
        level.push(show(u.key))
      return level
    })
    return (
      <div>
        {levels.reverse().map((a, i) => (
          <div key={i} className="trace-chain">
            L{levels.length - i - 1} →{' '}
            {a.map((x, j) => (
              <span key={j}>
                <b>{x}</b> →{' '}
              </span>
            ))}
            ∅
          </div>
        ))}
      </div>
    )
  }
  const key = [
    'sub',
    'mask',
    'bits',
    'nim',
    'xor_sum',
    ...(stem.startsWith('03-03') ? ['n'] : []),
  ].find((k) => Number.isInteger(v[k]) && v[k] >= 0 && v[k] < 65536)
  if (key) {
    const width = Math.max(4, v[key].toString(2).length)
    return (
      <Row
        name={key}
        data={v[key].toString(2).padStart(width, '0')}
        old={before[key]?.toString(2).padStart(width, '0')}
        changed={true}
        compact
      />
    )
  }
  return null
}
function Display({ stem, frame }) {
  const { values: v, before, changed } = frame
  const id = stem.slice(0, 5)
  const diagram = hasDiagram(stem, v)
  const special = illustration(stem, frame) || Special({ v, stem, before })
  const strings = /^(13|25)-/.test(id) || id === '06-05'
  const charKey = strings
    ? (['13-03'].includes(id)
        ? ['t', 's']
        : ['s', 'text', 'word', 'pattern']
      ).find((k) => typeof v[k] === 'string')
    : null
  const priority = [...new Set([...changed, ...focus, ...Object.keys(v)])]
  const rows = priority.filter(
    (k) =>
      obj(v[k]) &&
      !['↩'].includes(k) &&
      (!diagram ||
        ![
          'g',
          'graph',
          'children',
          'root',
          'edges',
          'go',
          'poly',
          'points',
          'segments',
          'tree',
          't',
          'v1',
          'v2',
        ].includes(k)),
  )
  const matrix = rows.find(
    (k) =>
      arr(v[k]) &&
      v[k].length > 1 &&
      v[k].every((r) => arr(r) && r.length && r.every((x) => !obj(x))) &&
      [
        'dp',
        'd',
        'cost',
        'table',
        'up',
        'bit',
        'a',
        'matrix',
        'grid',
        'cap',
        'f',
        'c',
        'dist',
      ].includes(k),
  )
  const indices = [
    v.i,
    v.j,
    v.w,
    v.u,
    v.v,
    v.p,
    v.pos,
    v.mask,
    id === '06-04' ? v.x : null,
  ].filter(Number.isInteger)
  const keys = rows
    .filter((k) => k !== matrix)
    .slice(0, diagram || matrix || special ? 1 : charKey ? 1 : 2)
  const large = !(diagram || special || keys.length || matrix || charKey)
  const range =
    id === '01-04' && v.op === 'SUM'
      ? [v.x - 1, v.y - 1]
      : Number.isInteger(v.l) && Number.isInteger(v.r)
        ? [v.l, v.r]
        : undefined
  const table = matrix && (
    <Matrix
      name={matrix}
      data={v[matrix]}
      old={before[matrix]}
      v={v}
      lcs={id === '06-05'}
    />
  )
  return (
    <>
      {diagram && (
        <div className="trace-dual">
          <Diagram stem={stem} v={v} />
          {['10-02', '23-01'].includes(stem) && table}
        </div>
      )}
      {special}
      {charKey && !matrix && (
        <Row
          name={charKey}
          data={v[charKey]}
          indices={indices}
          range={range}
          compact
        />
      )}
      {!diagram && table}
      {keys.map((k, i) => (
        <Row
          key={k}
          name={k}
          data={v[k]}
          old={before[k]}
          changed={changed.includes(k)}
          compact={diagram || !!matrix || !!charKey || i > 0 || !!special}
          indices={indices}
          range={range}
        />
      ))}
      {large && frame.stack.length > 1 && (
        <div className="trace-chain">
          {frame.stack.map((k, i) => (
            <span key={i}>
              {i ? ' → ' : ''}
              <b>{k}</b>
            </span>
          ))}
        </div>
      )}
      <KeyValues frame={frame} large={large} />
      {large && !Object.keys(v).length && (
        <code className="trace-statement">{frame.statement}</code>
      )}
    </>
  )
}
export default function TraceBoard({ frame, stem, finished }) {
  const out = useRef()
  useEffect(() => {
    if (out.current) out.current.scrollTop = out.current.scrollHeight
  }, [frame.output])
  return (
    <div className="trace-board">
      <div className="trace-top">
        <b>
          {frame.stack.at(-1)
            ? frame.stack.at(-1) + '()'
            : 'Chương trình chính'}
        </b>
        <span>
          <i />
          Đang xét
        </span>
        <span>
          <i />
          Vừa đổi
        </span>
      </div>
      <div className="trace-scene">
        <Display {...{ frame, stem }} />
      </div>
      {frame.output && (
        <div className={'trace-out ' + (finished ? 'complete' : '')}>
          <small>Kết quả</small>
          <pre ref={out}>{frame.output}</pre>
        </div>
      )}
      <div className="trace-line">
        <span>{frame.line}</span>
        <code>{frame.statement}</code>
      </div>
    </div>
  )
}
