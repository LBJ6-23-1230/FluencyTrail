import { signIn } from './signin.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { createCenter } from '../server/center.ts'
import { grade, flatten, diagnose, listPapers, type Submission } from '../shared/domestic/papers.ts'
import { initial, analyze, localReply } from '../shared/domestic/study.ts'
import { gloss } from '../shared/domestic/gloss.ts'
import { letters } from '../shared/domestic/bank.ts'
for (const track of ['one', 'two', 'four', 'six'] as const)
  test(track + ' full paper coverage, unique keys, totals, identity, and self marks', () => {
    const all = listPapers(track)
    assert.equal(all.length, { one: 6, two: 6, four: 9, six: 10 }[track])
    assert.equal(new Set(all.map((a) => a.id)).size, all.length)
    for (const p of all) {
      const qs = flatten(p)
      const pg = p.minutes === 180
      assert.equal(qs.length, { one: 52, two: 48, four: 57, six: 57 }[track])
      assert.equal(new Set(qs.map((q) => q.label)).size, qs.length)
      assert.equal(
        qs.reduce((sum, q) => sum + q.points, 0),
        100,
      )
      if (p.source) assert.equal(gloss[p.id.slice(5)].length, pg ? 20 : 10)
      if (p.source) assert.match(p.source, /^https:\/\/bu\.cnies\.org\/posts\//)
      for (const q of qs) {
        assert(q.why && q.answer && q.tag && q.title, q.title)
        if (q.options.length) {
          assert(
            letters.indexOf(q.answer) >= 0 && letters.indexOf(q.answer) < q.options.length,
            p.id + ' #' + q.label,
          )
          assert.equal(q.options.length, new Set(q.options).size)
        }
      }
      if (!p.source) {
        const gaps = p.blocks.find((b) => b.skill === (pg ? 'cloze' : 'vocabulary'))!
        assert.equal(gaps.body.match(/\[\d+\] ____/g)?.length, pg ? 20 : 10)
        if (!pg)
          assert.equal(
            p.blocks.filter((b) => b.audio).reduce((s, b) => s + b.items.length, 0),
            25,
          )
      }
      const correct: Submission = {
        day: '2026-01-02',
        seconds: 32,
        id: 'abc',
        paper: p.id,
        start: 0,
        answers: qs.map((q) => q.answer),
        marks: {},
        notes: '',
        flagged: [],
        fixed: [],
      }
      const g = grade(p, correct)
      assert.equal(g.raw, pg ? 60 : 70)
      assert.equal(g.correct, pg ? 45 : 55)
      assert.equal(g.total, null)
      for (const q of g.rows) if (!q.objective) correct.marks[q.i] = q.points
      assert.equal(grade(p, correct).total, 100)
    }
  })
test('personalization uses answered evidence only, latest per paper, keeps raw score and time', () => {
  const p = initial('one')
  const paper = listPapers('one')[0]
  const answers = flatten(paper).map((q, i) => ([20, 25].includes(i) ? (q.answer === 'A' ? 'B' : 'A') : ''))
  const r = {
    day: '2026-01-02',
    seconds: 75,
    id: 'test',
    paper: paper.id,
    start: 0,
    answers,
    marks: {},
    notes: '',
    flagged: [],
    fixed: [] as number[],
  }
  p.papers = [r, { ...r, id: 'older' }]
  const d = diagnose('one', p)
  assert.equal(d.due.length, 2)
  assert.equal(
    d.weak.some((s) => s.skill === 'cloze'),
    false,
  )
  assert.ok(localReply('one', p, r.day, '薄弱项').includes('第 21 题'))
  assert.equal(analyze('one', p, r.day).today.seconds, 150)
  r.fixed = [20, 25]
  assert.equal(diagnose('one', p).due.length, 0)
  assert.equal(grade(paper, r).raw, 0)
})
test('session identity, local grading, feedback consent, bounded self-assessment and idempotent submission', async (t) => {
  let sent = 0
  const model = createServer((req, res) => {
    sent++
    req.resume()
    res.end(JSON.stringify({ choices: [{ message: { content: '示例精讲' } }] }))
  })
  model.listen(0, '127.0.0.1')
  await once(model, 'listening')
  const ma = model.address()
  assert(ma && typeof ma !== 'string')
  const before = { ...process.env }
  process.env.LLM_BASE_URL = 'http://127.0.0.1:' + ma.port
  process.env.LLM_MODEL = 'mock'
  const app = await createCenter({ data: ':memory:' })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => {
    app.close()
    model.close()
    process.env = before
  })
  const addr = app.address()
  assert(addr && typeof addr !== 'string')
  const Cookie=await signIn('http://127.0.0.1:'+addr.port)
  let revision = 0
  const post = async (action: string, value: object, status = 200) => {
    const result = await fetch('http://127.0.0.1:' + addr.port + '/cet/api/action', {
      method: 'POST',
      headers: { Cookie,'X-Pace': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ revision, action, value }),
    })
    const body = await result.json()
    assert.equal(result.status, status, body.error)
    if (result.ok) revision = body.revision
    return body.profile
  }
  const paper = listPapers('four')[0],
    qs = flatten(paper)
  await post('begin', { paper: 'one-mock-01' }, 400)
  const { active } = await post('begin', { paper: paper.id })
  const id = active.id
  await post('begin', { paper: paper.id }, 400)
  const answers = qs.map(() => '' as string)
  answers[0] = 'I believe'
  answers[1] = 'Z'
  await post('finish', { id, answers, flagged: [] }, 400)
  answers[1] = qs[1].answer === 'A' ? 'B' : 'A'
  const p = await post('finish', { id, answers, flagged: [1] })
  assert(!p.active)
  assert.equal(p.papers.length, 1)
  await post('finish', { id, answers, flagged: [] }, 400)
  await post('evaluate', { id, marks: { 0: 16 }, notes: '' }, 400)
  await post('evaluate', { id, marks: { 1: 1 }, notes: '' }, 400)
  await post('evaluate', { id, marks: { 0: 12.5 }, notes: '复盘' })
  await post('correct', { id, index: 1, answer: answers[1] }, 400)
  const corrected = await post('correct', { id, index: 1, answer: qs[1].answer })
  assert.equal(corrected.papers[0].answers[1], answers[1])
  assert.equal(corrected.papers[0].marks[0], 12.5)
  await post('explain', { id, index: 1, material: '段落' }, 400)
  assert.equal(sent, 0)
  const result = await post('explain', { id, index: 1, material: '段落', consent: true })
  assert.equal(sent, 1)
  assert.equal(result.papers[0].explanations[1], '示例精讲')
})
