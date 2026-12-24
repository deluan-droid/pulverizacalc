# Distribuição: HTML único offline e PWA (preparado, desligado)

## HTML único (decisão: "HTML único agora, PWA depois")

Comando (na raiz): `npm run build:unico`

Saída: `apps/web/dist-unico/PulverizaCalc.html` (um arquivo só, cerca de 2,2 MB, 1,1 MB comprimido).
Abre por duplo clique (file://) no Chrome e no Edge, sem internet e sem Node instalado.

Como é embutido (sem dependência nova): `vite build --mode unico`. O plugin `html-unico`, no
próprio `apps/web/vite.config.ts`, reescreve o `index.html` gerado:

- JS vira um único `<script type="module">` inline no fim do body (sem divisão de código; `codeSplitting: false`);
  o texto `</script` e `<!--` dentro do JS é escapado.
- CSS (Tailwind) vira `<style>` inline.
- Imagens (3 ilustrações .webp de equipamento) viram data URI no JS (`assetsInlineLimit` enorme); cada uma entra uma vez
  (a escolha da imagem está em `src/data/imagensEquipamento.ts`).
- Ícone da aba vira data URI. O `<link rel="manifest">` é removido. `publicDir` fica desligado (nada de `sw.js`, ícones PNG, etc.).
- Fontes: o app usa só fontes do sistema (Segoe UI e similares). Não há fonte para embutir nem Google Fonts.
- O build falha se sobrar qualquer arquivo fora do HTML.

O que vai embutido: código do app e do motor (`packages/core`), React e React DOM 19, ícones lucide usados, CSS Tailwind,
3 imagens .webp, o ícone, os textos de licença (menu Ajuda > Sobre o PulverizaCalc > "Licença e avisos de terceiros").
Não vão: especificação do AI Studio (.md), manifest, service worker, ícones PNG.

Rede: nenhuma. O teste `src/test/html-unico.test.ts` roda o build e falha se o HTML não existir, se tiver
`src`/`href` fora de `data:`, `@import`, `url()` externa, `fetch`/`XMLHttpRequest`/`WebSocket`/worker/service worker,
import dinâmico, ou URL http(s) que não seja namespace XML, aviso de licença ou link de fonte clicável (que está em `src/data`).
Os links da tela "Fontes técnicas" só abrem quando a pessoa clica.

Aviso de chunk > 500 kB: o build normal (`npm run build`) avisa porque o app é um bundle só. No HTML único isso é esperado
(o aviso é desligado em `chunkSizeWarningLimit`). Não precisa dividir.

Salvamento local: localStorage por file:// funciona. Atenção: cada navegador guarda por origem; no Chrome o HTML aberto de
outra pasta ou de outro caminho conta como o mesmo `file://`, mas Chrome e Edge não compartilham dados. Exportar JSON é o backup.

## PWA (preparado, não ativado)

Arquivos em `apps/web/public/`: `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`, `sw.js`
(cache simples: pré-cache do shell e cache em tempo de execução, caminhos relativos, funciona em subpasta).
Verde do tema: `#2F7D32`, o mesmo do app.

O registro do service worker (`src/main.tsx`) só acontece se TODAS as condições forem verdadeiras:
build de produção, variável `VITE_PWA=1` no build e página em http(s). Em file:// nunca registra e não gera erro.
Hoje a variável não está definida, então nada é registrado em nenhum build.

Para ativar quando o Alan decidir publicar (nada é publicado por estes passos):

1. Em `apps/web`, gerar com a variável: PowerShell `$env:VITE_PWA='1'; npm run build`; Git Bash `VITE_PWA=1 npm run build`.
2. Publicar a pasta `apps/web/dist` num endereço https (o service worker exige https, exceto em localhost).
   O manifest e os ícones já vão em `dist`. O `base` é relativo (`./`), então serve em raiz ou subpasta.
3. Abrir o endereço uma vez com internet; depois disso o app abre offline e aparece "Instalar" no navegador.
4. Ao mudar o app, aumentar `CACHE_NAME` em `public/sw.js` (hoje `pulverizacalc-offline-v3`) para os aparelhos atualizarem.
5. Não usar o HTML único (`dist-unico`) como PWA: ele não tem manifest nem service worker de propósito.

## Licenças

`LICENSE` (MIT) na raiz. `apps/web/scripts/gerar-licencas.mjs` lê o `LICENSE` da raiz e os `package.json`/LICENSE das
dependências de produção embutidas (react, react-dom, scheduler: MIT; lucide-react: ISC) e grava `src/data/licencas.ts`.
O `build:unico` roda o script antes de construir. Se uma dependência de produção mudar, rodar `node apps/web/scripts/gerar-licencas.mjs`.
