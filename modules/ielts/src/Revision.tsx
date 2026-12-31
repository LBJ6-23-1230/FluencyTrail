import { useEffect, useState, useRef } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Plus, RefreshCw, Trash2 } from 'lucide-react'
import type { Mistake, Word } from '../shared/types.ts'
import { dailyLog, names } from '../shared/common.ts'
import { plan } from '../shared/plan.ts'
import { Badge, Empty, go, Modal, Progress, Pronounce, Title, TutorTip, pct, usePace } from './ui.tsx'

export function WordModal({ initial, close }: { initial: Word | string; close: () => void }) {
  const { vocabulary, state, run, busy, notify } = usePace()
  const match = (w: string) => vocabulary.find((v) => v.word.toLowerCase() === w.toLowerCase().trim())
  const [form, set] = useState<Word>(
    typeof initial === 'string'
      ? (match(initial) ?? { word: initial, example: '', meaning: '', topic: '自选词' })
      : initial,
  )
  const exists = state.cards.find((c) => c.word.toLowerCase() === form.word.trim().toLowerCase())
  return (
    <Modal title="添加到词汇本" close={close}>
      <form
        className="form"
        onSubmit={async (e) => {
          e.preventDefault()
          if (await run('addCard', form)) {
            notify('已加入词汇本，今天可以复习。')
            close()
          }
        }}
      >
        <label>
          单词或短语
          <input
            required
            autoFocus
            maxLength={80}
            value={form.word}
            onChange={(e) => set(match(e.target.value) ?? { ...form, word: e.target.value })}
          />
        </label>
        <label>
          释义
          <input
            required
            placeholder="用自己的话解释这个词"
            maxLength={240}
            value={form.meaning}
            onChange={(e) => set({ ...form, meaning: e.target.value })}
          />
        </label>
        <label>
          例句（选填）
          <textarea
            maxLength={600}
            rows={3}
            value={form.example}
            onChange={(e) => set({ ...form, example: e.target.value })}
          />
        </label>
        <label>
          主题
          <input
            required
            maxLength={80}
            value={form.topic}
            onChange={(e) => set({ ...form, topic: e.target.value })}
          />
        </label>
        <button className="btn primary" disabled={busy || !!exists}>
          {exists ? '已在词本中' : '加入词汇本'}
        </button>
      </form>
    </Modal>
  )
}
export function Cards({ study }: { study: boolean }) {
  const { state: s, vocabulary, add, run, busy, today, ask } = usePace()
  const [tab, view] = useState(s.cards.length ? '我的词本' : '精选词库'),
    [q, search] = useState(''),
    [topic, pick] = useState('')
  const [item, set] = useState<Word | null>(null)
  const due = s.cards.filter((c) => c.due <= today)
  if (study) return <Session />
  const rows = tab === '我的词本' ? s.cards : tab === '今日待复习' ? due : vocabulary
  const topics = Array.from(new Set(rows.map((w) => w.topic)))
  const filtered = rows.filter(
    (w) =>
      (!topic || w.topic === topic) &&
      (w.word + ' ' + w.meaning).toLowerCase().includes(q.toLowerCase().trim()),
  )
  return (
    <div className="stack">
      <Title
        title="间隔复习"
        sub={
          '已收藏 ' +
          s.cards.length +
          ' 个词 · 今日到期 ' +
          due.length +
          ' 个 · 已复习 ' +
          dailyLog(s, today).cards +
          ' 次'
        }
      >
        <button className="btn" onClick={() => add()}>
          <Plus size={17} />
          添加单词
        </button>
        <button className="btn primary" onClick={() => go('cards/study')}>
          开始复习
          <ArrowRight size={16} />
        </button>
      </Title>
      <div className="between wrap">
        <div className="tabs">
          {['我的词本', '今日待复习', '精选词库'].map((t) => (
            <button
              key={t}
              aria-pressed={tab === t}
              onClick={() => {
                view(t)
                pick('')
                search('')
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="filters row">
          <input placeholder="查找单词或释义" value={q} onChange={(e) => search(e.target.value)} />
          <select aria-label="按主题筛选" value={topic} onChange={(e) => pick(e.target.value)}>
            <option value="">全部主题</option>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      <TutorTip text="复习时优先展示到期的词，再从精选词库补充新词。记得越牢，下次复习的间隔就越长。" />
      {!filtered.length && (
        <Empty
          title={q ? '没有匹配的单词' : tab === '今日待复习' ? '今天的到期词已复习完' : '这里还没有词'}
          sub="去精选词库看看，或在阅读时选中生词加入词本。"
        />
      )}
      <div className="word-grid">
        {filtered.map((w) => {
          const card = s.cards.find((c) => c.word.toLowerCase() === w.word.toLowerCase())
          return (
            <article key={w.word} className="card panel word-card">
              <div className="between">
                <div className="row">
                  <h2>{w.word}</h2>
                  <Pronounce text={w.word} />
                </div>
                <small>{w.topic}</small>
              </div>
              <b>{w.meaning}</b>
              <p>{w.example}</p>
              <div className="between">
                <button className="text" onClick={() => ask('解释 ' + w.word)}>
                  问教练
                </button>
                {card ? (
                  <div className="row">
                    <small>{card.due <= today ? '今日到期' : '下次 ' + card.due}</small>
                    <button className="icon" aria-label="移出词本" onClick={() => set(w)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  <button className="text" onClick={() => add(w)}>
                    <Plus size={15} />
                    加入词本
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>
      {item && (
        <Modal title="移出词本" close={() => set(null)}>
          <p>确定移除 {item.word} 及这张卡的复习进度吗？</p>
          <button
            className="btn danger"
            disabled={busy}
            onClick={async () => {
              if (
                await run(
                  'deleteCard',
                  s.cards.find((c) => c.word.toLowerCase() === item.word.toLowerCase())?.word,
                )
              )
                set(null)
            }}
          >
            确认移除
          </button>
        </Modal>
      )}
    </div>
  )
}
function Session() {
  const { state: s, run, busy, today, vocabulary, lessons } = usePace()
  const getBatch = () => {
    const due = s.cards.filter((c) => c.due <= today).sort((a, b) => a.due.localeCompare(b.due))
    const fresh = vocabulary.filter(
      (w) => !s.cards.some((c) => c.word.toLowerCase() === w.word.toLowerCase()),
    )
    const limit = plan(s, today, lessons).find((t) => t.skill === 'cards')?.minutes ?? 5
    const suggested = Math.min(limit, 10)
    const remaining = suggested - dailyLog(s, today).cards
    const early = s.cards.filter((c) => c.due > today).sort((a, b) => a.due.localeCompare(b.due))
    return [...due, ...fresh, ...(remaining > 0 ? early : [])].slice(0, remaining > 0 ? remaining : suggested)
  }
  const [batch, reset] = useState(getBatch)
  const [idx, set] = useState(0),
    [show, flip] = useState(false),
    [hits, count] = useState(0)
  const start = useRef(Date.now())
  useEffect(() => {
    start.current = Date.now()
  }, [idx, batch])
  const w = batch[idx]
  if (!w)
    return (
      <div className="empty card stack">
        <Check size={35} />
        <h2>{idx ? '完成一轮复习' : '暂时没有到期词或新词'}</h2>
        <p>
          本轮复习 {idx} 个词，其中 {hits} 个选了记得或熟练。需要加强的词会提前出现。
        </p>
        <div className="row">
          <button className="btn" onClick={() => go('cards')}>
            回到词本
          </button>
          {!!getBatch().length && (
            <button
              className="btn primary"
              onClick={() => {
                reset(getBatch())
                set(0)
                count(0)
                flip(false)
              }}
            >
              再来一轮
            </button>
          )}
        </div>
      </div>
    )
  const grade = async (g: string) => {
    if (
      await run('rateCard', {
        word: w,
        grade: g,
        seconds: Math.min(300, Math.round((Date.now() - start.current) / 1000)),
      })
    ) {
      if (g === 'good' || g === 'easy') count(hits + 1)
      flip(false)
      set(idx + 1)
    }
  }
  return (
    <section className="deck stack">
      <div className="between">
        <button className="text" onClick={() => go('cards')}>
          <ArrowLeft size={16} />
          返回词本
        </button>
        <span>
          {idx + 1} / {batch.length}
        </span>
      </div>
      <Progress value={pct(idx, batch.length)} />
      <div className="card flash">
        <span className="count">
          {w.topic}
          {'due' in w && String(w.due) > today ? ' · 提前复习' : ''}
        </span>
        <h1>
          {w.word} <Pronounce text={w.word} />
        </h1>
        {show ? (
          <>
            <h2>{w.meaning}</h2>
            <p>{w.example}</p>
          </>
        ) : (
          <p className="muted">先在脑中回忆释义，试着说一个例句。</p>
        )}
      </div>
      {show ? (
        <div className="grades">
          {[
            ['again', '忘了', '今天再看'],
            ['hard', '模糊', '明天再看'],
            ['good', '记得', '正常间隔'],
            ['easy', '熟练', '延长间隔'],
          ].map(([g, label, hint]) => (
            <button className="card" key={g} disabled={busy} onClick={() => grade(g)}>
              {label}
              <small>{hint}</small>
            </button>
          ))}
        </div>
      ) : (
        <button className="btn primary" onClick={() => flip(true)}>
          查看释义
        </button>
      )}
    </section>
  )
}

export function Errors() {
  const { state: s, lessons, today, ask } = usePace()
  const [tab, pick] = useState('待巩固'),
    [tag, filter] = useState('')
  const rows = s.errors
    .filter((e) => (tab === '已掌握' ? e.stage === 3 : e.stage !== 3 && (tab === '待巩固' || e.due <= today)))
    .sort((a, b) => a.due.localeCompare(b.due))
  const type = (e: Mistake) => lessons.find((l) => l.id === e.lessonId)?.questions?.[e.index].tag
  const tags = Array.from(new Set(rows.map(type)))
  const items = rows.filter((e) => !tag || type(e) === tag)
  return (
    <div className="stack">
      <Title
        title="错题回顾"
        sub={
          '收录 ' +
          s.errors.length +
          ' 道题 · ' +
          s.errors.filter((e) => e.due <= today && e.stage < 3).length +
          ' 道今日到期'
        }
      >
        <button className="btn" onClick={() => ask('复盘最近错题')}>
          让教练分析
        </button>
      </Title>
      <div className="between wrap">
        <div className="tabs">
          {['待巩固', '今日到期', '已掌握'].map((t) => (
            <button
              key={t}
              aria-pressed={tab === t}
              onClick={() => {
                pick(t)
                filter('')
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <select aria-label="按错因筛选" value={tag} onChange={(e) => filter(e.target.value)}>
          <option value="">全部考点</option>
          {tags.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <TutorTip text="做错后，次日开始复习。按期答对三次即可掌握，间隔依次为 1、3、7 天。提前重练不会跳过间隔。" />
      {items.map((e) => (
        <ErrorRow key={e.lessonId + e.index} error={e} />
      ))}
      {!items.length && (
        <Empty
          title={s.errors.length ? '这里暂时没有错题' : '还没有错题'}
          sub="听力和阅读提交后，答错或漏答的题目会自动收录在这里。"
          to="library"
        />
      )}
    </div>
  )
}
function ErrorRow({ error: e }: { error: Mistake }) {
  const { lessons, state: s, run, busy, notify, today } = usePace()
  const lesson = lessons.find((l) => l.id === e.lessonId)!
  const q = lesson.questions![e.index]
  const [open, show] = useState(false),
    [note, set] = useState(e.note)
  const answer = s.attempts
    .find((a) => a.lessonId === lesson.id && a.marks.some((m) => m.index === e.index && !m.correct))
    ?.marks.find((m) => m.index === e.index)
  return (
    <article className="card panel stack">
      <div className="between wrap">
        <div className="row">
          <Badge skill={lesson.skill} />
          <div>
            <h3>
              {lesson.title} · 第 {e.index + 1} 题
            </h3>
            <small>
              {names[lesson.skill]} · {q.tag} · 错 {e.misses} 次
            </small>
          </div>
        </div>
        <small>
          {e.stage === 3 ? '已掌握' : (e.due <= today ? '已到期' : e.due + ' 复习') + ' · ' + e.stage + '/3'}
        </small>
      </div>
      <b>{q.text}</b>
      <div className="between">
        <button className="text" onClick={() => show(!open)}>
          {open ? '收起' : '解析与笔记'}
          <ChevronDown size={15} />
        </button>
        <button className="btn soft small" onClick={() => go('retry/' + lesson.id + '/' + e.index)}>
          <RefreshCw size={15} />
          重做此题
        </button>
      </div>
      {open && (
        <div className="stack inset">
          <div>上次错答　{answer?.value || '未作答'}</div>
          <div>
            参考答案　<b>{q.answer[0]}</b>
          </div>
          <p>“{q.evidence}”</p>
          <p>{q.why}</p>
          <textarea
            aria-label="错题笔记"
            rows={3}
            value={note}
            maxLength={600}
            placeholder="写下当时怎么想的，下次要检查什么…"
            onChange={(ev) => set(ev.target.value)}
          />
          <button
            className="btn"
            disabled={busy}
            onClick={async () => {
              if (await run('errorNote', { ...e, note })) notify('笔记已保存。')
            }}
          >
            保存笔记
          </button>
        </div>
      )}
    </article>
  )
}
