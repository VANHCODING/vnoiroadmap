import { catalog } from './catalog.js'
export const ascending = (a, b) => a - b
export const needsTarget = (id) => id === 'two' || id === 'binary'
export const initialValues = [41, 19, 64, 32, 88, 55, 13, 73, 26, 95, 47, 79]
export function generate(n, mode = 'random') {
  const unique = Array.from({ length: 95 }, (_, i) => i + 5)
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (unique.length - i))
    ;[unique[i], unique[j]] = [unique[j], unique[i]]
  }
  const values = unique.slice(0, n)
  if (mode === 'repeat') return values.map((x) => 10 + 20 * (x % 5))
  if (mode === 'random') return values
  values.sort(ascending)
  if (mode === 'reverse') values.reverse()
  if (mode === 'almost') {
    const i = Math.floor(n / 3),
      j = Math.min(n - 1, i + Math.ceil(n / 5))
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}
export function parseSequence(s) {
  const parts = s.trim().split(/[\s,;]+/)
  if (!parts.every((x) => /^\d+$/.test(x) && Number(x) <= 99))
    throw Error(
      'Chỉ nhập số nguyên từ 0 đến 99, cách nhau bằng dấu phẩy hoặc khoảng trắng.',
    )
  if (parts.length < 2 || parts.length > 64) throw Error('Cần từ 2 đến 64 số.')
  return parts.map(Number)
}
export function arrayTrace(type, a, target) {
  const n = a.length
  const frames = []
  const add = (text, extra = {}) => frames.push({ text, ...extra })
  const indexes = a.map((_, i) => i)
  add(catalog[type][2])
  if (type === 'binary') {
    let l = 0,
      r = n
    while (l < r) {
      const mid = (l + r) >> 1
      const smaller = a[mid] < target
      add(
        'Giữa đoạn là a[' +
          mid +
          '] = ' +
          a[mid] +
          (smaller ? ' < ' : ' ≥ ') +
          target +
          (smaller
            ? '. Bỏ từ đầu đoạn đến giữa.'
            : '. Giữ vị trí này làm cận phải, tìm tiếp bên trái.'),
        { range: [l, r - 1], active: [l, r - 1], keyIndex: mid },
      )
      if (smaller) l = mid + 1
      else r = mid
    }
    const found = l < n && a[l] === target
    add(
      found
        ? 'Tìm thấy ' + target + ' lần đầu ở chỉ số ' + l + '.'
        : 'Không có ' + target + ' trong dãy. Vị trí chèn là ' + l + '.',
      { done: found ? [l] : [], result: found ? l : -1, range: [l, l] },
    )
  } else if (type === 'two') {
    let l = 0,
      r = n - 1
    while (l < r) {
      const sum = a[l] + a[r]
      const eq = a[l] + ' + ' + a[r] + ' = ' + sum
      if (sum === target) {
        add(eq + '. Hai chỉ số cần tìm là ' + l + ' và ' + r + '.', {
          done: [l, r],
          result: [l, r],
          range: [l, r],
        })
        return frames
      }
      add(
        eq +
          (sum < target
            ? ' < ' + target + '. Dịch con trỏ trái sang phải để tăng tổng.'
            : ' > ' + target + '. Dịch con trỏ phải sang trái để giảm tổng.'),
        { active: [l, r], range: [l, r] },
      )
      if (sum < target) l++
      else r--
    }
    add('Hai con trỏ gặp nhau. Không có cặp nào có tổng bằng ' + target + '.', {
      result: null,
    })
  } else if (type === 'lis') {
    const tails = [],
      previous = []
    for (const [i, x] of a.entries()) {
      let l = 0,
        r = tails.length
      while (l < r) {
        const mid = (l + r) >> 1
        add(
          'Tìm chỗ chèn ' +
            x +
            '. So sánh với đuôi ' +
            a[tails[mid]] +
            ' của dãy dài ' +
            (mid + 1) +
            '.',
          {
            active: [i, tails[mid]],
            aux: 'Đuôi nhỏ nhất',
            items: tails.map((t) => a[t]),
            focus: mid,
          },
        )
        if (a[tails[mid]] < x) l = mid + 1
        else r = mid
      }
      previous[i] = tails[l - 1] ?? -1
      tails[l] = i
      add('Đặt ' + x + ' làm đuôi nhỏ nhất của dãy tăng dài ' + (l + 1) + '.', {
        keyIndex: i,
        aux: 'Đuôi nhỏ nhất',
        items: tails.map((t) => a[t]),
        focus: l,
      })
    }
    const done = []
    for (let i = tails.at(-1); i !== -1; i = previous[i]) done.unshift(i)
    add(
      'Truy vết được một dãy con tăng dài nhất gồm ' +
        done.length +
        ' phần tử.',
      {
        done,
        aux: 'Dãy con',
        items: done.map((i) => a[i]),
        result: done.length,
      },
    )
  } else if (type === 'prefix') {
    const sums = [0]
    for (let i = 0; i < n; i++) {
      sums.push(sums[i] + a[i])
      add(
        'Tổng của ' +
          (i + 1) +
          ' số đầu bằng ' +
          sums[i] +
          ' + ' +
          a[i] +
          ' = ' +
          sums[i + 1] +
          '.',
        {
          active: [i],
          done: indexes.slice(0, i),
          aux: 'Tổng tiền tố',
          items: [...sums],
        },
      )
    }
    add(
      'Tổng cả dãy là ' +
        sums[n] +
        '. Trừ hai tổng tiền tố để tính tổng của một đoạn bất kỳ.',
      { done: indexes, aux: 'Tổng tiền tố', items: sums, result: sums },
    )
  } else if (type === 'stack' || type === 'queue') {
    const stack = type === 'stack',
      aux = stack ? 'Đáy → đỉnh' : 'Đầu → cuối'
    const live = [],
      output = []
    for (const i of indexes) {
      live.push(i)
      add(
        'Thêm ' +
          a[i] +
          ' vào ' +
          (stack ? 'đỉnh ngăn xếp.' : 'cuối hàng đợi.'),
        { active: [i], aux, items: live.map((k) => a[k]), range: [0, i] },
      )
    }
    while (live.length) {
      const i = stack ? live.pop() : live.shift()
      output.push(i)
      add(
        'Lấy ' +
          a[i] +
          ' từ ' +
          (stack ? 'đỉnh ngăn xếp.' : 'đầu hàng đợi.') +
          ' Còn ' +
          live.length +
          ' phần tử.',
        { moved: [i], done: [...output], aux, items: live.map((k) => a[k]) },
      )
    }
    add(
      stack
        ? 'Thứ tự lấy ra ngược với thứ tự thêm vào.'
        : 'Thứ tự lấy ra giống thứ tự thêm vào.',
      {
        done: indexes,
        aux: 'Kết quả',
        items: output.map((i) => a[i]),
        result: output.map((i) => a[i]),
      },
    )
  }
  return frames
}

export function sieveTrace(n) {
  const excluded = new Set([1]),
    primes = [],
    frames = []
  const add = (text, extra = {}) =>
    frames.push({ text, excluded: [...excluded], done: [...primes], ...extra })
  add('Số 1 không phải số nguyên tố. Bắt đầu xét từ 2.')
  for (let p = 2; p * p <= n; p++) {
    if (excluded.has(p)) continue
    primes.push(p)
    add(
      p +
        ' là số nguyên tố. Gạch các bội chưa bị loại từ ' +
        p +
        '² = ' +
        p * p +
        '.',
      { keyIndex: p },
    )
    for (let x = p * p; x <= n; x += p) {
      if (excluded.has(x)) continue
      excluded.add(x)
      add('Loại ' + x + ' vì ' + x + ' = ' + p + ' × ' + x / p + '.', {
        keyIndex: p,
        active: [x],
      })
    }
  }
  const result = Array.from({ length: n }, (_, i) => i + 1).filter(
    (x) => !excluded.has(x),
  )
  add(
    'Còn ' +
      result.length +
      ' số nguyên tố từ 1 đến ' +
      n +
      '. Mọi hợp số đều có một ước nguyên tố không vượt quá √' +
      n +
      '.',
    { done: result, result },
  )
  return frames
}
