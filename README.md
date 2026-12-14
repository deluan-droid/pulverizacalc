# PulverizaCalc

Software gratuito e de código aberto (licença MIT) para cálculos de tecnologia de aplicação na pulverização agrícola: calibração de barra, vazão e uniformidade de pontas, pressão, calda, clima (ΔT), cobertura teórica de gotas, capacidade operacional e simulação (barra e drone).

Parte da família de softwares da BenoGust (SecaCalc, IrriCalc, ValorCalc), com cor própria verde campo (#2E7D32, a confirmar).

## Status

Em desenvolvimento. As telas web já estão ligadas ao motor de cálculo e testadas, mas **nada foi publicado**: não há release nem endereço público.

## Estrutura (monorepo npm workspaces, TypeScript estrito)

```
packages/core/   motor de cálculo puro (sem dependências de runtime), testes e casos dourados
apps/web/        telas em Vite + React + TypeScript, offline, importando só pulverizacalc-core
  src/calc/      ponte tela → motor (sem fórmulas)
  src/lib/       leitura/formatação de números PT-BR e tradução dos códigos do motor
  src/estado/    estado compartilhado, exemplos e persistência local versionada
  src/telas/     Calibração, Bicos e pressão, Calda, Clima, Cobertura, Simulação, Relatório
  src/test/      testes de UI (Vitest + Testing Library + axe-core)
  qa/e2e.mjs     QA no navegador (Chromium via Playwright disponível na máquina)
docs/            plano, especificação, QA de UI/UX e checklist de supervisão
```

Regra central: **nenhuma fórmula na UI**. A tela só coleta a entrada, chama o motor, traduz os códigos de erro/aviso para PT-BR e formata (vírgula decimal, unidades). Um teste varre o código da UI e falha se aparecer conta de cálculo.

## Como rodar

Requer Node 22.12 ou mais novo.

```bash
npm ci
```

```bash
npm run dev
```

Abre o app em modo de desenvolvimento (endereço mostrado no terminal).

## Como testar

```bash
npm run typecheck
```

```bash
npm test
```

Roda os testes do motor (103, incluindo os 69 casos dourados) e os de UI (125).

QA no navegador, sobre o build de produção (usa o Playwright já instalado na máquina; não é dependência do projeto):

```bash
npm run build
```

```bash
npm run qa:e2e
```

## Como gerar o build

```bash
npm run build
```

Gera `apps/web/dist/`, um site estático que funciona sem rede depois da primeira abertura. Sem CDN, sem fontes externas, sem analytics, sem telemetria. Os dados ficam só no aparelho (`localStorage`, chave `pulverizacalc:v1`), com botões para limpar e restaurar os exemplos e exportação em JSON.

## Limites de segurança

- O PulverizaCalc faz contas com os números que o usuário traz da bula e do receituário agronômico. **Não recomenda produto, dose nem momento de aplicação e não autoriza aplicação.**
- A bula e o receituário mandam; entre os limites informados vale sempre o mais restritivo.
- O módulo de clima só informa "dentro" ou "fora dos limites informados".
- Limiares sem fonte confirmada aparecem como **provisórios** e são editáveis ou substituíveis pelos da bula.
- Não substitui o responsável técnico. Use EPI conforme a bula e a NR-31.

## Documentação

- [Plano do produto e MVP](docs/plano.md)
- [Especificação executável](docs/especificacao.md)
- [QA de UI/UX](docs/QA-UI-UX.md)
- [Checklist de supervisão](docs/SUPERVISAO-MARGARETE.md)
- [Motor de cálculo](packages/core/README.md)

Protótipo das telas no Google AI Studio: https://aistudio.google.com/apps/97770858-4af5-4aee-a05c-bd5f827b58fd?showPreview=true

## Licença

MIT. Veja [LICENSE](LICENSE).
