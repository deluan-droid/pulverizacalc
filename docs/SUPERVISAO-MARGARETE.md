# Checklist de supervisão: telas ligadas ao motor (PulverizaCalc)

Para a Margarete conferir e reportar ao Alan.
**[x]** = verificado executando, nesta sessão em nuvem, em 14/12/2026.
**[ ]** = não verificado aqui ou pendente de decisão/ação do Alan.
Detalhe de cada item de QA em [QA-UI-UX.md](QA-UI-UX.md). O checklist anterior, só do motor, continua em `packages/core/SUPERVISAO-MARGARETE.md`.

## 1. O que o repositório já tinha (preservado)
- [x] `packages/core/`: motor completo (12 módulos), 103 testes, 69 casos dourados em `tests/fixtures/dourados.json`, CI de typecheck e testes.
- [x] `docs/plano.md` e `docs/especificacao.md`, `README.md`, `LICENSE` (MIT), `.gitignore`.
- [x] Nenhum arquivo de cálculo do motor foi alterado. Mudanças em `packages/core`: só `package.json` (campos `types`/`exports` para o workspace e versões de `typescript`/`vitest` de desenvolvimento) e remoção do `package-lock.json` próprio (o lock passa a ser o da raiz).
- [x] Não havia telas no repositório; o protótipo do AI Studio não foi aberto (exige o login do Alan). As telas foram recriadas a partir de `docs/especificacao.md` e do escopo pedido.

## 2. Fórmulas só no motor
- [x] `apps/web` importa o motor só como pacote `pulverizacalc-core` (npm workspaces).
- [x] A UI só coleta entrada, chama o core, traduz códigos para PT-BR e formata.
- [x] Prova automatizada: teste varre a AST de todo `apps/web/src` e barra `*`, `/`, `**`, `Math.*` de cálculo e constantes das fórmulas. Única exceção documentada: ms → s do cronômetro.
- [x] Teste de mutação: fórmula injetada numa tela foi pega.

## 3. Casos dourados
- [x] Motor: 69 casos, 103 testes passando.
- [x] Telas: todos os casos da lista do pedido reproduzidos digitando na tela (Calibração, Bicos, Pressão, Calda, Clima, Cobertura, Simulação). 125 testes de UI passando.
- [x] Diferenças de arredondamento explicadas (9,774 × 9,767 h; 4,848 × 4,84 bar; código ISO derivado 2,71 × catálogo 2,70). Ver QA seção 10.

## 4. Unidades
- [x] Unidade ao lado de cada campo e de cada resultado (L/ha, L/min, km/h, m, bar, %, °C, µm, ha/h, h, min).
- [x] Vírgula decimal na tela; aceita vírgula ou ponto na entrada; milhar com ponto só na exibição.
- [x] Erro de unidade vira mensagem clara: espaçamento 50 (provável cm), eficiência 0,70 (provável fração, não convertida).

## 5. Validação
- [x] Campo vazio, inválido ou fora da faixa: mensagem PT-BR junto ao campo, sem travar.
- [x] Nenhum NaN/Infinity na tela, em nenhuma aba, com exemplos ou vazia.
- [x] Todos os códigos de erro/aviso do motor com tradução própria (teste automático).
- [x] Flag "eficiência inclui abastecimento" é obrigatória na Simulação (sem resposta, não calcula).

## 6. Linguagem sem autorização
- [x] Clima só "dentro/fora dos limites informados", com regra do mais restritivo e fonte que governa.
- [x] Aviso visível no Clima e aviso legal no rodapé e no relatório: bula/receituário mandam; o app não recomenda produto/dose nem autoriza aplicação.
- [x] Teste barra palavras de autorização/recomendação na tela renderizada e no código da UI.
- [x] Teste de mutação: "Condições ideais" injetado foi pego.

## 7. QA executado
- [x] Instalação limpa, typecheck dos dois workspaces, testes (103 + 125 = 228), build de produção.
- [x] QA no Chromium: 57/57 (responsivo 360 e 1280 px, axe WCAG AA com contraste, alvos ≥ 44 px, foco visível, teclado, offline, persistência, impressão em PDF, exportação JSON, nenhuma requisição externa).
- [ ] Celular real, leitor de tela real, sol, impressão fora do Chromium: pendência do Alan.

## 8. Versionamento sem publicar
- [x] Trabalho na branch `claude/eager-volta-04e3b5` (branch de trabalho desta sessão), em commits lógicos.
- [x] Primeiro push recusado pelo GitHub (HTTP 403: app Claude sem acesso de escrita). Depois que o Alan instalou o app Claude só neste repositório, o push da branch foi feito (só a branch, sem force-push).
- [x] PR de revisão para a `main`: [deluan-droid/pulverizacalc#1](https://github.com/deluan-droid/pulverizacalc/pull/1), aberto e **não mesclado**.
- [x] **Nada foi mesclado, publicado, lançado (release) nem implantado (deploy).** Sem force-push, sem reescrever histórico, sem segredos nem `.env`.

## 9. Pendências do Alan
1. **Limiares provisórios sem fonte** (continuam marcados como provisórios na tela):
   - clima: vento 3 a 10 km/h, T máx. 30 °C, UR mín. 55%, ΔT 2 a 8 °C;
   - tolerância de calibração ±5%; uniformidade ±5%; desgaste ±10%; regulagem ±5%; entupida < 50% da mediana;
   - aviso de ΔP ±20%; adjuvante alto > 5% v/v.
2. **ΔT em campo**: conferir o psicrométrico FAO-56 contra psicrômetro ou tabela impressa.
3. **Vazão ISO derivada** (≈ código × 3,948 L/min a 3 bar): conferir contra a ISO 10625 adquirida.
4. **Revisar e decidir o PR** [deluan-droid/pulverizacalc#1](https://github.com/deluan-droid/pulverizacalc/pull/1): merge, publicação, release e deploy são só do Alan.
5. **Testes em aparelho real**: celular no campo, leitor de tela, offline por HTTPS no endereço definitivo.
6. **Cor e identidade**: verde campo proposto (`#2E7D32`/`#1B5E20`), a confirmar.
7. **Escopo ainda fora destas telas** (previsto na especificação, não pedido agora): papel hidrossensível, altura de barra, catálogo/cadastro de pontas, histórico de registros, CSV, importação de JSON, modo escuro, idioma EN, checklist regulatório de drone.
