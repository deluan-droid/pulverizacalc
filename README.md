# PulverizaCalc

Software gratuito e de código aberto (licença MIT) para cálculos de tecnologia de aplicação na pulverização agrícola: lâmina de pulverização, diluição de calda, velocidade, escolha de bicos, velocidade do vento, uniformidade de aplicação (papel hidrossensível), pulverização com drone e simulações.

Parte da família de softwares da BenoGust (SecaCalc, IrriCalc, ValorCalc), seguindo o mesmo padrão visual, com cor própria verde campo (#2E7D32).

## Status

Em desenvolvimento. Este repositório guarda o plano, a especificação, o motor de cálculo e, a seguir, as versões do software. Ainda não há release executável.

## Estrutura

- `packages/core/`: motor de cálculo puro em TypeScript, sem dependências de runtime, com testes (`npm test`) e checagem de tipos (`npm run typecheck`) rodando no CI a cada push.
- `docs/plano.md`: plano do produto e MVP.
- `docs/especificacao.md`: especificação executável com fórmulas e fontes.

Protótipo das telas no Google AI Studio: https://aistudio.google.com/apps/97770858-4af5-4aee-a05c-bd5f827b58fd?showPreview=true

## Documentação

- [Plano do produto e MVP](docs/plano.md)
- [Especificação executável](docs/especificacao.md) (pesquisa em manuais e fontes técnicas, com fórmulas e limiares rastreados às fontes)

## Aviso

O PulverizaCalc faz contas de aplicação com os números que o usuário traz da bula e do receituário agronômico. Ele não recomenda produto nem dose, não substitui a bula, o receituário nem o responsável técnico, e nenhum indicador do programa é autorização para aplicar.

## Licença

MIT. Veja [LICENSE](LICENSE).
