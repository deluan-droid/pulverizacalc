# Fase 6: distribuição MIT e decisão do PR

Data: 24/12/2026. Nada foi publicado: sem push, merge, release ou deploy. Este documento prepara a decisão do Alan.

> Atualização: depois deste relatório, o Alan autorizou. O PR #1 foi fechado sem merge, a branch foi enviada e o PR #2 foi aberto. Números atuais em `relatorio-final-pulverizacalc.md`.

## 1. O que é entregue

| Item | Situação |
|---|---|
| Formato | Um arquivo HTML, `PulverizaCalc.html` (decisão do Alan: HTML único agora, PWA depois) |
| Tamanho | 2260916 bytes (cerca de 2,3 MB; 1,1 MB comprimido) |
| Instalação | Nenhuma. Abrir com dois cliques no Chrome ou no Edge |
| Internet | Não usa. Os links de fonte só abrem quando a pessoa clica |
| Custo | Zero para gerar. Hospedar no GitHub Releases também não tem custo |
| Atualização | Baixar o arquivo novo e trocar pelo antigo. Não há aviso automático de versão |
| Desinstalação | Apagar o arquivo. Os dados ficam no navegador até a pessoa limpar os dados do site |
| Dados | Só no navegador do aparelho. Chrome e Edge não compartilham. Cópia de segurança: exportar JSON |
| Licença | MIT, com avisos de React, React DOM, Scheduler e lucide dentro do programa |

## 2. Provas desta fase

- Clone limpo da branch, `npm ci`, tipos sem erro, 153 testes no motor e 420 no app, geração do HTML sem erro.
- O HTML gerado no clone e na cópia de trabalho é idêntico. SHA-256: `4aff1f04a41c2fd2bc450d571529abb2b2e381176e9953d3da82362e9e14b7b5`. Muda a cada alteração do código; conferir de novo no lançamento.
- `npm audit`: 0 vulnerabilidades conhecidas.
- Busca por chaves, senhas e tokens: nada encontrado. O único resultado é o texto de exemplo `MY_GEMINI_API_KEY`.
- Nenhum PDF, planilha ou executável no repositório.

Dois problemas corrigidos no caminho:

1. Dois arquivos da documentação do AI Studio tinham nome longo demais e o `git clone` podia falhar no Windows. Foram renomeados, com o mesmo conteúdo.
2. O HTML saía diferente conforme o fim de linha da máquina. O `.gitattributes` fixou isso.

## 3. PR #1: recomendação

**Fechar o PR #1 sem merge e abrir um PR novo da branch `aistudio/telas-pulverizacalc` para a `main`, quando o Alan mandar.**

| Evidência | PR #1 (`claude/eager-volta-04e3b5`) | `aistudio/telas-pulverizacalc` |
|---|---|---|
| Estado | Aberto, 7 commits, 52 arquivos, CI verde, sem comentários | Local à frente da `main`, nenhum commit atrás |
| Conflito com a `main` | Nenhum | Nenhum |
| Conflito entre as duas | 15 conflitos: App, main, configurações, testes, CI e service worker | os mesmos |
| Telas | Primeira versão, 7 telas próprias | Telas do AI Studio escolhidas pelo Alan, já ligadas ao motor |
| Motor | Não muda o código do motor, só README e configuração | Motor ampliado: papel, foto, calda, pneu, simulação |

Opções:

| Opção | Custo | Risco |
|---|---|---|
| **Fechar e abrir PR novo (recomendada)** | Baixo | Baixo. A branch antiga continua no GitHub para consulta |
| Fazer merge do #1 e depois o novo | Médio: resolver os 15 conflitos | Médio: as telas antigas voltam ao projeto e precisam sair |
| Manter o #1 aberto | Nenhum agora | Confunde quem olhar o repositório, que é público |

O que só existe no PR #1: o roteiro de teste no navegador (`apps/web/qa/e2e.mjs`) e dois documentos de QA e supervisão. O roteiro foi feito para as telas antigas e não serve direto nas novas.

## 4. Checklist de lançamento

Bloqueiam a publicação:

- [ ] Respostas dos fabricantes sobre o catálogo (esperadas até 15/01/2027), ou decisão de lançar sem os modelos de fabricantes.
- [ ] Trocar as fontes não oficiais: 49 modelos (Scribd 24, Altek 10, Kramp 5, spraytips 10).
- [ ] Teste com operador de verdade e revisão de um engenheiro agrônomo dos textos de clima e alertas.
- [ ] Teste no Edge, em celular físico (Android e iPhone) e impressão em papel.
- [ ] Alan confirmar a origem e o direito de uso das 3 imagens de equipamento vindas do AI Studio.
- [ ] Push autorizado e CI verde no GitHub. O CI atual desta branch ainda não rodou com os commits locais.

Decidir antes:

- [ ] PR #1: fechar ou não (seção 3).
- [ ] Leitura por foto entra no lançamento como "em validação" ou fica de fora até o teste com cartões reais.
- [ ] Dose 2,5 L/ha do exemplo: fica rotulada ou sai.
- [ ] Número da versão do lançamento. Hoje é 0.1.0.

No dia, com ordem do Alan:

- [ ] Atualizar a versão no `package.json` da raiz, do motor e do app.
- [ ] Gerar de um clone limpo com `npm ci`, `npm run typecheck`, `npm test` e `npm run build:unico`.
- [ ] Anotar o SHA-256 e publicar junto com o arquivo.
- [ ] Abrir o arquivo final com a rede desligada e conferir o exemplo.
- [ ] Merge, tag e release no GitHub com as notas da seção 5.

## 5. Notas de lançamento (rascunho)

> **PulverizaCalc, primeira versão pública**
>
> Calculadora gratuita de tecnologia de aplicação: calibração, velocidade, bicos, calda, clima e Delta T, papel hidrossensível, drone, simulação e relatório. Funciona sem internet e sem instalar.
>
> Como usar: baixe `PulverizaCalc.html` e abra com dois cliques.
>
> O programa faz contas com os números que você traz da bula e do receituário. Não recomenda produto nem dose e não autoriza a aplicação.
>
> Limitações: a leitura de papel por foto é estimativa em validação; a cobertura alta e as gotas sobrepostas são lidas com erro maior; os dados ficam só no seu navegador, então exporte o JSON para guardar.

## 6. Riscos

- O repositório é público e a branch `aistudio/telas-pulverizacalc` já está no GitHub com o catálogo. Segurar o HTML não esconde o catálogo; o Alan já decidiu manter assim até as respostas.
- Leitura por foto conferida só com 30 cartões sintéticos (erro médio de cobertura de 1,74 ponto percentual e de DV0,5 de 32%). Não há prova com papel real.
- Sem atualização automática, quem baixar uma versão com erro fica com ela até trocar o arquivo.
