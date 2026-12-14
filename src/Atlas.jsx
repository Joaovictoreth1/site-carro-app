import { useEffect, useRef, useState } from 'react'
import { categories, chapters, filterTopics, getTopic, topics } from './atlas-data.js'
import { comparisonRows, findLayout, layouts, poweredAxes } from './drivetrain.js'

function SelectLayout({ name, value, change }) {
  return (
    <label className="field">
      {name}
      <select value={value} onChange={event => change(event.target.value)}>
        {layouts.map(item => <option key={item.id} value={item.id}>{item.code} · {item.label}</option>)}
      </select>
    </label>
  )
}

function AxisStrip({ layout }) {
  return (
    <p className="axis-strip" aria-label={'Eixos em ' + layout.code}>
      {['front', 'rear'].map((id, index) => (
        <span key={id} data-powered={layout[id]}>
          {index === 0 ? 'Frente' : 'Traseira'} · {poweredAxes(layout).includes(id) ? 'motriz' : 'não motriz'}
        </span>
      ))}
    </p>
  )
}

export function Comparison() {
  const [leftId, setLeft] = useState('fwd')
  const [rightId, setRight] = useState('awd')
  const [differences, setDifferences] = useState(false)
  const left = findLayout(leftId)
  const right = findLayout(rightId)
  const rows = comparisonRows(left, right)
  const visible = differences ? rows.filter(row => row.left !== row.right) : rows

  function swap() {
    setLeft(rightId)
    setRight(leftId)
  }

  return (
    <section className="chapter-section wrap" id="comparar" tabIndex={-1} aria-labelledby="compare-title">
      <header className="chapter-heading">
        <p className="label accent">02 / Frente a frente</p>
        <h2 id="compare-title">Dois caminhos, lado a lado.</h2>
        <p>Compare as funções, sem deduzir consumo, desempenho ou a distribuição de torque.</p>
      </header>
      <div className="panel">
        <div className="compare-controls">
          <SelectLayout name="Primeira configuração" value={leftId} change={setLeft} />
          <SelectLayout name="Segunda configuração" value={rightId} change={setRight} />
          <button type="button" className="button" onClick={swap}>Inverter posições</button>
        </div>
        <label className="checkline">
          <input type="checkbox" checked={differences} onChange={event => setDifferences(event.target.checked)} />
          Mostrar apenas diferenças
        </label>
        <div className="compare-paths"><AxisStrip layout={left} /><AxisStrip layout={right} /></div>
        <p className="sr-only" role="status">{visible.length} linhas no comparativo.</p>
        {visible.length ? (
          <table className="comparison-table">
            <caption>O que muda entre {left.code} e {right.code} neste guia.</caption>
            <thead><tr><th scope="col">Função</th><th scope="col">{left.code}</th><th scope="col">{right.code}</th></tr></thead>
            <tbody>{visible.map(row => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.left}</td><td>{row.right}</td></tr>)}</tbody>
          </table>
        ) : <p className="empty">Nenhuma diferença entre as configurações escolhidas.</p>}
      </div>
    </section>
  )
}

function TopicDialog({ topic, dialog, read, onClose }) {
  const title = useRef(null)
  const present = Boolean(topic)

  useEffect(() => {
    if (!present) return
    const element = dialog.current
    if (!element.open) element.showModal()
  }, [dialog, present])

  useEffect(() => {
    if (topic) {
      title.current?.focus()
      dialog.current.scrollTo(0, 0)
    }
  }, [dialog, topic])

  return (
    <dialog ref={dialog} className="topic-dialog" aria-labelledby="topic-title" onClose={onClose}>
      <div className="dialog-top">
        <p className="label accent">{topic?.category}</p>
        <form method="dialog"><button className="button" type="submit">Fechar artigo</button></form>
      </div>
      <h2 id="topic-title" tabIndex={-1} ref={title}>{topic?.title ?? 'Artigo do atlas'}</h2>
      {topic && <>
        <p className="topic-overview">{topic.overview}</p>
        <dl className="topic-reading">{topic.reading.map(([label, detail]) => <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>)}</dl>
        <div className="related">
          <h3>Leituras relacionadas</h3>
          <div className="actions">{topic.related.map(id => <button key={id} className="button" type="button" onClick={() => read(id)}>{getTopic(id).title}</button>)}</div>
        </div>
      </>}
    </dialog>
  )
}

export function Atlas() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [article, setArticle] = useState(null)
  const dialog = useRef(null)
  const opener = useRef(null)
  const search = useRef(null)
  const matches = filterTopics(topics, query, category)

  function read(id, trigger) {
    if (trigger) opener.current = trigger
    setArticle(getTopic(id))
  }

  function close() {
    setArticle(null)
    if (opener.current?.isConnected) opener.current.focus()
    else search.current.focus()
    opener.current = null
  }

  function clear() {
    setQuery('')
    setCategory('')
    search.current.focus()
  }

  return (
    <section className="atlas chapter-section" id="atlas" tabIndex={-1} aria-labelledby="atlas-title">
      <div className="wrap">
        <div className="chapter-grid">
          <header className="chapter-heading chapter-pin">
            <p className="label accent">03 / Atlas da transmissão</p>
            <h2 id="atlas-title">Do motor ao chão.</h2>
            <p>Três capítulos para separar caminho do torque, direção e aderência.</p>
            <a className="button" href="#busca-atlas">Buscar no atlas</a>
          </header>
          <ol className="chapter-list">
            {chapters.map(item => <li key={item.id} className="chapter-card">
              <p className="label accent">{item.eyebrow}</p>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <div className="actions">{item.articles.map(id => (
                <button key={id} className="button" type="button" onClick={event => read(id, event.currentTarget)}>{getTopic(id).title}</button>
              ))}</div>
            </li>)}
          </ol>
        </div>
        <div className="atlas-search panel" id="busca-atlas">
          <h3>Índice de conceitos</h3>
          <div className="compare-controls">
            <label className="field">
              Buscar conceito
              <input ref={search} type="search" value={query} placeholder="Ex.: curva, roda" onChange={event => setQuery(event.target.value)} />
            </label>
            <label className="field">
              Categoria
              <select value={category} onChange={event => setCategory(event.target.value)}>
                <option value="">Todas</option>
                {categories.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
            <button type="button" className="button" onClick={clear}>Limpar busca</button>
          </div>
          <p role="status" className="atlas-count">{matches.length} {matches.length === 1 ? 'conceito encontrado' : 'conceitos encontrados'}.</p>
          {matches.length ? <ul className="topic-grid">
            {matches.map(item => (
              <li key={item.id}>
                <p className="label accent">{item.category}</p>
                <h4>{item.title}</h4>
                <p>{item.overview}</p>
                <button type="button" className="button" onClick={event => read(item.id, event.currentTarget)}>Ler: {item.title}</button>
              </li>
            ))}
          </ul> : <p className="empty">Tente um termo mais curto ou escolha outra categoria.</p>}
        </div>
      </div>
      <TopicDialog topic={article} dialog={dialog} read={read} onClose={close} />
    </section>
  )
}
