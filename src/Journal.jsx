import { useEffect, useRef, useState } from 'react'
import { getTopic, topics } from './atlas-data.js'
import { addEntry, filterJournal, journalKey, mergeJournal, moveEntry, noteLimit, parseJournal, readJournal, removeEntry, serializeJournal, updateEntry } from './journal.js'
import './Journal.css'

const maxFileSize = 24_000

function load() {
  try {
    return readJournal(window.localStorage)
  } catch {
    return []
  }
}

function PrintJournal({ entries }) {
  return (
    <div className="journal-print">
      <h3>Seleção completa</h3>
      {entries.length ? <ol>{entries.map(entry => (
        <li key={entry.id}>
          <strong>{getTopic(entry.id).title}</strong>
          <p>{entry.read ? 'Lido' : 'Pendente'}</p>
          {entry.note && <p className="journal-note">{entry.note}</p>}
        </li>
      ))}</ol> : <p>Nenhum conceito no caderno.</p>}
    </div>
  )
}

function JournalEntry({ entry, first, last, update, remove, move }) {
  const topic = getTopic(entry.id)
  return (
    <li className="journal-entry" data-entry={entry.id}>
      <p className="label accent">{topic.category}</p>
      <h3 tabIndex={-1}>{topic.title}</h3>
      <label className="checkline">
        <input type="checkbox" checked={entry.read} onChange={event => update({ read: event.target.checked })} />
        Marcar como lido
      </label>
      <label className="field">
        Nota de leitura
        <textarea rows="3" maxLength={noteLimit} value={entry.note} onChange={event => update({ note: event.target.value })} />
      </label>
      <p className="note-count">{entry.note.length} / {noteLimit} caracteres</p>
      <div className="actions">
        <button type="button" className="button" disabled={first} onClick={() => move(-1)}>Subir conceito</button>
        <button type="button" className="button" disabled={last} onClick={() => move(1)}>Descer conceito</button>
        <button type="button" className="button" onClick={remove}>Remover conceito</button>
      </div>
    </li>
  )
}

export default function Journal() {
  const [entries, setEntries] = useState(load)
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState('')
  const [status, setStatus] = useState('')
  const [persistent, setPersistent] = useState(true)
  const [pending, setPending] = useState(null)
  const picker = useRef(null)
  const list = useRef(null)
  const current = useRef(entries)
  const available = topics.filter(topic => !entries.some(entry => entry.id === topic.id))
  const shown = filterJournal(entries, filter)
  const selectedId = available.some(topic => topic.id === selected) ? selected : available[0]?.id ?? ''

  useEffect(() => {
    function sync(event) {
      if (event.key !== journalKey && event.key !== null) return
      const active = list.current.contains(document.activeElement)
      const id = document.activeElement?.closest('[data-entry]')?.dataset.entry
      const next = load()
      current.current = next
      setEntries(next)
      if (active && !filterJournal(next, filter).some(entry => entry.id === id)) picker.current.focus()
      setStatus('Caderno atualizado em outra aba.')
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [filter])

  function write(next, message) {
    current.current = next
    setEntries(next)
    setStatus(message)
    try {
      window.localStorage.setItem(journalKey, serializeJournal(next))
      setPersistent(true)
    } catch {
      setPersistent(false)
    }
  }

  function focusEntry(id) {
    requestAnimationFrame(() => {
      const heading = list.current.querySelector('[data-entry="' + id + '"] h3')
      if (heading) heading.focus()
      else picker.current.focus()
    })
  }

  async function inspect(event) {
    const input = event.currentTarget
    const file = input.files[0]
    input.value = ''
    setPending(null)
    if (!file) return
    try {
      if (file.size > maxFileSize) throw new Error('file limit')
      const imported = parseJournal(await file.text())
      if (!imported.length) throw new Error('empty journal')
      setPending(imported)
      setStatus(imported.length + ' conceitos válidos no arquivo. Confirme para adicionar os que faltam.')
    } catch {
      setStatus('Não foi possível ler esse arquivo de caderno.')
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([serializeJournal(entries)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'rota03-caderno.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <section className="chapter-section wrap journal" id="caderno" tabIndex={-1} aria-labelledby="journal-title">
      <header className="chapter-heading">
        <p className="label accent">09 / Caderno de leitura</p>
        <h2 id="journal-title">Guarde o que quer rever.</h2>
        <p>Monte sua ordem de leitura do atlas. As notas ficam neste navegador, a menos que você exporte o arquivo.</p>
      </header>
      <div className="panel">
        <div className="journal-tools">
          <form className="compare-controls" onSubmit={event => {
            event.preventDefault()
            if (!selectedId) return
            write(addEntry(current.current, selectedId), 'Conceito adicionado.')
            if (filter === 'read') setFilter('')
            focusEntry(selectedId)
          }}>
            <label className="field">Conceito para guardar
              <select ref={picker} value={selectedId} onChange={event => setSelected(event.target.value)}>
                {!available.length && <option value="">Todos os conceitos já foram adicionados</option>}
                {available.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
              </select>
            </label>
            <button type="submit" className="button primary" disabled={!selectedId}>Adicionar conceito</button>
            <label className="field">Mostrar no caderno
              <select value={filter} onChange={event => setFilter(event.target.value)}>
                <option value="">Todos</option><option value="unread">Pendentes</option><option value="read">Lidos</option>
              </select>
            </label>
          </form>
          <div className="actions">
            <button type="button" className="button" disabled={!entries.length} onClick={download}>Exportar caderno</button>
            <button type="button" className="button" disabled={!entries.length} onClick={() => window.print()}>Imprimir caderno</button>
          </div>
          <label className="field journal-import">Abrir arquivo de caderno
            <input type="file" accept=".json,application/json" onChange={inspect} />
          </label>
          {pending && <div className="actions">
            <button type="button" className="button primary" onClick={() => {
              const next = mergeJournal(current.current, pending)
              const added = next.length - current.current.length
              write(next, added + ' novos conceitos importados. Os existentes foram mantidos.')
              setPending(null)
            }}>Confirmar importação</button>
            <button type="button" className="button" onClick={() => { setPending(null); setStatus('Importação cancelada.') }}>Cancelar importação</button>
          </div>}
          <p role="status">{status}{!persistent && ' Armazenamento indisponível. As alterações ficam apenas nesta página.'}</p>
          <p>{entries.filter(entry => entry.read).length} de {entries.length} conceitos lidos.</p>
          {!shown.length && <p className="empty">{entries.length ? 'Nenhum conceito neste filtro.' : 'Seu caderno está vazio.'}</p>}
        </div>
        <ol className="journal-list" ref={list}>{shown.map(entry => {
          const index = entries.findIndex(item => item.id === entry.id)
          return <JournalEntry key={entry.id} entry={entry} first={index === 0} last={index === entries.length - 1}
            update={patch => {
              write(updateEntry(current.current, entry.id, patch), typeof patch.read === 'boolean' ? 'Estado de leitura atualizado.' : '')
              if ('read' in patch && filter && !filterJournal(current.current, filter).some(item => item.id === entry.id)) picker.current.focus()
            }}
            remove={() => { write(removeEntry(current.current, entry.id), 'Conceito removido.'); picker.current.focus() }}
            move={delta => { write(moveEntry(current.current, entry.id, delta), 'Ordem de leitura atualizada.'); focusEntry(entry.id) }} />
        })}</ol>
        <PrintJournal entries={entries} />
      </div>
    </section>
  )
}
