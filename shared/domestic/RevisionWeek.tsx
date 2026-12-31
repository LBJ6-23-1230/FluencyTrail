import { useStudy } from './App.tsx'
import { listPapers, type Paper, type Submission } from './papers.ts'
import { revisionWeek } from './week.ts'
export function LatestWeek({ compact = false }: { compact?: boolean }) {
  const { track, profile } = useStudy()
  const r = profile.papers?.[0]
  if (!r) return null
  const p = listPapers(track, profile).find((a) => a.id === r.paper)
  return p ? <RevisionWeek paper={p} r={r} compact={compact} /> : null
}
export function RevisionWeek({
  paper,
  r,
  compact = false,
}: {
  paper: Paper
  r: Submission
  compact?: boolean
}) {
  const { run, busy, today, profile } = useStudy()
  const tasks = revisionWeek(paper, r, profile.daily)
  const next = tasks.find((t) => !t.done && t.day <= today) || tasks.find((t) => !t.done)
  return (
    <section className="study-days">
      <div className="row">
        <h2>考后七天复习计划</h2>
        <a href={'#/review/' + r.id}>{tasks.filter((t) => t.done).length} / 7 已完成</a>
      </div>
      <small>
        {paper.title} · {r.day} 交卷 ·
        按本卷失分和漏答安排，完成后手动打勾。每项建议时长不超过每日目标，过长的练习可以分段完成。
      </small>
      {tasks.map((t, i) =>
        compact && t !== next ? null : (
          <div className={'day-step ' + (t.done ? 'done' : '')} key={i}>
            <input
              type="checkbox"
              disabled={busy}
              aria-label={'完成第 ' + (i + 1) + ' 天'}
              checked={t.done}
              onChange={(e) => void run('plan-step', { id: r.id, index: i, done: e.target.checked })}
            />
            <time dateTime={t.day}>{t.day.slice(5)}</time>
            <div>
              <b>{t.title}</b>
              <small>{t.detail}</small>
            </div>
            <a href={'#/' + t.route}>{t.minutes} 分钟 →</a>
          </div>
        ),
      )}
      {compact && <a href={'#/review/' + r.id}>{next ? '完整计划与逐题解析' : '本周已完成 · 查看解析'} →</a>}
    </section>
  )
}
