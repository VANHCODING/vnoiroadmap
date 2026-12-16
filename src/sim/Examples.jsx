const finite = Number.isFinite
const pair = (a) => Array.isArray(a) && a.length === 2 && a.every(finite)

function Activity({ v }) {
  const { events, chosen, left, right, end } = v
  if (
    !Array.isArray(events) ||
    !events.length ||
    !events.every(pair) ||
    events.length > 10
  )
    return null
  const lo = Math.min(...events.flat()),
    hi = Math.max(...events.flat())
  const x = (t) => 36 + (448 * (t - lo)) / (hi - lo || 1)
  return (
    <svg
      className="trace-diagram"
      viewBox="0 0 520 218"
      aria-label="Lịch các hoạt động"
    >
      {events.map(([a, b], i) => {
        const y = 14 + ((i + 0.5) * 188) / events.length
        const ok =
          Array.isArray(chosen) &&
          chosen.some((c) => c?.[0] === a && c?.[1] === b)
        return (
          <g key={i}>
            <line
              x1={x(a)}
              x2={x(b)}
              y1={y}
              y2={y}
              stroke={
                ok
                  ? 'var(--mint)'
                  : left === a && right === b
                    ? 'var(--accent)'
                    : 'var(--blue)'
              }
              strokeLinecap="round"
              strokeWidth={Math.min(16, 124 / events.length)}
            />
            <text x={x(a) - 20} y={y + 5}>
              {a}
            </text>
            <text x={x(b) + 20} y={y + 5}>
              {b}
            </text>
          </g>
        )
      })}
      {finite(end) && (
        <line
          x1={x(end)}
          x2={x(end)}
          y1="5"
          y2="213"
          strokeDasharray="4 3"
          stroke="var(--mint)"
          strokeWidth="2"
        />
      )}
    </svg>
  )
}

function Division({ v }) {
  if (![v.a, v.b].every(Number.isSafeInteger) || v.a < 0 || v.b < 0) return null
  const top = Math.max(v.a, v.b, 1)
  const width = (x) => (410 * x) / top
  const rem = v.b ? v.a % v.b : 0
  const q = v.b ? Math.floor(v.a / v.b) : 0
  return (
    <svg
      className="trace-diagram"
      viewBox="0 0 520 175"
      aria-label="Chia lấy dư"
    >
      <text x="28" y="42">
        a
      </text>
      <rect
        x="55"
        y="19"
        width={width(v.a)}
        height="37"
        rx="5"
        fill="var(--blue)"
      />
      {v.b > 0 &&
        Array.from({ length: Math.min(40, q) }, (_, i) => (
          <line
            key={i}
            x1={55 + width((i + 1) * v.b)}
            x2={55 + width((i + 1) * v.b)}
            y1="19"
            y2="56"
            stroke="var(--panel)"
            strokeWidth="3"
          />
        ))}
      <rect
        x={55 + width(v.a - rem)}
        y="19"
        width={width(rem)}
        height="37"
        rx="4"
        fill="var(--accent)"
      />
      <text x="28" y="98">
        b
      </text>
      <rect
        x="55"
        y="75"
        width={width(v.b)}
        height="37"
        rx="5"
        fill="var(--blue)"
      />
      <text x="260" y="151">
        {v.b
          ? v.a + ' = ' + q + ' × ' + v.b + ' + ' + rem
          : 'Ước chung lớn nhất là ' + v.a}
      </text>
    </svg>
  )
}

function Ternary({ v, initial }) {
  const { l, r, u, v: other } = v
  const { l: lo, r: hi } = initial
  if (![l, r, lo, hi].every(finite) || hi <= lo) return null
  const x = (t) => 30 + (460 * (t - lo)) / (hi - lo)
  const y = (t) =>
    177 -
    150 * ((t - 2.5) / Math.max(Math.abs(lo - 2.5), Math.abs(hi - 2.5))) ** 2
  const points = Array.from({ length: 101 }, (_, i) => {
    const t = lo + ((hi - lo) * i) / 100
    return x(t) + ',' + y(t)
  })
  return (
    <svg
      className="trace-diagram"
      viewBox="0 0 520 222"
      aria-label="Thu hẹp đoạn tìm cực tiểu"
    >
      <rect
        x={x(l)}
        width={Math.max(2, x(r) - x(l))}
        y="18"
        height="165"
        rx="4"
        fill="var(--blue)"
        opacity=".15"
      />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke="var(--blue)"
        strokeWidth="3"
      />
      {[u, other].map(
        (t, i) =>
          finite(t) && (
            <g key={i}>
              <line
                x1={x(t)}
                x2={x(t)}
                y1={y(t)}
                y2="185"
                stroke="var(--accent)"
                strokeDasharray="4 2"
              />
              <circle
                r="6"
                cx={x(t)}
                cy={y(t)}
                fill={i ? 'var(--cyan)' : 'var(--accent)'}
              />
            </g>
          ),
      )}
      <text x="260" y="208">
        {'[' + l + ', ' + r + ']'}
      </text>
    </svg>
  )
}

function Nim({ v }) {
  const { piles, i, target } = v
  if (
    !Array.isArray(piles) ||
    !piles.length ||
    piles.length > 10 ||
    !piles.every((t) => Number.isInteger(t) && t >= 0 && t <= 16)
  )
    return null
  const d = Math.min(26, 165 / Math.max(1, ...piles))
  return (
    <svg
      className="trace-diagram"
      viewBox="0 0 520 215"
      aria-label="Các đống trong Nim"
    >
      {piles.map((n, j) => {
        const x = (520 * (j + 0.5)) / piles.length
        return (
          <g key={j}>
            {Array.from({ length: n }, (_, k) => (
              <rect
                key={k}
                x={x - 19}
                y={185 - (k + 1) * d}
                width="38"
                height={d - 3}
                rx="4"
                fill={
                  i === j && target < n && k >= target
                    ? 'var(--accent)'
                    : 'var(--blue)'
                }
              />
            ))}
            <text x={x} y="205">
              {n}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function illustration(stem, frame) {
  const v = frame.values
  if (stem === '05-01') return Activity({ v })
  if (stem === '03-01') return Division({ v })
  if (stem === '20-02' && frame.parabola)
    return Ternary({ v, initial: frame.initial })
  if (stem === '19-01') return Nim({ v })
  return null
}
