import { build } from 'vite'
import { readFileSync } from 'node:fs'
import { registry } from '../shared/contract.ts'
const modules = registry.parse(JSON.parse(readFileSync('modules.json', 'utf8')))
for (const m of modules) if (m.enabled && m.build) await build({ root: 'modules/' + m.slug })
await build({ root: '.' })

// Keep PDF fonts, workers, and both OCR languages local and shared by the two exams.
import { cpSync, mkdirSync } from 'node:fs'
const out = 'dist/paper-tools/'
mkdirSync(out, { recursive: true })
const copy = (source, name) => cpSync('node_modules/' + source, out + name, { recursive: true })
copy('pdfjs-dist/build/pdf.worker.min.mjs', 'pdf.worker.min.mjs')
for (const name of ['cmaps', 'wasm', 'standard_fonts']) copy('pdfjs-dist/' + name, name)
copy('tesseract.js/dist/worker.min.js', 'worker.min.js')
copy('tesseract.js-core/tesseract-core-lstm.wasm.js', 'core.wasm.js')
for (const lang of ['eng', 'chi_sim'])
  copy('@tesseract.js-data/' + lang + '/4.0.0_best_int/' + lang + '.traineddata.gz', lang + '.traineddata.gz')
for (const name of ['pdfjs-dist', 'tesseract.js', 'tesseract.js-core'])
  copy(name + (name === 'tesseract.js' ? '/LICENSE.md' : '/LICENSE'), name + '.LICENSE.txt')
copy('tesseract.js/dist/worker.min.js.LICENSE.txt', 'worker.LICENSE.txt')
