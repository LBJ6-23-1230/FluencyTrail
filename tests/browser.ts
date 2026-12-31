import { registerBrowser } from './signin.ts'
import { chromium } from 'playwright'
import { once } from 'node:events'
import { mkdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createCenter } from '../server/center.ts'
import { lessons as toefl } from '../modules/toefl/content/index.ts'
const specs = JSON.parse(readFileSync('modules.json', 'utf8'))
const app = await createCenter({
  data: ':memory:',
  config: specs
    .filter((m: { slug: string }) => ['ielts', 'toefl'].includes(m.slug))
    .map((m: object) => ({ ...m, enabled: true })),
})
const browser = await chromium.launch({
  channel: process.env.PACE_BROWSER || (process.platform === 'win32' ? 'msedge' : 'chromium'),
  headless: true,
})
app.listen(0, '127.0.0.1')
await once(app, 'listening')
const addr = app.address()
assert(addr && typeof addr !== 'string')
const site = 'http://127.0.0.1:' + addr.port
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
await registerBrowser(page,site)
page.setDefaultTimeout(7000)
const errors: string[] = []
await page.addInitScript(() =>
  document.addEventListener('securitypolicyviolation', (e) =>
    console.error('CSP', e.violatedDirective, e.blockedURI, e.sourceFile),
  ),
)
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (e) => {
  if (e.type() === 'error') errors.push(e.text())
})
const see = (name: string) => page.getByText(name, { exact: false }).first().waitFor()
const click = (name: string) => page.getByRole('button', { name, exact: true }).first().click()
const shot = async (name: string) => {
  await page.waitForTimeout(270)
  await page.screenshot({ path: '.work/screens/' + name + '.png', fullPage: true })
}
mkdirSync('.work/screens', { recursive: true })
try {
  await page.goto(site)
  await see('今日任务')
  await shot('home')
  const first = await page.locator('.hero .primary').getAttribute('href')
  assert(first?.includes('/ielts/'))
  for (const width of [390, 320, 768, 1024, 1400]) {
    await page.setViewportSize({ width, height: 900 })
    for (const p of ['home', 'plan', 'library', 'report', 'settings']) {
      await page.goto(site + '/#/' + p)
      await page.waitForTimeout(170)
      if (width === 390 && p === 'home') await shot('mobile')
      if (width === 1400 && p === 'plan') await shot('plan')
      const beyond = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      assert(beyond < 2, p + ' overflow at ' + width + ' by ' + beyond)
    }
  }
  console.log('PASS responsive navigation')
  await page.goto(site + '/#/home')
  await page.locator('.hero .primary').click()
  await see('听力播放器')
  await shot('ielts')
  for (const [i, v] of ['Tuesday', '7:15', '60', 'apron', 'bakery'].entries())
    await page.getByPlaceholder('输入答案').nth(i).fill(v)
  await click('提交答案')
  await see('80%')
  await click('学习中心')
  await see('1 / 9')
  await page.locator('.hero .primary').click()
  await see('听力播放器')
  assert(page.url().includes('toefl/#/practice/l-studio'))
  for (const [i, q] of toefl.find((l) => l.id === 'l-studio')!.questions!.entries())
    await page.locator('input[name="option-' + i + '"][value="' + q.answer[0] + '"]').check({ force: true })
  await click('提交答案')
  await see('100%')
  await click('学习中心')
  await see('2 / 9')
  await page.getByRole('navigation').getByText('学情报告').click()
  await see('80%')
  await see('100%')
  await shot('report')
  console.log('PASS two exam submissions and central progress')
  await page.keyboard.press('Control+k')
  await page.locator('#search').fill('校园菜园')
  await page.locator('.lesson').first().waitFor()
  assert.equal(await page.locator('.lesson').count(), 1)
  await page.locator('.lesson').click()
  await see('补全单词')
  await page.locator('.module-switch summary').click()
  await page.locator('.module-switch a[href="/ielts/"]').click()
  await page.locator('.brand').getByText('雅思').first().waitFor()
  await click('学习中心')
  await page.locator('a[href="#/plan"]').first().click()
  await click('15 分钟')
  const duration = await page.locator('.task small.inline').allTextContents()
  assert(duration.length && duration.reduce((n, t) => n + parseInt(t), 0) <= 15)
  await page.getByRole('link', { name: '中心设置' }).click()
  await page.getByLabel('雅思每日分钟数').fill('45')
  await click('保存')
  await see('雅思学习计划已更新')
  await page.reload()
  await see('75 分钟')
  assert.equal(await page.getByLabel('托福每日分钟数').inputValue(), '30')
  const extended = await createCenter({
    data: ':memory:',
    config: specs
      .filter((m: { slug: string }) => ['ielts', 'toefl', 'reading'].includes(m.slug))
      .map((m: object) => ({ ...m, enabled: true })),
  })
  extended.listen(0, '127.0.0.1')
  await once(extended, 'listening')
  try {
    const target = extended.address()
    assert(target && typeof target !== 'string')
    await registerBrowser(page,'http://127.0.0.1:' + target.port)
    await page.goto('http://127.0.0.1:' + target.port)
    await see('自由阅读')
    await page.locator('.module.violet').click()
    await click('保存并返回学习中心')
    await see('1 / 10')
    await page.locator('.module.violet').getByText('1 / 1').waitFor()
    console.log('PASS non-exam extension activation, save, and return')
  } finally {
    extended.close()
  }
  assert.deepEqual(errors, [])
  console.log('PASS library lookup, time filter, independent study targets')
} catch (e) {
  console.error(page.url(), errors, (await page.locator('body').innerText()).slice(-470))
  await shot('failure')
  throw e
} finally {
  await browser.close()
  app.close()
}
