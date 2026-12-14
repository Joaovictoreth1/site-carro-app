# Site Carro App

Rota 03 é um guia visual das trações dianteira, traseira e integral.
Selecione uma configuração para ver os eixos motrizes e ler como ela
funciona. O esquema é conceitual, sem medições ou ligação a veículos
reais. O modelo 3D usa WebGL e é carregado apenas sob demanda. O guia não
usa APIs ou contas; preferências e notas ficam no navegador. O caderno
pode ser exportado em JSON e o guia principal funciona offline depois
que o navegador prepara o cache do build.

Com Node.js 22.12+ (ou 20.19+), execute na raiz:

```sh
npm ci
npm run dev
```

Abra o endereço exibido no terminal. Antes de publicar, rode:

```sh
npx playwright install chromium
npm run check
```

A verificação roda lint, build, testes unitários e Playwright com axe.
O resultado do build está em `dist/`.

Para conferir o resultado local, rode `npm run preview`. No GitHub Pages,
o workflow compila e publica somente `dist/`. Use **GitHub Actions** como
origem em **Settings → Pages**. O build usa caminhos relativos para servir
o mesmo artefato na raiz ou no subdiretório do repositório.

Na revisão, use Tab para chegar ao seletor e as setas para mudar de
configuração. Navegue até Trações ou Notas e confira o destaque da seção
ativa na navegação desktop e no menu móvel.
