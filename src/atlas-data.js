export const topics = [
  {
    id: 'motor',
    category: 'Componentes',
    title: 'Motor e fonte de torque',
    terms: 'propulsão força rotação energia',
    overview: 'O motor produz torque. O caminho até as rodas depende de como a transmissão está organizada.',
    reading: [
      ['O que o esquema mostra', 'O centro luminoso indica a origem do torque. Sua posição no desenho é simbólica: um motor não precisa ficar no centro do veículo.'],
      ['O que ele não mostra', 'O desenho omite a relação de transmissão, as perdas e as diferentes maneiras de acoplar motores às rodas. Há conjuntos com mais de um motor.'],
      ['Como relacionar a leitura ao carro', 'Identificar de onde vem o torque é apenas o primeiro passo. A posição do motor, por si só, não determina qual eixo traciona.'],
    ],
    related: ['transmissao', 'eixos'],
  },
  {
    id: 'transmissao',
    category: 'Componentes',
    title: 'Transmissão',
    terms: 'marcha engrenagem relação rotação torque',
    overview: 'A transmissão leva torque até o conjunto motriz. Uma relação de redução troca velocidade de rotação por torque, descontadas as perdas.',
    reading: [
      ['Por que uma redução existe', 'O motor e as rodas podem operar em faixas diferentes de rotação. A transmissão adapta uma faixa à outra.'],
      ['A relação não cria energia', 'Multiplicar o torque pelo uso da redução não multiplica, por si só, a potência. A velocidade de rotação diminui no outro lado da relação.'],
      ['No modelo', 'O trecho entre o motor e cada eixo ativo indica conexão funcional. Não representa um desenho de transmissão nem uma posição obrigatória de engrenagens.'],
    ],
    related: ['motor', 'diferencial'],
  },
  {
    id: 'diferencial',
    category: 'Componentes',
    title: 'Diferencial do eixo',
    terms: 'curva roda interna roda externa engrenagens semieixos',
    overview: 'O diferencial permite que duas rodas motrizes do mesmo eixo tenham velocidades de rotação diferentes.',
    reading: [
      ['O que acontece numa curva', 'A roda externa percorre uma trajetória mais longa. Com raios efetivos iguais e sem escorregar, ela gira mais rápido que a interna.'],
      ['Função diferente da direção', 'A direção muda a orientação das rodas; o diferencial permite a diferença de rotação. Os dois podem existir no mesmo eixo.'],
      ['Limite desta explicação', 'Diferenciais abertos, autoblocantes e controles eletrônicos não se comportam da mesma forma quando a aderência difere entre as rodas.'],
    ],
    related: ['curva', 'eixos'],
  },
  {
    id: 'eixos',
    category: 'Componentes',
    title: 'Eixo motriz e eixo direcional',
    terms: 'frente traseira volante rodas direção tração',
    overview: 'Um eixo motriz recebe torque para tracionar. Um eixo direcional orienta as rodas para mudar a trajetória.',
    reading: [
      ['As funções podem coexistir', 'Na configuração dianteira do guia, o eixo da frente cumpre as duas funções. Na traseira do guia, elas ficam distribuídas entre os eixos.'],
      ['Uma abreviação não descreve tudo', 'FWD, RWD e AWD indicam quais eixos podem receber torque; não identificam tipo de suspensão ou mecanismo de direção.'],
      ['Como ler o destaque', 'A cor de destaque indica o caminho motriz. O texto identifica a configuração para que a leitura não dependa apenas da cor.'],
    ],
    related: ['motor', 'fwd', 'rwd'],
  },
  {
    id: 'fwd',
    category: 'Configurações',
    title: 'FWD · Tração dianteira',
    terms: 'frente dianteiro front wheel drive puxar',
    overview: 'O torque de propulsão chega ao eixo dianteiro. No esquema do guia, esse eixo também direciona.',
    reading: [
      ['Leia o caminho', 'Siga o trajeto até a frente. O eixo traseiro gira com o movimento do veículo, mas não recebe torque de propulsão nesse arranjo.'],
      ['Exemplo de aplicação sem modelo específico', 'Um conjunto motor-transmissão dianteiro pode oferecer opções de aproveitamento de espaço, mas o interior depende do projeto completo.'],
      ['Não confunda com frenagem', 'Só o eixo dianteiro ser motriz não significa que apenas as rodas dianteiras participem da frenagem de serviço.'],
    ],
    related: ['eixos', 'rwd', 'frenagem'],
  },
  {
    id: 'rwd',
    category: 'Configurações',
    title: 'RWD · Tração traseira',
    terms: 'atrás traseiro rear wheel drive empurrar',
    overview: 'O torque de propulsão chega às rodas traseiras. O eixo dianteiro direciona na configuração representada.',
    reading: [
      ['Leia o caminho', 'Siga a ligação até o eixo traseiro. O fato de a frente não receber torque de propulsão não impede as rodas dianteiras de rolar e esterçar.'],
      ['Não presuma posição do motor', 'Tração traseira pode ocorrer com motor à frente, ao centro ou atrás. O modelo destaca um caminho funcional, não uma arquitetura específica.'],
      ['Observe a comparação', 'A diferença essencial entre FWD e RWD neste guia é qual eixo recebe torque, não uma previsão de desempenho.'],
    ],
    related: ['fwd', 'awd', 'eixos'],
  },
  {
    id: 'awd',
    category: 'Configurações',
    title: 'AWD · Tração integral',
    terms: 'todas as rodas all wheel drive integral torque variável',
    overview: 'Um sistema AWD pode enviar torque para os dois eixos. A arquitetura define quando e como o torque chega a cada um.',
    reading: [
      ['Duas linhas não significam metades iguais', 'O desenho indica que ambos os eixos podem receber torque. Não indica proporção nem garante que o sistema envie torque aos dois o tempo todo.'],
      ['Motricidade não é frenagem', 'Poder acionar os dois eixos pode ajudar a aproveitar a aderência para tracionar, mas não é garantia de parada em distância menor.'],
      ['Evite deduzir equipamento', 'A sigla não revela se a distribuição usa um diferencial, um acoplamento, motores independentes ou outra solução.'],
    ],
    related: ['aderencia', 'frenagem', 'rwd'],
  },
  {
    id: 'aderencia',
    category: 'Fenômenos',
    title: 'Aderência e motricidade',
    terms: 'atrito pneu chuva piso escorregadio aceleração força contato',
    overview: 'A motricidade depende de quanto esforço longitudinal os pneus conseguem transmitir à superfície.',
    reading: [
      ['O contato é o limite', 'O fato de um eixo receber torque não assegura que o pneu consiga transmiti-lo ao solo sem escorregar.'],
      ['Quais fatores importam', 'Superfície, condição dos pneus e carga sobre as rodas influenciam a aderência disponível. O diagrama não calcula nenhuma dessas variáveis.'],
      ['Leia junto com a frenagem', 'Uma configuração que ajuda a aplicar torque de propulsão não elimina o limite de aderência na hora de reduzir velocidade ou fazer uma curva.'],
    ],
    related: ['awd', 'frenagem', 'curva'],
  },
  {
    id: 'frenagem',
    category: 'Fenômenos',
    title: 'Frenagem e tração',
    terms: 'freio distância parar desaceleração abs',
    overview: 'O caminho do torque de propulsão não determina, sozinho, o desempenho de parada.',
    reading: [
      ['Dois problemas distintos', 'O sistema motriz ajuda a acelerar o carro. Os freios de serviço atuam para desacelerá-lo, inclusive em rodas que não são motrizes.'],
      ['O piso ainda importa', 'A força de frenagem disponível depende do contato entre pneu e piso. Não há distância de parada estimada neste guia.'],
      ['O que verificar no comparativo', 'AWD indica disponibilidade de torque em mais eixos. Não significa frear mais e não substitui pneus adequados.'],
    ],
    related: ['aderencia', 'awd', 'fwd'],
  },
  {
    id: 'curva',
    category: 'Fenômenos',
    title: 'Rodas na curva',
    terms: 'trajetória raio curva roda interna externa velocidade diferencial',
    overview: 'Em uma curva, as rodas não percorrem necessariamente a mesma distância, mesmo quando fazem parte do mesmo eixo.',
    reading: [
      ['Compare duas trajetórias', 'No par interno e externo, a roda externa percorre o arco maior para a mesma mudança de orientação do veículo.'],
      ['Considere as hipóteses', 'A leitura pressupõe um giro ideal em piso plano e sem deslizamento. Não prevê o comportamento de um veículo real.'],
      ['Relacione ao eixo', 'O diferencial permite que a roda externa complete mais voltas sem exigir que a interna faça exatamente o mesmo.'],
    ],
    related: ['diferencial', 'aderencia', 'eixos'],
  },
]

export const categories = ['Componentes', 'Configurações', 'Fenômenos']

export const chapters = [
  {
    id: 'origem',
    title: 'Tudo começa no torque.',
    eyebrow: '01 / Origem',
    text: 'Antes de olhar para as rodas, encontre o motor e a transmissão. São a origem e o primeiro trecho do caminho mostrado no visualizador.',
    articles: ['motor', 'transmissao'],
  },
  {
    id: 'caminho',
    title: 'Siga os eixos.',
    eyebrow: '02 / Caminho',
    text: 'Dianteira, traseira e integral são três maneiras de indicar quais eixos podem receber torque. A orientação das rodas é outra função.',
    articles: ['eixos', 'diferencial'],
  },
  {
    id: 'limite',
    title: 'A estrada também participa.',
    eyebrow: '03 / Limite',
    text: 'Qualquer configuração precisa transmitir esforço pelo contato dos pneus com a superfície. O mapa da transmissão não diz o que acontece nesse contato.',
    articles: ['aderencia', 'frenagem'],
  },
]

export function getTopic(id) {
  return topics.find(topic => topic.id === id)
}

export function words(value) {
  return value.normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
}

export function filterTopics(source, query, category) {
  const tokens = words(query)
  return source.filter(topic => {
    if (category && topic.category !== category) return false
    const index = words([topic.title, topic.category, topic.terms, topic.overview].join(' '))
    return tokens.every(token => index.some(term => term.startsWith(token)))
  })
}
