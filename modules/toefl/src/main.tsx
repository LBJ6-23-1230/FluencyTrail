import { accountFetch } from '../../../shared/browser.ts'
import { createRoot } from 'react-dom/client'
import { useState, useEffect, useRef } from 'react'
import type { Boot, Submission, Word } from '../shared/types.ts'
import { dayKey } from '../shared/common.ts'
import {
  LayoutDashboard,
  CalendarDays,
  Layers3,
  NotebookPen,
  LibraryBig,
  ChartNoAxesCombined,
  Menu,
  Search,
  Settings2,
  Sparkles,
  X,
  ArrowLeft,
  ChevronRight,
  Target,
} from 'lucide-react'
import { Context, go, Modal, shortDate, weekday, usePace, Empty } from './ui.tsx'
import { Home, Planner, Library, Baseline, NextStep } from './Study.tsx'
import { useHost } from './bridge.ts'
import { Cards, Errors, WordModal } from './Revision.tsx'
import { Report, Settings, Chat } from './Learner.tsx'
import { Practice, Result } from './Practice.tsx'
import './styles.css'
import { ModuleSwitch } from '../../../shared/ModuleSwitch.tsx'

const menu = [
  { path: 'home', label: '学习首页', icon: LayoutDashboard },
  { path: 'plan', label: '备考计划', icon: CalendarDays },
  { path: 'library', label: '四科练习', icon: LibraryBig },
  { path: 'coach', label: '语径教练', icon: Sparkles },
  { path: 'errors', label: '错题本', icon: NotebookPen },
  { path: 'cards', label: '词汇本', icon: Layers3 },
  { path: 'report', label: '学情报告', icon: ChartNoAxesCombined },
  { path: 'settings', label: '学习设置', icon: Settings2 },
]
function path() {
  return location.hash.replace(/^#\/?/, '') || 'home'
}
async function request(url: string, data?: unknown) {
  const r = await accountFetch('./api/' + url, {
    method: data ? 'POST' : 'GET',
    body: data ? JSON.stringify(data) : undefined,
    headers: {
      'X-Pace': '1',
      'X-Offset': String(new Date().getTimezoneOffset()),
      'Content-Type': 'application/json',
    },
  })
  const obj = await r.json()
  if (!r.ok) throw Object.assign(new Error(obj.error || '请求失败。'), { status: r.status })
  return obj
}
function Root() {
  const [boot, setBoot] = useState<Boot>(),
    [locked, lock] = useState(false),
    [pwd, setPwd] = useState('')
  const [error, fail] = useState(''),
    [message, msg] = useState(''),
    [busy, wait] = useState(false)
  const [question, setQuestion] = useState('')
  const [word, setWord] = useState<Word | string | null>(null),
    [url, navigate] = useState(path)
  const timer = useRef<number>(0),
    pending = useRef(false),
    rev = useRef(-1)
  function notify(t: string) {
    msg(t)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => msg(''), 4000)
  }
  async function init() {
    try {
      const b: Boot = await request('boot')
      rev.current = b.state.revision
      setBoot(b)
      lock(false)
      fail('')
    } catch (e: any) {
      if (e.status === 401) {
        if (location.pathname !== '/') {
          location.assign('/')
          return
        }
        setBoot(undefined)
        lock(true)
      } else fail('暂时无法连接本机服务，请检查启动窗口。')
    }
  }
  useEffect(() => {
    init()
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) init()
    }
    window.addEventListener('pageshow', restore)
    const hash = () => {
      navigate(path())
      window.scrollTo(0, 0)
      setWord(null)
    }
    window.addEventListener('hashchange', hash)
    return () => {
      window.removeEventListener('hashchange', hash)
      window.removeEventListener('pageshow', restore)
    }
  }, [])
  useEffect(() => {
    if (!boot) return
    const timer = setInterval(() => {
      if (!pending.current && dayKey() !== boot.today) init()
    }, 30000)
    return () => clearInterval(timer)
  }, [boot])
  async function run(action: string, payload?: unknown) {
    if (pending.current) {
      notify('正在保存前一次操作，请稍后重试。')
      return false
    }
    pending.current = true
    wait(true)
    try {
      const next = await request('update', { action, payload, revision: rev.current })
      rev.current = next.state.revision
      setBoot((b) => (b ? { ...b, ...next } : b))
      return true
    } catch (e: any) {
      if (e.status === 409 || e.status === 401) await init()
      notify(e.status ? e.message : '服务暂时不可用，请检查连接后重试。')
      return false
    } finally {
      pending.current = false
      wait(false)
    }
  }
  if (!boot)
    return (
      <div className="landing">
        <form
          className="card form"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!locked) return init()
            try {
              await request('login', { password: pwd })
              setPwd('')
              await init()
            } catch (e: any) {
              fail(e.message)
            }
          }}
        >
          <div className="brand">
            <img src="./mark.svg" alt="" />
            语径 托福
          </div>
          {locked ? (
            <>
              <label>
                个人学习空间
                <input
                  type="password"
                  autoFocus
                  autoComplete="current-password"
                  value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                  placeholder="输入访问密码"
                  required
                />
              </label>
              <button className="btn primary">进入学习空间</button>
            </>
          ) : error ? (
            <button className="btn">重新连接</button>
          ) : (
            <p>正在准备学习档案…</p>
          )}
          {error && <p role="alert">{error}</p>}
        </form>
      </div>
    )
  const ask = (text: string) => {
    if (pending.current) return notify('请等当前请求结束。')
    setQuestion(text)
    go('coach')
    run('ask', text).then((ok) => {
      if (ok) setQuestion('')
    })
  }
  return (
    <Context.Provider
      value={{
        ...boot,
        question,
        run,
        notify,
        busy,
        ask,
        add: (w = '') => setWord(w),
        logout: async () => {
          try {
            await request('logout', {})
            lock(true)
            setBoot(undefined)
            setWord(null)
            setQuestion('')
          } catch {
            notify('退出失败，请检查服务。')
          }
        },
      }}
    >
      <Shell url={url} />
      {word !== null && <WordModal initial={word} close={() => setWord(null)} />}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </Context.Provider>
  )
}
function Shell({ url }: { url: string }) {
  const [page] = url.split('/')
  const boot = usePace()
  const { state: s, today } = boot
  const exitHub = useHost(boot, url) || (() => location.assign('/'))
  const [searching, search] = useState(false),
    [menuOpen, open] = useState(false)
  const current = menu.find((m) => m.path === page)
  const due = s.errors.filter((e) => e.due <= today && e.stage < 3).length
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'k' &&
        (e.ctrlKey || e.metaKey) &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        search(true)
      }
      if (e.key === 'Escape') open(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    search(false)
    open(false)
    document.title =
      (current?.label || (page === 'result' ? '练习复盘' : page === 'baseline' ? '四科摸底' : '专项练习')) +
      ' · 语径 FluencyTrail · 托福'
  }, [url, current])
  const link = (m: (typeof menu)[number]) => (
    <a
      href={'#/' + m.path}
      className={'navlink ' + (m.path === page ? 'active' : '')}
      key={m.path}
      onClick={() => open(false)}
      aria-current={page === m.path ? 'page' : undefined}
    >
      <m.icon size={19} />
      {m.label}
      {m.path === 'errors' && due > 0 && <b>{due}</b>}
    </a>
  )
  return (
    <div className="app">
      {menuOpen && <button aria-label="收起菜单" className="scrim" onClick={() => open(false)} />}
      <aside className={'sidebar ' + (menuOpen ? 'open' : '')}>
        <div className="between">
          <a href="#/home" className="brand" onClick={() => open(false)}>
            <img src="./mark.svg" alt="" />
            <span>
              语径 <em>托福</em>
            </span>
          </a>
          <button aria-label="关闭菜单" className="icon mobile" onClick={() => open(false)}>
            <X size={20} />
          </button>
        </div>
        <nav>
          <ModuleSwitch />
          {menu.slice(0, 4).map(link)}
          <div className="nav-label">复习与分析</div>
          {menu.slice(4, 7).map(link)}
        </nav>
        <div className="side-foot">
          <button
            className="goal"
            onClick={() => {
              go('settings')
              open(false)
            }}
          >
            <span className="inline">
              <Target size={17} />
              备考目标
            </span>
            <strong>
              {s.profile.target.toFixed(1)} <small>分</small>
            </strong>
            <span>{'TOEFL iBT · 2026'}</span>
            <ChevronRight size={16} />
          </button>
          {link(menu[7])}
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="row">
            <button aria-label="打开菜单" className="mobile icon" onClick={() => open(true)}>
              <Menu size={21} />
            </button>
            {current ? (
              <h2>{current.label}</h2>
            ) : (
              <button
                className="inline"
                onClick={() => go(page === 'retry' ? 'errors' : page === 'result' ? 'report' : 'library')}
              >
                <ArrowLeft size={18} />
                {page === 'result' ? '练习复盘' : page === 'baseline' ? '四科摸底' : '专项练习'}
              </button>
            )}
          </div>
          <div className="row bar-end">
            {exitHub && (
              <button className="text" onClick={exitHub}>
                <ArrowLeft size={14} />
                学习中心
              </button>
            )}
            <button className="launch-search" aria-label="搜索" onClick={() => search(true)}>
              <Search size={17} />
              <span>搜索练习与词汇</span>
              <kbd>Ctrl K</kbd>
            </button>
            <span className="inline date">
              <CalendarDays size={16} />
              {shortDate(today)}　星期{weekday(today)}
            </span>
            <button className="avatar" aria-label="个人设置" onClick={() => go('settings')}>
              {s.profile.name === '同学' ? 'P' : s.profile.name[0].toUpperCase()}
            </button>
          </div>
        </header>
        <main key={url}>
          <Page url={url} />
        </main>
      </div>
      {searching && <SearchPanel close={() => search(false)} />}
    </div>
  )
}
function Page({ url }: { url: string }) {
  const [page, id, index] = url.split('/')
  const { state, lessons, run, notify, ask, add } = usePace()
  if (page === 'home') return <Home />
  if (page === 'plan') return <Planner />
  if (page === 'baseline') return <Baseline />
  if (page === 'library') return <Library key={id} section={id} />
  if (page === 'cards') return <Cards study={id === 'study'} />
  if (page === 'errors') return <Errors />
  if (page === 'settings') return <Settings />
  if (page === 'report') return <Report history={id === 'history'} />
  if (page === 'coach') return <Chat />
  const attempt = state.attempts.find((a) => a.id === id)
  const lesson = lessons.find((l) => l.id === (page === 'result' ? attempt?.lessonId : id))
  if (lesson) {
    const previous = state.attempts.find(
      (a) => a.lessonId === lesson.id && a.mode !== 'retry' && (!attempt || a.created < attempt.created),
    )
    const onBack = () =>
      go(page === 'retry' || attempt?.mode === 'retry' ? 'errors' : 'library/' + lesson.skill)
    const props = { lesson, previous, onBack, notify, onWord: add }
    if (page === 'practice' || (page === 'retry' && lesson.questions?.[Number(index)])) {
      return (
        <Practice
          {...props}
          index={page === 'retry' ? Number(index) : undefined}
          onSubmit={async (data: Submission) => {
            if (!(await run('submit', data))) throw Error('本次提交未保存，请重试。')
            go('result/' + data.id)
          }}
        />
      )
    }
    if (page === 'result' && attempt)
      return (
        <>
          <Result
            {...props}
            attempt={attempt}
            onRetry={(i?: number) => go(i == null ? 'practice/' + lesson.id : 'retry/' + lesson.id + '/' + i)}
            onCoach={ask}
            onDeep={async () => {
              await run('deep', attempt.id)
            }}
          />
          <NextStep />
        </>
      )
  }
  return <Empty title="未找到该记录" to="home" label="返回首页" />
}
function SearchPanel({ close }: { close: () => void }) {
  const { lessons, vocabulary, state: s, add } = usePace()
  const [q, set] = useState('')
  const match = (v: string) => v.toLowerCase().includes(q.trim().toLowerCase())
  const results = [
    ...menu.filter((m) => match(m.label)).map((m) => ({ title: m.label, to: m.path, meta: '导航' })),
    ...lessons
      .filter(
        (l) =>
          (!l.track || l.track === s.profile.track) &&
          match(
            [l.title, l.en, l.section, l.taskName, l.skill, l.tip, l.questions?.map((q) => q.tag)].join(' '),
          ),
      )
      .map((l) => ({ title: l.title, to: 'practice/' + l.id, meta: l.en })),
  ]
  const words = q.trim() ? vocabulary.filter((w) => match(w.word + w.meaning)).slice(0, 10) : []
  return (
    <Modal title="快速查找" close={close}>
      <input
        autoFocus
        value={q}
        placeholder="输入题目、题型或英文单词"
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results[0]) {
            go(results[0].to)
            close()
          }
        }}
      />
      <div className="matches">
        {results.slice(0, 15).map((r) => (
          <button
            key={r.to}
            onClick={() => {
              go(r.to)
              close()
            }}
          >
            {r.title}
            <small>{r.meta}</small>
          </button>
        ))}
        {words.map((w) => (
          <button
            key={w.word}
            onClick={() => {
              add(w)
              close()
            }}
          >
            {w.word}
            <small>{w.meaning}</small>
          </button>
        ))}
        {!results.length && !words.length && <p>没有匹配项，试试“组句”或“复述”。</p>}
      </div>
    </Modal>
  )
}
createRoot(document.getElementById('root')!).render(<Root />)
