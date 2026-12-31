import { listening } from './listening.ts'
import { reading } from './reading.ts'
import { moreReading } from './reading-more.ts'
import { speaking } from './speaking.ts'
import { writing } from './writing.ts'
export { vocabulary } from './vocabulary.ts'
export const lessons = [...listening, ...reading, ...moreReading, ...writing, ...speaking]
