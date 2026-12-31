import { createExam } from '../../shared/domestic/server.ts'
import type { Context } from '../../shared/contract.ts'
export const mount = (ctx: Context) => createExam(ctx, 'postgrad')
