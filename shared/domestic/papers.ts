import { gloss, locations } from './gloss.ts'
import { archive } from './archive.ts'
import { letters, selected, type Block } from './bank.ts'
import { graduatePaper } from './graduateMock.ts'
import { collegePaper } from './collegeMock.ts'
import { tracks, subjects, type Track, type Skill, course } from './courses.ts'
import type { Profile } from './study.ts'
export type Session = { paper: string; id: string; start: number }
export type Submission = Session & {
  day: string
  seconds: number
  answers: string[]
  marks: Record<string, number>
  fixed: number[]
  notes: string
  flagged: number[]
  done?: number[]
  explanations?: Record<number, string>
}
export const tips: Record<string, string> = {
  细节: '圈出题干的对象、时间和限定词，回到原文逐项核对。优先排除偷换主体和扩大范围的选项。',
  推断: '先抄出两条文内证据，再用最弱的必要结论把它们连接。检查是否把可能性换成了必然性。',
  态度: '把被引用者与作者的声音分开，标出转折后的评价词，再判断语气强弱。',
  主旨: '给每段写一个短标题，选能覆盖首尾论点且没有额外主张的概括。',
  例证: '暂时遮住例子，读前后的观点句。选项应说明例子的论证作用，不能只复述例子。',
  词义: '用自己的话改写前后句，把备选义代回并检查句间逻辑。',
  因果: '画出原因到结果的箭头。区分触发条件、直接原因和作者的解释，检查是否倒置。',
  语篇衔接: '先不看选项判断空处词性或逻辑关系，把候选项代回整句，再用前后句检查搭配与指代。',
  词性与语境:
    '先按名词、动词、形容词和副词把词库分组。利用冠词、介词和谓语位置缩小范围，最后检查单复数和语义。',
  同义定位: '从陈述里提取两个定位词，回到候选段核对人物、动作和结果。只有词汇重合不足以判定匹配。',
  段落主旨: '圈出首尾句及转折，给每段写一个能覆盖整段的概括，再排除只覆盖一个细节的标题。',
  段落排序: '先锁定已给段落，标记代词、定冠词和时间词，在前一段找先行项再连接两段。',
  句子还原: '先看空前后的逻辑关系，再回查候选句代词是否有指向明确的先行词。',
  翻译: '拆出主干、修饰和逻辑关系，译完反向核对否定、比较、时间与数字。',
  写作: '把题干任务拆成清单，逐段核对是否有具体论据、过渡句和结论。',
}
export function tip(tag: string) {
  if (tips[tag]) return tips[tag]
  if (tag.includes('听力'))
    return '先预测题目所问信息，重听时记录说话人、转折和最终决定。数字要与对应事件一起记，核对原文后再盲听一次。'
  return '对照原题核查限定条件，隔天遮住答案再独立做一次。'
}
const digits = { one: 1, two: 2, four: 4, six: 6 }
export type Paper = {
  id: string
  track: Track
  title: string
  source: string
  minutes: number
  topic: string
  blocks: Block[]
  local?: import('./recognition.ts').LocalMeta
}
export function listPapers(track: Track, profile?: Profile): Paper[] {
  const t = digits[track],
    pg = t < 3,
    minutes = pg ? 180 : t === 4 ? 125 : 130
  const mock = {
    id: track + '-mock-01',
    track,
    title: tracks[track] + ' · 原创全卷 01',
    source: '',
    minutes,
    topic: pg ? '完形、四篇阅读、新题型、翻译与双写作' : '写作、听力、选词、匹配、仔细阅读与翻译',
    blocks: pg ? graduatePaper(t === 1) : collegePaper(t === 4),
  }
  const past = archive
    .filter((a) => a[0].startsWith(t + '_'))
    .map(([ref, key, size, topic, guide, reading, tags]) => {
      const date = ref.slice(2),
        id = 'past-' + ref
      const source =
        'https://bu.cnies.org/posts/' +
        (pg
          ? 'graduate-entrance/english/real/en' + t + '/' + date + '-en' + t + '/'
          : 'english/cet/cet' + t + '-real/cet' + t + '-' + date + '-1/')
      const title = tracks[track] + ' · ' + date.replace('-', ' 年 ') + (pg ? ' 年' : ' 月 · 第一套')
      const blocks: Block[] = []
      const template = mock.blocks
      let n = 0
      for (const block of template) {
        const { skill } = block
        const subjective = !block.items[0].options.length
        const small = skill === 'writing' && (!pg || block.items[0].points === 10)
        const name =
          pg && skill === 'matching'
            ? '新题型'
            : skill === 'reading'
              ? (pg ? 'Text ' : '仔细阅读 ') + (1 + (n - (pg ? 20 : 45)) / 5)
              : skill === 'matching'
                ? '长篇阅读'
                : block.name
        const items = block.items.map((q) => {
          if (subjective)
            return {
              ...q,
              title: name,
              answer: '请对照原卷任务及参考资料自评。',
              why: small ? guide : tip(subjects[skill as Skill]),
              tag: subjects[skill as Skill],
            }
          const correct = key[n++]
          const count = skill === 'vocabulary' ? 15 : skill === 'matching' ? size : 4
          const tag =
            skill === 'reading'
              ? tags[n - (pg ? 21 : 46)]
              : skill === 'matching'
                ? pg
                  ? size === 8
                    ? '段落排序'
                    : ref === '1_2021'
                      ? '句子还原'
                      : '段落主旨'
                  : '同义定位'
                : skill === 'listening'
                  ? '听力理解'
                  : q.tag
          const clue = skill === 'cloze' || skill === 'vocabulary' ? gloss[ref][n - (pg ? 1 : 26)] : null
          const where = locations[ref]?.[n]
          const why = clue
            ? '本空辨析 · ' + clue + '。把 ' + correct + ' 项代入，检查上下句的逻辑关系和搭配。'
            : n === (pg ? 21 : 46)
              ? reading
              : (where
                  ? '先定位到本篇' + where + '。'
                  : skill === 'matching' && !pg
                    ? '对照长文 ' + correct + ' 段。'
                    : '') + tip(tag)
          return selected(
            '原卷第 ' + n + ' 题',
            letters.slice(0, count).split(''),
            letters.indexOf(correct),
            why,
            tag,
            q.points,
          )
        })
        blocks.push({
          name,
          skill,
          items,
          body: small
            ? '写作主题 · ' + topic
            : '请在手头原卷上阅读「' + name + '」。核对版本和题序后，在右侧答题。',
        })
      }
      return { id, track, minutes, source, title, topic, blocks }
    })
  return [mock, ...past, ...(profile?.imports || [])]
}

export function flatten(paper: Paper) {
  let n = 0
  return paper.blocks.flatMap((block, section) =>
    block.items.map((q) => ({
      ...q,
      section,
      skill: block.skill as Skill,
      label:
        paper.track === 'four' || paper.track === 'six'
          ? !q.options.length
            ? block.skill === 'writing'
              ? '写'
              : '译'
            : String(++n)
          : String(++n),
    })),
  )
}
export function grade(paper: Paper, r: Submission) {
  const rows = flatten(paper).map((q, i) => {
    const value = r.answers[i] || ''
    const objective = !!q.options.length
    const correct = objective && value === q.answer
    const earned = objective ? (correct ? q.points : 0) : !value ? 0 : r.marks[i]
    return { ...q, i, value, objective, correct, earned }
  })
  const obj = rows.filter((q) => q.objective)
  const wrong = obj.filter((q) => q.value && !q.correct && !r.fixed.includes(q.i))
  const sum = (a: typeof rows) => a.reduce((s, q) => s + (q.earned || 0), 0)
  return {
    rows,
    obj,
    wrong,
    missing: rows.filter((q) => !q.value).length,
    correct: obj.filter((q) => q.correct).length,
    raw: sum(obj),
    max: obj.reduce((s, q) => s + q.points, 0),
    total: rows.some((q) => q.earned === undefined) ? null : sum(rows),
  }
}
export function diagnose(track: Track, p: Profile) {
  const papers = listPapers(track, p)
  const sessions = (p.papers || []).flatMap((r) => {
    const paper = papers.find((a) => a.id === r.paper)
    return paper ? [{ paper, r, g: grade(paper, r) }] : []
  })
  const unique = sessions.filter((s, i) => sessions.findIndex((a) => a.r.paper === s.r.paper) === i)
  const due = unique.flatMap((s) => s.g.wrong.map((q) => ({ q, r: s.r, paper: s.paper })))
  const groups = new Map<
    string,
    { skill: Skill; tag: string; total: number; lost: number; ids: string[]; priority: number }
  >()
  const add = (skill: Skill, tag: string, lost: number, where: string, weight: number) => {
    const k = skill + tag
    const item = groups.get(k) || { skill, tag, total: 0, lost: 0, ids: [], priority: 0 }
    item.total++
    item.lost += lost
    item.priority += weight * lost
    if (lost) item.ids.push(where)
    groups.set(k, item)
  }
  for (const { g, r, paper } of unique.slice(0, 5)) {
    for (const q of g.rows) {
      if (!q.value || q.earned === undefined || r.fixed.includes(q.i)) continue
      add(
        q.skill,
        q.objective ? q.tag : subjects[q.skill],
        q.earned < q.points * (q.objective ? 1 : 0.7) ? 1 : 0,
        paper.title + ' 第 ' + q.label + ' 题',
        q.points - q.earned,
      )
    }
  }
  const { lessons } = course(track)
  for (const r of p.results
    .filter((r, i) => p.results.findIndex((a) => a.lesson === r.lesson) === i)
    .slice(0, 12)) {
    const l = lessons.find((l) => l.id === r.lesson)
    if (!l) continue
    l.questions.forEach((q, i) => {
      const tag =
        l.skill === 'reading'
          ? /infer|suggest|imply/i.test(q.stem)
            ? '推断'
            : /why/i.test(q.stem)
              ? '因果'
              : /main|title/i.test(q.stem)
                ? '主旨'
                : '细节'
          : (
              {
                matching: track === 'one' || track === 'two' ? '段落主旨' : '同义定位',
                cloze: '语篇衔接',
                vocabulary: '词性与语境',
                listening: '听力理解',
              } as Record<string, string>
            )[l.skill]
      add(l.skill, tag, Number(r.picks[i] !== q.correct), l.title + ' 第 ' + (i + 1) + ' 题', 1)
    })
  }
  const weak = [...groups.values()]
    .filter((a) => a.lost)
    .sort((a, b) => b.priority - a.priority || b.lost / b.total - a.lost / a.total)
    .slice(0, 3)
    .map((a) => {
      const pool = lessons.filter((l) => l.skill === a.skill)
      const l =
        pool.find((l) => !p.results.some((r) => r.lesson === l.id)) ||
        pool.find((l) => p.results.find((r) => r.lesson === l.id && r.correct < r.total)) ||
        pool[0]
      return { ...a, l, plan: tip(a.tag) }
    })
  return { sessions, unique, due, weak }
}
