import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lessons, vocabulary, taskNames } from '../content/index.ts'
import { tactics } from '../shared/plan.ts'
import { tokens } from '../shared/common.ts'
import { sentences } from '../shared/segments.ts'
function unique(items: string[], label: string) {
  const seen = new Set<string>()
  for (const item of items) {
    const key = item.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
    assert.ok(key, label + ' is blank')
    assert.ok(!seen.has(key), label + ' duplicate: ' + key)
    seen.add(key)
  }
}

test('Every TOEFL iBT task has five original sets and unique routes', () => {
  unique(
    lessons.map((l) => l.id),
    'id',
  )
  unique(
    lessons.map((l) => l.title),
    'title',
  )
  unique(
    lessons.map((l) => l.en),
    'English title',
  )
  assert.equal(Object.keys(taskNames).length, 12)
  for (const k of Object.keys(taskNames)) assert.equal(lessons.filter((l) => l.section === k).length, 5, k)
  assert.equal(lessons.length, 60)
})
test('Objective evidence, choices, masks and tiles agree with each key', () => {
  for (const l of lessons)
    for (const [i, q] of (l.questions || []).entries()) {
      assert.ok(tactics[q.tag] && q.why && q.evidence, l.id)
      if (q.tiles) {
        assert.deepEqual(q.tiles.join(' ').split(' ').sort(), q.answer[0].split(' ').sort())
        assert.notEqual(q.tiles.join(' '), q.answer[0])
      } else assert.ok(l.body.includes(q.evidence), l.id + ' ' + q.evidence)
      if (q.options) {
        assert.equal(new Set(q.options).size, 4)
        assert.ok(q.options.includes(q.answer[0]))
      } else if (l.masked) {
        assert.ok(l.masked.includes('[' + (i + 1) + '] ' + q.text.split(' ')[0]))
        assert.equal(q.text.split(' ')[0].split('_')[0] + q.answer[1], q.answer[0])
      } else assert.ok(q.tiles)
    }
})
test('Each prompt corresponds to one audio segment', () => {
  for (const l of lessons) {
    const lines = sentences([l.body, ...(l.prompts || [])].join('\n'))
    if (l.section === '听后复述') assert.equal(lines.length, 7)
    if (l.section === '模拟访谈') assert.equal(lines.length, 4)
    if (l.section === '听句选答') assert.equal(lines.length, l.questions?.length)
  }
})
test('Writing goals and samples reflect the task', () => {
  for (const l of lessons.filter((l) => l.skill === 'writing' && !l.questions)) {
    assert.ok(l.sample)
    if (l.section === '邮件写作') {
      assert.equal(l.prompts?.length, 3)
      assert.equal(l.minutes, 7)
    } else {
      assert.equal(l.minutes, 10)
      assert.ok(tokens(l.sample).length >= 100, l.id)
      assert.ok(l.body.includes('Leo:'))
    }
  }
})
test('word cards have unique headwords, Chinese glosses and examples that use the target', () => {
  unique(
    vocabulary.map((w) => w.word),
    'headword',
  )
  for (const v of vocabulary) {
    assert.ok(v.topic.trim() && v.word === v.word.trim(), v.word)
    assert.match(v.meaning, /\p{Script=Han}/u, v.word)
    const text = ' ' + tokens(v.example.toLowerCase()).join(' ') + ' '
    assert.ok(text.includes(' ' + v.word.toLowerCase() + ' '), v.word + ' missing from example')
  }
})
