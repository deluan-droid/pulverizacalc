# PulverizaCalc: relatório final consolidado (Fase 7)

Data: 24/12/2026. Branch `aistudio/telas-pulverizacalc`, PR #2 (sem merge).

## 1. Conclusão

**O programa funciona e as contas passam nos testes, mas ainda não está pronto para uso agronômico.** Faltam fontes oficiais de parte do catálogo, teste com operador e revisão de um engenheiro agrônomo (seção 4).

## 2. Provas

| Verificação | Resultado em 24/12/2026 |
|---|---|
| Tipos (`npm run typecheck`) | Sem erro |
| Testes do motor | 168 de 168 |
| Testes do app | 453 de 453 |
| Autotestes dentro do programa | 25 de 25 |
| Build do site e do HTML único | Sem erro |
| `npm audit` | 0 vulnerabilidades conhecidas |
| CI no GitHub | Verde no commit 4fb3ed1. Para os seguintes, ver o PR #2 |
| Chrome, 1280 px | 11 telas sem valor inválido nem rolagem lateral |
| Chrome, 360 px, rede desligada | 11 telas sem valor inválido nem rolagem lateral, console sem erro |
| Edge 159 | Tela inicial abre e calcula. As outras telas não foram percorridas no Edge |

A passagem a 1280 px e a imagem do Edge foram feitas antes da correção da seção 3. Depois da revisão da seção 3.1, foram repetidos os testes, os builds e a passagem pelas 11 telas em janela larga e a 360 px, no servidor local. O Edge não foi reaberto.

HTML final: 2338030 bytes, SHA-256 `525ee232d35cde38d6e1f1e5a9753795c279d5f74b6026e39545d7f117bf599a`. Substitui o hash do relatório da Fase 6.

## 3. Problema achado e corrigido nesta fase

Na Calibração, o exemplo mostrava "dentro da tolerância" e, ao lado, "100 % dos bicos fora do limite".

- **Causa:** os volumes por bico do exemplo eram de um caso de 1,20 L/min, e o exemplo usa 1,04 L/min. Os volumes foram trocados e um teste confere que a média bate com a vazão informada.
- **Texto errado:** a tela dizia "contra o nominal", mas a conta compara com a vazão necessária para a meta. O texto agora diz isso.
- **Ordem de troca:** o aviso mandava substituir a ponta. Como a diferença pode ser só de pressão, agora manda conferir pressão, filtro e ponta. A regra e os limites não mudaram.

### 3.1 Revisão de textos longos

- Limites e fontes de cada frase ficam atrás de "Ver limites e fontes". Observações começam fechadas e foram encurtadas.
- No relatório, a origem repetida saiu das frases: os limites e as fontes continuam na lista de cada seção. Do papel, só entra a densidade do tipo de produto escolhido.
- O desenho mostrava 49 bicos e o cálculo, 48. Agora os dois usam a mesma regra.
- Configurações mostrava o grupo de operação duas vezes. Corrigido.
- A observação da Calibração pedia 4 bicos na coleta, e o limite do app é 8. Corrigido para 8.
- O registro de operação tinha textos só em português na versão em inglês. Corrigido.

### 3.2 Eixo dianteiro, pneus e uso da tela

- **Eixo dianteiro do trator:** só o traseiro era avaliado, e o pneu da frente era desenhado com medida estimada. Agora o dianteiro tem pneu, largura e bitola próprios e é conferido na posição lateral definida pelo traseiro. Sem os dados, a tela diz "Falta o eixo dianteiro". No autopropelido, os quatro pneus são considerados iguais.
- **Lista de pneus:** 60 medidas (39 radiais e 21 diagonais) dos manuais da Prometeon (Pirelli) e da Michelin, mais a opção de digitar outra. A largura é a nominal da própria medida; a real varia com aro, pressão e marca e deve ser conferida com trena.
- **Trocar o equipamento** não muda mais a largura do pneu para um valor padrão.
- **Tela:** divisória ajustável entre desenho e resultados, com opção de esconder cada lado; entradas logo abaixo do desenho; identificação e ferramentas extras recolhidas; miniatura cotada no botão "i".
- **Campos ligados:** volume de calda, largura da passada, velocidade e capacidade acompanham a origem até serem digitados com outro valor.
- **Movimento:** botão "Simular movimento" nas telas Calibração, Velocidade, Simulação e Drone. Roda e cenário andam na velocidade informada, na escala do desenho; a pista cronometrada dura o tempo real; na Simulação, um trecho em escala (6 passadas com a largura da barra) é percorrido na velocidade informada, em tempo real, 10x ou 30x, sem mostrar as paradas. É ilustração, não entra em cálculo.
- **Amassamento em movimento:** com sobreposição do pneu, as plantas ficam em pé até a roda e deitadas depois dela; sem sobreposição, nada deita. Vale nas vistas frontal, traseira, lateral, superior e isométrica.
- **Desenhos refeitos:** Diluição, Simulação, Clima, corte do bico e cartão de papel. Usam os dados da tela (água e produto por carga, cargas no talhão, ponto onde o tanque acaba, termômetros seco e úmido). A inclinação do jato no Clima é só ilustrativa.
- **Marca:** logo (faixa verde, como cada programa da família tem a sua cor) e dados da BENOGUST na barra lateral, no rodapé, no Sobre e no relatório.

## 4. Situação por item

| Item | Situação | Observação |
|---|---|---|
| Calibração, velocidade, vazão e calda | Validado por teste | Contas conferidas contra casos de referência |
| Delta T e clima | Validado por teste | Só compara com limites; vale o mais restritivo entre bula e Configurações |
| Relatório, JSON e gravação no navegador | Validado por teste | Impressão em papel não testada |
| HTML único sem internet | Validado | Chrome completo, Edge parcial |
| Papel hidrossensível digitado | Validado por teste | Depende da contagem feita pelo usuário |
| Critério de troca de pontas na coleta | Parcial | Usa a vazão necessária para a meta, não a nominal da ponta. Precisa de revisão agronômica |
| Uso no celular | Parcial | Só tela simulada, sem aparelho físico |
| Leitura do papel por foto | Provisório | Só cartões sintéticos: erro médio de 1,74 ponto na cobertura e 32% no DV0,5 |
| Simulação e drone | Provisório | Estimativa com os dados informados, sem conferência em campo |
| Limiares padrão | Provisório | Editáveis, com fonte citada; falta revisão agronômica |
| Catálogo: 49 modelos | Bloqueado | Fonte não oficial: Scribd 24, Altek 10, Kramp 5, spraytips 10 |
| Imagens de equipamento do AI Studio (3) | Bloqueado | Falta confirmar origem e direito de uso |

## 5. O que falta para lançar

1. Respostas dos fabricantes (esperadas até 15/01/2027) ou decisão de lançar sem os modelos deles.
2. Troca das fontes não oficiais dos 49 modelos.
3. Teste com operador e revisão agronômica dos textos, limites e do critério de troca de pontas.
4. Teste completo no Edge, em Android e iPhone físicos e na impressão em papel.
5. Origem e direito de uso das 3 imagens.
6. Decisões: leitura por foto no lançamento, dose 2,5 L/ha do exemplo e número da versão.
7. Ordem do Alan para merge e publicação.

O PR #1 foi fechado sem merge em 24/12/2026. A branch dele continua no GitHub. O passo a passo do dia do lançamento está em `fase-6-distribuicao-e-pr.md`, seção 4.
