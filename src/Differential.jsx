import { useState } from 'react'
import { differentialReadings, examples, fields, indicator, normalizeDifferential, rotationText } from './differential.js'
import './Differential.css'

const number = new Intl.NumberFormat('pt-BR')
const positions = [
  { id: 'left', label: 'Roda esquerda' },
  { id: 'carrier', label: 'Porta-satélites' },
  { id: 'right', label: 'Roda direita' },
]

function Geometry() {
  return (
    <figure className="differential-diagram">
      <svg viewBox="0 0 340 122" role="img" aria-labelledby="diff-svg-title diff-svg-desc">
        <title id="diff-svg-title">Esquema de um diferencial simétrico</title>
        <desc id="diff-svg-desc">Os dois semieixos se ligam ao centro, onde o porta-satélites permite velocidades de roda diferentes.</desc>
        <rect x="110" y="29" width="120" height="64" rx="15" className="diff-housing" />
        <path d="M33 61h107m60 0h107" className="diff-line" />
        <path d="M157 32v58m26-58v58" className="diff-cage" />
        <path d="M170 9v20m0 64v20" className="diff-line" />
        <circle cx="170" cy="61" r="22" className="diff-hub" />
        <rect x="14" y="24" width="20" height="74" rx="6" className="diff-wheel" />
        <rect x="306" y="24" width="20" height="74" rx="6" className="diff-wheel" />
      </svg>
      <figcaption>Diagrama conceitual, sem escala. A caixa central liga os dois semieixos.</figcaption>
    </figure>
  )
}

function Readings({ readings }) {
  return (
    <div className="differential-readings">
      <div className="diff-legend" aria-hidden="true"><span>Negativo</span><span>0</span><span>Positivo</span></div>
      <dl>
        {positions.map(({ id, label }) => {
          const speed = readings[id]
          const bar = indicator(speed)
          return (
            <div key={id} className="diff-reading">
              <dt>{label}</dt>
              <dd><strong>{number.format(speed)} rpm</strong><span>{rotationText(speed)}</span></dd>
              <div className="diff-track" aria-hidden="true">
                <i data-direction={bar.direction} style={{ '--start': bar.start + '%', '--extent': bar.extent + '%' }} />
              </div>
            </div>
          )
        })}
      </dl>
    </div>
  )
}

export default function Differential() {
  const [input, setInput] = useState(() => normalizeDifferential(examples[0]))
  const values = differentialReadings(input)
  const selected = examples.find(item => item.carrier === input.carrier && item.offset === input.offset)

  function update(next) {
    setInput(normalizeDifferential(next))
  }

  return (
    <section className="chapter-section wrap" id="diferencial" tabIndex={-1} aria-labelledby="differential-title">
      <header className="chapter-heading">
        <p className="label accent">06 / Diferencial</p>
        <h2 id="differential-title">Uma média. Dois giros.</h2>
        <p>Explore um diferencial simétrico ideal. Os giros são hipóteses e não descrevem a distribuição de torque nem a aderência de um carro.</p>
      </header>
      <div className="panel differential-panel">
        <div>
          <h3>Escolha um caso.</h3>
          <div className="actions" role="group" aria-label="Casos do diferencial">
            {examples.map(item => (
              <button key={item.id} className="button" type="button" aria-pressed={selected?.id === item.id}
                onClick={() => update(item)}>{item.label}</button>
            ))}
          </div>
          <fieldset className="curve-controls">
            <legend>Variação dos giros</legend>
            {fields.map(field => (
              <label key={field.id} className="curve-field">
                <span>{field.label}</span>
                <output>{number.format(input[field.id])} rpm</output>
                <input type="range" min={field.min} max={field.max} step={field.step} value={input[field.id]}
                  aria-label={field.label} aria-valuetext={number.format(input[field.id]) + ' rpm'}
                  onChange={event => update({ ...input, [field.id]: event.currentTarget.valueAsNumber })} />
              </label>
            ))}
          </fieldset>
          <button className="button" type="button" onClick={() => update({ ...input, offset: -input.offset })}>Trocar os giros de lado</button>
        </div>
        <div>
          <Geometry />
          <Readings readings={values} />
        </div>
        <p className="diff-equation">Média das rodas: <b>{number.format(values.average)} rpm</b>. Diferença entre as rodas: <b>{number.format(values.separation)} rpm</b>.</p>
      </div>
      <details className="curve-method">
        <summary>O que a média indica?</summary>
        <p>Em um diferencial simétrico, a média das rotações dos semieixos é a rotação do porta-satélites. Se um lado acelera em relação a essa média, o outro desacelera pelo mesmo valor.</p>
        <p>Os sinais usam um sentido comum para comparar os semieixos. O caso com sinais opostos ilustra uma relação cinemática; não é uma instrução para testar um veículo.</p>
        <p>O exercício ignora atrito interno e não calcula esforço na roda. A diferença de rotação, sozinha, não informa como o torque se divide.</p>
      </details>
    </section>
  )
}
