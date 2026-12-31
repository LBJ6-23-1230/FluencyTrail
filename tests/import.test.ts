import { signIn } from './signin.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createCenter } from '../server/center.ts'
import { answerKey, recognize, buildPaper } from '../shared/domestic/recognition.ts'
import { flatten, grade, listPapers, type Submission } from '../shared/domestic/papers.ts'
import { revisionWeek } from '../shared/domestic/week.ts'
test('numbered and tabular keys, fullwidth symbols, conflicts, grouped answers and explanations', () => {
  const key = answerKey(
    [
      '１．【答案】Ａ【解析】首段说明理由。\n2. [B] 3.C 4、D\n5-9 DAABC 10-12 DAA',
      '题号 13 14 15\n答案 B D A\n16,A\n17. B\n17.C',
    ],
    45,
  )
  assert.equal(key.get(1)?.why, '首段说明理由。')
  assert.equal([...key.values()].map((k) => k.answer).join(''), 'ABCDDAABCDAABDAA')
  assert.equal(key.get(17)?.conflict, true)
  assert.equal(key.get(16)?.page, 2)
  assert.equal(answerKey(['ABCDA'], 45).size, 0)
  assert.equal(answerKey(['A'.repeat(45)], 45).size, 45)
})
for (const track of ['one', 'two', 'four', 'six'] as const)
  test(track + ' imports only the active direction and retains template points', () => {
    const defaults = listPapers(track)
    const input = recognize(
      track,
      ['Part I Writing', '1. Where is it? A) Park B) Tree C) Bus D) Bike'],
      [],
      track,
      defaults[1].id,
    )
    const paper = buildPaper(track, 'local-test', input, [])
    const qs = flatten(paper)
    const objective = qs.filter((q) => q.options.length)
    assert.equal(objective.length, track === 'one' || track === 'two' ? 45 : 55)
    assert.equal(objective[0].title, track === 'one' || track === 'two' ? '原卷第 1 题' : 'Where is it?')
    assert.deepEqual(objective[0].options, ['Park', 'Tree', 'Bus', 'Bike'])
    assert.equal(
      qs.reduce((n, q) => n + q.points, 0),
      100,
    )
    assert.deepEqual(
      objective.map((q) => q.answer),
      flatten(defaults[1])
        .filter((q) => q.options.length)
        .map((q) => q.answer),
    )
    assert(!JSON.stringify(paper).includes('The second register'))
  })
test('imported evidence stays on its question and weekly plan prioritizes lost points without changing original grades', () => {
  const d = recognize(
    'one',
    [
      'Workers depend on the regular evening train to reach home without delay.',
      '21. Why do workers need the evening train?\nA) To travel home B) To work late C) To sell books D) To shop',
    ],
    ['21. A\n46. 参考译文：用于核对的句子。'],
    'test',
    listPapers('one')[1].id,
  )
  const p = buildPaper('one', 'local-test', d, [])
  const all = flatten(p)
  assert.match(p.local.evidence[20], /reach home/)
  assert.equal(all[45].answer, '用于核对的句子。')
  assert.equal(p.local.positions[20], 2)
  const r: Submission = {
    paper: p.id,
    start: 0,
    id: 'test',
    day: '2026-12-30',
    answers: all.map((q, i) => (i === 20 ? 'C' : i === 1 ? '' : q.answer)),
    seconds: 1200,
    marks: {},
    notes: '',
    fixed: [],
    flagged: [],
    done: [0],
  }
  const tasks = revisionWeek(p, r, 10)
  assert.equal(tasks.length, 7)
  assert.match(tasks[0].detail, /21/)
  assert(tasks[0].done)
  assert.equal(tasks[6].day, '2027-01-05')
  assert(tasks.every((t) => t.minutes <= 10))
  assert.equal(grade(p, r).wrong.length, 1)
  assert.equal(grade(p, r).missing, 1)
})
test('atomic import, restart, audio range serving, cross-track rejection, reference integrity and cleanup', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'yuhang-upload-'))
  const headers = { 'X-Pace': '1', Cookie:'' }
  const start = async () => {
    const app = await createCenter({ data: dir })
    app.listen(0, '127.0.0.1')
    await once(app, 'listening')
    const addr = app.address()
    assert(addr && typeof addr !== 'string')
    headers.Cookie=await signIn('http://127.0.0.1:'+addr.port)
    return {
      root: 'http://127.0.0.1:' + addr.port + '/cet/',
      close: async () => {
        app.close()
        await once(app, 'close')
      },
    }
  }
  let server = await start()
  t.after(async () => {
    await server.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const state = async () => await (await fetch(server.root + 'api/state', { headers })).json()
  const upload = async (rev: number, track: string, wrong = false) => {
    const form = new FormData(),
      d = recognize('four', ['Part I Writing'], [], 'imported', listPapers('four')[1].id)
    d.solutionPages = 0
    if (wrong) d.entries[1].answer = 'Z'
    form.set('track', track)
    form.set('revision', String(rev))
    form.set('draft', JSON.stringify(d))
    form.set('paper', new Blob(['%PDF-1.7 header fixture']), 'paper.pdf')
    form.append('audio', new Blob(['RIFFsample-audio']), 'track.wav')
    return fetch(server.root + 'api/import', { headers, method: 'POST', body: form })
  }
  assert.equal((await upload(0, 'six')).status, 400)
  assert.equal((await upload(0, 'four', true)).status, 400)
  assert.equal((await state()).revision, 0)
  const response = await upload(0, 'four')
  assert.equal(response.status, 200)
  const id = (await response.json()).profile.imports[0].id
  assert.equal((await upload(0, 'four')).status, 400)
  await server.close()
  server = await start()
  assert.equal((await state()).profile.imports[0].id, id)
  const url = server.root + 'media/' + id + '/audio-0'
  const another = await fetch('http://127.0.0.1:'+new URL(url).port+'/api/v1/register',{
    method:'POST',headers:{'X-Pace':'1','Content-Type':'application/json'},body:JSON.stringify({username:'classmate',password:'second-user-test'})
  })
  const other = { 'X-Pace':'1',Cookie:another.headers.get('set-cookie')!.split(';')[0] }
  assert.equal((await fetch(url,{headers:other})).status,404)
  assert.equal((await (await fetch(server.root+'api/state',{headers:other})).json()).profile.imports?.length||0,0)
  const part = await fetch(url, { headers: { ...headers, Range: 'bytes=4-9' } })
  assert.equal(part.status, 206)
  assert.equal(await part.text(), 'sample')
  assert.equal((await fetch(url, { headers: { ...headers, Range: 'bytes=500-600' } })).status, 416)
  const remove = await fetch(server.root + 'api/action', {
    headers: { ...headers, 'Content-Type': 'application/json' },
    method: 'POST',
    body: JSON.stringify({ revision: 1, action: 'remove-import', value: { id } }),
  })
  assert.equal(remove.status, 200)
  assert.equal((await fetch(url,{headers})).status, 404)
})
