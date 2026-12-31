import { z } from 'zod'
import type { DatabaseSync } from 'node:sqlite'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { randomUUID } from 'node:crypto'
import { buildPaper, schemaPaper } from './recognition.ts'
import { flatten } from './papers.ts'
import type { State } from './study.ts'
import { letters } from './bank.ts'
export class Invalid extends Error {}
export const fileTable =
  'CREATE TABLE IF NOT EXISTS materials (paper TEXT NOT NULL,part TEXT NOT NULL,mime TEXT NOT NULL,body BLOB NOT NULL, PRIMARY KEY(paper,part))'
const mb = 1024 * 1024
const input = z.object({
  title: z.string().trim().min(1).max(110),
  keyFrom: z.string().max(150),
  pages: z.int().min(1).max(100),
  solutionPages: z.int().min(0).max(100),
  entries: z
    .array(
      z.object({
        page: z.int().min(1).max(100),
        solution: z.int().min(1).max(100),
        located: z.boolean(),
        conflict: z.boolean(),
        evidence: z.string().max(500).default(''),
        title: z.string().trim().min(1).max(500),
        options: z.array(z.string().max(400)).max(15),
        answer: z.string().max(3500),
        why: z.string().max(3500),
        tag: z.string().min(1).max(40),
      }),
    )
    .max(57),
})
const formats: Record<string, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  aac: 'audio/aac',
  flac: 'audio/flac',
  webm: 'audio/webm',
}
async function readFile(v: FormDataEntryValue | null, part: string) {
  if (!v || typeof v === 'string' || !v.size) throw new Invalid('缺少文件或文件为空。')
  const audio = part.startsWith('audio')
  const mime = audio ? formats[v.name.split('.').pop()!.toLowerCase()] : 'application/pdf'
  if (!mime || v.size > (audio ? 100 : 45) * mb) throw new Invalid('不支持的音频或文件超过大小限制。')
  const bytes = Buffer.from(await v.arrayBuffer())
  if (!audio && !bytes.subarray(0, 1024).includes('%PDF-')) throw new Invalid('请选择有效的 PDF。')
  return { name: v.name.slice(0, 160), part, mime, bytes }
}
export async function receive(req: IncomingMessage, s: State) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 164 * mb) throw new Invalid('本次导入超过 160 MB，请压缩文件后重试。')
    chunks.push(chunk)
  }
  const type = req.headers['content-type'] || ''
  if (!type.startsWith('multipart/form-data;')) throw new Invalid('请重新选择试卷上传。')
  const form = await new Response(Buffer.concat(chunks), { headers: { 'content-type': type } }).formData()
  const revision = z.coerce.number().int().parse(form.get('revision'))
  if (!form.has('revision') || revision !== s.revision || s.track !== form.get('track'))
    throw new Invalid('档案已改变，请刷新核对方向。')
  const d = input.parse(JSON.parse(String(form.get('draft'))))
  const questions = flatten(schemaPaper(s.track))
  if (questions.length !== d.entries.length) throw new Invalid('本方向题量不符。')
  d.entries.forEach((e, i) => {
    const row = questions[i]
    const count =
      row.skill === 'matching' ? (s.track === 'one' || s.track === 'two' ? 8 : 15) : row.options.length
    if (
      e.page > d.pages ||
      e.solution > Math.max(1, d.solutionPages) ||
      e.options.length !== count ||
      e.conflict ||
      (count && (e.answer.length !== 1 || !letters.slice(0, count).includes(e.answer)))
    )
      throw new Invalid('请核对第 ' + row.label + ' 题的页码、选项和答案。')
  })
  const files = [await readFile(form.get('paper'), 'paper')]
  const answer = form.get('solution')
  if (answer) files.push(await readFile(answer, 'solution'))
  if (!!answer !== !!d.solutionPages) throw new Invalid('答案资料与识别结果不一致。')
  const audio = form.getAll('audio')
  if (audio.length > 25) throw new Invalid('单卷最多 25 个音频文件。')
  for (const [i, f] of audio.entries()) files.push(await readFile(f, 'audio-' + i))
  const text = z
    .string()
    .max(200000)
    .parse(form.get('solutionText') || '')
  const paper = buildPaper(
    s.track,
    'local-' + randomUUID(),
    d,
    files.filter((f) => f.part.startsWith('audio')).map((f) => f.name),
    text,
  )
  const p = s.profiles[s.track]!
  p.imports ??= []
  p.imports.unshift(paper)
  return { paper, files }
}
export function material(
  db: DatabaseSync,
  req: IncomingMessage,
  res: ServerResponse,
  id: string,
  part: string,
) {
  const info = db
    .prepare('SELECT length(body) AS len,mime FROM materials WHERE paper=? AND part=?')
    .get(id, part)
  if (!info || !['GET', 'HEAD'].includes(req.method || '')) return res.writeHead(404).end()
  const size = Number(info.len)
  let begin = 0,
    end = size - 1
  if (req.headers.range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
    if (m) {
      begin = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]))
      if (m[1] && m[2]) end = Math.min(size - 1, Number(m[2]))
    }
    if (!m || begin > end || begin >= size)
      return res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end()
    res.setHeader('Content-Range', 'bytes ' + begin + '-' + end + '/' + size)
  }
  res.writeHead(req.headers.range ? 206 : 200, {
    'Content-Type': String(info.mime),
    'Content-Length': end - begin + 1,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, no-store',
    'Content-Disposition': part.startsWith('audio') ? 'inline' : 'attachment',
  })
  if (req.method === 'HEAD') return res.end()
  const slice = db.prepare('SELECT substr(body,?,?) AS data FROM materials WHERE paper=? AND part=?')
  function send() {
    while (begin <= end && !res.destroyed) {
      const length = Math.min(256 * 1024, end - begin + 1)
      const b = slice.get(begin + 1, length, id, part)
      if (!b) {
        res.destroy()
        return
      }
      begin += length
      if (!res.write(b.data)) {
        res.once('drain', send)
        return
      }
    }
    res.end()
  }
  send()
}
