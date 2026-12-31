import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createApp } from '../server/app.ts'
import { Store, update } from '../server/store.ts'
import { ask } from '../server/coach.ts'
import { lessons, vocabulary } from '../content/index.ts'
import { emptyState, shift, streak, band } from '../shared/common.ts'
import { plan, forecast, skillData } from '../shared/plan.ts'
import { skills } from '../shared/types.ts'
import type { Submission } from '../shared/types.ts'

const day = '2026-12-31'
const first: Submission = {
  id: 'first',
  lessonId: 'l-studio',
  mode: 'study',
  seconds: 420,
  voiceSeconds: 0,
  text: '',
  answers: ['Tuesday', 'One musician is in class.', 'At two', 'Microphones', 'A list of musicians'],
}

test('first pass, early retry, scheduled review and reactivation', () => {
  const s = emptyState()
  const original = plan(s, day, lessons).map((t) => t.to)
  update(s, 'submit', first, day)
  update(s, 'submit', first, day)
  assert.equal(s.logs.length, 1)
  assert.equal(s.attempts.length, 1)
  assert.equal(s.errors.length, 1)
  const error = s.errors[0]
  assert.equal(error.due, '2027-01-01')
  const retry = { ...first, mode: 'retry', index: 0, answers: ['Thursday'] }
  update(s, 'submit', { ...retry, id: 'early' }, day)
  assert.equal(error.stage, 0)
  assert.deepEqual(
    plan(s, day, lessons).map((t) => t.to),
    original,
  )
  assert(plan(s, day, lessons)[0].done)
  for (const [stage, d] of [1, 4, 11].entries()) {
    const date = shift(day, d)
    const before = plan(s, date, lessons)
    assert.equal(before[0].to, 'errors')
    assert(!before[0].done)
    update(s, 'submit', { ...retry, id: 'retry' + d }, date)
    assert.equal(error.stage, stage + 1)
    const after = plan(s, date, lessons)
    assert.deepEqual(
      before.map((t) => t.to),
      after.map((t) => t.to),
    )
    assert(after[0].done)
  }
  assert.equal(skillData(s, lessons, 'listening').ratio, 80)
  update(s, 'submit', { ...first, id: 'again' }, shift(day, 12))
  assert.equal(error.stage, 0)
  assert.equal(error.misses, 2)
  assert.equal(streak(s, shift(day, 12)), 2)
})
test('plans stay inside time budget, skip incompatible material and distinguish written priorities', () => {
  for (const track of ['iBT'] as const)
    for (const skill of skills) {
      const s = emptyState()
      s.profile.track = track
      s.profile.focus = skill
      for (let n = 1; n <= 240; n++) {
        const t = plan(s, day, lessons, n)
        assert(t.length && t.every((t) => t.minutes > 0))
        assert(t.reduce((sum, a) => sum + a.minutes, 0) <= n)
        assert.equal(new Set(t.map((t) => t.to)).size, t.length)
        for (const row of t) {
          const l = lessons.find((l) => 'practice/' + l.id === row.to)
          if (l?.track) assert.equal(l.track, track)
        }
      }
      if (skill === 'writing') assert.equal(plan(s, day, lessons, 20)[0].skill, 'writing')
      const state = structuredClone(s)
      const forecasted = forecast(s, day, lessons)
      assert.equal(forecasted.length, 7)
      assert.deepEqual(s, state)
    }
})
test('spaced cards and backup round trip with cloud opt-in cleared', () => {
  const s = emptyState()
  const w = vocabulary[0]
  update(s, 'addCard', w, day)
  assert.throws(() => update(s, 'addCard', w, day))
  update(s, 'rateCard', { word: w, seconds: 20, grade: 'good' }, day)
  assert.equal(s.cards[0].due, shift(day, 1))
  update(s, 'rateCard', { word: w, seconds: 20, grade: 'easy' }, shift(day, 1))
  assert.equal(s.cards[0].due, shift(day, 8))
  update(s, 'rateCard', { word: w, seconds: 20, grade: 'again' }, shift(day, 8))
  assert.equal(s.cards[0].stage, 0)
  assert.equal(s.cards[0].due, shift(day, 8))
  update(s, 'submit', first, day)
  s.profile.cloud = true
  const restored = emptyState()
  update(restored, 'restore', { format: 'pace-toefl-v1', state: s }, day)
  assert.equal(restored.profile.cloud, false)
  assert.deepEqual(restored.attempts, s.attempts)
  assert.deepEqual(restored.cards, s.cards)
  assert.throws(() =>
    update(
      s,
      'restore',
      { format: 'pace-toefl-v1', state: { ...s, errors: [{ ...s.errors[0], index: 500 }] } },
      day,
    ),
  )
  assert.throws(() => update(s, 'reset', 'wrong', day))
})
test('score rounding, recency and validation', () => {
  const s = emptyState()
  const record = {
    id: 'm',
    day,
    label: 'Practice',
    bands: { listening: 6, reading: 5, speaking: 4.5, writing: 3.5 },
  }
  assert.equal(band(record), '5.0')
  record.bands.listening = 4
  assert.equal(band(record), '4.5')
  update(s, 'score', record, day)
  assert.equal(plan(s, day, lessons)[0].skill, 'writing')
  assert.throws(() => update(s, 'score', { ...record, day: shift(day, 1) }, day))
  assert.throws(() => update(s, 'score', { ...record, bands: { ...record.bands, writing: 7.2 } }, day))
})
test('oral practice continues across turns, grammar and weekly advice are evidence-based', async () => {
  const s = emptyState()
  const send = async (text: string) => {
    const reply = await ask(s, day, text)
    s.chat.push({ role: 'user', text }, reply)
    return reply
  }
  assert.equal((await send('开始口语陪练')).interview?.step, 0)
  assert.equal((await send('给个提示')).interview?.step, 0)
  const second = await send('People is still asleep.')
  assert.match(second.text, /复数主语/)
  assert.equal(second.interview?.step, 1)
  assert.equal((await send('No, I usually get up quite late.')).interview?.step, 2)
  assert.equal((await send('I normally make tea.')).interview?.step, 3)
  assert.match((await send('I prefer quiet rooms.')).text, /本轮结束/)
  assert.equal(s.attempts.length, 0)
  assert.match((await send('检查语法 I am agree.')).text, /agree 本身/)
  update(s, 'submit', first, day)
  const weekly = await send('本周复盘')
  assert.match(weekly.text, /累计 7 分钟/)
  assert.match(weekly.text, /信息更正/)
})
test('SQLite persists after close and refuses stale writes', () => {
  const folder = mkdtempSync(join(tmpdir(), 'pace-test-'))
  try {
    const store = new Store(folder)
    const state = store.load()
    update(state, 'submit', first, day)
    store.commit(state, 0)
    assert.throws(() => store.commit(state, 0), /窗口/)
    store.close()
    const next = new Store(folder)
    assert.equal(next.load().attempts[0].id, first.id)
    assert.equal(next.load().revision, 1)
    next.close()
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
})
test('access protection, conflict handling, input validation and logout', async (t) => {
  assert.throws(() => createApp({ host: '0.0.0.0', directory: ':memory:' }), /APP_PASSWORD/)
  const password = 'test-only-' + crypto.randomUUID()
  const server = createApp({ host: '127.0.0.1', password, directory: ':memory:' })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    server.close()
  })
  const addr = server.address()
  assert(addr && typeof addr === 'object')
  const origin = 'http://127.0.0.1:' + addr.port
  const headers: Record<string, string> = {
    'X-Pace': '1',
    'Content-Type': 'application/json',
    Origin: origin,
  }
  const get = (name: string) => fetch(origin + name, { headers })
  const post = (name: string, data: unknown) =>
    fetch(origin + name, { method: 'POST', headers, body: JSON.stringify(data) })
  assert.equal((await get('/api/boot')).status, 401)
  assert.equal((await post('/api/login', { password: 'bad' })).status, 401)
  const ok = await post('/api/login', { password })
  assert.equal(ok.status, 200)
  const ticket = ok.headers.get('set-cookie')!
  assert.match(ticket, /HttpOnly/)
  headers.Cookie = ticket.split(';')[0]
  headers.Origin = 'https://foreign.example'
  assert.equal((await get('/api/boot')).status, 403)
  headers.Origin = origin
  const boot = await get('/api/boot')
  assert.equal(boot.status, 200)
  assert(!(await boot.text()).includes(password))
  assert.equal((await get('/.env')).status, 404)
  assert.equal((await get('/server/index.ts')).status, 404)
  assert.equal((await get('/api/voice?id=nope')).status, 404)
  const payload = { action: 'submit', payload: first, revision: 0 }
  assert.equal((await post('/api/update', { ...payload, payload: { ...first, seconds: -1 } })).status, 400)
  assert.equal((await post('/api/update', payload)).status, 200)
  assert.equal((await post('/api/update', payload)).status, 409)
  const r = await post('/api/update', { action: 'ask', payload: '分析薄弱点', revision: 1 })
  assert.match((await r.json()).state.chat[1].text, /信息更正/)
  await post('/api/logout', {})
  assert.equal((await get('/api/boot')).status, 401)
})

test('Only TOEFL half bands and own backups are accepted', () => {
  const s = emptyState()
  for (const target of [0, 0.5, 3.1, 6.5, 7, 9])
    assert.throws(() => update(s, 'profile', { ...s.profile, target }, day))
  assert.throws(() => update(s, 'restore', { format: 'pace-v1', state: s }, day))
  assert.equal(
    band({ id: 'a', label: 'a', day, bands: { reading: 5, listening: 5, speaking: 5, writing: 5.5 } }),
    '5.0',
  )
  assert.equal(
    band({ id: 'a', label: 'a', day, bands: { reading: 5, listening: 5, speaking: 5, writing: 6 } }),
    '5.5',
  )
})

test('Optional 120-point comparable is stored separately and validated', () => {
  const s = emptyState(),
    record = {
      id: 'report',
      day,
      label: 'TOEFL',
      bands: { listening: 5, reading: 5, writing: 5, speaking: 5 },
      comparable: 98,
    }
  update(s, 'score', record, day)
  assert.equal(s.scores[0].comparable, 98)
  assert.equal(band(s.scores[0]), '5.0')
  for (const comparable of [121, -1, 100.7])
    assert.throws(() => update(s, 'score', { ...record, comparable }, day))
})
