import { useEffect, useState } from 'react'
import { read, save } from '../model'
import {
  Play,
  Pause,
  RotateCcw,
  StepBack,
  StepForward,
  SkipForward,
  Gauge,
  ChevronDown,
  Info,
  CheckCircle2,
  Repeat2,
} from 'lucide-react'
import './sim.css'
const speeds = [0.25, 0.5, 1, 2, 4, 8, 16, 32, 64]

export function usePlayer(active, last) {
  const [index, setIndex] = useState(0)
  const [animate, setAnimate] = useState(false)
  const [running, setRunning] = useState(false)
  const [speed, changeSpeed] = useState(() => {
    const s = read('speed', 1)
    return speeds.includes(s) ? s : 1
  })
  const [settings, toggleSettings] = useState(false)
  const [expanded, toggleFull] = useState(false)
  const finished = index === last
  const delay = 500 / speed
  function seek(to) {
    setRunning(false)
    setAnimate(Math.abs(index - to) === 1)
    setIndex(Math.max(0, Math.min(to, last)))
  }
  function toggle() {
    if (running) {
      setRunning(false)
      return
    }
    setAnimate(false)
    setIndex(finished ? 0 : index)
    toggleSettings(false)
    setRunning(true)
  }
  useEffect(() => {
    if (!active) {
      setRunning(false)
      toggleFull(false)
    }
  }, [active])
  useEffect(() => {
    if (!running) return
    // The first animation timestamp can precede the click that schedules it.
    let id,
      then = performance.now()
    let position = index
    const advance = (now) => {
      const count = Math.floor((now - then) / delay)
      if (count > 0) {
        position = Math.min(last, position + count)
        setAnimate(count === 1)
        setIndex(position)
        then += count * delay
      }
      if (position === last) setRunning(false)
      else id = requestAnimationFrame(advance)
    }
    const pauseOnHide = () => {
      if (document.hidden) setRunning(false)
    }
    document.addEventListener('visibilitychange', pauseOnHide)
    id = requestAnimationFrame(advance)
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener('visibilitychange', pauseOnHide)
    }
  }, [running, last, delay])
  useEffect(() => {
    if (!expanded) return
    const onEsc = (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]'))
        toggleFull(false)
    }
    document.addEventListener('keydown', onEsc)
    document.body.classList.add('sim-expanded')
    return () => {
      document.body.classList.remove('sim-expanded')
      document.removeEventListener('keydown', onEsc)
    }
  }, [expanded])
  function keyboard(e) {
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(e.target.tagName)
    )
      return
    if (e.key === ' ') toggle()
    else if (e.key === 'ArrowRight') seek(index + 1)
    else if (e.key === 'ArrowLeft') seek(index - 1)
    else return
    e.preventDefault()
  }

  return {
    index,
    animate,
    setRunning,
    running,
    speed,
    changeSpeed,
    settings,
    toggleSettings,
    expanded,
    toggleFull,
    last,
    finished,
    delay,
    seek,
    toggle,
    keyboard,
  }
}
export function Playback({ player, message }) {
  const { index, running, speed, changeSpeed, last, finished, seek, toggle } =
    player
  return (
    <>
      <div
        className={'sim-explanation ' + (finished ? 'solved' : '')}
        aria-live={running ? 'off' : 'polite'}
      >
        {finished ? <CheckCircle2 size={19} /> : <Info size={19} />}
        <div>{message}</div>
      </div>
      <div className="sim-track">
        <label htmlFor="sim-position">
          Bước <b>{index}</b> / {last}
        </label>
        <input
          className="sim-range"
          id="sim-position"
          aria-label="Bước mô phỏng"
          type="range"
          min="0"
          max={last}
          value={index}
          style={{ '--progress': (100 * index) / last + '%' }}
          onChange={(e) => seek(+e.target.value)}
        />
      </div>
      <div className="sim-transport">
        <button className="icon" title="Về đầu" onClick={() => seek(0)}>
          <RotateCcw />
        </button>
        <div className="sim-playback">
          <button
            className="icon"
            title="Bước trước"
            disabled={!index}
            onClick={() => seek(index - 1)}
          >
            <StepBack />
          </button>
          <button className="primary" onClick={toggle}>
            {running ? (
              <Pause size={16} fill="currentColor" />
            ) : finished ? (
              <Repeat2 size={17} />
            ) : (
              <Play size={16} fill="currentColor" />
            )}
            {running
              ? 'Tạm dừng'
              : finished
                ? 'Chạy lại'
                : index
                  ? 'Tiếp tục'
                  : 'Chạy'}
          </button>
          <button
            className="icon"
            title="Bước sau"
            disabled={finished}
            onClick={() => seek(index + 1)}
          >
            <StepForward />
          </button>
          <button
            className="icon"
            title="Đến cuối"
            disabled={finished}
            onClick={() => seek(last)}
          >
            <SkipForward />
          </button>
        </div>
        <label className="sim-speed" title="Tốc độ">
          <Gauge size={16} />
          {speed}×<ChevronDown size={14} />
          <select
            value={speed}
            aria-label="Tốc độ"
            onChange={(e) => {
              changeSpeed(+e.target.value)
              save('speed', +e.target.value)
            }}
          >
            {speeds.map((s) => (
              <option value={s} key={s}>
                {s}×
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  )
}
