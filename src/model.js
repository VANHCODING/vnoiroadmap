import roadmap from './roadmap.json'
export const sections = roadmap.map((section, i) => ({
  ...section,
  no: i + 1,
  lessons: section.lessons.map((lesson) => ({ ...lesson, chapter: i + 1 })),
}))
export const lessons = sections.flatMap((c) => c.lessons)
export const levels = [
  'Tất cả độ khó',
  'Dễ',
  'Cơ bản',
  'Trung bình',
  'Khó',
  'Rất khó',
]
export const two = (n) => String(n).padStart(2, '0')
export const lessonById = (id) => lessons.find((l) => l.id === id)
export const url = (l) => '#/bai/' + l.id
export const fold = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')
export const origin = 'https://wiki.vnoi.info/'
export const source = origin + 'roadmap/general-roadmap'
export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('pyroad.' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key, value) {
  try {
    localStorage.setItem('pyroad.' + key, JSON.stringify(value))
  } catch {
    return false
  }
  return true
}
