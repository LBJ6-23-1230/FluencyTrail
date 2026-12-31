import { createServer, type IncomingMessage } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { course, getTracks, tracks } from './courses.ts'
import { analyze, initial, maximum, localReply, type State } from './study.ts'
import { flatten, listPapers } from './papers.ts'
import { modelName, complete } from './model.ts'
import { shift } from '../learning.ts'
import type { Plugin, Context } from '../contract.ts'
class Conflict extends Error {}
import { fileTable, receive, material, Invalid } from './uploads.ts'
async function read(req: IncomingMessage) {
  const chunks: Buffer[] = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > 210000) throw new Invalid('提交内容过长。')
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString())
}
export function createExam({ root, base, directory }: Context, slug: 'postgrad' | 'cet'): Plugin {
  const memory = directory === ':memory:'
  if (!memory) mkdirSync(directory, { recursive: true })
  const db = new DatabaseSync(memory ? directory : join(directory, slug + '.sqlite'))
  const choices = getTracks(slug)
  db.exec(fileTable)
  db.exec(
    'PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS learner (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL)',
  )
  db.prepare('INSERT OR IGNORE INTO learner VALUES (1,0,?)').run(
    JSON.stringify({
      track: choices[0],
      revision: 0,
      profiles: Object.fromEntries(choices.map((t) => [t, initial(t)])),
    }),
  )
  function load(): State {
    return JSON.parse(String(db.prepare('SELECT body FROM learner WHERE id=1').get()!.body))
  }
  function save(s: State, rev: number) {
    s.revision = rev + 1
    if (
      !db
        .prepare('UPDATE learner SET body=?, revision=? WHERE id=1 AND revision=?')
        .run(JSON.stringify(s), s.revision, rev).changes
    )
      throw new Conflict()
  }
  function boot(s: State, today: string) {
    return {
      revision: s.revision,
      track: s.track,
      today,
      choices,
      profile: s.profiles[s.track],
      model: modelName(),
    }
  }
  async function update(s: State, input: unknown, day: string) {
    const {
      action,
      revision,
      value: v,
    } = z
      .object({ action: z.string(), revision: z.int(), value: z.record(z.string(), z.unknown()) })
      .parse(input)
    if (revision !== s.revision) throw new Conflict()
    const p = s.profiles[s.track]!
    const { lessons, words } = course(s.track)
    const limit = maximum(s.track)
    const seconds = z
      .int()
      .min(1)
      .max(3 * 3600)
    switch (action) {
      case 'remove-import': {
        const found = p.imports?.find((a) => a.id === v.id)
        if (!found || p.active?.paper === v.id) throw new Invalid('找不到试卷，或仍在进行考试。')
        if (p.papers?.some((r) => r.paper === v.id)) throw new Invalid('此试卷已有作答，保留原卷以便复盘。')
        p.imports = p.imports?.filter((a) => a !== found)
        db.exec('BEGIN IMMEDIATE')
        try {
          db.prepare('DELETE FROM materials WHERE paper=?').run(found.id)
          save(s, revision)
          db.exec('COMMIT')
        } catch (err) {
          db.exec('ROLLBACK')
          throw err
        }
        return
      }
      case 'begin': {
        const paper = listPapers(s.track, p).find((a) => a.id === v.paper)
        if (!paper) throw new Invalid('请检查试卷方向。')
        if (p.active) throw new Invalid('本方向有一份试卷尚未提交，请先完成。')
        p.active = { id: randomUUID(), start: Date.now(), paper: paper.id }
        break
      }
      case 'finish': {
        const a = p.active
        if (!a || a.id !== v.id) throw new Invalid('当前考试已结束，请刷新。')
        const paper = listPapers(s.track, p).find((item) => item.id === a.paper)!
        const qs = flatten(paper)
        const answers = z.array(z.string().trim().max(3500)).length(qs.length).parse(v.answers)
        const flagged = z
          .array(
            z
              .int()
              .min(0)
              .max(qs.length - 1),
          )
          .max(qs.length)
          .parse(v.flagged)
        if (
          answers.some(
            (v, i) =>
              v &&
              qs[i].options.length &&
              !Array.from({ length: qs[i].options.length }, (_, j) => String.fromCharCode(j + 65)).includes(
                v,
              ),
          )
        )
          throw new Invalid('答案超出选项范围。')
        const seconds = Math.min(paper.minutes * 60, Math.max(1, Math.round((Date.now() - a.start) / 1000)))
        p.papers ??= []
        p.papers.unshift({ ...a, day, seconds, answers, flagged, marks: {}, notes: '', fixed: [] })
        delete p.active
        break
      }
      case 'plan-step': {
        const r = p.papers?.find((a) => a.id === v.id)
        if (!r) throw new Invalid('未找到试卷。')
        const index = z.int().min(0).max(6).parse(v.index)
        r.done = (r.done || []).filter((i) => i !== index)
        if (z.boolean().parse(v.done)) r.done.push(index)
        break
      }
      case 'evaluate':
      case 'correct':
      case 'explain': {
        const r = p.papers?.find((r) => r.id === v.id)
        if (!r) throw new Invalid('未找到该试卷记录。')
        const paper = listPapers(s.track, p).find((a) => a.id === r.paper)!
        const qs = flatten(paper)
        if (action === 'evaluate') {
          r.notes = z.string().max(5000).parse(v.notes)
          const marks = z.record(z.string(), z.number().min(0)).parse(v.marks)
          r.marks = {}
          for (const [key, score] of Object.entries(marks)) {
            const idx = Number(key),
              q = qs[idx]
            if (!q || !r.answers[idx] || q.options.length || score > q.points || score % 0.5 !== 0)
              throw new Invalid('自评请按 0.5 分递增，并检查题目上限。')
            r.marks[idx] = score
          }
        } else {
          const idx = z
              .int()
              .min(0)
              .max(qs.length - 1)
              .parse(v.index),
            q = qs[idx]
          if (action === 'correct') {
            if (!q.options.length || !r.answers[idx] || r.answers[idx] === q.answer || r.fixed.includes(idx))
              throw new Invalid('没有待订正的选择题。')
            if (v.answer !== q.answer) throw new Invalid('还没答对。' + q.tag + ' · 请再核对原文依据。')
            r.fixed.push(idx)
          } else {
            if (v.consent !== true) throw new Invalid('请确认发送内容。')
            const material = z.string().trim().min(1).max(12000).parse(v.material)
            const result = await complete(
              '根据给出的材料逐步分析本题。客观题请定位证据、指出错误选项的问题和解题方法。主观题对比作答给出逐句改进与优秀表达。信息不足时明确指出，不猜测原题或给官方分数。',
              {
                试卷: paper.title,
                题号: q.label,
                题目: q.title,
                材料: material,
                选项: q.options,
                参考: q.answer,
                作答: r.answers[idx],
              },
              4000,
            )
            r.explanations ??= {}
            r.explanations[idx] = result
          }
        }
        break
      }
      case 'track': {
        s.track = z.enum(choices).parse(v.track)
        break
      }
      case 'profile': {
        const profile = z
          .object({
            daily: z.int().min(5).max(240),
            target: z.int().min(1).max(limit),
            exam: z.union([z.iso.date(), z.literal('')]),
          })
          .parse(v)
        Object.assign(p, profile)
        break
      }
      case 'score': {
        const row = z.object({ day: z.iso.date(), score: z.int().min(0).max(limit) }).parse(v)
        if (row.day > day) throw new Invalid('不能录入未来日期。')
        p.scores = [row, ...p.scores.filter((a) => a.day !== row.day)].sort((a, b) =>
          b.day.localeCompare(a.day),
        )
        break
      }
      case 'submit': {
        const l = lessons.find((l) => l.id === v.lesson)
        if (!l) throw new Invalid('当前方向没有这组练习。')
        const total = l.questions.length
        const picks = z.array(z.int().min(0).max(3)).length(total).parse(v.picks)
        const text = total ? '' : z.string().trim().min(1).max(14000).parse(v.text)
        p.results.unshift({
          id: randomUUID(),
          day,
          lesson: l.id,
          seconds: seconds.parse(v.seconds),
          picks,
          text,
          total,
          correct: l.questions.filter((q, i) => q.correct === picks[i]).length,
          feedback: '',
          checks: [],
          note: '',
        })
        break
      }
      case 'card': {
        const word = words.find((w) => w.id === v.id)
        if (!word) throw new Invalid('词条不存在。')
        const stage = z.boolean().parse(v.known) ? Math.min(5, (p.words[word.id]?.stage || 0) + 1) : 0
        p.words[word.id] = { stage, due: shift(day, [0, 1, 3, 7, 14, 30][stage]) }
        p.reviews.push({ day, seconds: seconds.parse(v.seconds) })
        break
      }
      case 'note':
      case 'feedback': {
        const r = p.results.find((r) => r.id === v.id)
        if (!r) throw new Invalid('未找到作答。')
        const lesson = lessons.find((l) => l.id === r.lesson)!
        if (action === 'note') {
          r.note = z.string().max(5000).parse(v.note)
          r.checks = [...new Set(z.array(z.int().nonnegative()).max(6).parse(v.checks))].filter(
            (i) => i < lesson.points.length,
          )
        } else {
          if (!r.text || v.consent !== true) throw new Invalid('需要明确授权发送本次作答。')
          r.feedback = await complete(
            '请指出表达准确性、逻辑和语言问题，引用作答原句，逐句给出修改建议。不要折算为考试分数。',
            { 方向: tracks[s.track], 题目: lesson.body, 自查项: lesson.points, 作答: r.text },
            5000,
          )
        }
        break
      }
      case 'chat': {
        const q = z.string().trim().min(1).max(3000).parse(v.question)
        const online = v.cloud === true
        const answer = online
          ? await complete(
              '针对考生的问题提供练习、解释或计划。',
              {
                考试: tracks[s.track],
                目标: p.target,
                专项: analyze(s.track, p, day).skills,
                近期对话: p.chat.slice(-3),
                问题: q,
              },
              4000,
            )
          : localReply(s.track, p, day, q)
        p.chat.push({ question: q, answer, via: online ? modelName() : '本地教练' })
        p.chat = p.chat.slice(-80)
        break
      }
      case 'clear':
        p.chat = []
        break
      default:
        throw new Invalid('未知操作。')
    }
    save(s, revision)
  }
  const server = createServer(async (req, res) => {
    const send = (obj: unknown, status = 200) =>
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(obj))
    try {
      const path = new URL(req.url || '/', 'http://localhost').pathname.slice(base.length)
      if (!path) return res.writeHead(308, { Location: base + '/' }).end()
      const file = /^\/media\/(local-[a-f0-9-]{36})\/(paper|solution|audio-\d{1,2})$/.exec(path)
      if (file) return material(db, req, res, file[1], file[2])
      if (path.startsWith('/api/')) {
        if (req.headers['x-pace'] !== '1') return send({}, 403)
        const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
        const s = load()
        if (req.method === 'POST' && path === '/api/import') {
          const revision = s.revision
          const { paper, files } = await receive(req, s)
          db.exec('BEGIN IMMEDIATE')
          try {
            save(s, revision)
            const insert = db.prepare('INSERT INTO materials VALUES(?,?,?,?)')
            for (const f of files) insert.run(paper.id, f.part, f.mime, f.bytes)
            db.exec('COMMIT')
          } catch (err) {
            db.exec('ROLLBACK')
            throw err
          }
        } else if (req.method === 'POST' && path === '/api/action') await update(s, await read(req), today)
        else if (path !== '/api/state' || req.method !== 'GET') return send({}, 404)
        return send(boot(s, today))
      }
      if (req.method !== 'GET' || !(path === '/' || /^\/assets\/[a-zA-Z0-9._-]+\.(js|css)$/.test(path)))
        return send({}, 404)
      const bytes = readFileSync(join(root, path === '/' ? 'index.html' : path.slice(1)))
      res
        .writeHead(200, {
          'Content-Type':
            (path === '/' ? 'text/html' : path.endsWith('.js') ? 'text/javascript' : 'text/css') +
            '; charset=utf-8',
        })
        .end(bytes)
    } catch (err) {
      if (err instanceof Conflict) return send({ error: '档案已在其他页面更新，请刷新后重试。' }, 409)
      if (err instanceof Invalid) return send({ error: err.message }, 400)
      if (err instanceof z.ZodError || err instanceof SyntaxError)
        return send({ error: '请补全作答并检查分数、日期和输入长度。' }, 400)
      return send({ error: '操作失败，请检查服务配置，作答内容尚未清除。' }, 500)
    }
  })
  server.once('close', () => db.close())
  return {
    id: 'yuhang.' + slug,
    server,
    snapshot(day) {
      const s = load()
      return { revision: s.revision, ...analyze(s.track, s.profiles[s.track]!, day) }
    },
    setMinutes(n, rev) {
      const s = load()
      s.profiles[s.track]!.daily = z.int().min(5).max(240).parse(n)
      save(s, rev)
    },
  }
}
