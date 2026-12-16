import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spawnSync } from 'node:child_process'
import {
  catalog,
  defaults,
  sorting,
  graphs,
  options,
} from '../src/sim/catalog.js'
import { sortingTrace } from '../src/sim/sorting.js'
import { graphTrace, graphInput, nameOf } from '../src/sim/graphs.js'
import {
  arrayTrace,
  sieveTrace,
  parseSequence,
  ascending,
} from '../src/sim/arrays.js'
import { pythonSource } from '../src/sim/python.js'

const pythonCases = []
function checkProgram(type, data, frames) {
  const result = frames.at(-1).result
  const expected = type === 'dfs' ? result.map(nameOf) : result
  const code = pythonSource(type, data, frames[0])
  pythonCases.push({ code, type, expected })
}

test('Every mode is reachable', () => {
  const modes = new Set(Object.values(defaults).flatMap(options))
  assert.deepEqual(modes, new Set(Object.keys(catalog)))
})
test('Custom array validation', () => {
  assert.deepEqual(parseSequence('0  2, 2;99'), [0, 2, 2, 99])
  for (const bad of [
    '1',
    '1.2 3',
    '2, -1',
    '1 100',
    '77 hello',
    '',
    Array(65).fill(2).join(' '),
  ]) {
    assert.throws(() => parseSequence(bad))
  }
})
test('Eight sorts preserve identities and produce ascending output', () => {
  const tests = [
    [0, 0],
    [1, 0],
    [9, 9, 9],
    [1, 2, 3, 4],
    [3, 1, 2, 9, 0, 5],
    [0, 1, 99, 10, 99, 10, 6, 2],
    Array.from({ length: 64 }, (_, i) => 63 - i),
  ]
  for (let size = 2; size <= 20; size++)
    tests.push(Array.from({ length: size }, (_, i) => (size + i * i * 7) % 21))
  for (const values of tests) {
    const expected = [...values].sort(ascending)
    for (const type of sorting) {
      const frames = sortingTrace(type, values)
      assert.deepEqual(frames.at(-1).result, expected, type)
      checkProgram(type, { values }, frames)
      assert.deepEqual(
        frames[0].order.map((i) => values[i]),
        values,
      )
      for (const frame of frames) {
        assert.equal(frame.order.length, values.length)
        assert.equal(new Set(frame.order).size, values.length)
        assert.ok(frame.order.every((i) => i >= 0 && i < values.length))
        assert.ok(
          frame.done.every((i) => values[frame.order[i]] === expected[i]),
        )
        assert.ok(frame.text && !/undefined|NaN/.test(frame.text))
      }
      if (
        ['merge', 'insertion', 'bubble', 'counting', 'radix'].includes(type)
      ) {
        assert.deepEqual(
          frames.at(-1).order,
          values.map((_, i) => i).sort((i, j) => values[i] - values[j]),
        )
      }
    }
  }
})
test('Array and sieve outputs', () => {
  for (const values of [
    [0, 0],
    [9, 1, 5, 2, 7, 7, 9],
    [3, 2, 1, 0],
    [1, 2, 3, 4, 5],
  ]) {
    for (const type of ['lis', 'prefix', 'stack', 'queue']) {
      const frames = arrayTrace(type, values)
      checkProgram(type, { values }, frames)
      if (type === 'lis') {
        const dp = []
        for (const [i, v] of values.entries())
          dp.push(1 + Math.max(0, ...dp.filter((_, j) => values[j] < v)))
        assert.equal(frames.at(-1).result, Math.max(...dp))
      }
    }
    const a = [...values].sort(ascending)
    for (const target of [0, 1, 3, 5, 6, 9, 11, 20, 99]) {
      const binary = arrayTrace('binary', a, target)
      assert.equal(binary.at(-1).result, a.indexOf(target))
      const two = arrayTrace('two', a, target)
      const pair = two.at(-1).result
      if (pair) assert.equal(a[pair[0]] + a[pair[1]], target)
      else assert.ok(!a.some((v, i) => a.slice(i + 1).includes(target - v)))
      for (const [type, frames] of [
        ['binary', binary],
        ['two', two],
      ])
        checkProgram(type, { values: a, target }, frames)
    }
  }
  for (const n of [2, 3, 8, 30, 100]) {
    const frames = sieveTrace(n)
    assert.deepEqual(
      frames.at(-1).result,
      Array.from({ length: n }, (_, i) => i + 1).filter((x) => {
        if (x < 2) return false
        for (let i = 2; i * i <= x; i++) if (!(x % i)) return false
        return true
      }),
    )
    checkProgram('sieve', { n }, frames)
  }
})
test('Shortest paths agree with Floyd-Warshall, MST weights agree, DFS visits every vertex', () => {
  for (let n = 4; n <= 10; n++) {
    for (const start of [0, 1, n - 1]) {
      const input = graphInput(n, start > 0)
      const end = (start + 2) % n
      const results = {}
      for (const type of graphs) {
        const frames = graphTrace(type, n, input, start, end)
        const last = frames.at(-1)
        results[type] = last.result
        if (type === 'dfs') assert.equal(new Set(last.result).size, n)
        else if (type === 'kruskal' || type === 'prim')
          assert.equal(last.chosen.length, n - 1)
        else {
          const rows = Array.from({ length: n }, (_, i) =>
            Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)),
          )
          for (const { u, v, w } of last.edges) rows[u][v] = rows[v][u] = w
          for (let k = 0; k < n; k++)
            for (let i = 0; i < n; i++)
              for (let j = 0; j < n; j++)
                rows[i][j] = Math.min(rows[i][j], rows[i][k] + rows[k][j])
          assert.deepEqual(last.dist, rows[start])
          assert.equal(last.result, rows[start][end])
          assert.equal(
            last.chosen.reduce((sum, id) => sum + last.edges[id].w, 0),
            last.result,
          )
        }
        checkProgram(type, { n, start, end }, frames)
      }
      assert.equal(results.kruskal, results.prim)
    }
  }
})
test('Python Lab programs reproduce the final frames', () => {
  assert.equal(
    new Set(pythonCases.map((c) => c.type)).size,
    Object.keys(catalog).length,
  )
  const verify = `import sys,json,ast,io,contextlib
cases=json.load(sys.stdin)
for case in cases:
    with contextlib.redirect_stdout(io.StringIO()) as out:
        exec(case['code'],{})
    actual=ast.literal_eval(out.getvalue())
    assert actual==case['expected'],(case['type'], actual, case)
print(len(cases))
`
  const proc = spawnSync('python', ['-X', 'utf8', '-c', verify], {
    input: JSON.stringify(pythonCases),
    encoding: 'utf8',
  })
  assert.equal(proc.status, 0, proc.stderr)
  console.log(proc.stdout.trim() + ' Python runs verified')
})
