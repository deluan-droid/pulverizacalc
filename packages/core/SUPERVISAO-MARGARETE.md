# Checklist de supervisão: pulverizacalc-core

Para a Margarete conferir e reportar ao Alan.

> Registro histórico da entrega do motor isolado. A supervisão atual (motor + telas) está em `docs/SUPERVISAO-MARGARETE.md`.
**[x]** = verificado **executando**, nesta sessão em nuvem, em 14/12/2026.
**[ ]** = não verificado aqui ou pendente.

## 1. Isolamento e repositório
- [x] Tudo criado em `/home/user/pulverizacalc-core/`, pasta nova. `/home/user` estava vazia antes.
- [x] Sem `.git` na pasta nem acima dela (`git rev-parse` → "not a git repository"; `find` sem `.git`).
- [x] Nenhum `git init`, commit, push ou PR. Nenhum repositório conectado.
- [x] Nenhum arquivo alterado fora da pasta. A única exceção foi uma cópia temporária no scratchpad da sessão para o teste de mutação, apagada em seguida.
- [x] Nenhuma alteração no protótipo do AI Studio. O link não foi aberto: ele exige o login Google do Alan.

## 2. Pureza do núcleo
- [x] `package.json` sem `dependencies`. Os `devDependencies` são só `typescript` e `vitest` (o teste automatizado confere).
- [x] Sem `window`, `document`, `localStorage`, `fetch`, `navigator` ou React, e sem import fora de `./` em `src/` (o teste varre os 12 módulos).
- [x] Sem palavras de autorização ou recomendação no código: ideal, liberado, apto, pode aplicar, trocar bico, recomend…, approved, safe to spray, replace nozzle (o teste varre).
- [x] O status de clima é só `WITHIN_LIMITS` ou `OUTSIDE_LIMITS`.
- [x] `tsconfig` em modo `strict` e `lib: ES2022` sem DOM. Usar `window` ou `localStorage` nem compila.
- [x] Funções sem estado e sem relógio ou aleatoriedade (determinísticas). O gerador aleatório existe só nos testes, com semente fixa.

## 3. Fórmulas × casos dourados
- [x] **69 casos dourados** em `tests/fixtures/dourados.json`, por grupo:
  | Grupo | Casos |
  |---|---|
  | calibração | 11 |
  | coleta | 4 |
  | pressão | 7 |
  | calda | 8 |
  | clima | 13 |
  | cobertura | 3 |
  | simulação | 3 |
  | validação | 20 |
- [x] Todos os exemplos das telas do protótipo reproduzidos:
  - 156,0 L/ha;
  - 8,00 km/h;
  - 13,44 ha/h;
  - 48 bicos e 48,0 L/min;
  - diluição de 100 ha;
  - ΔT 5,90 (Stull);
  - simulação de 100 ha.
- [x] Correções conceituais da curadoria cobertas por teste:
  - desgaste × regulagem separados (−3,4% / +14% / 2,31 bar);
  - sólido em kg não desconta água;
  - última carga em múltiplo exato = 2 000 L;
  - eficiência com ou sem abastecimento.
- [x] Dois valores esperados ficaram mais precisos que os do pedido (mudou o valor de referência, não a fórmula):
  - **P2 com código 03 (1,18)**: o exato é **4,848 bar**. A curadoria tinha arredondado para 4,84.
  - **Simulação**: o total exato é **9,774 h** (9 h 46,4 min); o 9,767 do pedido é 9h46 truncado. A autonomia exata é **59,524 min**.
- [x] Teste de mutação: trocar `/600` por `/6000` e o status por "IDEAL…" derrubou 7 testes. A suíte detecta erro real.
- [ ] Os ΔT psicrométricos ainda não foram conferidos contra tabela psicrométrica impressa ou norma. A referência é a formulação FAO-56 implementada aqui, com tolerância ±0,1 °C.
- [ ] A vazão nominal por código ISO (≈ código × 3,948 L/min a 3 bar) ainda não foi conferida contra o texto da ISO 10625.

## 4. Unidades
- [x] Toda grandeza pública tem a unidade no nome (`_L_min`, `_L_ha`, `_km_h`, `_m`, `_bar`, `_pct`, `_C`, `_um`, `_ha_h`, `_min`, `_h`).
- [x] Ida e volta testada para L/min↔mL/s, km/h↔m/s, bar↔kPa↔psi, ha↔m², m↔cm e mL↔L (300 amostras cada, erro relativo < 10⁻¹²).
- [x] Arredondamento só em `format.ts`. Nenhum módulo de cálculo importa `format.ts`.

## 5. Validação
- [x] E = 50 bloqueia (`E_OUT_OF_RANGE`, pista `POSSIBLE_CM_INPUT`).
- [x] q = 0, V = 0, V < 0, NaN, +Infinity e −Infinity bloqueiam, com código.
- [x] Eficiência 0,70 no campo em % bloqueia como 0,70% (pista `POSSIBLE_FRACTION_INPUT`); nunca vira 70%.
- [x] UR 100 e UR 3 bloqueiam; T 55 bloqueia; V 45 bloqueia; V 2,5 passa com aviso.
- [x] Nº de bicos não inteiro bloqueia. Código ISO desconhecido, produtos acima da carga e todas as pontas entupidas também bloqueiam.
- [x] Flag `efficiencyIncludesRefill` ausente bloqueia.

## 6. Execução
- [x] `npm install`: ok (registro npm acessível).
- [x] `npm run typecheck`: sem erros.
- [x] `npm test`: **103 testes, 103 passaram, 2 arquivos**. São 70 em `dourados.test.ts` (69 casos + 1 de cobertura de grupos) e 33 em `propriedades.test.ts`.
- [ ] Não rodado em Windows nem dentro do app. Só Node 22 em Linux.

## 7. Pendências que são só do Alan
1. **Fontes dos limiares provisórios:**
   - vento 3–10 km/h (o protótipo usava 15);
   - T máx. 30 °C, UR mín. 55%, ΔT 2–8 °C;
   - tolerâncias de calibração (±5%), uniformidade (±5%), desgaste (±10%) e regulagem (±5%);
   - critério de entupida (< 50% da mediana).
2. Se a eficiência de campo padrão inclui ou não o abastecimento (o núcleo exige que a UI informe).
3. Se o produto sólido terá campo de densidade (hoje o volume é desprezado, com aviso).
4. Conferir a vazão ISO derivada contra a norma adquirida.
5. Escopo de equipamento: barra e drone (por largura de faixa) estão cobertos. Turboatomizador e costal não.
6. Integração ao repositório: núcleo copiado para `packages/core/` do repo local `pulverizacalc-repo`, com CI de typecheck e testes. Falta só o Alan criar o repositório vazio público `pulverizacalc` no GitHub e liberar na seleção da integração para o push único.
7. Se o núcleo TS passa a ser a fonte única. Isso fecha a decisão TS × Python da curadoria.
