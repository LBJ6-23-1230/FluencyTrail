import { useEffect, useState, useRef } from 'react'
import { FileText, Headphones, ListChecks, Upload, CheckCircle2, ArrowRight } from 'lucide-react'
import { useStudy } from './App.tsx'
import { Viewer } from './PaperMedia.tsx'
import { tracks } from './courses.ts'
import { flatten, listPapers, type Paper } from './papers.ts'
import { letters } from './bank.ts'
import { inspect } from './pdf.ts'
import { recognize, type Entry, type InputPaper } from './recognition.ts'
import './import.css'
const mb = 1024 * 1024
export function MyPapers({ start }: { start: (p: Paper) => void }) {
  const { profile, track, busy, run } = useStudy()
  return (
    <section className="stack imported">
      <div className="row">
        <h2>我的真题 · {tracks[track]}</h2>
        <a className="primary" href="#/import">
          <Upload size={16} />
          导入真题
        </a>
      </div>
      {!profile.imports?.length && (
        <small>上传试卷 PDF、答案和听力音频。在这里看原卷、做题、核分和安排复习，全程留在语径。</small>
      )}
      {profile.imports?.map((p) => {
        const last = profile.papers?.find((r) => r.paper === p.id)
        return (
          <div className="item" key={p.id}>
            <div>
              <b>{p.title}</b>
              <small>
                {p.local.pages} 页 · {flatten(p).length} 题 · {p.minutes} 分钟　
                {p.local.audio.length ? p.local.audio.length + ' 条音轨' : ''}
              </small>
            </div>
            <div className="row">
              {last ? (
                <a href={'#/review/' + last.id}>最近复盘</a>
              ) : (
                <button
                  disabled={busy || profile.active?.paper === p.id}
                  onClick={() => {
                    if (confirm('删除「' + p.title + '」及本机保存的原卷、答案和音频？'))
                      void run('remove-import', { id: p.id })
                  }}
                >
                  移除
                </button>
              )}
              <button className="light" disabled={busy || !!profile.active} onClick={() => start(p)}>
                {last ? '再次练习' : '整卷练习'}
              </button>
            </div>
          </div>
        )
      })}
    </section>
  )
}
export function ImportPaper({ id }: { id?: string }) {
  const { track, run, busy } = useStudy()
  const [template, ...presets] = listPapers(track)
  const qs = flatten(template)
  const [source, choose] = useState(presets.find((p) => p.id === id)?.id || '')
  const [name, rename] = useState(presets.find((p) => p.id === id)?.title || '')
  const [file, pdf] = useState<File>(),
    [answers, key] = useState<File>(),
    [audio, sounds] = useState<File[]>([])
  const [pasted, paste] = useState(''),
    [mode, method] = useState('auto')
  const [draft, set] = useState<InputPaper>(),
    [text, saveText] = useState('')
  const [message, tell] = useState(''),
    [error, warn] = useState(''),
    [progress, working] = useState('')
  const [current, pick] = useState(0),
    [solutions, view] = useState(false),
    [confirmed, check] = useState(false)
  const stop = useRef<AbortController | null>(null)
  useEffect(() => () => stop.current?.abort(), [])
  const answerPDF = answers?.name.toLowerCase().endsWith('.pdf')
  const total = qs.filter((q) => q.options.length).length
  async function scan() {
    if (!file) return
    warn('')
    tell('')
    check(false)
    const controller = new AbortController()
    stop.current = controller
    try {
      if (file.size > 45 * mb || (answers && answers.size > 45 * mb)) throw Error('每份 PDF 最大 45 MB。')
      if (
        audio.length > 25 ||
        audio.some((a) => a.size > 100 * mb) ||
        [file, ...audio].reduce((s, f) => s + f.size, answers?.size || 0) > 160 * mb
      )
        throw Error('最多 25 条音轨，每条不超过 100 MB，全部文件合计不超过 160 MB。')
      working('正在本机打开试卷…')
      const exam = await inspect(file, mode, (v) => working('试卷 · ' + v), controller.signal)
      let raw: string[] = [],
        count = exam.scanned.length
      if (answers && answerPDF) {
        working('正在打开答案…')
        const a = await inspect(answers, mode, (v) => working('答案 · ' + v), controller.signal)
        raw = a.pages
        count += a.scanned.length
      } else if (answers) {
        if (answers.size > 512000) throw Error('文本答案请控制在 500 KB 内。')
        raw = [await answers.text()]
      }
      controller.signal.throwIfAborted()
      const all = answerPDF ? raw : [raw.join('\n') + '\n' + pasted]
      if (all.join('\n').length > 200000 && !answerPDF) throw Error('答案文本超过 20 万字符。')
      const d = recognize(
        track,
        exam.pages,
        all,
        name.trim() || file.name.replace(/\.pdf$/i, '').slice(0, 110),
        source,
      )
      if (!answerPDF) d.solutionPages = 0
      saveText(answerPDF ? '' : all.join('\n').trim())
      set(d)
      view(false)
      pick(0)
      tell(
        '已处理 ' +
          exam.pages.length +
          ' 页试卷，' +
          count +
          ' 页使用 OCR。' +
          (d.keyFrom ? '已选用「' + d.keyFrom + '」补全未识别的答案，请核对版本。' : ''),
      )
      window.scrollTo(0, 0)
    } catch (e) {
      if (!controller.signal.aborted)
        warn(
          (e instanceof Error ? e.message : '识别失败。') +
            ' 如 OCR 不可用，可改选「只提取文字」后按原页校对。',
        )
    } finally {
      working('')
    }
  }
  async function save() {
    if (!draft || !file || !confirmed || missing.length) return
    const data = new FormData()
    data.set('paper', file)
    data.set('draft', JSON.stringify(draft))
    if (answers && answerPDF) data.set('solution', answers)
    if (text) data.set('solutionText', text)
    audio.forEach((f) => data.append('audio', f))
    const next = await run('import', data)
    if (next) location.hash = '/papers'
  }
  const missing =
    draft?.entries.flatMap((v, i) => (v.conflict || (v.options.length && !v.answer) ? [i] : [])) || []
  function patch(v: Partial<Entry>) {
    if (!draft) return
    set({ ...draft, entries: draft.entries.map((entry, i) => (i === current ? { ...entry, ...v } : entry)) })
    check(false)
  }
  if (!draft || !file)
    return (
      <>
        <div className="row">
          <a href="#/papers">← 真题与模考</a>
          <small>第 1 步　添加资料</small>
        </div>
        <section className="stack upload-box">
          <div>
            <span className="eyebrow">
              {tracks[track]} · {qs.length} 题 · {template.minutes} 分钟
            </span>
            <h2>把真题放进语径</h2>
            <small>
              选择一套标准试卷。题型和分值按当前方向生成，选择其他方向请先切换顶部标签。识别在本机完成。
            </small>
          </div>
          <fieldset className="stack" disabled={busy || !!progress}>
            <label>
              试卷名称
              <input
                type="text"
                maxLength={110}
                placeholder="默认使用文件名"
                value={name}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
            <div className="file-grid">
              <label>
                <span>
                  <FileText size={18} />
                  试卷 PDF · 必选
                </span>
                <input
                  type="file"
                  aria-label="试卷 PDF"
                  accept=".pdf,application/pdf"
                  onChange={(e) => pdf(e.target.files?.[0])}
                />
                <small>{file ? file.name : '只含试题的原卷，支持扫描版。'}</small>
              </label>
              <label>
                <span>
                  <ListChecks size={18} />
                  答案与解析
                </span>
                <input
                  type="file"
                  aria-label="答案文件"
                  accept=".pdf,.txt,.csv,.md"
                  onChange={(e) => key(e.target.files?.[0])}
                />
                <small>{answers ? answers.name : 'PDF 或 UTF-8 文本，也可在下方粘贴答案。'}</small>
              </label>
              <label>
                <span>
                  <Headphones size={18} />
                  听力音频
                </span>
                <input
                  type="file"
                  multiple
                  aria-label="听力音频"
                  accept=".mp3,.m4a,.wav,.ogg,.aac,.flac,.webm"
                  onChange={(e) =>
                    sounds(
                      Array.from(e.target.files || []).sort((a, b) =>
                        a.name.localeCompare(b.name, 'zh', { numeric: true }),
                      ),
                    )
                  }
                />
                <small>
                  {audio.length ? audio.map((a) => a.name).join('、') : '可多选，按文件名排序，推荐 MP3。'}
                </small>
              </label>
            </div>
            <div className="settings-line">
              <label>
                参考答案来源
                <select value={source} onChange={(e) => choose(e.target.value)}>
                  <option value="">仅使用我的答案</option>
                  {presets.map((p) => (
                    <option value={p.id} key={p.id}>
                      {p.title} · 补空
                    </option>
                  ))}
                </select>
              </label>
              <label>
                文字识别
                <select aria-label="文字识别" value={mode} onChange={(e) => method(e.target.value)}>
                  <option value="auto">自动识别扫描页</option>
                  <option value="text">只提取文字</option>
                  <option value="force">全部使用 OCR</option>
                </select>
              </label>
            </div>
            {!answerPDF && (
              <label>
                粘贴答案或补充解析
                <textarea
                  aria-label="粘贴答案"
                  rows={4}
                  maxLength={160000}
                  value={pasted}
                  onChange={(e) => paste(e.target.value)}
                  placeholder={'1. A 解析：关键在转折后的信息。\n2. C\n3-5 BDA'}
                />
              </label>
            )}
            <small>
              每份 PDF 不超过 45 MB、100 页。音频单个不超过 100 MB，合计文件不超过 160
              MB。扫描页识别较慢，请保持页面打开。答案可用题号加字母，或按题序粘贴完整的 {total}{' '}
              个字母。未提供答案可在下一步手动补齐。
            </small>
          </fieldset>
          {error && (
            <p role="alert" className="bad">
              {error}
            </p>
          )}
          {progress ? (
            <div className="row">
              <span role="status">{progress}</span>
              <button onClick={() => stop.current?.abort()}>取消识别</button>
            </div>
          ) : (
            <button disabled={!file || busy} className="primary" onClick={scan}>
              识别并生成试卷 <ArrowRight size={16} />
            </button>
          )}
        </section>
      </>
    )
  const e = draft.entries[current],
    q = qs[current]
  return (
    <>
      <div className="row">
        <button
          disabled={busy}
          onClick={() => {
            set(undefined)
            rename(draft.title)
          }}
        >
          ← 调整资料
        </button>
        <small>第 2 步　检查题号与答案</small>
      </div>
      <section className="stack">
        <input
          aria-label="试卷标题"
          maxLength={110}
          value={draft.title}
          onChange={(ev) => set({ ...draft, title: ev.target.value })}
        />
        <div className="row">
          <b>
            客观答案 {total - missing.length} / {total}
          </b>
          <b>
            定位题号 {draft.entries.filter((v) => v.located).length} / {qs.length}
          </b>
          {missing.length > 0 && (
            <button className="light" onClick={() => pick(missing[0])}>
              定位待补答案
            </button>
          )}
        </div>
        <small>
          {message}
          　橙色为答案缺失或冲突，虚线表示页码为估计值。点击题号核对原页，尤其注意跨页、双栏和听力选项。
        </small>
        <div className="sheet-grid validate">
          {draft.entries.map((v, i) => (
            <button
              key={i}
              aria-label={'核对 ' + qs[i].label}
              className={(missing.includes(i) ? 'empty-key ' : '') + (!v.located ? 'estimated' : '')}
              aria-current={i === current}
              onClick={() => pick(i)}
            >
              {qs[i].label}
              <span>{v.options.length ? v.answer || '?' : '自评'}</span>
            </button>
          ))}
        </div>
      </section>
      <div className="grid exercise proof">
        <section className="reading">
          <div className="row">
            <b>资料预览</b>
            {(answerPDF || text) && (
              <button onClick={() => view(!solutions)}>{solutions ? '看试卷' : '看答案'}</button>
            )}
          </div>
          {solutions && answers && answerPDF ? (
            <Viewer src={answers} initial={e.solution} onPage={(solution) => patch({ solution })} />
          ) : solutions ? (
            <p className="passage">{text}</p>
          ) : (
            <Viewer src={file} initial={e.page} onPage={(page) => patch({ page, located: true })} />
          )}
          <small>预览时翻页将更新当前题的对应页码，考试时仍可自由翻阅。</small>
        </section>
        <section className="stack check-panel">
          <h2>
            第 {q.label} 题 · {template.blocks[q.section].name}
          </h2>
          <div className="row">
            <button disabled={current === 0} onClick={() => pick(current - 1)}>
              上一题
            </button>
            <button disabled={current === qs.length - 1} onClick={() => pick(current + 1)}>
              下一题
            </button>
          </div>
          <label>
            试卷页码
            <input
              aria-label="题目页码"
              type="number"
              min={1}
              max={draft.pages}
              value={e.page}
              onChange={(ev) =>
                patch({ page: Math.max(1, Math.min(+ev.target.value, draft.pages)), located: true })
              }
            />
          </label>
          <label>
            题干 / 定位提示
            <textarea
              maxLength={500}
              rows={3}
              value={e.title}
              onChange={(ev) => patch({ title: ev.target.value })}
            />
          </label>
          {e.options.length ? (
            <>
              <b>{e.conflict ? '答案冲突，请核对原卷' : '正确选项'}</b>
              <div className="opt-grid compact-opts">
                {e.options.map((_, i) => (
                  <button
                    key={i}
                    aria-label={'答案 ' + letters[i]}
                    aria-pressed={e.answer === letters[i]}
                    onClick={() =>
                      patch({
                        answer: letters[i],
                        conflict: false,
                        why: e.answer === letters[i] ? e.why : '',
                        evidence: e.answer === letters[i] ? e.evidence : '',
                      })
                    }
                  >
                    {letters[i]}
                  </button>
                ))}
              </div>
              <details>
                <summary>校正选项文字</summary>
                {e.options.map((v, i) => (
                  <label key={i}>
                    {letters[i]}
                    <input
                      value={v}
                      maxLength={400}
                      onChange={(ev) =>
                        patch({ options: e.options.map((o, j) => (i === j ? ev.target.value : o)) })
                      }
                    />
                  </label>
                ))}
              </details>
            </>
          ) : (
            <label>
              参考译文或范文
              <textarea
                rows={5}
                maxLength={3500}
                value={e.answer}
                onChange={(ev) => patch({ answer: ev.target.value })}
              />
            </label>
          )}
          <label>
            本题解析
            <textarea
              rows={4}
              placeholder="可编辑识别结果。留空时提供题型方法与核对建议。"
              maxLength={3500}
              value={e.why}
              onChange={(ev) => patch({ why: ev.target.value })}
            />
          </label>
        </section>
      </div>
      <section className="stack">
        <label className="choice">
          <input type="checkbox" checked={confirmed} onChange={(ev) => check(ev.target.checked)} />
          我已核对试卷方向、题号、选项顺序与答案。保存后如需替换原卷，请重新导入。
        </label>
        <div className="row">
          <small>
            {missing.length
              ? '还需补齐 ' + missing.length + ' 题的答案'
              : '试卷与附件将保存在本机学习档案中。'}
          </small>
          <button
            className="primary"
            disabled={
              busy ||
              !confirmed ||
              !!missing.length ||
              !draft.title.trim() ||
              draft.entries.some((a) => !a.title.trim())
            }
            onClick={save}
          >
            <CheckCircle2 size={16} />
            {busy ? '正在保存…' : '保存整套试卷'}
          </button>
        </div>
      </section>
    </>
  )
}
