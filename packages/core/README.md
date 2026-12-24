# pulverizacalc-core

Motor de cálculo puro do **PulverizaCalc** em TypeScript. Sem React, sem DOM, sem armazenamento, sem rede, sem telemetria e sem dependências de runtime. Só `typescript` e `vitest` como dependências de desenvolvimento.

> **Limites de segurança.** O núcleo **não recomenda produto nem dose** e **não autoriza aplicação**. A bula e o receituário agronômico mandam, e vale sempre o limite mais restritivo. O status de clima é só `WITHIN_LIMITS` ou `OUTSIDE_LIMITS`, ou seja, "dentro/fora dos limites informados". Nunca é "ideal", "liberado", "apto", "pode aplicar" nem "trocar bico". Um teste automatizado barra essas palavras no código.

## Como rodar
Na raiz do repositório (workspaces `packages/core` e `apps/web`):
```bash
npm install --legacy-peer-deps
npm test
npm run typecheck
npm run build   # app web
```
Requer Node 18 ou mais novo (testado com Node 22).

## Um motor só
Toda fórmula agronômica do app web (`apps/web`) vive aqui; o app só importa `pulverizacalc-core`. Um teste do app (`apps/web/src/test/sem-formulas.test.ts`) varre a AST e falha se aparecer conta fora das exceções documentadas.
Funções com `Result` validam a entrada. Para as telas, que já validam os campos por conta própria e aceitam faixas mais largas, existem as fórmulas sem validação (`requiredNozzleFlow_L_min`, `appliedRate_L_ha`, `flowAtPressure_L_min`, `pressureForFlow_bar`, `fieldCapacity_ha_h`, `wetBulbPsychrometric_C`…): são a definição única da fórmula e as funções com `Result` chamam as mesmas.
Os módulos portados do app (`tire`, `drone`, `tankMix`, `sprayMap`) mantêm os nomes de campo de saída das telas (sufixos `M`, `Cm`, `LHa`); renomear para o padrão `unidade_no_nome` fica para a Fase 2.

## Convenções
- **Toda grandeza tem a unidade no nome**: `flow_L_min`, `spacing_m`, `rate_L_ha`, `speed_km_h`, `pressure_bar`, `efficiency_pct`, `temp_C`, `rh_pct`, `dropletDiameter_um`.
- **Cada função pública recebe um objeto** e devolve um `Result`:
  `{ ok: true, value, warnings }` ou `{ ok: false, errors }`. Erros e avisos são **códigos estáveis** (`E_OUT_OF_RANGE`, `W_DELTA_P_GT_20PCT`…), com `field`, `value`, `min`, `max` e `hint` quando houver. O texto PT/EN fica com a UI.
- **O cálculo é feito em float pleno.** Arredondamento só em `format.ts` (`roundTo`, `roundSignificant`, `hoursToHM`), para apresentação.
- **Zero, negativo, NaN e ±Infinity são rejeitados** em todas as funções de cálculo. As exceções são documentadas: volume coletado = 0 (é a ponta entupida), vento = 0 (calmaria), altitude ≤ 0 e tempo de abastecimento = 0.
- As conversões de `units.ts` são auxiliares matemáticos puros e não validam domínio.

## API (unidades)
| Módulo | Função | Entradas principais | Saída principal |
|---|---|---|---|
| calibration | `nozzleFlowRequired` | rate_L_ha, speed_km_h, spacing_m | flow_L_min = Q·V·E/600 |
| calibration | `applicationRate` | flow_L_min, speed_km_h, spacing_m | rate_L_ha = 600q/(V·E) |
| calibration | `speedForRate` / `spacingForRate` | inversos | speed_km_h / spacing_m |
| calibration | `speedFromStopwatch` | passes[{distance_m, time_s}] | speed_km_h (média das passadas), spread_pct |
| calibration | `calibrationCheck` | measuredFlow_L_min, speed_km_h, spacing_m, targetRate_L_ha, tolerance_pct? | rate_L_ha, deviation_pct, requiredFlow_L_min, status |
| calibration | `boomFlow` | nozzleCount (inteiro), flow_L_min | totalFlow_L_min |
| calibration | `effectiveWidth` | nozzleCount (inteiro), spacing_m | width_m = n·E |
| calibration | `tankAutonomy` | tankCapacity_L, rate_L_ha, fieldCapacity_ha_h | area_ha, time_min |
| nozzles | `nozzleCollection` | samples[{volume_mL, time_s}], nominalFlow_L_min?, requiredFlow_L_min?, thresholds? | por ponta: flow_L_min, clogged, deviationFromMean_pct, wear_pct, regulation_pct, flags; mean, median, cv_pct |
| nozzles | `nozzleSingleCheck` | measuredFlow_L_min, nominalFlow_L_min, requiredFlow_L_min, measuredPressure_bar | wear_pct, regulation_pct, pressureForRequired_bar |
| pressure | `pressureForFlow` | pressure1_bar, flow1_L_min, flow2_L_min, range? | pressure2_bar = P1·(q2/q1)², deltaP_pct |
| pressure | `flowAtPressure` | pressure1_bar, flow1_L_min, pressure2_bar | flow2_L_min |
| pressure | `isoNominalFlow` | isoCode ("01"…"10") | flow_L_min a 3 bar (derivado) |
| pressure | `selectIsoCode` | requiredFlow_L_min, codes?, range? | selected (código com pressão mais perto de 3 bar), candidates |
| mix | `mixPlan` | rate_L_ha, tankCapacity_L, products[{id, kind, dose}], area_ha? | fullTank, haPerTank_ha, totalSpray_L, loadCount, fullLoadCount, lastLoad, totals |
| climate | `wetBulbPsychrometric` | temp_C, rh_pct, altitude_m | wetBulb_C, deltaT_C, pressure_kPa |
| climate | `wetBulbStull` | temp_C, rh_pct | só conferência (nível do mar) |
| climate | `evaluateClimate` | temp_C, rh_pct, wind_km_h, altitude_m, limitSets[] | status, deltaT_C, effectiveLimits (com a fonte que governou), violations |
| climate | `mostRestrictiveLimits` | limitSets[] | limite efetivo por parâmetro |
| coverage | `theoreticalDropletDensity` | rate_L_ha, dropletDiameter_um | density_per_cm2, assumptions |
| capacity | `fieldCapacity` | speed_km_h, workingWidth_m (barra ou faixa de drone), efficiency_pct | capacity_ha_h = V·L·ef/10 |
| capacity | `operationPlan` | area_ha, fieldCapacity_ha_h, rate_L_ha, tankCapacity_L, refillTime_min, **efficiencyIncludesRefill**, workday_h? | sprayTime_h, loadCount, refillCount, refillTime_h, total_h, workdays, autonomy |

Tipos de dose em `mixPlan` (o núcleo não sugere valor):
- `PER_AREA_L_HA`: dose·carga/Q (L).
- `PER_AREA_KG_HA`: dose·carga/Q (kg). **Não desconta volume de água** e emite o aviso `W_SOLID_VOLUME_IGNORED`.
- `CONCENTRATION_ML_PER_100L`: c·carga/100 (mL), convertido para L. Independe de Q.
- `ADJUVANT_PCT_V_V`: %·carga/100 (L). Independe de Q.

## Premissas
- **Q é sempre o volume calibrado informado.** O núcleo não presume valor.
- **Pressão é no bico.** q ∝ √P é uma aproximação: o expoente real varia por modelo de ponta.
- **Vazão nominal ISO derivada.** O código indica gal US/min a 40 psi, convertido a 3 bar pela lei do orifício, dando cerca de código × 3,948 L/min. Não há tabela de fabricante. **Conferir contra o texto da ISO 10625 adquirida.**
- **Mudança de pressão acima de ±20%** gera aviso, porque muda o espectro de gotas.
- **Psicrometria FAO-56 com pressão por altitude.** Stull serve só como conferência.
- **Cobertura** é a densidade teórica máxima (gota única, deposição total, alvo plano). Não é comparável a papel hidrossensível.
- **`operationPlan`:**
  - começa com o tanque cheio;
  - reabastecimentos = cargas − 1;
  - não inclui deslocamento até o ponto de água nem janela climática;
  - `efficiencyIncludesRefill` é **obrigatório** (evita contar o abastecimento duas vezes).
- **Ponta entupida** é a que tem q = 0 ou q < 50% da mediana. Ela é excluída da média e do CV.

## Limiares PROVISÓRIOS (sem fonte confirmada, pendentes de decisão do Alan)
| Constante | Valor | Onde |
|---|---|---|
| `DEFAULT_CALIBRATION_TOLERANCE_PCT` | ±5% | calibration |
| `DEFAULT_PASS_SPREAD_PCT` | 5% entre passadas | calibration |
| `MIN_PASS_TIME_S` | 10 s | calibration |
| `DEFAULT_NOZZLE_THRESHOLDS` | uniformidade ±5%, desgaste ±10%, regulagem ±5%, entupida < 50% da mediana | nozzles |
| `DEFAULT_CLIMATE_LIMITS_PROVISIONAL` | vento 3–10 km/h, T máx. 30 °C, UR mín. 55%, ΔT 2–8 °C | climate |
| Aviso de ΔP | ±20% | pressure |
| Adjuvante alto | > 5% v/v (só aviso) | mix |

O protótipo usava vento até 15 km/h. Aqui o padrão provisório é 10 km/h, que é o mais conservador. Sempre que um limite provisório governa a decisão, sai o aviso `W_PROVISIONAL_DEFAULT_LIMIT_GOVERNS`.

**Limites duros de validação** (para pegar erro de unidade):
- espaçamento 0,25–1,0 m (50 bloqueia, com a pista `POSSIBLE_CM_INPUT`);
- velocidade 2–40 km/h, com aviso fora de 3–25;
- eficiência 30–95% (0,70 bloqueia, com a pista `POSSIBLE_FRACTION_INPUT`);
- UR 5–99%;
- T −10 a 50 °C;
- largura 0,5–60 m;
- diâmetro de gota 10–2000 µm;
- pressão 0,1–30 bar.

## Testes
- `tests/fixtures/dourados.json` traz os casos dourados com tolerância por caso. `tests/dourados.test.ts` lê o JSON, que pode ser reaproveitado por qualquer linguagem.
- `tests/propriedades.test.ts` cobre:
  - ida e volta de unidades e de fórmulas;
  - monotonicidade;
  - regra do mais restritivo;
  - pureza (sem DOM, rede ou React, e sem palavras de autorização/recomendação);
  - `package.json` sem dependências de runtime.

## Integração

O núcleo já está integrado neste repositório em `packages/core/`, com CI rodando `npm run typecheck` e `npm test` a cada push.

Próximo passo: na UI do protótipo, substituir as funções de cálculo por chamadas a `packages/core/src/index`, um módulo por vez, conferindo cada tela contra os casos dourados, e traduzir os códigos de erro/aviso para texto só na camada de tradução da UI.
