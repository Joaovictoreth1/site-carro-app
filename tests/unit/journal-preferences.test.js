import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addEntry, filterJournal, journalKey, mergeJournal, moveEntry, noteLimit, parseJournal, readJournal, removeEntry, serializeJournal, updateEntry } from '../../src/journal.js'
import { defaults, parsePreferences, preferenceKey, readPreferences, savePreferences } from '../../src/reading-model.js'

const entry = (id, note = '', read = false) => ({ id, note, read })

test('versioned files preserve literals and discard invalid or repeated topics', () => {
  const raw = JSON.stringify({
    version: 1,
    entries: [null, entry('motor', '<em>texto</em>\nlinha'), entry('motor', 'duplicate'), entry('missing'), { id: 'rwd', note: 2, read: 'true' }, entry('eixos', 'x'.repeat(noteLimit + 1), true)],
  })
  assert.deepEqual(parseJournal(raw), [
    entry('motor', '<em>texto</em>\nlinha'), entry('rwd'), entry('eixos', 'x'.repeat(noteLimit), true),
  ])
  for (const bad of ['[', '[]', '{"version":2,"entries":[]}', '{"version":1,"entries":{}}']) {
    assert.throws(() => parseJournal(bad))
  }
})

test('merging a reading file never overwrites local notes or changes existing order', () => {
  const local = [entry('motor', 'local', true), entry('rwd')]
  const backup = [entry('motor', 'older'), entry('awd', 'new'), entry('eixos')]
  const combined = mergeJournal(local, backup)
  assert.deepEqual(combined, [...local, backup[1], backup[2]])
  assert.deepEqual(parseJournal(serializeJournal(combined)), combined)
  assert.equal(local.length, 2)
})

test('editing one field preserves other data and does not mutate state', () => {
  const initial = [entry('motor', 'nota'), entry('rwd')]
  const marked = updateEntry(initial, 'motor', { read: true })
  assert.deepEqual(marked[0], entry('motor', 'nota', true))
  assert.strictEqual(marked[1], initial[1])
  const edited = updateEntry(marked, 'motor', { note: 'a'.repeat(noteLimit + 2) })
  assert.equal(edited[0].note.length, noteLimit)
  assert(edited[0].read)
  assert.equal(initial[0].note, 'nota')
  assert.equal(initial[0].read, false)
})

test('journal supports addition, removal, adjacent move and status filters', () => {
  const first = [entry('motor', '', true)]
  assert.strictEqual(addEntry(first, 'motor'), first)
  assert.strictEqual(addEntry(first, 'nothing'), first)
  const next = addEntry(first, 'awd')
  assert.deepEqual(next, [...first, entry('awd')])
  assert.strictEqual(moveEntry(next, 'motor', -1), next)
  assert.strictEqual(moveEntry(next, 'awd', 2), next)
  assert.strictEqual(moveEntry(next, 'unknown', 1), next)
  const moved = moveEntry(next, 'motor', 1)
  assert.deepEqual(moved, [...next].reverse())
  assert.deepEqual(filterJournal(moved, 'read'), first)
  assert.deepEqual(filterJournal(moved, 'unread'), [entry('awd')])
  assert.deepEqual(removeEntry(moved, 'awd'), first)
})

test('readable storage handles corruption, absence and unavailable access', () => {
  const fixtures = [entry('rwd')]
  assert.deepEqual(readJournal({ getItem(key) {
    assert.equal(key, journalKey)
    return serializeJournal(fixtures)
  } }), fixtures)
  for (const raw of [null, '{']) assert.deepEqual(readJournal({ getItem: () => raw }), [])
  assert.deepEqual(readJournal({ getItem() { throw new Error('blocked') } }), [])
})

test('preferences ignore foreign keys and persist exact boolean state', () => {
  const values = parsePreferences('{"large":true,"motion":false,"contrast":"true","other":true}')
  assert.deepEqual(values, { large: true, motion: false, contrast: false })
  for (const raw of ['{', 'null', '[]', '42']) assert.deepEqual(parsePreferences(raw), defaults)
  const map = new Map()
  const browser = { localStorage: {
    getItem: key => map.get(key),
    setItem: (key, value) => map.set(key, value),
  } }
  assert.deepEqual(readPreferences(browser), defaults)
  assert(savePreferences(browser, values))
  assert.deepEqual(JSON.parse(map.get(preferenceKey)), values)
  assert.deepEqual(readPreferences(browser), values)
  const blocked = { get localStorage() { throw new Error('blocked') } }
  assert.deepEqual(readPreferences(blocked), defaults)
  assert.equal(savePreferences(blocked, values), false)
})
