import { useEffect, useId, useRef, useState } from 'react'
import { categories } from './atlas-data.js'
import { advanceRound, answerRound, outcome, reference, startRound } from './learn-model.js'

function Results({ round, reset, retry }) {
  const { correct, answered, wrong } = outcome(round)
  return (
    <div className="review-result">
      <p className="accent">{correct} de {answered} respostas corretas.</p>
      {wrong.length > 0 && <ol>{wrong.map(item => (
        <li key={item.id}>
          <strong>{item.prompt}</strong>
          <p>Sua resposta: {item.options[round.answers[item.id]]}.</p>
          <p>Resposta do guia: {item.options[item.answer]}.</p>
          <p>Leitura no atlas: {reference(item).title}.</p>
        </li>
      ))}</ol>}
      <div className="actions">
        {wrong.length > 0 && <button className="button" type="button" onClick={() => retry(wrong)}>Refazer questões incorretas</button>}
        <button className="button" type="button" onClick={reset}>Escolher outro tema</button>
      </div>
    </div>
  )
}

export default function Learn() {
  const [theme, setTheme] = useState('')
  const [round, setRound] = useState(null)
  const [choice, setChoice] = useState(null)
  const stage = useRef(null)
  const themeControl = useRef(null)
  const group = useId()
  const item = round?.items[round.cursor]
  const answered = item && Object.hasOwn(round.answers, item.id)
  const cursor = round?.cursor
  const items = round?.items

  useEffect(() => {
    if (items) stage.current?.focus()
  }, [cursor, items])

  function start(items) {
    setChoice(null)
    setRound(items ? startRound('', items) : startRound(theme))
  }

  function reset() {
    setRound(null)
    setChoice(null)
    requestAnimationFrame(() => themeControl.current?.focus())
  }

  function record(event) {
    event.preventDefault()
    setRound(answerRound(round, choice))
  }

  function advance() {
    setChoice(null)
    setRound(advanceRound(round))
  }

  return (
    <section className="chapter-section wrap learn" id="revisao" tabIndex={-1} aria-labelledby="learn-title">
      <header className="chapter-heading">
        <p className="label accent">08 / Revisão guiada</p>
        <h2 id="learn-title">Leia o caminho de novo.</h2>
        <p>Cheque a leitura do atlas. As respostas ficam nesta sessão e não são enviadas nem salvas.</p>
      </header>
      <div className="panel">
        {!round ? (
          <form className="compare-controls" onSubmit={event => { event.preventDefault(); start() }}>
            <label className="field">
              Tema da revisão
              <select ref={themeControl} value={theme} onChange={event => setTheme(event.target.value)}>
                <option value="">Todos os temas</option>
                {categories.map(category => <option key={category}>{category}</option>)}
              </select>
            </label>
            <button className="button primary" type="submit">Iniciar revisão</button>
          </form>
        ) : !item ? (
          <>
            <h3 tabIndex={-1} ref={stage}>Resultado da revisão</h3>
            <Results round={round} reset={reset} retry={start} />
          </>
        ) : (
          <>
            <p className="label accent">Questão {round.cursor + 1} de {round.items.length} / {item.category}</p>
            <h3 tabIndex={-1} ref={stage}>{item.prompt}</h3>
            <form className="review-form" onSubmit={record}>
              <fieldset disabled={answered}>
                <legend>Escolha uma resposta</legend>
                {item.options.map((option, index) => (
                  <label key={option} className="checkline">
                    <input type="radio" name={group} required checked={choice === index} onChange={() => setChoice(index)} />
                    {option}
                  </label>
                ))}
              </fieldset>
              <p role="status">{answered ? (choice === item.answer ? 'Resposta correta.' : 'Resposta diferente da registrada.') : ''}</p>
              {answered && <div className="feedback"><p>{item.feedback}</p><p>Leitura no atlas: {reference(item).title}.</p></div>}
              <div className="actions">
                {answered
                  ? <button key="next" className="button primary" type="button" ref={node => node?.focus()} onClick={advance}>{round.cursor === round.items.length - 1 ? 'Ver resultado' : 'Próxima questão'}</button>
                  : <button className="button primary" type="submit">Conferir resposta</button>}
                <button className="button" type="button" onClick={reset}>Trocar tema</button>
              </div>
            </form>
          </>
        )}
      </div>
    </section>
  )
}
