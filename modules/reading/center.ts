// Optional protocol example. No exam, score scale, React or build step.
import { createServer } from 'node:http'
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { shift } from '../../shared/learning.ts'
import type { Context, Plugin } from '../../shared/contract.ts'

export function mount({ base, directory }: Context): Plugin {
  const html = readFileSync(new URL('page.html', import.meta.url))
  const script = readFileSync(new URL('page.js', import.meta.url))
  if (directory !== ':memory:') mkdirSync(directory, { recursive: true })
  const db = new DatabaseSync(directory === ':memory:' ? directory : join(directory, 'reading.sqlite'))
  db.exec('CREATE TABLE IF NOT EXISTS days(day TEXT PRIMARY KEY,seconds INTEGER NOT NULL)')
  const records = () =>
    db.prepare('SELECT day,seconds FROM days ORDER BY day DESC').all() as { day: string; seconds: number }[]
  const server = createServer((req, res) => {
    const path = req.url
    if (req.method === 'GET' && path === base + '/')
      return res.writeHead(200, { 'Content-Type': 'text/html;charset=utf-8' }).end(html)
    if (req.method === 'GET' && path === base + '/page.js')
      return res.writeHead(200, { 'Content-Type': 'text/javascript;charset=utf-8' }).end(script)
    if (req.method === 'POST' && path === base + '/record' && req.headers['x-pace'] === '1') {
      const minutes = Number(req.headers['x-minutes']),
        offset = Number(req.headers['x-offset'])
      if (
        !Number.isInteger(minutes) ||
        minutes < 1 ||
        minutes > 240 ||
        !Number.isInteger(offset) ||
        Math.abs(offset) > 840
      )
        return res.writeHead(400).end()
      const day = new Date(Date.now() - offset * 60000).toISOString().slice(0, 10)
      try {
        db.prepare(
          'INSERT INTO days VALUES(?,?) ON CONFLICT(day) DO UPDATE SET seconds=excluded.seconds',
        ).run(day, minutes * 60)
        return res.writeHead(204).end()
      } catch {
        return res.writeHead(500).end()
      }
    }
    res.writeHead(404).end()
  })
  server.on('close', () => db.close())
  return {
    id: 'pace.reading',
    server,
    snapshot(today) {
      const history = records()
      const seconds = history.find((h) => h.day === today)?.seconds ?? 0
      const done = seconds >= 600
      const task = {
        title: '自由阅读',
        detail: '阅读一本自选书籍',
        minutes: 10,
        skill: 'book',
        route: 'home',
        done,
      }
      return {
        revision: history.reduce((n, d) => n + d.seconds, 0),
        minutes: 10,
        goal: '每日阅读',
        links: { home: 'home' },
        history,
        today: { seconds, total: 1, completed: Number(done) },
        calendar: Array.from({ length: 7 }, (_, i) => ({
          date: shift(today, i),
          tasks: [{ ...task, done: i === 0 && done }],
        })),
        advice: { title: '阅读后回忆', text: '合上书，用一句话复述刚才读到的内容。', route: 'home' },
      }
    },
  }
}
