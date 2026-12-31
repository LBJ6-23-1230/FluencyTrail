export type Item = {
  title: string
  options: string[]
  answer: string
  why: string
  tag: string
  points: number
}
export type Block = { skill: string; name: string; body: string; items: Item[]; audio?: boolean }
export const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
export function selected(
  title: string,
  options: string[],
  index: number,
  why: string,
  tag: string,
  points: number,
): Item {
  return { title, options, answer: letters[index], why, tag, points }
}
export function written(
  skill: string,
  name: string,
  body: string,
  sample: string,
  why: string,
  points: number,
): Block {
  return { skill, name, body, items: [{ title: name, options: [], answer: sample, why, tag: name, points }] }
}
export function passage(name: string, body: string, data: string, audio = false, points = 2): Block {
  return {
    name,
    skill: audio ? 'listening' : 'reading',
    body,
    audio,
    items: data
      .trim()
      .split('\n')
      .map((row, i) => {
        const [tag, title, right, b, c, d, why] = row.split('|')
        const index = (title.length * 3 + 17 * i + body.length) % 4
        const options = [b, c, d]
        options.splice(index, 0, right)
        return selected(title, options, index, why, tag, points)
      }),
  }
}
export function gap(name: string, body: string, data: string, bank?: string): Block {
  const first = bank ? 26 : 1
  let i = first
  const items = data
    .trim()
    .split('\n')
    .map((row, n) => {
      const [word, why] = row.split('|')
      const [key, ...rest] = word.split('/')
      const index = bank ? bank.split(' ').indexOf(key) : (word.length + 7 * n) % 4
      if (!bank) rest.splice(index, 0, key)
      return selected(
        '第 ' + (n + first) + ' 空',
        bank ? bank.split(' ') : rest,
        index,
        why,
        bank ? '词性与语境' : '语篇衔接',
        0.5,
      )
    })
  return {
    name,
    skill: bank ? 'vocabulary' : 'cloze',
    body: body.replaceAll('_', () => '[' + i++ + '] ____'),
    items,
  }
}
export function match(name: string, body: string, rows: string, headings?: string[]): Block {
  const paragraphs = body.split('\n').filter(Boolean)
  return {
    name,
    skill: 'matching',
    body: paragraphs.map((p, i) => (headings ? i + 41 : letters[i]) + '   ' + p).join('\n\n'),
    items: rows
      .trim()
      .split('\n')
      .map((row, i) => {
        const [letter, stem, why] = row.split('|')
        return selected(
          headings ? '第 ' + (41 + i) + ' 段' : stem,
          headings || paragraphs.map((_, i) => letters[i]),
          letters.indexOf(letter),
          headings ? stem : why,
          headings ? '段落主旨' : '同义定位',
          headings ? 2 : 1,
        )
      }),
  }
}
