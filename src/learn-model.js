import { getTopic } from './atlas-data.js'

export const questions = [
  {
    id: 'front',
    category: 'Configurações',
    prompt: 'Qual eixo recebe torque de propulsão no FWD?',
    options: ['Dianteiro', 'Traseiro', 'Somente o direcional traseiro'],
    answer: 0,
    topic: 'fwd',
    feedback: 'FWD identifica a tração dianteira. O eixo da frente do esquema recebe torque e também direciona.',
  },
  {
    id: 'rear',
    category: 'Configurações',
    prompt: 'O que é possível concluir ao identificar um arranjo RWD?',
    options: ['O motor sempre fica atrás', 'O eixo traseiro recebe torque de propulsão', 'As rodas dianteiras não giram'],
    answer: 1,
    topic: 'rwd',
    feedback: 'A sigla identifica o eixo motriz, não a posição do motor.',
  },
  {
    id: 'both',
    category: 'Configurações',
    prompt: 'O que duas ligações iluminadas indicam no esquema AWD?',
    options: ['Divisão fixa em partes iguais', 'Distância menor de frenagem', 'Os dois eixos podem receber torque'],
    answer: 2,
    topic: 'awd',
    feedback: 'O destaque mostra caminhos possíveis. Não mostra a divisão de torque nem como ela varia.',
  },
  {
    id: 'curve',
    category: 'Fenômenos',
    prompt: 'Numa curva ideal sem deslizamento, qual roda percorre o arco maior?',
    options: ['A externa', 'A interna', 'As duas percorrem o mesmo arco'],
    answer: 0,
    topic: 'curva',
    feedback: 'A trajetória externa tem raio maior para a mesma mudança de direção.',
  },
  {
    id: 'braking',
    category: 'Fenômenos',
    prompt: 'Qual afirmação é válida sobre AWD e frenagem?',
    options: ['A distância será sempre menor', 'A configuração, por si só, não garante a distância de parada', 'Só as rodas motrizes freiam'],
    answer: 1,
    topic: 'frenagem',
    feedback: 'O mapa do torque de propulsão não mede o desempenho dos freios nem o contato pneu–piso.',
  },
  {
    id: 'grip',
    category: 'Fenômenos',
    prompt: 'O torque chegar ao eixo garante que o pneu não escorregará?',
    options: ['Sim, para os eixos dianteiros', 'Sim, se os dois eixos receberem torque', 'Não, a aderência disponível ainda limita o esforço'],
    answer: 2,
    topic: 'aderencia',
    feedback: 'Quem transmite o esforço ao chão é o contato entre pneu e piso.',
  },
  {
    id: 'ratio',
    category: 'Componentes',
    prompt: 'O que uma relação de redução troca em condições ideais?',
    options: ['Rotação por torque', 'Energia por potência adicional', 'Frenagem por direção'],
    answer: 0,
    topic: 'transmissao',
    feedback: 'Uma saída mais lenta pode fornecer mais torque sem criar potência.',
  },
  {
    id: 'diff',
    category: 'Componentes',
    prompt: 'Que função o diferencial de um eixo desempenha em curva?',
    options: ['Obriga as rodas a girarem iguais', 'Permite diferença de rotação entre as rodas', 'Define a posição do motor'],
    answer: 1,
    topic: 'diferencial',
    feedback: 'A roda externa precisa poder girar mais rápido que a interna em uma curva sem deslizamento.',
  },
  {
    id: 'steering',
    category: 'Componentes',
    prompt: 'Um eixo pode tracionar e direcionar ao mesmo tempo?',
    options: ['Não, em nenhum arranjo', 'Somente o eixo traseiro pode', 'Sim, como a frente do FWD no guia'],
    answer: 2,
    topic: 'eixos',
    feedback: 'O eixo dianteiro do FWD mostra que as funções não são mutuamente exclusivas.',
  },
]

export function startRound(category = '', set = questions) {
  return { items: set.filter(item => !category || item.category === category), cursor: 0, answers: {} }
}

export function answerRound(round, choice) {
  const item = round.items[round.cursor]
  if (!item || Object.hasOwn(round.answers, item.id) || !Number.isInteger(choice) || !(choice in item.options)) return round
  return { ...round, answers: { ...round.answers, [item.id]: choice } }
}

export function advanceRound(round) {
  const item = round.items[round.cursor]
  return item && Object.hasOwn(round.answers, item.id) ? { ...round, cursor: round.cursor + 1 } : round
}

export function outcome(round) {
  const answered = round.items.filter(item => Object.hasOwn(round.answers, item.id))
  const wrong = answered.filter(item => round.answers[item.id] !== item.answer)
  return { answered: answered.length, correct: answered.length - wrong.length, wrong }
}

export function reference(item) {
  return getTopic(item.topic)
}
