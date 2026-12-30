# PulverizaCalc

Software gratuito e de código aberto (licença MIT) para cálculos de tecnologia de aplicação na pulverização agrícola. Funciona sem internet, em português e inglês.

Parte da família de softwares da BenoGust (SecaCalc, IrriCalc, ValorCalc).

## Aviso

O PulverizaCalc faz contas com os números que o usuário traz da bula e do receituário agronômico. Ele não recomenda produto nem dose, não substitui a bula, o receituário nem o responsável técnico, e nenhum indicador do programa é autorização para aplicar.

## Status

Versão 0.1.0, em desenvolvimento e em validação. Ainda não há versão publicada para download.

## O que calcula

- Calibração: taxa de aplicação, vazão por bico, coleta por bico e altura da barra.
- Velocidade e capacidade operacional máxima teórica e efetiva.
- Bicos: vazão e pressão necessárias, desgaste e catálogo com fonte.
- Calda: cargas, volumes e produtos por tanque, com a dose informada pelo usuário.
- Clima e Delta T: comparação com os limites da bula e de Configurações; vale o mais restritivo.
- Papel hidrossensível: densidade, cobertura e uniformidade. A leitura por foto é estimativa por imagem (em validação).
- Drone e simulação da operação.
- Relatório para imprimir ou salvar em PDF, com as fontes, e projeto em JSON.

## Como gerar e abrir

Precisa do Node 22 ou mais novo.

```
npm ci
npm run build:unico
```

O resultado é um arquivo só, `apps/web/dist-unico/PulverizaCalc.html`. Ele abre com dois cliques no navegador, sem instalar nada e sem internet.

Para desenvolver:

```
npm run dev
npm run typecheck
npm test
npm run build
```

## Seus dados

Sem conta, tudo fica no navegador do próprio aparelho e o programa não envia dados. No site com contas ligadas, quem escolhe criar uma conta guarda no servidor o cadastro, os aceites e os projetos que salvar; dá para baixar e excluir tudo em Minha conta. O HTML único não tem conta nem acesso à rede. Para guardar uma cópia ou levar para outro computador, use a exportação em JSON.

## Limitações conhecidas

- A leitura de papel por foto só foi conferida com imagens sintéticas. Gotas sobrepostas não são separadas, e cobertura acima de cerca de 30% tem leitura ruim.
- O catálogo de bicos cita a fonte de cada modelo, mas parte das fontes não é do próprio fabricante e está em revisão.
- Os limites padrão vêm da literatura e podem ser editados em Configurações. A bula do produto prevalece quando for mais restritiva.

## Estrutura

- `packages/core/`: motor de cálculo em TypeScript, sem dependências em tempo de execução.
- `apps/web/`: telas, relatório e gravação local.
- `docs/`: [plano](docs/plano.md), [especificação com fórmulas e fontes](docs/especificacao.md), [distribuição](docs/distribuicao-html-unico-e-pwa.md) e validação por fase.

## Licença

MIT. Veja [LICENSE](LICENSE). Os avisos das bibliotecas usadas aparecem no programa, em Ajuda > Sobre o PulverizaCalc. Marcas e nomes de modelos pertencem aos respectivos fabricantes.
