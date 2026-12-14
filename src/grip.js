import { layouts } from './drivetrain.js'

export const surfaces = [
  { id: 'equal', label: 'Mesmo limite nos dois eixos', front: 50, rear: 50 },
  { id: 'front', label: 'Menor limite na dianteira', front: 20, rear: 60 },
  { id: 'rear', label: 'Menor limite na traseira', front: 60, rear: 20 },
]

export const limits = [
  { id: 'front', label: 'Limite do eixo dianteiro' },
  { id: 'rear', label: 'Limite do eixo traseiro' },
  { id: 'demand', label: 'Esforço solicitado' },
]

export const initialGrip = { front: 50, rear: 50, demand: 70 }

export function normalizeGrip(input) {
  return Object.fromEntries(limits.map(({ id }) => {
    const value = input[id]
    const bounded = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : initialGrip[id]
    return [id, Math.round(bounded / 5) * 5]
  }))
}

export function gripReadings(input) {
  const { front, rear, demand } = normalizeGrip(input)
  return layouts.map(layout => {
    const available = (layout.front ? front : 0) + (layout.rear ? rear : 0)
    const usable = Math.min(available, demand)
    return {
      code: layout.code,
      available,
      usable,
      unmet: demand - usable,
      reserve: available - usable,
    }
  })
}
