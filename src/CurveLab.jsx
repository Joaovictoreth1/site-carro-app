import { useEffect, useState } from 'react'
import { curveDrawing, curveFields, curveLink, curveReadings, initialCurve, normalizeCurve, readCurve } from './curve.js'

const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })
const labels = { inner: 'Roda interna', outer: 'Roda externa' }

function CurveForm({ values, update }) {
  return (
    <fieldset className="curve-controls">
      <legend>Hipóteses da curva</legend>
      {curveFields.map(field => (
        <label key={field.id} className="curve-field">
          <span>{field.label}</span>
          <output>{format.format(values[field.id])}{field.unit === '°' ? '°' : ' ' + field.unit}</output>
          <input type="range" min={field.min} max={field.max} step={field.step}
            value={values[field.id]} aria-label={field.label}
            aria-valuetext={format.format(values[field.id]) + ' ' + field.unit}
            onChange={event => update(field.id, event.currentTarget.valueAsNumber)} />
        </label>
      ))}
    </fieldset>
  )
}

function Plot({ readings }) {
  const { center, inner, outer } = curveDrawing(readings)
  return (
    <figure className="curve-figure">
      <svg viewBox="0 0 176 290" role="img" aria-labelledby="curve-svg-title curve-svg-description">
        <title id="curve-svg-title">Trajetórias das duas rodas do eixo</title>
        <desc id="curve-svg-description">Dois arcos concêntricos. A trajetória externa tem raio e comprimento maiores.</desc>
        <path className="curve-guide" d={'M ' + center.x + ' 15 V 275'} />
        <path className="curve-outer" d={outer.path} />
        <path className="curve-inner" d={inner.path} />
        <path className="curve-guide" d={'M ' + inner.end.x + ' ' + inner.end.y + ' L ' + outer.end.x + ' ' + outer.end.y} />
        <circle className="curve-point" cx={center.x} cy={center.y} r="3" />
        <circle className="curve-end" cx={inner.end.x} cy={inner.end.y} r="4" />
        <circle className="curve-end" cx={outer.end.x} cy={outer.end.y} r="4" />
      </svg>
      <figcaption><span>Tracejado: interna</span><span>Linha contínua: externa</span></figcaption>
    </figure>
  )
}

function Results({ values }) {
  return (
    <div className="curve-results">
      <table className="comparison-table">
        <caption>Leituras geométricas, sem deslizamento</caption>
        <thead><tr><th scope="col">Leitura</th><th scope="col">Interna</th><th scope="col">Externa</th></tr></thead>
        <tbody>
          {[
            ['Raio (m)', 'radius'],
            ['Distância (m)', 'distance'],
            ['Voltas da roda', 'revolutions'],
          ].map(([label, key]) => (
            <tr key={key}><th scope="row">{label}</th>{Object.keys(labels).map(side => <td key={side}>{format.format(values[side][key])}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <p className="curve-delta">A roda externa percorre <strong>{format.format(values.delta)} m</strong> a mais.</p>
    </div>
  )
}

export default function CurveLab() {
  const [inputs, setInputs] = useState(() => readCurve(new URL(location.href)))
  const [link, setLink] = useState('')
  const [summary, setSummary] = useState('')
  const readings = curveReadings(inputs)

  useEffect(() => {
    function synchronize() {
      setInputs(readCurve(new URL(location.href)))
      setLink('')
      setSummary('')
    }
    window.addEventListener('popstate', synchronize)
    return () => window.removeEventListener('popstate', synchronize)
  }, [])

  function write(values) {
    setInputs(normalizeCurve(values))
    setLink('')
    setSummary('')
  }

  async function share() {
    const address = curveLink(location.href, inputs).href
    setLink(address)
    try {
      await navigator.clipboard.writeText(address)
      setSummary('Link copiado.')
    } catch {
      setSummary('Selecione o endereço abaixo para copiar.')
    }
  }

  return (
    <section className="chapter-section wrap" id="curva" aria-labelledby="curve-title" tabIndex={-1}>
      <header className="chapter-heading">
        <p className="label accent">04 / Laboratório de curvas</p>
        <h2 id="curve-title">O mesmo eixo. Dois arcos.</h2>
        <p>Mude a geometria para ver por que a roda externa pode completar mais voltas. Os valores são entradas hipotéticas, não especificações de veículos.</p>
      </header>
      <div className="curve-layout panel">
        <div>
          <CurveForm values={inputs} update={(key, value) => write({ ...inputs, [key]: value })} />
          <div className="actions">
            <button className="button" type="button" onClick={() => write(initialCurve)}>Restaurar curva inicial</button>
            <button className="button" type="button" onClick={share}>Copiar link da curva</button>
          </div>
          <p role="status">{summary}</p>
          {link && <label className="field">Endereço da curva<input className="copy-url" value={link} readOnly onFocus={event => event.target.select()} /></label>}
        </div>
        <Plot readings={readings} />
        <Results values={readings} />
      </div>
      <details className="curve-method">
        <summary>Como o cálculo funciona</summary>
        <p>O raio de cada roda é o raio central mais ou menos metade da distância entre rodas. Multiplicamos esse raio pelo ângulo em radianos para obter o comprimento do arco.</p>
        <p>Cada volta percorre uma circunferência da roda. Dividimos a distância do arco por essa circunferência para obter o número de voltas.</p>
        <p>Consideramos dois pneus de mesmo raio efetivo, piso plano e nenhuma derrapagem. Não estimamos forças, divisão de torque ou velocidade.</p>
      </details>
    </section>
  )
}
