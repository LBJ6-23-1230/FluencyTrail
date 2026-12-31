import { accountStorage } from '../../../shared/browser.ts'
import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Flame,
  History,
  ListChecks,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { skills } from '../shared/types.ts'
import type { Skill } from '../shared/types.ts'
import { available, correct, dailyLog, distance, levels, names, shift, streak } from '../shared/common.ts'
import { advice, forecast, plan } from '../shared/plan.ts'
import {
  AskBox,
  Badge,
  Bot,
  Empty,
  Progress,
  SkillTabs,
  TaskList,
  Title,
  TutorTip,
  asMinutes,
  go,
  labels,
  pct,
  shortDate,
  usePace,
  weekday,
} from './ui.tsx'

export function Home() {
  const { state: s, lessons, today } = usePace()
  const tasks = plan(s, today, lessons)
  const waiting = tasks.filter((t) => !t.done)
  const [pick, choose] = useState(0)
  const next = waiting[pick % waiting.length]
  const lesson = lessons.find((l) => 'practice/' + l.id === next?.to)
  const done = tasks.length - waiting.length
  const rows = available(lessons, s.profile.track)
  const { minutes, seconds } = dailyLog(s, today)
  const tip = advice(s, lessons, today)
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-kicker">
            今日计划　{done} / {tasks.length}
          </div>
          <h1>{next?.title ?? '今日计划已完成'}</h1>
          <p>
            {next ? (
              <>
                {lesson?.section ?? labels[next.skill]}{' '}
                {lesson?.questions && ' · ' + lesson.questions.length + ' 道题'}
                <i />约 {next.minutes} 分钟
              </>
            ) : (
              '复盘今天的练习，看看接下来可以从哪里提高。'
            )}
          </p>
          <div className="row">
            <button className="btn primary" onClick={() => go(next?.to ?? 'report')}>
              {next ? '开始学习' : '查看学情'}
              <ArrowRight size={18} />
            </button>
            {waiting.length > 1 && (
              <button className="switch inline" onClick={() => choose(pick + 1)}>
                <RefreshCw size={15} />
                换个任务
              </button>
            )}
          </div>
        </div>
      </section>
      <div className="shortcuts">
        {skills.map((skill) => {
          const count = rows.filter((l) => l.skill === skill).length
          return (
            <button className="card" key={skill} onClick={() => go('library/' + skill)}>
              <Badge skill={skill} size={24} />
              <div className="expand">
                <h3>{names[skill]}训练</h3>
                <small>{count} 组练习</small>
              </div>
              <ChevronRight size={17} />
            </button>
          )
        })}
      </div>
      <div className="home-columns">
        <section className="card panel">
          <div className="between">
            <h2 className="inline">
              <ListChecks size={21} />
              今日计划
              <span className="count">
                {done}/{tasks.length}
              </span>
            </h2>
            <button className="text" onClick={() => go('plan')}>
              查看计划
              <ChevronRight size={15} />
            </button>
          </div>
          <Progress value={pct(done, tasks.length)} />
          <TaskList tasks={tasks} />
        </section>
        <div className="stack">
          <section className="card panel metrics">
            <div className="between">
              <h2>学习概览</h2>
              <button className="text" onClick={() => go('report')}>
                学情报告
                <ChevronRight size={15} />
              </button>
            </div>
            <div className="stats">
              <div>
                <strong>
                  {asMinutes(seconds)}
                  <small> / {s.profile.daily} 分</small>
                </strong>
                <small>今日学习</small>
              </div>
              <div>
                <strong>
                  {streak(s, today)}
                  <small> 天</small>
                </strong>
                <small>连续学习</small>
              </div>
              <div>
                <strong>
                  {s.attempts.filter((a) => a.mode !== 'retry').length}
                  <small> 组</small>
                </strong>
                <small>累计练习</small>
              </div>
            </div>
            <Progress value={pct(minutes, s.profile.daily)} />
          </section>
          <section className="card panel coach-card">
            <div className="between">
              <h2 className="inline">
                <Bot />
                语径教练
              </h2>
              <button className="icon" aria-label="进入教练对话" onClick={() => go('coach')}>
                <ArrowUpRight size={19} />
              </button>
            </div>
            <p>
              {s.attempts.length
                ? tip.text
                : '先完成一组练习，我会根据你的作答找出薄弱点，再安排下一步训练。'}
            </p>
            <AskBox placeholder="问问语径怎么学…" />
          </section>
        </div>
      </div>
    </div>
  )
}

export function Planner() {
  const { state: s, lessons, today, ask } = usePace()
  const [index, set] = useState(0)
  const days = forecast(s, today, lessons)
  const { tasks, date } = days[index]
  const exam = s.profile.exam ? distance(today, s.profile.exam) : null
  const tip = advice(s, lessons, today)
  return (
    <div className="stack">
      <Title
        title="未来七天"
        sub={
          '每日 ' +
          s.profile.daily +
          ' 分钟 · ' +
          (s.profile.focus === 'auto' ? '按学情自动安排' : '优先练习' + names[s.profile.focus]) +
          (exam !== null && exam >= 0 ? ' · 距考试 ' + exam + ' 天' : '')
        }
      >
        <button className="btn" onClick={() => go('settings')}>
          <SlidersHorizontal size={16} />
          调整目标
        </button>
      </Title>
      <div className="card panel">
        <div className="week">
          {days.map(({ date, tasks }, i) => (
            <button key={date} aria-pressed={index === i} onClick={() => set(i)}>
              <small>{i ? '周' + weekday(date) : '今天'}</small>
              <b>{Number(date.slice(-2))}</b>
              <small>{tasks.reduce((a, b) => a + b.minutes, 0)} 分</small>
            </button>
          ))}
        </div>
      </div>
      <div className="dual">
        <div className="card panel">
          <div className="between">
            <h2 className="inline">
              <CalendarDays size={19} />
              {shortDate(date)} · {tasks.length} 项任务
            </h2>
            <small>{index ? '预计安排' : '今日执行'}</small>
          </div>
          <TaskList tasks={tasks} />
          <small>未来安排按完成前一天任务推演，每天依据实际记录更新。提前练习会计入当日学情。</small>
        </div>
        <div className="stack">
          <section className="card panel stack">
            <h2 className="inline">
              <Flame size={20} />
              本周投入
            </h2>
            <WeekBars days={7} />
            <small>最近七天实际记录的练习时长</small>
          </section>
          <section className="card panel stack">
            <h2>{tip.title}</h2>
            <p>{tip.text}</p>
            <button className="btn soft" onClick={() => ask('我今天只有 15 分钟，该怎么安排？')}>
              生成 15 分钟计划 <ArrowRight size={16} />
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
export function WeekBars({ days }: { days: number }) {
  const { today, state: s } = usePace()
  const values = Array.from({ length: days }, (_, i) => {
    const day = shift(today, i + 1 - days)
    return { day, ...dailyLog(s, day) }
  })
  const max = Math.max(...values.map((x) => x.seconds), s.profile.daily * 60)
  return (
    <div className="bars">
      {values.map(({ day, seconds, count, cards }) => (
        <div
          key={day}
          className="bar"
          title={shortDate(day) + ' · ' + count + ' 次练习 · ' + cards + ' 次词汇复习'}
        >
          <small>{asMinutes(seconds)}</small>
          <div>
            <i style={{ height: pct(seconds, max) + '%' }} />
          </div>
          <small>{today === day ? '今天' : shortDate(day).slice(3, 5) + '日'}</small>
        </div>
      ))}
    </div>
  )
}
export function Library({ section }: { section?: string }) {
  const { state: s, lessons, run } = usePace()
  const skill = skills.find((v) => v === section) || ''
  const [kind, setKind] = useState('')
  const [query, setQuery] = useState(''),
    [filter, setFilter] = useState('全部进度'),
    [level, setLevel] = useState(0)
  const rows = available(lessons, s.profile.track).filter((l) => !skill || l.skill === skill)
  const filtered = rows.filter((l) => {
    if (kind && rows.some((x) => x.section === kind) && l.section !== kind) return false
    if (level && l.level !== level) return false
    if (
      query.trim() &&
      ![
        l.en,
        l.title,
        l.section,
        l.taskName,
        names[l.skill],
        l.tip,
        ...(l.questions?.map((q) => q.tag) ?? []),
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    )
      return false
    const done = s.attempts.some((a) => a.lessonId === l.id && a.mode !== 'retry')
    return (
      filter === '全部进度' ||
      (filter === '未完成' && !done) ||
      (filter === '已完成' && done) ||
      (filter === '已收藏' && s.pins.includes(l.id))
    )
  })
  return (
    <div className="stack">
      <Title
        title={skill ? names[skill] + '训练' : '专项练习库'}
        sub={'TOEFL iBT · 2026' + ' · ' + rows.length + ' 组原创练习'}
      >
        <button className="btn" onClick={() => go('baseline')}>
          四科摸底
        </button>
        <button className="btn" onClick={() => go('report/history')}>
          <History size={17} />
          练习记录
        </button>
      </Title>
      <div className="between wrap">
        <SkillTabs
          value={skill}
          onChange={(v: Skill | '') => {
            setKind('')
            go('library' + (v ? '/' + v : ''))
          }}
        />
        <div className="row wrap filters">
          <label className="inline searchfield">
            <Search size={16} />
            <input placeholder="搜索题目或题型" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <select aria-label="题型" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">全部题型</option>
            {[...new Set(rows.map((l) => l.section))].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select aria-label="难度" value={level} onChange={(e) => setLevel(+e.target.value)}>
            {levels.map((v, i) => (
              <option key={v} value={i}>
                {v || '全部难度'}
              </option>
            ))}
          </select>
          <select aria-label="学习进度" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {['全部进度', '未完成', '已完成', '已收藏'].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>
      {skill === 'listening' && (
        <TutorTip text="使用设备的英文语音播放，可切换语速、逐句复听或导入自己的配套录音。建议先盲听，再对照原文。" />
      )}
      {!filtered.length && <Empty title="没有符合条件的练习" sub="试试其他关键词或放宽筛选条件。" />}
      <div className="catalog">
        {filtered.map((l) => {
          const last = s.attempts.find((a) => a.lessonId === l.id && a.mode !== 'retry')
          const pinned = s.pins.includes(l.id)
          let draft = false
          try {
            draft = !!accountStorage.getItem('pace:toefl:draft:' + l.id)
          } catch {}
          return (
            <article key={l.id} className="card panel course">
              <div className="between">
                <div className="row">
                  <Badge skill={l.skill} size={18} />
                  <small>
                    {names[l.skill]} · {l.section}
                  </small>
                </div>
                <button
                  className="icon"
                  aria-label={pinned ? '取消收藏' : '收藏'}
                  aria-pressed={pinned}
                  onClick={() => run('pin', l.id)}
                >
                  <Bookmark size={18} fill={pinned ? 'currentColor' : 'none'} />
                </button>
              </div>
              <h2>{l.title}</h2>
              <p className="muted">{l.en}</p>
              <small lang="en">{l.taskName}</small>
              <div className="meta">
                <span>{levels[l.level]}</span>
                <span className="inline">
                  <Clock3 size={14} />
                  {l.minutes} 分钟
                </span>
                {l.questions && <span>{l.questions.length} 道题</span>}
              </div>
              <div className="between">
                <div>
                  {last && (
                    <button className="text" onClick={() => go('result/' + last.id)}>
                      <Check size={15} />
                      {last.marks.length ? correct(last) + '/' + last.marks.length : '已完成'} · 复盘
                    </button>
                  )}
                </div>
                <button className="btn soft small" onClick={() => go('practice/' + l.id)}>
                  {draft ? '继续练习' : last ? '再练一次' : '开始练习'}
                  <ArrowRight size={15} />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function useBaseline() {
  const { state: s, lessons } = usePace()
  const pool = available(lessons, s.profile.track)
  return skills.map((k) => {
    const recorded = s.attempts.find(
      (a) => a.mode !== 'retry' && pool.some((l) => l.id === a.lessonId && l.skill === k),
    )
    const lesson =
      pool.find((l) => l.id === recorded?.lessonId) ||
      pool.filter((l) => l.skill === k).sort((a, b) => a.level - b.level || a.minutes - b.minutes)[0]
    return { lesson, recorded }
  })
}
export function Baseline() {
  const { ask } = usePace()
  const rows = useBaseline()
  const todo = rows.filter((r) => !r.recorded)
  const minutes = todo.reduce((n, r) => n + r.lesson.minutes, 0)
  return (
    <div className="stack">
      <Title
        title="建立四科学情"
        sub="每科独立提交一组练习。符合当前考试类型的整组记录自动计入，可以分几天完成。"
      >
        <button className="btn" onClick={() => go('settings')}>
          设置目标
        </button>
      </Title>
      <section className="card panel stack">
        <div className="between">
          <h2>已覆盖 {4 - todo.length} / 4 科</h2>
          <small>{minutes ? '余下约 ' + minutes + ' 分钟' : '四科都有记录了'}</small>
        </div>
        <Progress value={pct(4 - todo.length, 4)} />
        <TutorTip text="这组练习用来确定训练起点。客观题查错因，写作看句法和用词，口语结合录音自查。用完整模考成绩校准目标。" />
        <div>
          {rows.map(({ lesson: l, recorded: a }) => (
            <button
              key={l.id}
              className="task between"
              onClick={() => go(a ? 'result/' + a.id : 'practice/' + l.id)}
            >
              <Badge skill={l.skill} />
              <div className="expand">
                <h3>
                  {names[l.skill]} · {l.title}
                </h3>
                <small>
                  {a
                    ? a.day +
                      ' · ' +
                      (a.marks.length
                        ? '答对 ' + correct(a) + ' / ' + a.marks.length
                        : a.words + ' 词 · 已反馈')
                    : l.section + ' · ' + l.minutes + ' 分钟'}
                </small>
              </div>
              <span className="go">
                {a ? '查看复盘' : '开始'}
                <ChevronRight size={15} />
              </span>
            </button>
          ))}
        </div>
        <div className="row wrap">
          <button className="btn primary" onClick={() => ask('分析我的薄弱点')}>
            分析现有记录
            <ArrowRight size={16} />
          </button>
          <button className="btn" onClick={() => go('report')}>
            查看学情
          </button>
        </div>
      </section>
    </div>
  )
}
export function NextStep() {
  const { state: s, today, lessons } = usePace()
  const missing = useBaseline().filter((r) => !r.recorded)
  const next = plan(s, today, lessons).find((t) => !t.done)
  return (
    <div className="card panel between wrap continue">
      <div>
        <h2>{next ? '下一项 · ' + next.title : '今日任务已完成'}</h2>
        <small>
          {next ? next.description + ' · 约 ' + next.minutes + ' 分钟' : '整理练习表现，回顾今天的收获。'}
        </small>
      </div>
      <div className="row wrap">
        {!!missing.length && (
          <button className="btn" onClick={() => go('baseline')}>
            四科摸底 · 还差 {missing.length} 科
          </button>
        )}
        <button className="btn primary" onClick={() => go(next?.to || 'report')}>
          {next ? '继续学习' : '学情报告'}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}
