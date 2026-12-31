import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  BookmarkCheck,
  Check,
  ChevronRight,
  Clock3,
  Headphones,
  Layers3,
  Mic,
  PenLine,
  Sparkles,
  X,
} from 'lucide-react'
import type { Boot, Skill, Task, Word } from '../shared/types.ts'
import { names } from '../shared/common.ts'

export const icons = {
  listening: Headphones,
  reading: BookOpen,
  writing: PenLine,
  speaking: Mic,
  cards: Layers3,
  review: BookmarkCheck,
}
export const labels = { ...names, cards: '词汇', review: '错题' }
export const go = (to: string) => {
  location.hash = '/' + to
}
export const shortDate = (day: string) => day.slice(5).replace('-', '月') + '日'
export const weekday = (day: string) => '日一二三四五六'[new Date(day + 'T12:00:00').getDay()]
export const pct = (n: number, total: number) => (total ? Math.min(100, Math.round((n / total) * 100)) : 0)
export const asMinutes = (s: number) => (s > 0 && s < 60 ? '<1' : Math.floor(s / 60))
export const Context = createContext<
  Boot & {
    run: (action: string, payload?: unknown) => Promise<boolean>
    notify: (msg: string) => void
    ask: (msg: string) => void
    add: (word?: string | Word) => void
    busy: boolean
    logout: () => void
    question: string
  }
>(null!)
export const usePace = () => useContext(Context)
export function Badge({ skill, size = 21 }: { skill: Task['skill']; size?: number }) {
  const Icon = icons[skill]
  return (
    <span className={'badge ' + skill}>
      <Icon size={size} strokeWidth={1.85} />
    </span>
  )
}
export function Bot({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 50 50" aria-hidden="true">
      <rect x="3" y="7" width="41" height="38" rx="16" fill="#17785c" transform="rotate(-6 22 26)" />
      <path d="M7 39l1 9 12-5" fill="#17785c" />
      <g fill="#fff">
        <rect x="14" y="20" width="4" height="9" rx="2" />
        <rect x="28" y="19" width="4" height="9" rx="2" />
      </g>
      <path d="M19 32q4 4 9-1" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <path d="M40 0q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10" fill="#ffb443" />
    </svg>
  )
}
export function Title({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        {sub && <p className="muted">{sub}</p>}
      </div>
      <div className="row wrap">{children}</div>
    </div>
  )
}
export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      className="modal"
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="sheet">
        <header className="between">
          <h2>{title}</h2>
          <button className="icon" aria-label="关闭" onClick={close}>
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
export function Empty({
  title,
  sub,
  to,
  label,
}: {
  title: string
  sub?: string
  to?: string
  label?: string
}) {
  return (
    <div className="empty card">
      <Bot size={50} />
      <h3>{title}</h3>
      <p className="muted">{sub}</p>
      {to && (
        <button className="btn primary" onClick={() => go(to)}>
          {label || '去练习'}
          <ArrowRight size={16} />
        </button>
      )}
    </div>
  )
}
export function Progress({ value }: { value: number }) {
  return (
    <div className="progress">
      <i style={{ width: value + '%' }} />
    </div>
  )
}
export function TaskList({ tasks }: { tasks: Task[] }) {
  const { state: s, today } = usePace()
  return (
    <div className="tasks">
      {tasks.map((t) => {
        const last = t.done && s.attempts.find((a) => a.day === today && 'practice/' + a.lessonId === t.to)
        return (
          <button
            key={t.to}
            className={'task between ' + (t.done ? 'done' : '')}
            onClick={() => go(last ? 'result/' + last.id : t.to)}
          >
            <Badge skill={t.skill} />
            <div className="expand">
              <h3>{t.title}</h3>
              <small>
                {labels[t.skill]} · {t.description}
              </small>
            </div>
            <span className="inline muted">
              <Clock3 size={14} />
              {t.minutes} 分钟
            </span>
            <span className="go">
              {t.done ? (
                <>
                  <Check size={16} />
                  完成
                </>
              ) : (
                <>
                  开始
                  <ChevronRight size={15} />
                </>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
import { useDictation } from '../../../shared/Dictation.tsx'
export function AskBox({
  placeholder = '有问题，问问语径…',
  preset = '',
}: {
  placeholder?: string
  preset?: string
}) {
  const { busy, ask } = usePace()
  const [message, set] = useState(preset)
  const voice = useDictation(message, set, 3000, busy)
  return (
    <>
      {voice.panel}
      <form
        className="askbox"
        onSubmit={(e) => {
          e.preventDefault()
          if (!busy && !voice.open && message.trim()) {
            ask(message.trim())
            set('')
          }
        }}
      >
        <input
          placeholder={placeholder}
          aria-label="向教练提问"
          value={message}
          maxLength={3000}
          onChange={(e) => set(e.target.value)}
        />
        {voice.trigger}
        <button disabled={busy || voice.open || !message.trim()} className="send" aria-label="发送">
          <ArrowRight size={19} />
        </button>
      </form>
    </>
  )
}
export function TutorTip({ text }: { text: string }) {
  return (
    <div className="tip">
      <Sparkles size={17} />
      <span>{text}</span>
    </div>
  )
}
export function SkillTabs({
  value,
  onChange,
  all = '全部',
}: {
  value: Skill | ''
  onChange: (skill: Skill | '') => void
  all?: string
}) {
  return (
    <div className="tabs">
      {(['', 'listening', 'reading', 'writing', 'speaking'] as const).map((v) => (
        <button key={v} aria-pressed={value === v} onClick={() => onChange(v)}>
          {v ? names[v] : all}
        </button>
      ))}
    </div>
  )
}
export function Pronounce({ text }: { text: string }) {
  const { notify } = usePace()
  function play() {
    if (!('speechSynthesis' in window)) return notify('当前浏览器不支持朗读。')
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-GB'
    u.rate = 0.9
    u.onerror = (e) => {
      if (!['canceled', 'interrupted'].includes(e.error)) notify('请在系统中安装英文语音或更换浏览器。')
    }
    speechSynthesis.speak(u)
  }
  return (
    <button className="icon" aria-label="朗读单词" onClick={play}>
      <AudioLines size={20} />
    </button>
  )
}
