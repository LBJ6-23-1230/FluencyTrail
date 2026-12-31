import { lessons, vocabulary } from '../content/index.ts'
import { available, band, dailyLog, distance, names, streak, correct } from '../shared/common.ts'
import { forecast, gaps, plan, skillData, tactics } from '../shared/plan.ts'
import { skills } from '../shared/types.ts'
import type { Action, Attempt, Lesson, Message, Skill, State } from '../shared/types.ts'
import { consult, modelName } from './model.ts'
import { tutorial } from './tutorial.ts'
export { modelName, deepReview } from './model.ts'

const action = (label: string, to: string): Action => ({ label, to })
const practice = (l: Lesson) => action('练习 · ' + l.title, 'practice/' + l.id)
const result = (a: Attempt) => action('查看作答', 'result/' + a.id)
const errors = action('打开错题本', 'errors')
const report = action('查看学情', 'report')
const calendar = action('学习计划', 'plan')
const cards = action('复习单词', 'cards/study')
function reply(text: string, ...actions: Action[]): Message {
  return { role: 'assistant', text, actions, source: 'local' }
}
const allTags = [...new Set(lessons.flatMap((l) => l.questions?.map((q) => q.tag) || []))]
const sections: [RegExp, string][] = [
  [/补词|补全单词|complete the words/i, '补全单词'],
  [/日常阅读|read in daily life/i, '日常阅读'],
  [/学术阅读|academic passage/i, '学术阅读'],
  [/听句选答|听选|choose a response/i, '听句选答'],
  [/校园对话|conversation/i, '校园对话'],
  [/校园通知|announcement/i, '校园通知'],
  [/讲座|academic talk/i, '学术讲座'],
  [/组句|造句|build a sentence/i, '组句'],
  [/邮件|email/i, '邮件写作'],
  [/学术讨论|academic discussion/i, '学术讨论'],
  [/复述|跟读|listen and repeat/i, '听后复述'],
  [/访谈|面试|interview/i, '模拟访谈'],
]
const sectionOf = (text: string) => sections.find(([re]) => re.test(text))?.[1]
const skillPatterns: Record<Skill, RegExp> = {
  listening: /听力|听写|精听|跟读|listening/i,
  reading: /阅读|reading/i,
  writing: /写作|作文|书信|writing|essay/i,
  speaking: /口语|开口|录音|发音|speaking|speak\b/i,
}
const basics: Record<Skill, string> = {
  listening:
    '听前 30 秒圈出单位和空格词性。第一遍连续听，第二遍只回放漏听处，最后看原文写出真正决定答案的词。',
  reading:
    '先用题干中的专名或数字定位，再读前后各一句。把原文和题干中的同义表达写成一对，最后检查范围与否定词。',
  writing: '动笔前把题目中的每个任务改成一个问题。写完后逐一找出回答它们的句子，再检查指代和时态。',
  speaking: '先用一句话直接回答，再补一个原因和一件具体的事。回听最卡的 10 秒，换一种更顺口的说法再录一次。',
}

function byTitle(text: string) {
  return lessons.find((l) => text.includes(l.title) || text.toLowerCase().includes(l.en.toLowerCase()))
}
function ordinal(text: string) {
  const n = text.match(/(?:第\s*([一二三四五六七八九十\d]+)\s*题|(?:question|q)\s*(\d+))/i)
  if (!n) return
  const value = n[1] || n[2]
  return (Number(value) || '零一二三四五六七八九十'.indexOf(value)) - 1
}
function minutes(text: string) {
  if (/一刻钟/.test(text)) return 15
  const hours = text.match(/(\d+(?:\.\d+)?|[一两二三四五六七八九])\s*个?(半)?\s*(小时|hours?|hr)/i)
  const mins = text.match(/(\d+|[一两二三四五六七八九十]+)\s*(分钟|分[钟鍾]?时间|min(?:ute)?s?\b)/i)
  const number = (s: string) => {
    const value = (v: string) => '零一二三四五六七八九'.indexOf(v.replace('两', '二'))
    if (s.includes('十')) {
      const [a, b] = s.split('十')
      return (a ? value(a) : 1) * 10 + (b ? value(b) : 0)
    }
    return Number(s) || (s === '0' ? 0 : value(s))
  }
  if (!hours && /半(?:个)?小时/.test(text)) return 30
  if (!hours && !mins) return
  const n = (hours ? number(hours[1]) * 60 + (hours[2] ? 30 : 0) : 0) + (mins ? number(mins[1]) : 0)
  return Math.min(240, Math.max(1, Math.round(n)))
}

function nextLesson(s: State, list: Lesson[], skill: Skill, tag?: string, section?: string, budget?: number) {
  const completed = new Set(s.attempts.map((a) => a.lessonId))
  const last = s.attempts.find((a) => list.some((l) => l.id === a.lessonId && l.skill === skill))
  const level = last?.marks.length ? (correct(last) / last.marks.length >= 0.8 ? 3 : 1) : last ? 2 : 1
  const score = (l: Lesson) =>
    (section && l.section.toLowerCase().includes(section.toLowerCase()) ? 80 : 0) +
    (tag && l.questions?.some((q) => q.tag === tag) ? 30 : 0) +
    (budget && l.minutes <= budget ? 15 : 0) +
    (completed.has(l.id) ? 0 : 10) -
    Math.abs(level - l.level)
  return list.filter((l) => l.skill === skill).sort((a, b) => score(b) - score(a))[0]
}

function explain(s: State, lesson: Lesson, index: number, supplied?: string) {
  const q = lesson.questions?.[index]
  if (!q)
    return reply('《' + lesson.title + '》没有这个题号。可以从本组练习中选择要复盘的题。', practice(lesson))
  const a = s.attempts.find((a) => a.lessonId === lesson.id && a.marks.some((m) => m.index === index))
  const mark = a?.marks.find((m) => m.index === index)
  const answer = supplied || mark?.value || '未作答'
  const your = supplied || a ? '你的答案为“' + answer.slice(0, 120) + '”。' : ''
  const prompt = '《' + lesson.title + '》第 ' + (index + 1) + ' 题 · ' + q.tag
  const extra = tactics[q.tag] || lesson.tip
  return reply(
    [
      prompt,
      q.text,
      your + '参考答案为 ' + q.answer[0] + '。',
      '定位到 “' + q.evidence + '”。' + q.why,
      '再试一次。' + extra,
    ].join('\n'),
    a ? result(a) : practice(lesson),
    errors,
  )
}

function retrospective(s: State, lesson: Lesson) {
  const history = s.attempts.filter((a) => a.lessonId === lesson.id && a.mode !== 'retry')
  const [a, b] = history
  if (!a) return reply('《' + lesson.title + '》还没有完整作答记录。' + lesson.tip, practice(lesson))
  const heading = '《' + lesson.title + '》最近一次完整练习（' + a.day + '）'
  if (a.marks.length) {
    const missed = a.marks.filter((m) => !m.correct)
    const items = missed.map((m) => '第 ' + (m.index + 1) + ' 题 ' + (lesson.questions?.[m.index]?.tag || ''))
    const first = missed[0] && lesson.questions?.[missed[0].index]
    const delta = b ? '前一次答对 ' + correct(b) + ' 题。' : ''
    return reply(
      [
        heading + '答对 ' + correct(a) + ' / ' + a.marks.length + ' 题。' + delta,
        first ? '需核对 ' + items.join('、') + '。' : '本组全对。换一组陌生材料，检验能否迁移。',
        first
          ? '先看第 ' + (missed[0].index + 1) + ' 题。' + first.why + (tactics[first.tag] || lesson.tip)
          : lesson.tip,
        '可以继续问我“第 2 题为什么？”',
      ].join('\n'),
      result(a),
      first ? errors : action('更多练习', 'library/' + lesson.skill),
    )
  }
  const count =
    lesson.skill === 'writing'
      ? '约 ' + a.words + ' 词。'
      : a.voiceSeconds
        ? '录音 ' + a.voiceSeconds + ' 秒。'
        : '文字作答约 ' + a.words + ' 词。'
  const inspect = a.notes.find((n) => n.text.includes('匹配到')) || a.notes[1]
  const focus = a.notes[0]
  const feedback = [focus, inspect]
    .filter(Boolean)
    .map((n) => n.title + ' · ' + n.text + (n.quote ? ' 原句 “' + n.quote + '” ' : '') + n.action)
  return reply(
    [heading + count, ...feedback, '再练时只改一个问题，提交后对照前一版。'].join('\n'),
    result(a),
    practice(lesson),
  )
}

function reviewMistakes(s: State, day: string, list: Lesson[], skill?: Skill, tag?: string) {
  const candidates = s.errors
    .filter(
      (e) =>
        e.stage < 3 &&
        list.some(
          (l) =>
            l.id === e.lessonId &&
            (!skill || l.skill === skill) &&
            (!tag || l.questions?.[e.index]?.tag === tag),
        ),
    )
    .sort((a, b) => a.due.localeCompare(b.due) || b.misses - a.misses)
  const e = candidates[0]
  if (!e) {
    const l = nextLesson(s, list, skill || 'listening', tag)
    return reply(
      '当前没有符合条件的待巩固题。可以先做《' + l.title + '》，提交后我会按错因安排复习。',
      practice(l),
      errors,
    )
  }
  const lesson = list.find((l) => l.id === e.lessonId)!
  const due = candidates.filter((e) => e.due <= day).length
  const detail = explain(s, lesson, e.index)
  detail.text =
    '待巩固 ' +
    candidates.length +
    ' 题，其中 ' +
    due +
    ' 题已到期。' +
    (due ? '优先看这道题。' : '下一次复习为 ' + e.due + '，现在可以先梳理错因。') +
    '\n' +
    detail.text
  return detail
}

function programme(s: State, day: string, budget?: number) {
  const limit = budget ?? s.profile.daily
  const pending = plan(s, day, lessons, limit).filter((t) => !t.done)
  if (!pending.length)
    return reply(
      '这份计划中的任务已经完成。可以用剩下的时间复述今天最难的一题，或者提前休息。',
      report,
      calendar,
    )
  const total = pending.reduce((n, t) => n + t.minutes, 0)
  const lines = pending.map((t, i) => i + 1 + '. ' + t.title + ' · ' + t.minutes + ' 分钟。' + t.description)
  const intro = budget
    ? '按 ' + limit + ' 分钟安排这次练习，不改变你的每日目标。'
    : '你的每日目标是 ' + limit + ' 分钟。'
  return reply(
    [
      intro + '待做任务约 ' + total + ' 分钟。',
      ...lines,
      total < limit
        ? '剩余时间优先回看错题证据，给最难的一题写一句错因。'
        : '每做完一项，先回忆答案依据再打开解析。',
    ].join('\n'),
    action('开始 · ' + pending[0].title, pending[0].to),
    calendar,
  )
}

function overview(s: State, day: string, list: Lesson[]) {
  const records = skills.map((k) => ({ ...skillData(s, list, k), skill: k }))
  const data = records.filter((r) => r.attempts.length)
  const daily = dailyLog(s, day)
  const snapshot =
    '今日已学习 ' + daily.minutes + ' / ' + s.profile.daily + ' 分钟，连续学习 ' + streak(s, day) + ' 天。'
  const exam = s.profile.exam && distance(day, s.profile.exam)
  const recent = s.scores[0]
  const score = recent
    ? recent.day + ' 录入的总分为 ' + band(recent) + '，目标 ' + s.profile.target.toFixed(1) + '。'
    : ''
  const standing =
    snapshot + (typeof exam === 'number' && exam >= 0 ? '距考试 ' + exam + ' 天。' : '') + score
  const weakest = recent && [...skills].sort((a, b) => recent.bands[a] - recent.bands[b])[0]
  if (!data.length && !weakest) {
    const first = plan(s, day, lessons).find((t) => t.to.startsWith('practice/'))
    return reply(
      standing +
        '\n还没有足够的练习记录判断薄弱点。先独立完成一组题，哪怕不确定也记下依据。提交后再问我“最该补哪一类题”。',
      first ? action('开始 · ' + first.title, first.to) : action('先做一组题', 'library'),
      report,
    )
  }
  const lines = data.map(
    (r) =>
      names[r.skill] +
      (r.skill === 'writing' && r.total ? '组句' : '') +
      (r.total
        ? '答对 ' + r.right + '/' + r.total + '（' + r.ratio + '%）'
        : '提交 ' + r.attempts.length + ' 次'),
  )
  const top = gaps(s, list)[0]
  const last = s.attempts.find(
    (a) => a.notes.length && !a.marks.length && list.some((l) => l.id === a.lessonId),
  )
  const next = nextLesson(
    s,
    list,
    top?.skill || weakest || records.find((r) => !r.attempts.length)?.skill || 'reading',
    top?.tag,
  )
  const priority = top
    ? '近期' +
      names[top.skill] +
      '的“' +
      top.tag +
      '”共 ' +
      top.count +
      ' 题，错 ' +
      top.miss +
      ' 题。' +
      (top.count < 3 ? '样本还小，先做一次验证。' : '') +
      (tactics[top.tag] || next.tip)
    : weakest
      ? '最近录入的成绩中，' +
        names[weakest] +
        '为 ' +
        recent.bands[weakest].toFixed(1) +
        '，可优先练习。' +
        basics[weakest]
      : last
        ? '最近一次表达练习可先改这一点。' + last.notes[0].action
        : '已交的客观题练习暂未发现失分点。再做一组陌生材料，验证表现是否稳定。'
  return reply(
    [standing, lines.length ? '非单题重练记录中，' + lines.join('，') + '。' : '', priority]
      .filter(Boolean)
      .join('\n'),
    !top && !weakest && last ? result(last) : practice(next),
    report,
  )
}

function skillAdvice(s: State, list: Lesson[], skill: Skill, text: string, tag?: string, budget?: number) {
  const section = sectionOf(text)
  const gap = gaps(s, list).find((g) => g.skill === skill && (!tag || tag === g.tag))
  const focus = tag || gap?.tag
  const lesson = nextLesson(s, list, skill, focus, section, budget)
  const attempt = s.attempts.find((a) => a.lessonId === lesson.id)
  const intro = gap
    ? '近来的' + names[skill] + '“' + gap.tag + '”共 ' + gap.count + ' 题，错 ' + gap.miss + ' 题。'
    : '先练' + names[skill] + (focus ? '的“' + focus + '”' : '') + '。'
  const advice = section ? '' : focus && tactics[focus] ? tactics[focus] : basics[skill]
  const brief =
    budget && lesson.minutes > budget
      ? '这次只用 ' +
        budget +
        ' 分钟，' +
        (lesson.skill === 'writing'
          ? '先审题并写一个段落提纲。'
          : lesson.skill === 'speaking'
            ? '先说一次开头和理由。'
            : '先定位第一题的证据。')
      : lesson.tip
  return reply(
    intro +
      advice +
      '\n《' +
      lesson.title +
      '》· ' +
      lesson.section +
      '，完整练习约 ' +
      lesson.minutes +
      ' 分钟。' +
      brief +
      (lesson.section === '模拟访谈' ? '\n' + lesson.body : ''),
    practice(lesson),
    attempt ? result(attempt) : action('更多' + names[skill], 'library/' + skill),
  )
}

// A mini drill requires only the last question in the conversation. The canonical answer
// comes from the built-in vocabulary, never from free-form prior assistant text.
function miniQuiz(s: State, day: string, text: string, prior: string) {
  const answer = text.match(/^(?:我选|选|答案是|应该是)?\s*([abc])\s*[。.!！]?$/i)?.[1].toUpperCase()
  const lastWord = prior.match(/^词汇小测 · (.+)\n/)?.[1]
  if (lastWord && (answer || /答案|不知道|不清楚|没记住/.test(text))) {
    const item = vocabulary.find((w) => w.word === lastWord)
    if (item) {
      const letter = prior.split('\n').find((line) => line.slice(3) === item.meaning)?.[0]
      if (letter && 'ABC'.includes(letter))
        return reply(
          [
            answer === letter ? '答对了。' : '答案是 ' + letter + '。',
            item.word + ' · ' + item.meaning,
            item.example,
            '试着替换例句中的一个细节再说一遍。回复“下一题”继续，进入词卡练习可记录复习进度。',
          ].join('\n'),
          cards,
        )
    }
  }
  if (
    !/考我.{0,6}(词|vocab)|词汇小测|单词测验|单词测试|quiz me|vocab(?:ulary)? quiz/i.test(text) &&
    !(/下一题|再来|继续/.test(text) && (lastWord || prior.includes('进入词卡练习')))
  )
    return
  const recent = new Set(s.chat.flatMap((m) => m.text.match(/^词汇小测 · (.+)\n/)?.[1] || []))
  const due = s.cards.filter((c) => c.due <= day && !recent.has(c.word))
  const seed = s.revision + s.chat.length + Number(day.slice(-2))
  const item =
    vocabulary.find((w) => due.some((c) => c.word === w.word)) ||
    vocabulary.find((w, i) => i >= seed % vocabulary.length && !recent.has(w.word)) ||
    vocabulary.find((w) => !recent.has(w.word)) ||
    vocabulary[0]
  const options = new Set<string>()
  for (const word of [...vocabulary.slice(seed % vocabulary.length), ...vocabulary]) {
    if (word.meaning !== item.meaning) options.add(word.meaning)
    if (options.size === 2) break
  }
  const choices = [...options]
  choices.splice(seed % 3, 0, item.meaning)
  return reply(
    [
      '词汇小测 · ' + item.word,
      '在这句话中，目标词是什么意思？',
      item.example,
      ...choices.map((option, i) => 'ABC'[i] + '. ' + option),
      '回复 A、B 或 C。',
    ].join('\n'),
  )
}

function localAnswer(s: State, day: string, question: string, prior: string) {
  const list = available(lessons, s.profile.track)
  const text = question.normalize('NFKC').trim()
  const named = byTitle(text)
  const previous = byTitle(prior) || byTitle(s.chat.at(-2)?.text || '')
  const skill =
    list.find((l) => l.section === sectionOf(text))?.skill ?? skills.find((k) => skillPatterns[k].test(text))
  const tag = allTags.find((t) => text.includes(t))
  const match = tag && list.find((l) => l.questions?.some((q) => q.tag === tag))
  const subject = skill || (match ? match.skill : undefined)
  const number = ordinal(text)
  const continuing =
    /这[个道组题]|刚才|上[个道次]|再[说看讲练]|为什么|为啥|继续|怎么改|然后呢|具体点|接着|换一|下一题|why\??$/i.test(
      text,
    )
  const context =
    named ||
    (previous && (!subject || previous.skill === subject) && (number !== undefined || continuing)
      ? previous
      : undefined)
  const latest = s.attempts.find((a) =>
    list.some((l) => l.id === a.lessonId && (!subject || l.skill === subject)),
  )
  const budget = minutes(text)

  if (number !== undefined || (context && /下一题/.test(text))) {
    const index = number ?? (ordinal(prior) ?? -1) + 1
    const last = s.attempts.find(
      (a) => a.marks.length && list.some((l) => l.id === a.lessonId && (!subject || l.skill === subject)),
    )
    const lesson = context || lessons.find((l) => l.id === last?.lessonId)
    if (!lesson?.questions)
      return reply('请带上练习名称和题号，例如“请讲解《录音室改期》第 1 题”。', action('打开题库', 'library'))
    return explain(s, lesson, index, text.match(/我的答案是[“"](.+?)[”"]/u)?.[1])
  }
  if (context && /复盘|回顾|分析|批改|点评|回答|反馈|练得|怎么改/.test(text)) return retrospective(s, context)
  if (context?.questions && /为什么|为何|为啥|看不懂|具体点|why/i.test(text)) {
    const a = s.attempts.find((a) => a.lessonId === context.id)
    return explain(s, context, ordinal(prior) ?? a?.marks.find((m) => !m.correct)?.index ?? 0)
  }
  if (named)
    return reply(
      '《' +
        named.title +
        '》· ' +
        named.section +
        '\n' +
        named.tip +
        '\n' +
        (named.strategy || basics[named.skill]),
      practice(named),
    )
  if (/错题|做错|错了|易错|错因|丢分题|mistakes?/i.test(text))
    return reviewMistakes(s, day, list, subject, tag)
  if (/复盘|回顾|上次练习|最近.{0,4}练习|最近.{0,4}作答|改[一改下]*我的|帮我批改/.test(text)) {
    const lesson = list.find((l) => l.id === latest?.lessonId)
    if (lesson) return retrospective(s, lesson)
    if (subject) return skillAdvice(s, list, subject, text, tag, budget)
    return overview(s, day, list)
  }
  if (
    /一周|本周计划|下周计划|七天|7\s*天|week(?:ly)? plan/i.test(text) &&
    !/学情|总结|表现|记录/.test(text)
  ) {
    const week = forecast(s, day, lessons)
    return reply(
      '按目前的目标预排未来 7 天，完成情况会影响后续安排。\n' +
        week
          .map((d) => d.date.slice(5) + '  ' + d.tasks.map((t) => t.title + (t.done ? ' ✓' : '')).join('、'))
          .join('\n'),
      calendar,
    )
  }
  if (
    /薄弱|弱项|学情|短板|差距|进度|情况|水平|弱点|提分|突破口|进步|表现|分数|估分|成绩|目标分|哪[门一科]|最该补|progress|weak|score/i.test(
      text,
    ) &&
    !subject
  )
    return overview(s, day, list)
  if (subject) return skillAdvice(s, list, subject, text, tag, budget)
  if (context && continuing) {
    const last = s.attempts.find((a) => a.lessonId === context.id)
    if (last && /怎么改|具体点|继续讲|为啥|为什么/.test(text)) return retrospective(s, context)
    const others = list.filter((l) => l.id !== context.id)
    return skillAdvice(s, others, context.skill, context.section, tag, budget)
  }
  if (
    budget !== undefined ||
    /今天|计划|安排|先学|先练|先做|下一步|推荐|开始|任务|备考|怎么学|怎么练|如何学|plan|today|start/i.test(
      text,
    )
  )
    return programme(s, day, budget)
  const word = [...s.cards, ...vocabulary].find((w) => {
    const target = text
      .toLowerCase()
      .replace(/^(?:解释(?:一下)?|请解释|查词|查询|what does|define)\s*/i, '')
      .replace(/(?:怎么用|什么意思|的意思|是什么|怎么记|mean)?[？?!.。]*$/i, '')
      .trim()
    return target === w.word.toLowerCase()
  })
  if (word)
    return reply(
      [word.word + ' · ' + word.meaning, word.example, '先遮住中文，用自己的经历换写一个句子，再核对搭配。']
        .filter(Boolean)
        .join('\n'),
      cards,
    )
  if (/单词|词汇|生词|词卡|词本|背词|vocab/i.test(text)) {
    const due = s.cards.filter((c) => c.due <= day)
    const next = due[0] || vocabulary.find((v) => !s.cards.some((c) => c.word === v.word))
    return reply(
      [
        '词本共 ' + s.cards.length + ' 个词，今天到期 ' + due.length + ' 个。',
        next
          ? '先回忆 ' + next.word + ' 的含义，再用它说一个句子。' + next.example
          : '换一个主题，把三个熟词串成一段话。',
        '回复“考我一个单词”可以马上小测。',
      ].join('\n'),
      cards,
    )
  }
  if (/复习|巩固/.test(text)) {
    if (s.errors.some((e) => e.stage < 3 && e.due <= day)) return reviewMistakes(s, day, list)
    if (s.cards.some((c) => c.due <= day))
      return reply('今天优先复习到期词卡。先说出一个自己的例句，再翻面检查。', cards)
    return programme(s, day)
  }
  const prompt = s.attempts.length
    ? '可以问“分析我的薄弱点”或“复盘最近错题”。'
    : '可以先说“我只有 15 分钟”，我会排一份短计划。'
  return reply(
    '本地教练能安排练习、复盘作答并带你做词汇小测。' +
      prompt +
      '\n也可以直接输入“练口语复述”“考我一个单词”或题库中的英文单词。开放式答疑和精批需要在设置中启用模型。',
    calendar,
    report,
    action('设置', 'settings'),
  )
}

export async function ask(state: State, day: string, question: string): Promise<Message> {
  const lesson = tutorial(state, day, question.normalize('NFKC').trim())
  if (lesson) return lesson
  const prior = state.chat.at(-1)?.role === 'assistant' ? state.chat.at(-1)!.text : ''
  const quiz = miniQuiz(state, day, question.normalize('NFKC').trim(), prior)
  if (quiz) return quiz
  const local = localAnswer(state, day, question, prior)
  if (!state.profile.cloud) return local
  try {
    if (!modelName()) throw new Error()
    const text = await consult(state, question, local.text)
    return { ...local, text, source: 'cloud' }
  } catch {
    return { ...local, source: 'fallback', text: '模型暂不可用，先看本地教练的建议。\n' + local.text }
  }
}
