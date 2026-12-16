import { Bookmark } from 'lucide-react'
import { levels } from './model'
export function Level({ level }) {
  return (
    <span className={'difficulty d' + level} title={levels[level]}>
      <span className="bars">
        {[1, 2, 3, 4, 5].map((n) => (
          <i
            key={n}
            style={{ height: 4 + n * 2, opacity: n <= level ? 1 : 0.24 }}
          />
        ))}
      </span>
      {levels[level]}
    </span>
  )
}
export function Save({ lesson, saved, toggle }) {
  const yes = saved.includes(lesson.id)
  return (
    <button
      aria-pressed={yes}
      className={'icon bookmark ' + (yes ? 'marked' : '')}
      title={yes ? 'Bỏ lưu' : 'Lưu bài học'}
      onClick={() => toggle('saved', lesson.id)}
    >
      <Bookmark fill={yes ? 'currentColor' : 'none'} />
    </button>
  )
}
