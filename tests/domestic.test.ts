import { signIn } from './signin.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createCenter } from '../server/center.ts'
import { course, getTracks } from '../shared/domestic/courses.ts'
import { analyze, initial } from '../shared/domestic/study.ts'
import { snapshot } from '../shared/contract.ts'
const seen = new Set<string>()
for (const slug of ['postgrad', 'cet'])
  for (const track of getTracks(slug))
    test(track + ' covers six skills and has complete prompts, options, keys and words', () => {
      const { lessons, words } = course(track)
      assert.equal(lessons.length, 18)
      assert.equal(words.length, 12)
      assert.equal(new Set(lessons.map((l) => l.skill)).size, 6)
      for (const x of [...words, ...lessons]) {
        assert(!seen.has(x.id))
        seen.add(x.id)
      }
      for (const w of words) assert(w.example && w.en && w.zh, w.en)
      for (const l of lessons) {
        assert(l.body && l.title)
        if (l.skill === 'cloze') assert.deepEqual(l.body.match(/\[\d\]/g), ['[1]', '[2]', '[3]', '[4]'], l.id)
        if (!l.questions.length) assert(l.points.length === 3 && l.sample, l.id)
        for (const q of l.questions) {
          assert(q.stem && q.why && q.options[q.correct], l.id)
          assert(q.options.every(Boolean) && new Set(q.options).size === 4, l.id)
        }
      }
      for (const daily of [5, 20, 30, 45, 240]) {
        const summary = snapshot.parse({
          revision: 0,
          ...analyze(track, { ...initial(track), daily }, '2026-12-29'),
        })
        assert.equal(summary.calendar.length, 7)
        for (const d of summary.calendar)
          assert(d.tasks.length && d.tasks.reduce((n, t) => n + t.minutes, 0) <= daily)
      }
    })
test('four modules load, server grades and separates tracks, rejects stale edits and unapproved review', async (t) => {
  const app = await createCenter({ data: ':memory:' })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => {
    app.close()
  })
  const addr = app.address()
  assert(addr && typeof addr !== 'string')
  const root = 'http://127.0.0.1:' + addr.port
  const headers = { Cookie:await signIn(root),'X-Pace': '1', 'Content-Type': 'application/json' }
  const get = async (path: string) => (await fetch(root + path, { headers })).json()
  const center = await get('/api/v1/center')
  assert.deepEqual(center.failed, [])
  assert.deepEqual(
    center.modules.map((m: { slug: string }) => m.slug),
    ['ielts', 'toefl', 'postgrad', 'cet'],
  )
  const post = async (revision: number, action: string, value: object, status = 200) => {
    const res = await fetch(root + '/postgrad/api/action', {
      method: 'POST',
      headers,
      body: JSON.stringify({ revision, action, value }),
    })
    const output = await res.json()
    assert.equal(res.status, status, JSON.stringify(output).slice(0, 140))
    return output
  }
  await post(0, 'track', { track: 'six' }, 400)
  await post(0, 'submit', { lesson: 'two-1-reading', picks: [1, 1], seconds: 4 }, 400)
  const l = course('one').lessons[0]
  const r = await post(0, 'submit', {
    lesson: l.id,
    picks: l.questions.map((q) => q.correct),
    seconds: 6,
    correct: 0,
  })
  assert.equal(r.profile.results[0].correct, 2)
  await post(0, 'score', { score: 33, day: '2024-03-02' }, 409)
  const sub = await post(1, 'submit', { lesson: 'one-1-translation', text: '译文', picks: [], seconds: 5 })
  await post(2, 'feedback', { id: sub.profile.results[0].id }, 400)
  assert.equal((await post(2, 'track', { track: 'two' })).profile.results.length, 0)
  assert.equal((await post(3, 'track', { track: 'one' })).profile.results.length, 2)
  assert.equal((await get('/api/v1/center')).modules[2].today.seconds, 11)
  assert.equal((await get('/cet/api/state')).profile.results.length, 0)
})
