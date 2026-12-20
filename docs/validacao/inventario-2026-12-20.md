# PulverizaCalc: inventário e auditoria de 20/12/2026

Legenda: **V** = fato verificado nesta sessão (comando rodado ou código lido); **I** = inferência; **E** = pendência externa.

## 1. Onde está cada coisa

| Item | Estado | |
|---|---|---|
| Repositório | `deluan-droid/pulverizacalc`, visibilidade PUBLIC | V |
| Branch de trabalho | `aistudio/telas-pulverizacalc`, topo `7a94df3`; os 6 commits citados (194ac03, 88e7a5b, 017c6a5, e0fe0ba, fe1609e, 7a94df3) conferem | V |
| Worktree local da branch | `C:\Users\aland\AppData\Local\PulverizaCalc\wt-aistudio` (fora do caminho com `#`) | V |
| Código atual | `docs/telas-aistudio/codigo-aistudio-2026-12-19/` (55 arquivos .ts/.tsx, package.json próprio) | V |
| PR #1 | ABERTO, MERGEABLE, head `54e7c64`, base `main` `0137f7b`, sem merge | V |
| `packages/core` na branch | idêntico ao da `main` (12 arquivos); o PR #1 tem +1.461 linhas no core | V |
| Contexto | zip extraído em `C:\Users\aland\AppData\Local\Temp\claude\s\520324904536\scratchpad\ctx-1220\` (58 arquivos) | V |
| Trabalho antigo não commitado | `C:\Users\aland\AppData\Local\PulverizaCalc\wt` (branch `claude/telas-aistudio`, 141 entradas sem commit, telas de 15/12 ligadas ao `packages/core`) | V |

## 2. Testes, typecheck e build (rodados agora no código de 19/12)

| Comando | Resultado | |
|---|---|---|
| `npm install --legacy-peer-deps` | ok, 198 pacotes | V |
| `npx tsc --noEmit` (TypeScript 7.1.2) | saída 0 | V |
| `vitest run` (via `npx -p node@22`) | 5 arquivos, 27/27 passam | V |
| `vite build` | ok em 402 ms, aviso de chunk acima de 500 kB | V |

Observações: `package.json` não tem script `test` (V). O `npm install` gerou `package-lock.json` não versionado (V). Os 25 casos de `goldenTests.ts` rodam só dentro do app, não no vitest (V).

## 3. Telas ligadas ao motor campo a campo

Resumo: as 8 telas de cálculo passam por `calculateAll` em `utils/calculations.ts`, que delega a `src/calc/*`, e o relatório lê o mesmo resultado (V). **Mas o motor é próprio do app: zero importações de `packages/core`** (V). Hoje há dois motores paralelos.

| Tela | Função | Na tela | No relatório |
|---|---|---|---|
| Calibração | calculateCalibration | sim | parcial (3 linhas; alertas, coleta e altura fora) |
| Velocidade | calculateSpeedCapacity | sim | sim |
| Bicos | calculateNozzles | sim | parcial (alertas e recomendados fora) |
| Papel/gotas | calculateDropletUniformity | sim | parcial |
| Calda | calculateDilutionTank | sim | parcial |
| Clima | calculateWeatherDeltaT | sim | parcial (faixa e alertas fora) |
| Simulação | calculateOperationSim | sim | parcial |
| Drone | calculateDroneSprayer | sim | parcial |
| Relatório, Gestão, Fontes | exibição | n/a | n/a |

Folga do pneu fica fora de `calculateAll`: a tela, o croqui e o relatório chamam `calcTireRowClearance` cada um com entradas e padrões próprios (V). Os 6 casos de folga batem rodando a função (26,0; 21,0; 6,0; 4,0; sobreposição 1,5; 1,0 cm) e têm teste em `spec.test.ts` T12 (V).

## 4. Lacunas por severidade

### Crítica
1. **Dois motores.** O app de 19/12 tem motor próprio (`src/calc`, `utils/calculations.ts` com 2.045 linhas) e não usa `packages/core`. As mesmas grandezas (vazão, taxa, pressão, capacidade, CV, Delta T, calda) existem nos dois (V). Contraria o roteiro ("toda fórmula fica em packages/core").
2. **Catálogo já exposto em repositório público.** Os 198 modelos estão na branch de um repositório PUBLIC, com licença marcada como "confirmar autorização antes de distribuição pública ampla" (V). As autorizações não chegaram (E). A Magnojet entrou por "espelho", não por fonte oficial (V pelo contexto).
3. **Padrão inventado em campo fora da tela.** Simulação usa `nozzleSpacing ?? 0,5`, `boomHeight ?? 0,5`, `fanAngle || 110` sem esses campos na tela, e o resultado sai como válido na tela e no relatório (V, `calculations.ts:1646-1651`). Folga do pneu mostra risco com bitola 2,80 e linha 0,50 inventadas quando o campo está vazio (V, `ScreenWorkspace.tsx:1482-1491`).
4. **Delta T salta de método com 1 m de altitude.** Stull a 0 m e Magnus acima disso: 32 °C e 45 % dão 8,93 a 0 m e 9,27 a 1 m (V, rodado pelo agente; troca de método confirmada em `clima.ts:128`). Pode mudar a faixa exibida.

### Alta
5. **Limiar fixo na tela ignora o limiar editável.** O selo da calibração usa 5 % e 10 % fixos (V, `ScreenWorkspace.tsx:639-641`), mas os limiares são editáveis em Gestão; os avisos de velocidade, eficiência, autonomia e recarga também ficam fixos no componente (V).
6. **Campo vazio vira zero** em Ferramentas Pro (PWM, custo do erro, transecto) e no Registro de operação (V). O Registro vem pré-preenchido (vento 8, temperatura 27, umidade 55, Delta T 6) e o Delta T é digitado, não vem da tela de clima (V).
7. **Linguagem.** Aparecem "faixa ideal", "Delta T máximo ideal", "Recomenda-se a troca da ponta", "Recomendador Top-5" e "Altura na faixa recomendada" (V). "Liberado", "aprovado" e "seguro para" não aparecem (V).
8. **Relatório parcial:** alertas e análises ficam fora em 6 das 8 telas (V). Sem PDF consolidado auditável (E, já listado).

### Média
9. Dois cálculos de CV com regras diferentes (`estatistica.ts` e `ferramentasPro.ts`) (V).
10. Código morto: D7 do drone nunca dispara; `compararComReferencia` e `calcLarguraBarra` só nos testes (V).
11. Dependências sem uso para app offline: `@google/genai`, `express`, `dotenv`, `motion`, mais `.env.example` com GEMINI_API_KEY (V).
12. Sem script `test`; os 25 casos dourados in-app não rodam no CI (V).
13. Bundle acima de 500 kB (V).

### Pendência externa (não depende de código)
14. Respostas dos 7 fabricantes até 15/01/2027 (E).
15. Validação de campo do papel hidrossensível (E).
16. Teste com operador e técnico reais, exigido no plano §11 (E).
17. Tabelas vigentes Hypro/Arag e cone TeeJet (E).
18. Decisão do Alan sobre PR #1 e formato do executável (E). O plano §6 previa Python desktop; o produto hoje é web React (V); drone estava fora do escopo no plano §7 e entrou depois (I: decisão posterior do Alan).

## 5. Fases propostas até março de 2027 (nada executado)

| Fase | Período | Entrega | Critério |
|---|---|---|---|
| 1. Um motor só | até 31/12 | Levar o app de 19/12 para `apps/web`; mover para `packages/core` o que falta lá (folga do pneu, simulação de mapa, diagnóstico do papel, PWM, transecto); app passa a importar só o core; um único método de Delta T com fonte | `sem-formulas` verde; casos dourados e T12 no `npm test` da raiz |
| 2. Lacunas críticas e altas | até 10/01 | Itens 3 a 7: sem padrão inventado, limiares só de `limiares.ts`, campo vazio bloqueia, linguagem revisada; teste de contrato por tela | teste por tela; busca de termos limpa |
| 3. Relatório e dados | até 20/01 | Relatório completo e PDF a partir do mesmo estado, JSON, persistência versionada | relatório bate com tela e core |
| 4. Catálogo conforme respostas | 16 a 31/01 | Catálogo ajustado às respostas: incorpora o autorizado, rebaixa ou retira o sem resposta | nenhum dado sem licença na distribuição |
| 5. QA e executável | fevereiro | QA 1280/360, offline, `.bat` testado, executável MIT | evidência e prints |
| 6. Teste real | fevereiro | Operador e técnico reais; papel hidrossensível contra referência | registro dos erros de uso |
| 7. Decisão de lançamento | março | Relatório final; Alan decide PR, merge e release | nada publicado sem ordem |

Decisões que só o Alan toma antes da Fase 1: qual método de Delta T vale; o que fazer com o catálogo já público na branch; destino do trabalho não commitado em `wt`.
