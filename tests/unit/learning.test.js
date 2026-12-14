import assert from 'node:assert/strict'
import { test } from 'node:test'
import { categories, chapters, filterTopics, getTopic, topics, words } from '../../src/atlas-data.js'
import { advanceRound, answerRound, outcome, questions, reference, startRound } from '../../src/learn-model.js'

test('atlas chapters and references are navigable without dangling or self-references', () => {
  assert.equal(new Set(topics.map(topic => topic.id)).size, topics.length)
  assert.equal(new Set(chapters.map(chapter => chapter.id)).size, chapters.length)
  for (const topic of topics) {
    assert(categories.includes(topic.category))
    assert.equal(topic.reading.length, 3)
    assert.equal(new Set(topic.related).size, topic.related.length)
    for (const link of topic.related) {
      assert.notEqual(link, topic.id)
      assert(getTopic(link))
    }
  }
  for (const chapter of chapters) {
    assert(chapter.articles.length)
    for (const id of chapter.articles) assert(getTopic(id))
  }
})

test('search tokenizes accented letters, numbers and punctuation without case sensitivity', () => {
  assert.deepEqual(words(' Tração, RODA — 03! '), ['tracao', 'roda', '03'])
  assert.deepEqual(words('!'), [])
  assert.deepEqual(filterTopics(topics, 'rotaç, march', 'Componentes').map(topic => topic.id), ['transmissao'])
  assert.deepEqual(filterTopics(topics, 'rotaç, march', 'Configurações'), [])
  assert.deepEqual(filterTopics(topics, 'raio extern', 'Fenômenos').map(topic => topic.id), ['curva'])
})

test('cleared and punctuation-only searches retain order and respect category constraints', () => {
  assert.deepEqual(filterTopics(topics, '— ?', ''), topics)
  for (const category of categories) {
    assert.deepEqual(filterTopics(topics, '', category), topics.filter(topic => topic.category === category))
  }
})

test('questions have valid atlas references, an unambiguous answer and known categories', () => {
  assert.equal(new Set(questions.map(item => item.id)).size, questions.length)
  for (const item of questions) {
    assert(categories.includes(item.category))
    assert.equal(reference(item)?.category, item.category)
    assert.equal(new Set(item.options).size, item.options.length)
    assert(item.options[item.answer])
    assert(item.feedback)
  }
})

test('an unanswered round cannot advance, and a valid answer is immutable', () => {
  const round = startRound('Configurações')
  assert.strictEqual(advanceRound(round), round)
  for (const invalid of [null, -1, 3, '0', NaN, 1.2]) assert.strictEqual(answerRound(round, invalid), round)
  const next = answerRound(round, 0)
  assert.notStrictEqual(next, round)
  assert.deepEqual(round.answers, {})
  assert.deepEqual(next.answers, { front: 0 })
  assert.strictEqual(answerRound(next, 1), next)
  assert.equal(advanceRound(next).items[1].id, 'rear')
})

test('retries contain only missed questions and cannot mutate a finished score', () => {
  let round = startRound('Configurações')
  for (const choice of [0, 0, 0]) round = advanceRound(answerRound(round, choice))
  assert.equal(round.cursor, 3)
  assert.strictEqual(advanceRound(round), round)
  assert.strictEqual(answerRound(round, 2), round)
  const result = outcome(round)
  assert.equal(result.correct, 1)
  assert.equal(result.answered, 3)
  assert.deepEqual(result.wrong.map(item => item.id), ['rear', 'both'])
  let retry = startRound('', result.wrong)
  for (const choice of [1, 2]) retry = advanceRound(answerRound(retry, choice))
  assert.deepEqual(outcome(retry), { answered: 2, correct: 2, wrong: [] })
  assert.equal(outcome(round).correct, 1)
})
