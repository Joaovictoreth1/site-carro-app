import { getTopic } from './atlas-data.js'

export const journalKey = 'rota03.journal.v1'
export const noteLimit = 400

export function parseJournal(raw) {
  const value = JSON.parse(raw)
  if (!value || value.version !== 1 || !Array.isArray(value.entries)) throw new TypeError('Invalid reading file')
  const seen = new Set()
  return value.entries.flatMap(item => {
    if (!getTopic(item?.id) || seen.has(item.id)) return []
    seen.add(item.id)
    return [{ id: item.id, read: item.read === true, note: typeof item.note === 'string' ? item.note.slice(0, noteLimit) : '' }]
  })
}

export function serializeJournal(entries) {
  return JSON.stringify({ version: 1, entries }, null, 2)
}

export function readJournal(storage) {
  try {
    return parseJournal(storage.getItem(journalKey) ?? serializeJournal([]))
  } catch {
    return []
  }
}

export function addEntry(entries, id) {
  if (!getTopic(id) || entries.some(entry => entry.id === id)) return entries
  return [...entries, { id, read: false, note: '' }]
}

export function updateEntry(entries, id, patch) {
  return entries.map(entry => entry.id !== id ? entry : {
    id,
    read: typeof patch.read === 'boolean' ? patch.read : entry.read,
    note: typeof patch.note === 'string' ? patch.note.slice(0, noteLimit) : entry.note,
  })
}

export function removeEntry(entries, id) {
  return entries.filter(entry => entry.id !== id)
}

export function moveEntry(entries, id, delta) {
  if (delta !== -1 && delta !== 1) return entries
  const position = entries.findIndex(entry => entry.id === id)
  const destination = position + delta
  if (position < 0 || destination < 0 || destination >= entries.length) return entries
  const next = entries.slice()
  next[position] = entries[destination]
  next[destination] = entries[position]
  return next
}

export function mergeJournal(existing, incoming) {
  const known = new Set(existing.map(entry => entry.id))
  return [...existing, ...incoming.filter(entry => !known.has(entry.id))]
}

export function filterJournal(entries, filter) {
  if (filter === 'read') return entries.filter(entry => entry.read)
  if (filter === 'unread') return entries.filter(entry => !entry.read)
  return entries
}
