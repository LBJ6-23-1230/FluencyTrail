export const skills = ['listening', 'reading', 'writing', 'speaking'] as const
export type Skill = (typeof skills)[number]
export type Track = 'iBT'
export type Profile = {
  name: string
  target: number
  track: Track
  daily: number
  exam: string
  focus: Skill | 'auto'
  cloud: boolean
}
export type Question = {
  text: string
  tiles?: string[]
  options?: string[]
  answer: string[]
  tag: string
  why: string
  evidence: string
}
export type Lesson = {
  id: string
  title: string
  en: string
  skill: Skill
  taskName?: string
  section: string
  level: 1 | 2 | 3
  minutes: number
  track?: Track
  tip: string
  body: string
  masked?: string
  audio?: string
  questions?: Question[]
  prompts?: string[]
  sample?: string
  table?: string[][]
  minWords?: number
  strategy?: string
}
export type Word = { word: string; meaning: string; example: string; topic: string }
export type Card = Word & { stage: number; due: string; times: number }
export type Mark = { index: number; value: string; correct: boolean; dueReview?: boolean }
export type Note = { title: string; text: string; action: string; quote?: string }
export type Attempt = {
  id: string
  lessonId: string
  day: string
  created: number
  seconds: number
  text: string
  marks: Mark[]
  notes: Note[]
  words: number
  voiceSeconds: number
  mode: 'study' | 'timed' | 'retry'
  deep?: string
}
export type Mistake = {
  lessonId: string
  index: number
  misses: number
  due: string
  stage: number
  note: string
}
export type TargetRecord = {
  comparable?: number
  id: string
  day: string
  bands: Record<Skill, number>
  label: string
}
export type Action = { label: string; to: string }
export type Message = {
  role: 'user' | 'assistant'
  text: string
  actions?: Action[]
  source?: 'local' | 'cloud' | 'fallback'
  interview?: { lessonId: string; step: number }
}
export type Log = { day: string; seconds: number; kind: 'cards' | 'study'; lessonId?: string; count: number }
export type State = {
  profile: Profile
  attempts: Attempt[]
  cards: Card[]
  errors: Mistake[]
  chat: Message[]
  logs: Log[]
  scores: TargetRecord[]
  pins: string[]
  revision: number
}
export type Boot = {
  state: State
  model: string
  protected: boolean
  today: string
  lessons: Lesson[]
  vocabulary: Word[]
  parentOrigin: string
  hubUrl: string
}
export type Task = {
  title: string
  description: string
  minutes: number
  to: string
  skill: Skill | 'cards' | 'review'
  done: boolean
}
export type Submission = {
  id: string
  lessonId: string
  mode: Attempt['mode']
  seconds: number
  voiceSeconds: number
  text: string
  answers: string[]
  index?: number
}
