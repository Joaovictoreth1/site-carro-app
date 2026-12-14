export const examples = [
  { id: 'reta', label: 'Mesmo giro nas duas rodas', carrier: 60, offset: 0 },
  { id: 'curva', label: 'Uma roda gira mais rápido', carrier: 60, offset: 20 },
  { id: 'parada', label: 'Uma roda parada', carrier: 60, offset: 60 },
  { id: 'opostas', label: 'Porta-satélites parado', carrier: 0, offset: 30 },
]

export const fields = [
  { id: 'carrier', label: 'Giro do porta-satélites', min: 0, max: 120, step: 5 },
  { id: 'offset', label: 'Diferença em relação à média', min: -120, max: 120, step: 5 },
]

export function normalizeDifferential(raw) {
  return Object.fromEntries(fields.map(({ id, min, max, step }) => {
    const value = Number.isFinite(raw[id]) ? raw[id] : examples[0][id]
    const rounded = Math.round(value / step) * step
    return [id, Math.min(max, Math.max(min, rounded)) || 0]
  }))
}

export function differentialReadings(input) {
  const { carrier, offset } = normalizeDifferential(input)
  const left = carrier - offset
  const right = carrier + offset
  return {
    carrier,
    left,
    right,
    average: (left + right) / 2,
    separation: Math.abs(right - left),
  }
}

export function rotationText(speed) {
  if (speed > 0) return 'Sentido positivo'
  if (speed < 0) return 'Sentido negativo'
  return 'Parado'
}

export function indicator(speed, max = 240) {
  return {
    start: speed < 0 ? 50 - Math.min(50, -speed / max * 50) : 50,
    extent: Math.min(50, Math.abs(speed) / max * 50),
    direction: speed < 0 ? 'negative' : 'positive',
  }
}
