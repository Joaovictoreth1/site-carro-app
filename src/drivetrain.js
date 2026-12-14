export const layouts = [
  {
    id: 'fwd',
    code: 'FWD',
    label: 'Dianteira',
    front: true,
    rear: false,
    lead: 'O eixo dianteiro puxa.',
    description: 'As rodas dianteiras recebem a força do motor e também direcionam o carro.',
    application: 'É comum em compactos, onde um conjunto dianteiro pode liberar espaço na cabine.',
  },
  {
    id: 'rwd',
    code: 'RWD',
    label: 'Traseira',
    front: false,
    rear: true,
    lead: 'O eixo traseiro empurra.',
    description: 'As rodas traseiras recebem a força do motor; o eixo dianteiro fica responsável pela direção.',
    application: 'É usada em alguns esportivos e utilitários. A posição do motor varia conforme o projeto.',
  },
  {
    id: 'awd',
    code: 'AWD',
    label: 'Integral',
    front: true,
    rear: true,
    lead: 'Os dois eixos podem tracionar.',
    description: 'O sistema pode enviar força aos dois eixos. A divisão do torque depende do sistema e das condições de uso.',
    application: 'Pode ajudar na motricidade em piso escorregadio, mas não substitui pneus adequados nem garante menor distância de frenagem.',
  },
]

export const axes = [
  { id: 'front', label: 'Dianteiro', position: -1.55 },
  { id: 'rear', label: 'Traseiro', position: 1.55 },
]

export function findLayout(id) {
  return layouts.find(layout => layout.id === id)
}

export function poweredAxes(layout) {
  return axes.filter(axis => layout[axis.id]).map(axis => axis.id)
}

export function powerPath(layout) {
  return [
    { id: 'motor', label: 'Motor', detail: 'Fornece torque à transmissão.' },
    { id: 'transmissao', label: 'Transmissão', detail: 'Leva torque ao conjunto motriz.' },
    ...axes.filter(axis => layout[axis.id]).map(axis => ({
      id: axis.id,
      label: 'Eixo ' + axis.label.toLowerCase(),
      detail: 'O diferencial permite que as rodas desse eixo girem a velocidades diferentes em curva.',
    })),
  ]
}

export function comparisonRows(left, right) {
  return [
    ...axes.map(axis => ({
      label: 'Recebe torque no eixo ' + axis.label.toLowerCase(),
      left: left[axis.id] ? 'Sim' : 'Não',
      right: right[axis.id] ? 'Sim' : 'Não',
    })),
    { label: 'Eixo que direciona', left: 'Dianteiro', right: 'Dianteiro' },
    { label: 'Contexto no guia', left: left.application, right: right.application },
  ]
}

export function decodeLayout(url) {
  return findLayout(url.searchParams.get('tracao')) ?? layouts[0]
}

export function layoutLink(url, id) {
  const copy = new URL(url)
  if (findLayout(id)) copy.searchParams.set('tracao', id)
  else copy.searchParams.delete('tracao')
  copy.hash = 'tracoes'
  return copy
}
