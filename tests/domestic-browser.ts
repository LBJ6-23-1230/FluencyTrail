import { registerBrowser } from './signin.ts'
import { chromium } from 'playwright'
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createCenter } from '../server/center.ts'
import { flatten, listPapers } from '../shared/domestic/papers.ts'
import { course } from '../shared/domestic/courses.ts'
const app = await createCenter({ data: ':memory:' })
const browser = await chromium.launch({
  channel: process.env.PACE_BROWSER || (process.platform === 'win32' ? 'msedge' : 'chromium'),
  headless: true,
})
app.listen(0, '127.0.0.1')
await once(app, 'listening')
const addr = app.address()
assert(addr && typeof addr !== 'string')
const site = 'http://127.0.0.1:' + addr.port
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
await registerBrowser(page,site)
page.setDefaultTimeout(6000)
const errors: string[] = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const see = (text: string) => page.getByText(text).first().waitFor()
const click = (name: string) => page.getByRole('button', { name, exact: true }).first().click()
const link = (route: string) =>
  page
    .locator('a[href="#/' + route + '"]')
    .first()
    .click()
const shot = async (name: string) => {
  await page.waitForTimeout(200)
  await page.screenshot({ path: '.work/en/' + name + '.png', fullPage: true })
}
mkdirSync('.work/en', { recursive: true })
try {
  await page.goto(site)
  await see('今日任务')
  assert.equal(await page.locator('.portals .module').count(), 4)
  await shot('home')
  const agenda = page.locator('.agenda')
  const shown = agenda.locator('.task')
  assert.equal(await shown.count(), 5)
  await agenda.getByRole('button', { name: /展开全部/ }).click()
  assert.ok((await shown.count()) > 5)
  await agenda.getByRole('button', { name: '考研英语' }).click()
  assert.match((await page.locator('.hero .primary').getAttribute('href'))!, /^\/postgrad\//)
  assert.equal(await page.locator('.hero .primary').getAttribute('href'), await shown.first().getAttribute('href'))
  await agenda.getByRole('button', { name: '全部', exact: true }).click()
  assert.equal(await shown.count(), 5)
  await link('settings')
  const scope = page.locator('.scope input')
  for (const i of [0, 1, 3]) await scope.nth(i).uncheck()
  await page.goto(site)
  await page.reload()
  await see('备考范围 · 考研英语')
  assert.equal(await page.locator('.portals .module').count(), 4)
  assert.match((await page.locator('.hero .primary').getAttribute('href'))!, /^\/postgrad\//)
  await link('settings')
  for (const i of [0, 1, 3]) await scope.nth(i).check()
  await page.goto(site)
  await see('备考范围 · 全部')
  await page.locator('.portals a[href^="/postgrad/"]').click()
  await see('七日计划')
  await shot('postgrad')
  const reading = course('one').lessons[0]
  await page.locator('.hero .primary').click()
  for (const [i, q] of reading.questions.entries())
    await page
      .locator('input[name="answer' + i + '"]')
      .nth((q.correct + 1) % 4)
      .check()
  await click('提交并复盘')
  await see('答对 0 / 2')
  await page.locator('textarea').fill('复盘细节')
  await click('保存笔记')
  await see('已保存')
  await page.reload()
  await see('正确答案')
  assert.equal(await page.locator('textarea').inputValue(), '复盘细节')
  await link('errors')
  await link('practice/' + reading.id)
  for (const [i, q] of reading.questions.entries())
    await page
      .locator('input[name="answer' + i + '"]')
      .nth(q.correct)
      .check()
  await click('提交并复盘')
  await see('答对 2 / 2')
  await link('errors')
  await see('暂无符合条件')
  await link('words')
  await click('显示释义')
  await click('记住了')
  await see('1 / 11')
  await link('coach')
  await click('今天怎么安排？')
  await click('发送')
  await see('建议按顺序')
  await link('report')
  await page.locator('input[type=number]').fill('75')
  await click('记录成绩')
  await see('75 分')
  await click('英语二')
  await see('七日计划')
  await link('report')
  await see('作答与笔记 · 0')
  await link('settings')
  await page.getByLabel('每日分钟数').fill('45')
  await click('保存目标')
  await see('每日目标 45 分钟')
  await click('英语一')
  await see('每日目标 30 分钟')
  await page.goto(site + '/cet/')
  await see('七日计划')
  await shot('cet')
  await link('library')
  await link('practice/four-1-listening')
  await click('查看原文')
  await see('收起原文')
  await click('六级')
  await see('七日计划')
  await link('library')
  await link('practice/six-1-translation')
  await page.getByLabel('我的作答').fill('My translation.')
  await page.reload()
  await see('提交并复盘')
  assert.equal(await page.getByLabel('我的作答').inputValue(), 'My translation.')
  await click('提交并复盘')
  await see('参考表达')
  await page.getByRole('checkbox').first().check()
  await click('保存笔记')
  await see('已保存')
  await page.reload()
  await see('参考表达')
  assert(await page.getByRole('checkbox').first().isChecked())
  for (const width of [320, 390, 768, 1080, 1200]) {
    await page.setViewportSize({ width, height: 880 })
    for (const route of [
      '',
      '/#/plan',
      '/#/library',
      '/#/report',
      '/#/settings',
      '/postgrad/',
      '/postgrad/#/practice/one-1-reading',
      '/cet/#/library',
      '/cet/#/coach',
      '/cet/#/words',
      '/cet/#/report',
    ]) {
      await page.goto(site + route)
      await page.locator('main').first().waitFor()
      await page.waitForTimeout(120)
      if (width === 390 && ['', '/postgrad/'].includes(route)) await shot(route ? 'mobile' : 'center-mobile')
      const diff = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      assert(diff < 2, route + ' overflow at ' + width + ' by ' + diff)
    }
  }
  page.on('dialog', (d) => void d.accept())
  await page.setViewportSize({ width: 1360, height: 940 })
  await page.goto(site + '/postgrad/#/papers')
  await see('开始模拟考试')
  await shot('papers')
  await page.getByLabel('年份').selectOption({ label: '2024' })
  assert.equal(await page.locator('.paper-line').count(), 1)
  assert.equal(await page.locator('.paper-line a[href^="#/import/"]').getAttribute('href'),'#/import/past-1_2024')
  await click('开始模拟考试')
  await see('答题卡')
  const key = flatten(listPapers('one')[0])[0].answer.charCodeAt(0) - 65
  const wrong = (key + 1) % 4
  await page.locator('.opt-grid button').nth(wrong).click()
  await click('标记')
  const authHeaders={'X-Pace':'1'}
  const other=await page.request.post(site+'/api/v1/register',{
    headers:authHeaders,data:{username:'classmate',password:'second-test-123'}
  })
  assert.equal(other.status(),200)
  await page.reload()
  await see('开始模拟考试')
  assert.equal(await page.getByText('取消标记').count(),0)
  const previous=await page.request.post(site+'/api/v1/login',{
    headers:authHeaders,data:{username:'learner',password:'test-only-1234'}
  })
  assert.equal(previous.status(),200)
  await page.reload()
  await see('取消标记')
  assert.equal(await page.locator('.opt-grid button').nth(wrong).getAttribute('aria-pressed'), 'true')
  await click('跳至 21')
  await page.locator('.opt-grid button').first().click()
  await page.waitForTimeout(380)
  await page.screenshot({ path: '.work/en/exam.png' })
  await click('跳至 51')
  await page.getByLabel('套卷作答').fill('Notice')
  await click('交卷')
  await see('逐题复盘')
  await page.getByLabel('自评 51').fill('6')
  await click('保存自评和笔记')
  await see('已保存')
  await page.getByLabel('复盘范围').selectOption('flag')
  await see('第 1 空')
  await page.reload()
  await see('逐题复盘')
  assert.equal(await page.getByLabel('自评 51').inputValue(), '6')
  await page.getByLabel('复盘范围').selectOption('wrong')
  await page.screenshot({ path: '.work/en/analysis.png' })
  await page.goto(site + '/postgrad/#/retry')
  await see('套卷订正')
  await page.locator('.opt-grid button').nth(key).click()
  await page.waitForFunction(() => !document.body.textContent?.includes('第 1 空'))
  await page.goto(site + '/cet/#/papers')
  await see('开始模拟考试')
  await click('开始模拟考试')
  await page.getByLabel('套卷作答').waitFor()
  await click('跳至 1')
  await see('播放听力')
  assert.equal(await page.getByText('查看原文').count(), 0)
  for (const width of [320, 390, 800, 1200]) {
    await page.setViewportSize({ width, height: 820 })
    for (const route of ['/cet/#/papers', '/cet/#/exam', '/postgrad/#/report']) {
      await page.goto(site + route)
      await page.locator('main').waitFor()
      await page.waitForTimeout(220)
      const diff = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      assert(diff < 2, route + ' overflow at ' + width + ' by ' + diff)
    }
  }
  await page.goto(site + '/cet/#/exam')
  await see('答题卡')
  await click('交卷')
  await see('逐题复盘')
  await link('papers')
  await page.getByRole('button', { name: '开始答题', exact: true }).first().click()
  await see('答题卡')
  await click('跳至 46')
  await click('粘贴自己的题面')
  await page.getByLabel('我的题面').fill('Independent test material')
  await click('保存题面')
  await page.reload()
  await see('Independent test material')
  await page.locator('.opt-grid button').first().click()
  await page.evaluate(() => {
    const t = Date.now()
    Date.now = () => t + 4 * 3600000
  })
  await see('逐题复盘')
  await see('第三方参考键')
  console.log(
    'PASS paper version filters, draft recovery, self grading, correction, automatic hand-in, mobile layout',
  )
  assert.deepEqual(errors, [])
  console.log(
    'PASS four portals, objective retries, review notes, SRS, local coach, isolated tracks, drafts, responsive layouts',
  )
} finally {
  await browser.close()
  app.close()
}
