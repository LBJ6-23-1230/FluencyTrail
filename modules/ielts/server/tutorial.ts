import { lessons } from '../content/index.ts'
import { names, shift, tokens } from '../shared/common.ts'
import { gaps, tactics, skillData } from '../shared/plan.ts'
import type { Message, State, Lesson } from '../shared/types.ts'
import { checkSentence } from './assessment.ts'

const respond = (text: string, actions: Message['actions'] = []): Message => ({
  role: 'assistant',
  source: 'local',
  text,
  actions,
})

function compareWeek(s: State, day: string) {
  const recent = shift(day, -6),
    prev = shift(day, -13)
  const windowStats = (a: string, b: string) => {
    const logs = s.logs.filter((l) => l.day >= a && l.day <= b)
    const attempts = s.attempts.filter((t) => t.day >= a && t.day <= b && t.mode !== 'retry')
    return {
      active: new Set(logs.map((l) => l.day)).size,
      minutes: Math.floor(logs.reduce((acc, l) => acc + l.seconds, 0) / 60),
      cards: logs.filter((l) => l.kind === 'cards').length,
      attempts,
    }
  }
  const now = windowStats(recent, day),
    past = windowStats(prev, shift(recent, -1))
  const out = [
    '最近 7 天（' +
      recent +
      ' 至 ' +
      day +
      '）学习 ' +
      now.active +
      ' 天，累计 ' +
      now.minutes +
      ' 分钟，完成 ' +
      now.attempts.length +
      ' 组练习和 ' +
      now.cards +
      ' 次词卡复习。',
  ]
  if (past.active)
    out.push(
      '此前 7 天学习 ' +
        past.active +
        ' 天，累计 ' +
        past.minutes +
        ' 分钟，完成 ' +
        past.attempts.length +
        ' 组。',
    )
  else out.push('前 7 天没有记录，先用本期建立参照。')
  const detail = { ...s, attempts: now.attempts }
  for (const k of ['listening', 'reading', 'writing', 'speaking'] as const) {
    const data = skillData(detail, lessons, k)
    if (!data.attempts.length) continue
    if (data.total) {
      const prior = skillData({ ...s, attempts: past.attempts }, lessons, k)
      out.push(
        names[k] +
          '答对 ' +
          data.right +
          '/' +
          data.total +
          '（' +
          data.ratio +
          '%）' +
          (prior.total ? '，前 7 天为 ' + prior.ratio + '%。题目难度可能不同。' : '。'),
      )
    } else {
      const n = data.attempts.reduce((n, a) => n + a.words, 0)
      const sec = data.attempts.reduce((n, a) => n + a.voiceSeconds, 0)
      out.push(
        names[k] +
          '练习 ' +
          data.attempts.length +
          ' 次，提交 ' +
          n +
          ' 词' +
          (sec ? '，录音 ' + sec + ' 秒' : '') +
          '。',
      )
    }
  }
  const focus = gaps(detail, lessons)[0]
  const latest = now.attempts.find((a) => !a.marks.length)
  out.push(
    focus
      ? '接下来关注“' + focus.tag + '”。' + tactics[focus.tag]
      : latest?.notes[0]?.action || '下一次优先补齐尚未练习的科目。',
  )
  return respond(out.join('\n'), [
    { label: '看学习趋势', to: 'report' },
    { label: '接下来七天', to: 'plan' },
  ])
}

function interview(l: Lesson, step: number, feedback = ''): Message {
  const questions = [l.body, ...(l.prompts || [])]
  const number = step + 1
  const intro = '口语陪练 · ' + l.section + ' · 《' + l.title + '》'
  const actions = [{ label: '进入录音练习', to: 'practice/' + l.id }]
  if (step >= questions.length)
    return respond(
      [
        intro,
        feedback,
        '本轮结束。再完整说一遍，试试去掉重复表达。下面是一种说法，注意它怎样衔接细节。',
        l.sample,
      ].join('\n'),
      actions,
    )
  return {
    ...respond(
      [
        intro,
        feedback,
        '第 ' + number + ' 轮 / ' + questions.length,
        questions[step],
        '直接输入英文回答。我会检查表达并继续追问。输入“结束陪练”退出。',
      ]
        .filter(Boolean)
        .join('\n'),
      actions,
    ),
    interview: { lessonId: l.id, step },
  }
}

// The three-turn interview is intentionally local. It only accepts built-in questions.
export function tutorial(s: State, day: string, text: string): Message | undefined {
  if (
    /(本周|一周|周报|这周|上周|近.{0,2}[7七]天).{0,7}(复盘|回顾|报告|总结|表现|学情|进步|练了|学习情况)|复盘.{0,4}(一周|本周|这周)|^周报$/.test(
      text,
    )
  )
    return compareWeek(s, day)
  if (/口语陪练|模拟口语|口语模拟|模拟考官|口语对练|开始陪练|扮演考官/.test(text)) {
    const part = /part\s*3/i.test(text) ? 'Part 3' : 'Part 1'
    const pool = lessons.filter((l) => l.skill === 'speaking' && l.section === part)
    const l = pool.find((l) => !s.chat.some((m) => m.interview?.lessonId === l.id)) || pool[0]
    if (/part\s*2/i.test(text)) {
      const turn = lessons.find((l) => l.skill === 'speaking' && l.section === 'Part 2')!
      return respond(
        'Part 2 适合完整独白。先准备 1 分钟，围绕题卡连续说 1 至 2 分钟。进入录音练习后可以回放和复盘。\n' +
          turn.body +
          '\n' +
          turn.prompts?.join('\n'),
        [{ label: '打开话题卡', to: 'practice/' + turn.id }],
      )
    }
    return interview(l, 0)
  }
  const check = text.match(
    /^(?:请|帮我)?(?:检查语法|改句子|检查句子|语法检查|批改句子|纠错|改写这句|改错|check my sentence)\s*[：:]?\s*([\s\S]+)/i,
  )
  if (check && /[a-z]/i.test(check[1])) {
    const n = checkSentence(check[1])
    return respond([n.title, n.quote, n.text, n.action].join('\n'), [
      { label: '写作训练', to: 'library/writing' },
    ])
  }
  const ctx = s.chat.at(-1)?.interview
  if (!ctx) return
  const l = lessons.find((l) => l.id === ctx.lessonId && l.skill === 'speaking')
  if (!l) return
  if (/结束|退出|停止|^stop$/i.test(text))
    return respond('口语陪练已结束。对话留在聊天记录中，正式提交的练习才会计入学情。')
  if (/跳过|下一题/.test(text)) return interview(l, ctx.step + 1, '刚才这题先跳过，稍后可以用录音重新回答。')
  if (!/[\u3400-\u9fff]/.test(text) && /[a-z]/i.test(text)) {
    const note = checkSentence(text)
    const n = tokens(text).length
    const tip =
      n < 9
        ? '再加一句解释原因或给出一个具体例子。'
        : n > 70
          ? '把细节压缩到一个有代表性的例子，避免偏题。'
          : '回听时注意理由与第一个观点之间的联系。'
    const hit = note.title === '建议复查' ? '原句 “' + note.quote + '” ' + note.action : ''
    return interview(l, ctx.step + 1, ['你输入了 ' + n + ' 词。' + tip, hit].filter(Boolean).join('\n'))
  }
  if (/提示|不会|示范|怎么答/.test(text))
    return interview(l, ctx.step, '提示　' + l.tip + '\n示范开头　' + l.sample?.split(/(?<=[.!?])\s+/)[0])
}
