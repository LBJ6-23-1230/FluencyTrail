export const tracks = { one: '英语一', two: '英语二', four: '四级', six: '六级' } as const
export type Track = keyof typeof tracks
export const subjects = {
  reading: '仔细阅读',
  cloze: '完形填空',
  matching: '段落匹配',
  listening: '听力理解',
  translation: '翻译',
  writing: '写作',
  vocabulary: '词汇辨析',
}
export type Skill = keyof typeof subjects
export type Question = { stem: string; options: string[]; correct: number; why: string }
export type Lesson = {
  id: string
  title: string
  topic: string
  skill: Skill
  minutes: number
  body: string
  questions: Question[]
  sample: string
  points: string[]
}
export type Word = { id: string; en: string; zh: string; example: string }
export type Unit = {
  name: string
  passage: string
  reading: string[]
  words: string
  listening?: [string, ...string[]]
  translation: [string, string, string]
  writing: [string, string, string]
  headings: [string, string, string]
}
import { graduate } from './graduate.ts'
import { college } from './college.ts'
function question(line: string, seed: number): Question {
  const [stem, right, b, c, d, why] = line.split('|')
  const options = [b, c, d]
  const correct = (seed * 7 + Math.floor(seed / 3) + stem.length) % 4
  options.splice(correct, 0, right)
  return { stem, options, correct, why }
}
export function course(track: Track) {
  const lessons: Lesson[] = [],
    words: Word[] = []
  const units = { ...graduate, ...college }[track]
  for (const [index, u] of units.entries()) {
    const id = track + '-' + (index + 1)
    const parts = u.passage.split('~')
    const body = parts.map((x, i) => String.fromCharCode(65 + i) + '  ' + x).join('\n\n')
    function add(
      skill: Skill,
      title: string,
      content: string,
      lines: string[],
      minutes: number,
      sample = '',
      points = '',
    ) {
      lessons.push({
        id: id + '-' + skill,
        topic: u.name,
        skill,
        title: u.name + ' · ' + title,
        body: content,
        questions: lines.map((q, i) => question(q, index * 11 + i)),
        minutes,
        sample,
        points: points ? points.split('|') : [],
      })
    }
    const voc = u.words.split('|').map((pair, i) => {
      const [en, zh] = pair.split(':')
      const example =
        u.passage
          .replaceAll('~', ' ')
          .split(/(?<=[.!?])\s/)
          .find((s) => new RegExp('\\b' + en + '\\b', 'i').test(s)) || ''
      return { id: id + '-' + i, en, zh, example }
    })
    words.push(...voc)
    add('reading', '细节与推断', body, u.reading, 8)
    if (u.listening) {
      const [text, ...qs] = u.listening
      add('listening', '听力精练', text, qs, 6)
    } else {
      let cloze = body
      const gaps = voc
        .map((w) => ({ ...w, pos: body.search(new RegExp('\\b' + w.en + '\\b', 'i')) }))
        .sort((a, b) => a.pos - b.pos)
      const lines = gaps.map((w, i) => {
        cloze = cloze.replace(new RegExp('\\b' + w.en + '\\b', 'i'), '[' + (i + 1) + '] ______')
        return [
          '第 ' + (i + 1) + ' 空',
          w.en,
          ...voc.filter((a) => a.en !== w.en).map((a) => a.en),
          w.zh + '。原句 ' + w.example,
        ].join('|')
      })
      add('cloze', '语境完形', cloze, lines, 6)
    }
    add(
      'matching',
      u.listening ? '信息定位' : '新题型 · 小标题匹配',
      body,
      [0, 1, 2].map((i) => {
        const n = ([1, 2, 0][i] + index) % 3
        const letters = ['A', 'B', 'C', '均不匹配']
        return [
          u.headings[n],
          letters[n],
          ...letters.filter((_, k) => k !== n),
          '第 ' + letters[n] + ' 段的依据是 ' + parts[n],
        ].join('|')
      }),
      5,
    )
    add(
      'translation',
      u.listening ? '汉译英' : '英译汉',
      u.translation[0],
      [],
      10,
      u.translation[1],
      u.translation[2],
    )
    add('writing', '写作训练', u.writing[0], [], 20, u.writing[1], u.writing[2])
    add(
      'vocabulary',
      '核心词义',
      '选择与原文语境相符的词义。',
      voc.map((w) =>
        [
          w.en + ' · ' + w.example,
          w.zh,
          ...voc.filter((a) => a !== w).map((a) => a.zh),
          w.en + ' 在本句中表示「' + w.zh + '」。',
        ].join('|'),
      ),
      4,
    )
  }
  return { lessons, words }
}
export const getTracks = (slug: string): Track[] => (slug === 'postgrad' ? ['one', 'two'] : ['four', 'six'])
