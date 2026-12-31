import { grade, tip, type Paper, type Submission } from './papers.ts'
import { shift } from '../learning.ts'
import { course, subjects, type Skill } from './courses.ts'
export function revisionWeek(paper: Paper, r: Submission, budget: number) {
  const g = grade(paper, r)
  const skills = new Map<string, { skill: Skill; tag: string; score: number; nos: string[] }>()
  const missed = g.rows.filter((q) => !q.value)
  const pending = g.rows.filter((q) => q.value && !q.objective && q.earned === undefined)
  const marked = g.rows.filter((q) => r.flagged.includes(q.i))
  for (const q of g.rows) {
    if (!q.value || q.earned === undefined || q.earned >= q.points) continue
    const tag = q.objective ? q.tag : subjects[q.skill]
    const k = q.skill + tag
    const item = skills.get(k) || { skill: q.skill, tag, score: 0, nos: [] }
    item.score += q.points - q.earned
    item.nos.push(q.label)
    skills.set(k, item)
  }
  const weak = [...skills.values()].sort((a, b) => b.score - a.score)
  const tasks: {
    day: string
    title: string
    detail: string
    minutes: number
    route: string
    done: boolean
  }[] = []
  const add = (title: string, detail: string, time: number, route = 'review/' + r.id) => {
    const i = tasks.length
    tasks.push({
      day: shift(r.day, i),
      title,
      detail,
      minutes: Math.min(budget, time),
      route,
      done: r.done?.includes(i) || false,
    })
  }
  const examples = (items: { label: string }[]) =>
    items
      .slice(0, 5)
      .map((a) => a.label)
      .join('、') + (items.length > 5 ? ' 等' : '')
  const main = weak[0]
  add(
    main
      ? '先找出失分依据 · ' + main.tag
      : pending.length
        ? '完成主观题自评'
        : missed.length
          ? '复查未答部分'
          : '检查作答依据',
    main
      ? '本卷此类失分 ' +
          main.score +
          ' 分。重看第 ' +
          main.nos.slice(0, 6).join('、') +
          ' 题，写下原文证据和误选原因。'
      : pending.length
        ? '对照参考资料，给第 ' + examples(pending) + ' 题自评，再调整计划。'
        : missed.length
          ? '核对第 ' + examples(missed) + ' 题，区分时间不足和题意不清。'
          : '遮住参考答案，复述本卷最难的两个判断。',
    15,
  )
  const pool = course(paper.track).lessons
  function drill(rank: number, offset: number) {
    const item = weak[rank] || main
    const skill = item?.skill || missed[rank]?.skill || pending[rank]?.skill || 'reading'
    const list = pool.filter((l) => l.skill === skill)
    const l = list[offset % list.length]
    add(
      '专项巩固 · ' + subjects[skill],
      item ? tip(item.tag) : '计时完成「' + l.title + '」，逐项核对依据。',
      l.minutes,
      'practice/' + l.id,
    )
  }
  drill(0, 0)
  if (missed.length)
    add(
      '补做漏答 · ' + missed.length + ' 项',
      '从第 ' + examples(missed) + ' 题开始，先限时在纸上作答，再查看解析。为下次留出检查时间。',
      20,
    )
  else if (marked.length)
    add('排查猜对的题', '优先看标记的第 ' + examples(marked) + ' 题，解释为什么要排除干扰项。', 12)
  else add('复述与纠错', '遮住原卷答案，复述一篇文章的主旨，核对同义改写和作者立场。', 12)
  drill(1, 1)
  if (pending.length)
    add(
      '补齐主观题反馈',
      '对照参考表达检查第 ' + examples(pending) + ' 题的任务覆盖、结构与措辞，保存自评。',
      20,
    )
  else if (main)
    add(
      '隔日重做 · ' + main.tag,
      '回到第 ' +
        main.nos.slice(0, 5).join('、') +
        ' 题，比较第一次的理由。' +
        (g.wrong.length ? '到错题队列重练未订正的题。' : '用自己的话解释结论。'),
      15,
      g.wrong.length ? 'retry' : 'review/' + r.id,
    )
  else add('回译练习', '选取本卷翻译中的两个长句，不看原文回译后检查遗漏。', 15)
  drill(2, 2)
  add(
    '周末复测与调整',
    '本卷客观答对 ' +
      g.correct +
      '/' +
      g.obj.length +
      '，漏答 ' +
      g.missing +
      ' 项。' +
      (main
        ? '换一份材料复测「' + main.tag + '」，比较相同考点的正确率。'
        : '选择同方向新卷，检查能否按时完成。'),
    20,
    'papers',
  )
  return tasks
}
