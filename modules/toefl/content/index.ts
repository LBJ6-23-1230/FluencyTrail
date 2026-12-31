import { listening } from './listening.ts'
import { reading } from './reading.ts'
import { speaking } from './speaking.ts'
import { writing } from './writing.ts'
export { vocabulary } from './vocabulary.ts'

export const taskNames: Record<string, string> = {
  补全单词: 'Complete the Words',
  日常阅读: 'Read in Daily Life',
  学术阅读: 'Read an Academic Passage',
  听句选答: 'Listen and Choose a Response',
  校园对话: 'Listen to a Conversation',
  校园通知: 'Listen to an Announcement',
  学术讲座: 'Listen to an Academic Talk',
  组句: 'Build a Sentence',
  邮件写作: 'Write an Email',
  学术讨论: 'Write for an Academic Discussion',
  听后复述: 'Listen and Repeat',
  模拟访谈: 'Take an Interview',
}

export const lessons = [...listening, ...reading, ...writing, ...speaking].map((l) => ({
  ...l,
  taskName: taskNames[l.section],
}))
