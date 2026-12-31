import { registerBrowser } from './signin.ts'
import { chromium } from 'playwright'
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
import { createCenter } from '../server/center.ts'
import assert from 'node:assert/strict'
const server = await createCenter({ data: ':memory:' })
const browser = await chromium.launch({
  channel: process.env.PACE_BROWSER || (process.platform === 'win32' ? 'msedge' : 'chromium'),
  headless: true,
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const addr = server.address()
assert(addr && typeof addr !== 'string')
const url = 'http://127.0.0.1:' + addr.port
const dir = '.work/import/'
mkdirSync(dir, { recursive: true })
const page = await browser.newPage({ viewport: { width: 1480, height: 1040 } })
await registerBrowser(page,url)
page.setDefaultTimeout(9000)
page.on('dialog', (d) => void d.accept())
const errors: string[] = []
page.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') {
    console.error(m.text())
    errors.push(m.text())
  }
})
page.on('response', (r) => {
  if (r.status() >= 400) console.log(r.url(), r.status())
})
const btn = (name: string) => page.getByRole('button', { name, exact: true }).first()
const see = (t: string) => page.getByText(t, { exact: false }).first().waitFor()
const shot = async (name: string) => {
  await page.waitForTimeout(350)
  await page.screenshot({ path: dir + name + '.png' })
}
const checkWidth = async () =>
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
const wav = Buffer.alloc(16044)
wav.write('RIFF')
wav.writeUInt32LE(wav.length - 8, 4)
wav.write('WAVEfmt ', 8)
wav.writeUInt32LE(16, 16)
wav.writeUInt16LE(1, 20)
wav.writeUInt16LE(1, 22)
wav.writeUInt32LE(8000, 24)
wav.writeUInt32LE(16000, 28)
wav.writeUInt16LE(2, 32)
wav.writeUInt16LE(16, 34)
wav.write('data', 36)
wav.writeUInt32LE(16000, 40)
try {
  const fixture = await browser.newPage()
  const file = async (html: string, name: string) => {
    await fixture.setContent(
      '<style>body{font:16px/1.5 Arial}h1{font-size:22px}section{break-before:page}p{margin:9px 0}</style>' +
        html,
    )
    return {
      name: name + '.pdf',
      mimeType: 'application/pdf',
      buffer: await fixture.pdf({ format: 'A4', margin: { top: 35, right: 36, left: 36, bottom: 35 } }),
    }
  }
  const test = await file(
    '<h1>FluencyTrail · Import practice</h1><h2>Part I Writing</h2><p>Write a short paragraph on local transport.</p><h2>Part II Listening</h2>' +
      Array.from(
        { length: 55 },
        (_, i) =>
          (i > 0 && i % 10 === 0 ? '<section></section>' : '') +
          '<p>' +
          (i + 1) +
          '. Which place is mentioned in the report?<br/>A) Library　B) Park　C) Museum　D) Market</p>',
      ).join('') +
      '<h2>Part IV Translation</h2>',
    'Import-check',
  )
  const key = await file(
    '<h1>Reference answers</h1>' +
      Array.from(
        { length: 55 },
        (_, i) =>
          '<div>' +
          (i + 1) +
          '. ' +
          'ABCD'[i % 4] +
          (i === 0 ? ' The speaker mentions the library first.' : '') +
          '</div>',
      ).join(''),
    'Key',
  )
  const img = await fixture.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 1250
    c.height = 700
    const x = c.getContext('2d')!
    x.fillStyle = '#fff'
    x.fillRect(0, 0, 1250, 700)
    x.fillStyle = '#111'
    x.font = '44px Arial'
    x.fillText('1. A    2. B    3. C    4. D', 65, 140)
    x.fillText('5. A    6. B    7. C    8. D', 65, 260)
    return c.toDataURL()
  })
  const scan = await file('<img style="width:100%" src="' + img + '">', 'Scanned')
  await fixture.close()
  await page.goto(url + '/cet/#/papers')
  await page.getByRole('link', { name: '导入真题' }).click()
  await page.getByLabel('试卷 PDF').setInputFiles(test)
  await page.getByLabel('答案文件').setInputFiles(key)
  await page
    .getByLabel('听力音频')
    .setInputFiles({ name: 'listening.wav', mimeType: 'audio/wav', buffer: wav })
  await shot('upload')
  await btn('识别并生成试卷').click()
  await page.locator('.validate').waitFor({ timeout: 35000 })
  await see('客观答案 55 / 55')
  await btn('核对 1').click()
  await page.locator('.pdf-paper canvas').waitFor()
  await shot('check')
  await btn('看答案').click()
  await page.locator('canvas').waitFor()
  await page.getByRole('checkbox').check()
  await btn('保存整套试卷').click()
  await btn('整卷练习').click()
  await btn('跳至 1').click()
  await page.locator('canvas').waitFor()
  await page.waitForFunction(() => document.querySelector('audio')!.duration === 1)
  await shot('paper')
  await page.locator('.opt-grid button').nth(1).click()
  await btn('跳至 21').click()
  await page.locator('canvas[aria-label="PDF 第 3 页"]').waitFor()
  await page.reload()
  await page.locator('canvas[aria-label="PDF 第 3 页"]').waitFor()
  await page.setViewportSize({ width: 350, height: 780 })
  await checkWidth()
  await btn('交卷').click()
  await see('考后七天复习计划')
  const firstDay = page.getByLabel('完成第 1 天')
  await firstDay.click()
  await see('1 / 7 已完成')
  assert(await firstDay.isChecked())
  await page.reload()
  await see('1 / 7 已完成')
  await checkWidth()
  await page.setViewportSize({ width: 1480, height: 1000 })
  await see('The speaker mentions the library first.')
  await page.getByLabel('复盘范围').selectOption('wrong')
  await btn('查看原题').click()
  await page.locator('canvas').waitFor()
  await btn('查看答案资料').click()
  await page.locator('canvas').waitFor()
  await page.goto(url + '/cet/#/retry')
  await page.locator('canvas').waitFor()
  await page.locator('.opt-grid button').first().click()
  await see('套卷错题已清空')
  console.log('PASS PDF import, audio seeking support, page restore, answer, review plan and correction')
  await page.goto(url + '/postgrad/#/import')
  await page.getByLabel('试卷 PDF').setInputFiles(scan)
  await page.getByLabel('答案文件').setInputFiles(scan)
  await btn('识别并生成试卷').click()
  await page.locator('.validate').waitFor({ timeout: 90000 })
  await see('2 页使用 OCR')
  const recognised = (await page.locator('.validate button:not(.empty-key)').count()) - 7
  console.log('OCR recognised', recognised, '/8')
  assert(recognised >= 4)
  assert.deepEqual(errors, [])
} catch (e) {
  console.log(page.url(), (await page.locator('body').innerText()).slice(0, 610))
  await shot('failure')
  throw e
} finally {
  await browser.close()
  server.close()
}
