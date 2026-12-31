import type { Track } from './courses.ts'
import { flatten, listPapers, tip, type Paper } from './papers.ts'
import { letters } from './bank.ts'

export type LocalMeta = {
  pages: number
  solutionPages: number
  solutionText?: string
  evidence: string[]
  explained: boolean[]
  positions: number[]
  solutionPositions: number[]
  audio: string[]
  located: boolean[]
  keyFrom: string
}
export type LocalPaper = Paper & { local: LocalMeta }
export const schemaPaper = (track: Track) => listPapers(track)[0]
export type Entry = {
  page: number
  evidence: string
  solution: number
  located: boolean
  title: string
  options: string[]
  answer: string
  why: string
  tag: string
  conflict: boolean
}
export type InputPaper = {
  title: string
  entries: Entry[]
  pages: number
  solutionPages: number
  keyFrom: string
}
export const clean = (s: string) =>
  s
    .normalize('NFKC')
    .replace(/【/g, '[')
    .replace(/】/g, ']')
    .replace(/[\u200b\u00ad]/g, '')
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
export function answerKey(pages: string[], limit: number) {
  const map = new Map<number, { answer: string; why: string; conflict: boolean; page: number }>()
  let sequential = ''
  function add(i: number, answer: string, page: number, why = '') {
    if (!i || i > limit || !answer) return
    const old = map.get(i)
    const conflict = !!old && (old.answer !== answer || old.conflict)
    map.set(i, {
      answer: conflict ? '' : answer,
      conflict,
      page: why ? page : old?.page || page,
      why: why || old?.why || '',
    })
  }
  pages.forEach((page, index) => {
    const lines = clean(page)
      .replace(
        /(\d{1,2}\s*[-—~–至]\s*\d{1,2}[:.、\s]*[A-O](?:[ \t,]*[A-O]){1,14})[ ,;]+(?=\d{1,2}\s*[-—~–至])/gi,
        '$1\n',
      )
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
    let last = 0
    for (let pos = 0; pos < lines.length; pos++) {
      const line = lines[pos].replace(/^\s*(?:参考答案|答案|答案及解析)\s*[:：]?\s*/, '')
      const range = /^(?:第\s*)?(\d{1,2})\s*[-—~–至]\s*(\d{1,2})\s*题?\s*[:.、]?\s*(.+)$/i.exec(line)
      if (range) {
        const a = +range[1],
          b = +range[2],
          keys = range[3].replace(/[\s()[\],、.]/g, '').toUpperCase()
        if (/^[A-O]+$/.test(keys) && keys.length === b - a + 1)
          Array.from(keys, (v, j) => add(a + j, v, index + 1))
        last = 0
        continue
      }
      const nums = line.replace(/^(题号|序号)[: ]*/, '').split(/[\s,|]+/)
      if (nums.length >= 2 && nums.every((n) => /^\d{1,2}$/.test(n))) {
        const keys = (lines[pos + 1] || '')
          .replace(/^答案\s*:?/, '')
          .replace(/[\s,|()[\]]/g, '')
          .toUpperCase()
        if (/^[A-O]+$/.test(keys) && keys.length === nums.length) {
          nums.forEach((n, i) => add(+n, keys[i], index + 1))
          pos++
        }
        last = 0
        continue
      }
      const parts = Array.from(
        line.matchAll(
          /(?:^|[\s,;、|])(?:第\s*)?(\d{1,2})\s*(?:题)?[.:、,) \-]*\s*(?:(?:\[?答案\]?|答)\s*[: ]*)?[\[( ]?([A-O])(?:[\])])?(?![a-z])/gi,
        ),
      )
      if (parts.length) {
        parts.forEach((m, i) => {
          const suffix = line
            .slice(m.index! + m[0].length, parts[i + 1]?.index)
            .replace(/^[\s.:、,;|]+/, '')
            .replace(/^\[?解析\]?\s*[: ]*/, '')
          last = +m[1]
          add(last, m[2].toUpperCase(), index + 1, suffix.slice(0, 2400))
        })
        continue
      }
      const only = line.replace(/^(答案|KEYS?)\s*[: ]*/i, '').replace(/[\s,、;|.]/g, '')
      if (/^[A-O]{1,55}$/i.test(only)) {
        sequential += only.toUpperCase()
        last = 0
        continue
      }
      if (last && map.has(last) && !/^(Part|Section|第.{1,3}部分|翻译|写作|\d{1,3}[、.])/i.test(line)) {
        const rec = map.get(last)!
        if (rec.why || /^\[?(解析|解答|分析|详解|考点)/.test(line)) {
          rec.why = (rec.why + ' ' + line.replace(/^\[?(解析|详解)\]?\s*[: ]*/, '')).trim().slice(0, 2400)
        }
      }
    }
  })
  if (sequential.length === limit) Array.from(sequential, (v, i) => add(i + 1, v, 1))
  return map
}
function tagFor(text: string, skill: string, pg: boolean) {
  if (skill === 'reading') {
    if (/infer|imply|implied|suggest|conclude/i.test(text)) return '推断'
    if (/attitude|tone|feel about/i.test(text)) return '态度'
    if (/purpose|main|title|primarily/i.test(text)) return '主旨'
    if (/mean|phrase|refer to|closest/i.test(text)) return '词义'
    if (/example|illustrate|mention/i.test(text)) return '例证'
    if (/why|because|reason/i.test(text)) return '因果'
    return '细节'
  }
  return (
    {
      listening: '听力理解',
      cloze: '语篇衔接',
      matching: pg ? '段落主旨' : '同义定位',
      vocabulary: '词性与语境',
      writing: '写作',
      translation: '翻译',
    } as Record<string, string>
  )[skill]
}
function locate(pages: string[]) {
  const found = new Map<string, { page: number; stem: string; options: string[] }>()
  pages.forEach((raw, i) => {
    const page = clean(raw)
    const markers = Array.from(
      page.matchAll(
        /(?:^|\n)\s*(?:第\s*)?(\d{1,2})(?:[.、):]\s*|题\s*|\s+(?=\[?A[.)\]]|\[A\]|(?:What|Which|How|Where|Why|The|According|Who|When)\b))/g,
      ),
    )
    markers.forEach((m, j) => {
      const num = String(Number(m[1]))
      const section = page
        .slice(m.index! + m[0].length, markers[j + 1]?.index)
        .trim()
        .slice(0, 2800)
      const options = Array.from(
        section.matchAll(/(?:^|[\s])(?:\[([A-D])\]|\(([A-D])\)|([A-D])[.)、])/g),
      ).slice(0, 4)
      const ok = options.map((v) => v[1] || v[2] || v[3]).join('') === 'ABCD'
      const values = ok
        ? options.map((o, k) =>
            section
              .slice(o.index! + o[0].length, options[k + 1]?.index)
              .split(k === 3 ? /\n|Section [ABC]|Part [IV]/ : /\n\n/)[0]
              .trim()
              .replace(/\s+/g, ' ')
              .slice(0, 350),
          )
        : []
      if (!found.has(num) || ok)
        found.set(num, {
          page: i + 1,
          stem: section.slice(0, options[0]?.index).split(/\n/)[0].trim().slice(0, 320),
          options: values.every(Boolean) ? values : [],
        })
    })
    for (const [k, re] of [
      ['写', /Part\s*I\b.*Writing|短文写作/i],
      ['译', /Part\s*IV\b.*Translation|段落翻译/i],
    ] as const)
      if (!found.has(k) && re.test(page)) found.set(k, { page: i + 1, stem: '', options: [] })
    for (const m of page.matchAll(/(?:_{2,}\s*|\[|\()(\d{1,2})(?:\]|\)|\s*_{2,})/g)) {
      if (!found.has(m[1])) found.set(m[1], { page: i + 1, stem: '', options: [] })
    }
  })
  return found
}

function reference(keyPages: string[], label: string) {
  for (const [i, page] of keyPages.entries()) {
    const lines = clean(page).split('\n')
    const match = lines.findIndex((l) =>
      new RegExp('^\\s*(?:第\\s*)?' + label + '(?:题)?[、.: ]+\\s*(?:\\[?参考|\\[?译文|\\[?范文)').test(l),
    )
    if (match === -1) continue
    const picked: string[] = []
    for (const line of lines.slice(match)) {
      if (picked.length && /^\s*(?:第\s*)?\d+[、.: ]|\[?(?:解析|解题思路|评分标准)/.test(line)) break
      picked.push(line)
    }
    return {
      page: i + 1,
      answer: picked
        .join('\n')
        .replace(
          /^\s*(?:第\s*)?(?:\d+|写|译)(?:题)?[、.: ]+\s*\[?(?:参考)?(?:译文|答案|范文|翻译)\]?\s*[: ]*/,
          '',
        )
        .trim()
        .slice(0, 3200),
    }
  }
}
function clue(
  raw: string[],
  page: number,
  skill: string,
  label: string,
  stem: string,
  options: string[],
  answer: string,
) {
  if (skill === 'listening') return ''
  if (skill === 'cloze' || skill === 'vocabulary') {
    const re = new RegExp('(?:_{1,}|\\[|\\()\\s*' + label + '\\s*(?:_{1,}|\\]|\\))')
    for (const part of raw) {
      const at = part.search(re)
      if (at >= 0) return part.slice(Math.max(0, at - 100), at + 100).replace(/\s+/g, ' ')
    }
  }
  if (skill === 'matching') {
    const re = new RegExp('(?:^|\\n)\\s*(?:\\[|\\()?' + answer + '[.)\\]]\\s*([^\\n]{8,290})')
    for (const part of raw) {
      const m = re.exec(part)
      if (m) return m[1]
    }
  }
  if (skill !== 'reading') return ''
  const tokens = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .match(/[a-z]{4,}/g)
        ?.filter(
          (w) =>
            ![
              'what',
              'which',
              'have',
              'that',
              'with',
              'from',
              'when',
              'paragraph',
              'according',
              'most',
              'does',
              'about',
              'would',
              'passage',
              'their',
              'author',
              'they',
              'this',
              'were',
              'than',
              'could',
              'some',
              'following',
              'there',
            ].includes(w),
        ) || [],
    )
  const target = tokens(stem + ' ' + (options[letters.indexOf(answer)] || ''))
  let best = '',
    score = 1
  for (const p of raw.slice(Math.max(0, page - 3), page)) {
    const prose = clean(p)
      .split('\n')
      .filter((l) => !/^\s*(?:\d{1,2}[.)]|[([]?[A-D][.)\]]|Questions?\s|Directions?:)/i.test(l))
      .join(' ')
    for (const sentence of prose.split(/(?<=[.!?])\s+/)) {
      if (
        sentence.includes('?') ||
        sentence.length < 28 ||
        sentence.length > 480 ||
        (sentence.includes(stem) && stem.length > 8)
      )
        continue
      const n = Array.from(tokens(sentence)).filter((w) => target.has(w)).length
      if (n > score) {
        score = n
        best = sentence
      }
    }
  }
  return best
}
export function recognize(
  track: Track,
  raw: string[],
  keyPages: string[],
  title: string,
  sourceId = '',
): InputPaper {
  const [template, ...archive] = listPapers(track)
  const pg = template.minutes === 180
  const input = archive.find((p) => p.id === sourceId)
  const match = input ? flatten(input) : []
  const keys = answerKey(keyPages, pg ? 45 : 55)
  const seen = locate(raw)
  let prev = 1
  const entries = flatten(template).map((q, i) => {
    const info = seen.get(q.label)
    if (info) prev = info.page
    const data = keys.get(+q.label)
    const count = q.skill === 'matching' ? (pg ? 8 : 15) : q.options.length
    const options =
      count === 4 && info?.options.length === 4 ? info.options : letters.slice(0, count).split('')
    const answer = count ? data?.answer || (!data && match[i]?.answer) || '' : ''
    const stem = info?.stem || ''
    const ref = count ? undefined : reference(keyPages, q.label)
    const label = q.options.length ? '原卷第 ' + q.label + ' 题' : q.title
    const conflict = !!data?.conflict || (!!answer && !letters.slice(0, count).includes(answer))
    const tag = tagFor(stem, q.skill, pg)
    return {
      page: prev,
      evidence: clue(raw, prev, q.skill, q.label, stem, options, answer),
      solution: data?.page || ref?.page || 1,
      located: !!info,
      title: stem.length > 4 && q.skill !== 'cloze' ? stem : label,
      options,
      answer: conflict ? '' : ref?.answer || answer,
      why: data?.why || (!data && match[i]?.why) || '',
      tag,
      conflict,
    }
  })
  return { title, pages: raw.length, solutionPages: keyPages.length, entries, keyFrom: input?.title || '' }
}
export function buildPaper(
  track: Track,
  id: string,
  d: InputPaper,
  audio: string[],
  solutionText = '',
): LocalPaper {
  const template = schemaPaper(track)
  let n = 0
  const blocks = template.blocks.map((b) => ({
    name:
      b.skill === 'reading'
        ? b.name.split(' · ')[0]
        : b.skill === 'matching'
          ? template.minutes === 180
            ? '新题型'
            : '长篇阅读'
          : b.name,
    skill: b.skill,
    body: '请阅读左侧原卷，按原卷题号作答。',
    items: b.items.map((q) => {
      const e = d.entries[n++]
      return {
        ...q,
        options: e.options,
        title: e.title,
        answer: e.answer || (q.options.length ? '' : '请对照上传的参考资料自评。'),
        tag: e.tag,
        why: e.why || tip(e.tag),
      }
    }),
  }))
  return {
    id,
    title: d.title,
    minutes: template.minutes,
    track,
    source: '',
    topic: '本地真题',
    blocks,
    local: {
      pages: d.pages,
      solutionPages: d.solutionPages,
      evidence: d.entries.map((e) => e.evidence),
      explained: d.entries.map((e) => !!e.why),
      positions: d.entries.map((e) => e.page),
      solutionPositions: d.entries.map((e) => e.solution),
      located: d.entries.map((e) => e.located),
      audio,
      keyFrom: d.keyFrom,
      solutionText,
    },
  }
}
