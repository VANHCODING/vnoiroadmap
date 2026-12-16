import React, { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ChartColumnIncreasing,
  ArrowRight,
  Layers,
  BookOpen,
  Bookmark,
  Map,
  SquareTerminal,
  Search,
  Moon,
  Sun,
  Check,
  ChevronDown,
  ChevronRight,
  List,
  X,
  SlidersHorizontal,
  ArrowUpRight,
  CircleCheck,
  Download,
  Upload,
} from 'lucide-react'
import {
  lessons,
  sections,
  lessonById,
  levels,
  two,
  url,
  fold,
  source,
  read,
  save,
} from './model'
import { simUrl, matchesTopic } from './sim/catalog'
import { Level, Save } from './Controls'
import { Sprite, PythonIcon } from './Art'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import '@fontsource/be-vietnam-pro/800.css'
import './style.css'

const summit = new URL('./public/summit.png', document.baseURI)
document.documentElement.style.setProperty(
  '--summit-art',
  'url("' + summit.href + '")',
)

const Reader = lazy(() => import('./Reader'))
const Lab = lazy(() => import('./Lab'))
const navItems = [
  ['#/', Map, 'Lộ trình'],
  ['#/da-luu', Bookmark, 'Đã lưu'],
  ['#/python', SquareTerminal, 'Python Lab'],
]
const count = (s, done) => s.lessons.filter((l) => done.includes(l.id)).length
const empty = { done: [], saved: [], last: null }
function App() {
  const [route, setRoute] = useState(location.hash || '#/')
  const [progress, setProgress] = useState(() => read('progress', empty))
  const [dark, setDark] = useState(() => read('night', false))
  const [overlay, setOverlay] = useState(null)
  const [collapsed, collapse] = useState([])
  const [simOnly, setSimOnly] = useState(false)
  const [level, filter] = useState(0)
  const [active, setActive] = useState(1)
  const [notice, notify] = useState('')
  const lesson = lessonById(route.split('/')[2])
  const savedPage = route === '#/da-luu',
    labPage = route === '#/python'
  const { done, saved, last } = progress
  const update = (p) => setProgress((old) => ({ ...old, ...p }))
  const toggle = (key, id) =>
    update({
      [key]: progress[key].includes(id)
        ? progress[key].filter((v) => v !== id)
        : [...progress[key], id],
    })
  useEffect(() => {
    function navigate() {
      setRoute(location.hash || '#/')
      setOverlay(null)
      if (location.hash === '#/' && sessionStorage.getItem('roadY')) {
        const y = +sessionStorage.getItem('roadY')
        requestAnimationFrame(() => window.scrollTo(0, y))
      } else window.scrollTo(0, 0)
    }
    function keys(e) {
      if (e.key === 'Escape') setOverlay(null)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOverlay('search')
      }
    }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('keydown', keys)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('keydown', keys)
    }
  }, [])
  useEffect(() => {
    if (lesson) update({ last: lesson.id })
    document.title =
      (lesson?.title ||
        (savedPage
          ? 'Đã lưu'
          : labPage
            ? 'Python Lab'
            : 'Lộ trình tổng quát')) + ' · PyRoad'
    if (!lesson && !savedPage && !labPage) {
      function scroll() {
        const cards = [...document.querySelectorAll('.chapter')]
        const current =
          cards
            .filter(
              (c) => c.getBoundingClientRect().top < window.innerHeight * 0.38,
            )
            .pop() || cards[0]
        if (current) setActive(Number(current.dataset.n))
        sessionStorage.setItem('roadY', String(window.scrollY))
      }
      const frame = requestAnimationFrame(scroll)
      window.addEventListener('scroll', scroll, { passive: true })
      return () => {
        cancelAnimationFrame(frame)
        window.removeEventListener('scroll', scroll)
      }
    }
  }, [route, level, collapsed, simOnly])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    save('night', dark)
  }, [dark])
  useEffect(() => {
    if (!save('progress', progress))
      notify('Trình duyệt không cho phép lưu tiến độ.')
  }, [progress])
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => notify(''), 3300)
      return () => clearTimeout(t)
    }
  }, [notice])
  function jump(n) {
    filter(0)
    setSimOnly(false)
    collapse((c) => c.filter((x) => x !== n))
    setActive(n)
    setOverlay(null)
    requestAnimationFrame(() =>
      document
        .getElementById('chapter' + n)
        ?.scrollIntoView({ block: 'start' }),
    )
  }
  const props = { ...progress, toggle, notify }
  return (
    <>
      <header>
        <div className="shell top">
          <a
            className="brand"
            href="#/"
            onClick={() => {
              sessionStorage.removeItem('roadY')
              window.scrollTo(0, 0)
            }}
          >
            <img src="./public/logo.svg" alt="" width="35" height="35" />
            PyRoad
          </a>
          <nav>
            {navItems.map(([href, Icon, label]) => (
              <a
                key={label}
                href={href}
                className={
                  route === href || (lesson && href === '#/') ? 'active' : ''
                }
              >
                <Icon size={18} />
                {label}
              </a>
            ))}
          </nav>
          <div className="tools">
            <button
              className="search"
              aria-label="Tìm bài học"
              onClick={() => setOverlay('search')}
            >
              <Search size={17} />
              <span>Tìm bài học...</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              className="icon theme"
              title={dark ? 'Giao diện sáng' : 'Giao diện tối'}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              aria-label="Hồ sơ học tập"
              title="Hồ sơ học tập"
              className="avatar"
              onClick={() => setOverlay('profile')}
            />
          </div>
        </div>
      </header>
      <main className="shell">
        {lesson ? (
          <Suspense fallback={<p>Đang mở bài học…</p>}>
            <Reader
              route={route}
              key={lesson.id}
              lesson={lesson}
              {...props}
              openLab={(v) => setOverlay({ lab: v })}
            />
          </Suspense>
        ) : labPage ? (
          <Suspense fallback={<p>Đang mở Python Lab…</p>}>
            <Lab standalone notify={notify} />
          </Suspense>
        ) : savedPage ? (
          <section className="saved-page">
            <h1>Bài học đã lưu</h1>
            <p>{saved.length} bài học</p>
            {saved.length ? (
              sections
                .filter((s) => s.lessons.some((l) => saved.includes(l.id)))
                .map((s) => (
                  <Chapter
                    key={s.no}
                    s={s}
                    items={s.lessons.filter((l) => saved.includes(l.id))}
                    {...props}
                    closed={collapsed.includes(s.no)}
                    flip={() =>
                      collapse((c) =>
                        c.includes(s.no)
                          ? c.filter((n) => n !== s.no)
                          : [...c, s.no],
                      )
                    }
                  />
                ))
            ) : (
              <div className="panel empty">
                <Bookmark size={36} />
                <h2>Chưa có bài học nào được lưu</h2>
                <p>Nhấn biểu tượng dấu trang cạnh tên bài để đọc lại ở đây.</p>
                <a className="primary" href="#/">
                  Xem lộ trình <ArrowRight size={18} />
                </a>
              </div>
            )}
          </section>
        ) : (
          <>
            <Hero done={done} last={last} />
            <div className="columns">
              <section className="list">
                <div className="toolbar">
                  <h2>Nội dung lộ trình</h2>
                  <div className="actions">
                    <button
                      className="icon mobileIndex"
                      title="Danh sách chương"
                      onClick={() => setOverlay('toc')}
                    >
                      <List />
                    </button>
                    <button
                      className="filter sim-filter"
                      title="Mở trực tiếp mô phỏng khi chọn bài"
                      aria-pressed={simOnly}
                      onClick={() => {
                        setSimOnly(!simOnly)
                        filter(0)
                        collapse([])
                      }}
                    >
                      <ChartColumnIncreasing size={17} />
                      <span>Mô phỏng</span>
                    </button>
                    <label className="filter">
                      <SlidersHorizontal size={16} />
                      {levels[level]}
                      <ChevronDown size={15} />
                      <select
                        aria-label="Độ khó"
                        value={level}
                        onChange={(e) => filter(+e.target.value)}
                      >
                        {levels.map((v, i) => (
                          <option key={i} value={i}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
                {simOnly && (
                  <p className="sim-mode-note">
                    Chọn tên bài để mở thẳng mô phỏng. Chọn “Bài giảng” để đọc
                    lý thuyết.
                  </p>
                )}
                {sections.map((s) => {
                  const items = s.lessons.filter(
                    (l) => !level || l.difficulty === level,
                  )
                  return (
                    items.length > 0 && (
                      <Chapter
                        key={s.no}
                        {...props}
                        s={s}
                        items={items}
                        simOnly={simOnly}
                        closed={collapsed.includes(s.no)}
                        flip={() =>
                          collapse((c) =>
                            c.includes(s.no)
                              ? c.filter((n) => n !== s.no)
                              : [...c, s.no],
                          )
                        }
                      />
                    )
                  )
                })}
              </section>
              <aside>
                <Progress done={done} />
                <Chapters {...{ jump, done, active }} />
              </aside>
            </div>
          </>
        )}
      </main>
      <footer className="shell">
        <a href={source} target="_blank" rel="noreferrer">
          Nguồn lộ trình · VNOI Wiki <ArrowUpRight size={14} />
        </a>
        <span>PyRoad · Dự án học Python độc lập</span>
      </footer>
      {overlay && (
        <Modal wide={!!overlay.lab} close={() => setOverlay(null)}>
          {overlay === 'search' ? (
            <Finder close={() => setOverlay(null)} />
          ) : overlay === 'toc' ? (
            <Chapters {...{ jump, done, active }} />
          ) : overlay === 'profile' ? (
            <Profile {...{ progress, update, notify }} />
          ) : (
            <Suspense fallback="Đang tải…">
              <Lab {...overlay.lab} notify={notify} />
            </Suspense>
          )}
        </Modal>
      )}
      {notice && (
        <div role="status" className="toast">
          {notice}
        </div>
      )}
    </>
  )
}

function Hero({ done, last }) {
  const first = lessons.find((l) => !done.includes(l.id))
  const next = (!done.includes(last) && lessonById(last)) || first || lessons[0]
  return (
    <section className="banner">
      <div className="pythonBadge">
        <PythonIcon />
        Python 3
      </div>
      <h1>Lộ trình tổng quát</h1>
      <div className="meta">
        <Layers />
        {sections.length} chương
        <i />
        <BookOpen />
        {lessons.length} bài học
      </div>
      <a className="primary" href={url(next)}>
        {!first
          ? 'Ôn tập'
          : done.length || last
            ? 'Tiếp tục học'
            : 'Bắt đầu học'}
        <ArrowRight size={19} />
      </a>
    </section>
  )
}
function Chapter({ s, done, saved, toggle, closed, flip, items, simOnly }) {
  return (
    <article className="chapter panel" data-n={s.no} id={'chapter' + s.no}>
      <button className="chapter-head" aria-expanded={!closed} onClick={flip}>
        <Sprite n={s.no - 1} />
        <span className="chapter-title">
          <small>Chương {two(s.no)}</small>
          <strong>{s.title}</strong>
        </span>
        <span className="ratio">
          {count(s, done)}/{s.lessons.length}
        </span>
        <ChevronDown className={closed ? '' : 'reverse'} size={19} />
      </button>
      {!closed && (
        <div className="rows">
          {items.map((l) => (
            <div key={l.id} className="row">
              <button
                className={'complete ' + (done.includes(l.id) ? 'checked' : '')}
                aria-pressed={done.includes(l.id)}
                title={
                  done.includes(l.id) ? 'Bỏ hoàn thành' : 'Đánh dấu hoàn thành'
                }
                onClick={() => toggle('done', l.id)}
              >
                <span>
                  <Check size={13} strokeWidth={3} />
                </span>
              </button>
              <a className="title" href={simOnly ? simUrl(l.id) : url(l)}>
                {l.title}
              </a>
              {simOnly ? (
                <a
                  className="sim-shortcut"
                  href={url(l)}
                  title={'Bài giảng ' + l.title}
                >
                  <Map size={15} />
                  <span>Bài giảng</span>
                </a>
              ) : (
                <a
                  className="sim-shortcut"
                  href={simUrl(l.id)}
                  title={'Mô phỏng ' + l.title}
                  aria-label={'Mô phỏng ' + l.title}
                >
                  <ChartColumnIncreasing size={15} />
                  <span>Mô phỏng</span>
                </a>
              )}
              <Level level={l.difficulty} />
              <Save lesson={l} saved={saved} toggle={toggle} />
            </div>
          ))}
        </div>
      )}
    </article>
  )
}
function Progress({ done }) {
  const pct = Math.floor((done.length * 100) / lessons.length)
  return (
    <div className="panel progress">
      <div className="between">
        <h3>Tiến độ của bạn</h3>
        <b>{pct}%</b>
      </div>
      <progress
        value={done.length}
        max={lessons.length}
        aria-label="Tiến độ học tập"
      />
      <span>
        <b>{done.length}</b> / {lessons.length} bài học đã hoàn thành
      </span>
    </div>
  )
}
function Chapters({ jump, done, active }) {
  useEffect(() => {
    document.querySelectorAll('.index-scroll').forEach((el) => {
      const btn = el.querySelector('.here')
      if (
        btn &&
        (btn.offsetTop < el.scrollTop ||
          btn.offsetTop + btn.offsetHeight > el.scrollTop + el.clientHeight)
      )
        el.scrollTop = btn.offsetTop - 12
    })
  }, [active])
  return (
    <section className="panel index">
      <h3>
        <List size={20} />
        Danh sách chương
      </h3>
      <div className="index-scroll">
        {sections.map((s) => (
          <button
            key={s.no}
            onClick={() => jump(s.no)}
            className={s.no === active ? 'here' : ''}
          >
            <span>
              {count(s, done) === s.lessons.length ? (
                <CircleCheck size={16} />
              ) : (
                two(s.no)
              )}
            </span>
            {s.title}
          </button>
        ))}
      </div>
    </section>
  )
}
function Modal({ children, close, wide }) {
  const box = useRef(null)
  useEffect(() => {
    const dialog = box.current
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    dialog.querySelector('input[type="search"]')?.focus()
    return () => {
      dialog.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      aria-label="PyRoad"
      ref={box}
      className={wide ? 'wide' : ''}
      onCancel={close}
      onClick={(e) => {
        if (e.target === box.current) close()
      }}
    >
      <div className="dialog-inner">
        <button className="icon close" title="Đóng" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
function Finder({ close }) {
  const [q, setQ] = useState('')
  const matches = lessons.filter((l) =>
    fold(
      l.title + ' ' + sections[l.chapter - 1].title + ' ' + matchesTopic(l),
    ).includes(fold(q.trim())),
  )
  return (
    <div className="finder">
      <div className="searchBox">
        <Search size={21} />
        <input
          type="search"
          aria-label="Tên bài học"
          placeholder="Tìm bài học hoặc chương..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && matches.length) {
              location.hash = url(matches[0])
              close()
            }
          }}
        />
      </div>
      <div className="matches">
        {matches.map((l) => (
          <a href={url(l)} key={l.id} onClick={close}>
            <span>
              {l.title}
              <small>
                Chương {two(l.chapter)} · {sections[l.chapter - 1].title}
              </small>
            </span>
            <ChevronRight size={17} />
          </a>
        ))}
        {!matches.length && (
          <p>Không tìm thấy bài học. Hãy thử một từ khóa khác.</p>
        )}
      </div>
    </div>
  )
}
function Profile({ progress, update, notify }) {
  const upload = useRef()
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(progress)], { type: 'application/json' }),
    )
    a.download = 'pyroad.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  async function restore(e) {
    try {
      const p = JSON.parse(await e.target.files[0].text())
      const merged = {}
      for (const k of ['done', 'saved']) {
        if (!Array.isArray(p[k]) || !p[k].every(lessonById)) throw Error()
        merged[k] = [...new Set([...progress[k], ...p[k]])]
      }
      update(merged)
      notify('Đã gộp tiến độ học tập')
    } catch {
      notify('Không đọc được bản sao lưu PyRoad.')
    }
    e.target.value = ''
  }
  return (
    <div className="profile">
      <h2>Hồ sơ học tập</h2>
      <Progress done={progress.done} />
      <p>
        Tiến độ và {progress.saved.length} bài đã lưu nằm trên trình duyệt này.
        Dùng bản sao lưu để chuyển sang thiết bị khác.
      </p>
      <button className="secondary" onClick={download}>
        <Download size={17} />
        Tải bản sao lưu
      </button>
      <button className="secondary" onClick={() => upload.current.click()}>
        <Upload size={17} />
        Nhập và gộp tiến độ
      </button>
      <input
        type="file"
        accept=".json"
        hidden
        ref={upload}
        onChange={restore}
      />
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
