export const presets = [
  { id: 'direta', title: 'Ligação direta', first: 1, second: 1 },
  { id: 'simples', title: 'Uma redução', first: 2, second: 1 },
  { id: 'composta', title: 'Duas reduções', first: 2, second: 2 },
]

export const gearFields = [
  { id: 'speed', label: 'Rotação de entrada', min: 100, max: 4000, step: 100, unit: 'rpm', initial: 1200 },
  { id: 'torque', label: 'Torque de entrada', min: 10, max: 200, step: 10, unit: 'N·m', initial: 40 },
  { id: 'first', label: 'Primeira relação', min: .5, max: 4, step: .25, unit: ':1', initial: 2 },
  { id: 'second', label: 'Segunda relação', min: .5, max: 4, step: .25, unit: ':1', initial: 1 },
]

export function gearValues(input = {}) {
  return Object.fromEntries(gearFields.map(field => {
    const value = Number.isFinite(input[field.id]) ? input[field.id] : field.initial
    const quantized = field.min + Math.round((value - field.min) / field.step) * field.step
    return [field.id, Math.min(field.max, Math.max(field.min, quantized))]
  }))
}

export function watts(speed, torque) {
  return speed * Math.PI / 30 * torque
}

export function gearStages(input) {
  const { speed, torque, first, second } = gearValues(input)
  const stages = [
    { id: 'input', title: 'Entrada', ratio: 1 },
    { id: 'intermediate', title: 'Depois da primeira relação', ratio: first },
    { id: 'output', title: 'Saída', ratio: first * second },
  ]
  return stages.map(stage => ({
    ...stage,
    speed: speed / stage.ratio,
    torque: torque * stage.ratio,
    power: watts(speed, torque),
  }))
}

export function relativeBars(stages, field) {
  const maximum = Math.max(...stages.map(stage => stage[field]))
  return stages.map(stage => ({ id: stage.id, share: stage[field] / maximum }))
}
