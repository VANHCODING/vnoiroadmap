import { useId } from 'react'
const arr = Array.isArray,
  num = Number.isFinite,
  int = Number.isInteger
const point = (p) => arr(p) && p.length === 2 && p.every(num)
function plot(stem, v) {
  const id = stem.slice(0, 5)
  const sweep = id === '14-03'
  const pts =
    sweep && arr(v.segments)
      ? v.segments.filter(point).flatMap(([a, b], i) => [
          [a, -i],
          [b, -i],
        ])
      : id === '14-01'
        ? [v.a, v.b, v.p]
        : v.poly || v.points
  if (!arr(pts) || pts.length < 2 || !pts.every(point) || pts.length > 48)
    return null
  const test = point(v.p) ? v.p : num(v.x) && num(v.y) ? [v.x, v.y] : null
  const points = test ? [...pts, test] : pts
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1])
  const minX = Math.min(...xs),
    maxX = Math.max(...xs),
    minY = Math.min(...ys),
    maxY = Math.max(...ys)
  const scale = Math.min(430 / (maxX - minX || 1), 155 / (maxY - minY || 1))
  const X = (x) =>
    260 + (x - (maxX + minX) / 2) * (sweep ? 430 / (maxX - minX || 1) : scale)
  const Y = (y) => 110 - (y - (maxY + minY) / 2) * scale
  const xy = ([x, y]) => X(x) + ',' + Y(y)
  const seg = (p, q, i) => (
    <line
      key={i}
      x1={X(p[0])}
      y1={Y(p[1])}
      x2={X(q[0])}
      y2={Y(q[1])}
      stroke="var(--blue)"
      strokeWidth="5"
      strokeLinecap="round"
    />
  )
  const hull =
    arr(v.hull) && v.hull.every(point)
      ? v.hull
      : arr(v['↩']) && v['↩'].every(point)
        ? v['↩']
        : null
  return (
    <svg
      className="trace-diagram"
      viewBox="0 0 520 222"
      role="img"
      aria-label="Mặt phẳng tọa độ"
    >
      {id === '14-01' && seg(v.a, v.b)}
      {id === '14-02' && (
        <polygon
          stroke="var(--blue)"
          strokeWidth="2"
          fill="var(--blue)"
          fillOpacity=".13"
          points={pts.map(xy).join(' ')}
        />
      )}
      {id === '14-02' && test && (
        <line
          x1={X(test[0])}
          y1={Y(test[1])}
          x2="505"
          y2={Y(test[1])}
          strokeDasharray="5 4"
          stroke="var(--hot)"
          strokeWidth="2"
        />
      )}
      {id === '14-02' &&
        [v.a, v.b, v.c, v.d].every(num) &&
        seg([v.a, v.b], [v.c, v.d])}
      {sweep && pts.map((p, i) => (i % 2 ? null : seg(p, pts[i + 1], i)))}
      {sweep && num(v.x) && (
        <line
          x1={X(v.x)}
          x2={X(v.x)}
          y1="0"
          y2="220"
          stroke="var(--hot)"
          strokeWidth="2"
        />
      )}
      {hull && (
        <polyline
          points={(hull.length > 2 && !v.p ? [...hull, hull[0]] : hull)
            .map(xy)
            .join(' ')}
          stroke="var(--mint)"
          strokeWidth="4"
          fill="none"
        />
      )}
      {pts.map((p, i) => (
        <g key={i}>
          <circle r="6" cx={X(p[0])} cy={Y(p[1])} fill="var(--blue)" />
          <text x={X(p[0])} y={Y(p[1]) - 12}>
            {sweep ? p[0] : '(' + p.join(', ') + ')'}
          </text>
        </g>
      ))}
      {test && (
        <circle r="7" cx={X(test[0])} cy={Y(test[1])} fill="var(--accent)" />
      )}
    </svg>
  )
}

function model(stem, v) {
  const id = stem.slice(0, 5)
  const nodes = [],
    edges = []
  let current = v.u,
    target = v.v,
    directed = true
  const link = (a, b, w = '') => {
    if (int(a) && int(b) && a !== b) edges.push({ a, b, w })
  }
  const node = (i, x, y, label = i, color) => {
    nodes[i] = { x, y, label, color }
  }
  function circle(n) {
    if (!int(n) || n < 1 || n > 18) return
    for (let i = 0; i < n; i++) {
      const t = (2 * Math.PI * i) / n
      node(i, 260 - 190 * Math.cos(t), 111 - 84 * Math.sin(t))
    }
  }
  function layers(depths) {
    const h = Math.max(...depths)
    const count = depths.map((d) => depths.filter((x) => x === d).length)
    depths.forEach((d, i) =>
      node(
        i,
        16 +
          (488 * (depths.slice(0, i).filter((x) => x === d).length + 0.5)) /
            count[i],
        h ? 26 + (170 * d) / h : 110,
      ),
    )
  }
  const tree = (g) => {
    const depths = g.map(() => 0)
    g.forEach((row, i) =>
      row.forEach((j) => {
        if (int(j) && j >= 0 && j < g.length) {
          link(i, j)
          depths[j] = depths[i] + 1
        }
      }),
    )
    layers(depths)
  }
  if (stem === '08-03_90' || id === '13-04' || id === '22-03') {
    const rb = stem === '08-03_90',
      trie = id === '13-04'
    function walk(t, l, r, d, c) {
      if (!t || typeof t !== 'object' || d > 4 || nodes.length >= 26) return
      const i = nodes.length
      node(
        i,
        (l + r) / 2,
        24 + d * 43,
        rb ? t.key : trie ? c || '∅' : t[0],
        rb
          ? t.red
            ? '#d63b48'
            : '#243146'
          : trie && t.None
            ? 'var(--mint)'
            : null,
      )
      const kids = trie
        ? Object.keys(t).filter((k) => k !== 'None')
        : rb
          ? ['left', 'right']
          : [1, 2]
      kids.forEach((k, j) => {
        const a = walk(
          t[k],
          l + ((r - l) * j) / kids.length,
          l + ((r - l) * (j + 1)) / kids.length,
          d + 1,
          k,
        )
        link(i, a)
      })
      return i
    }
    walk(id === '22-03' ? v.v2 || v.v1 || v['↩'] : v.root, 0, 520, 0)
    current = nodes.findIndex((n) => n.label === v.key)
  } else if (
    ['25-01', '25-03', '25-04'].includes(id) &&
    arr(v.go) &&
    v.go.length <= 16
  ) {
    circle(v.go.length)
    v.go.forEach((next, i) =>
      Object.entries(next || {}).forEach(([c, j]) => link(i, j, c)),
    )
    current = v.u ?? v.last
  } else if (
    ['12-02', '12-03', '22-01', '07-07'].includes(id) ||
    stem === '21-03_3' ||
    stem === '04-01_5'
  ) {
    const heap = id === '07-07' || stem === '04-01_5'
    const a = heap && arr(v.a) ? [0, ...v.a] : v.tree || v.t
    if (!arr(a) || a.length > 32) return
    const build = (i, l, r, lo, hi, d) => {
      if (i >= a.length || d > 4) return
      node(i, (l + r) / 2, 24 + 43 * d, a[i])
      if (i > 1) link(i >> 1, i)
      if (id === '12-02' && lo >= hi) return
      const m = (lo + hi) >> 1
      build(i * 2, l, (l + r) / 2, lo, m, d + 1)
      build(i * 2 + 1, (l + r) / 2, r, m + 1, hi, d + 1)
    }
    build(1, 0, 520, 0, v.n - 1, 0)
    current = v.p ?? (heap ? 1 : v.i)
  } else if (id === '12-01' && arr(v.bit) && v.bit.length <= 16) {
    const n = v.bit.length
    for (let i = 1; i < n; i++) {
      node(
        i,
        25 + ((i - 1) * 470) / Math.max(1, n - 2),
        178 - 43 * Math.log2(i & -i),
        v.bit[i],
      )
      if (i + (i & -i) < n) link(i, i + (i & -i))
    }
    current = v.i
  } else if (
    ['11-03', '11-01', '21-02', '22-07'].includes(id) ||
    stem === '10-01_5'
  ) {
    const p = v.parent || v.p
    if (!arr(p) || p.length > 18) return
    if (
      id === '11-03' &&
      arr(v.depth) &&
      p.length === v.depth.length &&
      v.depth.every(num)
    ) {
      layers(v.depth)
    } else circle(p.length)
    p.forEach((j, i) => link(i, j))
    current = v.a ?? v.x ?? v.t ?? v.u
    target = v.b ?? v.y ?? v.p
  } else if (id === '23-03' && arr(v.g) && v.g.length <= 8 && v.g.every(arr)) {
    const m = v.g.length,
      n = Math.max(...v.g.flat(), 0) + 1
    if (!int(n) || n > 8) return
    for (let i = 0; i < n; i++) node(m + i, 405, ((i + 0.5) * 222) / n, i)
    v.g.forEach((row, i) => {
      node(i, 115, ((i + 0.5) * 222) / m)
      row.forEach((j) => {
        link(i, m + j)
        if (v.match?.[j] === i && edges.length) edges.at(-1).chosen = true
      })
    })
    target = m + v.v
    directed = false
  } else if (id === '23-01' || id === '10-02') {
    const a = id === '23-01' ? v.cap : v.d
    if (!arr(a) || !a.every(arr) || a.length > 12) return
    circle(a.length)
    a.forEach((row, i) =>
      row.forEach((w, j) => {
        if (num(w) && (id === '10-02' || w > 0)) link(i, j, w)
      }),
    )
    if (id === '10-02') {
      current = v.i
      target = v.j
    }
  } else if (
    ['09-05', '10-04', '11-02', '23-02', '23-04', '09-01'].includes(id) &&
    arr(v.edges) &&
    v.edges.every(arr)
  ) {
    const mst = id === '11-02'
    const pairs = v.edges.map((e) => (mst ? [e[1], e[2], e[0]] : e))
    circle(v.n ?? Math.max(0, ...pairs.flatMap((e) => e.slice(0, 2))) + 1)
    directed = !['09-01', '09-05', '11-02'].includes(id)
    pairs.forEach(([a, b, w, c]) => {
      if (id !== '23-02' || w > 0)
        link(
          a,
          b,
          id === '23-02' ? w + ' · ' + c : id === '23-04' ? c + '/' + w : w,
        )
    })
  } else if (/^(09|10|11|21|15)-/.test(id)) {
    const g = v.children || v.graph || v.g || (id === '11-05' ? v.tree : null)
    if (!arr(g) || !g.every(arr) || g.length > 16) return
    if (['09-08', '11-04', '11-05', '15-03', '21-03'].includes(id)) tree(g)
    else {
      circle(g.length)
      g.forEach((row, i) =>
        row.forEach((x) => (arr(x) ? link(i, x[0], x[1]) : link(i, x))),
      )
      if (id === '09-04' || id === '21-04' || stem === '09-02_9') {
        directed = false
        for (let i = edges.length - 1; i >= 0; i--)
          if (edges[i].a > edges[i].b) edges.splice(i, 1)
      }
    }
  } else return
  if (!nodes.length) return
  return { nodes, edges, current, target, directed }
}

export default function Diagram({ stem, v }) {
  const uid = useId().replace(/[^a-z0-9]/gi, '')
  if (stem.startsWith('14-')) return plot(stem, v)
  const m = model(stem, v)
  if (!m) return null
  const { nodes, edges, current, target, directed } = m
  const r = nodes.length > 11 ? 13 : 18
  const done = v.visited || v.seen || v.order || v.component || v.removed
  return (
    <svg
      viewBox="0 0 520 222"
      className="trace-diagram"
      role="img"
      aria-label="Sơ đồ liên kết"
    >
      <defs>
        <marker
          id={uid}
          markerWidth="7"
          markerHeight="7"
          refX="6"
          refY="3"
          orient="auto"
        >
          <path d="M0 0 L6 3 L0 6Z" fill="context-stroke" />
        </marker>
      </defs>
      {edges.slice(0, 70).map(({ a, b, w, chosen }, i) => {
        const p = nodes[a],
          q = nodes[b]
        if (!p || !q) return null
        const dx = q.x - p.x,
          dy = q.y - p.y,
          len = Math.hypot(dx, dy) || 1
        const bend =
          directed && edges.some((e) => e.a === b && e.b === a) ? 23 : 0
        const mx = (p.x + q.x) / 2 - (dy * bend) / len,
          my = (p.y + q.y) / 2 + (dx * bend) / len
        const t = (r + 2) / (Math.hypot(q.x - mx, q.y - my) || 1)
        const active =
          (a === current && b === target) ||
          (!directed && a === target && b === current)
        const stroke = active
          ? 'var(--hot)'
          : chosen
            ? 'var(--mint)'
            : 'var(--edge)'
        return (
          <g key={i}>
            <path
              d={
                'M' +
                p.x +
                ' ' +
                p.y +
                ' Q' +
                mx +
                ' ' +
                my +
                ' ' +
                (q.x + (mx - q.x) * t) +
                ' ' +
                (q.y + (my - q.y) * t)
              }
              fill="none"
              stroke={stroke}
              strokeWidth={active || chosen ? 3.5 : 1.9}
              markerEnd={directed ? 'url(#' + uid + ')' : undefined}
            />
            {w !== '' && (
              <text
                className="weight"
                x={(p.x + q.x + 2 * mx) / 4}
                y={(p.y + q.y + 2 * my) / 4 + 5}
              >
                {String(w).slice(0, 8)}
              </text>
            )}
          </g>
        )
      })}
      {nodes.map(({ x, y, label, color }, i) => {
        const active = i === current || i === target,
          visited = arr(done) && done.includes(i)
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={
                color ||
                (active
                  ? i === current
                    ? 'var(--accent)'
                    : 'var(--cyan)'
                  : visited
                    ? 'var(--mint)'
                    : 'var(--card)')
              }
              stroke={
                color || (!active && !visited ? 'var(--blue)' : 'var(--card)')
              }
              strokeWidth="2.5"
            />
            <text
              className={color || active || visited ? 'filled' : ''}
              x={x}
              y={y + 4.5}
            >
              {String(label).slice(0, 5)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
export function hasDiagram(stem, v) {
  return stem.startsWith('14-') ? !!plot(stem, v) : !!model(stem, v)
}
