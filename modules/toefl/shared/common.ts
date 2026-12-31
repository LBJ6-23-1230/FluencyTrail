import { skills } from './types.ts'
import type { Skill, Track, Lesson, State, Attempt, TargetRecord } from './types.ts'
export const names: Record<Skill, string> = {
  listening: '听力',
  reading: '阅读',
  writing: '写作',
  speaking: '口语',
}
export const levels = ['', '基础', '进阶', '挑战']
export function dayKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export function shift(day: string, n: number) {
  const date = new Date(day + 'T12:00:00Z')
  date.setUTCDate(date.getUTCDate() + n)
  return date.toISOString().slice(0, 10)
}
export const distance = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
export const tokens = (s: string) => s.match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/gi) ?? []
export const available = (list: Lesson[], track: Track) => list.filter((l) => !l.track || l.track === track)
export const correct = (a: Attempt) => a.marks.filter((x) => x.correct).length
export function band(s: TargetRecord) {
  return (Math.round(skills.reduce((n, k) => n + s.bands[k], 0) / 2) / 2).toFixed(1)
}
export function formatTime(n: number) {
  return [Math.floor(n / 60), Math.floor(n % 60)].map((v) => String(v).padStart(2, '0')).join(':')
}
export function dailyLog(state: State, day: string) {
  const logs = state.logs.filter((l) => l.day === day)
  const seconds = logs.reduce((n, l) => n + l.seconds, 0)
  return {
    seconds,
    minutes: Math.floor(seconds / 60),
    count: logs.filter((l) => l.kind === 'study').length,
    cards: logs.filter((l) => l.kind === 'cards').length,
  }
}
export function streak(s: State, today: string) {
  const days = new Set(s.logs.map((l) => l.day))
  let end = days.has(today) ? today : shift(today, -1),
    n = 0
  while (days.has(end)) {
    n++
    end = shift(end, -1)
  }
  return n
}
export const emptyState = (): State => ({
  profile: { name: '同学', target: 5, track: 'iBT', daily: 30, exam: '', focus: 'auto', cloud: false },
  attempts: [],
  cards: [],
  errors: [],
  chat: [],
  logs: [],
  scores: [],
  pins: [],
  revision: 0,
})
