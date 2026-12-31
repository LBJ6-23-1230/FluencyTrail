import { useState, useEffect, useRef } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { ZoomIn, ZoomOut } from 'lucide-react'
import type { Paper } from './papers.ts'
import { openPdf, draw } from './pdf.ts'
export function Viewer({
  src,
  initial = 1,
  onPage,
}: {
  src: File | string
  initial?: number
  onPage?: (n: number) => void
}) {
  const [doc, setDoc] = useState<PDFDocumentProxy>()
  const [page, move] = useState(initial),
    [zoom, scale] = useState(1)
  const [error, warn] = useState('')
  const holder = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let alive = true
    let instance: PDFDocumentProxy | undefined
    setDoc(undefined)
    warn('')
    openPdf(src)
      .then((file) => {
        if (alive) {
          instance = file
          setDoc(file)
        } else void file.loadingTask.destroy()
      })
      .catch(() => {
        if (alive) warn('原卷加载失败，请检查本机服务或 PDF 文件。')
      })
    return () => {
      alive = false
      void instance?.loadingTask.destroy()
    }
  }, [src])
  useEffect(() => {
    move(initial)
  }, [initial, src])
  useEffect(() => {
    const el = holder.current
    if (!doc || !el) return
    let gone = false
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-label', 'PDF 第 ' + page + ' 页')
    el.replaceChildren()
    doc
      .getPage(page)
      .then(async (p) => {
        if (gone) return
        await draw(p, canvas, 1500)
        if (!gone) {
          el.replaceChildren(canvas)
          el.scrollTop = 0
          el.scrollLeft = 0
          warn('')
        }
      })
      .catch(() => {
        if (!gone) warn('本页渲染失败，请切换页码重试。')
      })
    return () => {
      gone = true
    }
  }, [doc, page])
  function navigate(n: number) {
    if (n >= 1 && doc && n <= doc.numPages) {
      move(n)
      onPage?.(n)
    }
  }
  return (
    <div className="pdf-view">
      <div className="pdf-tools">
        <button type="button" aria-label="上一页" disabled={page <= 1} onClick={() => navigate(page - 1)}>
          ‹
        </button>
        <select aria-label="PDF 页码" value={page} onChange={(e) => navigate(+e.target.value)}>
          {Array.from({ length: doc?.numPages || 0 }, (_, i) => (
            <option value={i + 1} key={i}>
              {i + 1} / {doc?.numPages}
            </option>
          ))}
        </select>
        <button
          type="button"
          aria-label="下一页"
          disabled={!doc || page >= doc.numPages}
          onClick={() => navigate(page + 1)}
        >
          ›
        </button>
        <button type="button" aria-label="缩小" disabled={zoom <= 1} onClick={() => scale(zoom - 0.25)}>
          <ZoomOut size={15} />
        </button>
        <button type="button" aria-label="放大" disabled={zoom >= 3} onClick={() => scale(zoom + 0.25)}>
          <ZoomIn size={15} />
        </button>
      </div>
      {error ? <p role="alert">{error}</p> : !doc && <small>正在打开 PDF…</small>}
      <div
        ref={holder}
        className={'pdf-paper zoom-' + zoom * 100}
        style={{ '--pdf-width': zoom * 100 + '%' } as React.CSSProperties}
      />
    </div>
  )
}
export function Original({ paper, index }: { paper: Paper; index: number }) {
  return paper.local ? (
    <Viewer src={'./media/' + paper.id + '/paper'} initial={paper.local.positions[index]} />
  ) : null
}
export function Recording({ paper }: { paper: Paper }) {
  const [idx, pick] = useState(0),
    [speed, rate] = useState(1)
  const player = useRef<HTMLAudioElement>(null)
  const [error, warn] = useState(false)
  const audio = paper.local?.audio || []
  if (!audio.length) return null
  return (
    <div className="recording">
      <div className="row">
        <b>听力原音</b>
        <select
          aria-label="选择音轨"
          value={idx}
          onChange={(e) => {
            warn(false)
            pick(+e.target.value)
          }}
        >
          {audio.map((n, i) => (
            <option value={i} key={i}>
              {i + 1} · {n}
            </option>
          ))}
        </select>
        <select
          aria-label="听力倍速"
          value={speed}
          onChange={(e) => {
            if (player.current) player.current.playbackRate = +e.target.value
            rate(+e.target.value)
          }}
        >
          {[0.75, 1, 1.25, 1.5, 2].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
      <audio
        controls
        preload="metadata"
        ref={player}
        src={'./media/' + paper.id + '/audio-' + idx}
        onLoadedMetadata={(e) => {
          e.currentTarget.playbackRate = speed
        }}
        onError={() => warn(true)}
      />
      {error && <small role="alert">当前音轨无法播放，请核对音频编码与浏览器支持。</small>}
    </div>
  )
}
export function Lookup({ paper, index }: { paper: Paper; index: number }) {
  const [open, toggle] = useState(false)
  const [key, answer] = useState(false)
  const local = paper.local
  if (!local) return null
  return (
    <div className="lookup">
      <div className="row">
        <button
          className="light"
          onClick={() => {
            toggle(!open || key)
            answer(false)
          }}
        >
          {open && !key ? '收起原题' : '查看原题'}
        </button>
        {(!!local.solutionPages || !!local.solutionText) && (
          <button
            className="light"
            onClick={() => {
              toggle(!open || !key)
              answer(true)
            }}
          >
            {open && key ? '收起答案资料' : '查看答案资料'}
          </button>
        )}
      </div>
      {open &&
        (!key ? (
          <Original paper={paper} index={index} />
        ) : local.solutionPages ? (
          <Viewer src={'./media/' + paper.id + '/solution'} initial={local.solutionPositions[index]} />
        ) : (
          <p>{local.solutionText}</p>
        ))}
    </div>
  )
}
