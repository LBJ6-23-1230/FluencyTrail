import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist'
import type { Worker } from 'tesseract.js'
const root = () => location.origin + '/paper-tools/'
export async function openPdf(input: File | string) {
  const pdf = await import('pdfjs-dist')
  pdf.GlobalWorkerOptions.workerSrc = root() + 'pdf.worker.min.mjs'
  const options = {
    cMapUrl: root() + 'cmaps/',
    cMapPacked: true,
    wasmUrl: root() + 'wasm/',
    standardFontDataUrl: root() + 'standard_fonts/',
    maxImageSize: 32000000,
  }
  const task = pdf.getDocument(
    typeof input === 'string'
      ? { ...options, url: input }
      : { ...options, data: new Uint8Array(await input.arrayBuffer()) },
  )
  try {
    return await task.promise
  } catch {
    await task.destroy()
    throw Error('无法打开 PDF，请确认文件完整且未加密。')
  }
}
export async function draw(page: PDFPageProxy, canvas: HTMLCanvasElement, width: number) {
  const view = page.getViewport({ scale: 1 })
  const viewport = page.getViewport({ scale: Math.min(width / view.width, 3000 / view.height, 4) })
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  return page.render({ canvas, viewport }).promise
}
async function textPage(page: PDFPageProxy) {
  const content = await page.getTextContent()
  const lines: string[] = []
  let line = '',
    y = 0,
    x = 0
  for (const part of content.items) {
    if (!('str' in part)) continue
    const ty = part.transform[5],
      tx = part.transform[4]
    if (line && (Math.abs(y - ty) > Math.max(3, part.height * 0.55) || tx < x - 40)) {
      lines.push(line)
      line = ''
    }
    if (line && tx > x + 1.8) line += ' '
    line += part.str
    if (part.hasEOL) {
      lines.push(line)
      line = ''
    }
    y = ty
    x = tx + part.width
  }
  return [...lines, line].join('\n').trim()
}
export async function inspect(file: File, mode: string, status: (s: string) => void, signal: AbortSignal) {
  let doc: PDFDocumentProxy | undefined
  let worker: Worker | undefined
  const pages: string[] = [],
    scanned: number[] = []
  try {
    doc = await openPdf(file)
    if (doc.numPages > 100) throw Error('每份 PDF 最多 100 页，请仅保留一套试卷。')
    for (let i = 1; i <= doc.numPages; i++) {
      signal.throwIfAborted()
      const page = await doc.getPage(i)
      status('正在提取第 ' + i + ' / ' + doc.numPages + ' 页')
      let text = await textPage(page)
      if (mode === 'force' || (mode === 'auto' && text.replace(/\s/g, '').length < 20)) {
        status('正在本机识别扫描页 ' + i + ' / ' + doc.numPages)
        const canvas = document.createElement('canvas')
        await draw(page, canvas, 1650)
        if (!worker) {
          const { createWorker } = await import('tesseract.js')
          worker = await createWorker(['eng', 'chi_sim'], 1, {
            workerPath: root() + 'worker.min.js',
            workerBlobURL: false,
            corePath: root() + 'core.wasm.js',
            langPath: root().slice(0, -1),
            cacheMethod: 'none',
            gzip: true,
            errorHandler: () => {},
          })
        }
        signal.throwIfAborted()
        const result = await worker.recognize(canvas)
        text = result.data.text || text
        scanned.push(i)
        canvas.width = canvas.height = 1
      }
      pages.push(text.slice(0, 48000))
      page.cleanup()
    }
    return { pages, scanned }
  } finally {
    await worker?.terminate()
    await doc?.loadingTask.destroy()
  }
}
