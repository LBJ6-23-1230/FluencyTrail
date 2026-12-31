/** Browser contract for a host embedding an existing Pace instance. */
export type ModuleSummary = {
  revision: number
  day: string
  goal: { band: number; minutes: number; track: 'A' | 'G' }
  today: { seconds: number; completed: number; total: number }
  due: { words: number; errors: number }
  streak: number
  tasks: { title: string; route: string; minutes: number; done: boolean }[]
  skills: { id: string; name: string; attempts: number; accuracy: number | null }[]
}
export type PaceRoute =
  | 'home'
  | 'plan'
  | 'library'
  | 'coach'
  | 'errors'
  | 'cards'
  | 'cards/study'
  | 'report'
  | 'report/history'
  | 'settings'
  | 'baseline'
  | 'library/listening'
  | 'library/reading'
  | 'library/writing'
  | 'library/speaking'
  | `practice/${string}`
export type PaceMessage = { channel: 'pace.ielts'; version: 1 } & (
  | { type: 'ready' | 'summary' | 'progress.updated'; payload: ModuleSummary }
  | { type: 'route.changed'; payload: { route: PaceRoute } }
  | { type: 'exit'; payload: Record<string, never> }
)
export interface PaceBridge {
  open(route?: PaceRoute): void
  navigate(route: PaceRoute): void
  requestSummary(): void
  destroy(): void
}
export function createPaceBridge(options: {
  iframe: HTMLIFrameElement
  baseUrl: string
  onEvent: (event: PaceMessage) => void
}): PaceBridge
