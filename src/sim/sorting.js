import { catalog } from './catalog.js'

// Positions refer to immutable element IDs. Even equal bars retain their identity.
// Each frame owns its display state so seeking never has to replay mutations.
export function sortingTrace(type, values) {
  const n = values.length
  const order = values.map((_, i) => i)
  const frames = [],
    fixed = new Set()
  const at = (i) => values[order[i]]
  let compares = 0,
    swaps = 0,
    writes = 0
  const show = (text, extra = {}) => {
    frames.push({
      order: order.slice(),
      done: [...fixed],
      text,
      compares,
      swaps,
      writes,
      ...extra,
    })
  }
  function compare(i, j, text, extra = {}) {
    compares++
    show(text, { active: [i, j], ...extra })
  }
  function swap(i, j, extra = {}) {
    if (i === j) return
    const text =
      'Đổi chỗ ' + at(i) + ' và ' + at(j) + ' ở vị trí ' + i + ' và ' + j + '.'
    ;[order[i], order[j]] = [order[j], order[i]]
    swaps++
    show(text, { moved: [i, j], ...extra })
  }
  const range = (lo, hi) => Array.from({ length: hi - lo }, (_, i) => lo + i)
  const numbers = (ids) => ids.map((i) => values[i])
  show(catalog[type][2])
  function bubble() {
    for (let end = n - 1; end > 0; end--) {
      let changed = false
      for (let i = 0; i < end; i++) {
        const wrong = at(i) > at(i + 1)
        compare(
          i,
          i + 1,
          at(i) +
            (wrong ? ' > ' : ' ≤ ') +
            at(i + 1) +
            (wrong ? ' nên cần đổi chỗ.' : ' nên giữ nguyên thứ tự.'),
        )
        if (wrong) {
          swap(i, i + 1)
          changed = true
        }
      }
      if (!changed) break
      fixed.add(end)
      show(
        at(end) +
          ' đã ở đúng vị trí. Lượt tiếp theo chỉ xét ' +
          end +
          ' phần tử đầu.',
      )
    }
  }
  function selection() {
    for (let i = 0; i < n - 1; i++) {
      let min = i
      for (let j = i + 1; j < n; j++) {
        const prev = min
        if (at(j) < at(min)) min = j
        compare(
          prev,
          j,
          'So sánh ' +
            at(prev) +
            ' với ' +
            at(j) +
            '. Giá trị nhỏ nhất đến lúc này là ' +
            at(min) +
            '.',
          { keyIndex: min },
        )
      }
      swap(i, min)
      fixed.add(i)
      show(
        'Đặt số nhỏ nhất của đoạn còn lại là ' +
          at(i) +
          ' vào vị trí ' +
          i +
          '.',
      )
    }
  }
  function insertion() {
    for (let i = 1; i < n; i++) {
      let j = i
      while (j > 0) {
        const move = at(j) < at(j - 1)
        compare(
          j - 1,
          j,
          at(j) +
            (move
              ? ' nhỏ hơn ' + at(j - 1) + ', dịch sang trái một vị trí.'
              : ' đã nằm sau ' + at(j - 1) + ' theo đúng thứ tự.'),
          { keyIndex: j, range: [0, i] },
        )
        if (!move) break
        swap(j - 1, j, { range: [0, i] })
        j--
      }
      show(
        'Chèn xong ' +
          at(j) +
          '. ' +
          (i + 1) +
          ' số đầu đã có thứ tự tăng dần.',
        { keyIndex: j, range: [0, i] },
      )
    }
  }
  function quick(lo, hi) {
    if (lo > hi) return
    if (lo === hi) {
      fixed.add(lo)
      return
    }
    const pivot = at(hi)
    let i = lo
    const params = { range: [lo, hi], keyIndex: hi }
    show(
      'Xét đoạn [' +
        lo +
        ', ' +
        hi +
        ']. Chọn ' +
        pivot +
        ' ở cuối đoạn làm chốt.',
      params,
    )
    for (let j = lo; j < hi; j++) {
      const smaller = at(j) < pivot
      compare(
        j,
        hi,
        at(j) +
          (smaller ? ' < ' : ' ≥ ') +
          pivot +
          (smaller
            ? '. Đưa vào nhóm nhỏ hơn chốt ở vị trí ' + i + '.'
            : '. Giữ trong nhóm lớn hơn hoặc bằng chốt.'),
        params,
      )
      if (smaller) {
        swap(i, j, params)
        i++
      }
    }
    swap(i, hi, { range: [lo, hi] })
    fixed.add(i)
    show(
      'Chốt ' +
        pivot +
        ' cố định ở vị trí ' +
        i +
        '. Tiếp tục với hai đoạn con.',
    )
    quick(lo, i - 1)
    quick(i + 1, hi)
  }
  function merge(lo, hi) {
    if (lo >= hi) return
    const mid = (lo + hi) >> 1
    const params = { range: [lo, hi], split: mid }
    show(
      'Chia đoạn [' +
        lo +
        ', ' +
        hi +
        '] thành hai nửa ở sau vị trí ' +
        mid +
        '.',
      params,
    )
    merge(lo, mid)
    merge(mid + 1, hi)
    const buffer = []
    let i = lo,
      j = mid + 1
    while (i <= mid || j <= hi) {
      const l = i,
        r = j
      const both = l <= mid && r <= hi
      if (both) compares++
      const left = r > hi || (l <= mid && at(l) <= at(r))
      const chosen = left ? i++ : j++
      buffer.push(order[chosen])
      const reason = both
        ? 'So sánh ' + at(l) + ' với ' + at(r) + '. '
        : 'Một nửa đã hết. '
      show(
        reason +
          'Lấy ' +
          at(chosen) +
          ' từ nửa ' +
          (left ? 'trái' : 'phải') +
          ' vào bộ đệm.',
        {
          ...params,
          active: both ? [l, r] : [chosen],
          keyIndex: chosen,
          aux: 'Bộ đệm',
          items: numbers(buffer),
        },
      )
    }
    order.splice(lo, buffer.length, ...buffer)
    writes += buffer.length
    show(
      'Ghi ' +
        buffer.length +
        ' phần tử đã trộn vào đoạn [' +
        lo +
        ', ' +
        hi +
        '].',
      { moved: range(lo, hi + 1), range: [lo, hi] },
    )
  }
  function sift(i, size) {
    while (2 * i + 1 < size) {
      let largest = i
      for (
        let child = 2 * i + 1;
        child <= Math.min(2 * i + 2, size - 1);
        child++
      ) {
        const k = largest
        if (at(child) > at(k)) largest = child
        compare(
          k,
          child,
          'Xét nút ' +
            i +
            ' và các con. Giá trị lớn nhất đang xét là ' +
            at(largest) +
            '.',
          { keyIndex: largest },
        )
      }
      if (largest === i) break
      swap(i, largest)
      i = largest
    }
  }
  function heap() {
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) sift(i, n)
    for (let end = n - 1; end > 0; end--) {
      show(
        'Gốc ' +
          at(0) +
          ' là giá trị lớn nhất còn lại. Chuyển nó đến cuối heap.',
        { keyIndex: 0, active: [end] },
      )
      swap(0, end)
      fixed.add(end)
      sift(0, end)
    }
  }
  function distribute(place) {
    const radix = type === 'radix'
    const aux = radix ? 'Hàng ' + (place === 1 ? 'đơn vị' : 'chục') : 'Tần suất'
    const bins = Array.from(
      { length: radix ? 10 : Math.max(...values) + 1 },
      () => [],
    )
    function counts() {
      return bins.flatMap((b, i) =>
        b.length || radix ? [i + ' × ' + b.length] : [],
      )
    }
    for (let i = 0; i < n; i++) {
      const k = radix ? Math.floor(at(i) / place) % 10 : at(i)
      bins[k].push(order[i])
      show(
        radix
          ? 'Đọc ' +
              at(i) +
              ', đưa vào nhóm chữ số ' +
              k +
              ' ở ' +
              aux.toLowerCase() +
              '.'
          : 'Gặp ' + k + '. Số lần xuất hiện tăng lên ' + bins[k].length + '.',
        {
          active: [i],
          aux,
          items: counts(),
          bucket: k,
          focus: counts().findIndex((s) => s.startsWith(k + ' × ')),
        },
      )
    }
    const out = bins.flat()
    // Place each ID once, sliding the unplaced suffix to keep the bars a permutation.
    out.forEach((id, i) => {
      const from = order.indexOf(id, i)
      order.splice(from, 1)
      order.splice(i, 0, id)
      writes++
      if (!radix) fixed.add(i)
      show(
        'Ghi ' +
          at(i) +
          ' vào vị trí ' +
          i +
          (radix
            ? ' theo thứ tự nhóm chữ số.'
            : ' theo thứ tự giá trị tăng dần.'),
        { moved: [i], aux: 'Đã ghi', items: numbers(out.slice(0, i + 1)) },
      )
    })
  }
  const run = {
    bubble,
    selection,
    insertion,
    quick: () => quick(0, n - 1),
    merge: () => merge(0, n - 1),
    heap,
    counting: () => distribute(1),
    radix: () => {
      distribute(1)
      if (Math.max(...values) >= 10) distribute(10)
    },
  }
  run[type]()
  show(
    'Đã sắp xếp ' +
      n +
      ' phần tử theo thứ tự tăng dần. Số nhỏ nhất là ' +
      at(0) +
      ', lớn nhất là ' +
      at(n - 1) +
      '.',
    { done: range(0, n), result: numbers(order) },
  )
  return frames
}
