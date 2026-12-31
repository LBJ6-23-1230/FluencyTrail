import { accountStorage } from '../browser.ts'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CalendarDays, Flag, Timer, Compass } from 'lucide-react'
import { AudioText, useStudy } from './App.tsx'
import { diagnose, listPapers, flatten, grade, type Paper, type Submission, type Session } from './papers.ts'
import { letters } from './bank.ts'
import { tracks, subjects } from './courses.ts'
import './exam.css'
import { MyPapers } from './Import.tsx'
import { Original, Recording, Lookup } from './PaperMedia.tsx'
import { RevisionWeek } from './RevisionWeek.tsx'
const visit = (path: string) => {
  location.hash = '/' + path
}

function materialKey(p: Paper, section: number) {
  return 'yuhang.reference.' + p.id + '.' + section
}
function readMaterial(p: Paper, section: number) {
  try {
    return accountStorage.getItem(materialKey(p, section)) || ''
  } catch {
    return ''
  }
}
function Material({ paper, section }: { paper: Paper; section: number }) {
  const [saved, set] = useState(() => readMaterial(paper, section))
  const [text, edit] = useState(saved)
  const [open, toggle] = useState(false)
  const [error, warn] = useState(false)
  function save(value: string) {
    try {
      if (value) accountStorage.setItem(materialKey(paper, section), value)
      else accountStorage.removeItem(materialKey(paper, section))
      set(value)
      edit(value)
      warn(false)
      toggle(false)
    } catch {
      warn(true)
    }
  }
  return (
    <div className="stack">
      {saved ? <div className="passage">{saved}</div> : <p>{paper.blocks[section].body}</p>}
      {open ? (
        <>
          <small>
            请粘贴可自行使用的本部分题目和选项。材料仅存本浏览器，同卷复盘与重练共用，清理浏览器数据会丢失。不要粘贴答案。
          </small>
          <textarea
            aria-label="我的题面"
            maxLength={12000}
            rows={9}
            value={text}
            onChange={(e) => edit(e.target.value)}
          />
          <div className="row">
            <button className="light" disabled={!text.trim()} onClick={() => save(text.trim())}>
              保存题面
            </button>
            {saved && (
              <button
                onClick={() => {
                  if (confirm('从此浏览器移除本部分题面？')) save('')
                }}
              >
                移除题面
              </button>
            )}
            <button
              onClick={() => {
                edit(saved)
                toggle(false)
              }}
            >
              取消
            </button>
          </div>
          {error && <small>浏览器存储失败，请检查空间及权限。</small>}
        </>
      ) : (
        <button onClick={() => toggle(true)}>{saved ? '编辑本部分题面' : '粘贴自己的题面'}</button>
      )}
    </div>
  )
}
function Source({ paper }: { paper: Paper }) {
  if (!paper.source) return null
  return (
    <a className="source" href={'#/import/' + paper.id}>
      配对本地 PDF <ArrowRight size={14} />
    </a>
  )
}
export function PaperLink() {
  const { track, profile } = useStudy()
  return (
    <a className="exam-link" href={profile.active ? '#/exam' : '#/papers'}>
      <Timer />
      <div>
        <b>{profile.active ? '返回进行中的考试' : '真题与模考'}</b>
        <small>
          {profile.active
            ? '离开页面仍在计时'
            : listPapers(track).length - 1 + ' 套历年卷 · 原创全卷 · 错题复盘'}
        </small>
      </div>
      <ArrowRight />
    </a>
  )
}
export function Papers() {
  const { track, busy, profile, run } = useStudy()
  const [mock, ...papers] = listPapers(track)
  const [year, pick] = useState('')
  const years = [...new Set(papers.map((a) => a.id.slice(7, 11)))]
  async function start(paper: Paper) {
    if (
      !confirm(
        '开始「' +
          paper.title +
          '」？全程 ' +
          paper.minutes +
          ' 分钟，切换页面或关闭浏览器不会暂停计时。请在同一个浏览器完成。',
      )
    )
      return
    const state = await run('begin', { paper: paper.id })
    if (state) visit('exam')
  }
  return (
    <>
      {profile.active && <PaperLink />}
      <MyPapers start={start} />
      <section className="paper-feature">
        <span className="eyebrow">按题型编排 · 原创模拟</span>
        <h2>{mock.title}</h2>
        <p>{mock.topic}</p>
        <div className="row">
          <b>
            {flatten(mock).length} 题　 /　{mock.minutes} 分钟　 /　100 分制练习
          </b>
          <button className="primary" disabled={busy || !!profile.active} onClick={() => start(mock)}>
            开始模拟考试 <ArrowRight size={16} />
          </button>
        </div>
        <small>
          整卷统一倒计时，可跨部分作答。模拟材料为原创，篇幅适度精简。
          {mock.minutes !== 180 ? '听力使用合成朗读，练习分不换算成 710 分。' : ''}
          主观题交卷后对照参考表达自评。
        </small>
      </section>
      <section>
        <div className="row">
          <h2>历年真题 · {tracks[track]}</h2>
          <select aria-label="年份" value={year} onChange={(e) => pick(e.target.value)}>
            <option value="">全部年份</option>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </div>
        <p>
          选择「配对 PDF」把自己的原卷和音频导入语径。也可以只使用答题卡。BrushUP 参考答案非官方，请核对版本。
          {mock.minutes !== 180 ? ' 仅收录标注的第一套。' : ''}
        </p>
        {papers
          .filter((p) => p.id.includes(year))
          .map((p) => {
            const attempts = profile.papers?.filter((r) => r.paper === p.id) || []
            return (
              <div className="item paper-line" key={p.id}>
                <CalendarDays size={18} />
                <div>
                  <b>{p.title}</b>
                  <small>
                    写作 · {p.topic}　/　{p.minutes} 分钟
                  </small>
                  {attempts.length > 0 && <a href={'#/review/' + attempts[0].id}>最近一次复盘 →</a>}
                </div>
                <a className="light" href={'#/import/' + p.id}>
                  配对 PDF
                </a>
                <button className="light" disabled={busy || !!profile.active} onClick={() => start(p)}>
                  开始答题
                </button>
              </div>
            )
          })}
      </section>
      <History />
    </>
  )
}
type Draft = { answers: string[]; flagged: number[]; index: number }
function keyFor(a: Session) {
  return 'yuhang.paper.' + a.id
}
function readDraft(a: Session, total: number): Draft {
  try {
    const d = JSON.parse(accountStorage.getItem(keyFor(a)) || 'null')
    if (
      d &&
      Array.isArray(d.answers) &&
      d.answers.length === total &&
      d.answers.every((s: unknown) => typeof s === 'string') &&
      Number.isInteger(d.index) &&
      d.index >= 0 &&
      d.index < total &&
      Array.isArray(d.flagged)
    )
      return d
  } catch {}
  return { answers: Array(total).fill(''), flagged: [], index: 0 }
}
export function Exam() {
  const { track, profile } = useStudy()
  const active = profile.active
  const paper = listPapers(track, profile).find((a) => a.id === active?.paper)
  return active && paper ? <TimerView session={active} paper={paper} key={active.id} /> : <Papers />
}
type Row = ReturnType<typeof flatten>[number]
function Options({
  q,
  value,
  select,
  disabled,
}: {
  q: Row
  value: string
  select: (s: string) => void
  disabled: boolean
}) {
  return (
    <div className={'opt-grid ' + (q.options.every((s) => s.length === 1) ? 'compact-opts' : '')}>
      {q.options.map((option, j) => (
        <button
          key={j}
          disabled={disabled}
          aria-pressed={value === letters[j]}
          onClick={() => select(letters[j])}
        >
          {option === letters[j] ? option : letters[j] + '　' + option}
        </button>
      ))}
    </div>
  )
}
function TimerView({ session, paper }: { session: Session; paper: Paper }) {
  const { busy, run } = useStudy()
  const qs = flatten(paper),
    end = session.start + paper.minutes * 60000
  const [draft, set] = useState(() => readDraft(session, qs.length))
  const [failed, warn] = useState(false)
  const [now, tick] = useState(Date.now)
  const tried = useRef(false)
  const { answers, flagged, index } = draft
  const q = qs[index],
    block = paper.blocks[q.section],
    value = answers[index]
  const remaining = Math.max(0, Math.ceil((end - now) / 1000))
  const locked = busy || remaining === 0
  const done = answers.filter((s) => s.trim()).length
  function update(patch: Partial<Draft>) {
    if (Date.now() >= end || busy) return
    const next = { ...draft, ...patch }
    set(next)
    try {
      accountStorage.setItem(keyFor(session), JSON.stringify(next))
    } catch {
      warn(true)
    }
  }
  function mark() {
    update({ flagged: flagged.includes(index) ? flagged.filter((i) => i !== index) : [...flagged, index] })
  }
  function choose(text: string) {
    update({ answers: answers.map((a, i) => (i === index ? text : a)) })
  }
  async function finish(auto = false) {
    if (
      !auto &&
      remaining > 0 &&
      !confirm(
        '已完成 ' +
          done +
          ' / ' +
          qs.length +
          ' 项，剩余 ' +
          (qs.length - done) +
          ' 项。确认交卷？未答将按 0 分计入本卷。',
      )
    )
      return
    const next = await run('finish', { id: session.id, answers, flagged })
    if (next) {
      try {
        accountStorage.removeItem(keyFor(session))
      } catch {}
      visit('review/' + session.id)
    }
  }
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 500)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    if (!remaining && !busy && !tried.current) {
      tried.current = true
      void finish(true)
    }
  }, [remaining, busy])
  function jump(i: number) {
    update({ index: i })
    window.scrollTo(0, 0)
  }
  return (
    <>
      <section className="timer-head" id="paper-head">
        <div className="row">
          <b>{paper.title}</b>
          <span className={'clock ' + (remaining <= 300 ? 'bad' : '')}>
            <Timer size={18} />
            {[Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60]
              .map((x) => String(x).padStart(2, '0'))
              .join(':')}
          </span>
          <span>
            {done} / {qs.length} 已答
          </span>
          <button className="primary" disabled={busy} onClick={() => finish()}>
            {remaining ? '交卷' : '到时交卷'}
          </button>
        </div>
        <progress value={done} max={qs.length} />
        <small>
          {!remaining
            ? '时间已到，作答已锁定。如果提交失败请重试。'
            : failed
              ? '此浏览器无法保存草稿，离开页面会丢失答案。'
              : '此浏览器自动保存 · 关闭页面仍计时，到时锁定，在答题页自动交卷。'}
        </small>
      </section>
      {paper.local && <Recording paper={paper} />}
      <div className={'grid exercise' + (paper.local ? ' pdf-question' : '')}>
        <section className="reading" key={paper.local ? 'pdf' : q.section}>
          <div className="row">
            <h2>{block.name}</h2>
            <Source paper={paper} />
          </div>
          {paper.local ? (
            <Original paper={paper} index={index} />
          ) : block.audio ? (
            <>
              <p>先看选项，再听材料。本段可重播，交卷后显示原文。</p>
              <AudioText body={block.body} hideScript />
            </>
          ) : paper.source ? (
            <Material paper={paper} section={q.section} />
          ) : (
            <div className="passage">{block.body}</div>
          )}
        </section>
        <section className="stack">
          <div className="row">
            <b>
              题号 {q.label} · {q.points} 分
            </b>
            <button disabled={locked} className={flagged.includes(index) ? 'light' : ''} onClick={mark}>
              <Flag size={15} />
              {flagged.includes(index) ? '取消标记' : '标记'}
            </button>
          </div>
          <b>{q.title}</b>
          {q.options.length ? (
            <Options q={q} disabled={locked} value={value} select={choose} />
          ) : (
            <>
              <textarea
                aria-label="套卷作答"
                disabled={locked}
                rows={12}
                maxLength={3500}
                value={value}
                onChange={(e) => choose(e.target.value)}
                placeholder="在这里输入你的作答…"
              />
              <small>
                {value.match(/[a-z]+(?:['-][a-z]+)*/gi)?.length || 0} 个英文词 · {value.length} / 3500 字符
              </small>
            </>
          )}
          <div className="row">
            <button disabled={locked || index === 0} onClick={() => jump(index - 1)}>
              上一题
            </button>
            <button disabled={locked || !value} onClick={() => choose('')}>
              清空本题
            </button>
            {index < qs.length - 1 ? (
              <button className="primary" disabled={locked} onClick={() => jump(index + 1)}>
                下一题
              </button>
            ) : (
              <button className="primary" disabled={locked} onClick={() => finish()}>
                检查并交卷
              </button>
            )}
          </div>
        </section>
      </div>
      <section>
        <div className="row">
          <h2>答题卡</h2>
          <small>底色为已答 · 金点为标记</small>
          <button
            disabled={locked || done === qs.length}
            onClick={() => jump(answers.findIndex((s) => !s.trim()))}
          >
            定位漏答
          </button>
        </div>
        {paper.blocks.map((b, k) => (
          <div className="sheet-line" key={k}>
            <small>{b.name}</small>
            <div className="sheet-grid">
              {qs.map(
                (v, i) =>
                  v.section === k && (
                    <button
                      key={i}
                      aria-label={'跳至 ' + v.label}
                      aria-current={i === index}
                      className={
                        (answers[i].trim() ? 'filled ' : '') + (flagged.includes(i) ? 'flagged' : '')
                      }
                      disabled={locked}
                      onClick={() => jump(i)}
                    >
                      {v.label}
                    </button>
                  ),
              )}
            </div>
          </div>
        ))}
      </section>
    </>
  )
}
export function Analysis() {
  const { profile, track } = useStudy()
  const { weak, due } = diagnose(track, profile)
  return (
    <section>
      <div className="row">
        <h2>我的提分建议</h2>
        {!!due.length && <a href="#/retry">重练 {due.length} 道错题 →</a>}
      </div>
      <p>
        每套取最近一次，分析最近 5 套与 12
        组专项。只看已答题，排除已订正套卷题。主观自评低于七成纳入提醒。先练累计失分权重较高的考点。
      </p>
      {weak.length ? (
        weak.map((a, i) => (
          <article key={i}>
            <div className="row">
              <b>
                {i + 1}　{subjects[a.skill]}
                {subjects[a.skill] === a.tag ? '' : ' · ' + a.tag}
              </b>
              <span>
                {a.total} 题中 {a.lost} 题需巩固
              </span>
            </div>
            <small>
              {a.ids.slice(0, 3).join('、')}
              {a.total < 3 ? ' · 样本较少，先补练验证' : ''}
            </small>
            <p>{a.plan}</p>
            <a href={'#/practice/' + a.l.id}>
              {a.l.minutes} 分钟 · {a.l.title} →
            </a>
          </article>
        ))
      ) : (
        <p>
          {profile.results.length || profile.papers?.length
            ? '目前没有已判定的薄弱项。复查漏答，补全主观题自评，或换一套验证。'
            : '先完成一组阅读或一套试卷，这里会列出具体错题和下一组练习。'}
        </p>
      )}
    </section>
  )
}
export function History() {
  const { profile, track } = useStudy()
  const { sessions } = diagnose(track, profile)
  if (!sessions.length) return null
  return (
    <section>
      <h2>套卷档案 · {sessions.length}</h2>
      {sessions.map(({ r, paper, g }) => (
        <a className="item" key={r.id} href={'#/review/' + r.id}>
          <div>
            <b>{paper.title}</b>
            <small>
              {r.day} · {Math.ceil(r.seconds / 60)} 分钟 · 答对 {g.correct}/{g.obj.length} · 漏答 {g.missing}{' '}
              项
            </small>
          </div>
          <span>{g.total === null ? '客观 ' + g.raw + ' / ' + g.max : '练习 ' + g.total + ' / 100'}　→</span>
        </a>
      ))}
    </section>
  )
}
function Tutor({ r, i, paper }: { r: Submission; i: number; paper: Paper }) {
  const { run, busy, model } = useStudy()
  const q = flatten(paper)[i]
  const [material, set] = useState(
    paper.local
      ? paper.local.evidence?.[i] || ''
      : paper.source
        ? readMaterial(paper, q.section)
        : paper.blocks[q.section].body,
  )
  if (!model && !r.explanations?.[i]) return null
  return (
    <details>
      <summary>模型精讲{r.explanations?.[i] ? ' · 已保存' : ''}</summary>
      {r.explanations?.[i] && <p>{r.explanations[i]}</p>}
      {model && (
        <>
          <p>
            仅填写你可以分享的原文、题干和选项。会把框内材料、本题作答及参考答案发给 {model}，结果供复习参考。
          </p>
          <textarea
            maxLength={12000}
            rows={4}
            placeholder="粘贴原文段落、题干与选项"
            value={material}
            onChange={(e) => set(e.target.value)}
          />
          <button
            disabled={busy || !material.trim()}
            onClick={() => {
              if (confirm('确认将上述内容发送给 ' + model + '？'))
                void run('explain', { id: r.id, index: i, material, consent: true })
            }}
          >
            发送并生成精讲
          </button>
        </>
      )}
    </details>
  )
}
function renderOption(q: Row, answer: string) {
  if (!answer) return '未作答'
  const body = q.options[letters.indexOf(answer)]
  return body && body !== answer ? answer + ' · ' + body : answer
}
export function PaperReview({ id }: { id: string }) {
  const { profile, track } = useStudy()
  const r = profile.papers?.find((r) => r.id === id)
  const paper = listPapers(track, profile).find((p) => p.id === r?.paper)
  if (!r || !paper) return <Papers />
  return <ReviewBody paper={paper} r={r} />
}
function ReviewBody({ paper, r }: { paper: Paper; r: Submission }) {
  const { busy, run } = useStudy()
  const [filter, set] = useState('all'),
    [section, pick] = useState(-1)
  const [notes, edit] = useState(r.notes),
    [saved, ack] = useState(false)
  const [marks, score] = useState<Record<string, number>>(r.marks)
  const g = grade(paper, r)
  const gradeNow = grade(paper, { ...r, marks })
  const display = g.rows.filter(
    (q) =>
      (q.section === section || section === -1) &&
      (filter === 'all' ||
        (filter === 'wrong'
          ? g.wrong.includes(q)
          : filter === 'empty'
            ? !q.value
            : filter === 'flag'
              ? r.flagged.includes(q.i)
              : !q.objective)),
  )
  const rows = g.rows.filter((q) => !q.objective)
  return (
    <>
      <div className="row">
        <a href="#/papers">← 真题与模考</a>
        <Source paper={paper} />
      </div>
      <section className="paper-feature">
        <div className="row">
          <h2>{paper.title}</h2>
          <small>
            {r.day} · {Math.floor(r.seconds / 60)} 分 {r.seconds % 60} 秒
          </small>
        </div>
        <div className="figures">
          {[
            ['客观得分', g.raw + ' / ' + g.max],
            ['客观答对', g.correct + ' / ' + g.obj.length],
            ['漏答', g.missing + ' 项'],
            ['练习总分', g.total === null ? '待自评' : g.total + ' / 100'],
          ].map(([a, b]) => (
            <div key={a}>
              <small>{a}</small>
              <b>{b}</b>
            </div>
          ))}
        </div>
        <small>
          未答按零分，主观题以自评计入。本卷为练习分，结果不折算成官方成绩。
          {paper.source ? '第三方参考键按整理版题序排列，核对时请参考手头原卷。' : ''}
        </small>
        <div className="row">
          <a href="#/retry">套卷错题重练 →</a>
          <a href="#/report">查看提分建议 →</a>
        </div>
      </section>
      <RevisionWeek paper={paper} r={r} />
      <Analysis />
      {paper.local && <Recording paper={paper} />}
      <section className="stack">
        <h2>主观自评与复盘</h2>
        <small>
          先在下方「主观题」对照参考表达。翻译检查信息完整、表达准确与通顺，写作检查任务覆盖、组织与语言。可按
          0.5 分递增。
        </small>
        <div className="marks">
          {rows.map((q) => (
            <label key={q.i}>
              {q.title} / {q.points} 分
              <input
                aria-label={'自评 ' + q.label}
                type="number"
                min={0}
                max={q.points}
                step={0.5}
                disabled={busy || !q.value}
                placeholder={q.value ? '待评' : '未答'}
                value={marks[q.i] ?? ''}
                onChange={(e) => {
                  const next = { ...marks }
                  if (e.target.value === '') delete next[q.i]
                  else next[q.i] = Number(e.target.value)
                  score(next)
                  ack(false)
                }}
              />
            </label>
          ))}
        </div>
        <textarea
          rows={3}
          disabled={busy}
          maxLength={5000}
          value={notes}
          onChange={(e) => {
            edit(e.target.value)
            ack(false)
          }}
          placeholder="记录本卷失分原因和下次时间分配…"
        />
        <div className="row">
          <small>自评后预览　{gradeNow.total === null ? '尚有待评项' : gradeNow.total + ' / 100'}</small>
          <button
            className="primary"
            disabled={busy}
            onClick={async () => {
              if (await run('evaluate', { id: r.id, notes, marks })) ack(true)
            }}
          >
            {saved ? '已保存' : '保存自评和笔记'}
          </button>
        </div>
      </section>
      <section>
        <div className="row">
          <h2>逐题复盘</h2>
          <select aria-label="复盘范围" value={filter} onChange={(e) => set(e.target.value)}>
            <option value="all">全部题目</option>
            <option value="wrong">待订正</option>
            <option value="empty">漏答</option>
            <option value="flag">标记题</option>
            <option value="written">主观题</option>
          </select>
          <select aria-label="试卷部分" value={section} onChange={(e) => pick(Number(e.target.value))}>
            <option value={-1}>全部部分</option>
            {paper.blocks.map((b, i) => (
              <option value={i} key={i}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        {!display.length && <p>该范围暂无题目。</p>}
        {paper.blocks.map((b, j) => {
          const included = display.filter((q) => q.section === j)
          if (!included.length) return null
          const sub = g.rows.filter((q) => q.section === j)
          return (
            <div key={j} className="review-block">
              <div className="row">
                <h3>{b.name}</h3>
                <b>
                  {sub.some((q) => q.earned === undefined)
                    ? '待评'
                    : sub.reduce((s, q) => s + (q.earned || 0), 0)}{' '}
                  / {sub.reduce((s, q) => s + q.points, 0)} 分
                </b>
              </div>
              {paper.local ? null : paper.source ? (
                <>
                  <Source paper={paper} />
                  <details>
                    <summary>本地题面</summary>
                    <Material paper={paper} section={j} />
                  </details>
                </>
              ) : (
                <details>
                  <summary>{b.audio ? '听力原文' : '题目材料'}</summary>
                  <p>{b.body}</p>
                </details>
              )}
              {included.map((q) => (
                <article key={q.i}>
                  <b>
                    {q.label}　{q.title} {r.flagged.includes(q.i) ? ' ⚑' : ''}
                  </b>
                  <small>
                    {q.tag} · {q.points} 分 {r.fixed.includes(q.i) ? '· 已订正' : ''}
                  </small>
                  <p className={!q.value || (q.objective && !q.correct) ? 'bad' : 'good'}>
                    我的答案　{renderOption(q, q.value)}
                  </p>
                  <p>
                    <b>
                      {q.objective ? '参考答案' : '参考表达'}　{renderOption(q, q.answer)}
                    </b>
                  </p>
                  <p>
                    {paper.source
                      ? '复盘提示'
                      : paper.local && !paper.local.explained?.[q.i]
                        ? '解题思路'
                        : '解析'}
                    　{q.why}
                  </p>
                  {paper.local?.evidence?.[q.i] && (
                    <p className="evidence">
                      <b>原文定位线索 · 请对照 PDF 核实</b>
                      <br />
                      {paper.local.evidence[q.i]}
                    </p>
                  )}
                  {paper.local && q.objective && (
                    <small>
                      {!q.value
                        ? '漏答，重看第 ' + paper.local.positions[q.i] + ' 页后单独计时补做。'
                        : q.correct
                          ? '答对了。尝试遮住选项复述依据。'
                          : '本题失 ' +
                            q.points +
                            ' 分。对比 ' +
                            q.value +
                            ' 和 ' +
                            q.answer +
                            ' 两项，检查「' +
                            q.tag +
                            '」的判断依据，再到错题队列重练。'}
                    </small>
                  )}
                  {paper.local && <Lookup paper={paper} index={q.i} />}
                  <Tutor r={r} i={q.i} paper={paper} />
                </article>
              ))}
            </div>
          )
        })}
      </section>
    </>
  )
}
export function Retry() {
  const { track, profile, busy, run } = useStudy()
  const { due } = diagnose(track, profile)
  const [idx, change] = useState(0)
  if (!due.length)
    return (
      <section>
        <h2>套卷错题已清空</h2>
        <p>每套以最后一次提交为准。未答题请在原卷复盘中查看。</p>
        <a href="#/papers">回到套卷档案 →</a>
      </section>
    )
  const { r, q, paper } = due[idx % due.length]
  const b = paper.blocks[q.section]
  return (
    <section className="stack">
      <div className="row">
        <h2>套卷订正 · 剩余 {due.length} 题</h2>
        <button disabled={busy} onClick={() => change(idx + 1)}>
          换一题
        </button>
      </div>
      <small>
        {paper.title} · {q.label} · {q.tag}　答对后移出，原始得分保留。
      </small>
      <Source paper={paper} />
      {paper.local ? (
        <>
          <Recording key={paper.id} paper={paper} />
          <Original paper={paper} index={q.i} />
        </>
      ) : paper.source ? (
        <Material key={paper.id + q.section} paper={paper} section={q.section} />
      ) : b.audio ? (
        <AudioText body={b.body} />
      ) : (
        <div className="passage">{b.body}</div>
      )}
      <b>{q.title}</b>
      <Options
        disabled={busy}
        q={q}
        value=""
        select={(v) => void run('correct', { id: r.id, index: q.i, answer: v })}
      />
      <a href={'#/review/' + r.id}>查看原卷复盘 →</a>
    </section>
  )
}
export function Mistakes() {
  const { track, profile } = useStudy()
  const { due } = diagnose(track, profile)
  return due.length ? (
    <a href="#/retry" className="exam-link">
      <Compass />
      套卷错题 · {due.length} 题 <ArrowRight />
    </a>
  ) : null
}
