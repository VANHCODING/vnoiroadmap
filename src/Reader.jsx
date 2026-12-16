import React, { useEffect, useState, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  ChartColumnIncreasing,
  CodeXml,
  List,
  RotateCw,
} from 'lucide-react'
import DOMPurify from 'dompurify'
import { Level, Save } from './Controls'
import { sections, lessons, origin, source, url, two } from './model'
import { Snippet } from './Lab'
import guides from './guides'
import files, { loadLibrary } from './library'
import { readWiki } from './wiki'
import { catalog, defaults, options, simUrl } from './sim/catalog'
const Visualizer = React.lazy(() => import('./sim/Visualizer'))
const TraceViewer = React.lazy(() => import('./sim/TraceViewer'))
import 'katex/dist/katex.min.css'
import './reader.css'

// Zero-based positions in each Wiki article, including its input/output blocks.
// A few locations share a runnable implementation from another chapter.
const primarySlots = {
  '02-03': -1,
  '05-01': -1,
  '02-05': 4,
  '04-02': 6,
  '04-03': 4,
  '04-04': 3,
  '06-01': 1,
  '06-02': 2,
  '06-03': 0,
  '06-05': 4,
  '06-06': 3,
  '06-08': 9,
  '07-02': 1,
  '07-06': 5,
  '09-05': 3,
  '09-07': 14,
  '09-08': 4,
  '10-02': -1,
  '10-03': 4,
  '11-01': 1,
  '11-05': 13,
  '12-01': 2,
  '13-02': 2,
  '13-05': 1,
  '14-02': 7,
  '15-05': 2,
  '17-01': 8,
  '22-02': 2,
  '22-05': 2,
  '24-02': 1,
  '25-02': 1,
  '26-01': 3,
}
const shared = {
  '02-02': { 6: '04-03' },
  '03-02': { 5: '17-02' },
  '03-04': { 1: '03-01_3' },
  '03-05': { 2: '24-05' },
  '04-01': { 19: '20-04' },
  '06-03': { 2: '06-06_0' },
  '06-04': { 1: '06-03_0' },
  '06-08': { 10: '26-01_0' },
  '07-02': { 6: '09-04' },
  '10-04': { 3: '10-01_5', 8: '10-02' },
  '11-03': { 5: '07-06' },
  '11-04': { 1: '07-06', 2: '12-02' },
  '16-01': { 7: '16-02' },
  '17-01': { 2: '17-02', 4: '03-03_2' },
  '17-02': { 3: '03-02_3', 4: '06-01_3' },
  '22-04': { 0: '12-02' },
  '22-07': { 1: '11-03' },
  '25-01': { 1: '13-02' },
  '26-03': { 1: '06-06_5' },
}
function examples(lesson) {
  const raw = files['../examples/' + lesson.id + '.py']
  const [, summary, code] = raw.trim().match(/^"""([\s\S]*?)"""\s*([\s\S]*)$/)
  return {
    title: lesson.title,
    summary,
    code,
    id: lesson.id,
    stem: lesson.id,
    slot: primarySlots[lesson.id],
  }
}
function relatedSamples(lesson) {
  const family = lesson.path
    ? lessons.filter((l) => l.path === lesson.path).map(examples)
    : [examples(lesson)]
  const key = family[0].id
  const secondary = (id, slot) => {
    const [, description, code] = files['../examples/' + id + '.py']
      .trim()
      .match(/^"""([\s\S]*?)"""\s*([\s\S]*)$/)
    return {
      title: lessons.find((l) => l.id === id)?.title || description,
      code,
      stem: id,
      summary: description,
      slot,
    }
  }
  const variants = Object.keys(files)
    .filter((name) => family.some(({ id }) => name.includes('/' + id + '_')))
    .map((name) => {
      const stem = name.split('/').pop().slice(0, -3)
      return secondary(stem, Number(stem.split('_')[1]))
    })
  const cross = Object.entries(shared[key] || {}).map(([slot, id]) =>
    secondary(id, Number(slot)),
  )
  return [...family, ...variants, ...cross].sort(
    (a, b) => (a.slot || 0) - (b.slot || 0),
  )
}

function prepare(body, { path, chapter, title }, samples) {
  const root = document.createElement('div')
  root.innerHTML = DOMPurify.sanitize(body, {
    FORBID_TAGS: [
      'style',
      'form',
      'input',
      'button',
      'video',
      'audio',
      'iframe',
      'object',
      'embed',
      'link',
      'script',
    ],
    FORBID_ATTR: ['srcset', 'name', 'target'],
  })
  root.querySelectorAll('.toc-anchor').forEach((a) => a.remove())
  root.querySelectorAll('[style]').forEach((el) => {
    if (
      !el.closest('.katex') ||
      /url|position|expression|@/i.test(el.getAttribute('style'))
    )
      el.removeAttribute('style')
  })
  const first = root.querySelector('h1')
  if (
    first &&
    root.querySelectorAll('h1').length === 1 &&
    (first.textContent.trim() === title ||
      first.textContent.trim() ===
        root.firstElementChild?.firstElementChild?.textContent.trim())
  )
    first.remove()
  const targets = [],
    shortcuts = [],
    headings = []

  const blocks = [...root.querySelectorAll('pre')]
  const program = blocks.filter((pre) => {
    const lang = pre.querySelector('code')?.className || ''
    return (
      !lang.includes('language-text') &&
      (lang.includes('language-') ||
        path.endsWith('dynamic-programming') ||
        /#include|std::|\b(?:int|long long|void)\s+\w+|cin\s*>>|cout\s*<</.test(
          pre.textContent,
        ))
    )
  })
  for (const sample of samples) {
    const place = sample.slot >= 90 ? null : blocks[sample.slot] || program[0]
    const node = document.createElement('div')
    node.className = 'inlineSample'
    if (place && sample.slot !== -1) place.before(node)
    else root.append(node)
    const algorithm = chapter === 4 && slotSort[sample.slot ?? 0]
    // Keep the simulation accessible even when the code listing is collapsed.
    const anchor = node.closest('details') || node
    const shortcut = document.createElement('div')
    anchor.before(shortcut)
    shortcuts.push({ shortcut, algorithm, stem: sample.stem })
    targets.push({ node, ...sample })
  }
  program.forEach((pre) => pre.remove())
  for (const h of root.querySelectorAll('h1,h2,h3,h4,h5')) {
    if (
      h.childElementCount === 0 &&
      /(?:code|mã|cài đặt).*C\+\+/i.test(h.textContent)
    )
      h.textContent = h.textContent.replace(/C\+\+/g, 'Python')
    // Omit a now-empty implementation heading if its listing was merged.
    if (
      /^(cài đặt|code mẫu|mã nguồn)[:.]?$/i.test(h.textContent.trim()) &&
      (!h.nextElementSibling || /^H[1-5]$/.test(h.nextElementSibling.tagName))
    )
      h.remove()
  }
  for (const h of root.querySelectorAll('h1,h2,h3,h4')) {
    const id = h.id || 'part-' + headings.length
    h.id = 'wiki-' + id
    h.tagName === 'H1' && h.classList.add('minor')
    const label = h.cloneNode(true)
    label.querySelectorAll('.katex-html').forEach((el) => el.remove())
    headings.push({
      label: label.textContent.trim(),
      id: h.id,
      major: h.tagName === 'H2' || h.tagName === 'H1',
    })
  }
  for (const img of root.querySelectorAll('img')) {
    try {
      const src = new URL(img.getAttribute('src'), origin + path)
      if (!['https:', 'http:'].includes(src.protocol)) throw Error()
      img.src = src.href
      img.loading = 'lazy'
      img.referrerPolicy = 'no-referrer'
    } catch {
      img.remove()
    }
  }
  for (const link of root.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href')
    if (href.startsWith('#')) {
      link.addEventListener('click', (e) => {
        e.preventDefault()
        document
          .getElementById('wiki-' + decodeURIComponent(href.slice(1)))
          ?.scrollIntoView()
      })
      continue
    }
    try {
      const target = new URL(href, origin + path)
      if (!['https:', 'http:'].includes(target.protocol)) throw Error()
      const local = lessons.find(
        (l) =>
          l.path &&
          target.host === 'wiki.vnoi.info' &&
          l.path.toLowerCase().replace(/^vi\//, '') ===
            target.pathname.slice(1).toLowerCase().replace(/^vi\//, ''),
      )
      if (local && !target.hash) link.href = url(local)
      else {
        link.href = target.href
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
      }
    } catch {
      link.removeAttribute('href')
    }
  }
  return {
    root,
    targets,
    shortcuts,
    headings: headings.some((h) => h.major)
      ? headings.filter((h) => h.major)
      : headings,
  }
}

const slotSort = {
  0: 'selection',
  1: 'bubble',
  2: 'insertion',
  3: 'counting',
  4: 'merge',
  5: 'heap',
  6: 'quick',
  8: 'radix',
}

function Wiki({ data, openLab, lesson }) {
  const container = useRef()
  useEffect(() => {
    container.current.replaceChildren(data.root)
  }, [data])
  return (
    <>
      <div className="wiki" ref={container} />
      {data.shortcuts.map(({ shortcut, algorithm, stem }, i) =>
        createPortal(
          <a
            href={simUrl(lesson.id, algorithm || 'py-' + stem)}
            className="sim-inline"
          >
            <ChartColumnIncreasing size={16} />
            {algorithm
              ? 'Mô phỏng ' + catalog[algorithm][0]
              : 'Mô phỏng ví dụ Python'}
          </a>,
          shortcut,
          'link-' + i,
        ),
      )}
      {data.targets.map(({ node, title, code, id }, i) =>
        createPortal(
          <section id={id ? 'example-' + id : undefined}>
            <h4>{title}</h4>
            <Snippet {...{ code, title, openLab }} />
          </section>,
          node,
          i,
        ),
      )}
    </>
  )
}

export default function Reader(props) {
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    if (status !== 'loading') return
    let live = true
    loadLibrary().then(
      () => {
        if (live) setStatus('ready')
      },
      () => {
        if (live) setStatus('failed')
      },
    )
    return () => {
      live = false
    }
  }, [status])
  if (status === 'failed')
    return (
      <div className="issue">
        Không tải được dữ liệu. Kiểm tra tệp lessons.json ở thư mục gốc.
        <button className="secondary" onClick={() => setStatus('loading')}>
          Thử lại
        </button>
      </div>
    )
  if (status !== 'ready') return <p className="loading">Đang mở bài học…</p>
  return <LessonReader {...props} />
}

function LessonReader({ route, lesson: l, saved, done, toggle, openLab }) {
  const index = lessons.indexOf(l),
    previous = lessons[index - 1],
    next = lessons[index + 1]
  const [attempt, retry] = useState(0)
  const [data, setData] = useState(null)
  const samples = useMemo(() => relatedSamples(l), [l])
  const sample = samples.find((x) => x.id === l.id)
  const [choice, select] = useState(() => samples.indexOf(sample))
  const current = samples[choice] || sample
  const guide = guides[l.id],
    isDone = done.includes(l.id)
  const [, , , tab, request] = route.split('/')
  const onlyCode = tab === 'python'
  const simulation = defaults[l.id]
  const playing = tab === 'mo-phong'
  const list = useMemo(
    () =>
      [...new Map(samples.map((s) => [s.stem, s])).values()].sort(
        (a, b) =>
          Number(b.stem.startsWith(l.id)) - Number(a.stem.startsWith(l.id)) ||
          Number(b.stem === l.id) - Number(a.stem === l.id),
      ),
    [samples, l],
  )
  const requested = list.find((x) => 'py-' + x.stem === request)
  const preferred =
    l.id === '08-03' ? list.find((x) => x.stem === '08-03_90') : sample
  const traceSample = requested || (!simulation ? preferred : null)
  const [lastPlayer, remember] = useState(traceSample)
  const trace = playing ? traceSample : lastPlayer
  const initial =
    simulation && options(simulation).includes(request) ? request : simulation
  const [opened, setOpened] = useState(playing)
  useEffect(() => {
    if (playing) {
      setOpened(true)
      remember(traceSample)
    }
  }, [playing, traceSample])
  useEffect(() => {
    window.scrollTo(0, 0)
    if (!l.path || data || playing || onlyCode) return
    const ctrl = new AbortController()
    setData(null)
    readWiki(l.path, ctrl.signal)
      .then((body) => {
        if (!body) throw Error()
        setData(prepare(body, l, samples))
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setData(false)
      })
    return () => ctrl.abort()
  }, [l, attempt, samples, onlyCode, playing])
  function jump(id) {
    document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }
  const snippet = <Snippet {...sample} openLab={openLab} />
  const python = (
    <>
      {samples.length > 1 && (
        <label className="picker">
          Chọn ví dụ
          <select
            value={choice}
            onChange={(e) => select(Number(e.target.value))}
          >
            {samples.map((x, i) => (
              <option key={i} value={i}>
                {x.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <a className="sim-code-link" href={simUrl(l.id, 'py-' + current.stem)}>
        <ChartColumnIncreasing size={16} /> Mô phỏng ví dụ này{' '}
        <ArrowRight size={15} />
      </a>
      <Snippet {...current} openLab={openLab} />
    </>
  )
  return (
    <div className={playing ? 'reading simulation-open' : 'reading'}>
      <div className="crumb">
        <a href="#/">
          <ArrowLeft size={16} />
          Lộ trình
        </a>
        <ChevronRight size={14} />
        <span>
          Chương {two(l.chapter)} · {sections[l.chapter - 1].title}
        </span>
      </div>
      <div className="columns">
        <article className="panel article">
          <div className="between">
            <Level level={l.difficulty} />
            <Save lesson={l} saved={saved} toggle={toggle} />
          </div>
          <h1>{l.title}</h1>
          <p className="summary">{sample.summary}</p>
          <div className="reading-tools">
            <button
              className={!onlyCode && !playing ? 'selected' : ''}
              onClick={() => (location.hash = url(l))}
            >
              Bài giảng
            </button>
            <button
              className={playing ? 'selected' : ''}
              onClick={() =>
                (location.hash = simUrl(l.id, trace ? 'py-' + trace.stem : ''))
              }
            >
              <ChartColumnIncreasing size={17} />
              Mô phỏng
            </button>
            <button
              className={onlyCode ? 'selected' : ''}
              onClick={() => (location.hash = url(l) + '/python')}
            >
              <CodeXml size={17} />
              Ví dụ Python
            </button>
          </div>
          {(playing || opened) && (
            <React.Suspense
              fallback={
                playing ? <p className="loading">Đang mở mô phỏng…</p> : null
              }
            >
              {trace ? (
                <TraceViewer
                  key={trace.stem}
                  sample={trace}
                  samples={list}
                  lesson={l}
                  original={simulation}
                  active={playing}
                  openLab={openLab}
                />
              ) : (
                <Visualizer
                  key={initial}
                  initial={initial}
                  active={playing}
                  openLab={openLab}
                  pythonUrl={simUrl(l.id, 'py-' + sample.stem)}
                />
              )}
            </React.Suspense>
          )}
          {!playing && !onlyCode && (
            <a href={simUrl(l.id)} className="sim-invite">
              <span className="sim-mini" aria-hidden="true">
                {[55, 32, 78, 44, 93, 68, 29, 82].map((v, i) => (
                  <i key={i} style={{ height: v + '%' }} />
                ))}
              </span>
              <span>
                <strong>Mô phỏng từng bước</strong>
                <small>
                  {l.chapter === 4
                    ? 'Chạy 8 thuật toán trên cùng một dãy số'
                    : simulation
                      ? catalog[simulation][1] + ' với dữ liệu tùy chọn'
                      : list.length > 1
                        ? 'Xem từng bước của ' +
                          list.length +
                          ' ví dụ Python và thử dữ liệu riêng'
                        : 'Theo dõi dữ liệu thay đổi sau từng dòng Python'}
                </small>
              </span>
              <ArrowRight size={19} />
            </a>
          )}
          {playing ? null : onlyCode ? (
            python
          ) : guide ? (
            <div className="wiki">
              {guide.map(([title, ...parts], i) => (
                <React.Fragment key={title}>
                  <h2 id={'guide' + i}>{title}</h2>
                  {parts.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                  {i === 1 && snippet}
                </React.Fragment>
              ))}
            </div>
          ) : data ? (
            <Wiki data={data} openLab={openLab} lesson={l} />
          ) : data === null ? (
            <p className="loading">Đang tải bài giảng từ VNOI Wiki…</p>
          ) : (
            <>
              <div className="issue">
                Chưa tải được phần lý thuyết từ VNOI Wiki. Bạn vẫn có thể chạy
                ví dụ Python.
                <button
                  className="secondary"
                  onClick={() => retry(attempt + 1)}
                >
                  <RotateCw size={15} />
                  Thử lại
                </button>
              </div>
              {snippet}
            </>
          )}
          {playing ? (
            <p className="credit">
              Mở{' '}
              <button
                className="sim-theory"
                onClick={() => (location.hash = url(l))}
              >
                bài giảng
              </button>{' '}
              để đọc phần lý thuyết và xem bài tập.
            </p>
          ) : (
            <p className="credit">
              {guide ? 'Bài bổ sung cho lộ trình ' : 'Lý thuyết từ '}
              <a
                href={l.path ? origin + l.path : source}
                target="_blank"
                rel="noreferrer"
              >
                VNOI Wiki <ArrowUpRight size={14} />
              </a>
              .{' '}
              {guide
                ? ''
                : 'Bản Python gộp các đoạn cài đặt thành ví dụ theo chủ đề. '}
              {l.external && (
                <a target="_blank" rel="noreferrer" href={l.external}>
                  Tài liệu tham khảo gốc ↗
                </a>
              )}
            </p>
          )}
          <div className="finish">
            <button
              className={isDone ? 'secondary' : 'primary'}
              onClick={() => toggle('done', l.id)}
            >
              <Check size={17} />
              {isDone ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
            </button>
          </div>
          <div className="between next">
            {previous && (
              <a href={url(previous)}>
                <ArrowLeft size={16} />
                Bài trước
              </a>
            )}
            <a href={next ? url(next) : '#/'}>
              {next ? 'Bài tiếp theo' : 'Về lộ trình'}
              <ArrowRight size={16} />
            </a>
          </div>
        </article>
        <aside>
          <div className="panel lessonIndex">
            <h3>
              <List size={20} />
              {onlyCode ? 'Ví dụ Python' : 'Trong bài này'}
            </h3>
            <div>
              {onlyCode
                ? samples.map((x, i) => (
                    <button
                      key={i}
                      aria-pressed={choice === i}
                      onClick={() => select(i)}
                    >
                      {x.title}
                    </button>
                  ))
                : guide
                  ? guide.map(([t], i) => (
                      <button key={t} onClick={() => jump('guide' + i)}>
                        {t}
                      </button>
                    ))
                  : data?.headings?.map((h) => (
                      <button key={h.id} onClick={() => jump(h.id)}>
                        {h.label}
                      </button>
                    ))}
              <button
                className="lab-link"
                onClick={() => openLab(onlyCode ? current : sample)}
              >
                <CodeXml size={18} />
                Thử trong Python Lab
              </button>
            </div>
          </div>
          <a
            className="back"
            href={l.path ? origin + l.path : source}
            target="_blank"
            rel="noreferrer"
          >
            Xem trên VNOI Wiki <ArrowUpRight size={15} />
          </a>
        </aside>
      </div>
    </div>
  )
}
