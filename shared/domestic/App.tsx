import { accountStorage, accountFetch } from '../browser.ts'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  Timer,
  ArrowRight,
  Headphones,
  Home as House,
  Layers,
  ChartColumn,
  NotebookPen,
  Settings,
  MessagesSquare,
  Volume2,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react'
import { ModuleSwitch } from '../ModuleSwitch.tsx'
import { useDictation } from '../Dictation.tsx'
import { tracks, course, subjects, type Lesson } from './courses.ts'
import { analyze, maximum, type Boot, type Result } from './study.ts'
import './style.css'
import { ImportPaper } from './Import.tsx'
import { LatestWeek } from './RevisionWeek.tsx'
import { Exam, PaperLink, History, Papers, Analysis, PaperReview, Retry, Mistakes } from './Exam.tsx'
const nav = [
  ['home', '今日学习', House],
  ['library', '专项训练', BookOpen],
  ['papers', '真题与模考', Timer],
  ['errors', '错题重练', NotebookPen],
  ['words', '复习词卡', Layers],
  ['coach', '学习教练', MessagesSquare],
  ['report', '学习报告', ChartColumn],
  ['settings', '备考目标', Settings],
] as const
const href = (r: string) => '#/' + r
const go = (r: string) => {
  location.hash = href(r)
}
const getRoute = () => location.hash.slice(2) || 'home'
const elapsed = (t: number) => Math.min(10800, Math.max(1, Math.round((Date.now() - t) / 1000)))
const duration = (s: number) => (s < 60 ? s + ' 秒' : Math.floor(s / 60) + ' 分 ' + (s % 60) + ' 秒')
type Data = Boot &
  ReturnType<typeof course> & {
    stats: ReturnType<typeof analyze>
    busy: boolean
    run: (action: string, value?: object) => Promise<Boot | undefined>
  }
const Context = createContext<Data>(null!)
export const useStudy = () => useContext(Context)
async function api(body?: object): Promise<Boot> {
  const response = await accountFetch('./api/' + (body ? 'action' : 'state'), {
    method: body ? 'POST' : 'GET',
    headers: { 'X-Pace': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (response.status === 401) location.assign('/')
  const result = await response.json()
  if (!response.ok) throw Error(result.error || '无法连接学习服务。')
  return result
}
function App({ slug }: { slug: string }) {
  const [data, set] = useState<Boot>(),
    [page, change] = useState(getRoute),
    [busy, wait] = useState(false),
    [message, tell] = useState('')
  useEffect(() => {
    api()
      .then(set)
      .catch((e) => tell(e.message))
    const sync = () => {
      change(getRoute())
      tell('')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  async function run(action: string, value = {}) {
    if (busy || !data) return
    wait(true)
    tell('')
    try {
      let next: Boot
      if (value instanceof FormData && action === 'import') {
        value.set('revision', String(data.revision))
        value.set('track', data.track)
        const res = await accountFetch('./api/import', {
          method: 'POST',
          headers: { 'X-Pace': '1' },
          body: value,
        })
        const result = await res.json()
        if (!res.ok) throw new Error(result.error || '导入失败，请检查本机服务。')
        next = result
      } else next = await api({ revision: data.revision, action, value })
      set(next)
      return next
    } catch (e) {
      tell(e instanceof Error ? e.message : '保存失败。')
    } finally {
      wait(false)
    }
  }
  if (!data)
    return (
      <section>
        {message || '正在打开学习档案…'}{' '}
        {message && <button onClick={() => location.reload()}>重新加载</button>}
      </section>
    )
  const { track, profile, today } = data
  const [key, id] = page.split('/')
  const content = course(track)
  const stats = analyze(track, profile, today)
  const lesson = content.lessons.find((l) => l.id === id),
    result = profile.results.find((r) => r.id === id)
  const title = slug === 'cet' ? '大学英语四六级' : '考研英语'
  const view =
    key === 'import' ? (
      <ImportPaper id={id} />
    ) : key === 'exam' ? (
      <Exam />
    ) : key === 'papers' ? (
      <Papers />
    ) : key === 'review' ? (
      <PaperReview id={id} />
    ) : key === 'retry' ? (
      <Retry />
    ) : key === 'library' || key === 'errors' ? (
      <Library errors={key === 'errors'} />
    ) : key === 'practice' && lesson ? (
      <Practice lesson={lesson} />
    ) : key === 'result' && result ? (
      <Review result={result} />
    ) : key === 'words' ? (
      <Words />
    ) : key === 'coach' ? (
      <Coach />
    ) : key === 'report' ? (
      <Report />
    ) : key === 'settings' ? (
      <Goals />
    ) : (
      <Home />
    )
  return (
    <Context.Provider value={{ ...data, ...content, stats, busy, run }}>
      <div className={'shell ' + slug}>
        <aside>
          <a className="brand" href="/">
            <img src="/mark.svg" width="39" alt="" />
            语径 <small>FluencyTrail</small>
          </a>
          <nav>
            {nav.map(([route, label, Icon]) => (
              <a
                key={route}
                className={
                  key === route ||
                  (route === 'papers' && ['exam', 'review', 'retry', 'import'].includes(key)) ||
                  (route === 'library' && ['practice', 'result'].includes(key))
                    ? 'on'
                    : ''
                }
                href={href(route)}
              >
                <Icon size={18} />
                {label}
              </a>
            ))}
          </nav>
          <ModuleSwitch />
        </aside>
        <main>
          <header>
            <h1>{title}</h1>
            <div className="tabs">
              {data.choices.map((t) => (
                <button
                  className={t === track ? 'on' : ''}
                  key={t}
                  disabled={busy || t === track}
                  onClick={async () => {
                    if (await run('track', { track: t })) go('home')
                  }}
                >
                  {tracks[t]}
                </button>
              ))}
            </div>
            <a href="/" className="back">
              <ArrowLeft size={15} />
              回到语径
            </a>
          </header>
          {message && (
            <div className="notice" role="alert">
              {message}
              <button onClick={() => location.reload()}>刷新</button>
            </div>
          )}
          <div className="stack" key={track + page}>
            {view}
          </div>
        </main>
      </div>
    </Context.Provider>
  )
}
function Home() {
  const { track, today, stats, profile } = useStudy()
  const [day, pick] = useState(0)
  const tasks = stats.calendar[day].tasks
  const next = stats.calendar[0].tasks.find((t) => !t.done)
  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">
            {today}　 /　{tracks[track]} · 目标 {stats.goal}
          </span>
          <h2>{next?.title ?? '今日计划已完成'}</h2>
          <p>
            已学 {duration(stats.today.seconds)}　·　每日目标 {profile.daily} 分钟
          </p>
          <progress aria-label="今日学习进度" value={stats.today.seconds} max={profile.daily * 60} />
        </div>
        <a className="primary" href={href(next?.route || stats.advice.route)}>
          {next ? '开始下一组' : '继续练习'}
          <ArrowRight size={16} />
        </a>
      </section>
      <PaperLink />
      <LatestWeek compact />
      <div className="grid">
        <section>
          <div className="row">
            <h2>七日计划</h2>
            <a href="#/settings">调整目标</a>
          </div>
          <div className="week">
            {stats.calendar.map((d, i) => (
              <button key={d.date} className={day === i ? 'on' : ''} onClick={() => pick(i)}>
                {i ? d.date.slice(5).replace('-', '/') : '今天'}
              </button>
            ))}
          </div>
          {tasks.map((t) => (
            <a key={t.route} className="item" href={href(t.route)}>
              <div>
                <b>{t.title}</b>
                <small>
                  {t.detail} · {t.minutes} 分钟
                </small>
              </div>
              {t.done ? <CheckCircle2 aria-label="已完成" /> : <ArrowRight size={17} />}
            </a>
          ))}
          {profile.daily > 60 && <small>每个专项每天最多安排一组，剩余时间可用于复习。</small>}
        </section>
        <div className="stack">
          <section>
            <h2>复习清单</h2>
            <a className="item" href="#/errors">
              待订正<b>{stats.due.errors} 组</b>
            </a>
            <a className="item" href="#/words">
              待学与到期词卡<b>{stats.due.words} 个</b>
            </a>
          </section>
          <section>
            <h2>{stats.advice.title}</h2>
            <p>{stats.advice.text}</p>
            <a href={href(stats.advice.route)}>按建议练习 →</a>
          </section>
        </div>
      </div>
      <small>专项与套卷分开记录。模拟得分用于复盘，正式成绩可在学习报告中单独录入。</small>
    </>
  )
}
function Library({ errors }: { errors: boolean }) {
  const { lessons, profile, stats } = useStudy()
  const [filter, set] = useState(''),
    [q, search] = useState('')
  const rows = lessons.filter((l) => {
    const r = profile.results.find((a) => a.lesson === l.id)
    return (
      (!errors || (r && r.total > r.correct)) &&
      (!filter || filter === l.skill) &&
      (l.title + subjects[l.skill] + l.body).toLowerCase().includes(q.trim().toLowerCase())
    )
  })
  return (
    <section>
      <h2>{errors ? '错题重练' : '专项训练'}</h2>
      {errors ? <Mistakes /> : <PaperLink />}
      <p>
        {errors
          ? '按最近一次作答整理。整组答对后移出，原作答仍可在学习报告中查看。'
          : '原创短练 · 可按题型、主题或原文检索。'}
      </p>
      <div className="row">
        <select aria-label="题型" value={filter} onChange={(e) => set(e.target.value)}>
          <option value="">全部题型</option>
          {stats.skills.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <input type="search" placeholder="搜索练习" value={q} onChange={(e) => search(e.target.value)} />
      </div>
      {rows.map((l) => {
        const r = profile.results.find((r) => r.lesson === l.id)
        return (
          <div key={l.id} className="item">
            <a href={href('practice/' + l.id)}>
              <b>{l.title}</b>
              <small>
                {subjects[l.skill]} · {l.minutes} 分钟 ·{' '}
                {l.questions.length ? l.questions.length + ' 题' : '主观题'}
              </small>
            </a>
            <div className="row">
              {r && <a href={href('result/' + r.id)}>{r.total ? r.correct + '/' + r.total : '复盘'}</a>}
              <a className="light" href={href('practice/' + l.id)}>
                {r ? '重练' : '练习'}
              </a>
            </div>
          </div>
        )
      })}
      {!rows.length && (
        <p>
          暂无符合条件的练习。
          <a
            href="#/library"
            onClick={() => {
              search('')
              set('')
            }}
          >
            查看全部专项
          </a>
        </p>
      )}
    </section>
  )
}
export function AudioText({
  body,
  word = false,
  hideScript = false,
}: {
  body: string
  word?: boolean
  hideScript?: boolean
}) {
  const [show, toggle] = useState(false),
    [speed, set] = useState('1'),
    [state, status] = useState(''),
    [error, warn] = useState('')
  const synth = window.speechSynthesis
  const current = useRef<SpeechSynthesisUtterance | null>(null)
  function stop() {
    current.current = null
    synth?.cancel()
    status('')
  }
  useEffect(
    () => () => {
      current.current = null
      synth?.cancel()
    },
    [synth],
  )
  function play() {
    stop()
    if (!synth || !window.SpeechSynthesisUtterance) {
      warn('设备不支持朗读，请查看文本。')
      return
    }
    warn('')
    const u = new SpeechSynthesisUtterance(body)
    current.current = u
    u.rate = Number(speed)
    u.lang = 'en-US'
    u.onend = () => {
      if (current.current === u) status('')
    }
    u.onerror = () => {
      if (current.current === u) {
        warn('朗读失败，请检查英语语音包。')
        status('')
      }
    }
    synth.resume()
    synth.speak(u)
    status('播放中')
  }
  return (
    <div className="stack">
      <div className="row">
        <button className="light" onClick={play}>
          <Volume2 size={16} />
          {word ? '发音' : state ? '重播' : '播放听力'}
        </button>
        {!word && (
          <>
            <select
              value={speed}
              aria-label="朗读速度"
              onChange={(e) => {
                stop()
                set(e.target.value)
              }}
            >
              {[0.75, 1, 1.25, 1.5].map((n) => (
                <option value={n} key={n}>
                  {n}×
                </option>
              ))}
            </select>
            {state && (
              <>
                <button
                  onClick={() => {
                    if (state === '播放中') {
                      synth.pause()
                      status('暂停')
                    } else {
                      synth.resume()
                      status('播放中')
                    }
                  }}
                >
                  {state === '播放中' ? '暂停' : '继续'}
                </button>
                <button onClick={stop}>停止</button>
              </>
            )}
            {!hideScript && <button onClick={() => toggle(!show)}>{show ? '收起原文' : '查看原文'}</button>}
          </>
        )}
      </div>
      {error && <small>{error}</small>}
      {show && <div className="passage">{body}</div>}
    </div>
  )
}
function Practice({ lesson: l }: { lesson: Lesson }) {
  const { busy, run } = useStudy()
  const key = 'yuhang.draft.' + l.id
  const [draft, update] = useState<{ text: string; picks: number[] }>(() => {
    try {
      const cached = JSON.parse(accountStorage.getItem(key) || 'null')
      if (cached?.picks?.length === l.questions.length && typeof cached.text === 'string') return cached
    } catch {}
    return { text: '', picks: l.questions.map(() => -1) }
  })
  const { picks, text } = draft
  const [warning, warn] = useState('')
  useEffect(() => {
    try {
      accountStorage.setItem(key, JSON.stringify(draft))
    } catch {
      warn('浏览器无法暂存草稿，请在本页完成提交。')
    }
  }, [draft, key])
  const start = useRef(Date.now())
  const change = (text: string) => update({ text, picks })
  const dict = useDictation(text, change, 14000, busy)
  const ready = picks.length ? picks.every((i) => i >= 0) : text.trim() !== ''
  async function submit() {
    const next = await run('submit', { lesson: l.id, text, picks, seconds: elapsed(start.current) })
    if (next) {
      try {
        accountStorage.removeItem(key)
      } catch {}
      go('result/' + next.profile.results[0].id)
    }
  }
  return (
    <>
      <a href="#/library">← 专项训练</a>
      <div className="grid exercise">
        <section className="reading">
          <span className="eyebrow">
            {subjects[l.skill]}　·　建议 {l.minutes} 分钟
          </span>
          <h2>{l.title}</h2>
          {l.skill === 'listening' ? (
            <>
              <p>
                <Headphones size={18} /> 浏览器合成朗读，可调速、重播或展开原文。
              </p>
              <AudioText body={l.body} />
            </>
          ) : (
            <div className="passage">{l.body}</div>
          )}
        </section>
        <section className="stack">
          {l.questions.map((q, i) => (
            <div key={i}>
              <b>
                {i + 1}. {q.stem}
              </b>
              {q.options.map((answer, j) => (
                <label className="choice" key={j}>
                  <input
                    type="radio"
                    name={'answer' + i}
                    checked={picks[i] === j}
                    disabled={busy}
                    onChange={() => update({ text, picks: picks.map((a, k) => (k === i ? j : a)) })}
                  />
                  {answer}
                </label>
              ))}
            </div>
          ))}
          {!picks.length && (
            <>
              <div className="row">
                <b>我的作答</b>
                {dict.trigger}
              </div>
              {dict.panel}
              <textarea
                rows={14}
                aria-label="我的作答"
                placeholder="先独立完成，提交后查看参考表达和自查清单。"
                maxLength={14000}
                disabled={busy || dict.open}
                value={text}
                onChange={(e) => change(e.target.value)}
              />
              <small>
                {text.match(/[a-z]+(?:['-][a-z]+)*/gi)?.length || 0} 个英文词 · {text.length} 字符
              </small>
            </>
          )}
          <small>{warning || '草稿暂存在此浏览器，提交成功后清除。'}</small>
          <button className="primary" disabled={!ready || busy || dict.open} onClick={submit}>
            提交并复盘
          </button>
        </section>
      </div>
    </>
  )
}
function Review({ result: r }: { result: Result }) {
  const { lessons, run, busy, model, stats } = useStudy()
  const l = lessons.find((a) => a.id === r.lesson)!
  const [note, edit] = useState(r.note),
    [checks, mark] = useState(r.checks),
    [saved, set] = useState(false)
  return (
    <>
      <section>
        <div className="row">
          <h2>{l.title}</h2>
          <b>{r.total ? '答对 ' + r.correct + ' / ' + r.total : '主观题复盘'}</b>
        </div>
        <p>
          {r.day} · {duration(r.seconds)}
        </p>
        <details>
          <summary>查看题目原文</summary>
          <div className="passage">{l.body}</div>
        </details>
        {l.questions.map((q, i) => (
          <article key={i}>
            <b>
              {i + 1}. {q.stem}
            </b>
            <p className={r.picks[i] === q.correct ? 'good' : 'bad'}>你的答案　{q.options[r.picks[i]]}</p>
            <b>正确答案　{q.options[q.correct]}</b>
            <p>{q.why}</p>
          </article>
        ))}
        {!r.total && (
          <>
            <article>
              <b>你的作答</b>
              <p>{r.text}</p>
              <b>参考表达 · 示例节选</b>
              <p>{l.sample}</p>
            </article>
            {r.feedback && (
              <>
                <b>模型建议</b>
                <p>{r.feedback}</p>
              </>
            )}
            {model && (
              <button
                className="light"
                disabled={busy}
                onClick={() => {
                  if (confirm('将本次题目、自查项和作答发送给 ' + model + ' 获取建议，确认发送？'))
                    void run('feedback', { id: r.id, consent: true })
                }}
              >
                {busy ? '处理中…' : '请求模型点评'}
              </button>
            )}
          </>
        )}
      </section>
      <section className="stack">
        <h2>复盘笔记</h2>
        {l.points.map((point, i) => (
          <label className="choice" key={i}>
            <input
              type="checkbox"
              checked={checks.includes(i)}
              onChange={(e) => {
                set(false)
                mark(e.target.checked ? [...checks, i] : checks.filter((x) => x !== i))
              }}
            />
            {point}
          </label>
        ))}
        <textarea
          rows={4}
          placeholder="记录依据、易错点或改写句…"
          maxLength={5000}
          value={note}
          onChange={(e) => {
            set(false)
            edit(e.target.value)
          }}
        />
        <div className="row">
          <button
            className="primary"
            disabled={busy}
            onClick={async () => {
              if (await run('note', { id: r.id, note, checks })) set(true)
            }}
          >
            {saved ? '已保存' : '保存笔记'}
          </button>
          <a href={href('practice/' + l.id)}>再练一次</a>
          <a href={href(stats.advice.route === 'practice/' + l.id ? 'library' : stats.advice.route)}>
            继续学习 →
          </a>
        </div>
      </section>
    </>
  )
}
function Words() {
  const { words, profile, run, busy, today } = useStudy()
  const [all, change] = useState(false),
    [idx, pick] = useState(0),
    [flip, show] = useState(false)
  const queue = words.filter((w) => all || !profile.words[w.id] || profile.words[w.id].due <= today)
  const i = idx % queue.length,
    w = queue[i],
    start = useRef(Date.now())
  function move(j: number) {
    pick(j)
    show(false)
    start.current = Date.now()
  }
  async function review(known: boolean) {
    if (await run('card', { id: w.id, known, seconds: elapsed(start.current) }))
      move(known && !all ? i : i + 1)
  }
  return (
    <section>
      <div className="row">
        <h2>复习词卡</h2>
        <button
          disabled={busy}
          onClick={() => {
            move(0)
            change(!all)
          }}
        >
          {all ? '只看待复习' : '全部词卡'}
        </button>
      </div>
      <p>记住后依次间隔 1、3、7、14、30 天复习。未记住的词保留在今天的队列中。</p>
      {w ? (
        <div className="card stack" key={w.id}>
          <small>
            {i + 1} / {queue.length}　·　
            {profile.words[w.id] ? '复习日期 ' + profile.words[w.id].due : '新词'}
          </small>
          <h2>{w.en}</h2>
          <AudioText body={w.en} word />
          <div className="passage">{w.example}</div>
          {flip ? (
            <>
              <b>{w.zh}</b>
              <div className="row">
                <button disabled={busy} onClick={() => review(false)}>
                  再看看
                </button>
                <button disabled={busy} className="primary" onClick={() => review(true)}>
                  记住了
                </button>
              </div>
            </>
          ) : (
            <button className="primary" onClick={() => show(true)}>
              显示释义
            </button>
          )}
          <button disabled={busy} onClick={() => move(i + 1)}>
            下一张 →
          </button>
        </div>
      ) : (
        <p>
          今天的词卡已完成。<a href="#/library">去专项训练</a>
        </p>
      )}
    </section>
  )
}
function Report() {
  const { profile: p, stats, lessons, track, busy, run, today } = useStudy()
  const [day, date] = useState(today),
    [score, change] = useState('')
  return (
    <>
      <Analysis />
      <LatestWeek />
      <History />
      <div className="grid">
        <section>
          <h2>专项表现</h2>
          <p>{stats.advice.text}</p>
          {stats.skills.map((s) => (
            <div className="item" key={s.id}>
              <b>{s.name}</b>
              <span>
                {s.attempts} 组　{s.accuracy === null ? '—' : s.accuracy + '%'}
              </span>
            </div>
          ))}
          <small>正确率含重复作答及套卷已答客观题，主观题只统计练习次数。</small>
        </section>
        <section>
          <h2>成绩记录</h2>
          <p>目标 {p.target} 分 · 同日成绩会更新</p>
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault()
              if (await run('score', { day, score: Number(score) })) change('')
            }}
          >
            <input
              aria-label="成绩日期"
              type="date"
              value={day}
              required
              max={today}
              onChange={(e) => date(e.target.value)}
            />
            <input
              type="number"
              min="0"
              max={maximum(track)}
              placeholder={'成绩 0 – ' + maximum(track)}
              required
              value={score}
              onChange={(e) => change(e.target.value)}
            />
            <button className="primary" disabled={busy}>
              记录成绩
            </button>
          </form>
          {p.scores.map((s) => (
            <div className="item" key={s.day}>
              {s.day}
              <b>{s.score} 分</b>
            </div>
          ))}
        </section>
      </div>
      <section>
        <h2>作答与笔记 · {p.results.length}</h2>
        {!p.results.length && <p>完成一组专项后，这里会保留每次作答与复盘笔记。</p>}
        {p.results.map((r) => (
          <a className="item" key={r.id} href={href('result/' + r.id)}>
            <div>
              <b>{lessons.find((l) => l.id === r.lesson)?.title}</b>
              <small>
                {r.day} · {duration(r.seconds)} {r.note ? ' · 有笔记' : ''}
              </small>
            </div>
            <span>{r.total ? r.correct + '/' + r.total : '复盘'} →</span>
          </a>
        ))}
      </section>
    </>
  )
}
function Goals() {
  const { track, profile: p, busy, run, model } = useStudy()
  const [target, change] = useState(String(p.target)),
    [daily, time] = useState(String(p.daily)),
    [exam, date] = useState(p.exam)
  return (
    <section>
      <h2>{tracks[track]} · 备考目标</h2>
      <p>每个方向单独保存目标、计划与学习记录。</p>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault()
          if (await run('profile', { daily: Number(daily), target: Number(target), exam })) go('home')
        }}
      >
        <label>
          目标分数
          <input
            required
            type="number"
            min={1}
            max={maximum(track)}
            value={target}
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <label>
          每日分钟数
          <input
            type="number"
            required
            min={5}
            max={240}
            value={daily}
            onChange={(e) => time(e.target.value)}
          />
        </label>
        <label>
          考试日期（选填）
          <input type="date" value={exam} onChange={(e) => date(e.target.value)} />
        </label>
        <button className="primary" disabled={busy}>
          保存目标
        </button>
        <small>教练服务 · {model || '本地模式，可在项目 .env 中配置模型。'}</small>
      </form>
    </section>
  )
}
function Coach() {
  const { profile, model, busy, run } = useStudy()
  const [text, edit] = useState(''),
    [cloud, enable] = useState(false)
  const dict = useDictation(text, edit, 3000, busy)
  return (
    <>
      <section>
        <div className="row">
          <h2>学习教练</h2>
          {profile.chat.length > 0 && (
            <button
              disabled={busy}
              onClick={() => {
                if (confirm('确定清空当前方向的对话？')) void run('clear')
              }}
            >
              清空对话
            </button>
          )}
        </div>
        <p>本地教练根据学习记录安排练习，支持查询本课词义。对话按方向保留最近 80 轮。</p>
        {profile.chat.map((m, i) => (
          <article key={i}>
            <b>{m.question}</b>
            <p>{m.answer}</p>
            <small>{m.via}</small>
          </article>
        ))}
      </section>
      <section className="stack">
        <div className="row">
          {['今天怎么安排？', '我的薄弱项', '给我一道翻译题'].map((q) => (
            <button key={q} disabled={busy || dict.open} className="light" onClick={() => edit(q)}>
              {q}
            </button>
          ))}
        </div>
        {model && (
          <label className="choice">
            <input type="checkbox" checked={cloud} onChange={(e) => enable(e.target.checked)} />
            使用 {model}，发送本次问题、考试目标、专项统计与最近三轮对话
          </label>
        )}
        {dict.panel}
        <textarea
          rows={3}
          maxLength={3000}
          aria-label="提问"
          value={text}
          disabled={busy || dict.open}
          onChange={(e) => edit(e.target.value)}
          placeholder="输入问题，或用语音起草后确认…"
        />
        <div className="row">
          {dict.trigger}
          <button
            className="primary"
            disabled={busy || !text.trim() || dict.open}
            onClick={async () => {
              if (await run('chat', { question: text, cloud })) {
                edit('')
                requestAnimationFrame(() => window.scrollTo(0, document.body.scrollHeight))
              }
            }}
          >
            {busy ? '处理中…' : '发送'}
          </button>
        </div>
      </section>
    </>
  )
}
export function launch(slug: string) {
  createRoot(document.getElementById('root')!).render(<App slug={slug} />)
}
