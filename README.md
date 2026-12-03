# Site Carro App

Protótipo React com a página inicial do Vite. Nesta versão ainda não há
fluxos de negócio nem servidor de aplicação.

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
