import { course, tracks, subjects, type Lesson, type Track } from './courses.ts'
import { shift } from '../learning.ts'
export type Result = {
  id: string
  lesson: string
  picks: number[]
  text: string
  day: string
  seconds: number
  correct: number
  total: number
  checks: number[]
  note: string
  feedback: string
}
import { diagnose, type Session, type Submission } from './papers.ts'
export type Profile = {
  imports?: import('./recognition.ts').LocalPaper[]
  papers?: Submission[]
  active?: Session
  target: number
  exam: string
  daily: number
  results: Result[]
  words: Record<string, { stage: number; due: string }>
  reviews: { day: string; seconds: number }[]
  chat: { question: string; answer: string; via: string }[]
  scores: { day: string; score: number }[]
}
export type State = { revision: number; track: Track; profiles: Partial<Record<Track, Profile>> }
export type Boot = {
  revision: number
  track: Track
  today: string
  profile: Profile
  model: string
  choices: Track[]
}
export function initial(track: Track): Profile {
  return {
    target: { one: 75, two: 80, four: 500, six: 500 }[track],
    exam: '',
    daily: 30,
    results: [],
    words: {},
    reviews: [],
    chat: [],
    scores: [],
  }
}
export const maximum = (track: Track) => (track === 'four' || track === 'six' ? 710 : 100)
export function analyze(track: Track, p: Profile, today: string) {
  const { lessons, words } = course(track)
  const latest = (l: Lesson) => p.results.find((r) => r.lesson === l.id)
  const wrong = lessons.filter((l) => {
    const r = latest(l)
    return r && r.correct < r.total
  })
  const due = words.filter((w) => !p.words[w.id] || p.words[w.id].due <= today)
  const details = diagnose(track, p)
  const skills = Object.entries(subjects)
    .filter(([id]) => lessons.some((l) => l.skill === id))
    .map(([id, name]) => {
      const rows = p.results.filter((r) => lessons.some((l) => l.skill === id && l.id === r.lesson))
      const examRows = details.sessions.flatMap((s) => s.g.obj.filter((q) => q.skill === id && q.value))
      const total = rows.reduce((n, r) => n + r.total, 0) + examRows.length
      return {
        id,
        name,
        attempts:
          rows.length +
          details.sessions.filter((s) => s.g.rows.some((q) => q.skill === id && q.value)).length,
        accuracy: total
          ? Math.round(
              (100 * (rows.reduce((n, r) => n + r.correct, 0) + examRows.filter((q) => q.correct).length)) /
                total,
            )
          : null,
      }
    })
  const counts = new Map<string, number>()
  for (const r of [...p.results, ...p.reviews, ...(p.papers || [])])
    counts.set(r.day, (counts.get(r.day) || 0) + r.seconds)
  const weak = [...skills].filter((s) => s.accuracy !== null).sort((a, b) => a.accuracy! - b.accuracy!)[0]
  const target =
    wrong[0] || lessons.find((l) => !latest(l)) || lessons.find((l) => l.skill === weak?.id) || lessons[0]
  const priority = details.weak[0]
  const advice = priority
    ? {
        title: priority.tag + ' · ' + priority.l.minutes + ' 分钟训练',
        text:
          priority.total +
          ' 题中有 ' +
          priority.lost +
          ' 题需巩固。' +
          priority.ids[0] +
          '。' +
          priority.plan,
        route: 'practice/' + priority.l.id,
      }
    : details.sessions[0]?.g.missing
      ? {
          title: '先检查漏答',
          text:
            '最近交卷有 ' +
            details.sessions[0].g.missing +
            ' 项留空。建议回看漏答位置，下一套给这些部分预留时间。',
          route: 'review/' + details.sessions[0].r.id,
        }
      : {
          title: wrong.length ? '先复盘，再推进' : weak ? '针对性训练' : '建立起点',
          text: wrong.length
            ? '有 ' + wrong.length + ' 组尚未订正。先重做「' + target.title + '」，再对照原文标出依据。'
            : weak
              ? '已练专项中，' +
                weak.name +
                '正确率为 ' +
                weak.accuracy +
                '%。建议在下一组练习中写出每个选项的判断依据。'
              : '建议先完成一组阅读，并在提交后找出支持答案的原句。',
          route: 'practice/' + target.id,
        }
  const prior = (l: Lesson) => p.results.find((r) => r.day < today && r.lesson === l.id)
  const ordered = [...lessons].sort((a, b) => {
    const rank = (l: Lesson) => {
      const r = prior(l)
      return !r ? 1 : r.correct < r.total ? 0 : 2
    }
    return rank(a) - rank(b) || (prior(a)?.day || '').localeCompare(prior(b)?.day || '')
  })
  let offset = 0
  const calendar = Array.from({ length: 7 }, (_, i) => {
    const date = shift(today, i)
    let budget = p.daily
    const tasks: {
      title: string
      route: string
      detail: string
      skill: string
      minutes: number
      done: boolean
    }[] = []
    const add = (l: Lesson) => {
      tasks.push({
        title: l.title,
        route: 'practice/' + l.id,
        detail: tracks[track] + ' · ' + subjects[l.skill],
        skill: prior(l) && prior(l)!.correct < prior(l)!.total ? 'review' : l.skill,
        minutes: l.minutes,
        done: p.results.some((r) => r.day === date && r.lesson === l.id),
      })
      budget -= l.minutes
    }
    const picked = new Set<string>()
    for (let j = 0; j < ordered.length; j++) {
      const l = ordered[(offset + j) % ordered.length]
      if (l.minutes <= budget && !picked.has(l.skill)) {
        add(l)
        picked.add(l.skill)
      }
    }
    offset = (offset + Math.max(tasks.length, 1)) % ordered.length
    return { date, tasks }
  })
  const tasks = calendar[0].tasks
  return {
    minutes: p.daily,
    exam: p.exam,
    goal: p.target + ' 分',
    track: tracks[track],
    latest: p.scores[0] ? p.scores[0].score + ' 分' : '',
    history: Array.from(counts, ([day, seconds]) => ({ day, seconds })),
    calendar,
    skills,
    advice,
    due: { words: due.length, errors: wrong.length + new Set(details.due.map((d) => d.r.id)).size },
    today: {
      seconds: counts.get(today) || 0,
      completed: tasks.filter((t) => t.done).length,
      total: tasks.length,
    },
    lessons: lessons.map((l) => ({
      title: l.title,
      subtitle: tracks[track] + ' · ' + (l.questions.length ? l.questions.length + ' 题' : '主观练习'),
      category: subjects[l.skill],
      minutes: l.minutes,
      route: 'practice/' + l.id,
      skill: l.skill,
      done: !!latest(l),
    })),
    links: {
      papers: 'papers',
      home: 'home',
      settings: 'settings',
      progress: 'report',
      review: 'words',
      mistakes: 'errors',
      coach: 'coach',
      practice: 'library',
    },
  }
}
export function localReply(track: Track, p: Profile, today: string, q: string) {
  const report = analyze(track, p, today)
  if (/弱|分析|建议|错题|套卷/.test(q))
    return (
      report.advice.title +
      '\n' +
      report.advice.text +
      '\n' +
      diagnose(track, p)
        .weak.map((a) => '练习「' + a.l.title + '」 · ' + a.l.minutes + ' 分钟')
        .join('\n')
    )
  const word = course(track).words.find((w) => new RegExp('\\b' + w.en + '\\b', 'i').test(q))
  if (word)
    return (
      word.en + ' · ' + word.zh + '\n' + word.example + '\n先遮住释义复述原句，再用这个词写出自己的例句。'
    )
  if (/写作|作文|翻译/.test(q)) {
    const type = q.includes('翻译') ? 'translation' : 'writing'
    const l =
      course(track).lessons.find((l) => l.skill === type && !p.results.some((r) => r.lesson === l.id)) ||
      course(track).lessons.find((l) => l.skill === type)!
    return l.title + '\n' + l.body + '\n自查顺序：' + l.points.join(' → ') + '。先独立完成，再看参考表达。'
  }
  if (/计划|今天|安排|分钟/.test(q)) {
    const budget = Number(q.match(/(\d+)\s*分钟/)?.[1]) || p.daily
    let remain = budget
    const list = report.calendar[0].tasks.filter(
      (t) => !t.done && t.minutes <= remain && (remain -= t.minutes) >= 0,
    )
    return list.length
      ? '建议按顺序完成：\n' +
          list.map((t) => t.title + ' · ' + t.minutes + ' 分钟').join('\n') +
          '\n剩余 ' +
          remain +
          ' 分钟，用来标出最难的一句并复述。'
      : '先复习到期词卡，剩余时间回看最近一组解析。'
  }
  return (
    tracks[track] +
    '已提交 ' +
    p.results.length +
    ' 组，待订正 ' +
    report.due.errors +
    ' 组，待学或复习 ' +
    report.due.words +
    ' 个词。\n' +
    report.advice.text +
    '\n本地支持学习计划、专项建议和本课词义查询。开放问答可在配置模型后使用。'
  )
}
