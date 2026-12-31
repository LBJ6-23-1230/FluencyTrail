import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { createHash, timingSafeEqual, randomBytes } from 'node:crypto'
import { z } from 'zod'
import { InputError, ensure, Store, update } from './store.ts'
import { modelName, ask, deepReview } from './coach.ts'
import { lessons, vocabulary } from '../content/index.ts'
import { dayKey } from '../shared/common.ts'
import { narrate } from './voice.ts'
import { manifest, catalog, summary } from '../shared/integration.ts'

const post = z.object({
  action: z.string(),
  revision: z.int().nonnegative(),
  payload: z.unknown().optional(),
})
const allowed = ['127.0.0.1', 'localhost', '[::1]', '::1']
const digest = (text: string) => createHash('sha256').update(text).digest()
const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
}
function send(res: ServerResponse, data: unknown, code = 200) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(data))
}
async function body(req: IncomingMessage, max = 200000) {
  ensure(req.headers['content-type']?.split(';')[0] === 'application/json', '需要 JSON 请求。')
  const buffers: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > max) throw new InputError('数据过大。', 413)
    buffers.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(buffers).toString('utf8'))
  } catch {
    throw new InputError('请检查 JSON 数据。')
  }
}
export type Config = {
  storage?: Store
  host: string
  directory: string
  password?: string
  origin?: string
  root?: string
  basePath?: string
  parentOrigin?: string
  hubUrl?: string
  integrationToken?: string
}
function validOrigin(origin: string) {
  const u = new URL(origin)
  return (
    u.origin === origin &&
    (u.protocol === 'https:' || (u.protocol === 'http:' && allowed.includes(u.hostname)))
  )
}
export function createApp({
  storage,
  host,
  directory,
  password = '',
  origin = '',
  root = resolve('dist'),
  basePath = '',
  parentOrigin = '',
  hubUrl = '',
  integrationToken = '',
}: Config) {
  const base = basePath.replace(/\/+$/, '')
  if (base && !/^(?:\/[A-Za-z0-9_-]+)+$/.test(base))
    throw Error('APP_BASE_PATH 应为 /toefl 这样的站点子路径。')
  if (parentOrigin && !validOrigin(parentOrigin))
    throw Error('PARENT_ORIGIN 只允许单一 HTTPS 来源或本机地址。')
  if (parentOrigin && !allowed.includes(new URL(parentOrigin).hostname) && password.length < 12)
    throw Error('外部宿主需要 APP_PASSWORD。')
  if (
    hubUrl &&
    (!validOrigin(new URL(hubUrl).origin) ||
      new URL(hubUrl).username ||
      new URL(hubUrl).password ||
      (parentOrigin && new URL(hubUrl).origin !== parentOrigin))
  )
    throw Error('HUB_URL 需要可信且与宿主同源的返回地址。')
  if (integrationToken && (integrationToken.trim().length < 32 || integrationToken === password))
    throw Error('INTEGRATION_TOKEN 需要独立的至少 32 位令牌。')
  if (!allowed.includes(host) && password.length < 12)
    throw Error('非本机监听需要设置至少 12 位的 APP_PASSWORD。')
  if (origin && (!/^https?:\/\//.test(origin) || new URL(origin).origin !== origin))
    throw Error('PUBLIC_ORIGIN 应为完整站点来源且不带末尾斜线。')
  if (origin && !allowed.includes(new URL(origin).hostname) && password.length < 12)
    throw Error('外部站点需要 APP_PASSWORD。')
  const store = storage ?? new Store(directory)
  const sessions = new Map<string, number>()
  const logins: number[] = []
  const queries: number[] = []
  const readings: number[] = []
  function limit(history: number[], n: number) {
    while (history.length && history[0] < Date.now() - 60000) history.shift()
    if (history.length >= n) throw new InputError('请求太频繁，请稍后再试。', 429)
    history.push(Date.now())
  }
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), microphone=(self)')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; img-src 'self' data: blob:; object-src 'none'; frame-ancestors " +
        (parentOrigin || "'none'") +
        "; base-uri 'none'; form-action 'self'",
    )
    try {
      const hostHeader = req.headers.host || ''
      if (!/^[a-z0-9.:[\]-]+$/i.test(hostHeader)) throw new InputError('无效主机。', 403)
      const url = new URL(req.url ?? '/', 'http://' + hostHeader)
      if (base && url.pathname === base) {
        res.writeHead(308, { Location: base + '/' })
        res.end()
        return
      }
      if (!url.pathname.startsWith(base + '/')) throw new InputError('页面不存在。', 404)
      const path = url.pathname.slice(base.length)
      if (path === '/health') return send(res, { status: 'ok' })
      if (!password && !allowed.includes(new URL('http://' + hostHeader).hostname))
        throw new InputError('只允许本机访问。', 403)
      if (path.startsWith('/api/')) {
        const versioned = path.startsWith('/api/v1/')
        if (versioned && req.method !== 'GET') throw new InputError('模块接口只读。', 405)
        if (path === '/api/v1/manifest') return send(res, manifest(base))
        const auth = req.headers.authorization
        const external =
          versioned &&
          !!auth &&
          !!integrationToken &&
          timingSafeEqual(digest(auth), digest('Bearer ' + integrationToken))
        if (auth && !external) throw new InputError('模块授权无效。', 401)
        const expected = origin || 'http://' + hostHeader
        const from = req.headers.origin
        if (
          (from && from !== expected) ||
          req.headers['sec-fetch-site'] === 'cross-site' ||
          (!external && req.headers['x-pace'] !== '1')
        ) {
          throw new InputError('请求来源不匹配，请从本站打开。', 403)
        }
        const offset = Number(req.headers['x-offset'])
        const today =
          Number.isInteger(offset) && Math.abs(offset) <= 840
            ? new Date(Date.now() - offset * 60000).toISOString().slice(0, 10)
            : dayKey()
        const token = req.headers.cookie?.match(/(?:^|;\s*)paceToefl=([a-f0-9]{64})/)?.[1] ?? ''
        const cookie =
          '; Path=' +
          base +
          '/; HttpOnly; SameSite=Strict' +
          (expected.startsWith('https://') ? '; Secure' : '')
        if (path === '/api/login' && req.method === 'POST') {
          limit(logins, 10)
          const input = z.object({ password: z.string().max(1024) }).parse(await body(req, 5000))
          if (!password || !timingSafeEqual(digest(input.password), digest(password)))
            throw new InputError('访问密码不正确。', 401)
          const key = randomBytes(32).toString('hex')
          for (const [k, end] of sessions) if (end < Date.now()) sessions.delete(k)
          if (sessions.size >= 50) sessions.delete(sessions.keys().next().value!)
          sessions.set(key, Date.now() + 7 * 86400000)
          res.setHeader('Set-Cookie', 'paceToefl=' + key + '; Max-Age=604800' + cookie)
          return send(res, { ok: true })
        }
        if (!external && password && (sessions.get(token) ?? 0) <= Date.now())
          throw new InputError('请先登录。', 401)
        if (path === '/api/v1/summary') return send(res, summary(store.load(), today, lessons))
        if (path === '/api/v1/catalog') return send(res, catalog(base, lessons))
        if (versioned) throw new InputError('未找到模块接口。', 404)
        if (path === '/api/logout' && req.method === 'POST') {
          sessions.delete(token)
          res.setHeader('Set-Cookie', 'paceToefl=; Max-Age=0' + cookie)
          return send(res, { ok: true })
        }
        if (path === '/api/voice' && req.method === 'GET') {
          limit(readings, 30)
          return send(res, await narrate(url.searchParams.get('id') ?? ''))
        }
        const state = store.load()
        if (path === '/api/boot' && req.method === 'GET')
          return send(res, {
            state,
            model: modelName(),
            today,
            lessons,
            vocabulary,
            protected: !!password,
            parentOrigin,
            hubUrl,
          })
        if (path !== '/api/update' || req.method !== 'POST') throw new InputError('不存在的接口。', 404)
        const { action, revision, payload } = post.parse(await body(req, 16_000_000))
        if (revision !== state.revision) throw new InputError('其他窗口更新了档案，已同步，请重试。', 409)
        if (action === 'ask' || action === 'deep') {
          limit(queries, 20)
          if (action === 'ask') {
            const question = z.string().trim().min(1).max(3000).parse(payload)
            const answer = await ask(state, today, question)
            state.chat.push({ role: 'user', text: question }, answer)
            state.chat = state.chat.slice(-80)
          } else {
            const a = state.attempts.find((a) => a.id === payload)
            ensure(a, '找不到这次练习。')
            try {
              a.deep = await deepReview(state, a)
            } catch (e) {
              throw new InputError(e instanceof Error ? e.message : '模型精批失败。')
            }
          }
        } else update(state, action, payload, today)
        return send(res, { state: store.commit(state, revision), today })
      }
      if (!['GET', 'HEAD'].includes(req.method ?? '')) throw new InputError('不支持此方法。', 405)
      const name = path === '/' ? 'index.html' : path.slice(1)
      if (!/^(?:assets\/)?[\w.-]+$/.test(name) || !contentTypes[extname(name)])
        throw new InputError('页面不存在。', 404)
      const file = join(root, name)
      const stat = statSync(file, { throwIfNoEntry: false })
      if (!stat?.isFile()) throw new InputError('页面未生成，请执行 npm run build。', 404)
      res.writeHead(200, {
        'Content-Type': contentTypes[extname(file)],
        'Content-Length': stat.size,
        'Cache-Control': name.startsWith('assets/') ? 'public,max-age=31536000,immutable' : 'no-cache',
      })
      if (req.method === 'HEAD') return res.end()
      createReadStream(file)
        .on('error', () => res.destroy())
        .pipe(res)
    } catch (e) {
      if (e instanceof InputError) return send(res, { error: e.message }, e.status)
      if (e instanceof z.ZodError)
        return send(res, { error: '输入格式不正确，请检查填写内容、字数或备份版本。' }, 400)
      console.error('Request failed', e instanceof Error ? e.name : 'Unknown error')
      send(res, { error: '未能保存，请检查服务器状态。' }, 500)
    }
  })
  server.on('close', () => store.close())
  return server
}
