import type { Lesson, Question } from '../shared/types.ts'
export function group(
  section: string,
  id: string,
  title: string,
  en: string,
  level: 1 | 2 | 3,
  body: string,
  rows: string[],
  tip: string,
): Lesson {
  const skill = id.startsWith('l-') ? 'listening' : 'reading'
  const questions = rows.map((row, i): Question => {
    const [tag, text, evidence, why, correct, ...rest] = row.split('|')
    const options = rest.slice()
    const key =
      Array.from(id).reduce((a, c) => a + c.charCodeAt(0), i * 3 + Math.floor(i / 3)) % (rest.length + 1)
    options.splice(key, 0, correct)
    return { text, tag, evidence, why, options, answer: [correct] }
  })
  return {
    id,
    skill,
    title,
    en,
    section,
    level,
    body,
    tip,
    questions,
    minutes: id === 'l-studio' ? 8 : level === 3 ? 10 : level === 2 ? 8 : 6,
  }
}
