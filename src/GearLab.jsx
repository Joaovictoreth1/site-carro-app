import { useState } from 'react'
import { gearFields, gearStages, gearValues, presets, relativeBars } from './gears.js'
import './Gear.css'

const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })
const readings = [
  { id: 'speed', label: 'Rotação', unit: 'rpm' },
  { id: 'torque', label: 'Torque', unit: 'N·m' },
  { id: 'power', label: 'Potência ideal', unit: 'W' },
]

function Format({ value, unit }) {
  return <>{number.format(value)} {unit}</>
}

function GearControls({ setup, change }) {
  return (
    <fieldset className="curve-controls">
      <legend>Entradas hipotéticas</legend>
      {gearFields.map(field => (
        <label key={field.id} className="curve-field">
          <span>{field.label}</span>
          <output><Format value={setup[field.id]} unit={field.unit} /></output>
          <input type="range" min={field.min} max={field.max} step={field.step}
            value={setup[field.id]} aria-label={field.label}
            aria-valuetext={number.format(setup[field.id]) + ' ' + field.unit}
            onChange={event => change({ ...setup, [field.id]: event.currentTarget.valueAsNumber })} />
        </label>
      ))}
    </fieldset>
  )
}

function StageChart({ stages, reading }) {
  const scales = relativeBars(stages, reading.id)
  return (
    <figure className="gear-chart">
      <figcaption>{reading.label} em cada etapa</figcaption>
      <ol>
        {stages.map((stage, index) => (
          <li key={stage.id}>
            <span>{stage.title}</span>
            <b><Format value={stage[reading.id]} unit={reading.unit} /></b>
            <div aria-hidden="true" className="gear-track">
              <i style={{ '--share': scales[index].share }} />
            </div>
          </li>
        ))}
      </ol>
    </figure>
  )
}

function StageTable({ stages }) {
  return (
    <table className="comparison-table gear-table">
      <caption>Resultados por etapa, sem perdas mecânicas</caption>
      <thead>
        <tr><th scope="col">Etapa</th>{readings.map(reading => <th key={reading.id} scope="col">{reading.label}</th>)}</tr>
      </thead>
      <tbody>
        {stages.map(stage => (
          <tr key={stage.id}>
            <th scope="row">{stage.title}</th>
            {readings.map(reading => <td key={reading.id}><Format value={stage[reading.id]} unit={reading.unit} /></td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function GearLab() {
  const [setup, setSetup] = useState(() => gearValues())
  const [metric, setMetric] = useState('speed')
  const stages = gearStages(setup)
  const activePreset = presets.find(preset => preset.first === setup.first && preset.second === setup.second)

  function change(values) {
    setSetup(gearValues(values))
  }

  return (
    <section id="relacoes" className="chapter-section wrap" tabIndex={-1} aria-labelledby="gear-title">
      <header className="chapter-heading">
        <p className="label accent">05 / Relações de transmissão</p>
        <h2 id="gear-title">Mais torque, menos giro.</h2>
        <p>Compare o efeito de duas relações em sequência. O exercício usa um modelo ideal, sem perdas nem especificações de veículos reais.</p>
      </header>
      <div className="panel">
        <div role="group" aria-label="Relações de exemplo" className="actions">
          {presets.map(preset => (
            <button key={preset.id} type="button" className="button" aria-pressed={preset.id === activePreset?.id}
              onClick={() => change({ ...setup, first: preset.first, second: preset.second })}>{preset.title}</button>
          ))}
        </div>
        <div className="gear-layout">
          <GearControls setup={setup} change={change} />
          <div>
            <label className="field">Grandeza no gráfico
              <select value={metric} onChange={event => setMetric(event.target.value)}>
                {readings.map(reading => <option key={reading.id} value={reading.id}>{reading.label}</option>)}
              </select>
            </label>
            <StageChart stages={stages} reading={readings.find(item => item.id === metric)} />
          </div>
        </div>
        <StageTable stages={stages} />
        <p className="gear-ratio">Relação total: <strong>{number.format(stages.at(-1).ratio)}:1</strong>.</p>
        <button className="button" type="button" onClick={() => { change({}); setMetric('speed') }}>Restaurar relações</button>
      </div>
      <details className="curve-method">
        <summary>Por que a potência ideal não muda?</summary>
        <p>Multiplicamos as relações para obter a redução total. A saída gira à rotação de entrada dividida por essa relação; o torque cresce pelo mesmo fator.</p>
        <p>Potência é torque vezes velocidade angular. Um fator aumenta enquanto o outro diminui. Na transmissão real, parte da potência é perdida; este exercício não estima essa perda.</p>
      </details>
    </section>
  )
}
