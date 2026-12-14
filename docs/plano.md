# PulverizaCalc — Plano de produto e MVP

**Status:** ideia em desenvolvimento. Não publicado.
**Formato pretendido:** software gratuito para Windows (`.exe`), código aberto sob licença MIT, no mesmo espírito do SecaCalc: baixar, abrir e usar, sem cadastro e sem depender de internet.
**Empresa/marca:** BenoGust Soluções Agro (negócio dentro da BENOGUST SOLUÇÕES AGRO).
**Data deste plano:** 14/12/2026.

---

## 1. Ideia em uma frase

O PulverizaCalc é uma calculadora e simulador de **tecnologia de aplicação** para pulverização terrestre com barra: a partir da taxa de aplicação (L/ha) definida na bula/receituário, da velocidade real, do espaçamento e da ponta escolhida, ele calcula vazão por ponta, pressão necessária, diluição por tanque, cobertura teórica de gotas, capacidade operacional e risco meteorológico (vento, temperatura, umidade e Delta T), mostrando **o que acontece se** velocidade, pressão ou vento mudarem.

Ele **não** escolhe produto, **não** define dose e **não** substitui bula, receituário agronômico nem o responsável técnico. Ele faz a conta da aplicação com os números que o usuário traz da recomendação oficial.

### Por que vale fazer

- Erro de calibração é erro de dose: velocidade 10% maior que a planejada entrega cerca de 10% menos calda por hectare (relação inversa), e ponta desgastada entrega mais que o nominal. Conta simples, consequência cara.
- As calculadoras existentes na web são fragmentadas: uma faz vazão, outra faz calda, outra Delta T. Ninguém junta calibração + diluição + cobertura + clima + simulação de sensibilidade num programa offline, gratuito e em português.
- É produto de autoridade para a BenoGust: mesmo papel do SecaCalc (grátis, MIT, exe), gera confiança, tráfego e conversa com produtor, aplicador, estudante e técnico, sem custo de servidor.
- Offline importa: no galpão e no talhão nem sempre há internet. Exe leve resolve.

### Público

1. Produtor e operador de pulverizador (principal): quer conferir regulagem e quanto produto vai no tanque.
2. Técnico/agrônomo: quer simular cenários e imprimir uma ficha de calibração.
3. Estudante: quer aprender a relação entre as variáveis vendo a simulação mexer.

---

## 2. Princípios inegociáveis do produto

1. **A bula e o receituário mandam.** Todo limite digitado pelo usuário (taxa, dose, classe de gota, vento máximo, faixa de temperatura/umidade) prevalece sobre qualquer faixa genérica do programa. Quando os dois existirem, o programa adota o **mais restritivo** e diz isso na tela.
2. **Nenhuma recomendação de produto ou dose.** O programa nunca sugere "use X L/ha de tal produto". Dose e taxa são entradas do usuário, vindas da recomendação.
3. **Semáforo não é autorização.** Verde significa "dentro das faixas de referência informadas", nunca "pode aplicar". A decisão final é do responsável técnico/aplicador, conferindo condições reais no local.
4. **Toda fórmula visível.** Cada resultado mostra a fórmula e os valores substituídos (modo "mostrar a conta"), para o usuário conferir e aprender. Nada de caixa-preta.
5. **Unidades sempre explícitas**, com conversão bar ↔ psi ↔ kPa e km/h ↔ m/s, sem ambiguidade.
6. **Offline e sem telemetria.** Nenhum dado sai da máquina. Sem cadastro, sem nuvem, sem anúncio.
7. **Aviso agronômico permanente** na tela inicial e no relatório impresso (texto na seção 10).

---

## 3. Módulos do MVP (v0.1)

### 3.1 Calibração da barra (núcleo)

Entradas: taxa desejada Q (L/ha), velocidade real V (km/h), espaçamento entre pontas E (m ou cm), número de pontas, largura da barra (calculada ou digitada), altura da barra, ângulo da ponta (80°, 110°, 120°).

Saídas:
- Vazão necessária por ponta `q` (L/min e mL/min).
- Vazão total da barra (L/min).
- Largura útil da barra (m) e área coberta por passada.
- Capacidade operacional teórica e efetiva (ha/h), com eficiência operacional digitável (padrão sugerido 70%, editável).
- Tempo para tratar a área informada (h), número de tanques e de reabastecimentos.
- Altura mínima da barra para sobreposição: largura do leque por ponta em função da altura e do ângulo; alerta se a altura informada gera faixa sem sobreposição ou sobreposição excessiva.

**Assistente de velocidade real:** cronômetro de campo embutido na tela (distância padrão 50 m, editável), com registro de 3 repetições e média. Orientação na tela: medir em terreno semelhante ao da lavoura, tanque ao menos pela metade, mesma marcha e rotação de TDP de trabalho, começar a andar antes da marca inicial.

**Assistente de vazão medida:** tabela para digitar a coleta de cada ponta (mL em X segundos, padrão 60 s), calculando vazão individual, média, desvio de cada ponta em relação à média e em relação ao nominal da tabela do fabricante. Alerta visual para ponta fora de ±10% (critério usual de troca por desgaste/obstrução) e destaque para ±5% como faixa de uniformidade desejável. O programa não manda trocar: ele sinaliza "fora da faixa de referência, inspecionar".

### 3.2 Escolha de ponta (bico)

Entradas: vazão necessária por ponta (vem do módulo 3.1), pressão de trabalho pretendida ou faixa de pressão do equipamento, classe de gota desejada (da bula), tipo de ponta (leque comum, leque antideriva, indução de ar, cone vazio/cheio, jato dirigido etc.).

Saídas:
- Tamanho ISO candidato (01, 015, 02, 025, 03, 04, 05, 06, 08, 10) pela vazão nominal a 3 bar, com a cor ISO correspondente.
- Pressão necessária para a ponta candidata entregar exatamente a vazão pedida.
- Comparação de 2 a 4 candidatas lado a lado: pressão resultante, dentro/fora da faixa recomendada do fabricante, classe de gota esperada naquela pressão (quando houver dado de catálogo cadastrado), margem para variar velocidade sem sair da faixa de pressão.
- Alerta quando a pressão necessária fica abaixo do mínimo de formação do leque ou acima do máximo recomendado: nesse caso, a saída correta é trocar o tamanho da ponta, não forçar a pressão. O programa explica isso em linguagem simples.

**Base de pontas:** começar só com a tabela genérica ISO 10625 (tamanho, cor, vazão nominal a 3 bar), que é dado normativo padronizado, e permitir **cadastro manual** de pontas de fabricantes (Jacto, TeeJet/Spraying Systems, Magnojet, Lechler, Albuz etc.) pelo usuário, com campos de fonte e data do catálogo. Não copiar tabelas completas de catálogo comercial para dentro do programa sem verificar licença/uso: dado de fabricante é do fabricante. Nomes de marcas aparecem apenas de forma nominativa ("ponta cadastrada pelo usuário: fabricante X, modelo Y"), sem logotipo e sem sugerir endosso.

Tabela ISO 10625 de referência (vazão a 300 kPa = 3 bar, água):

| Tamanho | Cor ISO | Vazão nominal (L/min) |
|---|---|---|
| 0050 | Lilás azulado | 0,20 |
| 0067 | Verde-oliva | 0,25 |
| 0075 | Rosa claro | 0,30 |
| 01 | Laranja | 0,40 |
| 015 | Verde | 0,60 |
| 02 | Amarelo | 0,80 |
| 025 | Violeta/roxo | 1,00 |
| 03 | Azul | 1,20 |
| 035 | Vermelho-marrom | 1,40 |
| 04 | Vermelho | 1,60 |
| 05 | Marrom | 2,00 |
| 06 | Cinza | 2,40 |
| 08 | Branco | 3,20 |
| 10 | Azul claro | 4,00 |
| 15 | Verde claro | 6,00 |

Atenção de interface: o código da ponta informa ângulo e vazão nominal, **nunca** a classe de gota. Dois modelos do mesmo tamanho ISO, em pressões iguais, podem gerar classes de gota bem diferentes (leque comum x indução de ar). O programa precisa repetir isso onde a escolha é feita.

### 3.3 Diluição e tanque (calda)

Entradas: capacidade útil do tanque (L), taxa Q (L/ha), área total (ha), lista de produtos da mistura digitados pelo usuário, cada um com dose por hectare (L/ha, mL/ha, kg/ha ou g/ha) **ou** concentração na calda (% v/v, mL/100 L), conforme a bula.

Saídas por produto e por tanque:
- Área tratada por tanque cheio (ha/tanque).
- Quantidade de produto por tanque cheio, por tanque parcial final e total da área.
- Volume de água por tanque (descontando o volume dos produtos líquidos, quando o usuário marcar essa opção).
- Concentração resultante na calda (% v/v e mL/L) para conferência com a bula.
- Roteiro de reabastecimento: quantos tanques cheios, quanto vai no último, quanto sobra de produto.
- Ordem de mistura: o programa **não** inventa ordem. Ele exibe um lembrete para seguir a ordem da bula/recomendação e permite ao usuário anotar a ordem definida pelo responsável técnico, que sai impressa na ficha.

Alertas: dose digitada fora de faixa plausível (ex.: 100x maior que o típico por erro de unidade) gera pergunta de confirmação, não bloqueio. Unidade errada é o erro mais perigoso de diluição; a interface deve deixar a unidade grande e visível ao lado do número.

### 3.4 Cobertura e gotas

Entradas: taxa Q (L/ha), diâmetro mediano volumétrico DMV estimado (µm) ou classe de gota ASABE S572 escolhida, tipo de alvo (sistêmico/contato, pré/pós-emergência) apenas como referência de densidade.

Saídas:
- Densidade teórica de gotas (gotas/cm²) supondo gotas uniformes do DMV informado e deposição total, **rotulada como estimativa teórica**, sem perdas.
- Comparação com faixas de referência usuais de densidade por tipo de tratamento (tabela abaixo), sempre com o aviso de que a bula pode exigir outra densidade.
- Efeito de mudar taxa ou DMV: gráfico simples mostrando que reduzir o diâmetro aumenta muito o número de gotas (relação cúbica) e que aumentar a taxa aumenta linearmente.

Faixas de referência de densidade (literatura de tecnologia de aplicação; não substituem a bula):

| Tratamento | Densidade de referência (gotas/cm²) |
|---|---|
| Herbicida pré-emergente | 20 a 30 |
| Herbicida pós-emergente sistêmico | 20 a 30 |
| Herbicida pós-emergente de contato | 30 a 40 (algumas fontes: 30 a 50) |
| Inseticida sistêmico | 20 a 30 |
| Inseticida de contato | 50 a 70 |
| Fungicida sistêmico | 30 a 40 (algumas fontes: 50 a 70) |
| Fungicida de contato | acima de 70 |

Classes de gota ASABE S572 (qualidade da pulverização), do mais fino ao mais grosso: XF (extremamente fina), VF (muito fina), F (fina), M (média), C (grossa), VC (muito grossa), XC (extremamente grossa), UC (ultra grossa). A classe válida é a da tabela do fabricante para aquele modelo de ponta **naquela pressão**; a mesma ponta muda de classe quando a pressão muda. Faixas de DMV por classe variam conforme a revisão da norma (S572.1 x S572.3) e a fonte; por isso o programa trabalha com a **letra da classe** vinda do catálogo e trata qualquer faixa em µm como aproximada e identificada pela fonte.

### 3.5 Clima e janela de aplicação

Entradas manuais (medidas no local): velocidade do vento (km/h) e rajada, temperatura (°C), umidade relativa (%), opcionalmente temperatura de bulbo úmido. Limites da bula digitáveis: vento máximo, temperatura máxima, umidade mínima, classe de gota exigida.

Saídas:
- Delta T calculado (bulbo seco menos bulbo úmido; bulbo úmido estimado por fórmula psicrométrica quando só houver temperatura e umidade).
- Semáforo por variável e semáforo geral, usando o limite mais restritivo entre referência geral e bula.
- Avisos específicos: calmaria com risco de inversão térmica, vento forte com deriva, ar quente e seco com evaporação rápida da gota fina.
- Registro da leitura com data/hora para sair na ficha de aplicação.

Faixas gerais de referência (literatura/Embrapa; a bula prevalece):

| Variável | Faixa de referência | Risco fora da faixa |
|---|---|---|
| Vento | 3 a 10 km/h (melhores condições frequentemente citadas entre 3,2 e 6,5 km/h) | Abaixo: inversão térmica e gota suspensa. Acima: deriva e faixa desuniforme |
| Temperatura | Abaixo de 30 °C | Evaporação e volatilização |
| Umidade relativa | Acima de 55% (preferível acima de 60%) | Evaporação rápida, gota encolhe e deriva |
| Delta T | 2 a 8 °C | Abaixo de 2: saturação/inversão. 8 a 10: marginal. Acima de 10: evaporação intensa |

O semáforo nunca escreve "liberado". Escreve "dentro das faixas de referência informadas" ou "fora da faixa: [variável]". E sempre: "confira a bula e as condições reais no talhão antes de aplicar".

### 3.6 Simulação ("e se...")

Este é o diferencial do PulverizaCalc frente a calculadora comum.

- **Sensibilidade interativa:** controles deslizantes de velocidade, pressão, taxa e vento; todos os resultados (taxa real entregue, vazão, classe de gota estimada quando houver dado, densidade teórica, deslocamento lateral simplificado da gota) atualizam em tempo real, com gráfico.
- **Erro de calibração:** simula ponta desgastada (+10%, +20% de vazão), velocidade real diferente da do painel, pressão diferente da planejada, e mostra a taxa real resultante e o desvio percentual de dose por hectare.
- **Deriva simplificada e honesta:** estimativa didática de tempo de queda da gota a partir da altura da barra (velocidade terminal aproximada por diâmetro) e deslocamento lateral pelo vento nesse tempo. Rotulada como **modelo simplificado para entender a ordem de grandeza**, não como previsão de deriva nem cálculo de faixa de segurança. Deriva real depende de espectro completo de gotas, turbulência, inversão, relevo, cultura e formulação; o programa diz isso ao lado do número.
- **Monte Carlo simples (v0.2):** o usuário informa a variação esperada de velocidade e pressão durante a operação; o programa sorteia milhares de cenários e mostra a distribuição da taxa real entregue (média, desvio, percentis), deixando claro que é simulação das entradas informadas, não medição.

### 3.7 Ficha de calibração e registro

- Salvar cenários nomeados localmente (arquivo do usuário, formato aberto JSON).
- Exportar/imprimir ficha em PDF: equipamento, ponta, pressão, velocidade, taxa, diluição por tanque, leitura climática, data/hora, campo para assinatura do aplicador/responsável técnico e o aviso agronômico.
- Histórico local de calibrações para comparar safra a safra.

---

## 4. Fórmulas (base de cálculo)

Todas em unidades métricas, com conversão na interface.

**Taxa de aplicação e vazão por ponta**

```text
Q (L/ha) = q (L/min) × 600 ÷ [ V (km/h) × E (m) ]
q (L/min) = Q (L/ha) × V (km/h) × E (m) ÷ 600
```

Equivalente com espaçamento em cm: `Q = q × 60.000 ÷ (V × E_cm)`.
Pela barra inteira: `Q = q_total (L/min) × 600 ÷ [ V (km/h) × largura útil (m) ]`, com `largura útil = nº de pontas × E`.

**Velocidade real**

```text
V (km/h) = 3,6 × distância (m) ÷ tempo (s)
```

Para 50 m: `V = 180 ÷ tempo`. Usar média de repetições.

**Vazão medida na coleta**

```text
q (L/min) = 0,06 × volume coletado (mL) ÷ tempo de coleta (s)
```

**Pressão x vazão da ponta** (mesma ponta, mesmo líquido):

```text
q2 = q1 × √(P2 ÷ P1)        P2 = P1 × (q2 ÷ q1)²
```

Dobrar a pressão aumenta a vazão só cerca de 41%; para dobrar a vazão seria preciso quadruplicar a pressão, o que normalmente sai da faixa da ponta e afina a gota. O programa mostra isso ao sugerir troca de tamanho em vez de força na pressão.

**Diluição**

```text
Área por tanque (ha) = capacidade útil (L) ÷ Q (L/ha)
Produto por tanque = dose (por ha) × área por tanque
Produto no tanque = (dose × capacidade do tanque) ÷ Q
Concentração na calda (% v/v) = dose (L/ha) ÷ Q (L/ha) × 100
Adjuvante a x% v/v: volume = capacidade × x ÷ 100
```

**Capacidade operacional**

```text
Capacidade teórica (ha/h) = largura útil (m) × V (km/h) ÷ 10
Capacidade efetiva = teórica × eficiência operacional (fração digitada)
```

**Densidade teórica de gotas** (gotas uniformes de diâmetro d, deposição total, sem perdas), pela derivação volumétrica direta:

```text
Volume depositado por cm² = Q (L/ha) × 10⁻⁵  cm³/cm²
Volume de uma gota = (π ÷ 6) × (d_µm × 10⁻⁴)³  cm³
N (gotas/cm²) = volume por cm² ÷ volume de uma gota
```

Simplificado:

```text
N (gotas/cm²) = (6 × 10⁷ ÷ π) × Q (L/ha) ÷ d_µm³
```

Conferência: Q = 100 L/ha e d = 200 µm resulta em aproximadamente 239 gotas/cm² no modelo teórico. É teto teórico: no campo há perdas, espectro de tamanhos, interceptação pela cultura e escorrimento, então a densidade real no alvo é menor. A tela precisa dizer "teórica, sem perdas".

**Cobertura (modelo de Courshee, apenas comparativo)**

```text
C (%) = 15 × V × R × K² ÷ (A × D)
```

V = taxa (L/ha), R = fração recuperada no alvo, K = fator de espalhamento da gota, A = área foliar por área de solo, D = diâmetro da gota (µm). Como R, K e A raramente são conhecidos no campo, usar só para comparar cenários relativos ("se a taxa cair pela metade, a cobertura cai pela metade, mantido o resto"), nunca como percentual absoluto prometido.

**Delta T**

```text
Delta T = T_bulbo_seco − T_bulbo_úmido
```

Bulbo úmido estimado da temperatura T (°C) e umidade relativa UR (%) pela aproximação de Stull (2011), válida em faixa ampla de condições; quando o usuário medir bulbo úmido com psicrômetro, o valor medido prevalece sobre o estimado.

**Largura do leque e altura da barra**

```text
Largura do leque de uma ponta (m) = 2 × altura (m) × tan(ângulo ÷ 2)
```

Comparar com o espaçamento para avaliar sobreposição entre leques vizinhos, lembrando que a distribuição real do leque plano é triangular e a uniformidade depende da sobreposição recomendada pelo fabricante, não só da geometria.

**Queda e deslocamento lateral simplificado da gota (didático)**

```text
tempo de queda ≈ altura da barra ÷ velocidade terminal da gota
deslocamento lateral ≈ vento (m/s) × tempo de queda
```

Velocidade terminal cresce fortemente com o diâmetro: gotas em torno de 100 µm caem muito devagar e ficam expostas ao vento por muito mais tempo que gotas de 400 a 500 µm. Usar tabela aproximada de velocidade terminal por diâmetro, identificada como aproximação, e nunca apresentar o deslocamento como distância segura.

### Exemplo numérico de conferência (caso de teste do programa)

- Taxa desejada: 100 L/ha. Velocidade real: 10 km/h. Espaçamento: 0,50 m.
- Vazão por ponta: `q = 100 × 10 × 0,50 ÷ 600 = 0,833 L/min`.
- Ponta ISO 02 (amarela) entrega 0,80 L/min a 3 bar. Pressão para entregar 0,833: `P = 3 × (0,833 ÷ 0,80)² ≈ 3,25 bar`. Dentro de faixa usual de trabalho, candidata válida, sujeita à classe de gota do modelo naquela pressão.
- Tanque útil de 2.000 L: área por tanque `= 2.000 ÷ 100 = 20 ha`. Dose digitada de 1,5 L/ha: produto por tanque `= 30 L`. Adjuvante a 0,5% v/v: `10 L` por tanque.
- Barra de 24 pontas a 0,50 m: largura útil 12 m. Capacidade teórica a 10 km/h: `12 × 10 ÷ 10 = 12 ha/h`; com eficiência de 70%, cerca de 8,4 ha/h efetivos.
- Densidade teórica com DMV de 300 µm a 100 L/ha: aproximadamente 71 gotas/cm² no modelo sem perdas.

Este exemplo vira teste automatizado: se qualquer fórmula mudar e o exemplo quebrar, o programa não compila a versão.

---

## 5. Normas e referências técnicas

- **ISO 10625** — código de cores e identificação de pontas de pulverização por vazão nominal a 300 kPa. Base da tabela genérica de tamanhos.
- **ASABE S572** (revisões .1 e .3) — classes de qualidade de pulverização (tamanho de gota) de XF a UC. A classe de cada modelo/pressão vem do catálogo do fabricante.
- **ISO 16122** — inspeção de pulverizadores em uso; referência para o módulo de conferência de vazão e uniformidade.
- **ISO 5682** — métodos de ensaio de pontas e equipamentos de pulverização.
- **Embrapa** (Soja, Uva e Vinho e demais unidades) — tecnologia de aplicação, condições meteorológicas de referência, densidade de gotas, calibração.
- **Catálogos de fabricantes** — Jacto, TeeJet/Spraying Systems, Magnojet, Lechler, Albuz: faixa de pressão, classe de gota por pressão e recomendações de altura/espaçamento são dados do fabricante, cadastrados com fonte e data, sem cópia integral de tabela comercial sem verificação de licença.
- **Lei nº 14.785/2023** — marco federal de agrotóxicos: registro, rotulagem, receituário agronômico, responsabilidades de quem prescreve, vende, aplica e produz. Estados podem legislar supletivamente sobre uso, comércio e armazenamento, então regras estaduais (distâncias, produtos restritos, horários) podem ser mais rígidas que a referência federal.
- **NR-31** — segurança e saúde no trabalho rural, incluindo EPI e capacitação de aplicadores. O programa pode lembrar EPI na ficha, sem fingir que isso cumpre a norma.

Fontes consultadas para este plano (14/12/2026): Embrapa (tecnologia de aplicação e condições de pulverização), ISO 10625:2005 (código de cores), literatura ASABE S572 e guias universitários de calibração por tamanho de gota, catálogo Jacto de bicos, Lei nº 14.785/2023. Antes de publicar qualquer tabela no programa, reconferir a fonte primária e registrar a referência no código.

---

## 6. Tecnologia e empacotamento

Recomendação para manter o espírito SecaCalc (exe único, grátis, MIT) com manutenção simples:

- **Núcleo de cálculo em Python puro**, sem dependência gráfica, com testes automatizados de todas as fórmulas e do exemplo de conferência. O núcleo é a parte que não pode errar; ele fica isolado e testável.
- **Interface desktop** em Python com PySide6 (Qt) ou, para simplicidade máxima de licenciamento, Tkinter. Decisão a tomar no protótipo:
  - PySide6: visual profissional, gráficos bons, licença LGPL da biblioteca Qt exige cuidado na distribuição (link dinâmico e avisos), o código do PulverizaCalc continua MIT.
  - Tkinter: já vem com o Python, zero atrito de licença, visual mais simples.
  - Alternativa futura: Tauri (exe pequeno, interface web), ao custo de outra linguagem na manutenção.
- **Empacotamento:** PyInstaller gerando `PulverizaCalc.exe` único para Windows, build reproduzível por GitHub Actions, código e releases no GitHub sob MIT.
- **Sem assinatura digital no início:** o Windows SmartScreen vai avisar que o editor é desconhecido. Mitigar com página de download clara, hash SHA-256 publicado e instruções. Assinatura de código é custo recorrente; avaliar só se o programa ganhar tração.
- **Dados locais:** cenários e cadastros em JSON na pasta do usuário; exportação PDF da ficha. Nenhum servidor, nenhum custo recorrente.
- **Acessibilidade de campo:** fonte grande, contraste alto, botões grandes, funciona bem em tela de notebook antigo e com brilho de sol; teclado numérico amigável e vírgula decimal brasileira aceita em todos os campos.

---

## 7. Roteiro de versões

**v0.1 — MVP calculador (primeira entrega útil)**
Calibração (taxa, velocidade, espaçamento, vazão por ponta), assistente de velocidade por cronômetro de 50 m, tabela ISO e pressão necessária, diluição por tanque com lista de produtos digitados, semáforo climático com Delta T, ficha PDF, salvar cenário. Testes das fórmulas incluídos.

**v0.2 — Conferência e simulação**
Coleta de vazão ponta a ponta com alertas de desvio, simulação interativa com controles deslizantes, erro de calibração (desgaste, velocidade, pressão), densidade teórica de gotas e comparação com faixas de referência, cadastro manual de pontas de fabricantes.

**v0.3 — Cenários e histórico**
Monte Carlo de taxa entregue, comparação de cenários lado a lado, histórico de calibrações, importação/exportação de cadastros para compartilhar entre máquinas.

**v1.0 — Consolidado**
Revisão agronômica completa das faixas de referência com fontes citadas na tela de ajuda, manual do usuário em português com exemplos, página de download na BenoGust, divulgação nos canais (Instagram @benogust.agro, site), mantendo tudo gratuito e MIT.

Fora do escopo, mesmo no futuro, sem nova decisão expressa: recomendação de produto/dose, banco de bulas, previsão do tempo embutida como verdade local, cálculo de faixa de segurança/buffer como número oficial, aplicação aérea e drone (outra física, outra regulação), controle de pulverizador em tempo real.

---

## 8. Riscos agronômicos

| Risco | Como acontece | Mitigação no produto |
|---|---|---|
| Dose errada por unidade | Usuário digita mL onde era L, ou dose por tanque onde era por hectare | Unidade grande ao lado do campo, confirmação em valores implausíveis, resultado sempre com unidade e "mostrar a conta" |
| Taxa certa, gota errada | Escolhe ponta só pela vazão e gera gota fina demais para o produto/clima | Classe de gota como entrada da bula, alerta de que código ISO não informa classe, comparação de candidatas por classe quando houver dado |
| Pressão forçada | Tenta corrigir taxa só na pressão e sai da faixa da ponta, afinando a gota | Mostrar faixa do fabricante e recomendar troca de tamanho quando a pressão necessária sai da faixa |
| Velocidade de painel | Usa velocidade indicada, não a real no talhão | Assistente de medição em 50 m com repetições; campo rotulado "velocidade real medida" |
| Ponta desgastada/entupida | Vazão real difere do nominal e a dose por hectare desvia | Módulo de coleta ponta a ponta com desvio percentual e alerta de inspeção |
| Deriva e inversão | Aplica em calmaria, vento forte ou Delta T alto confiando num semáforo | Semáforo conservador, limite da bula prevalece, texto "não é autorização", avisos de inversão e rajada |
| Cobertura teórica tomada como real | Densidade calculada sem perdas vira promessa de controle | Rótulo "teórica, sem perdas" e explicação das perdas reais |
| Mistura incompatível | Programa lista produtos e usuário entende que a mistura foi validada | Aviso de que compatibilidade e ordem de mistura vêm da bula/responsável técnico; programa só soma volumes |
| Água da calda | pH, dureza e temperatura da água afetam produto e gota | Lembrete na ficha para conferir qualidade da água conforme bula; sem cálculo milagroso |
| Resistência e subdose | Erro sistemático para menos seleciona resistência e falha controle | Simulação de erro mostra desvio de dose; histórico de calibração ajuda a perceber desvio crônico |

---

## 9. Riscos regulatórios e jurídicos

1. **Receituário e responsabilidade técnica.** Pela Lei nº 14.785/2023, a utilização de agrotóxico se apoia em receituário de profissional habilitado e nas recomendações do fabricante/órgãos de registro; quem aplica em desacordo responde pelo dano. O PulverizaCalc deve se posicionar, em todas as telas relevantes, como **ferramenta de cálculo**, não como prescrição. Nada na interface pode parecer receita: sem campo de "recomendação", sem assinatura simulada, sem nome de produto sugerido.
2. **Regras estaduais e locais.** Estados legislam supletivamente sobre uso e podem impor restrições adicionais (produtos, distâncias de áreas sensíveis, apiários, cursos d'água, horários). O programa não conhece a regra do município do usuário; ele deve mandar conferir a legislação estadual e as restrições da bula, e permitir digitar limites locais que passam a valer no semáforo.
3. **Bula é documento oficial.** Faixas genéricas do programa (vento, umidade, densidade) são referência de literatura. Se a bula do produto for mais restritiva, vale a bula. Essa hierarquia precisa estar escrita e aplicada no cálculo do semáforo.
4. **Licença MIT não é escudo absoluto.** MIT distribui o software "como está", sem garantia, o que ajuda, mas não autoriza negligência nem propaganda enganosa. A proteção real é: cálculo correto e testado, avisos claros, nenhuma promessa de eficácia, nenhuma recomendação de dose/produto.
5. **Dados e marcas de fabricantes.** Tabelas de catálogo são obra do fabricante; copiar integralmente pode infringir direito autoral e ainda ficar desatualizado. Caminho seguro: tabela genérica ISO, cadastro manual pelo usuário com fonte/data e, no futuro, parcerias ou dados abertos autorizados. Marcas só de forma nominativa, sem logo e sem endosso.
6. **Privacidade.** Sem telemetria e sem conta, o programa não coleta dado pessoal; manter assim simplifica LGPD a zero. Se um dia houver download com cadastro, isso muda e precisa de política própria.
7. **Segurança do aplicador.** EPI, capacitação, intervalo de reentrada e de segurança são da bula e da NR-31. A ficha pode lembrar, nunca substituir. Não incluir instrução de manuseio de produto específico.
8. **Ambiental.** Deriva para cultura vizinha, água e abelhas gera dano e autuação. O módulo climático é redução de risco, não garantia; o texto precisa impedir a leitura de que "verde = seguro para o vizinho".

---

## 10. Textos obrigatórios do programa

**Aviso na abertura e na ficha impressa:**

> O PulverizaCalc é uma ferramenta gratuita de cálculo e simulação de tecnologia de aplicação. Ele não recomenda produto, dose nem momento de aplicação, e não substitui a bula do produto, o receituário agronômico nem o responsável técnico. Confira sempre a bula, a legislação estadual e as condições reais no local antes de aplicar. Use equipamento de proteção individual conforme a bula e a NR-31.

**Texto do semáforo climático:**

> Dentro das faixas de referência informadas. Isso não é autorização para aplicar: confira a bula do produto e meça as condições no talhão.

**Texto da densidade de gotas:**

> Densidade teórica calculada supondo gotas uniformes e deposição total, sem perdas. No campo, a densidade real no alvo é menor.

**Texto da simulação de deriva:**

> Modelo simplificado para entender a ordem de grandeza do efeito do vento e do tamanho da gota. Não é previsão de deriva nem distância de segurança.

---

## 11. Critérios de qualidade antes de qualquer publicação

- Todas as fórmulas com teste automatizado e exemplo de conferência batendo (seção 4).
- Revisão das faixas de referência contra fonte primária, com fonte e data registradas no código e na ajuda.
- Teste de uso com pelo menos um operador e um técnico reais, observando onde erram unidade ou interpretação.
- Conferência de que nenhuma tela recomenda produto/dose e de que os avisos da seção 10 aparecem onde devem.
- Build do exe testado em Windows limpo, sem Python instalado, com hash publicado.
- Licença MIT, README com o aviso agronômico e canal de relato de erro de cálculo tratado como prioridade máxima.

## 12. Decisões que faltam do Alan

1. Interface: PySide6 (visual melhor, atenção à licença Qt) ou Tkinter (simples e sem atrito)?
2. Nome final e identidade: PulverizaCalc com logo no padrão BenoGust (detalhe magenta) ou identidade própria verde/campo?
3. MVP entra também costal/manual e turboatomizador, ou só barra terrestre na v0.1? Recomendação deste plano: só barra na v0.1, bem feito.
4. Página de download dentro do benogust.com.br e divulgação no @benogust.agro junto do SecaCalc, formando a família de calculadoras gratuitas?

---

*Documento de planejamento interno. Não publicar, não divulgar e não transformar em promessa comercial sem aprovação do Alan.*

## 13. Padrão SecaCalc/IrriCalc conferido no GitHub (14/12/2026)

Inspeção somente leitura, sem alterar repo algum. Resultado honesto: **os repos do SecaCalc e do IrriCalc (irrigação) não estão entre os 8 repos acessíveis** da conta `deluan-droid` no conector GitHub (file-da-semana, valorcalc-web, alan, benovet-site, file-crm, valorcalc, disvet-site, benogust-app) e a busca de repos por SecaCalc/irrigação retornou zero. Ou são privados fora da seleção do app, ou estão só na máquina do Alan (referências locais `secacalc\recursos\prototipo-telas\` e `irricalc\Telas\` citadas no repo valorcalc). Para inspeção direta de stack/código/licença/release, Alan precisa liberar esses repos na seleção do GitHub ou apontar onde estão.

O que foi confirmado por evidência indireta forte:

- **Família visual única:** repo `valorcalc` (README e `docs/05-decisoes.md`, decisão D-03 de 15/10/2026) registra: mesmo desenho do SecaCalc (**violeta**) e do IrriCalc (**azul**), mudando só a cor principal por software (ValorCalc marrom `#8B5A2B`). Fundo e cinzas idênticos nos irmãos.
- **Especificação de UI da família** (`valorcalc/docs/09-prompt-ai-studio.md`, protótipo React+Tailwind): janela desktop 1280x800, menu Arquivo/Exibir/Idioma/Ajuda, barra lateral em árvore 230px arrastável/escondível (Ctrl+B), tela com título na cor principal + subtítulo cinza, dois painéis com divisória arrastável (esquerda croqui/entradas, direita resultados/gráficos/avisos/"Como foi calculado"), barra de status com empresa e versão, janela "Sobre" ao abrir com aviso de responsabilidade. Fonte Segoe UI/Inter 10pt, cantos 2-4px, sem gradiente/sombra pesada/animação chamativa.
- **Componentes padrão:** campo numérico com círculo numerado que acende o item do croqui, grupo com título na borda, linha de resultado com ícone de explicação, caixas "Observações importantes" e "Atenção", bloco expansível "Como foi calculado" (pergunta simples, fórmula em bloco cinza, "Com os seus valores", fonte citada), quadro "Conceitos importantes", selos de conformidade, gráficos discretos com "Como ler", tabela editável com importar/baixar modelo, vírgula decimal, sem travessão, PT/EN no menu Idioma, estados vazio/erro/resultado e botões Calcular + Carregar exemplo.
- **Cinzas compartilhados:** texto `#1A1A1A`, secundário `#5F5F6B`, fundo branco, painel/lateral `#F6F6F8`, bordas `#E2E2E8`, campo `#C8C8D2`, aviso `#FFF7E0`/`#E8C66A`, erro `#C62828`, apoio gráfico verde-azulado `#0E8A8A` e laranja `#E39A00` para limite/meta.
- **Distribuição atual do SecaCalc:** site benogust.com.br anuncia "Software gratuito sobre secagem de grãos para estudantes e profissionais. Português e inglês", versão **0.2.0, Windows, 45 MB**, download via Google Drive (não GitHub Release). Licença MIT é a intenção declarada pelo Alan; o arquivo de licença do SecaCalc não pôde ser conferido sem acesso ao repo.

### Padrão a seguir no PulverizaCalc

1. Mesmo desenho e organização dos irmãos; só muda a cor principal. Como SecaCalc é violeta, IrriCalc azul e ValorCalc marrom, PulverizaCalc pede cor própria ainda não usada: proposta **verde campo** (ex.: principal `#2E7D32`, escuro `#1B5E20`, claro `#E8F3E9`), a confirmar pelo Alan. Magenta fica na logo BenoGust, não como cor principal do software.
2. Barra lateral em árvore com os módulos da seção 3, croqui da barra de pulverização à esquerda acendendo conforme o campo em foco, resultados e "Como foi calculado" à direita com fonte de cada fórmula.
3. PT/EN, janela Sobre com aviso da seção 10, barra de status "BENOGUST SOLUÇÕES AGRO LTDA | PulverizaCalc vX.Y", exemplo carregável rotulado ilustrativo.
4. Exe Windows gratuito, MIT, sem cadastro/telemetria. Melhorar a distribuição em relação ao SecaCalc atual: GitHub Release com hash SHA-256 além do card no site, mantendo o padrão "baixar, abrir e usar".
5. Stack definitiva só após ver o código real do SecaCalc/IrriCalc: se forem React empacotado (o protótipo da família é React+Tailwind), seguir o mesmo empacotamento deles em vez de inventar PySide6/Tkinter. A seção 6 fica como hipótese até essa conferência.
