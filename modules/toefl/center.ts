import { createApp } from './server/app.ts'
import { Store, update } from './server/store.ts'
import { lessons } from './content/index.ts'
import { manifest, catalog, summary } from './shared/integration.ts'
import { forecast, advice } from './shared/plan.ts'
import { available, band } from './shared/common.ts'
import type { Context, Plugin } from '../../shared/contract.ts'

export function mount({ base, directory, root }: Context): Plugin {
  const storage = new Store(directory)
  const server = createApp({ host: '127.0.0.1', basePath: base, root, directory, storage })
  const meta = manifest(base)
  return {
    server,
    id: meta.id,
    snapshot(today) {
      const s = storage.load()
      const { today: stats, skills, due } = summary(s, today, lessons)
      const profile = s.profile
      const eligible = available(lessons, profile.track)
      const rows = catalog(base, eligible).lessons
      const tip = advice(s, eligible, today)
      const days = new Map<string, number>()
      for (const item of s.logs) days.set(item.day, (days.get(item.day) ?? 0) + item.seconds)
      const completed = new Set(s.attempts.filter((a) => a.mode !== 'retry').map((a) => a.lessonId))
      return {
        revision: s.revision,
        minutes: profile.daily,
        goal: profile.target.toFixed(1) + ' 分',
        exam: profile.exam,
        track: profile.track,
        latest: s.scores[0] ? band(s.scores[0]) + ' 分' : '',
        today: stats,
        due,
        skills,
        links: Object.fromEntries(Object.entries(meta.links).map(([k, v]) => [k, v.split('#/')[1]])),
        calendar: forecast(s, today, lessons).map(({ date, tasks }) => ({
          date,
          tasks: tasks.map((t) => ({
            title: t.title,
            minutes: t.minutes,
            detail: t.description,
            route: t.to,
            done: t.done,
            skill: t.skill,
          })),
        })),
        history: [...days].map(([day, seconds]) => ({ day, seconds })),
        advice: { title: tip.title, text: tip.text, route: tip.to },
        lessons: rows.map((l) => ({
          title: l.title,
          subtitle: l.en,
          category: l.section,
          skill: l.skill,
          minutes: l.minutes,
          route: l.route,
          done: completed.has(l.id),
        })),
      }
    },
    setMinutes(minutes, revision, today) {
      const s = storage.load()
      update(s, 'profile', { ...s.profile, daily: minutes }, today)
      storage.commit(s, revision)
    },
  }
}
