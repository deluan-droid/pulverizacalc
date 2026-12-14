# QA de UI/UX: telas do PulverizaCalc ligadas ao motor

Executado em 14/12/2026, em sessão de nuvem (Linux, Node 22.23, Chromium do Playwright em modo headless).
Só está marcado **[x]** o que foi **executado e verificado** aqui. O que exige olho humano ou aparelho real está em **[ ] pendência do Alan**.

Como reproduzir (na raiz do repositório):

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run qa:e2e
```

`npm run qa:e2e` sobe o build de produção, abre no Chromium e grava capturas, o PDF impresso, o JSON exportado e `resultado.json` em `apps/web/qa/saida/` (pasta fora do git). Usa o Playwright já instalado na máquina; ele não é dependência do projeto.

## 1. Resultado geral

| Etapa | Comando | Resultado |
|---|---|---|
| Instalação limpa | `npm ci` | [x] ok, `npm audit`: 0 vulnerabilidades |
| Typecheck do motor | `npm run typecheck` (packages/core) | [x] sem erros |
| Typecheck do app | `npm run typecheck` (apps/web: app sem tipos de Node + testes) | [x] sem erros |
| Testes do motor | `npm test` (packages/core) | [x] **103/103** (69 casos dourados + 34 de propriedades) |
| Testes de UI | `npm test` (apps/web) | [x] **125/125** em 6 arquivos |
| Build de produção | `npm run build` | [x] ok, JS 310 kB (94 kB gzip), CSS 8 kB |
| QA no navegador | `npm run qa:e2e` | [x] **57/57** verificações |
| Teste de mutação | manual nesta sessão | [x] ver seção 9 |

## 2. Fluxos por tela (valores dourados digitados na tela)

Arquivo: `apps/web/src/test/telas.test.tsx` (digita como o usuário, com Testing Library) e `calculos.test.ts` (camada estado → motor).

| Tela | Caso | Esperado | Na tela | Status |
|---|---|---|---|---|
| Calibração | Q150 V12 E0,50 | q 1,500 | 1,500 L/min | [x] |
| Calibração | Q100 V18 E0,50 | q 1,500 | 1,500 L/min | [x] |
| Calibração | Q200 V6 E0,35 | q 0,700 | 0,700 L/min | [x] |
| Calibração | q 1,04 V8 E0,50, alvo 150 | Q 156,0; +4,0% | 156,0 L/ha; +4,0% | [x] |
| Calibração | 50 m em 15 s | 12,0 km/h | 12,00 km/h | [x] |
| Calibração | botão "Usar esta velocidade" | copia para V | 11,54 vai para o campo | [x] |
| Calibração | largura 48 × 0,50; vazão da barra | 24 m; 72 L/min | 24,00 m; 72,0 L/min | [x] |
| Calibração | autonomia 2000/150 a 13,44 ha/h | 13,33 ha; 59,5 min | 13,33 ha; 59,5 min | [x] |
| Bicos | 750/780/690 mL em 30 s | média 1,48; CV 6,19% | 1,48 L/min; 6,19% | [x] |
| Bicos | 4 × 1,70 vs nominal 1,50 | desgaste +13,3% | +13,3% | [x] |
| Bicos | 1,50/1,52/0,00 | entupida; média 1,51 | 2 válidas / 1 entupida; 1,51 | [x] |
| Pressão | 3 bar, 1,20 → 1,50 L/min | 4,69 bar e aviso ΔP > ±20% | 4,69 bar (+56,3%) com aviso | [x] |
| Pressão | 1,50 com nominal 04 de catálogo (1,58) | 2,70 bar | 2,70 bar | [x] |
| Pressão | 1,50 com nominal 03 de catálogo (1,18) | 4,84 bar | 4,85 bar (exato 4,848; ver seção 10) | [x] |
| ISO | vazão necessária 1,50 | código 04 | 04 a 2,71 bar (nominal derivado; ver seção 10) | [x] |
| Calda | 100 ha, Q150, 2,5 L/ha, tanque 2000 | 15 000 L; 250 L; 8 tanques; 33,33 L; água 1 966,67 L; última 1 000 L / 16,67 L | idem | [x] |
| Calda | 80 ha (múltiplo exato) | última 2 000 L | 2.000,00 L | [x] |
| Calda | 150 mL/100 L em 2000 L | 3,00 L | 3,00 L | [x] |
| Calda | sólido kg/ha | não subtrai água + aviso | água 1 997 L com adjuvante 3 L e sólido; aviso exibido | [x] |
| Clima | 25 °C / 50% a 0 e 1000 m | 7,04 / 7,32 (±0,1) | 7,04 / 7,3x | [x] |
| Clima | 30 / 40 a 0 e 1000 m | 9,85 / 10,21 | ok (±0,1) | [x] |
| Clima | 35 / 25 a 0 e 1000 m | 14,63 / 15,17 | ok (±0,1) | [x] |
| Clima | Stull 32 / 40 | 9,92 | 9,92 °C | [x] |
| Clima | bula vento máx. 8 vs padrão 10 | governa a bula | tabela mostra "Bula" | [x] |
| Cobertura | Q150 d300 / Q100 d200 | 106,1 / 238,7 | idem | [x] |
| Simulação | Ce 8 · 24 · 70% | 13,44 ha/h | 13,44 | [x] |
| Simulação | 100 ha a 13,44 | 7,440 h | 7,44 h (7 h 26 min) | [x] |
| Simulação | + 7 × 20 min (eficiência não inclui) | 9,767 h; 2 jornadas de 8 h | 9,77 h (9 h 46 min); 2 | [x] (seção 10) |
| Simulação | eficiência já inclui abastecimento | sem soma dupla | total 7,44 h | [x] |
| Simulação | drone, faixa 7 m, 18 km/h, 60% | mesma fórmula | 7,56 ha/h | [x] |
| Relatório | resumo de todas as abas | 6 seções | 6 seções com entradas e resultados | [x] |

## 3. Validação e mensagens

| Item | Status |
|---|---|
| Vírgula e ponto decimal aceitos (`1,04` e `1.04` dão 156,0) | [x] |
| `2.000` é lido como 2 (ponto = decimal) e a tela avisa como digitar milhar | [x] |
| Texto inválido (`1,5,0`, `abc`): erro PT-BR junto ao campo, sem travar | [x] |
| Campo obrigatório vazio: erro ao sair do campo + "Falta: ..." no resultado | [x] |
| Espaçamento 50 no campo em m: bloqueia, mensagem de provável centímetro, `aria-invalid` | [x] |
| Eficiência 0,70 no campo em %: bloqueia, "o valor não é convertido", nunca vira 70% | [x] |
| Nenhum NaN, Infinity, undefined ou null na tela (todas as abas, com exemplos e vazias) | [x] |
| Todo código de erro/aviso do motor tem texto PT-BR próprio (teste varre os códigos exportados) | [x] |
| Avisos do motor exibidos como lista "Avisos" (▲), separados de erro e de status | [x] |
| Valor vinculado de outra aba ausente aparece como pendência neutra (ⓘ), não como erro | [x] |

## 4. Linguagem de segurança

| Item | Status |
|---|---|
| Clima só mostra "Dentro/Fora dos limites informados" | [x] |
| Aviso visível no Clima: bula/receituário mandam; app não recomenda produto/dose nem autoriza | [x] |
| Aviso legal no rodapé de todas as telas e no relatório impresso | [x] |
| Teste barra palavras de autorização/recomendação (ideal, liberado, apto, pode aplicar, trocar bico, troque, substitua, autorizado, recomendado...) no texto renderizado de todas as abas, com exemplos e vazias | [x] |
| Mesmo teste no código-fonte da UI; "recomend/autoriz" só aceitos em negação ("não recomenda") | [x] |
| Bicos: sinalização "fora da faixa de referência: inspecionar", sem mandar trocar peça | [x] |

## 5. Acessibilidade

| Item | Como foi verificado | Status |
|---|---|---|
| Rótulo associado em todo input/select | teste percorre todas as abas | [x] |
| axe-core sem violações (WCAG 2.0/2.1 A e AA + boas práticas), **incluindo contraste de cor** | Chromium, 7 abas × 2 tamanhos | [x] |
| axe-core no DOM de teste (jsdom, sem contraste) | 7 abas | [x] |
| Foco visível (contorno de 3 px) | 25 paradas de Tab no navegador | [x] |
| Navegação por teclado nas abas (setas, Home, End; foco acompanha) | teste de UI + navegador | [x] |
| Link "Pular para o conteúdo" | presente e focável | [x] |
| `aria-live` em resultados, erros por campo e anúncios de limpar/restaurar | revisão de código + testes | [x] |
| Confirmação de limpar/restaurar como `alertdialog`, recebe foco, Esc cancela | teste de UI | [x] |
| Alvos de toque ≥ 44 px (botões, campos, abas, rótulos de opção) | medido no navegador, 2 tamanhos | [x] |
| Status não depende só de cor (ícone ● ▲ ✕ ⓘ + texto; aba ativa também sublinhada) | revisão + capturas | [x] |
| [ ] Leitor de tela real (NVDA, TalkBack, VoiceOver) | exige aparelho | pendência do Alan |

## 6. Responsivo e legibilidade

| Item | Status |
|---|---|
| Sem rolagem horizontal em 360 × 800 e 1280 × 900, nas 7 abas | [x] |
| Tabelas largas ficam em área própria rolável com foco por teclado | [x] |
| Número de resultado grande (≥ 26 px; medido 28,9 px no celular e 30,6 px no desktop) | [x] |
| Tema claro de alto contraste (texto #111 em branco; verde escuro #1B5E20) | [x] |
| [ ] Legibilidade sob sol em celular real | pendência do Alan |
| [ ] Teclado numérico do celular com `inputmode="decimal"` (Android/iOS) | pendência do Alan |

## 7. Estados, dados e offline

| Item | Status |
|---|---|
| Estado inicial com exemplos das telas (casos dourados coerentes entre abas) | [x] |
| Estado vazio após limpar: mensagens "Preencha..." e pendências, sem erro vermelho indevido | [x] |
| Trocar de aba não perde dados | [x] |
| Q calibrado alimenta Calda, Cobertura, Simulação e Relatório (q 1,04 a 8 km/h leva a Calda a 15 600 L) | [x] |
| Largura n·E da Calibração alimenta a Simulação; área e tanque da Calda alimentam a Simulação | [x] |
| Persistência `localStorage` chave `pulverizacalc:v1` com `versao: 1`; sobrevive a recarga (jsdom e Chromium) | [x] |
| Dado corrompido ou de outra versão: volta aos exemplos com aviso, sem travar | [x] |
| Limpar e restaurar pedem confirmação; cancelar mantém os dados | [x] |
| Nenhuma requisição externa (CDN, fontes, analytics) durante o uso | [x] |
| Código sem `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` nem URL externa | [x] |
| Offline: depois da 1ª abertura, recarrega e calcula sem rede (service worker local, Chromium) | [x] |
| [ ] Offline em celular real servido por HTTPS | pendência do Alan |

## 8. Impressão e exportação

| Item | Status |
|---|---|
| Botão imprimir chama a impressão do navegador | [x] |
| CSS de impressão oculta cabeçalho, abas e botões; aviso legal sai no impresso | [x] |
| PDF A4 gerado pelo Chromium (3 páginas, tabelas sem cortar linha) | [x] |
| Exportar JSON: arquivo baixado, válido, com entradas, resumo, resultados do motor e aviso | [x] |
| [ ] Impressão em Safari/iOS e em impressora real | pendência do Alan |

## 9. Fórmulas só no motor (prova)

| Item | Status |
|---|---|
| Teste `sem-formulas.test.ts` varre a AST de todo `apps/web/src` e falha com `*`, `/`, `**`, `Math.*` de cálculo ou constantes das fórmulas (600, 3,6, 0,6108, 17,27, 6e7...) | [x] |
| Única exceção documentada: `lib/cronometro.ts`, uma divisão (ms → s do relógio do aparelho) | [x] |
| O motor é importado só como pacote `pulverizacalc-core` (workspace), nunca por caminho relativo | [x] |
| Mutação 1: injetar `x * 2` numa tela derruba o teste de fórmulas | [x] |
| Mutação 2: trocar o texto do clima por "Condições ideais" derruba o teste de linguagem | [x] |
| Mutação 3: trocar `/600` por `/6000` no motor derruba 8 testes de UI e de cálculo | [x] |

## 10. Diferenças de arredondamento (explicadas, não são erro)

1. **Tempo total da simulação.** O pedido diz 9,767 h; o motor dá **9,774 h** (7,440 + 7 × 20/60). 9,767 é 9 h 46 min truncado. A tela mostra **9,77 h (9 h 46 min)**, que bate com os dois.
2. **Pressão com código 03.** Com nominal de catálogo 1,18 L/min o exato é **4,848 bar**; a tela mostra 4,85 (a curadoria tinha arredondado para 4,84).
3. **Tabela ISO.** Usa vazão nominal **derivada** do código (04 = 1,579; 03 = 1,184 L/min), então mostra 04 a **2,71 bar** e 03 a **4,81 bar**. Os valores 2,70 e 4,84 do pedido saem quando se digita o nominal de catálogo (1,58 e 1,18) na seção "Pressão para nova vazão", e estão cobertos por teste.
4. **Clima de exemplo.** 25 °C e 50% ficam "Fora dos limites informados" porque o padrão provisório tem UR mínima de 55%. É o comportamento correto da regra; com UR 60% fica "Dentro".

## 11. Pendências que exigem olho humano ou aparelho real (Alan)

- [ ] Uso em celular real no campo: sol, luva, teclado decimal, rotação de tela.
- [ ] Leitor de tela real (TalkBack/VoiceOver/NVDA).
- [ ] Offline e instalação servidos por HTTPS no endereço definitivo (nada foi publicado).
- [ ] Impressão em outros navegadores e em impressora real.
- [ ] Revisão visual da cor e da família (verde campo `#1B5E20`/`#2E7D32` proposto, a confirmar).
- [ ] Conferência de ΔT em campo contra psicrômetro ou tabela impressa.
