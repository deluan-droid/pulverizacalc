# PulverizaCalc, instrução completa ao Claude Code

Você está no PC do Alan. Objetivo: deixar o PulverizaCalc rodando localmente igual ao protótipo aprovado do Google AI Studio, ligado ao motor de cálculo já testado, no padrão visual da família SecaCalc/IrriCalc/ValorCalc. Não invente outra web genérica.

## Fontes obrigatórias, nesta ordem
1. Protótipo aprovado: https://aistudio.google.com/apps/97770858-4af5-4aee-a05c-bd5f827b58fd?showPreview=true
2. Repositório: deluan-droid/pulverizacalc, PR #1, branch claude/eager-volta-04e3b5. O motor está em packages/core, 103 testes. Preserve o motor, nenhuma fórmula na UI.
3. Pastas locais secacalc, irricalc e _comum: padrão visual da família. Só muda a cor principal: PulverizaCalc verde campo #2E7D32, IrriCalc azul, ValorCalc marrom, SecaCalc magenta.
4. docs/plano.md e docs/especificacao.md do repo.

## O que fazer
- Clone/baixe o repo na branch do PR #1 para a pasta pulverizacalc ao lado dos outros projetos. Não faça merge na main sem o Alan mandar.
- Compare tela a tela com o AI Studio e recrie fielmente: Calibração, Velocidade e capacidade, Bicos e pressão, Diluição e tanque/calda, Clima e Delta T, Drone pulverizador, Uniformidade e gotas (papel hidrossensível), Simulação da operação, Relatório, Gestão e Referências/fontes.
- Layout família: janela desktop, menu Arquivo/Exibir/Idioma/Ajuda, árvore lateral esquerda, dois painéis, esboço/entradas à esquerda, resultados/gráficos/Como foi calculado à direita, barra de status, Sobre ao abrir, Segoe UI/Inter, cantos 2 a 4 px, sem gradiente, vírgula decimal PT-BR e ponto EN.
- Desenhos técnicos com cotas: pulverizador autopropelido rodas agrícolas grandes, vistas lateral/traseira/superior, braços laterais da barra, vetor de velocidade para frente, altura ao solo e à planta, comprimento da barra, espaçamento de bicos e linhas; bico em detalhe com ângulo; drone com tanque, motores, hélices, downwash e faixa; mapa de uniformidade da simulação com passadas, cabeceira e perfil transversal, rotulado simulação, não medição.
- Entradas completas: cultura e espaçamento de linhas distinto do espaçamento de bicos, equipamento/modelo, bitola, pneu, vão livre, altura da barra, talhão; bico tipo/ângulo 65/80/110/120/ISO cor e vazão nominal/pressão de referência/malha, edição manual vira personalizada; mistura 1 a 8 produtos; papel hidrossensível 2 a 12 amostras, contagem, área, cobertura, CV, sem diagnóstico nem recomendação.
- Segurança agronômica: nunca recomendar produto ou dose, nunca dizer liberado/ideal para aplicar. Dose vem da bula/receituário, limite mais restritivo manda. Clima só dentro/fora dos limites informados. Cobertura teórica rotulada máxima teórica.
- Ligue tudo ao packages/core. Estado compartilhado entre telas, persistência local versionada, offline, relatório PDF imprimível e exportação JSON.
- Crie um .bat na raiz que instale se precisar e abra o app localmente com um clique, e teste esse .bat de verdade nesta máquina.
- Rode typecheck, todos os testes e build. QA visual em 1280 e 360 px, sem rolagem lateral, foco/teclado, contraste AA, alvos 44 px, offline, impressão.
- Commit na branch de trabalho, sem force push, sem segredos, e devolva: caminho local exato, como abrir pelo .bat, prints das telas principais, testes rodados e o que divergir do AI Studio com o motivo.
