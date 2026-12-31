import { skills } from './types.ts'
import type { Lesson, Skill, State, Task, Attempt } from './types.ts'
import { available, distance, shift, names, dailyLog } from './common.ts'

export function skillData(s: State, list: Lesson[], skill: Skill) {
  const ids = new Set(list.filter((l) => l.skill === skill).map((l) => l.id))
  const attempts = s.attempts.filter((a) => ids.has(a.lessonId) && a.mode !== 'retry')
  const marks = attempts.flatMap((a) => a.marks)
  const right = marks.filter((m) => m.correct).length
  return {
    attempts,
    right,
    total: marks.length,
    ratio: marks.length ? Math.round((right / marks.length) * 100) : null,
  }
}
export function gaps(s: State, list: Lesson[]) {
  const tags = new Map<string, { tag: string; skill: Skill; count: number; miss: number }>()
  const byId = new Map(list.map((l) => [l.id, l]))
  for (const a of s.attempts.filter((a) => a.mode !== 'retry' && a.marks.length).slice(0, 20)) {
    const lesson = byId.get(a.lessonId)
    if (!lesson) continue
    for (const m of a.marks) {
      const tag = lesson.questions?.[m.index]?.tag
      if (!tag) continue
      const key = lesson.skill + '-' + tag
      const info = tags.get(key) ?? { tag, skill: lesson.skill, count: 0, miss: 0 }
      info.count++
      if (!m.correct) info.miss++
      tags.set(key, info)
    }
  }
  const weight = (t: { miss: number; count: number }) => t.miss / (t.count + 3)
  return [...tags.values()].filter((t) => t.miss).sort((a, b) => weight(b) - weight(a))
}
export const tactics: Record<string, string> = {
  主旨概括: '把每段压缩为一个观点，排除只复述例子、范围太窄的选项。',
  时间数字: '听前写好单位，听到第二个数字时确认它对应的是价格、时刻还是数量。',
  同义替换: '把题干中的关键词和原文对应表达写成一对，再用它们各造一句。',
  信息更正: '重听 but、instead 和 actually 后面的内容，用箭头把旧信息改成最终答案。',
  语用应答: '先辨认问句的意图，排除只重复原词却没有回应的选项。',
  句法顺序: '确定主语和谓语，再连起从句或介词短语，最后读整句。',
  原词填空: '预判词性，回原句核对单复数和字数限制，保留原文拼写。',
  拼写与词形: '先听写关键词，逐字对照原文，再遮住原文默写一遍。',
  段落匹配: '先给每段写一个动词短语，区分介绍背景、提供证据和指出局限。',
  方位定位: '从固定地标起笔，听到转向就画箭头，最后标出终点。',
  观点识别: '分别记下两个人的建议，再圈出最后被接受的一个。',
  作者意图: '读目标句前后各一句，判断作者是在举例、质疑还是下结论。',
  观点判断: '把作者的判断与他引用的别人的观点分开标记。',
  细节定位: '先圈时间和限定条件，定位到原句再读下一句中的例外。',
}

function priority(s: State, day: string, list: Lesson[], history: Attempt[]) {
  const latest = s.scores[0]
  return skills
    .map((skill, i) => {
      const ids = new Set(list.filter((l) => l.skill === skill).map((l) => l.id))
      const past = history.filter((a) => ids.has(a.lessonId))
      const recent = past.slice(0, 4).flatMap((a) => a.marks)
      const miss = recent.filter((m) => !m.correct).length
      const rest = past.length ? Math.min(10, Math.max(0, distance(past[0].day, day))) : 12
      const need = latest ? Math.max(0, s.profile.target - latest.bands[skill]) : 0
      const r = rest + (miss / (recent.length + 3)) * 9 + need * 3 + (skill === s.profile.focus ? 16 : 0)
      return { skill, rank: r - i * 0.01, rate: recent.length ? 1 - miss / recent.length : null }
    })
    .sort((a, b) => b.rank - a.rank)
}

// Only earlier days influence the ordering. Today's submissions mark tasks done without moving the finish line.
export function plan(s: State, today: string, lessons: Lesson[], budget = s.profile.daily): Task[] {
  const list = available(lessons, s.profile.track)
  const past = s.attempts.filter((a) => a.day < today && a.mode !== 'retry')
  const recent = gaps({ ...s, attempts: past }, list)
  const completed = s.attempts.filter((a) => a.day === today)
  const work: Task[] = []
  let left = budget
  const todayStats = dailyLog(s, today)
  const active = s.errors.filter((e) => e.stage < 3 && e.due <= today)
  const reviews = completed.flatMap((a) => a.marks).filter((m) => m.dueReview).length
  if (active.length || reviews) {
    const minutes = Math.min(6, 2 * (active.length + reviews), left)
    work.push({
      title: '回顾易错题',
      description: active.length
        ? '还有 ' + active.length + ' 道待巩固，先遮住答案重做。'
        : '已完成本轮错题回顾。',
      minutes,
      to: 'errors',
      skill: 'review',
      done: !active.length,
    })
    left -= minutes
  }
  const due = s.cards.filter((c) => c.due <= today)
  const pri = priority(s, today, list, past)
  const first = list.filter((l) => l.skill === pri[0].skill && l.minutes <= left)
  const reserve = first.length ? Math.min(...first.map((l) => l.minutes)) : 5
  const cards = Math.min(5, Math.max(0, left - reserve))
  if (cards >= 2) left -= cards
  const seen = new Set(past.map((a) => a.lessonId))
  const chosen = new Set<string>()
  while (left >= 4) {
    const start = left
    for (const { skill, rate } of pri) {
      const tag = recent.find((g) => g.skill === skill)?.tag
      const target =
        rate !== null && rate < 0.55 ? 1 : rate !== null && rate >= 0.85 ? 3 : past.length ? 2 : 1
      const score = (l: Lesson) => {
        const gap = l.questions?.some((q) => q.tag === tag)
        const prior = past.findIndex((a) => a.lessonId === l.id)
        return (seen.has(l.id) ? -20 + Math.min(10, prior) : 0) + (gap ? 4 : 0) - Math.abs(target - l.level)
      }
      const candidates = list
        .filter((l) => l.skill === skill && l.minutes <= left && !chosen.has(l.id))
        .sort((a, b) => score(b) - score(a))
      const l = candidates[0]
      if (!l) continue
      chosen.add(l.id)
      const done = completed.some((a) => a.mode !== 'retry' && a.lessonId === l.id)
      work.push({
        skill,
        title: l.title,
        description:
          l.section +
          ' · ' +
          (l.questions
            ? l.questions.length + ' 题'
            : l.minWords
              ? '建议 ' + l.minWords + ' 词'
              : l.skill === 'writing'
                ? '回应三个要点'
                : '口语表达'),
        minutes: l.minutes,
        to: 'practice/' + l.id,
        done,
      })
      left -= l.minutes
    }
    if (start === left) break
  }
  if (cards >= 2 || !work.length) {
    const minutes = Math.max(1, Math.min(10, (cards >= 2 ? cards : 0) + left))
    const count = Math.min(10, minutes)
    work.push({
      skill: 'cards',
      title: '词汇巩固',
      description: '复习或新学 ' + count + ' 个词' + (due.length ? ' · ' + due.length + ' 个到期' : ''),
      minutes,
      to: 'cards/study',
      done: todayStats.cards >= count,
    })
  }
  return work
}

export function forecast(s: State, day: string, list: Lesson[]) {
  const copy = { ...s, attempts: [...s.attempts] }
  return Array.from({ length: 7 }, (_, i) => {
    const date = shift(day, i)
    const tasks = plan(copy, date, list)
    for (const t of tasks) {
      if (t.to.startsWith('practice/') && !t.done) {
        copy.attempts.unshift({
          lessonId: t.to.slice(9),
          day: date,
          mode: 'study',
          marks: [],
          text: '',
          words: 0,
          id: 'forecast',
          notes: [],
          voiceSeconds: 0,
          seconds: 0,
          created: 0,
        })
      }
    }
    return { date, tasks }
  })
}

export function advice(s: State, lessons: Lesson[], day: string) {
  const gap = gaps(s, lessons)[0]
  const due = s.errors.filter((e) => e.stage < 3 && e.due <= day).length
  if (due)
    return {
      title: '今天有 ' + due + ' 道错题到期',
      text: '先独立作答，再对照原文找出误判的那一步。连续三次按期答对后，题目会移入已掌握。',
      to: 'errors',
    }
  if (gap)
    return {
      title: names[gap.skill] + ' · ' + gap.tag,
      text:
        '近期这类题共 ' +
        gap.count +
        ' 道，答错 ' +
        gap.miss +
        ' 道。' +
        (tactics[gap.tag] ?? '找出每道题对应的原文，标注自己漏掉的条件。'),
      to: 'errors',
    }
  const a = s.attempts.find((a) => a.marks.length === 0 && a.notes.length > 0)
  if (a) return { title: '复盘上次表达', text: a.notes[0].action, to: 'result/' + a.id }
  const todo = plan(s, day, lessons).find((t) => !t.done)
  const next = lessons.find((l) => 'practice/' + l.id === todo?.to)
  return {
    title: s.attempts.length ? '继续巩固' : '给你的第一条建议',
    text: next?.tip ?? '每次复习时，先想起词义，再用这个词说一句与自己有关的话。',
    to: todo?.to ?? 'library',
  }
}
