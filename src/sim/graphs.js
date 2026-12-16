import { catalog } from './catalog.js'
export const shortest = ['bfs', 'dijkstra', 'zeroOne']
export const weighted = ['dijkstra', 'prim', 'kruskal', 'zeroOne']
export const mst = ['prim', 'kruskal']
export const nameOf = (i) => String.fromCharCode(65 + i)

// A ring guarantees connectivity. Chords fan out from one vertex and never cross.
export function graphInput(n, random = false) {
  const edges = [],
    center = random ? Math.floor(Math.random() * n) : 0
  function edge(a, b) {
    const weight = random
      ? 1 + Math.floor(Math.random() * 9)
      : [4, 2, 6, 3, 1, 7, 5, 8, 2, 3, 1, 6, 4, 7, 5, 2, 4][edges.length]
    edges.push([a, b, weight])
  }
  for (let i = 0; i < n; i++) edge(i, (i + 1) % n)
  for (let i = 2; i < n - 1; i++) {
    if (i === Math.floor(n / 2) || (random ? Math.random() < 0.4 : i % 2 === 0))
      edge(center, (center + i) % n)
  }
  return edges
}
export function graphTrace(type, n, input, start, target) {
  const edges = input.map(([u, v, w], i) => ({
    u,
    v,
    id: i,
    w: type === 'zeroOne' ? w % 2 : weighted.includes(type) ? w : 1,
  }))
  const adj = Array.from({ length: n }, () => [])
  for (const { u, v, w, id } of edges) {
    adj[u].push([v, w, id])
    adj[v].push([u, w, id])
  }
  adj.forEach((row) => row.sort((a, b) => a[0] - b[0]))
  const frames = [],
    done = new Set(),
    chosen = new Set(),
    parent = [],
    dist = Array(n).fill(Infinity)
  const name = nameOf
  let cost = 0
  dist[start] = 0
  function add(text, extra = {}) {
    frames.push({
      text,
      edges,
      done: [...done],
      chosen: [...chosen],
      dist: dist.slice(),
      cost,
      ...extra,
    })
  }
  add(catalog[type][2])
  if (mst.includes(type)) {
    const roots = adj.map((_, i) => i)
    const find = (x) => (roots[x] === x ? x : (roots[x] = find(roots[x])))
    const sorted = [...edges].sort((a, b) => a.w - b.w)
    if (type === 'prim') {
      done.add(start)
      add('Bắt đầu cây tại ' + name(start) + '.', { keyIndex: start })
    }
    while (chosen.size < n - 1) {
      const edge =
        type === 'prim'
          ? sorted.find(({ u, v }) => done.has(u) !== done.has(v))
          : sorted.shift()
      const { u, v, w, id } = edge
      const label = name(u) + '–' + name(v)
      const loop = find(u) === find(v)
      add(
        'Xét ' +
          label +
          ' có trọng số ' +
          w +
          '. ' +
          (loop
            ? 'Bỏ qua vì cạnh này tạo chu trình.'
            : 'Cạnh này nối hai phần rời nhau.'),
        { edge: id, active: [u, v] },
      )
      if (loop) continue
      roots[find(u)] = find(v)
      done.add(u)
      done.add(v)
      chosen.add(id)
      cost += w
      add('Chọn ' + label + '. Tổng trọng số tăng lên ' + cost + '.')
    }
    add(
      'Cây khung nhỏ nhất có ' +
        (n - 1) +
        ' cạnh và tổng trọng số bằng ' +
        cost +
        '.',
      { result: cost },
    )
    return frames
  }
  if (type === 'dfs') {
    const stack = [],
      order = []
    function visit(u) {
      done.add(u)
      stack.push(u)
      order.push(u)
      add('Thăm ' + name(u) + '. Tìm đỉnh kề chưa thăm theo thứ tự chữ cái.', {
        keyIndex: u,
        aux: 'Ngăn xếp',
        items: stack.map(name),
      })
      for (const [v, , id] of adj[u]) {
        if (done.has(v)) continue
        chosen.add(id)
        add('Đi sâu từ ' + name(u) + ' sang ' + name(v) + '.', {
          edge: id,
          active: [v],
          aux: 'Ngăn xếp',
          items: stack.map(name),
        })
        visit(v)
      }
      stack.pop()
      if (stack.length)
        add(
          'Đã xét hết các cạnh từ ' +
            name(u) +
            '. Quay lại ' +
            name(stack.at(-1)) +
            '.',
          { keyIndex: stack.at(-1), aux: 'Ngăn xếp', items: stack.map(name) },
        )
    }
    visit(start)
    add('Đã duyệt hết ' + n + ' đỉnh. Các cạnh màu xanh tạo thành cây DFS.', {
      aux: 'Thứ tự thăm',
      items: order.map(name),
      result: order,
    })
    return frames
  }
  const dijkstra = type === 'dijkstra',
    bfs = type === 'bfs'
  const queue = [start]
  const aux = dijkstra ? 'Chưa chốt' : bfs ? 'Hàng đợi' : 'Deque'
  function pending() {
    return dijkstra
      ? adj
          .map((_, i) => i)
          .filter((i) => !done.has(i) && dist[i] < Infinity)
          .sort((a, b) => dist[a] - dist[b])
          .map((i) => name(i) + '·' + dist[i])
      : queue.map(name)
  }
  while (done.size < n) {
    let u
    if (dijkstra) {
      for (let v = 0; v < n; v++)
        if (!done.has(v) && (u === undefined || dist[v] < dist[u])) u = v
    } else {
      u = queue.shift()
      if (done.has(u)) continue
    }
    done.add(u)
    add(
      (dijkstra ? 'Chốt ' : 'Lấy ') +
        name(u) +
        ' với khoảng cách ' +
        dist[u] +
        '. Xét các đỉnh kề.',
      { keyIndex: u, aux, items: pending() },
    )
    for (const [v, w, id] of adj[u]) {
      if (done.has(v)) continue
      const candidate = dist[u] + w
      if (candidate >= dist[v]) {
        add(
          'Qua ' +
            name(u) +
            ' tới ' +
            name(v) +
            ' mất ' +
            candidate +
            ', không tốt hơn ' +
            dist[v] +
            '. Giữ đường cũ.',
          { edge: id, active: [u, v], aux, items: pending() },
        )
        continue
      }
      dist[v] = candidate
      if (parent[v]) chosen.delete(parent[v][1])
      parent[v] = [u, id]
      chosen.add(id)
      if (!dijkstra) w === 0 ? queue.unshift(v) : queue.push(v)
      const move = dijkstra
        ? ''
        : w === 0
          ? ' Đưa vào đầu deque.'
          : ' Đưa vào cuối hàng.'
      add(
        'Cập nhật ' +
          name(v) +
          ' qua ' +
          name(u) +
          '. Khoảng cách mới là ' +
          dist[u] +
          ' + ' +
          w +
          ' = ' +
          candidate +
          '.' +
          move,
        { edge: id, active: [u, v], aux, items: pending() },
      )
    }
  }
  const path = [target]
  chosen.clear()
  for (let v = target; v !== start;) {
    const [u, id] = parent[v]
    chosen.add(id)
    path.unshift(u)
    v = u
  }
  add(
    'Đường đi ngắn nhất từ ' +
      name(start) +
      ' đến ' +
      name(target) +
      ' có độ dài ' +
      dist[target] +
      '.',
    {
      done: path,
      aux: 'Đường đi',
      items: path.map(name),
      result: dist[target],
    },
  )
  return frames
}
