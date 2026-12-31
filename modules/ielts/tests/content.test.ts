import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lessons, vocabulary } from '../content/index.ts'
import { available, tokens } from '../shared/common.ts'
import { skills } from '../shared/types.ts'
import { tactics } from '../shared/plan.ts'

function unique(items: string[], label: string) {
  const seen = new Set<string>()
  for (const item of items) {
    const key = item.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
    assert.ok(key, label + ' is blank')
    assert.ok(!seen.has(key), label + ' duplicate: ' + key)
    seen.add(key)
  }
}

test('lesson ids and titles are unambiguous for routing and the coach', () => {
  for (const key of ['id', 'title', 'en'] as const)
    unique(
      lessons.map((l) => l[key]),
      key,
    )
  for (const l of lessons) {
    assert.match(l.id, /^[lrws]-[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.equal(l.id[0], l.skill[0], l.id)
    assert.ok([1, 2, 3].includes(l.level) && Number.isInteger(l.minutes) && l.minutes > 0, l.id)
    assert.ok(l.tip.trim() && l.body.trim(), l.id)
  }
})

test('both tracks offer all four skills and every listening, speaking and writing part', () => {
  for (const track of ['A', 'G'] as const) {
    const list = available(lessons, track)
    for (const skill of skills)
      assert.ok(
        list.some((l) => l.skill === skill),
        skill + ' missing in ' + track,
      )
    for (const skill of ['listening', 'speaking', 'writing'] as const) {
      const required =
        skill === 'writing'
          ? ['Task 1', 'Task 2']
          : skill === 'listening'
            ? ['Part 1', 'Part 2', 'Part 3', 'Part 4']
            : ['Part 1', 'Part 2', 'Part 3']
      const sections = list.filter((l) => l.skill === skill).map((l) => l.section)
      assert.deepEqual(new Set(sections), new Set(required), track + ' ' + skill)
    }
    assert.ok(list.some((l) => l.skill === 'reading' && l.track === track))
  }
})

test('objective questions have verbatim evidence, valid answer keys, explanations and revision tactics', () => {
  for (const l of lessons.filter((l) => l.skill === 'listening' || l.skill === 'reading')) {
    assert.ok(l.questions?.length, l.id)
    unique(
      l.questions.map((q) => q.text),
      l.id + ' question',
    )
    for (const [i, q] of l.questions.entries()) {
      const loc = l.id + ' question ' + (i + 1)
      assert.ok(q.evidence.trim() && l.body.includes(q.evidence), loc + ' evidence missing from source')
      assert.ok(q.why.trim(), loc + ' missing rationale')
      assert.ok(tactics[q.tag]?.trim(), loc + ' missing tactic for ' + q.tag)
      assert.ok(q.answer.length, loc + ' no answer')
      unique(q.answer, loc + ' accepted answer')
      if (q.options) {
        unique(q.options, loc + ' option')
        assert.ok(q.options.length >= 2, loc)
        assert.equal(q.answer.length, 1, loc + ' ambiguous choice')
        assert.ok(q.options.includes(q.answer[0]), loc + ' key not in choices')
      } else {
        const limit = /\bONE WORD\b/i.test(q.text) ? 1 : /\bTWO WORDS\b/i.test(q.text) ? 2 : 0
        if (limit) {
          assert.ok(
            q.answer.every((a) => tokens(a).length === limit),
            loc + ' word count',
          )
          assert.ok(
            q.answer.some((a) => q.evidence.toLowerCase().includes(a.toLowerCase())),
            loc + ' answer absent from quote',
          )
        }
      }
    }
  }
})

test('writing tasks have correct time and length targets, consistent tables or letter prompts, and labelled exemplars', () => {
  const full = new Set<string>()
  for (const l of lessons.filter((l) => l.skill === 'writing')) {
    const essay = l.section === 'Task 2'
    assert.equal(l.minWords, essay ? 250 : 150, l.id)
    assert.equal(l.minutes, essay ? 40 : 20, l.id)
    assert.ok(l.prompts?.length && l.strategy?.trim() && l.sample?.trim(), l.id)
    assert.ok(l.sample, l.id)
    assert.match(l.sample, /^【.+】\n/, l.id + ' unlabelled example')
    if (l.sample.startsWith('【完整范文】')) {
      assert.ok(tokens(l.sample).length >= l.minWords, l.id + ' short exemplar')
      full.add(l.track || 'essay')
    }
    if (!essay) {
      assert.ok(l.track, l.id)
      if (l.track === 'G') assert.equal(l.prompts.length, 3, l.id + ' letter points')
      if (l.track === 'A') {
        assert.ok(l.table && l.table.length > 1, l.id)
        const [head, ...rows] = l.table
        unique(head, l.id + ' columns')
        unique(
          rows.map((r) => r[0]),
          l.id + ' rows',
        )
        for (const row of rows) {
          assert.equal(row.length, head.length, l.id + ' uneven table')
          assert.ok(
            row.every((cell) => cell.trim()),
            l.id,
          )
          if (l.id === 'w-commute') {
            assert.equal(
              row.slice(1).reduce((n, v) => n + parseFloat(v), 0),
              100,
              l.id + ' transport split',
            )
          }
        }
      }
    }
  }
  assert.deepEqual(full, new Set(['A', 'G', 'essay']))
})

test('speaking tasks include an English answer and follow-ups or cue card points', () => {
  for (const l of lessons.filter((l) => l.skill === 'speaking')) {
    assert.ok(l.strategy?.trim() && l.sample?.trim() && l.prompts?.length, l.id)
    assert.ok(l.sample, l.id)
    unique(l.prompts, l.id + ' prompts')
    assert.doesNotMatch(l.sample, /\p{Script=Han}/u, l.id + ' example should be suitable for reading aloud')
    if (l.section === 'Part 2') {
      assert.equal(l.prompts.length, 4, l.id)
      assert.ok(tokens(l.sample).length >= 120, l.id + ' long turn exemplar too short')
    } else {
      assert.ok(
        l.prompts.every((p) => p.endsWith('?')),
        l.id,
      )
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
