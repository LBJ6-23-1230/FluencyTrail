import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { emptyState, shift } from '../shared/common.ts'
import { skills } from '../shared/types.ts'
import type { State, Attempt } from '../shared/types.ts'
import { lessons } from '../content/index.ts'
import { assess } from './assessment.ts'

export class InputError extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}
export function ensure(ok: unknown, message: string): asserts ok {
  if (!ok) throw new InputError(message)
}
const id = z.string().regex(/^[\w-]{1,100}$/)
const day = z.iso.date()
const seconds = z.int().min(0).max(21600)
const band = z.number().min(1).max(6).multipleOf(0.5)
const short = z.string().trim().min(1).max(80)
const lessonId = id.refine((v) => lessons.some((l) => l.id === v))
const profile = z.object({
  name: z.string().trim().min(1).max(24),
  track: z.enum(['iBT']),
  target: band.min(1),
  daily: z.int().min(5).max(240),
  exam: z.union([day, z.literal('')]),
  focus: z.enum([...skills, 'auto']),
  cloud: z.boolean(),
})
const score = z.object({
  comparable: z.int().min(0).max(120).optional(),
  id,
  day,
  bands: z.object({ listening: band, reading: band, writing: band, speaking: band }),
  label: short,
})
const word = z.object({
  word: short,
  meaning: z.string().trim().min(1).max(240),
  example: z.string().trim().max(600),
  topic: short,
})
const card = word.extend({ stage: z.int().min(0).max(8), due: day, times: z.int().min(0) })
const mark = z.object({
  index: z.int().min(0),
  value: z.string().max(500),
  correct: z.boolean(),
  dueReview: z.boolean().optional(),
})
const note = z.object({
  title: z.string(),
  text: z.string(),
  action: z.string(),
  quote: z.string().optional(),
})
const mode = z.enum(['study', 'timed', 'retry'])
const input = z.object({
  id,
  lessonId,
  seconds,
  voiceSeconds: seconds,
  text: z.string().max(20000),
  answers: z.array(z.string().max(500)).max(50),
  index: z.int().min(0).optional(),
  mode,
})
const attempt = input.omit({ answers: true, index: true }).extend({
  day,
  created: z.int().min(0),
  words: z.int().min(0),
  notes: z.array(note),
  marks: z.array(mark),
  deep: z.string().optional(),
})
const error = z.object({
  lessonId,
  index: z.int().min(0),
  misses: z.int().positive(),
  stage: z.int().min(0).max(3),
  due: day,
  note: z.string().max(600),
})
const backup = z.object({
  profile,
  revision: z.int().min(0),
  attempts: z.array(attempt),
  cards: z.array(card),
  errors: z.array(error),
  scores: z.array(score),
  pins: z.array(lessonId),
  logs: z.array(
    z.object({
      day,
      seconds,
      kind: z.enum(['study', 'cards']),
      lessonId: lessonId.optional(),
      count: z.int().min(0),
    }),
  ),
  chat: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      text: z.string(),
      source: z.enum(['local', 'cloud', 'fallback']).optional(),
      interview: z.object({ lessonId, step: z.int().min(0).max(8) }).optional(),
      actions: z.array(z.object({ label: short, to: z.string().regex(/^[a-z0-9_/-]+$/i) })).optional(),
    }),
  ),
})
export class Store {
  db: DatabaseSync
  constructor(directory: string) {
    if (directory !== ':memory:') mkdirSync(directory, { recursive: true })
    this.db = new DatabaseSync(directory === ':memory:' ? directory : join(directory, 'pace-toefl.sqlite'))
    this.db.exec(
      'PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS learner (id INTEGER PRIMARY KEY, body TEXT NOT NULL, revision INTEGER NOT NULL)',
    )
    this.db.prepare('INSERT OR IGNORE INTO learner VALUES (1,?,0)').run(JSON.stringify(emptyState()))
  }
  load(): State {
    const row = this.db.prepare('SELECT body FROM learner WHERE id=1').get()!
    return JSON.parse(String(row.body))
  }
  commit(state: State, revision: number) {
    state.revision = revision + 1
    const body = JSON.stringify(state)
    ensure(Buffer.byteLength(body) < 15_000_000, '学习档案超过 15 MB，请先导出备份并精简历史。')
    const result = this.db
      .prepare('UPDATE learner SET body=?, revision=? WHERE id=1 AND revision=?')
      .run(body, state.revision, revision)
    if (!result.changes) throw new InputError('其他窗口更新了档案，请刷新后重试。', 409)
    return state
  }
  close() {
    this.db.close()
  }
}

const key = (s: string) => s.trim().toLowerCase()
function addAttempt(s: State, a: Attempt) {
  s.attempts.unshift(a)
  s.logs.push({ day: a.day, kind: 'study', lessonId: a.lessonId, count: 1, seconds: a.seconds })
  for (const m of a.marks) {
    let e = s.errors.find((e) => e.lessonId === a.lessonId && e.index === m.index)
    if (e && e.stage < 3 && e.due <= a.day) m.dueReview = true
    if (!m.correct) {
      if (!e) {
        e = { lessonId: a.lessonId, index: m.index, misses: 0, due: a.day, stage: 0, note: '' }
        s.errors.unshift(e)
      }
      e.misses++
      e.stage = 0
      e.due = shift(a.day, 1)
    } else if (e && e.stage < 3 && e.due <= a.day) {
      e.stage++
      e.due = shift(a.day, [1, 3, 7, 14][e.stage])
    }
  }
}
export function update(s: State, action: string, payload: unknown, today: string) {
  switch (action) {
    case 'profile':
      s.profile = profile.parse(payload)
      break
    case 'pin': {
      const l = lessonId.parse(payload)
      s.pins = s.pins.includes(l) ? s.pins.filter((i) => i !== l) : [l, ...s.pins]
      break
    }
    case 'submit': {
      const sub = input.parse(payload)
      if (s.attempts.some((a) => a.id === sub.id)) break
      const l = lessons.find((l) => l.id === sub.lessonId)!
      ensure((sub.mode === 'retry') === (sub.index !== undefined), '练习模式不匹配')
      if (sub.index !== undefined) ensure(l.questions?.[sub.index], '找不到该题')
      if (l.questions) {
        const answered =
          sub.index == null
            ? l.questions.some((_, i) => sub.answers[i]?.trim())
            : sub.answers[sub.index]?.trim()
        ensure(answered, '请至少作答一道题再提交。')
      } else
        ensure(
          /[a-z]/i.test(sub.text) || (l.skill === 'speaking' && sub.voiceSeconds > 0),
          '请先用英文作答或完成录音。',
        )
      addAttempt(s, assess(l, sub, today))
      break
    }
    case 'errorNote': {
      const p = error.pick({ lessonId: true, index: true, note: true }).parse(payload)
      const e = s.errors.find((e) => e.lessonId === p.lessonId && e.index === p.index)
      ensure(e, '无此错题')
      e.note = p.note
      break
    }
    case 'addCard': {
      const w = word.parse(payload)
      ensure(!s.cards.some((c) => key(c.word) === key(w.word)), '该词已在词本中')
      s.cards.unshift({ ...w, times: 0, due: today, stage: 0 })
      break
    }
    case 'deleteCard': {
      const w = short.parse(payload)
      s.cards = s.cards.filter((c) => c.word !== w)
      break
    }
    case 'rateCard': {
      const p = z.object({ word, grade: z.enum(['again', 'hard', 'good', 'easy']), seconds }).parse(payload)
      let c = s.cards.find((c) => key(c.word) === key(p.word.word))
      if (!c) {
        c = { ...p.word, times: 0, due: today, stage: 0 }
        s.cards.unshift(c)
      }
      if (p.grade === 'again') c.stage = 0
      else if (p.grade === 'hard') c.stage = Math.max(1, c.stage - 1)
      else if (c.due <= today) c.stage = Math.min(8, c.stage + (p.grade === 'easy' ? 2 : 1))
      if (c.due <= today || p.grade === 'hard' || p.grade === 'again')
        c.due =
          p.grade === 'hard' ? shift(today, 1) : shift(today, [0, 1, 3, 7, 14, 30, 60, 90, 180][c.stage])
      c.times++
      s.logs.push({ kind: 'cards', seconds: p.seconds, day: today, count: 1 })
      break
    }
    case 'score': {
      const record = score.parse(payload)
      ensure(record.day <= today, '成绩日期不能晚于今天。')
      s.scores = [record, ...s.scores.filter((x) => x.id !== record.id)].sort((a, b) =>
        b.day.localeCompare(a.day),
      )
      break
    }
    case 'deleteScore': {
      const v = id.parse(payload)
      s.scores = s.scores.filter((r) => r.id !== v)
      break
    }
    case 'clearChat':
      s.chat = []
      break
    case 'restore': {
      const data = z.object({ format: z.literal('pace-toefl-v1'), state: backup }).parse(payload).state
      for (const e of data.errors)
        ensure(lessons.find((l) => l.id === e.lessonId)?.questions?.[e.index], '备份包含未知错题。')
      for (const a of data.attempts)
        for (const m of a.marks)
          ensure(lessons.find((l) => l.id === a.lessonId)?.questions?.[m.index], '备份包含未知题目。')
      ensure(new Set(data.cards.map((c) => key(c.word))).size === data.cards.length, '备份内有重复单词。')
      Object.assign(s, data, { profile: { ...data.profile, cloud: false } })
      break
    }
    case 'reset':
      ensure(payload === '清空学习档案', '确认语不匹配')
      Object.assign(s, emptyState())
      break
    default:
      throw new InputError('不支持的操作', 404)
  }
}
