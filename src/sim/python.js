// These programs use the exact inputs shown on the board, including edge weights.
const algorithms = {
  bubble: `for end in range(len(a) - 1, 0, -1):
    changed = False
    for i in range(end):
        if a[i] > a[i + 1]:
            a[i], a[i + 1] = a[i + 1], a[i]
            changed = True
    if not changed:
        break
print(a)`,
  selection: `for i in range(len(a) - 1):
    smallest = i
    for j in range(i + 1, len(a)):
        if a[j] < a[smallest]:
            smallest = j
    a[i], a[smallest] = a[smallest], a[i]
print(a)`,
  insertion: `for i in range(1, len(a)):
    j = i
    while j > 0 and a[j] < a[j - 1]:
        a[j], a[j - 1] = a[j - 1], a[j]
        j -= 1
print(a)`,
  quick: `def quick_sort(lo, hi):
    if lo >= hi:
        return
    pivot, i = a[hi], lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    quick_sort(lo, i - 1)
    quick_sort(i + 1, hi)


quick_sort(0, len(a) - 1)
print(a)`,
  merge: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = (len(arr) + 1) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    buf = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            buf.append(left[i])
            i += 1
        else:
            buf.append(right[j])
            j += 1
    return buf + left[i:] + right[j:]


print(merge_sort(a))`,
  heap: `def sift(i, size):
    while 2*i + 1 < size:
        largest = i
        for child in (2*i + 1, 2*i + 2):
            if child < size and a[child] > a[largest]:
                largest = child
        if i == largest:
            return
        a[i], a[largest] = a[largest], a[i]
        i = largest


n = len(a)
for i in range(n//2 - 1, -1, -1):
    sift(i, n)
for end in range(n - 1, 0, -1):
    a[0], a[end] = a[end], a[0]
    sift(0, end)
print(a)`,
  counting: `counts = [0] * (max(a) + 1)
for x in a:
    counts[x] += 1
out = []
for x, k in enumerate(counts):
    out.extend([x] * k)
print(out)`,
  radix: `place = 1
while place <= max(1, max(a)):
    groups = [[] for _ in range(10)]
    for x in a:
        groups[(x // place) % 10].append(x)
    a = [v for group in groups for v in group]
    place *= 10
print(a)`,
  binary: `l, r = 0, len(a)
while l < r:
    mid = (l + r) // 2
    if a[mid] < x:
        l = mid + 1
    else:
        r = mid
print(l if l < len(a) and a[l] == x else -1)`,
  two: `l, r = 0, len(a) - 1
while l < r:
    total = a[l] + a[r]
    if total == x:
        print([l, r])
        break
    if total < x:
        l += 1
    else:
        r -= 1
else:
    print(None)`,
  lis: `from bisect import bisect_left

tails = []
for x in a:
    j = bisect_left(tails, x)
    if j == len(tails):
        tails.append(x)
    else:
        tails[j] = x
print(len(tails))`,
  prefix: `sums = [0]
for x in a:
    sums.append(sums[-1] + x)
print(sums)`,
  stack: `stack = []
for x in a:
    stack.append(x)
out = []
while stack:
    out.append(stack.pop())
print(out)`,
  queue: `from collections import deque

q = deque()
for x in a:
    q.append(x)
out = []
while q:
    out.append(q.popleft())
print(out)`,
  sieve: `from math import isqrt

prime = [False, False] + [True] * (n - 1)
for p in range(2, isqrt(n) + 1):
    if prime[p]:
        for i in range(p*p, n+1, p):
            prime[i] = False
print([i for i in range(n+1) if prime[i]])`,
  dfs: `order = []
seen = set()


def visit(u):
    seen.add(u)
    order.append(u)
    for v, _ in g[u]:
        if v not in seen:
            visit(v)


visit(start)
print(order)`,
  bfs: `from collections import deque

d = {start: 0}
queue = deque([start])
while queue:
    u = queue.popleft()
    for v, _ in g[u]:
        if v not in d:
            d[v] = d[u] + 1
            queue.append(v)
print(d[target])`,
  zeroOne: `from collections import deque

d = {v: float("inf") for v in g}
d[start] = 0
queue = deque([start])
seen = set()
while queue:
    u = queue.popleft()
    if u in seen:
        continue
    seen.add(u)
    for v, w in g[u]:
        if d[v] > d[u] + w:
            d[v] = d[u] + w
            if w == 0:
                queue.appendleft(v)
            else:
                queue.append(v)
print(d[target])`,
  dijkstra: `d = {v: float("inf") for v in g}
d[start] = 0
seen = set()
for _ in g:
    u = min((v for v in g if v not in seen), key=d.get)
    seen.add(u)
    for v, w in g[u]:
        d[v] = min(d[v], d[u] + w)
print(d[target])`,
  kruskal: `parent = {v: v for v in vertices}


def root(v):
    if v != parent[v]:
        parent[v] = root(parent[v])
    return parent[v]


total = 0
for u, v, w in sorted(edges, key=lambda e: e[2]):
    a, b = root(u), root(v)
    if a != b:
        total += w
        parent[a] = b
print(total)`,
  prim: `seen = {start}
total = 0
while len(seen) < len(vertices):
    candidates = (e for e in edges if (e[0] in seen) != (e[1] in seen))
    u, v, w = min(candidates, key=lambda e: e[2])
    seen.update([u, v])
    total += w
print(total)`,
}
import { nameOf, shortest, mst } from './graphs.js'
import { needsTarget } from './arrays.js'
export function pythonSource(type, { values, target, n, start, end }, frame) {
  let prefix = ''
  if (frame.edges) {
    const nodes = Array.from({ length: n }, (_, i) => nameOf(i))
    prefix = 'vertices = "' + nodes.join('') + '"\n'
    prefix +=
      'edges = [\n' +
      frame.edges
        .map(
          ({ u, v, w }) =>
            '    ("' + nameOf(u) + '", "' + nameOf(v) + '", ' + w + '),',
        )
        .join('\n') +
      '\n]\n'
    if (type !== 'kruskal') prefix += 'start = "' + nameOf(start) + '"\n'
    if (shortest.includes(type)) prefix += 'target = "' + nameOf(end) + '"\n'
    if (!mst.includes(type))
      prefix += `
g = {v: [] for v in vertices}
for u, v, w in edges:
    g[u].append((v, w))
    g[v].append((u, w))
for row in g.values():
    row.sort()
`
  } else if (type === 'sieve') prefix = 'n = ' + n + '\n'
  else {
    prefix = 'a = [' + values.join(', ') + ']\n'
    if (needsTarget(type)) prefix += 'x = ' + target + '\n'
  }
  return prefix + '\n' + algorithms[type]
}
