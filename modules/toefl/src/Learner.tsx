import { accountStorage } from '../../../shared/browser.ts'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronRight, Download, History, LogOut, Plus, Save, Trash2, Upload } from 'lucide-react'
import { skills } from '../shared/types.ts'
import type { Skill, TargetRecord } from '../shared/types.ts'
import { band, correct, dailyLog, formatTime, names, shift, streak } from '../shared/common.ts'
import { advice, gaps, skillData, tactics } from '../shared/plan.ts'
import {
  AskBox,
  Badge,
  Bot,
  Empty,
  go,
  Modal,
  Progress,
  SkillTabs,
  Title,
  TutorTip,
  asMinutes,
  usePace,
} from './ui.tsx'
import { WeekBars } from './Study.tsx'

export function Chat() {
  const { state: s, model, run, busy, ask, today, lessons, question } = usePace()
  const bottom = useRef<HTMLDivElement>(null)
  const [confirm, show] = useState(false)
  const tip = advice(s, lessons, today)
  const active = s.profile.cloud && model
  useEffect(() => {
    if (!s.chat.length && !busy) return
    bottom.current?.scrollIntoView({ block: 'nearest' })
  }, [s.chat, busy])
  const prompts = s.chat.at(-1)?.interview
    ? ['给个提示', '跳过', '结束陪练']
    : ['今天只有 15 分钟', '分析我的薄弱点', '复盘最近错题', '考我一个单词', '口语陪练', '本周复盘']
  return (
    <div className="chat-layout">
      <section className="card chat">
        <div className="between">
          <div className="row">
            <Bot size={42} />
            <div>
              <h2>语径学习教练</h2>
              <small>{active ? '模型增强 · ' + model : '本地教练 · 使用学习档案'}</small>
            </div>
          </div>
          {!!s.chat.length && (
            <button className="icon" aria-label="清空对话" onClick={() => show(true)}>
              <Trash2 size={18} />
            </button>
          )}
        </div>
        <div className="thread">
          <div className="bubble">
            <p>你好，{s.profile.name}！我可以帮你安排练习、分析错题、练口语，也可以随时来一轮词汇小测。</p>
            <p>{tip.text}</p>
          </div>
          {s.chat.map((m, i) => (
            <div key={i} className={'bubble ' + m.role}>
              <p>{m.text}</p>
              {!!m.actions?.length && (
                <div className="row wrap">
                  {m.actions.map((a) => (
                    <button key={a.to + a.label} className="btn small" onClick={() => go(a.to)}>
                      {a.label}
                      <ArrowRight size={14} />
                    </button>
                  ))}
                </div>
              )}
              {m.source && (
                <small>
                  {m.source === 'cloud'
                    ? '模型回复'
                    : m.source === 'fallback'
                      ? '已切回本地教练'
                      : '本地教练'}
                </small>
              )}
            </div>
          ))}
          {question && <div className="bubble user">{question}</div>}
          {busy && <div className="bubble">正在整理你的学习记录…</div>}
          {question && !busy && (
            <button className="btn" onClick={() => ask(question)}>
              重新发送
            </button>
          )}
          <div ref={bottom} />
        </div>
        <div className="prompt-row">
          {prompts.map((q) => (
            <button key={q} onClick={() => ask(q)} disabled={busy}>
              {q}
            </button>
          ))}
        </div>
        <AskBox placeholder="输入学习问题，或输入“检查语法”加英文句子" />
      </section>
      <div className="stack">
        <section className="card panel stack">
          <h2>我的备考档案</h2>
          <div className="between">
            目标总分<b>{s.profile.target.toFixed(1)}</b>
          </div>
          <div className="between">
            每日预算<b>{s.profile.daily} 分钟</b>
          </div>
          <div className="between">
            累计提交<b>{s.attempts.length} 次</b>
          </div>
          <button className="btn soft" onClick={() => go('report')}>
            查看学情报告
            <ArrowRight size={16} />
          </button>
        </section>
        <section className="card panel stack">
          <h3>{active ? '模型增强已启用' : '当前使用本地分析'}</h3>
          <p className="muted">
            {active
              ? '对话会发送当前提问、近期消息和相关学情摘要。模型无法直接更改档案。'
              : '本地模式支持题库讲解、计划和定向复习。自由答疑和作文精批需要在服务端配置模型。'}
          </p>
          <button className="text" onClick={() => go('settings')}>
            模型设置
            <ChevronRight size={14} />
          </button>
        </section>
      </div>
      {confirm && (
        <Modal title="清空对话" close={() => show(false)}>
          <p>移除全部本地对话记录？练习档案将保留。</p>
          <button
            className="btn danger"
            onClick={async () => {
              if (await run('clearChat')) show(false)
            }}
          >
            确认清空
          </button>
        </Modal>
      )}
    </div>
  )
}

export function Report({ history }: { history: boolean }) {
  const { state: s, today, lessons, ask } = usePace()
  const [scoring, show] = useState(false)
  const [range, change] = useState(7)
  const [skill, choose] = useState<Skill | ''>('')
  const [limit, setLimit] = useState(15)
  const tip = advice(s, lessons, today)
  const weak = gaps(s, lessons).slice(0, 5)
  const visible = s.attempts.filter(
    (a) => !skill || lessons.find((l) => l.id === a.lessonId)?.skill === skill,
  )
  const totals = Array.from({ length: range }, (_, i) => dailyLog(s, shift(today, -i)))
  const sum = totals.reduce((n, x) => n + x.seconds, 0)
  if (history)
    return (
      <div className="stack">
        <Title title="练习记录" sub="按提交时间倒序，点击进入原始作答与反馈。">
          <button className="btn" onClick={() => go('report')}>
            回到学情报告
          </button>
        </Title>
        <SkillTabs
          value={skill}
          onChange={(v) => {
            choose(v)
            setLimit(15)
          }}
        />
        {!visible.length ? (
          <Empty title="暂无练习记录" to="library" />
        ) : (
          <div className="card panel">
            {visible.slice(0, limit).map((a) => {
              const l = lessons.find((l) => l.id === a.lessonId)!
              return (
                <button className="task between" key={a.id} onClick={() => go('result/' + a.id)}>
                  <Badge skill={l.skill} />
                  <div className="expand">
                    <h3>{l.title}</h3>
                    <small>
                      {a.day} · {a.mode === 'retry' ? '单题复习' : a.mode === 'timed' ? '倒计时' : '自由练习'}{' '}
                      · {formatTime(a.seconds)}
                    </small>
                  </div>
                  <b>
                    {a.marks.length
                      ? correct(a) + ' / ' + a.marks.length
                      : a.words
                        ? a.words + ' 词'
                        : formatTime(a.voiceSeconds)}
                  </b>
                  <ChevronRight size={18} />
                </button>
              )
            })}
            {visible.length > limit && (
              <button className="btn" onClick={() => setLimit(limit + 15)}>
                加载更多
              </button>
            )}
          </div>
        )}
      </div>
    )
  return (
    <div className="stack">
      <Title title="学习趋势" sub="练习正确率、表达反馈与手动录入的成绩分别记录。">
        <button className="btn" onClick={() => go('baseline')}>
          四科摸底
        </button>
        <button className="btn" onClick={() => go('report/history')}>
          <History size={17} />
          练习记录
        </button>
        <button className="btn primary" onClick={() => show(true)}>
          <Plus size={16} />
          录入成绩
        </button>
      </Title>
      <div className="dual">
        <section className="card panel stack">
          <div className="between wrap">
            <h2>
              学习时长 <small>分钟</small>
            </h2>
            <div className="tabs">
              {[7, 14].map((r) => (
                <button aria-pressed={range === r} key={r} onClick={() => change(r)}>
                  近 {r} 天
                </button>
              ))}
            </div>
          </div>
          <WeekBars days={range} />
          <div className="stats">
            <div>
              <strong>
                {asMinutes(sum)}
                <small> 分钟</small>
              </strong>
              <small>累计投入</small>
            </div>
            <div>
              <strong>
                {totals.filter((x) => x.count + x.cards > 0).length}
                <small> 天</small>
              </strong>
              <small>学习天数</small>
            </div>
            <div>
              <strong>
                {streak(s, today)}
                <small> 天</small>
              </strong>
              <small>当前连续</small>
            </div>
          </div>
        </section>
        <div className="card panel stack coach-card">
          <h2 className="inline">
            <Bot />
            教练建议
          </h2>
          <b>{tip.title}</b>
          <p>{tip.text}</p>
          <div className="row wrap">
            <button className="btn soft" onClick={() => go(tip.to)}>
              去练习
              <ArrowRight size={16} />
            </button>
            <button className="text" onClick={() => ask('分析我的薄弱点，怎么提高？')}>
              详细分析
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
      <section className="card panel stack">
        <div className="between wrap">
          <h2>四科表现</h2>
          <small>整组练习 · 写作正确率仅含组句</small>
        </div>
        <div className="task-progress">
          {[...new Set(lessons.map((l) => l.section))].map((section) => {
            const pool = lessons.filter((l) => l.section === section)
            const n = pool.filter((l) =>
              s.attempts.some((a) => a.lessonId === l.id && a.mode !== 'retry'),
            ).length
            const next =
              pool.find((l) => !s.attempts.some((a) => a.lessonId === l.id && a.mode !== 'retry')) || pool[0]
            return (
              <button className="inset" key={section} onClick={() => go('practice/' + next.id)}>
                <span>
                  {section} · {n}/{pool.length}
                </span>
                <progress value={n} max={pool.length} />
              </button>
            )
          })}
        </div>
        <div className="skill-stats">
          {skills.map((k) => {
            const { attempts, right, total, ratio } = skillData(s, lessons, k)
            const a = attempts[0]
            const before = attempts[1]
            return (
              <button className="inset" key={k} onClick={() => go(a ? 'result/' + a.id : 'library/' + k)}>
                <div className="row">
                  <Badge skill={k} size={18} />
                  <b>{names[k]}</b>
                </div>
                <strong>
                  {!a
                    ? '待练习'
                    : ratio != null
                      ? ratio + '%'
                      : k === 'speaking' && a.voiceSeconds
                        ? formatTime(a.voiceSeconds)
                        : a.words + ' 词'}
                </strong>
                <small>
                  {!a
                    ? '开始第一组'
                    : ratio != null
                      ? (k === 'writing' ? '组句答对 ' : '累计答对 ') + right + ' / ' + total + ' 道'
                      : k === 'speaking' && a.voiceSeconds
                        ? '最近录音时长'
                        : '最近文本长度'}
                </small>
                {a && (
                  <small>
                    {attempts.length} 组
                    {before?.marks.length && a.marks.length
                      ? ' · 最近两次 ' +
                        Math.round((correct(before) / before.marks.length) * 100) +
                        '% → ' +
                        Math.round((correct(a) / a.marks.length) * 100) +
                        '%'
                      : ' · 查看上次反馈'}
                  </small>
                )}
              </button>
            )
          })}
        </div>
      </section>
      <div className="dual">
        <div className="card panel stack">
          <h2>薄弱考点</h2>
          <small>最近 20 组客观题练习，按错误数和样本量综合排序。进度条显示错误比例。</small>
          {!weak.length && <TutorTip text="还没有客观题错题记录，完成练习后会在这里分析失分原因。" />}
          {weak.map((g) => (
            <div className="gap" key={g.skill + g.tag}>
              <div className="between">
                <b>
                  {names[g.skill]} · {g.tag}
                </b>
                <small>
                  {g.count} 题错 {g.miss} 题
                </small>
              </div>
              <Progress value={(g.miss / g.count) * 100} />
              <p>{tactics[g.tag] || '比较题干和原文，找出限定条件。'}</p>
            </div>
          ))}
          <button className="text" onClick={() => go('errors')}>
            查看错题本
            <ArrowRight size={15} />
          </button>
        </div>
        <div className="card panel stack">
          <h2>模考与考试成绩</h2>
          <small>
            仅展示自行录入的 1–6 分制成绩，四科均值取最近的半分。目标 {s.profile.target.toFixed(1)} 分
          </small>
          {!s.scores.length && <p>完成一次完整模考后，记录听说读写四项成绩，查看总分和单项差距。</p>}
          {s.scores.map((r) => (
            <Score key={r.id} record={r} />
          ))}
          <button className="btn" onClick={() => show(true)}>
            <Plus size={16} />
            录入成绩
          </button>
        </div>
      </div>
      {scoring && <ScoreModal close={() => show(false)} />}
    </div>
  )
}
function Score({ record: r }: { record: TargetRecord }) {
  const { run, state: s } = usePace()
  const [check, set] = useState(false)
  return (
    <div className="score inset stack">
      <div className="between">
        <div>
          <h3>{r.label}</h3>
          <small>
            {r.day}
            {r.comparable !== undefined ? ' · 对照总分 ' + r.comparable + '/120' : ''}
          </small>
        </div>
        <strong>{band(r)}</strong>
      </div>
      <div className="between">
        {skills.map((k) => (
          <div key={k}>
            <small>{names[k]}</small>
            <b>{r.bands[k].toFixed(1)}</b>
          </div>
        ))}
      </div>
      <div className="between">
        <small>
          {+band(r) >= s.profile.target
            ? '达到总分目标'
            : '距目标 ' + (s.profile.target - Number(band(r))).toFixed(1) + ' 分'}
        </small>
        <button className="text" onClick={() => set(true)}>
          删除
        </button>
      </div>
      {check && (
        <Modal title="移除这次成绩？" close={() => set(false)}>
          <button className="btn danger" onClick={() => run('deleteScore', r.id)}>
            确认删除
          </button>
        </Modal>
      )}
    </div>
  )
}
function ScoreModal({ close }: { close: () => void }) {
  const { run, today, busy } = usePace()
  return (
    <Modal title="录入四科成绩 · 1–6 分" close={close}>
      <form
        className="form"
        onSubmit={async (e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const bands = Object.fromEntries(skills.map((k) => [k, Number(data.get(k))]))
          if (
            await run('score', {
              id: crypto.randomUUID(),
              day: data.get('day'),
              label: data.get('label'),
              comparable: data.get('comparable') ? Number(data.get('comparable')) : undefined,
              bands,
            })
          )
            close()
        }}
      >
        <label>
          成绩名称
          <input name="label" required defaultValue="托福模考" maxLength={80} />
        </label>
        <label>
          日期
          <input name="day" required type="date" max={today} defaultValue={today} />
        </label>
        <div className="pairs">
          {skills.map((k) => (
            <label key={k}>
              {names[k]}
              <input type="number" required min={1} max={6} step={0.5} name={k} />
            </label>
          ))}
        </div>
        <label>
          成绩单对照总分（选填）
          <input name="comparable" placeholder="0–120，仅作记录" type="number" min="0" max="120" step="1" />
        </label>
        <button disabled={busy} className="btn primary">
          保存成绩
        </button>
      </form>
    </Modal>
  )
}

function exportFile(name: string, obj: unknown) {
  const href = URL.createObjectURL(new Blob([JSON.stringify(obj)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = href
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(href), 1000)
}
export function Settings() {
  const { state: s, today, model, run, busy, notify, protected: locked, logout } = usePace()
  const [form, set] = useState(s.profile),
    [modal, show] = useState(''),
    [confirm, type] = useState('')
  const file = useRef<HTMLInputElement>(null)
  function backup() {
    exportFile('pace-toefl-' + today + '.json', { format: 'pace-toefl-v1', state: s })
  }
  async function restore() {
    if (modal === 'restore') {
      const f = file.current?.files?.[0]
      if (!f) return
      if (f.size > 15_500_000) return notify('备份文件过大。')
      try {
        if (!(await run('restore', JSON.parse(await f.text())))) return
      } catch {
        return notify('无法读取，请选择有效的 JSON 备份。')
      }
    } else if (!(await run('reset', confirm))) return
    try {
      accountStorage.clearDrafts('pace:toefl:draft:')
    } catch {}
    show('')
    notify('档案已更新。')
    go('home')
  }
  return (
    <div className="stack">
      <Title title="个人学习档案" sub="修改目标后，计划会按新的可用时间与优先科目重新安排。">
        {locked && (
          <button className="btn" onClick={logout}>
            <LogOut size={16} />
            退出登录
          </button>
        )}
      </Title>
      <div className="dual">
        <form
          className="card panel form"
          onSubmit={async (e) => {
            e.preventDefault()
            if (await run('profile', form)) notify('学习设置已保存。')
          }}
        >
          <h2>备考偏好</h2>
          <label>
            称呼
            <input
              maxLength={24}
              required
              value={form.name}
              onChange={(e) => set({ ...form, name: e.target.value })}
            />
          </label>
          <div className="pairs">
            <label>
              考试类型
              <select value={form.track} disabled>
                <option value="iBT">TOEFL iBT · 2026</option>
              </select>
            </label>
            <label>
              目标总分（1–6）
              <input
                type="number"
                required
                step=".5"
                min={1}
                max={6}
                value={form.target || ''}
                onChange={(e) => set({ ...form, target: Number(e.target.value) })}
              />
            </label>
            <label>
              每日学习分钟数
              <input
                type="number"
                required
                min={5}
                max={240}
                value={form.daily || ''}
                onChange={(e) => set({ ...form, daily: Number(e.target.value) })}
              />
            </label>
            <label>
              考试日期（可选）
              <input type="date" value={form.exam} onChange={(e) => set({ ...form, exam: e.target.value })} />
            </label>
          </div>
          <label>
            优先科目
            <select
              value={form.focus}
              onChange={(e) => set({ ...form, focus: e.target.value as Skill | 'auto' })}
            >
              <option value="auto">自动平衡</option>
              {skills.map((k) => (
                <option key={k} value={k}>
                  {names[k]}
                </option>
              ))}
            </select>
          </label>
          <h2>模型增强</h2>
          <label className="checkbox">
            <input
              type="checkbox"
              disabled={!model && !form.cloud}
              checked={form.cloud}
              onChange={(e) => set({ ...form, cloud: e.target.checked })}
            />
            启用对话增强和深度反馈
          </label>
          <p className="muted">
            {model
              ? '已配置模型 · ' + model
              : '未检测到模型配置。在服务端 .env 配置 LLM_BASE_URL、LLM_MODEL 与密钥并重启后可选用。'}{' '}
            启用后，主动提问或请求精批时会向所配置的服务发送相关题目、作答文本、近期对话或学情摘要。录音不会发送给教练模型。
          </p>
          <button className="btn primary" disabled={busy}>
            <Save size={16} />
            保存设置
          </button>
        </form>
        <div className="stack">
          <section className="card panel stack">
            <h2>数据管理</h2>
            <p>
              当前服务使用一份个人档案。备份含作答、错题、词卡和对话，请妥善保存。浏览器草稿和录音不在备份内。
            </p>
            <button className="btn" onClick={backup}>
              <Download size={16} />
              导出学习档案
            </button>
            <input
              hidden
              ref={file}
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                if (e.target.files?.length) show('restore')
              }}
            />
            <button
              className="btn"
              onClick={() => {
                file.current!.value = ''
                file.current?.click()
              }}
            >
              <Upload size={16} />
              恢复备份
            </button>
            <button
              className="btn danger"
              onClick={() => {
                type('')
                show('reset')
              }}
            >
              <Trash2 size={16} />
              清空学习档案
            </button>
          </section>
          <section className="card panel stack">
            <h2>使用说明</h2>
            <p>
              练习为原创短练，未按官方难度校准。客观题反馈只反映本题组表现。写作和口语侧重练习建议，分数请以实际考试为准。
            </p>
            <a
              className="text"
              target="_blank"
              rel="noreferrer"
              href="https://www.ets.org/toefl/test-takers/ibt/scores/understand-scores.htm.html"
            >
              查看 TOEFL 官方评分说明 ↗
            </a>
          </section>
        </div>
      </div>
      {modal && (
        <Modal title={modal === 'restore' ? '从备份恢复？' : '清空学习档案？'} close={() => show('')}>
          <div className="stack">
            <p>
              这将覆盖当前个人档案并移除本浏览器的练习草稿。建议先导出备份。
              {modal === 'restore' ? '恢复后模型增强将关闭。' : '输入“清空学习档案”确认。'}
            </p>
            {modal === 'reset' && <input value={confirm} onChange={(e) => type(e.target.value)} />}
            <button className="btn" onClick={backup}>
              先导出当前档案
            </button>
            <button
              className="btn danger"
              disabled={busy || (modal === 'reset' && confirm !== '清空学习档案')}
              onClick={restore}
            >
              {modal === 'restore' ? '确认恢复' : '确认清空'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
