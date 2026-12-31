import { signIn } from './signin.ts'
import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createCenter, type Options } from '../server/center.ts'
import { registry, route, type Center } from '../shared/contract.ts'
import { metrics, queue, shift } from '../shared/learning.ts'

const definitions = registry
  .parse(JSON.parse(readFileSync('modules.json', 'utf8')))
  .filter((m) => ['ielts', 'toefl', 'reading'].includes(m.slug))
  .map((m) => ({ ...m, enabled: m.slug !== 'reading' }))
const headers = { 'X-Pace': '1', 'X-Offset': '-480', 'Content-Type': 'application/json' }
async function start(t: TestContext, opts: Options = {}, signedIn = true) {
  const app = await createCenter({ data: ':memory:', config: definitions, ...opts })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  const addr = app.address()
  assert(addr && typeof addr !== 'string')
  const root = 'http://127.0.0.1:' + addr.port
  t.after(() => {
    if (app.listening) app.close()
  })
  const auth:Record<string,string> = !signedIn ? {} : { Cookie:await signIn(root) }
  const get = (path: string, extra: Record<string, string> = {}) =>
    fetch(root + path, { headers: { ...headers, ...auth, ...extra } })
  const post = (path: string, body: unknown, extra: Record<string, string> = {}) =>
    fetch(root + path, { method: 'POST', body: JSON.stringify(body), headers: { ...headers, ...auth, ...extra } })
  const data = async (): Promise<Center> => (await get('/api/v1/center')).json()
  return {
    root,
    get,
    post,
    data,
    close: async () => {
      app.close()
      await once(app, 'close')
    },
  }
}
test('reject duplicate registrations, path traversal, disabled-only registries and external routes', () => {
  const def = definitions[0]
  for (const input of [
    [def, def],
    [{ ...def, slug: '../a' }],
    [{ ...def, slug: 'api' }],
    [{ ...def, enabled: false }],
  ])
    assert.throws(() => registry.parse(input))
  for (const path of ['//x', '..', 'javascript:alert(1)', 'data:text/html,abc', 'home?x=1', 'x/%2e'])
    assert.throws(() => route.parse(path))
})
test('center exposes public lesson metadata, isolated writes and stale revision conflicts', async (t) => {
  const { data, get, post } = await start(t)
  const c = await data()
  assert.equal(c.modules.length, 2)
  assert.deepEqual(
    c.modules.map((m) => m.id),
    ['pace.ielts', 'pace.toefl'],
  )
  assert.deepEqual(
    c.modules.map((m) => m.calendar.length),
    [7, 7],
  )
  assert(
    !/questions|answer|prompts|chat|evidence|voiceSeconds/.test(
      JSON.stringify(c.modules.map((m) => Object.keys(m))),
    ),
  )
  for (const m of c.modules) {
    assert(!('answer' in m.lessons[0]) && !('body' in m.lessons[0]))
    const info = await (await get('/' + m.slug + '/api/v1/manifest')).json()
    assert.equal(info.id, m.id)
    assert.equal(info.entry, '/' + m.slug + '/#/home')
  }
  const tasks = queue(c.modules, c.today)
  assert.equal(tasks.length, 9)
  assert.equal(tasks[1].module.slug, 'toefl')
  const body = { slug: 'ielts', revision: 0, minutes: 45 }
  assert.equal((await post('/api/v1/minutes', body)).status, 200)
  assert.equal((await post('/api/v1/minutes', body)).status, 409)
  assert.equal((await post('/api/v1/minutes', { ...body, minutes: 400 })).status, 400)
  assert.deepEqual(
    (await data()).modules.map((m) => m.minutes),
    [45, 30],
  )
  const old = (await (await get('/ielts/api/boot')).json()).state
  assert.equal(
    (
      await post('/toefl/api/update', {
        revision: 0,
        action: 'restore',
        payload: { format: 'pace-v1', state: old },
      })
    ).status,
    400,
  )
})
test('one session protects the dashboard, module APIs and logout', async (t) => {
  const { get, post, root } = await start(t, {}, false)
  assert.equal((await fetch(root + '/api/v1/center')).status, 403)
  assert.equal((await get('/api/v1/center', { Origin: 'https://invalid.example' })).status, 403)
  assert.equal((await get('/api/v1/center')).status, 401)
  assert.equal((await post('/api/v1/login', {username:'tester', password: 'wrong-password' })).status, 401)
  const r = await post('/api/v1/register', {username:'tester',password:'testing-123'})
  assert.equal(r.status, 200)
  const Cookie = r.headers.get('set-cookie')!.split(';')[0]
  for (const path of ['/api/v1/center', '/ielts/api/boot', '/toefl/api/boot']) {
    assert.equal((await get(path)).status, 401)
    assert.equal((await get(path, { Cookie })).status, 200)
  }
  assert.equal((await post('/api/v1/logout', {}, { Cookie })).status, 200)
  assert.equal((await get('/toefl/api/boot', { Cookie })).status, 401)
})
test('time adds across modules but days count once, including yesterday streak', async (t) => {
  const { today, modules } = await (await start(t)).data()
  for (const m of modules) m.history = [1, 2, 4].map((n) => ({ day: shift(today, -n), seconds: 40 }))
  const v = metrics(modules, today)
  assert.equal(v.totalSeconds, 240)
  assert.equal(v.streak, 2)
  assert.equal(v.studied, 3)
  assert.equal(v.week[5].seconds, 80)
  assert.equal(v.week[6].seconds, 0)
})
test('a third module can contribute a task without grades, skills or an exam catalog', async (t) => {
  const { post, data } = await start(t, { config: definitions.map((m) => ({ ...m, enabled: true })) })
  let c = await data()
  assert.equal(c.modules.length, 3)
  assert.equal(queue(c.modules, c.today).length, 10)
  for (const value of ['8', '10'])
    assert.equal((await post('/reading/record', {}, { 'X-Minutes': value })).status, 204)
  c = await data()
  assert.equal(metrics(c.modules, c.today).todaySeconds, 600)
  assert.equal(c.modules[2].today.completed, 1)
  assert.equal(c.modules[0].today.completed, 0)
})
test('reading example persists in its own folder across restarts', async (t) => {
  const data = mkdtempSync(join(tmpdir(), 'center-qa-'))
  try {
    const config = definitions.filter((m) => m.slug === 'reading').map((m) => ({ ...m, enabled: true }))
    const first = await start(t, { data, config })
    await first.post('/reading/record', {}, { 'X-Minutes': '12' })
    await first.close()
    const second = await start(t, { data, config })
    assert.equal((await second.data()).modules[0].today.seconds, 720)
    await second.close()
  } finally {
    rmSync(data, { recursive: true, force: true })
  }
})
test('failed module does not block available modules', async (t) => {
  const original = console.error
  t.mock.method(console, 'error', () => {})
  const { data } = await start(t, { config: [definitions[0], { ...definitions[1], slug: 'missing' }] })
  console.error = original
  const c = await data()
  assert.deepEqual(c.failed, ['托福'])
  assert.equal(c.modules[0].slug, 'ielts')
})
