import type { Question } from '../shared/types.ts'
export function q(
  text: string,
  answer: string,
  tag: string,
  evidence: string,
  why: string,
  options?: string[],
): Question {
  return { text, answer: answer.split('|'), tag, evidence, why, options }
}
export function tf(text: string, key: 0 | 1 | 2, evidence: string, why: string) {
  const options = ['TRUE', 'FALSE', 'NOT GIVEN']
  return q(text, options[key], '判断信息', evidence, why, options)
}
export function choice(
  text: string,
  options: string[],
  key: number,
  evidence: string,
  why: string,
  tag = '同义替换',
) {
  return q(text, options[key], tag, evidence, why, options)
}
