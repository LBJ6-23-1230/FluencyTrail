import { skills } from './types.ts'
import type { Lesson, State } from './types.ts'
import type { ModuleSummary } from '../integration/pace-ielts.js'
export type { ModuleSummary }
import { dailyLog, names, streak } from './common.ts'
import { plan, skillData } from './plan.ts'

export const channel = 'pace.ielts'
export const version = 1
export const routes = {
  home: 'home',
  plan: 'plan',
  practice: 'library',
  coach: 'coach',
  mistakes: 'errors',
  vocabulary: 'cards',
  review: 'cards/study',
  progress: 'report',
  history: 'report/history',
  settings: 'settings',
  diagnostic: 'baseline',
  listening: 'library/listening',
  reading: 'library/reading',
  writing: 'library/writing',
  speaking: 'library/speaking',
}

export function acceptsRoute(value: unknown, lessons: Lesson[]): value is string {
  return (
    typeof value === 'string' &&
    (Object.values(routes).includes(value) || lessons.some((l) => 'practice/' + l.id === value))
  )
}
export function summary(s: State, day: string, lessons: Lesson[]): ModuleSummary {
  const tasks = plan(s, day, lessons).map(({ title, to, minutes, done }) => ({
    title,
    route: to,
    minutes,
    done,
  }))
  return {
    revision: s.revision,
    day,
    goal: { band: s.profile.target, minutes: s.profile.daily, track: s.profile.track },
    today: {
      seconds: dailyLog(s, day).seconds,
      completed: tasks.filter((t) => t.done).length,
      total: tasks.length,
    },
    due: {
      words: s.cards.filter((c) => c.due <= day).length,
      errors: s.errors.filter((e) => e.stage < 3 && e.due <= day).length,
    },
    streak: streak(s, day),
    tasks,
    skills: skills.map((id) => {
      const d = skillData(s, lessons, id)
      return { id, name: names[id], attempts: d.attempts.length, accuracy: d.ratio }
    }),
  }
}
export function manifest(base: string) {
  const baseUrl = base + '/'
  return {
    id: channel,
    name: 'Pace 雅思',
    version,
    baseUrl,
    entry: baseUrl + '#/home',
    links: Object.fromEntries(Object.entries(routes).map(([k, v]) => [k, baseUrl + '#/' + v])),
    api: {
      summary: baseUrl + 'api/v1/summary',
      catalog: baseUrl + 'api/v1/catalog',
      health: baseUrl + 'health',
    },
    events: ['ready', 'progress.updated', 'route.changed', 'summary', 'exit'],
    commands: ['navigate', 'summary.request'],
  }
}
export function catalog(base: string, list: Lesson[]) {
  return {
    id: channel,
    version,
    lessons: list.map(({ id, skill, title, en, section, level, track, minutes }) => ({
      id,
      skill,
      title,
      en,
      section,
      level,
      track: track ?? 'both',
      minutes,
      route: 'practice/' + id,
      href: base + '/#/practice/' + id,
    })),
  }
}
