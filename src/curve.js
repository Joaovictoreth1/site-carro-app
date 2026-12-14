const TAU = 2 * Math.PI

export const initialCurve = { radius: 6, track: 1.6, turn: 90, wheel: .32 }

export const curveFields = [
  { id: 'radius', label: 'Raio no centro do eixo', unit: 'm', min: 3, max: 15, step: .5 },
  { id: 'track', label: 'Distância entre rodas', unit: 'm', min: 1, max: 2.4, step: .1 },
  { id: 'turn', label: 'Ângulo percorrido', unit: '°', min: 15, max: 180, step: 15 },
  { id: 'wheel', label: 'Raio efetivo da roda', unit: 'm', min: .2, max: .5, step: .01 },
]

export function normalizeCurve(values) {
  return Object.fromEntries(curveFields.map(field => {
    const value = values[field.id]
    if (!Number.isFinite(value)) return [field.id, initialCurve[field.id]]
    const clamped = Math.min(field.max, Math.max(field.min, value))
    const steps = Math.round((clamped - field.min) / field.step)
    return [field.id, Number((field.min + steps * field.step).toFixed(2))]
  }))
}

export function readCurve(url) {
  const values = Object.fromEntries(curveFields.flatMap(({ id }) => {
    const value = url.searchParams.get(id)
    return value?.trim() ? [[id, Number(value)]] : []
  }))
  return normalizeCurve(values)
}

export function curveLink(url, values) {
  const next = new URL(url)
  for (const [key, value] of Object.entries(normalizeCurve(values))) {
    next.searchParams.set(key, value)
  }
  next.hash = 'curva'
  return next
}

export function curveReadings(input) {
  const { radius, track, turn, wheel } = normalizeCurve(input)
  const angle = turn / 360 * TAU
  const circumference = wheel * TAU
  function describe(r) {
    const distance = angle * r
    return { radius: r, distance, revolutions: distance / circumference }
  }
  const inner = describe(radius - track / 2)
  const outer = describe(radius + track / 2)
  return {
    inner,
    outer,
    angle,
    circumference,
    delta: outer.distance - inner.distance,
  }
}

export function curveDrawing(readings) {
  const center = { x: 26, y: 145 }
  const scale = 120 / readings.outer.radius
  function arc(radius) {
    const r = radius * scale
    const end = {
      x: center.x + Math.sin(readings.angle) * r,
      y: center.y - Math.cos(readings.angle) * r,
    }
    return {
      end,
      path: 'M ' + center.x + ' ' + (center.y - r) + ' A ' + r + ' ' + r + ' 0 0 1 ' + end.x + ' ' + end.y,
    }
  }
  return {
    center,
    inner: arc(readings.inner.radius),
    outer: arc(readings.outer.radius),
  }
}
