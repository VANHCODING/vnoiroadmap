import { useRef, useLayoutEffect } from 'react'
import { shortest, weighted, nameOf, mst } from './graphs'
function tone(frame, i) {
  if (frame.moved?.includes(i)) return 'moved'
  if (frame.keyIndex === i) return 'key'
  if (frame.active?.includes(i)) return 'active'
  if (frame.done?.includes(i)) return 'done'
  if (frame.range && (i < frame.range[0] || i > frame.range[1])) return 'dim'
  if (frame.excluded?.includes(i)) return 'dim'
  return ''
}

function BarBoard({ values, frame }) {
  const max = Math.max(...values, 1)
  const order = frame.order || values.map((_, i) => i)
  const density = values.length
  return (
    <div
      className={
        'sim-array ' +
        (density > 32 ? 'dense ' : density > 17 ? 'medium ' : '') +
        (density > 46 ? 'tiny ' : '') +
        (density > 11 ? 'many' : '')
      }
      role="img"
      aria-label={'Dãy hiện tại ' + order.map((id) => values[id]).join(', ')}
    >
      <div className="sim-baseline">
        {order.map((id, i) => {
          const value = values[id]
          const width = 100 / density
          const color = tone(frame, i)
          return (
            <div
              className={'sim-slot ' + color}
              key={id}
              style={{
                width: width + '%',
                transform: 'translateX(' + 100 * i + '%)',
              }}
              title={'a[' + i + '] = ' + value}
            >
              <div
                className="sim-bar"
                style={{ height: 3 + (value / max) * 97 + '%' }}
              >
                <b>{value}</b>
              </div>
            </div>
          )
        })}
        {density <= 17 && (
          <div className="sim-indices">
            {order.map((_, i) => (
              <small key={i}>{i}</small>
            ))}
          </div>
        )}
        {frame.split !== undefined && (
          <div
            className="sim-divider"
            style={{ left: (100 * (frame.split + 1)) / density + '%' }}
          />
        )}
      </div>
    </div>
  )
}

function GraphBoard({ n, frame, type, start, end }) {
  const distances = shortest.includes(type)
  const points = Array.from({ length: n }, (_, i) => {
    const rad = (i * 2 * Math.PI) / n + Math.PI
    return { x: 301 + 237 * Math.cos(rad), y: 152 + 113 * Math.sin(rad) }
  })
  const caption = frame.edges
    .map(
      ({ u, v, w }) =>
        nameOf(u) +
        ' đến ' +
        nameOf(v) +
        (weighted.includes(type) ? ' giá ' + w : ''),
    )
    .join(', ')
  return (
    <svg
      viewBox="0 0 602 304"
      role="img"
      aria-label={'Đồ thị vô hướng. ' + caption}
      className="sim-graph"
    >
      {frame.edges.map(({ id, u, v }) => (
        <line
          key={id}
          className={
            frame.edge === id
              ? 'active'
              : frame.chosen.includes(id)
                ? 'done'
                : ''
          }
          x1={points[u].x}
          x2={points[v].x}
          y1={points[u].y}
          y2={points[v].y}
        />
      ))}
      {weighted.includes(type) &&
        frame.edges.map(({ id, u, v, w }) => {
          const ratio = id < n ? 0.5 : 0.61
          return (
            <g
              key={id}
              transform={
                'translate(' +
                ((1 - ratio) * points[u].x + ratio * points[v].x) +
                ',' +
                ((1 - ratio) * points[u].y + ratio * points[v].y) +
                ')'
              }
              className={
                'sim-weight ' +
                (frame.edge === id
                  ? 'active'
                  : frame.chosen.includes(id)
                    ? 'done'
                    : '')
              }
            >
              <circle r="13" />
              <text y="1">{w}</text>
            </g>
          )
        })}
      {points.map(({ x, y }, i) => {
        const color = tone(frame, i)
        return (
          <g
            key={i}
            className={'sim-node ' + color}
            transform={'translate(' + x + ',' + y + ')'}
          >
            {((i === start && type !== 'kruskal') ||
              (distances && i === end)) && (
              <circle className="sim-halo" r="31" />
            )}
            <circle r="25" />
            <text y={distances ? -7 : 1}>{nameOf(i)}</text>
            {distances && (
              <text className="dist" y="11">
                {frame.dist[i] === Infinity ? '∞' : frame.dist[i]}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function SieveBoard({ n, frame }) {
  return (
    <div className={'sim-sieve ' + (n > 60 ? 'compact' : '')}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={tone(frame, i + 1)}>
          {i + 1}
        </span>
      ))}
    </div>
  )
}

function Auxiliary({ frame }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const row = ref.current
    if (!row || !frame.items?.length) return
    const focus = row.children[frame.focus ?? frame.items.length - 1]
    if (focus)
      row.scrollLeft =
        focus.offsetLeft + focus.offsetWidth / 2 - row.clientWidth / 2
  }, [frame])
  return (
    <div className="sim-aux">
      <span>{frame.aux || 'Bộ đệm'}</span>
      <div ref={ref}>
        {frame.items?.length ? (
          frame.items.map((v, i) => (
            <b className={frame.focus === i ? 'focus' : ''} key={i}>
              {v}
            </b>
          ))
        ) : (
          <span>Trống</span>
        )}
      </div>
    </div>
  )
}
export default function Board(props) {
  const { type, frame, delay } = props
  const graph = !!frame.edges
  const aux =
    (graph && !mst.includes(type)) ||
    ['merge', 'counting', 'radix', 'prefix', 'stack', 'queue', 'lis'].includes(
      type,
    )
  const legend = graph
    ? [
        ['active', 'Đang xét'],
        ['key', 'Đỉnh hiện tại'],
        ['done', 'Đã chọn'],
        ...(shortest.includes(type)
          ? [['', 'Số dưới đỉnh là khoảng cách']]
          : []),
      ]
    : type === 'sieve'
      ? [
          ['active', 'Đang loại'],
          ['key', 'Đang sàng'],
          ['done', 'Nguyên tố'],
          ['dim', 'Đã loại'],
        ]
      : [
          ['active', 'Đang xét'],
          ...([
            'quick',
            'heap',
            'selection',
            'insertion',
            'binary',
            'lis',
          ].includes(type)
            ? [
                [
                  'key',
                  type === 'quick'
                    ? 'Chốt'
                    : type === 'binary'
                      ? 'Ở giữa'
                      : 'Đang chọn',
                ],
              ]
            : []),
          ...(['binary', 'two', 'lis', 'prefix'].includes(type)
            ? []
            : [['moved', 'Di chuyển']]),
          [
            'done',
            type === 'two' || type === 'binary' ? 'Tìm thấy' : 'Hoàn tất',
          ],
        ]
  return (
    <div
      className="sim-board"
      style={{ '--move-time': Math.min(340, delay * 0.76) + 'ms' }}
    >
      {graph ? (
        <GraphBoard {...props} />
      ) : type === 'sieve' ? (
        <SieveBoard {...props} />
      ) : (
        <BarBoard {...props} />
      )}
      {frame.order && props.values.length > 17 && (
        <Auxiliary
          frame={{
            aux: 'Dãy hiện tại',
            items: frame.order.map((i) => props.values[i]),
            focus: frame.active?.[0] ?? frame.moved?.[0] ?? frame.keyIndex,
          }}
        />
      )}
      {aux && (
        <Auxiliary
          frame={
            frame.aux
              ? frame
              : {
                  ...frame,
                  aux:
                    {
                      radix: 'Nhóm chữ số',
                      counting: 'Tần suất',
                      prefix: 'Tổng tiền tố',
                      lis: 'Đuôi nhỏ nhất',
                      stack: 'Ngăn xếp',
                      queue: 'Hàng đợi',
                      bfs: 'Hàng đợi',
                      dfs: 'Ngăn xếp',
                      zeroOne: 'Deque',
                      dijkstra: 'Chưa chốt',
                    }[type] || 'Bộ đệm',
                }
          }
        />
      )}
      <div className="sim-legend">
        {legend.map(([key, label]) => (
          <span key={key}>
            {key && <i className={key} />}
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}
