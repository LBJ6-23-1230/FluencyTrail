import { accountStorage, accountFetch } from '../../../shared/browser.ts'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  CircleCheck,
  CircleX,
  ClipboardPenLine,
  Clock3,
  Download,
  FileAudio,
  Headphones,
  Lightbulb,
  ListChecks,
  MessageCircle,
  Mic,
  NotebookPen,
  Pause,
  PenLine,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react'
import type { Lesson, Attempt, Submission } from '../shared/types.ts'
import { correct, formatTime, names, tokens } from '../shared/common.ts'
import { sentences } from '../shared/segments.ts'
import './practice.css'

type BaseProps = {
  lesson: Lesson
  previous?: Attempt
  onBack: () => void
  onWord: (s: string) => void
  notify: (s: string) => void
}
type PracticeProps = BaseProps & {
  index?: number
  onSubmit: (data: Submission) => Promise<void>
}
type ResultProps = BaseProps & {
  attempt: Attempt
  onRetry: (index?: number) => void
  onDeep: () => Promise<void>
  onCoach: (prompt: string) => void
}
type Draft = {
  id: string
  seconds: number
  text: string
  scratch: string
  answers: string[]
  flags: number[]
  timed: boolean
}
const LIMIT = 20_000
const MAX_TIME = 6 * 3600

function makeDraft(key: string, count: number): Draft {
  const empty: Draft = {
    id: crypto.randomUUID(),
    seconds: 0,
    text: '',
    scratch: '',
    timed: false,
    answers: Array(count).fill(''),
    flags: [],
  }
  try {
    const loaded = JSON.parse(accountStorage.getItem(key) ?? 'null')
    if (
      typeof loaded?.id !== 'string' ||
      !Array.isArray(loaded.answers) ||
      loaded.answers.length !== count ||
      !loaded.answers.every((v: unknown) => typeof v === 'string') ||
      typeof loaded.text !== 'string' ||
      typeof loaded.scratch !== 'string' ||
      typeof loaded.timed !== 'boolean' ||
      !Array.isArray(loaded.flags) ||
      !Number.isInteger(loaded.seconds) ||
      loaded.seconds < 0
    )
      return empty
    return loaded as Draft
  } catch {
    return empty
  }
}

function useElapsed(initial: number, running: boolean) {
  const [seconds, update] = useState(initial)
  const accumulated = useRef(initial * 1000)
  useEffect(() => {
    if (!running) return
    const start = performance.now()
    const interval = window.setInterval(() => {
      update(Math.min(MAX_TIME, Math.floor((accumulated.current + performance.now() - start) / 1000)))
    }, 250)
    return () => {
      accumulated.current += performance.now() - start
      clearInterval(interval)
    }
  }, [running])
  return seconds
}

// Keep browser-only files out of the saved attempt and release their URLs on exit.
function useBlobUrl(file?: Blob) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!file) {
      setUrl('')
      return
    }
    const u = URL.createObjectURL(file)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [file])
  return url
}

function SelectText({ children, onWord }: { children: ReactNode; onWord: BaseProps['onWord'] }) {
  const host = useRef<HTMLDivElement>(null)
  const [selection, pick] = useState({ word: '', top: 0, left: 0 })
  useEffect(() => {
    const inspect = () => {
      const s = document.getSelection()
      const el = host.current
      if (el && s?.rangeCount && el.contains(s.anchorNode) && el.contains(s.focusNode)) {
        const word = s
          .toString()
          .trim()
          .replace(/^[^a-z]+|[^a-z]+$/gi, '')
        if (/^[a-z][a-z’' \-]{0,59}$/i.test(word)) {
          const box = s.getRangeAt(0).getBoundingClientRect()
          const bounds = el.getBoundingClientRect()
          return pick({
            word,
            top: box.top - bounds.top - 40,
            left: Math.max(0, Math.min(box.left - bounds.left, bounds.width - 124)),
          })
        }
      }
      pick((prev) => (prev.word ? { ...prev, word: '' } : prev))
    }
    document.addEventListener('selectionchange', inspect)
    return () => document.removeEventListener('selectionchange', inspect)
  }, [])
  return (
    <div ref={host} className="px-select">
      {children}
      {selection.word && (
        <button
          className="px-collect btn small primary"
          style={{ top: selection.top, left: selection.left }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            onWord(selection.word)
            document.getSelection()?.removeAllRanges()
          }}
        >
          <Plus size={15} /> 加入生词本
        </button>
      )}
    </div>
  )
}

function Prompt({ lesson, onWord }: Pick<BaseProps, 'lesson' | 'onWord'>) {
  const [font, setFont] = useState(17)
  const reading = lesson.skill === 'reading'
  return (
    <>
      <div className="px-row px-space px-source-label">
        <span className="px-row">
          <BookOpen size={16} /> {reading ? '阅读原文' : '题目要求'}
        </span>
        {reading && (
          <div className="px-zoom">
            <button aria-label="缩小字号" onClick={() => setFont(font - 1)} disabled={font <= 15}>
              A−
            </button>
            <button aria-label="放大字号" onClick={() => setFont(font + 1)} disabled={font >= 21}>
              A+
            </button>
          </div>
        )}
      </div>
      <SelectText onWord={onWord}>
        <div lang="en" className="px-pass" style={{ fontSize: font }}>
          <h3>{lesson.en}</h3>
          {lesson.body.split(/\n+/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {lesson.table && (
            <div className="px-table">
              <table>
                <thead>
                  <tr>
                    {lesson.table[0].map((v, i) => (
                      <th key={i} scope="col">
                        {v}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lesson.table.slice(1).map(([v, ...cells], k) => (
                    <tr key={k}>
                      <th scope="row">{v}</th>
                      {cells.map((c, i) => (
                        <td key={i}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {lesson.prompts?.length ? (
            <ul>
              {lesson.prompts.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </SelectText>
      {reading && <span className="px-fine">{tokens(lesson.body).length} 词 · 选中英文即可加入生词本</span>}
    </>
  )
}

function Listening({
  lesson,
  onWord,
  paused,
  review = false,
}: Pick<BaseProps, 'lesson' | 'onWord'> & {
  paused: boolean
  review?: boolean
}) {
  const lines = useMemo(() => sentences([lesson.body, ...(lesson.prompts ?? [])].join('\n')), [lesson])
  const [active, go] = useState(0)
  const [answering, beginAnswer] = useState(false)
  const answerTime = useElapsed(0, answering && !paused)
  const [startAt, resetAt] = useState(0)
  const clock = useRef(0)
  clock.current = answerTime
  const left = 45 - (answerTime - startAt)
  const [playing, run] = useState(false)
  const [finished, finish] = useState(false)
  const [speed, rate] = useState(1)
  const [file, setFile] = useState<File>()
  const [problem, warn] = useState('')
  const [open, show] = useState(review)
  const [voices, updateVoices] = useState<SpeechSynthesisVoice[]>([])
  const [accent, choose] = useState('')
  const audio = useRef<HTMLAudioElement>(null)
  const url = useBlobUrl(file)
  const sequence = useRef(0)
  const timer = useRef<number>(0)
  const cache = useRef<Promise<string[]> | null>(null)
  const player = useRef<HTMLAudioElement>(null)
  const localUrl = useRef('')
  const [loading, load] = useState(false)
  function clearClip() {
    if (player.current) {
      player.current.onended = player.current.onerror = null
      player.current.pause()
    }
    if (localUrl.current) URL.revokeObjectURL(localUrl.current)
    localUrl.current = ''
  }
  useEffect(
    () => () => {
      sequence.current++
      clearClip()
      clearTimeout(timer.current)
    },
    [],
  )
  const synth = window.speechSynthesis
  useEffect(() => {
    if (!synth) return
    const refresh = () =>
      updateVoices(
        synth
          .getVoices()
          .filter((v) => /^en([-_]|$)/i.test(v.lang))
          .sort(
            (a, b) =>
              Number(b.localService) - Number(a.localService) ||
              Number(b.lang === 'en-GB') - Number(a.lang === 'en-GB'),
          ),
      )
    refresh()
    synth.addEventListener?.('voiceschanged', refresh)
    return () => {
      sequence.current++
      clearTimeout(timer.current)
      synth.removeEventListener?.('voiceschanged', refresh)
      synth.cancel()
    }
  }, [synth])
  function stop() {
    beginAnswer(false)
    sequence.current++
    clearClip()
    load(false)
    clearTimeout(timer.current)
    synth?.cancel()
    audio.current?.pause()
    run(false)
  }
  useEffect(() => {
    if (paused) stop()
  }, [paused])
  const byLine = lesson.skill === 'speaking' || lesson.section === '听句选答'
  function play(start: number, single = byLine, tempo = speed) {
    stop()
    if (paused) return
    warn('')
    finish(false)
    const token = sequence.current
    const preferred = voices.find((v) => v.voiceURI === accent) ?? voices[0]
    let system = accent === 'system' || !synth || !window.SpeechSynthesisUtterance || !preferred
    const alternate = voices.find((v) => v !== preferred && v.localService === preferred?.localService)
    const fail = () => {
      if (token !== sequence.current) return
      stop()
      warn('无法朗读。请检查系统英文语音包、切换发音人，或导入配套音频。')
    }
    const speak = async (i: number) => {
      if (token !== sequence.current) return
      go(i)
      run(true)
      const line = lines[i]
      const ended = () => {
        if (token !== sequence.current) return
        clearTimeout(timer.current)
        if (!single && i + 1 < lines.length) {
          timer.current = window.setTimeout(() => speak(i + 1), lines[i + 1].who === line.who ? 130 : 310)
        } else {
          if (lesson.section === '模拟访谈' && !review) {
            resetAt(clock.current)
            beginAnswer(true)
          }
          finish(!single && i === lines.length - 1)
          run(false)
        }
      }
      if (system) {
        try {
          clearClip()
          if (!cache.current) {
            load(true)
            cache.current = accountFetch('./api/voice?id=' + encodeURIComponent(lesson.id), {
              headers: { 'X-Pace': '1' },
            }).then((r) => {
              if (!r.ok) throw Error()
              return r.json()
            })
          }
          const clips = await cache.current
          if (token !== sequence.current || !player.current) return
          load(false)
          const bytes = Uint8Array.from(atob(clips[i]), (c) => c.charCodeAt(0))
          localUrl.current = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }))
          const p = player.current
          p.src = localUrl.current
          p.playbackRate = tempo
          p.onended = ended
          p.onerror = fail
          await p.play()
        } catch {
          if (token === sequence.current) {
            cache.current = null
            fail()
          }
        }
        return
      }
      const u = new SpeechSynthesisUtterance(line.words)
      const voice = line.who === 'B' ? (alternate ?? preferred) : preferred
      u.lang = voice?.lang ?? 'en-GB'
      if (voice) u.voice = voice
      u.pitch = line.who === 'B' && !alternate ? 0.82 : 1
      u.rate = tempo
      u.onend = ended
      const fallback = () => {
        if (token !== sequence.current || system) return
        system = true
        clearTimeout(timer.current)
        u.onend = u.onerror = null
        synth.cancel()
        speak(i)
      }
      u.onerror = fallback
      timer.current = window.setTimeout(fallback, Math.max(14000, (line.words.length * 200) / tempo))
      try {
        synth.speak(u)
      } catch {
        fallback()
      }
    }
    speak(start)
  }
  function changeSpeed(n: number) {
    rate(n)
    if (audio.current) audio.current.playbackRate = n
    if (playing) play(active, false, n)
  }
  return (
    <>
      <div className="px-row px-space px-source-label">
        <span className="px-row">
          <Headphones size={17} /> {file ? '本地音频' : byLine ? '逐句播放' : '听力播放器'}
        </span>
        <select aria-label="播放速度" value={speed} onChange={(e) => changeSpeed(Number(e.target.value))}>
          {[0.65, 0.8, 1, 1.15, 1.3, 1.5].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
      <h3 lang="en" className="px-en-title">
        {lesson.en}
      </h3>
      {file ? (
        <div className="px-file">
          <div className="px-row px-space">
            <span>{file.name}</span>
            <button
              className="btn small"
              onClick={() => {
                stop()
                setFile(undefined)
                warn('')
              }}
            >
              切回朗读
            </button>
          </div>
          {url && (
            <audio
              aria-label="本地配套音频"
              key={url}
              ref={audio}
              src={url}
              controls
              onLoadedMetadata={(e) => {
                e.currentTarget.playbackRate = speed
              }}
              onError={() => warn('此音频无法播放，请尝试 MP3 或 WAV 格式。')}
            />
          )}
        </div>
      ) : (
        <div className="px-player">
          <audio ref={player} hidden aria-label="系统朗读" />
          <div className="px-wave" aria-label="分句定位">
            {lines.map((line, i) => (
              <button
                key={i}
                className={i === active ? 'now' : i < active ? 'past' : ''}
                title={'播放第 ' + (i + 1) + ' 句'}
                aria-label={'播放第 ' + (i + 1) + ' 句'}
                onClick={() => play(i, true)}
              >
                {[0, 1, 2].map((n) => (
                  <i key={n} style={{ height: 10 + ((line.words.length * 7 + n * 17) % 33) }} />
                ))}
              </button>
            ))}
          </div>
          <div className="px-row px-space">
            <div className="px-controls">
              <button
                title="上一句"
                aria-label="上一句"
                disabled={active === 0}
                onClick={() => play(active - 1, true)}
              >
                <SkipBack size={18} />
              </button>
              <button
                className="px-main-play"
                title={playing ? '暂停' : byLine ? '播放本句' : '播放全文'}
                aria-label={playing ? '暂停播放' : '播放听力'}
                onClick={() => (playing ? stop() : play(finished ? 0 : active))}
              >
                {playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
              </button>
              <button
                title="下一句"
                aria-label="下一句"
                disabled={active === lines.length - 1}
                onClick={() => play(active + 1, true)}
              >
                <SkipForward size={18} />
              </button>
            </div>
            <span>{loading ? '正在准备声音…' : active + 1 + ' / ' + lines.length + ' 句'}</span>
            <button className="px-link" onClick={() => play(active, true)}>
              <RotateCcw size={14} />
              复听本句
            </button>
          </div>
          <div className="px-row px-space px-voice">
            <select
              aria-label="发音人"
              value={accent}
              onChange={(e) => {
                stop()
                choose(e.target.value)
              }}
            >
              <option value="">自动选择英语声音</option>
              <option value="system">服务端系统朗读 · 离线</option>
              {voices.map((v, i) => (
                <option key={i} value={v.voiceURI}>
                  {v.name} · {v.localService ? '本机' : '在线'}
                </option>
              ))}
            </select>
            <button className="px-link" onClick={() => play(0)}>
              {byLine ? '回到第一句' : '从头播放'}
            </button>
          </div>
        </div>
      )}
      {lesson.section === '模拟访谈' && !review && !file && (
        <div className="px-tip">
          第 {active + 1} 问 ·{' '}
          {answering
            ? left > 0
              ? '建议作答剩余 ' + formatTime(left)
              : active === lines.length - 1
                ? '请自然收尾，停止录音后提交。'
                : '请自然收尾，点击下一句继续。'
            : '播放完本题后开始 45 秒计时。'}
        </div>
      )}
      <div className="px-fine px-audio-notice">
        {file
          ? '文件仅在当前页面播放。'
          : '合成语音优先使用本机英文声音，不可用时尝试服务端朗读。点击声波可逐句复听。'}
      </div>
      {problem && (
        <p role="alert" className="px-warning">
          {problem}
        </p>
      )}
      <div className="px-row px-space px-media-actions">
        <button className="px-link" aria-expanded={open} onClick={() => show(!open)}>
          <ChevronDown size={16} style={{ transform: open ? 'rotate(180deg)' : '' }} />
          {open ? '收起原文' : '查看原文'}
        </button>
        <label className="px-link">
          <FileAudio size={15} />
          导入配套音频
          <input
            className="px-hidden"
            type="file"
            accept="audio/*"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) {
                stop()
                warn('')
                setFile(f)
                e.target.value = ''
              }
            }}
          />
        </label>
      </div>
      {open && (
        <SelectText onWord={onWord}>
          <div className="px-transcript">
            {lines.map((s, i) => (
              <div lang="en" key={i} className={!file && active === i ? 'now' : ''}>
                {!file && (
                  <button aria-label={'复听原文第 ' + (i + 1) + ' 句'} onClick={() => play(i, true)}>
                    <Volume2 size={15} />
                  </button>
                )}
                <span>
                  {s.who && <b>{s.who} · </b>}
                  {s.words}
                </span>
              </div>
            ))}
          </div>
        </SelectText>
      )}
    </>
  )
}

// RECORDING

type SpeechInput = {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  abort: () => void
  onresult: (event: { resultIndex: number; results: SpeechRecognitionResultList }) => void
  onerror: (event: { error: string }) => void
  onend: () => void
}
type SpeechPlugin = new () => SpeechInput
type RecorderProps = {
  disabled: boolean
  voiceSeconds: number
  setVoice: (seconds: number) => void
  setBusy: (v: boolean) => void
  append: (s: string) => void
}

function Recorder({ disabled, voiceSeconds, setVoice, setBusy, append }: RecorderProps) {
  const [state, change] = useState<'idle' | 'grant' | 'active' | 'saving'>('idle')
  const [error, setError] = useState('')
  const [time, setTime] = useState(0)
  const [clip, storeClip] = useState<Blob>()
  const [auto, transcribe] = useState(false)

  const rec = useRef<MediaRecorder | null>(null)
  const input = useRef<SpeechInput | null>(null)
  const interval = useRef(0)
  const live = useRef(false)
  const mounted = useRef(false)
  const url = useBlobUrl(clip)

  const win = window as Window & { SpeechRecognition?: SpeechPlugin; webkitSpeechRecognition?: SpeechPlugin }
  const Recognizer = win.SpeechRecognition ?? win.webkitSpeechRecognition
  const supported =
    typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof window.MediaRecorder === 'function'
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      clearInterval(interval.current)
      live.current = false
      input.current?.abort()
      const r = rec.current
      if (r?.state === 'recording') r.stop()
      r?.stream.getTracks().forEach((t) => t.stop())
    }
  }, [])
  function speech(Ctor: SpeechPlugin) {
    try {
      const s = new Ctor()
      s.lang = 'en-GB'
      s.interimResults = false
      s.continuous = true
      s.onresult = (e) => {
        if (!mounted.current || input.current !== s) return
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) append(e.results[i][0].transcript.trim())
        }
      }
      s.onerror = () => {
        if (mounted.current && input.current === s)
          setError('转写暂不可用，录音不受影响。可回放录音并手动输入。')
      }
      s.onend = () => {
        if (input.current !== s || !mounted.current) return
        input.current = null
        if (live.current) setError('浏览器已停止转写，录音仍在进行。请在提交前检查文字。')
      }
      input.current = s
      s.start()
    } catch {
      setError('转写未能启动，录音仍可使用。')
    }
  }
  function stop() {
    const r = rec.current
    if (r?.state !== 'recording') return
    change('saving')
    clearInterval(interval.current)
    live.current = false
    r.stop()
    input.current?.stop()
    r.stream.getTracks().forEach((t) => t.stop())
  }
  async function record() {
    if (state !== 'idle' || disabled) return
    if (clip && !window.confirm('这次录音将替换上次录音，已有文字会保留。继续吗？')) return
    setError('')
    setBusy(true)
    change('grant')
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mounted.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      const r = new MediaRecorder(stream)
      const chunks: Blob[] = []
      rec.current = r
      const start = performance.now()
      const duration = () => Math.min(600, Math.floor((performance.now() - start) / 1000))
      let failed = false
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      r.onerror = () => {
        failed = true
        stop()
      }
      r.onstop = () => {
        clearInterval(interval.current)
        r.stream.getTracks().forEach((t) => t.stop())
        if (!mounted.current) return
        if (live.current) {
          live.current = false
          input.current?.stop()
        }
        if (chunks.length && !failed) {
          storeClip(new Blob(chunks, { type: r.mimeType || chunks[0].type }))
          setVoice(Math.max(1, duration()))
        } else {
          setError('未获得有效录音，请检查麦克风后重试，或直接输入英文回答。')
        }
        setBusy(false)
        change('idle')
      }
      r.start()
      change('active')
      live.current = true

      setTime(0)
      if (auto && Recognizer) speech(Recognizer)
      interval.current = window.setInterval(() => {
        const n = duration()
        setTime(n)
        if (n >= 600) stop()
      }, 200)
    } catch {
      stream?.getTracks().forEach((t) => t.stop())
      if (mounted.current) {
        setError('麦克风未能启动。请检查浏览器授权和设备，或直接输入英文回答。')
        change('idle')
        setBusy(false)
      }
    }
  }
  const ext = clip?.type.includes('mp4') ? 'm4a' : clip?.type.includes('ogg') ? 'ogg' : 'webm'
  return (
    <div className="px-record">
      <div className={'px-recorder ' + (state === 'active' ? 'live' : '')}>
        <div className="px-row px-space">
          {state === 'active' ? (
            <button className="btn small" onClick={stop}>
              <Square size={15} fill="currentColor" />
              停止录音
            </button>
          ) : (
            <button
              className="btn primary"
              disabled={disabled || state !== 'idle' || !supported}
              onClick={record}
            >
              <Mic size={17} />
              {state === 'grant'
                ? '等待麦克风授权'
                : state === 'saving'
                  ? '正在保存'
                  : clip
                    ? '重新录音'
                    : '开始录音'}
            </button>
          )}
          <span className="px-row px-rectime">
            <AudioLines size={18} />
            {formatTime(state === 'active' ? time : voiceSeconds)}
          </span>
        </div>
        {url && state === 'idle' && (
          <>
            <audio aria-label="回放录音" controls src={url} />
            <a className="px-link" href={url} download={'Pace-speaking-TOEFL-' + Date.now() + '.' + ext}>
              <Download size={15} />
              下载录音
            </a>
          </>
        )}
      </div>
      {!supported && (
        <p className="px-warning">
          当前环境无法录音。请用支持录音的浏览器通过 HTTPS 或本机地址访问，或直接输入回答。
        </p>
      )}
      {error && (
        <p className="px-warning" role="alert">
          {error}
        </p>
      )}
      {supported && Recognizer && (
        <label className="px-check">
          <input
            type="checkbox"
            checked={auto}
            disabled={state !== 'idle'}
            onChange={(e) => transcribe(e.target.checked)}
          />
          <span>
            启用浏览器英语转写
            <br />
            <small>勾选后浏览器可能将语音发给其在线识别服务，转写结果会追加到下方。</small>
          </span>
        </label>
      )}
      <div className="px-fine">
        单次最多录音 10 分钟，音频只在本页回放，请在提交或离开前下载。系统仅保存录音时长和作答文字。
      </div>
    </div>
  )
}

function Questions({
  lesson,
  indices,
  answers,
  flags,
  update,
  toggle,
}: {
  lesson: Lesson
  indices: number[]
  answers: string[]
  flags: number[]
  update: (i: number, v: string) => void
  toggle: (i: number) => void
}) {
  return (
    <div className="px-questions">
      <div className="px-row px-space px-nav">
        <h3 className="px-row">
          <ListChecks size={17} />
          答题区
        </h3>
        <div className="px-row">
          {indices.map((i) => (
            <button
              key={i}
              className={(answers[i]?.trim() ? 'filled' : '') + (flags.includes(i) ? ' flagged' : '')}
              aria-label={'跳到第 ' + (i + 1) + ' 题'}
              onClick={() => {
                document
                  .getElementById('pace-task-' + i)
                  ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      {indices.map((i) => {
        const q = lesson.questions![i]
        const flag = flags.includes(i)
        return (
          <section key={i} id={'pace-task-' + i} className="px-question">
            <div className="px-qbody">
              <span>{String(i + 1).padStart(2, '0')}</span>
              <h4 lang="en" id={'pace-title-' + i}>
                {q.text}
              </h4>
              <button
                className={'px-flag ' + (flag ? 'marked' : '')}
                title={flag ? '取消标记' : '标记此题'}
                aria-label={'标记第 ' + (i + 1) + ' 题'}
                aria-pressed={flag}
                onClick={() => toggle(i)}
              >
                <Bookmark size={17} fill={flag ? 'currentColor' : 'none'} />
              </button>
            </div>
            {q.tiles && (
              <div className="tilebank">
                {q.tiles.map((part, k) => (
                  <button
                    className="btn soft small"
                    key={k}
                    disabled={(' ' + answers[i] + ' ').includes(' ' + part + ' ')}
                    onClick={() => update(i, (answers[i] + ' ' + part).trim())}
                  >
                    {part}
                  </button>
                ))}
                <button className="px-link" onClick={() => update(i, '')}>
                  清空此句
                </button>
              </div>
            )}
            {q.options ? (
              <div
                className={'px-options ' + (q.options.join('').length > 24 ? 'stack' : '')}
                role="radiogroup"
                aria-labelledby={'pace-title-' + i}
              >
                {q.options.map((opt, k) => (
                  <label key={k} className={answers[i] === opt ? 'chosen' : ''}>
                    <input
                      name={'option-' + i}
                      type="radio"
                      checked={answers[i] === opt}
                      value={opt}
                      onChange={() => update(i, opt)}
                    />
                    <span lang="en">{opt}</span>
                  </label>
                ))}
              </div>
            ) : (
              <input
                className="px-answer"
                type="text"
                lang="en"
                maxLength={500}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-labelledby={'pace-title-' + i}
                value={answers[i]}
                placeholder="输入答案"
                onChange={(e) => update(i, e.target.value)}
              />
            )}
          </section>
        )
      })}
    </div>
  )
}

function Compose({
  lesson,
  previous,
  edit,
  draft,
  timed,
}: Pick<BaseProps, 'lesson' | 'previous'> & {
  edit: Dispatch<SetStateAction<Draft>>
  draft: Draft
  timed: boolean
}) {
  const writing = lesson.skill === 'writing'
  const n = tokens(draft.text).length
  const paragraphs = draft.text.split(/\n+/).filter((s) => s.trim()).length
  return (
    <>
      <div className="px-row px-space px-compose-title">
        <h3 className="px-row">
          <PenLine size={16} />
          {writing ? '写作区' : '回答文本'}
        </h3>
        <span className="px-row">
          <b>{n} 词</b>
          {writing && <>· {paragraphs} 段</>}
        </span>
      </div>
      {previous?.text && !timed && (
        <details className="px-fold">
          <summary>上一次作答 · {previous.words} 词</summary>
          <div lang="en" className="px-prose">
            {previous.text}
          </div>
          <button
            className="px-link"
            onClick={() => {
              if (!draft.text || window.confirm('将用上一次作答替换本页的文字，确认继续吗？'))
                edit((v) => ({ ...v, text: previous.text }))
            }}
          >
            <ClipboardPenLine size={14} />
            载入上次文本继续改写
          </button>
        </details>
      )}
      <textarea
        className={'px-editor ' + (writing ? 'essay' : '')}
        value={draft.text}
        maxLength={LIMIT}
        aria-label={writing ? '英文作文' : '口语回答文本'}
        lang="en"
        spellCheck={!timed}
        autoCorrect="off"
        placeholder={writing ? '在这里用英文写作…' : '输入或粘贴英文回答，获得更具体的语言反馈…'}
        onChange={(e) => {
          const text = e.target.value
          edit((v) => ({ ...v, text }))
        }}
      />
      {lesson.minWords && (
        <div className="px-row px-space px-wordcount">
          <span>建议 {lesson.minWords} 词</span>
          {n >= lesson.minWords ? (
            <span className="px-row">
              <Check size={15} />
              已达到建议词数
            </span>
          ) : (
            <span>还差 {lesson.minWords - n} 词</span>
          )}
        </div>
      )}
      {draft.text.length >= LIMIT && <p className="px-warning">已达 20,000 字符上限。</p>}
    </>
  )
}

// PRACTICE

export function Practice(props: PracticeProps) {
  return <Session key={props.lesson.id + ':' + props.index} {...props} />
}

function Session({ lesson, index, previous, onBack, onSubmit, onWord, notify }: PracticeProps) {
  const key = 'pace:toefl:draft:' + lesson.id + (index == null ? '' : ':' + index)
  const indices = index == null ? (lesson.questions?.map((_, i) => i) ?? []) : [index]
  const [draft, edit] = useState(() => makeDraft(key, lesson.questions?.length ?? 0))
  const [paused, setPaused] = useState(false)
  const [hidden, setHidden] = useState(document.hidden)
  const [confirm, ask] = useState(false)
  const [submitting, save] = useState(false)
  const [voiceSeconds, setVoice] = useState(0)
  const [busy, setBusy] = useState(false)
  const [saveError, fail] = useState(false)
  const completed = useRef(false)
  const elapsed = useElapsed(draft.seconds, !paused && (!hidden || busy) && !submitting)
  const objective = !!lesson.questions
  const listening = lesson.skill === 'listening'
  const speaking = lesson.skill === 'speaking'
  const attempted = indices.filter((i) => draft.answers[i]?.trim()).length
  const changed = !!(attempted || draft.scratch || draft.text || draft.flags.length || draft.timed)
  const minutes = lesson.minutes
  const left = minutes * 60 - elapsed
  const timed = draft.timed && index == null
  const showHelp = !timed || left <= 0
  const [restored, setRestored] = useState(changed && draft.seconds > 0)
  const last = useRef(elapsed)
  last.current = elapsed
  const tick = Math.floor(elapsed / 5)
  useEffect(() => {
    const onHide = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])
  useEffect(() => {
    if (!changed || completed.current) return
    try {
      accountStorage.setItem(key, JSON.stringify({ ...draft, seconds: last.current }))
      fail(false)
    } catch {
      fail(true)
    }
  }, [key, draft, tick, changed])
  useEffect(() => {
    if (changed || completed.current) return
    try {
      accountStorage.removeItem(key)
    } catch {
      fail(true)
    }
  }, [changed, key])
  useEffect(() => {
    if (!voiceSeconds && !busy) return
    const guard = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', guard)
    return () => window.removeEventListener('beforeunload', guard)
  }, [voiceSeconds, busy])
  function update(i: number, value: string) {
    ask(false)
    edit((prev) => ({ ...prev, answers: prev.answers.map((v, j) => (i === j ? value : v)) }))
  }
  async function submit() {
    if (submitting || busy || paused) return
    if (objective && !attempted) return notify('请先完成至少一道题。')
    if (!objective && !voiceSeconds && !/[a-z]/i.test(draft.text)) return notify('请先用英语作答。')
    if (attempted < indices.length && !confirm) return ask(true)
    save(true)
    try {
      await onSubmit({
        id: draft.id,
        lessonId: lesson.id,
        seconds: Math.max(elapsed, voiceSeconds, 1),
        text: draft.text,
        mode: index != null ? 'retry' : timed ? 'timed' : 'study',
        voiceSeconds,
        answers: draft.answers,
        index,
      })
      completed.current = true
      try {
        accountStorage.removeItem(key)
      } catch {
        /* A disabled browser store has no draft to remove. */
      }
    } catch (e) {
      notify(e instanceof Error ? e.message : '提交失败，请重试。')
    } finally {
      save(false)
    }
  }
  function back() {
    if ((busy || voiceSeconds) && !window.confirm('离开后无法播放本次录音，确定返回吗？')) return
    onBack()
  }
  return (
    <div className="px-wrap">
      <div className="px-head">
        <div className="px-row">
          <button className="btn px-back" aria-label="返回" title="返回" onClick={back}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="px-caption">
              {names[lesson.skill]} · {lesson.section} · {lesson.taskName}
              {index != null ? ' · 错题重做' : ''}
            </div>
            <h2>{lesson.title}</h2>
          </div>
        </div>
        <div className="px-row px-session-controls">
          {index == null && (
            <div className="px-modes">
              {[false, true].map((t) => (
                <button
                  key={String(t)}
                  disabled={paused || submitting}
                  aria-pressed={t === timed}
                  onClick={() => edit((d) => ({ ...d, timed: t }))}
                >
                  {t ? '倒计时' : '自由练习'}
                </button>
              ))}
            </div>
          )}
          <span
            className={'px-row px-time ' + (timed && left <= 60 ? 'late' : '')}
            title={timed ? '建议剩余时间' : '已用时'}
          >
            <Clock3 size={16} />
            {formatTime(timed ? Math.max(0, left) : elapsed)}
          </span>
          <button
            className="px-pause"
            disabled={busy || submitting}
            onClick={() => setPaused((v) => !v)}
            title={paused ? '继续练习' : '暂停练习'}
            aria-label={paused ? '继续练习' : '暂停练习'}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
      </div>
      {restored && (
        <div className="px-notice">
          已恢复本机保存的草稿。
          <button className="px-link" aria-label="关闭提示" onClick={() => setRestored(false)}>
            <X size={15} />
          </button>
        </div>
      )}
      {timed && left <= 0 && (
        <div className="px-notice" role="status">
          建议时间已到。可以直接提交，也可以继续修改，系统会记录实际用时。
        </div>
      )}
      {paused && (
        <div className="card px-hold">
          <Clock3 size={32} />
          <h3>练习已暂停</h3>
          <button className="btn primary" onClick={() => setPaused(false)}>
            <Play size={16} />
            继续练习
          </button>
        </div>
      )}
      <div className={'px-grid ' + lesson.skill} hidden={paused} inert={submitting || paused}>
        <article className="card px-box px-source">
          {listening || speaking ? (
            <Listening lesson={lesson} paused={paused || submitting} onWord={onWord} />
          ) : (
            <Prompt lesson={lesson.masked ? { ...lesson, body: lesson.masked } : lesson} onWord={onWord} />
          )}
          {showHelp && (
            <div className="px-tip">
              <Lightbulb size={17} />
              <span>{lesson.tip}</span>
            </div>
          )}
          {showHelp && lesson.strategy && (
            <details className="px-fold">
              <summary>展开答题思路</summary>
              <p>{lesson.strategy}</p>
            </details>
          )}
          <details className="px-fold" open={draft.scratch ? true : undefined}>
            <summary>
              <NotebookPen size={15} />
              草稿纸
            </summary>
            <textarea
              aria-label="草稿纸"
              placeholder="记下定位词、数字或思路，仅保存在本机，不随答案提交。"
              maxLength={4000}
              value={draft.scratch}
              onChange={(e) => {
                const scratch = e.target.value
                edit((d) => ({ ...d, scratch }))
              }}
            />
          </details>
        </article>
        <article className="card px-box px-work">
          {objective ? (
            <Questions
              lesson={lesson}
              indices={indices}
              answers={draft.answers}
              flags={draft.flags}
              update={update}
              toggle={(i) =>
                edit((d) => ({
                  ...d,
                  flags: d.flags.includes(i) ? d.flags.filter((v) => v !== i) : [...d.flags, i],
                }))
              }
            />
          ) : (
            <>
              {speaking && (
                <Recorder
                  disabled={submitting || paused}
                  voiceSeconds={voiceSeconds}
                  setVoice={setVoice}
                  setBusy={setBusy}
                  append={(s) =>
                    edit((d) => ({ ...d, text: (d.text.trimEnd() + ' ' + s).trim().slice(0, LIMIT) }))
                  }
                />
              )}
              <Compose lesson={lesson} previous={previous} draft={draft} edit={edit} timed={timed} />
            </>
          )}
          {confirm && (
            <div role="alert" className="px-warning px-row px-space">
              还有 {indices.length - attempted} 题未答，提交后按错题记录。
              <button
                className="px-link"
                onClick={() => {
                  ask(false)
                  document
                    .getElementById('pace-task-' + indices.find((i) => !draft.answers[i].trim()))
                    ?.scrollIntoView({ block: 'center' })
                }}
              >
                补答
              </button>
            </div>
          )}
          <div className="px-row px-space px-submit">
            <div>
              {objective && (
                <strong>
                  已答 {attempted} / {indices.length}
                  {draft.flags.length ? ' · 标记 ' + draft.flags.length : ''}
                </strong>
              )}
              {busy ? (
                <div className="px-fine">请先结束录音</div>
              ) : (
                <div className="px-fine">
                  {saveError
                    ? '当前浏览器无法保存草稿'
                    : changed
                      ? '文字草稿已保存到本机'
                      : '作答时自动保存文字草稿'}
                </div>
              )}
            </div>
            <button className="btn primary" onClick={submit} disabled={submitting || busy}>
              {submitting ? '提交中…' : confirm ? '确认提交' : objective ? '提交答案' : '提交练习'}
              <ArrowRight size={16} />
            </button>
          </div>
        </article>
      </div>
    </div>
  )
}

// RESULTS

// Diff at word boundaries. For very long answers, show plain side-by-side text instead.
function revisions(before: string, after: string) {
  const split = (v: string) => v.match(/\S+\s*/g) ?? []
  const a = split(before),
    b = split(after)
  const m = a.length,
    n = b.length
  if (m * n > 800_000 || Math.max(m, n) > 2000) return null
  const rows = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1))
  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--) {
      rows[i][j] =
        a[i].trim() === b[j].trim() ? 1 + rows[i + 1][j + 1] : Math.max(rows[i + 1][j], rows[i][j + 1])
    }
  let i = 0,
    j = 0
  const old: ReactNode[] = [],
    current: ReactNode[] = []
  while (i < m || j < n) {
    if (i < m && j < n && a[i].trim() === b[j].trim()) {
      old.push(a[i++])
      current.push(b[j++])
    } else if (j === n || (i < m && rows[i + 1][j] >= rows[i][j + 1])) {
      old.push(<del key={i}>{a[i]}</del>)
      i++
    } else {
      current.push(<ins key={j}>{b[j]}</ins>)
      j++
    }
  }
  return { old, current }
}

function Revision({ attempt, previous, onWord }: Pick<ResultProps, 'attempt' | 'previous' | 'onWord'>) {
  const diff = useMemo(
    () => (previous?.text && attempt.text ? revisions(previous.text, attempt.text) : null),
    [previous?.text, attempt.text],
  )
  const [compare, setCompare] = useState(!!diff)
  if (!attempt.text) return null
  return (
    <article className="card px-box">
      <div className="px-row px-space">
        <h3 className="px-row">
          <PenLine size={16} />
          我的作答
        </h3>
        {previous?.text && (
          <button className="px-link" aria-pressed={compare} onClick={() => setCompare((v) => !v)}>
            {compare ? '只看本次作答' : '对比上次作答'}
          </button>
        )}
      </div>
      <SelectText onWord={onWord}>
        <div className={'px-revision ' + (compare ? 'split' : '')}>
          {compare && previous && (
            <div>
              <div className="px-fine">
                上一次 · {previous.words} 词{diff ? ' · 红色为删改内容' : ''}
              </div>
              <div className="px-prose" lang="en">
                {diff?.old || previous.text}
              </div>
            </div>
          )}
          <div>
            <div className="px-fine">
              本次 · {attempt.words} 词{compare && diff ? ' · 绿色为新增内容' : ''}
            </div>
            <div className="px-prose" lang="en">
              {compare && diff ? diff.current : attempt.text}
            </div>
          </div>
        </div>
      </SelectText>
    </article>
  )
}

function Corrections({
  lesson,
  attempt,
  onWord,
  onCoach,
  onRetry,
}: Pick<ResultProps, 'lesson' | 'attempt' | 'onWord' | 'onCoach' | 'onRetry'>) {
  const [errorsOnly, filter] = useState(false)
  const errors = attempt.marks.filter((m) => !m.correct)
  return (
    <article className="card px-box px-corrections">
      <div className="px-row px-space">
        <h3 className="px-row">
          <ListChecks size={17} />
          逐题解析
        </h3>
        {errors.length > 0 && (
          <div className="px-modes">
            <button aria-pressed={!errorsOnly} onClick={() => filter(false)}>
              全部 {attempt.marks.length}
            </button>
            <button aria-pressed={errorsOnly} onClick={() => filter(true)}>
              错题 {errors.length}
            </button>
          </div>
        )}
      </div>
      <SelectText onWord={onWord}>
        {(errorsOnly ? errors : attempt.marks).map((mark) => {
          const i = mark.index
          const q = lesson.questions?.[i]
          if (!q) return null
          return (
            <section key={i} className={'px-correction ' + (mark.correct ? 'good' : 'missed')}>
              <div className="px-row px-space">
                <b className="px-row">
                  {mark.correct ? <CircleCheck size={17} /> : <CircleX size={17} />}第 {i + 1} 题 ·{' '}
                  {mark.correct ? '正确' : mark.value ? '答错' : '未作答'}
                </b>
                <span className="px-fine">{q.tag}</span>
              </div>
              <h4 lang="en">{q.text}</h4>
              <div className="px-solutions">
                <div>
                  <span>我的答案</span>
                  <strong lang="en">{mark.value || '—'}</strong>
                </div>
                {!mark.correct && (
                  <div>
                    <span>参考答案</span>
                    <strong lang="en">{q.answer[0]}</strong>
                  </div>
                )}
              </div>
              <blockquote lang="en">{q.evidence}</blockquote>
              <p>{q.why}</p>
              <div className="px-row px-correction-actions">
                {!mark.correct && (
                  <button className="px-link" onClick={() => onRetry(i)}>
                    <RotateCcw size={14} />
                    重做此题
                  </button>
                )}
                <button
                  className="px-link"
                  onClick={() =>
                    onCoach(
                      '请讲解《' +
                        lesson.title +
                        '》第 ' +
                        (i + 1) +
                        ' 题，我的答案是“' +
                        (mark.value || '未作答') +
                        '”。',
                    )
                  }
                >
                  <MessageCircle size={14} />
                  问教练
                </button>
              </div>
            </section>
          )
        })}
      </SelectText>
    </article>
  )
}

export function Result({
  lesson,
  attempt,
  previous,
  onRetry,
  onBack,
  onDeep,
  onCoach,
  onWord,
  notify,
}: ResultProps) {
  const [thinking, process] = useState(false)
  const hits = correct(attempt),
    total = attempt.marks.length
  const speaking = lesson.skill === 'speaking'
  const repeatable = !!previous && previous.mode !== 'retry' && attempt.mode !== 'retry'
  async function consult() {
    if (thinking) return
    process(true)
    try {
      await onDeep()
    } catch (e) {
      notify(e instanceof Error ? e.message : '获取反馈失败。')
    } finally {
      process(false)
    }
  }
  return (
    <div className="px-wrap px-results">
      <div className="px-head">
        <div className="px-row">
          <button className="btn px-back" aria-label="返回" onClick={onBack}>
            <ArrowLeft size={19} />
          </button>
          <div>
            <div className="px-caption">
              {names[lesson.skill]} · {lesson.section} · {lesson.taskName} · {attempt.day}
            </div>
            <h2>
              {lesson.title} · {attempt.mode === 'retry' ? '错题复盘' : '练习反馈'}
            </h2>
          </div>
        </div>
        <div className="px-row">
          <button className="btn" onClick={() => onRetry()}>
            <RotateCcw size={16} />
            {total ? '再练整组' : speaking ? '再答一次' : '改写练习'}
          </button>
          <button
            className="btn primary"
            onClick={() =>
              onCoach(
                '请复盘我的' + names[lesson.skill] + '练习《' + lesson.title + '》，给我下一步训练建议。',
              )
            }
          >
            <MessageCircle size={16} />
            请教练复盘
          </button>
        </div>
      </div>
      <div className="card px-box px-summary">
        <div className="px-figures">
          {total > 0 ? (
            <>
              <div>
                <span>答对题数</span>
                <strong>
                  {hits} / {total}
                </strong>
              </div>
              <div>
                <span>正确率</span>
                <strong>{Math.round((hits / total) * 100)}%</strong>
              </div>
              {repeatable && previous.marks.length === total && (
                <div>
                  <span>上次答对</span>
                  <strong>
                    {correct(previous)} / {total}
                  </strong>
                </div>
              )}
            </>
          ) : (
            <>
              <div>
                <span>文本词数</span>
                <strong>{attempt.words}</strong>
              </div>
              {speaking ? (
                <div>
                  <span>录音时长</span>
                  <strong>{attempt.voiceSeconds ? formatTime(attempt.voiceSeconds) : '—'}</strong>
                </div>
              ) : (
                <div>
                  <span>目标词数</span>
                  <strong>≥ {lesson.minWords}</strong>
                </div>
              )}
            </>
          )}
          <div>
            <span>本次用时</span>
            <strong>{formatTime(attempt.seconds)}</strong>
          </div>
        </div>
        <div className="px-fine">
          {total
            ? hits < total
              ? '本次错题已加入错题本。可在下方按照原文证据逐题复盘。'
              : '本次全部答对，试着用自己的话解释每个答案。'
            : speaking
              ? '反馈依据作答文本和已记录时长，未分析录音或发音。'
              : '下方为规则检查和修改建议，不能用来推算托福分数。'}
        </div>
      </div>
      <div className="px-notes">
        {attempt.notes.map((n, i) => (
          <article className="card px-box" key={i}>
            <h3 className="px-row">
              <ClipboardPenLine size={17} />
              {n.title}
            </h3>
            <p>{n.text}</p>
            {n.quote && <blockquote lang="en">{n.quote}</blockquote>}
            <div className="px-tip">
              <Lightbulb size={16} />
              <span>{n.action}</span>
            </div>
          </article>
        ))}
      </div>
      {!total && attempt.text && (
        <article className="card px-box px-deep">
          <div className="px-row px-space">
            <h3 className="px-row">
              <Sparkles size={17} />
              模型深度反馈
            </h3>
            {!attempt.deep && (
              <button className="btn soft small" onClick={consult} disabled={thinking}>
                {thinking ? '正在分析…' : '获取深度反馈'}
              </button>
            )}
          </div>
          {attempt.deep ? (
            <div className="px-prose">{attempt.deep}</div>
          ) : (
            <p className="px-fine">需开启模型服务。请求时会向配置的模型发送本题和作答文本。</p>
          )}
        </article>
      )}
      {total > 0 ? (
        <div className={'px-grid ' + lesson.skill}>
          <article className="card px-box px-source">
            {lesson.skill === 'listening' ? (
              <Listening key={attempt.id} lesson={lesson} paused={false} onWord={onWord} review />
            ) : (
              <Prompt lesson={lesson} onWord={onWord} />
            )}
          </article>
          <Corrections
            key={attempt.id}
            lesson={lesson}
            attempt={attempt}
            onRetry={onRetry}
            onWord={onWord}
            onCoach={onCoach}
          />
        </div>
      ) : (
        <>
          <Revision key={attempt.id} previous={previous} attempt={attempt} onWord={onWord} />
          <div className="px-grid">
            <article className="card px-box">
              <Prompt lesson={lesson} onWord={onWord} />
              {lesson.strategy && (
                <div className="px-tip">
                  <Lightbulb size={16} />
                  <span>{lesson.strategy}</span>
                </div>
              )}
            </article>
            {lesson.sample && (
              <article className="card px-box">
                <h3 className="px-row">
                  <BookOpen size={16} />
                  参考表达
                </h3>
                <SelectText onWord={onWord}>
                  <div lang="en" className="px-prose">
                    {lesson.sample}
                  </div>
                </SelectText>
              </article>
            )}
          </div>
        </>
      )}
    </div>
  )
}
