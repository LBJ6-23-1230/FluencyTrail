import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApp } from '../server/app.ts'
import { acceptsRoute, routes } from '../shared/integration.ts'
import { lessons } from '../content/index.ts'

const config = { host: '127.0.0.1', directory: ':memory:' }
test('prefix and allowed origins are explicit and embedding is disabled by default', async (t) => {
  for (const basePath of ['//bad/', '/a/../b', '/a b', '/a?query=1'])
    assert.throws(() => createApp({ ...config, basePath }))
  for (const parentOrigin of ['*', 'https://example.org/path', 'javascript:alert(1)', 'http://example.org'])
    assert.throws(() => createApp({ ...config, parentOrigin }))
  assert.throws(() => createApp({ ...config, hubUrl: 'data:text/html,something' }))
  assert.throws(() => createApp({ ...config, integrationToken: 'abc' }))
  const standalone = createApp(config)
  standalone.listen(0, config.host)
  await once(standalone, 'listening')
  t.after(() => {
    standalone.close()
  })
  const address = standalone.address()
  assert(address && typeof address === 'object')
  const r = await fetch('http://127.0.0.1:' + address.port + '/health')
  assert.match(r.headers.get('content-security-policy')!, /frame-ancestors 'none'/)
})
test('versioned module discovery, scoped read token and deep links under a nested base', async (t) => {
  const base = '/study/toefl'
  const parentOrigin = 'https://learn.example.org'
  const password = 'demo-' + crypto.randomUUID()
  const integrationToken = crypto.randomUUID()
  const server = createApp({
    ...config,
    basePath: base + '/',
    parentOrigin,
    hubUrl: parentOrigin + '/start',
    password,
    integrationToken,
  })
  server.listen(0, config.host)
  await once(server, 'listening')
  t.after(() => {
    server.close()
  })
  const address = server.address()
  assert(address && typeof address === 'object')
  const origin = 'http://127.0.0.1:' + address.port
  const root = origin + base
  const headers = { Authorization: 'Bearer ' + integrationToken }
  const get = (path: string) => fetch(root + path, { headers })
  assert.equal((await fetch(origin + '/api/v1/manifest')).status, 404)
  assert.equal((await fetch(root, { redirect: 'manual' })).headers.get('location'), base + '/')
  const r = await fetch(root + '/api/v1/manifest')
  assert(r.headers.get('content-security-policy')?.includes('frame-ancestors ' + parentOrigin + ';'))
  const info = await r.json()
  assert.equal(info.entry, base + '/#/home')
  for (const [key, route] of Object.entries(routes)) {
    assert.equal(info.links[key], base + '/#/' + route)
    assert(acceptsRoute(route, lessons))
  }
  assert(!acceptsRoute('practice/missing', lessons))
  assert(!acceptsRoute('result/secret', lessons))
  assert.equal((await fetch(root + '/api/v1/summary', { headers: { 'X-Pace': '1' } })).status, 401)
  const catalog = await (await get('/api/v1/catalog')).json()
  assert.equal(catalog.lessons.length, lessons.length)
  for (const l of catalog.lessons) {
    assert.equal(l.href, base + '/#/' + l.route)
    assert(acceptsRoute(l.route, lessons))
    assert(!('questions' in l))
  }
  const data = await (await get('/api/v1/summary')).json()
  assert.equal(data.skills.length, 4)
  assert.equal(data.today.completed, 0)
  assert.equal(data.tasks.length, data.today.total)
  const content = JSON.stringify(data)
  assert(!content.includes(integrationToken) && !content.includes(password))
  for (const field of [
    'profile',
    'nameOfUser',
    'chat',
    'cards',
    'notes',
    'text',
    'samples',
    'attemptHistory',
    'scores',
  ])
    assert(!(field in data))
  assert.equal((await get('/api/boot')).status, 401)
  assert.equal((await fetch(root + '/api/v1/summary', { method: 'POST', headers })).status, 405)
  assert.equal((await fetch(root + '/api/update', { method: 'POST', headers })).status, 401)
  const login = await fetch(root + '/api/login', {
    method: 'POST',
    headers: { 'X-Pace': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  })
  assert(login.headers.get('set-cookie')?.includes('Path=' + base + '/;'))
})
