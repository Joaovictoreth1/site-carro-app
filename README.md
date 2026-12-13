# Site Carro App

Rota 03 é um guia visual das trações dianteira, traseira e integral.
Selecione uma configuração para ver os eixos motrizes e ler como ela
funciona. O esquema é conceitual, sem medições ou ligação a veículos
reais. O site não usa APIs, contas ou armazenamento.

Com Node.js 22.12+ (ou 20.19+), execute na raiz:

```sh
npm ci
npm run dev
```

Abra o endereço exibido no terminal. Antes de publicar, rode
`npm run lint` e `npm run build`; o resultado está em `dist/`.

Para conferir o resultado local, rode `npm run preview`. O fluxo atual
do GitHub Pages envia os arquivos-fonte em vez de `dist/`; não use esse
deploy como validação do build.

Na revisão, use Tab para chegar ao seletor e as setas para mudar de
configuração. Navegue até Trações ou Notas e confira o destaque da seção
ativa na navegação desktop e no menu móvel.
