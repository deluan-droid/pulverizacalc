# PulverizaCalc: Fase 4, segurança agronômica e linguagem

Regra do produto: o software ajuda a calcular e nunca recomenda aplicar. Verde quer dizer só "dentro dos limites informados". Dose vem do usuário, da bula ou do receituário. Onde há mais de um limite, vale o mais restritivo.

Escopo da varredura: todos os textos visíveis (strings, templates e JSX) de `apps/web/src`: i18n, data, components, calc, regras, relatorio, utils. A varredura foi feita por AST (a mesma do teste `termos-proibidos`) com uma lista ampla de termos em PT e EN (seguro, apto, permitido, autoriza, adequad, ótim, perfeit, favorável, bom/boa, correto, OK, safe, ideal, optimal, suitable, allowed, good to, ok to, proper, entre outros) e cada ocorrência foi avaliada no contexto.

## 1. Ocorrências corrigidas (22)

PT e EN do mesmo texto contam como uma ocorrência. Linhas valem para o estado atual dos arquivos.

| # | Arquivo:linha | Antes | Depois | Motivo |
|---|---|---|---|---|
| 1 | i18n/translations.ts:567 e 1415 | "Pronto" / "Ready" (barra de status) | "Sem erro de campo" / "No field error" | "Pronto" soava como "pronto para aplicar". Agora diz só que não há erro de preenchimento. |
| 2 | components/ScreenWorkspace.tsx:1089 | "Condições físicas dentro das faixas de referência" (selo verde do clima) | "Condições físicas dentro dos limites informados" | O verde do clima é só comparação com limites informados. |
| 3 | i18n/translations.ts:1033 e 1878 | "Parâmetros dentro das faixas de referência, a decisão de aplicar cabe ao ..." | "Parâmetros dentro dos limites informados. Isto não autoriza a aplicação: a decisão cabe ao responsável técnico, à bula e ao receituário." | Diz explicitamente que não autoriza. |
| 4 | i18n/translations.ts:1035 e 1880 | "Parâmetros fora das faixas de referência ..." | "Parâmetros fora dos limites informados. A decisão de aplicar cabe ao responsável técnico, à bula e ao receituário." | Mesmo vocabulário do verde. |
| 5 | i18n/translations.ts:1038 e 1883 | "encontram-se nas faixas usuais de referência" | "estão dentro dos limites informados (padrão do app: ...; editáveis em Configurações)" | Deixa claro que os números são padrão editável do app. |
| 6 | i18n/translations.ts:947 e 1792 | "quando em velocidade adequada" / "at proper speeds" | "quando a velocidade está dentro do indicado pelo fabricante" | "Adequada" soava como aprovação. |
| 7 | i18n/translations.ts:1288 e 2133 | "Espaçamento padrão sugerido" / "Suggested default spacing" | "Espaçamento padrão do app (referência de literatura; confirmar no seu campo)" | "Sugerido" soava como recomendação agronômica. |
| 8 | i18n/translations.ts:972 e 1817 | "Capacidade teórica (100%)" | "Capacidade máxima teórica (100%)" | Rótulo obrigatório "máxima teórica". |
| 9 | i18n/translations.ts:1075 e 1919 | "Capacidade operacional teórica" (drone) | "Capacidade operacional máxima teórica" | Idem. |
| 10 | i18n/translations.ts:752 e 1598 | Termo do glossário "Capacidade operacional teórica (ha/h)" | "Capacidade operacional máxima teórica (ha/h)" | Idem. |
| 11 | i18n/translations.ts:928, 936, 1773, 1781 | "capacidade teórica" em subtítulos e notas do drone | "capacidade máxima teórica" | Idem. |
| 12 | regras/interpretacao.ts:635 e 636 | "capacidade teórica X ha/h" (frase do assistente, drone) | "capacidade máxima teórica X ha/h" | Idem. |
| 13 | calc/clima.ts:92 e 93 | "Vento na faixa de referência (a-b km/h)" | "Vento dentro dos limites informados (a-b km/h)" | Vocabulário do verde. |
| 14 | calc/clima.ts:108 e 109 | "GRDC: aceitável 11-14 km/h com baixa deriva" | "GRDC cita 11-14 km/h com pontas de baixa deriva; confirmar na bula" | "Aceitável" soava como autorização. |
| 15 | calc/clima.ts:146 e 147 | "Temperatura na faixa de referência (...)" | "Temperatura dentro dos limites informados (...)" | Vocabulário do verde. |
| 16 | calc/clima.ts:191 e 192 | "Delta T na faixa de referência (... : GRDC)" | "Delta T dentro dos limites informados (...)" | Vocabulário do verde. |
| 17 | calc/clima.ts, alerta de umidade verde (R12-UR-OK) | "Umidade relativa ≥ X% (referência Embrapa Doc. 477)" | "Umidade relativa dentro do limite informado (≥ X%)" | Vocabulário do verde. |
| 18 | components/ReportView.tsx:704 | Diagnósticos D1-D7: "OK" quando vazio | "nenhum disparado" / "none triggered" | "OK" como veredito. |
| 19 | components/NozzleCatalogPanel.tsx:242 e 243 | "aderência à pressão ótima" | "aderência à faixa de pressão de trabalho da ponta e proximidade ao centro dessa faixa. Não é indicação de produto." | "Ótima" soava como recomendação. |
| 20 | data/bicos.ts:115 (só texto) | "AIXR (1-6 bar, ótimo 3-4)" | "AIXR (1-6 bar, faixa citada 3-4)" | "Ótimo". Nenhum número alterado. |
| 21 | i18n/translations.ts:1077 e 1921 | "Parâmetros teóricos de referência, a operação com drone ..." | "Parâmetros de referência, a operação com drone ..." | "Teórico" sem "máxima" não pode aparecer solto. |
| 22 | i18n/translations.ts:1154 e 1998; data/limiares.ts:78 e 442 | Botão "Ler cartão por foto" sem o rótulo; EN "Acceptable rate deviation", "Max acceptable card CV" | Botão "Ler cartão por foto (estimativa por imagem, em validação)"; EN "Tolerable ..." | Rótulo obrigatório da foto no ponto de entrada; "acceptable" trocado por "tolerable". |

Adições (não são trocas de texto):

- components/ScreenWorkspace.tsx:2929: a nota `uniformityInputs.userMeasuredNotice` (contagem e cobertura são informadas pelo usuário; foto é estimativa por imagem) existia em i18n mas nunca era exibida. Agora aparece acima do leitor de foto.
- components/ReportView.tsx:839: seção de referências (ver item 5).

## 2. Ocorrências mantidas (justificativa)

| Arquivo:linha | Texto | Justificativa |
|---|---|---|
| components/DroneRegulatoryPanel.tsx:69 e 70 | "EPI adequado" / "Proper PPE" | Segurança do operador (EPI), não autorização de aplicação. |
| components/DroneRegulatoryPanel.tsx:185, 186, 458 | "Checklist Segurança", "Safety checklist" | Segurança do operador e da operação aérea. |
| i18n/translations.ts:1274, 1300, 2119, 2145 | "ALERTA DE SEGURANÇA" (limites do papel hidrossensível) | É um alerta de cautela, não uma liberação. |
| calc/clima.ts:229 e 230 | "não pulverize sob inversão" | Proibição, não autorização. |
| calc/diagnostico.ts:284 | "Stop spraying and reassess ..." | Aviso de interrupção, não autoriza nada. |
| calc/semaforo.ts:204 e 211 | "Taxa inviável" / "dentro da capacidade máxima do sistema" (R8) | Compara vazão exigida com a capacidade do equipamento; não é veredito agronômico. |
| components/CroquiSvg.tsx:330, 1046; i18n/translations.ts:645, 1493 | "Melhor deslocamento lateral" | Geometria do pneu entre linhas, sem relação com aplicação. |
| components/PaperUniformityExtras.tsx:97 e 98 | "Boas práticas de amostragem" | Procedimento de amostragem do papel, sem veredito. |
| data/ajudaCampos.ts:38 e 39 | "O cartão deve ocupar boa parte da foto" | Instrução de enquadramento. |
| i18n/translations.ts:717 | "conforme orientação técnica" | Remete a quem decide. |
| i18n/translations.ts:572 e 1420 (`testsOk: 'OK'`) | Contador de autotestes do app na barra de status | Resultado dos testes internos de cálculo, não condição de aplicação. |
| components/ReportView.tsx (Badge "ok", `NOME_FRASE.ok = DENTRO`), regras/interpretacao.ts (`nivel: 'ok'`), ScreenWorkspace `emphasis: 'ok'` | Chaves internas de estilo | Não são texto de tela; o texto mostrado é "DENTRO"/"WITHIN". |
| i18n/translations.ts:1262 e 1263 ("Passou", "Falhou") | Rótulos da janela de testes internos | Autotestes do app. |
| Identificadores como `climaVentoIdealMaxKmH`, `R12-V-OK`, `BICO-OK` | Chaves de código | Não aparecem na tela como texto. |

Termo "segurança" no sentido de EPI ou de segurança do operador permanece. Nenhum uso de "seguro/segura" como autorização foi encontrado.

## 3. Estados e cores (B)

- Semáforo (`calc/semaforo.ts`) e alertas de clima (`calc/clima.ts`): o nível `verde` é calculado só por comparação com limiares. O texto do verde agora diz "dentro dos limites informados". O nível geral do clima é o pior entre vento, temperatura, umidade, Delta T, inversão, área sensível e chuva (`worstLevel`).
- Selo de clima na tela: "Condições físicas dentro dos limites informados", sempre acompanhado da nota fixa "Referência técnica. A decisão de aplicar é do responsável técnico, conforme bula e receituário" (`weatherDecisionNotice`).
- StatusBar: "Sem erro de campo". O verde do rodapé continua só como cor de estado do app.
- InterpretacaoPainel e `regras/interpretacao.ts`: frases `ok` usam "dentro" ou "fora" (`dentroFora`) e a frase final do clima diz que "não considera a bula nem autoriza ou proíbe a aplicação". O ícone verde do painel marca "dentro do limite", sem texto de autorização.
- Relatório: selos mostram "DENTRO", "ATENÇÃO", "INFO", "BLOQUEADO"; cores VERDE/AMARELO/VERMELHO são nomes de nível.
- Painel de registro de operação: "Nenhum limite informado da bula foi excedido nestas condições. Isso não é autorização para aplicar."

## 4. Dose (C)

- Cálculo novo (`getEmptyInputs`): `productDose` e a dose de cada produto da calda vêm vazios. Coberto por teste.
- O estado de exemplo (`getInitialExampleInputs`, rotulado "Exemplo carregado" na barra de status) traz dose 2,5 L/ha e produto "Produto 1 (conforme bula)". É dado de demonstração para os cálculos, não sugestão. Pendência: avaliar se o exemplo deve sair com a dose vazia (mudaria testes e valores de golden).
- A ajuda do campo de dose (`data/ajudaCampos.ts`, `productDose`) diz "Dose do produto informada por você, de acordo com a bula e o receituário. O app não indica produto nem dose" e "Copie da bula ou do receituário". Coberto por teste (a tela de calda renderizada cita bula e receituário).
- `data/culturas.ts`: só traz espaçamento entre linhas por cultura (geometria), com o comentário "não é recomendação agronômica". Não há volume nem dose por cultura. O rótulo "Espaçamento padrão sugerido" virou "Espaçamento padrão do app (referência de literatura; confirmar no seu campo)". Nenhum dado removido.

## 5. Resultado de D: limite mais restritivo manda

Como o app combina limites hoje:

- Entre parâmetros do clima: `avaliarClima` (`apps/web/src/calc/clima.ts`) calcula um nível por parâmetro e o nível geral é o pior deles (`worstLevel`). Isso já é "o mais restritivo manda" entre vento, temperatura, umidade, Delta T, inversão, área sensível e chuva.
- Para o mesmo parâmetro há uma única fonte no clima: o limiar editável de `data/limiares.ts` (por exemplo `climaVentoMaxBulaKmH`). O usuário edita esse valor em Configurações; não existe campo separado de limite da bula na tela de clima (exceto o intervalo sem chuva da bula).
- Limites da bula digitados no Registro de operação (`calc/registroOperacao.ts`, `avaliarLimitesBula`) são avaliados em separado e não são combinados com os limiares de clima. O assistente (`regras/interpretacao.ts`) usa só os limiares. Cada fonte gera seus avisos, e nenhuma fonte "libera" o que a outra bloqueia, mas não existe um valor efetivo único.
- Ponto de atenção: com bico de indução de ar, vento entre o limite `climaVentoMaxBulaKmH` e `climaVentoIndArMaxKmH` dá amarelo (e não vermelho), a partir de uma referência GRDC. Se o usuário puser na primeira o limite da bula, o amarelo ameniza o vermelho. É atenção, não verde, e o texto agora manda confirmar na bula.

Decisão: não implementado, por ser maior do que uma correção pequena (mexe no painel de registro, no formato salvo do registro, no relatório e no assistente).

Proposta:

1. Função pura `limiteEfetivo(limiar, bula, sentido)` em `calc/registroOperacao.ts`: para limite máximo devolve o menor, para mínimo o maior, e informa a fonte ("Configurações" ou "bula") que ganhou.
2. O painel de registro avalia contra o limite efetivo e mostra a fonte vencedora no aviso; o registro salvo guarda os dois valores e a fonte.
3. O assistente e o relatório do clima passam a usar o mesmo limite efetivo quando houver limite da bula informado.
4. O relaxamento de bico de indução de ar só vale quando o limite do vento vem do padrão do app, nunca de um valor informado como da bula.
5. Testes: bula mais restritiva vence, limiar mais restritivo vence, empate, só uma fonte, campo vazio (ausente, nunca zero).

## 6. Rótulos obrigatórios (E)

- "máxima teórica": nesta versão não há cobertura teórica de gotas exibida (cobertura vem do usuário ou da foto). O único valor teórico exibido é a capacidade (100% de eficiência), agora sempre "máxima teórica" em tela, relatório, glossário, "Como ler" e interpretação. Teste varre todas as telas e o relatório em PT e EN e falha se aparecer "teórica" solta.
- "simulação": o aviso de simulação aparece na tela de simulação da operação e a seção 7 do relatório traz "Simulação: valores de um modelo com os dados informados, não medições de campo". O "Como ler" do mapa de uniformidade diz "É uma simulação".
- Papel sem diagnóstico nem recomendação: a nota de que contagem e cobertura são informadas pelo usuário passou a ser exibida; testes garantem que a tela não usa "diagnóstico agronômico" nem "recomend".
- Foto: botão, introdução, título do resultado, interpretação e relatório usam "estimativa por imagem (em validação)" / "image estimate (under validation)".

## 7. Referências visíveis (F)

- Tela de Referências (`SourcesView.tsx`, `data/fontes.ts`): lista as 26 fontes F-* e as 58 referências bibliográficas, com busca e cópia de link. Sem alteração.
- Relatório: já havia um bloco "Fontes técnicas utilizadas", mas limitado às 12 primeiras fontes, sem título nem link. Agora a seção "Referências e fontes técnicas" lista todas as fontes de `fontes.ts` com id, título, instituição, ano e link. Nenhuma fonte foi inventada. Teste confere que cada id e cada link de `FONTES` aparece no relatório.

### Fontes do catálogo que não são do fabricante

Dados não alterados. A troca fica para quando os fabricantes responderem. Todos em `apps/web/src/data/catalogoFabricantesExtra.ts`.

| Host | Fabricante do modelo | Modelos | Linhas | Link |
|---|---|---|---|---|
| pt.scribd.com (espelho) | Magnojet | AD-IA11001, AD-IA110015, AD-IA11002, AD-IA110025, AD-IA11003, AD-IA11004, AD-IA11005, AD-IA11006, AD-IA1100067, AD-IA11008, MUG110015, MUG11002, MUG110025, MUG11003, MUG110035, MUG11004, MUG11005, MUG-SI11002, MUG-SI110025, MUG-SI11003, MUG-SI110035, MUG-SI11004, MUG-SI11005, MUG-SI11006 (24) | 9868 a 11970 | https://pt.scribd.com/document/661846721/CATALOGO-2023-V16 |
| www.altekinternational.com (distribuidor) | Lechler | ID 120-01, ID 120-015, ID 120-02, ID 120-025, ID 120-03, ID 120-04, ID 120-05, ID 120-06, ID 120-08, ID 120-10 (10) | 1024 a 1861 | https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf |
| documents.kramp.com (revenda) | Lechler | AD 90-01, AD 120-015, AD 120-02, AD 120-03, AD 120-04 (5) | 1955 a 2403 | https://documents.kramp.com/AD120015C_DK.pdf |
| www.spraytips.co.uk (revenda) | Arag/ASJ | CFA11001, CFA110015, CFA11002, CFA110025, CFA11003, CFA11004, CFA11005, SFA11006, SFA11008, SFA11010 (10) | 8019 a 8703 | https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf |

Hosts que parecem de fabricante ou da marca (wilger.net, teejet.com, spray.widen.net, albuz-spray.com, lechler.com, pentair.com) não foram listados; spray.widen.net é um repositório de arquivos e deve ser confirmado como oficial do TeeJet. Na bibliografia de `data/fontes.ts` (não é catálogo) também há links não oficiais: Scribd (nº 28, ISO 25358), Yumpu (nº 31), revendas e lojas (nº 16, 20, 21, 22, 24, 26, 57) e calculadoras de terceiros (nº 35 a 37).

## 8. Testes novos

- `apps/web/src/test/rotulos-obrigatorios.test.tsx` (16 testes, PT e EN): "máxima teórica" em todas as telas, no relatório e na interpretação; aviso de simulação na tela de simulação e na seção 7 do relatório; foto com "estimativa por imagem (em validação)"; nota do papel; clima com "dentro dos limites informados", nota de não autorização e sem termos de aprovação; seção de referências do relatório com todas as fontes e links; cálculo novo sem dose preenchida; ajuda de dose citando bula e receituário.
- `apps/web/src/test/termos-proibidos.test.ts`: a lista TERMOS passou de 10 para 30 termos sem falso positivo na base atual (liberada, aprovada, pode aplicar, pode pulverizar, pode ser aplicado, apto/apta para, ótim, optimal, perfeit, favorável, favorable, condições boas, good conditions, good to spray, ok to spray, can spray, luz verde, green light, entre outros).

Resultado na raiz: `npm run typecheck` passa; `npm test` passa (core 153 testes, web 410 testes, 17 arquivos); `npm run build` passa.

## 9. Pendências

- Limite mais restritivo entre limiar do app e limite da bula: proposta na seção 5, não implementada.
- Estado de exemplo traz dose 2,5 L/ha: decidir se sai vazio.
- Trocar os links não oficiais do catálogo quando os fabricantes responderem (seção 7).
- Confirmar spray.widen.net como domínio oficial do TeeJet.
- Não existe cobertura teórica de gotas exibida; se for adicionada, usar o rótulo "máxima teórica" e incluir no teste.
- Revisão humana (agrônomo) dos textos de clima e das notas de alerta antes do lançamento.
