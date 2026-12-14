import { useState } from 'react'
import { gripReadings, initialGrip, limits, normalizeGrip, surfaces } from './grip.js'
import './Grip.css'

function GripControls({ values, onChange }) {
  return (
    <fieldset className="curve-controls">
      <legend>Limites e esforço em unidades ilustrativas</legend>
      {limits.map(({ id, label }) => (
        <label key={id} className="curve-field">
          <span>{label}</span>
          <output>{values[id]}</output>
          <input type="range" min="0" max="100" step="5" value={values[id]} aria-label={label}
            onChange={event => onChange({ ...values, [id]: event.currentTarget.valueAsNumber })} />
        </label>
      ))}
    </fieldset>
  )
}

function GripFigure({ rows, demand }) {
  return (
    <figure className="grip-chart">
      <figcaption>Limite teórico e esforço aproveitado</figcaption>
      <p>A marca vertical indica o esforço solicitado. A escala vai de 0 a 200 unidades ilustrativas.</p>
      <ul aria-hidden="true">
        {rows.map(row => (
          <li key={row.code}>
            <b>{row.code}</b>
            <div className="grip-track" style={{ '--request': demand / 2 + '%' }}>
              <i className="grip-cap" style={{ width: row.available / 2 + '%' }} />
              <i className="grip-used" style={{ width: row.usable / 2 + '%' }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="grip-key" aria-hidden="true">
        <span>Limite total</span><span>Aproveitado</span>
      </div>
    </figure>
  )
}

function GripTable({ rows }) {
  return (
    <table className="comparison-table grip-table">
      <caption>Comparação idealizada em unidades ilustrativas</caption>
      <thead>
        <tr>
          <th scope="col">Tração</th>
          <th scope="col">Limite</th>
          <th scope="col">Aproveitado</th>
          <th scope="col">Em falta</th>
          <th scope="col">Reserva</th>
        </tr>
      </thead>
      <tbody>{rows.map(row => (
        <tr key={row.code}>
          <th scope="row">{row.code}</th>
          <td>{row.available}</td>
          <td>{row.usable}</td>
          <td>{row.unmet}</td>
          <td>{row.reserve}</td>
        </tr>
      ))}</tbody>
    </table>
  )
}

export default function GripLab() {
  const [values, setValues] = useState(initialGrip)
  const rows = gripReadings(values)
  function change(next) {
    setValues(normalizeGrip(next))
  }

  return (
    <section id="aderencia" className="chapter-section wrap" tabIndex={-1} aria-labelledby="grip-title">
      <header className="chapter-heading">
        <p className="label accent">07 / Aderência</p>
        <h2 id="grip-title">Chegar ao eixo não basta.</h2>
        <p>Experimente limites diferentes no contato com o piso. O exercício compara um teto ideal de esforço longitudinal, não o desempenho de um veículo.</p>
      </header>
      <div className="panel">
        <div className="actions" role="group" aria-label="Exemplos de aderência">
          {surfaces.map(surface => (
            <button key={surface.id} className="button" type="button"
              aria-pressed={values.front === surface.front && values.rear === surface.rear}
              onClick={() => change({ ...values, ...surface })}>{surface.label}</button>
          ))}
        </div>
        <div className="grip-layout">
          <GripControls values={values} onChange={change} />
          <GripFigure rows={rows} demand={values.demand} />
        </div>
        <GripTable rows={rows} />
        <button type="button" className="button" onClick={() => change(initialGrip)}>Restaurar aderência inicial</button>
      </div>
      <details className="curve-method">
        <summary>Quais são as hipóteses?</summary>
        <p>Somamos apenas os limites dos eixos motrizes. O cenário integral supõe que o sistema consegue aproveitar cada limite; um sistema real pode distribuir o torque de outra forma.</p>
        <p>O esforço aproveitado é o menor valor entre o limite total e o esforço solicitado. A reserva é o que sobra do limite, e a falta é a parte do pedido que o modelo não atende.</p>
        <p>Não calculamos distância de parada, aceleração, frenagem, curvas nem transferência de peso. Os números não correspondem a um piso ou pneu específico.</p>
      </details>
    </section>
  )
}
