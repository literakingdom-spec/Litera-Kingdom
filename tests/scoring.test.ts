import assert from 'node:assert/strict'
import { test } from 'node:test'
import { forPhone, maxScore, normalize, outcomeFor, parseData, scoreResponse, type Question, type QuestionType } from '../lib/questions.ts'
import { paragraphs } from '../lib/text.ts'
import { STORIES, TESTS } from '../lib/seed/load.ts'

const make = (type: QuestionType, data: unknown, points = 1) =>
  ({ id: 'q', type, prompt: 'p', image_url: null, data, points, explanation: 'because', hint: '', position: 0 }) as Question

test('multiple choice and true/false are all or nothing', () => {
  const mc = make('multiple_choice', { options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], correct: 'b' }, 2)
  assert.equal(scoreResponse(mc, 'b'), 2)
  assert.equal(scoreResponse(mc, 'a'), 0)
  assert.equal(scoreResponse(mc, null), 0)
  const tf = make('true_false', { correct: false })
  assert.equal(scoreResponse(tf, false), 1)
  assert.equal(scoreResponse(tf, null), 0)
  assert.equal(scoreResponse(tf, 'false'), 0)
})

test('enumeration ignores order, case, punctuation and articles', () => {
  const q = make('enumeration', { answers: [['simile', 'similes'], ['metaphor'], ['personification']] })
  assert.equal(maxScore(q), 3)
  assert.equal(scoreResponse(q, ['Personification.', ' the SIMILE ', 'metaphor']), 3)
  assert.equal(scoreResponse(q, ['simile', 'similes', 'simile']), 1, 'one answer cannot count twice')
  assert.equal(scoreResponse(q, ['x', 'y', 'z', 'simile', 'metaphor', 'personification']), 0, 'listing extra answers does not pay')
  assert.equal(scoreResponse(q, 'simile'), 0)
  assert.equal(normalize('Señor  Peña!'), 'senor pena')
})

test('matching and sequencing give a point for each right part', () => {
  const m = make('matching', { pairs: [{ left: 'x', right: '1' }, { left: 'y', right: '2' }] })
  assert.equal(scoreResponse(m, { x: '1', y: '1' }), 1)
  assert.equal(scoreResponse(m, { x: '1', y: '2' }), 2)
  assert.equal(scoreResponse(m, undefined), 0)
  const s = make('sequencing', { items: ['one', 'two', 'three'] })
  assert.equal(scoreResponse(s, ['one', 'three', 'two']), 1)
  assert.equal(scoreResponse(s, ['one', 'two', 'three']), 3)
})

test('essays wait for the teacher, unless blank', () => {
  const e = make('essay', { min_words: 10, rubric: 'secret' }, 10)
  assert.equal(scoreResponse(e, 'My answer'), null)
  assert.equal(scoreResponse(e, '   '), 0)
  assert.ok(!JSON.stringify(forPhone(e, true)).includes('secret'), 'the rubric never reaches the phone')
})

test('tests sent to the phone hold no answers', () => {
  for (const { questions } of [...STORIES.flatMap((s) => s.passages), ...TESTS])
    for (const q of questions) {
      const sent = forPhone({ ...q, id: 'q', image_url: null, position: 0, hint: '' } as Question, false)
      for (const key of ['answer', 'explanation', 'hint', 'data']) assert.ok(!(key in sent), `${q.type} leaks ${key}`)
    }
})

test('every sample question is valid and can earn full marks', () => {
  for (const { attraction_key, questions } of [...STORIES.flatMap((s) => s.passages), ...TESTS.map((t) => ({ attraction_key: t.kind, questions: t.questions }))])
    for (const q of questions) {
      const parsed = parseData(q.type, q.data)
      assert.ok(parsed.ok, `${attraction_key}: ${!parsed.ok && parsed.error}`)
      if (q.type === 'essay') { assert.ok(['story-castle', 'treasure-island'].includes(attraction_key)); continue }
      const full = { ...q, id: 'q', image_url: null, position: 0, hint: '' } as Question
      const sent = forPhone(full, true) as any
      const reply = q.type === 'enumeration' ? sent.answer.map((a: string[]) => a[0]) : sent.answer
      assert.equal(scoreResponse(full, reply), maxScore(full), q.prompt)
    }
})

test('the editor refuses questions that could not be scored', () => {
  const bad: [QuestionType, unknown][] = [
    ['multiple_choice', { options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }], correct: 'c' }],
    ['multiple_choice', { options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'a' }], correct: 'a' }],
    ['true_false', { correct: null }], ['enumeration', { answers: [[' ']] }], ['enumeration', { answers: [['a b'], ['A  B']] }],
    ['matching', { pairs: [{ left: 'x', right: '' }, { left: 'y', right: '2' }] }], ['sequencing', { items: ['only one'] }],
  ]
  for (const [type, data] of bad) assert.equal(parseData(type, data).ok, false, `${type} ${JSON.stringify(data)}`)
})

test('80 passes, 60 retries, below 60 repeats', () => {
  const s = { pass_percent: 80, retry_percent: 60 }
  assert.deepEqual([100, 80, 79.99, 60, 59.99, 0, null].map((p) => outcomeFor(p, s)),
    ['pass', 'pass', 'retry', 'retry', 'repeat', 'repeat', 'pending_review'])
})

test('every sample story fills all six attractions', () => {
  assert.ok(STORIES.length >= 3)
  for (const s of STORIES) {
    assert.equal(new Set(s.passages.map((p) => p.attraction_key)).size, 6, s.title)
    for (const p of s.passages) assert.ok(p.body && p.questions.length >= 2, `${s.title}: ${p.title}`)
  }
})

test('pretest and posttest ask the same kinds of questions for the same points', () => {
  const shape = (t: (typeof TESTS)[number]) => t.questions.map((q) => [q.type, maxScore({ ...q, id: 'q', image_url: null, position: 0, hint: '' } as Question)])
  assert.deepEqual(shape(TESTS[0]), shape(TESTS[1]))
})

test('a whole story is split into paragraphs', () => {
  assert.deepEqual(paragraphs('One.\r\n\r\nTwo,\r\nstill two.\r\n  \r\n\r\nThree.\r\n'), ['One.', 'Two,\nstill two.', 'Three.'])
  assert.deepEqual(paragraphs('One.\nTwo.\nThree.'), ['One.', 'Two.', 'Three.'], 'pasted without blank lines')
  assert.deepEqual(paragraphs('  \n\n '), [])
})

test('every sample story has its whole text', () => {
  for (const s of STORIES) {
    const n = paragraphs(s.full_text).length
    assert.ok(n >= 50 && n <= 100, `${s.title} has ${n} paragraphs`)
  }
})
