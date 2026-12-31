import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lessons, vocabulary } from '../content/index.ts'
import { emptyState, correct } from '../shared/common.ts'
import type { Lesson, Submission, State } from '../shared/types.ts'
import { assess } from '../server/assessment.ts'
import { ask, deepReview, modelName } from '../server/coach.ts'

const today = '2026-08-01'
const studio = lessons.find((l) => l.id === 'l-studio')!
const reading = lessons.find((l) => l.id === 'r-words0')!
const essay = lessons.find((l) => l.section === '学术讨论')!
const talk = lessons.find((l) => l.skill === 'speaking' && l.section === '模拟访谈')!
function attempt(l: Lesson, extras: Partial<Submission> = {}) {
  return assess(
    l,
    {
      id: 'submission1',
      lessonId: l.id,
      mode: 'study',
      text: '',
      answers: [],
      seconds: 100,
      voiceSeconds: 0,
      ...extras,
    },
    today,
  )
}
function learner(): State {
  const s = emptyState()
  s.attempts = [
    attempt(studio, {
      answers: ['Tuesday', 'One musician is in class.', 'At two', 'Microphones', 'A list of musicians'],
    }),
    attempt(reading, { id: 'submission2', answers: reading.questions!.map((q) => q.answer[0]) }),
  ]
  s.errors = [{ lessonId: studio.id, index: 0, stage: 0, misses: 1, due: today, note: '' }]
  return s
}

test('all built-in accepted variants are recognised, with case and final punctuation ignored', () => {
  for (const lesson of lessons.filter((l) => l.questions?.length)) {
    const qs = lesson.questions!
    assert.equal(correct(attempt(lesson)), 0)
    assert.equal(
      correct(attempt(lesson, { answers: qs.map((q) => '  ' + q.answer[0].toUpperCase() + '。 ') })),
      qs.length,
    )
    for (const [index, q] of qs.entries()) {
      for (const variant of q.answer) {
        const answers = Array<string>(qs.length).fill('')
        answers[index] = variant
        const retry = attempt(lesson, { mode: 'retry', index, answers })
        assert.deepEqual(retry.marks, [{ index, value: variant, correct: true }])
      }
    }
  }
})
test('typographic variants accepted but spelling, plural, wrong time and partial answers rejected', () => {
  assert.equal(
    correct(
      attempt(studio, {
        answers: [
          'thursDAY',
          'One musician is in class.',
          'At two',
          '“Microphones”',
          '  A list of musicians．',
        ],
      }),
    ),
    5,
  )
  assert.equal(correct(attempt(studio, { answers: ['Thurday', '7:51', '6', 'aprons', 'baker'] })), 0)
  assert.throws(() => attempt(reading, { mode: 'retry', index: 99 }), /题目/)
})
test('writing has four dimensions with quoted evidence and separate recommendations by task', () => {
  const text = 'People is more active on these streets. People here meet new people, for example.\nI agree.'
  const a = attempt(essay, { text })
  assert.equal(a.marks.length, 0)
  assert.equal(a.notes.length, 4)
  assert.match(a.notes[0].text, /100 词/)
  assert.match(a.notes[1].text, /2 个非空段落/)
  assert.match(a.notes[2].text, /people.+3 次/)
  assert.match(a.notes[3].action, /复数主语/)
  assert.match(a.notes[3].quote!, /People is/)
  const letter = lessons.find((l) => l.section === '邮件写作')!
  assert.match(attempt(letter, { text: 'Dear Mia, could we meet?' }).notes[0].text, /检测到称呼/)
})
test('Repeat transcript identifies missing and inserted words', () => {
  const l = lessons.find((l) => l.section === '听后复述')!
  const notes = attempt(l, { text: l.body.replace('library', 'gallery') }).notes
  assert.match(notes[1].text, /library/)
  assert.match(notes[1].text, /gallery/)
  assert.match(attempt(l, { text: l.body }).notes[1].text, /错位 · 未发现/)
})
test('Oral feedback depends on available evidence', () => {
  const a = attempt(talk, { voiceSeconds: 43 })
  assert.equal(a.notes.length, 4)
  assert.match(a.notes[0].action, /45 秒/)
  assert.match(a.notes[1].text, /缺少英文转写/)
  assert.match(a.notes[3].text, /未分析音频/)
  const b = attempt(talk, { text: 'I have a dog.' })
  assert.doesNotMatch(b.notes[0].text, /词\/分钟/)
  const c = attempt(talk, { text: 'I have a dog.', voiceSeconds: 20 })
  assert.match(c.notes[0].text, /若文本与录音完整对应，约 12 词\/分钟/)
})
test('first use and analytics rely on recorded evidence, excluding single-item retries', async () => {
  const initial = await ask(emptyState(), today, '分析我的薄弱点')
  assert.match(initial.text, /还没有足够/)
  const s = learner()
  s.attempts.unshift(attempt(studio, { id: 'retry1', mode: 'retry', index: 0, answers: ['Thursday'] }))
  const a = await ask(s, today, '我的学情')
  assert.match(a.text, /听力答对 4\/5/)
  assert.match(a.text, /阅读答对 5\/5/)
  assert.match(a.text, /信息更正/)
  assert.equal(a.source, 'local')
})
test('feedback actions round trip lesson references, follow-up ordinals and wrong-answer evidence', async () => {
  const s = learner()
  const q = '请复盘我的阅读练习《校园菜园》，给我下一步训练建议。'
  const response = await ask(s, today, q)
  assert.match(response.text, /5 \/ 5/)
  s.chat.push({ role: 'user', text: q }, response)
  const next = await ask(s, today, '第三题为什么？')
  assert.match(next.text, /water/)
  assert.match(next.text, /浇水/)
  const wrong = await ask(s, today, '请讲解《录音室改期》第 1 题，我的答案是“Tuesday”。')
  assert.match(wrong.text, /Thursday/)
  assert.match(wrong.text, /Tuesday/)
  assert.equal(wrong.actions?.[0].to, 'result/submission1')
  const errors = await ask(s, today, '复盘最近错题')
  assert.match(errors.text, /1 题已到期/)
  assert.match(errors.text, /a group canceled on Thursday/)
})
test('natural-language time budgets, short exercises and a rolling week without mutating state', async () => {
  const s = emptyState()
  for (const [phrase, budget] of [
    ['我今天只有 15 分钟', 15],
    ['安排半小时', 30],
    ['我有二十分钟', 20],
    ['一个半小时', 90],
    ['10 minutes', 10],
  ] as const) {
    const a = await ask(s, today, phrase)
    assert.ok(a.text.includes('按 ' + budget + ' 分钟'), a.text)
    assert.ok(Number(a.text.match(/待做任务约 (\d+)/)?.[1]) <= budget)
  }
  const week = await ask(s, today, '未来一周要学什么')
  assert.match(week.text, /08-07/)
  assert.deepEqual(s, emptyState())
  const skill = await ask(s, today, '今天只有 5 分钟，如何练习写作 学术讨论？')
  assert.match(skill.text, /5 分钟/)
  assert.match(skill.text, /提纲/)
})
test('skill recommendations honour the test type and requested section', async () => {
  const s = emptyState()
  const prompt = await ask(s, today, '写作邮件有什么建议？')
  assert.equal(lessons.find((l) => 'practice/' + l.id === prompt.actions?.[0].to)?.section, '邮件写作')
  const speaking = await ask(s, today, '帮我练口语 模拟访谈')
  const l = lessons.find((l) => 'practice/' + l.id === speaking.actions?.[0].to)
  assert.equal(l?.section, '模拟访谈')
  assert.equal(l?.skill, 'speaking')
  assert.ok(speaking.text.includes(l!.body))
})
test('vocabulary drills accept answers, reveal the example and rotate to another term', async () => {
  const s = emptyState()
  const start = await ask(s, today, '考我一个单词')
  const word = vocabulary.find((w) => w.word === start.text.split('\n')[0].split(' · ')[1])!
  assert.ok(word)
  s.chat.push(start)
  const letter = start.text.split('\n').find((l) => l.endsWith('. ' + word.meaning))![0]
  const response = await ask(s, today, letter.toLowerCase())
  assert.match(response.text, /答对了/)
  s.chat.push(response)
  const more = await ask(s, today, '下一题')
  assert.match(more.text, /词汇小测/)
  assert.notEqual(more.text.split('\n')[0], start.text.split('\n')[0])
  const lookup = await ask(s, today, word.word)
  assert.ok(lookup.text.includes(word.meaning))
})

test('model consent, bounded request, failure recovery and private data minimisation', async (t) => {
  const prior = { ...process.env }
  const keys = ['LLM_BASE_URL', 'LLM_MODEL', 'LLM_API_KEY', 'LLM_TIMEOUT_MS']
  t.after(() => {
    for (const k of keys) {
      if (prior[k] === undefined) delete process.env[k]
      else process.env[k] = prior[k]
    }
  })
  for (const k of keys) delete process.env[k]
  const s = learner()
  s.profile.name = 'private learner name'
  s.attempts.unshift(attempt(essay, { text: 'Private essay opening.' }))
  assert.equal(modelName(), '')
  process.env.LLM_BASE_URL = 'http://provider.invalid/v1'
  process.env.LLM_MODEL = 'test-model'
  assert.equal(modelName(), '')
  process.env.LLM_BASE_URL = 'https://provider.invalid/v1/'
  assert.equal(modelName(), '')
  process.env.LLM_API_KEY = 'private-test-secret'
  assert.equal(modelName(), 'test-model')
  const requests: Array<{ url: string; options: RequestInit }> = []
  let output = '<think>internal thoughts</think>目标清楚，先练第一题。'
  t.mock.method(globalThis, 'fetch', async (url: URL, options: RequestInit) => {
    requests.push({ url: String(url), options })
    return Response.json({ choices: [{ message: { content: output } }] })
  })
  await ask(s, today, '我只有十分钟')
  await assert.rejects(deepReview(s, s.attempts[0]), /启用模型/)
  assert.equal(requests.length, 0)
  s.profile.cloud = true
  const res = await ask(s, today, '我只有十分钟')
  assert.equal(res.source, 'cloud')
  assert.equal(res.text, '目标清楚，先练第一题。')
  assert.equal(requests[0].url, 'https://provider.invalid/v1/chat/completions')
  assert.equal(requests[0].options.redirect, 'error')
  assert.doesNotMatch(
    String(requests[0].options.body),
    /private learner name|Private essay|private-test-secret/,
  )
  const review = await deepReview(s, s.attempts[0])
  assert.match(review, /目标清楚/)
  assert.match(String(requests[1].options.body), /Private essay opening/)
  await assert.rejects(deepReview(s, attempt(talk, { voiceSeconds: 17 })), /英文转写/)
  output = 'private-test-secret'
  const fallback = await ask(s, today, '分析我的薄弱点')
  assert.equal(fallback.source, 'fallback')
  assert.match(fallback.text, /信息更正/)
  assert.doesNotMatch(fallback.text, /private-test-secret/)
  await assert.rejects(deepReview(s, s.attempts[0]), /模型没有返回可用反馈/)
})

test('Coach routes all twelve English task names to the correct exercise', async () => {
  for (const name of new Set(lessons.map((l) => l.taskName))) {
    const response = await ask(emptyState(), today, '练习 ' + name)
    assert.equal(
      lessons.find((l) => 'practice/' + l.id === response.actions?.[0].to)?.taskName,
      name,
      response.text,
    )
  }
})
