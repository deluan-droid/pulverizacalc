# PulverizaCalc — especificação executável para o Google AI Studio (Build)

A especificação abaixo está pronta para colar no Google AI Studio (Build) e gera, sem perguntas adicionais, um app web offline e mobile-first com 7 módulos, fórmulas conferidas dimensionalmente (q = Q·v·e/600) e limiares sempre editáveis, cada um rastreado a uma fonte primária (Embrapa, MAPA, ISO 10625:2018, ASABE S572.3, TeeJet, Magnojet, DJI, GRDC) — o app calcula e alerta, mas nunca recomenda dose nem "autoriza" uma aplicação.

## TL;DR
- O núcleo matemático é simples e consensual entre fabricantes e Embrapa: vazão por bico q (L/min) = Q (L/ha) × v (km/h) × e (m) / 600, correção de vazão pela raiz quadrada da pressão e calibração por coleta (q = 0,06 × mL / s); todos os 9 casos de teste da especificação foram recalculados à mão.
- Os limiares divergem entre fontes (vento 3,2–6,5 km/h na Embrapa Soja 2025 vs 3–10 km/h em bulas; densidade de gotas para fungicida 50–70 vs ">70" gotas/cm²; CV de 10% para barra em bancada ISO 16122-2 vs 15–25% em estudos com drones) — o app adota o padrão mais conservador, marca cada valor como "editável" e mostra a fonte ao lado.
- Para drones, a regra vigente consultada continua sendo a Portaria MAPA nº 298/2021 (20 m de povoações e mananciais, registro no SIPEAGRO, relatório mensal até o dia 15), mas há revisão em curso: a Portaria SDA nº 1.187, publicada no DOU em 14/10/2024, abriu consulta pública de 60 dias (encerrada em 13/12/2024, segundo o escritório Lefosse) sobre uma portaria que, segundo o MAPA, "substituirá as atuais normas vigentes, a Instrução Normativa MAPA nº 2/2008 que trata dos tripulados e a Portaria nº 298/2021 que trata dos drones" — o app exibe um aviso permanente de "verificar norma vigente".

## Resumo executivo
1. Fórmulas de vazão/taxa: TeeJet (catálogo 51A-PT e Informações Técnicas) usa l/min = l/ha × km/h × W(cm) / 60.000; equivale a ÷600 com e em metros.\[1\] A tabela universal TeeJet (bico 02 a 3 bar = 0,79 L/min; a 2 bar = 0,65) confirma a lei da raiz quadrada.\[2\]
2. Código de cores: ISO 10625:2018 (3ª ed.) define cor pela vazão a 300 kPa com tolerância de ±5%, de 0,2 L/min (0050, lilás-azulado) a 7,2 L/min (18, azul-turquesa) na Tabela 1.\[3\]\[4\]
3. Classes de gotas: ASABE S572.3 (fev/2020, reafirmada 2025) alinhou-se à ISO 25358:2018 e trocou as cores C (agora verde) e VC (agora azul); muitos catálogos ainda usam S572.1 — divergência sinalizada no app.\[5\]\[6\]
4. Papel hidrossensível: Embrapa (Comunicado Técnico 38) e o guia Syngenta convergem em 20–30 gotas/cm² (inseticidas e herbicidas pré), 30–40 (herbicidas de contato) e 50–70 (fungicidas); a sobreposição de manchas "becomes significant" acima de ~20% de cobertura (Sprayers101, "Assessing Water Sensitive Paper – Part 3"), e a Syngenta Canadá relata que seu papel "approached saturation at approximately 80% coverage".
5. Clima: Embrapa Soja Doc. 477 (out/2025): vento 3,2–6,5 km/h, UR ≥ 55%, T ≤ 30 °C; bulas: vento 3–10 km/h; GRDC: Delta T ideal 2–8, nunca > 10, não pulverizar sob inversão.\[7\]\[8\]
6. Uniformidade: ISO 16122-2 exige CV ≤ 10% em bancada; não há norma para CV de cartões no campo — o app usa faixas próprias (≤15% verde; 15–25% amarelo; >25% vermelho), editáveis.\[9\]\[10\]\[11\]\[12\]
7. Drones: DJI Agras T50 (40 L, 16 L/min com 2 atomizadores, 24 L/min com 4, faixa 4–11 m a 3 m da cultura, gotas 50–500 µm); Anken et al. (Agroscope/FSVO, Pest Management Science 81(7):3419–3429, 2025) mostram que os drones atingem "coefficients of variation below 15 % at effective swath widths that are typically lower than those indicated by UAV manufacturers".

## Especificação completa para colar no AI Studio

```markdown
# INSTRUÇÃO DE CONSTRUÇÃO (leia tudo antes de gerar)
Construa um web app chamado "PulverizaCalc" em português do Brasil, usando React + TypeScript + Vite + Tailwind CSS, sem backend, 100% funcional offline (PWA com service worker), com persistência em localStorage. Não faça perguntas: todas as decisões estão abaixo. Separe estritamente: (1) funções puras de cálculo em /src/calc (sem React), (2) tabelas de constantes com fonte em /src/data, (3) componentes de UI em /src/ui. Todo limiar deve vir de /src/data/limiares.ts, ser editável na tela "Configurações" e exibir a fonte ao lado. Use vírgula decimal na exibição (Intl.NumberFormat 'pt-BR') e ponto internamente. Gere também testes unitários (Vitest) com os casos da Seção 12.

## 1. VISÃO DO PRODUTO
- Objetivo: calculadora de campo para regulagem, calibração e verificação da qualidade de aplicação de defensivos (barra terrestre e drone), com histórico e relatório imprimível.
- Público: operador de pulverizador; engenheiro agrônomo/técnico; prestador de serviço com drone (ARP).
- Escopo: cálculos de vazão, taxa, velocidade, pressão, bicos, altura de barra, calda/tanque, uniformidade por papel hidrossensível, drone e alerta meteorológico.
- O QUE O APP NÃO FAZ (exibir no rodapé de todas as telas e no relatório): "O PulverizaCalc não substitui a bula, o receituário agronômico nem a recomendação de um profissional habilitado. O app não recomenda produto nem dose: a dose é informada pelo usuário conforme a bula/receita. Alertas meteorológicos são referências editáveis e nunca constituem autorização para aplicar."
- Três categorias visuais distintas em toda a UI: [FATO/FONTE] (ícone livro, cinza), [PADRÃO DO APP – editável] (ícone lápis, azul), [ALERTA DE SEGURANÇA] (ícone triângulo, vermelho/amarelo).

## 2. MÓDULOS E TELAS (navegação inferior com 5 abas + menu)
Abas: Barra | Bicos | Papel | Drone | Mais (Calda, Clima, Histórico, Configurações, Fontes, Sobre).
(a) Calibração terrestre (barra): subtelas "Regular" (calcula q alvo), "Velocidade" (cronometragem), "Coleta" (vazão medida por bico), "Altura".
(b) Bicos: catálogo filtrável, recomendação, correção por pressão, cadastro de bico próprio.
(c) Papel hidrossensível/uniformidade: protocolo, entrada por cartão, estatística, diagnóstico.
(d) Drone: taxa, vazão, faixa, voos, checklist regulatório.
(e) Calda/tanque/dose por área.
(f) Clima e janela de aplicação (Delta T calculado).
(g) Histórico/relatório: lista de registros, impressão (CSS @media print → "Salvar como PDF" do navegador), exportação JSON e CSV, importação JSON.

## 3. ENTRADAS DO USUÁRIO (tipo: número decimal salvo em SI interno; obrigatório = *)
Formato: campo | unidade | obrig. | padrão | mín–máx | mensagem de erro.

3.1 Contexto (comum a todos os módulos)
- cultura* | lista | sim | "Soja" | presets: Soja, Milho, Algodão, Café, Cana-de-açúcar, Trigo, Feijão, Pastagem, Hortaliças, Outra | "Selecione a cultura."
- espacamentoLinhas | m | não | preset (Soja 0,50; Milho 0,50; Algodão 0,90; Café 3,50; Cana 1,50; Trigo 0,17; Feijão 0,45; Pastagem —; Hortaliças —) | 0,10–6,00 | "Espaçamento entre linhas deve estar entre 0,10 e 6,00 m." [PADRÃO DO APP – editável; apenas contexto geométrico, não é recomendação agronômica]
- estadio | texto livre | não | "" | até 60 caracteres.
- alvo* | lista | sim | "Folha" | Solo/palhada (pré-emergência), Folha (pós-emergência), Dossel (terços superior/médio/inferior).
- tipoProduto* | lista | sim | "Fungicida sistêmico" | Herbicida pré-emergente; Herbicida pós sistêmico; Herbicida pós de contato; Inseticida sistêmico; Inseticida de contato; Fungicida sistêmico; Fungicida de contato; Outro (limiares manuais).
- talhao, data/hora (auto), operador, responsável técnico (texto, opcionais).

3.2 Barra terrestre
- espacamentoBicos* | cm (internamente m) | sim | 50 | 20–150 | "Espaçamento entre bicos deve estar entre 20 e 150 cm."
- numBicos* | inteiro | sim | 36 | 1–200 | "Número de bicos deve ser inteiro entre 1 e 200."
- larguraBarra | m | calculado = numBicos × espacamentoBicos; editável para aplicação em faixa | 0,2–60 | "Largura fora da faixa 0,2–60 m."
- alturaBarra* | cm | sim | 50 | 20–150 | "Altura da barra deve estar entre 20 e 150 cm."
- anguloBico* | graus | sim | 110 | 65–140 | "Ângulo deve estar entre 65° e 140°."
- velocidade* | km/h | sim | 12 | 2–40 | "Velocidade deve estar entre 2 e 40 km/h."
- velocidadeMaxMaquina | km/h | não | 25 | 2–60 | "Velocidade máxima deve estar entre 2 e 60 km/h."
- pressao* | bar (seletor bar/psi/kPa) | sim | 3,0 | 0,5–20 | "Pressão deve estar entre 0,5 e 20 bar."
- taxaAlvo* | L/ha | sim | 120 | 5–1000 | "Taxa de aplicação deve estar entre 5 e 1.000 L/ha."
- Velocidade por cronometragem: distanciaPercorrida | m | 50 | 10–500 | "Distância entre 10 e 500 m."; tempoPercurso | s | — | 1–600 | "Tempo entre 1 e 600 s."; até 3 repetições (média).
- Coleta: tempoColeta | s | 30 (opções 30 ou 60) | 10–120 | "Tempo de coleta entre 10 e 120 s."; volumes por bico | mL | — | 0–10.000 | "Volume coletado entre 0 e 10.000 mL."; mínimo 8 bicos (2 por seção) [FATO/FONTE: IDR-Paraná].\[13\]

3.3 Calda/tanque
- volumeTanque* | L | 2000 | 5–20.000 | "Volume do tanque entre 5 e 20.000 L."
- volumeUtil | % do tanque | 100 | 50–100 | "Volume útil entre 50% e 100%." (desconta fundo/agitação)
- area* | ha | 10 | 0,01–100.000 | "Área entre 0,01 e 100.000 ha."
- produtos (lista 1–8): nome | texto | obrig.; dose* | L/ha, kg/ha, mL/ha ou g/ha | 0,001–100.000 (na unidade escolhida) | "Informe a dose conforme bula/receituário."; formulação (texto opcional). Aviso fixo: "Dose informada pelo usuário. Confira bula e receituário."

3.4 Papel hidrossensível (por cartão, 1–60 cartões)
- id/posição (texto: ex. "x=1,25 m" ou "terço médio"); posicaoX | m | opcional | −20–60; estrato | Superior/Médio/Inferior/Solo/N.A.
- densidade* | gotas/cm² | 0–1.000 | "Densidade entre 0 e 1.000 gotas/cm²."
- cobertura | % | 0–100 | "Cobertura entre 0 e 100%."
- dmv | µm | opcional | 30–2.000 | "DMV entre 30 e 2.000 µm." (marcar "estimado por imagem, não calibrado")
- repeticao | inteiro 1–10.

3.5 Drone
- modelo (preset "DJI Agras T50 – 2 atomizadores" e "4 atomizadores" ou "Personalizado").
- capacidadeTanque* | L | 40 | 1–300 | "Capacidade entre 1 e 300 L."
- numAtomizadores* | inteiro | 2 | 1–16.
- vazaoMaxSistema* | L/min | 16 | 0,1–100 | "Vazão máxima entre 0,1 e 100 L/min."
- faixaAplicacao* | m | 7 | 1–20 | "Faixa entre 1 e 20 m."
- alturaVoo* | m (sobre o alvo) | 3 | 1–30 | "Altura de voo entre 1 e 30 m."
- velocidadeVoo* | m/s (mostrar km/h) | 6 | 1–15 | "Velocidade entre 1 e 15 m/s."
- taxaAlvo* | L/ha | 15 | 1–100 | "Taxa entre 1 e 100 L/ha."
- autonomiaCarregada | min | opcional | 1–60 (informada pelo usuário a partir do manual).
- area* | ha; alturaRecomendadaBula, faixaRecomendadaBula, taxaMinimaBula (opcionais, para alertas).

3.6 Clima
- temperatura* | °C | −10–50 | "Temperatura entre −10 e 50 °C."
- umidadeRelativa* | % | 5–100 | "UR entre 5 e 100%."
- vento* | km/h (seletor m/s) | 0–80 | "Vento entre 0 e 80 km/h."
- rajada | km/h | opcional; direcaoVento | lista 8 rumos; ventoEmDirecaoAreaSensivel | sim/não.
- ceuLimpo, periodo (madrugada/manhã/tarde/noite) | para heurística de inversão.
- chuvaPrevistaEmHoras | h | opcional | 0–72; intervaloSemChuvaBula | h | opcional (da bula).
- bicoIndAr | sim/não (permite faixa estendida de vento).

## 4. CATÁLOGO DE BICOS (embutir em /src/data/bicos.ts)
4.1 Tabela ISO 10625:2018 (vazão a 300 kPa = 3 bar; tolerância ±5%) [FATO/FONTE: ISO 10625:2018, Tabela 1]
tamanho | L/min @3 bar | cor | RAL
0050 | 0,2 | lilás-azulado | 4005-P
0067 | 0,25 | verde-oliva | 6003-P
0075 | 0,3 | rosa-claro | 3015-P
01 | 0,4 | laranja | 2004-P
015 | 0,6 | verde | 6024-P
02 | 0,8 | amarelo | 1018-P
025 | 1,0 | violeta (lilás) | 4008-P
03 | 1,2 | azul | 5010-P
035 | 1,4 | vermelho-púrpura (vinho) | 3004-P
04 | 1,6 | vermelho | 3000-P
05 | 2,0 | marrom | 8011-P
06 | 2,4 | cinza | 7004-P
08 | 3,2 | branco | 9016-P
10 | 4,0 | azul-claro | 5012-P
12 | 4,8 | vermelho-framboesa | 3027-P
14 | 5,6 | amarelo-oliva | 1020-P
15 | 6,0 | verde-amarelado | 6018-P
16 | 6,4 | marrom-alaranjado | 8023-P
18 | 7,2 | azul-turquesa | 5024-P\[4\]
Nota: o "tamanho" equivale a galões US/min a 40 psi × 100 (ex.: 02 = 0,2 gal/min) — informação de catálogo.\[14\] A Tabela 2 da norma (8–32 L/min) não é embutida.

4.2 Famílias (dados iniciais; [PADRÃO DO APP – editável]; classes de gota são indicativas — confirmar no catálogo do fabricante para o tamanho e a pressão)\[5\]
- Leque plano faixa ampliada (ex.: TeeJet XR; Magnojet AD): ângulos 80°/110°; pressão 1,0–4,0 bar (TeeJet XR; Magnojet AD 1,03–4,14 bar); gotas F–M (Magnojet AD: fina a grossa conforme vazão/pressão); uso típico: fungicidas, inseticidas, herbicidas de contato.\[15\]\[16\]
- Leque plano grande ângulo/pré-orifício (ex.: Turbo TeeJet TT): 110°; 1,0–6,0 bar; gotas M a C (confirmar); uso: herbicidas, redução de deriva.\[17\]
- Leque plano com indução de ar (ex.: AIXR 1–6 bar, ótimo 3–4; TTI 1–7 bar; Magnojet AD-IA 2,07–7,58 bar; MUG 2,07–6,89 bar, UC; ST-IA 110°/140°, 2,07–6,21 bar): gotas C a UC; uso: herbicidas sistêmicos, condições de maior risco de deriva. Pressão mínima padrão do app: 2,0 bar (NDSU: não operar indução de ar abaixo de 30 psi ≈ 2,07 bar) — editável.\[5\]\[18\]\[19\]\[20\]\[21\]\[22\]
- Duplo leque (ex.: TTJ60 1,5–6 bar; TTI60 trabalho 1,5–7, recomendada 2,5–6 bar; Magnojet AD-IA/D 2,07–7,58 bar): 2 × 110°; gotas M a UC conforme modelo; uso: penetração em dossel, alvos verticais.\[23\]\[24\]
- Cone vazio (ex.: TeeJet TXA ConeJet): 80°/90° típicos; pressão recomendada 30–300 psi (≈2–20 bar); uso: inseticidas/fungicidas em alta pressão (≥3 bar). Classe de gota: preencher pelo catálogo.\[25\]\[26\]
- Cone cheio: sem valores embutidos (nenhuma fonte primária consultada); o usuário cadastra.
- Centrífugo/rotativo (drone): DJI Agras T50 LX8060SZ — gotas 50–500 µm ajustáveis, faixa 4–11 m a 3 m sobre a cultura, 16 L/min (2) / 24 L/min (4), bomba 0–12 L/min cada.\[27\]

4.3 Classes ASABE S572.3 / ISO 25358 (cores oficiais S572.3: XF roxo, VF vermelho, F laranja, M amarelo, C verde, VC azul, XC branco, UC preto). Limites aproximados (NDSU AE1246, estimados do gráfico de referência — não são limites normativos): DV0,5 (µm): XF ≤ 99; VF ≥ 100; F ≥ 150; M ≥ 195; C ≥ 270; VC ≥ 350; XC ≥ 485; UC ≥ 665.\[5\]\[28\] Exibir aviso: "Catálogos que usam S572.1 mostram C em azul e VC em verde."\[29\]

4.4 Cadastro de bico próprio: fabricante, modelo, tipo (lista acima), ângulo, tamanho ISO (ou vazão de referência qRef em L/min a PRef em bar), Pmin, Pmax, tabela opcional pressão → classe de gota (até 8 pontos), observações. Validação: qRef 0,05–40 L/min; PRef 0,5–20 bar; Pmin < Pmax.

4.5 Algoritmo de recomendação/filtragem
1) Calcula qAlvo = Q·v·e/600. 2) Para cada bico: Pnec = PRef·(qAlvo/qRef)². 3) Mantém se Pmin ≤ Pnec ≤ Pmax (para indução de ar, também Pnec ≥ 2,0 bar, editável). 4) Ordena por |Pnec − Pmeio|/(Pmax − Pmin), onde Pmeio = (Pmin+Pmax)/2. 5) Filtra opcionalmente pela classe de gota desejada (usuário escolhe) quando o bico tiver tabela pressão→classe; senão exibe "classe: confirmar no catálogo". 6) Mostra até 5 opções com cor ISO, Pnec (bar e psi) e semáforo. Nunca escreve "recomendado para o produto X".

## 5. FÓRMULAS (funções puras; unidades indicadas)
Variáveis: Q = taxa (L/ha); q = vazão por bico (L/min); v = velocidade (km/h); e = espaçamento entre bicos ou largura por bico (m); n = nº de bicos; L = largura (m); P = pressão (bar).
F1 vazão por bico: q = Q·v·e/600.\[30\] Dimensional: (L/ha)·(km/h)·m = L·1000 m/(ha·h) ⇒ ÷ (10.000 m²/ha · 60 min/h) ⇒ fator 1000/600.000 = 1/600 → L/min. Equivalente TeeJet: q = Q·v·W/60.000 com W em cm.\[1\]
F2 taxa: Q = 600·q/(v·e). F3 velocidade necessária: v = 600·q/(Q·e).
F4 aplicação dirigida: e = espaçamento entre linhas / nº de bicos por linha (TeeJet).\[31\]
F5 velocidade real: v = 3,6·d/t (d em m, t em s); média de até 3 repetições.
F6 calibração por coleta: q = 0,06·V/t (V em mL, t em s).\[32\] Com 30 s: q = V/500; com 60 s: q = V/1000. Volume esperado na coleta: Vesp = q·t/0,06.
F7 desvio do bico: dNom = (qi − qNom)/qNom·100; dMed = (qi − qMédia)/qMédia·100.
F8 correção por pressão: q2 = q1·√(P2/P1); P2 = P1·(q2/q1)² (vale para bicos hidráulicos; não para atomizador rotativo).
F9 largura efetiva da barra: L = n·e (aplicação em área total). Vazão total: qTot = n·q. Capacidade teórica: C (ha/h) = v·L/10.
F10 largura molhada por bico (geométrica, ângulo nominal): w = 2·h·tan(θ/2) (h em m). Recobrimento: R = w/e (nº de jatos que se cruzam em cada ponto). Altura mínima geométrica para recobrimento duplo (R = 2): hMin = e/tan(θ/2). Sobreposição entre jatos vizinhos (%) = (w − e)/e·100.
F11 altura recomendada pelo fabricante: hRec = hRef·(e/0,50), com hRef = 0,50 m para 110° e 0,75 m para 80° (TeeJet, espaçamento 50 cm); para outros ângulos hRec = hMin·1,4 [PADRÃO DO APP – editável].\[2\]\[33\] Observação: o ângulo real diminui com a pressão; por isso hRec > hMin.\[5\]
F12 calda: área por tanque Atq = Vútil/Q (ha); calda total Vtot = A·Q (L); nº de cargas N = teto(Vtot/Vútil); última carga Vúlt = Vtot − (N−1)·Vútil; área da última = Vúlt/Q.
F13 produto: por tanque cheio Ptq = D·Vútil/Q; na última carga Púlt = D·Vúlt/Q; total Ptot = D·A; concentração na calda (% v/v ou m/v) = D/Q·100 (mesma base de unidade).
F14 drone: qTot = Q·vk·L/600 (vk em km/h; vk = 3,6·vm, vm em m/s); por atomizador qa = qTot/nA; Q = 600·qTot/(vk·L); velocidade máxima para a vazão máxima: vkMax = 600·qMax/(Q·L); área por voo Avoo = Vtanque/Q; tempo de pulverização por voo t = Vtanque/qTot (min); nº de voos = teto(A·Q/Vtanque); capacidade teórica = vk·L/10 (ha/h). Sobreposição entre passadas (%) = (faixaMolhada − espaçamentoEntrePassadas)/espaçamentoEntrePassadas·100 (usuário informa faixa molhada medida).
F15 conversões: 1 bar = 100 kPa = 14,5038 psi; 1 psi = 0,0689476 bar; 1 m/s = 3,6 km/h; 1 L/min = 1000 mL/min; 1 gal US/acre = 9,3540 L/ha.
F16 estatística dos cartões: média x̄ = Σxi/n; desvio-padrão amostral s = √(Σ(xi − x̄)²/(n − 1)); CV% = s/x̄·100; mín, máx, amplitude = máx − mín. Exigir n ≥ 3 para CV.
F17 temperatura de bulbo úmido (Stull 2011; válida para UR 5–99% e T −20 a 50 °C, ao nível do mar): Tw = T·atan(0,151977·(UR + 8,313659)^0,5) + atan(T + UR) − atan(UR − 1,676331) + 0,00391838·UR^1,5·atan(0,023101·UR) − 4,686035 (atan em radianos).\[34\]\[35\]\[36\]\[37\] Delta T = T − Tw.
Arredondamentos de exibição: q 2 casas; Q 1 casa; P 2 casas; v 1 casa; CV 1 casa; Delta T 1 casa; área 2 casas; produto 2 casas.

## 6. UNIFORMIDADE E PAPEL HIDROSSENSÍVEL
6.1 Protocolo-padrão [PADRÃO DO APP – editável; não normativo]
- Barra: linha transversal ao deslocamento no centro da barra, com 1 cartão a cada e/2 cobrindo pelo menos 4 espaçamentos (mín. 9 cartões), na altura do alvo, voltados para cima; mais 1 cartão fora da área (controle de deriva). Dossel: terços superior, médio e inferior, faces superior e inferior da folha quando possível. 3 repetições em pontos distintos do talhão.
- Drone: linha perpendicular ao voo cobrindo a faixa nominal + 2 m de cada lado, cartões a cada 0,5 m; 3 passadas paralelas quando se quer avaliar a sobreposição.
- Usar água limpa (ou a calda, se a bula permitir), manusear com luvas, recolher após secagem e analisar no mesmo dia; contar em 4 regiões do cartão e fazer a média (contagem com lupa de 10×).\[38\]
6.2 Limites do papel [ALERTA]: exibir sempre — "O papel hidrossensível mostra manchas, não gotas: há espalhamento (fator específico da marca), sobreposição significativa acima de ~20% de cobertura, dificuldade de distinguir manchas do fundo acima de ~50% e saturação próxima de ~80% de cobertura no papel Syngenta; segundo a Syngenta, o diâmetro mínimo resolvido fica próximo de 50 µm na maioria das condições e gotas < 100 µm não são resolvidas de forma confiável em condições tropicais (Sprayers101), sendo ~30 µm o menor diâmetro resolvível por qualquer marca (Syngenta Canadá); não mede DMV real sem fator de espalhamento calibrado; cobertura no papel não equivale à cobertura na folha nem à dose depositada."
6.3 Faixas de densidade (gotas/cm²) por tipo de produto [FATO/FONTE: Embrapa Comunicado Técnico 38; Syngenta; Embrapa Doc. 477]
- Herbicida pré-emergente (solo): 20–30. Herbicida pós sistêmico: 20–30. Herbicida pós de contato: 30–40.\[8\] Inseticida sistêmico: 20–30. Inseticida de contato: 50–70 [divergência: Syngenta dá 20–30 para inseticidas em geral; fontes de extensão em café usam 50–70 — app adota 50–70, conservador]. Fungicida sistêmico: 50–70. Fungicida de contato: ≥ 70 [Embrapa: acima de 70 adequado para fungicidas].\[39\]\[40\]\[41\]
- Regra do semáforo (conservadora, editável): vermelho se x̄ < limite inferior; amarelo se limite inferior ≤ x̄ < limite superior; verde se x̄ ≥ limite superior. Para fungicida de contato: vermelho < 70; verde ≥ 70.
- Cobertura (%): nenhuma fonte primária consultada fornece faixa validada por classe de produto; o app traz campos de limiar vazios (usuário preenche) e aplica apenas os alertas físicos: > 20% "contagem de gotas pouco confiável"; > 50% "possível saturação/escorrimento".\[42\]\[43\]
6.4 Limiar de CV (cartões no campo) [PADRÃO DO APP – editável]: verde ≤ 15%; amarelo 15–25%; vermelho > 25%. Fonte de contexto: ISO 16122-2 exige CV ≤ 10% em bancada (não aplicável diretamente a cartões); Anken et al. (Agroscope/FSVO, Pest Management Science, 2025) usam CV < 15% para definir a faixa efetiva de drones; a ASABE S386.2 não fixa limite de CV, e Martin et al. (Drones 3(4):83, 2019) definiram a faixa efetiva de drones como "the widest spray swath with a coefficient of variation (CV) ≤ 25%".
6.5 Diagnóstico automático (regras; exibir causa provável + ação)
- D1 falha localizada: um cartão (ou dois adjacentes) com valor < x̄·(1 − 0,30) e posição alinhada a um bico → "Possível bico entupido/desgastado ou filtro sujo. Ação: limpar com escova macia, medir vazão (Barra > Coleta) e substituir se desvio > 10%."
- D2 padrão periódico com período ≈ e (picos sob os bicos, vales entre eles) ou R < 2 → "Altura de barra baixa ou ângulo efetivo reduzido. Ação: elevar a barra até hRec e verificar pressão mínima do bico."
- D3 gradiente lateral (regressão linear densidade × posição com variação > 30% entre extremos) → "Vento lateral/deriva ou barra inclinada. Ação: reavaliar vento, usar gotas maiores, nivelar a barra."
- D4 densidade baixa com cobertura alta (> 20%) → "Gotas grossas para o alvo. Ação: avaliar ponta/pressão que gere gotas menores ou aumentar taxa, respeitando deriva e bula."
- D5 densidade alta com cobertura muito alta (> 50%) → "Excesso de calda/escorrimento. Ação: rever taxa e ponta."
- D6 cartão de controle (fora da área) com gotas → "Deriva detectada. Ação: interromper e reavaliar condições."
- D7 drone com bordas da faixa < 50% da média central → "Faixa efetiva menor que a programada. Ação: reduzir espaçamento entre passadas."
(Todos os percentuais de D1–D7 são [PADRÃO DO APP – editável].)

## 7. DRONE
- Cálculos F14 com checagens: qTot ≤ vazaoMaxSistema; qa ≤ 12 L/min por bomba no preset T50; tempo de pulverização por voo ≤ autonomiaCarregada (se informada); taxa ≥ taxaMinimaBula (se informada); altura e faixa iguais às da bula (se informadas).
- Vento e downwash: exibir "O fluxo descendente dos rotores (downwash) ajuda a penetração, mas vento lateral desloca a faixa; a faixa efetiva real costuma ser menor que a nominal do fabricante — valide com cartões (Seção 6)."\[44\]
- Registro obrigatório (Portaria MAPA 298/2021, art. 10) — o relatório de drone deve conter: data/hora de início e término; coordenadas; cultura; área (ha); tipo de atividade; marca comercial, volume e dosagem; altura de voo; temperatura, UR, direção e velocidade do vento; identificação da ARP na ANAC; tipo/modelo de ponta. Anexar mapa de aplicação e receituário (campos de anexo por nome de arquivo).\[45\]
- Checklist de segurança (não bloqueia, só registra): distância mínima de 20 m de povoações, moradias, agrupamentos de animais e mananciais (art. 9º, I); proibido sobrevoar áreas povoadas abastecido (art. 9º, III); placa "CUIDADO! OPERAÇÃO COM DRONE"; extintor, água, sabão, primeiros socorros; telefones de hospital e CIATox; EPI; coletes; operador registrado no SIPEAGRO; aplicador com CAAR; aeronave regular na ANAC (RBAC-E nº 94; aplicação aeroagrícola equiparada à Classe 3 até 400 pés AGL em VLOS/EVLOS); acesso ao espaço aéreo conforme DECEA ICA 100-40 (SARPAS); relatório mensal no SIPEAGRO até o dia 15 do mês seguinte; registros guardados por no mínimo 2 anos.\[45\]\[46\]\[47\]\[48\]\[49\]
- Aviso permanente: "Norma em revisão: a Portaria SDA nº 1.187, publicada no DOU em 14/10/2024, abriu consulta pública de 60 dias (encerrada em 13/12/2024) sobre nova portaria que, segundo o MAPA, substituirá a Instrução Normativa MAPA nº 2/2008 (tripulados) e a Portaria nº 298/2021 (drones). Verifique a norma vigente antes de operar."

## 8. CLIMA E LIMITES (sempre alerta editável, nunca autorização)
- Vento: verde 3,2–6,5 km/h (Embrapa Soja Doc. 477); amarelo 6,5–10 km/h (limite usual de bulas 3–10 km/h); vermelho > 10 km/h; se bicoIndAr = sim, 10–15 km/h passa a amarelo (GRDC: 11–14 km/h aceitável com bicos de baixa deriva); vermelho > 15 km/h sempre; vermelho < 3 km/h ("ar parado: risco de inversão térmica").\[8\]\[50\]
- Temperatura: verde ≤ 30 °C; vermelho > 30 °C (Embrapa Doc. 477; bulas).\[8\] Abaixo de 10 °C: amarelo ("absorção pode ser prejudicada" – Embrapa).\[32\]\[51\]
- UR: verde ≥ 55%; amarelo 50–55%; vermelho < 50% (Embrapa Doc. 78 citando Jacto).\[52\]
- Delta T: verde 2–8 °C; amarelo < 2 ou 8–10 °C; vermelho > 10 °C (GRDC).\[53\]
- Inversão térmica (heurística): vento < 3 km/h E (madrugada/noite OU início da manhã) E céu limpo → vermelho "Provável inversão térmica — não pulverize sob inversão (GRDC)."
- Vento em direção a área sensível = sim → vermelho.
- Chuva: se chuvaPrevistaEmHoras < intervaloSemChuvaBula → vermelho "Chuva prevista antes do intervalo indicado na bula."
- Semáforo geral = pior cor entre os itens. Texto fixo abaixo do semáforo: "Referência técnica. A decisão de aplicar é do responsável técnico, conforme bula e receituário."

## 9. REGRAS DE NEGÓCIO, VALIDAÇÕES CRUZADAS E TEXTOS EXATOS
- R1 Pressão fora da faixa do bico: vermelho — "Pressão de {P} bar fora da faixa do bico ({Pmin}–{Pmax} bar). Troque a ponta ou ajuste velocidade/taxa."
- R2 Indução de ar abaixo de 2,0 bar: amarelo — "Bico de indução de ar abaixo de 2,0 bar: padrão de jato e classe de gota podem ficar fora do catálogo."
- R3 Velocidade necessária > velocidadeMaxMaquina: vermelho — "Velocidade necessária ({v} km/h) acima da máxima informada. Use ponta de maior vazão ou reduza a taxa."
- R4 Taxa medida vs alvo: |ΔQ| ≤ 5% verde; 5–10% amarelo — "Taxa real {Qr} L/ha difere {d}% da alvo."; > 10% vermelho — "Taxa real difere mais de 10% da alvo: recalibre ou troque a ponta." (ESALQ/Embrapa)\[54\]
- R5 Bico na coleta: |dNom| ≤ 5% verde; 5–10% amarelo; > 10% vermelho — "Bico {i} com vazão {d}% acima/abaixo da nominal: substituir." Se > 10% dos bicos estiverem fora de ±10%: "Substitua o jogo completo de pontas." (IDR-Paraná; Embrapa). Mostrar divergência: ARBCAS (Portugal) usa ±5% da média.\[13\]\[32\]\[33\]
- R6 Altura: h < hMin → vermelho — "Altura abaixo do mínimo geométrico ({hMin} cm): risco de faixas sem cobertura."; hMin ≤ h < hRec − 5 cm → amarelo; |h − hRec| ≤ 5 cm → verde; h > hRec + 5 cm → amarelo — "Altura acima da recomendada pelo fabricante: maior risco de deriva."
- R7 Densidade/CV: conforme 6.3/6.4 — "Densidade média {x} gotas/cm² abaixo do mínimo de referência ({min}) para {tipo}." / "CV de {cv}% indica distribuição desuniforme."
- R8 Drone inviável: qTot > vazaoMaxSistema → vermelho — "Taxa inviável: exige {q} L/min e o sistema fornece no máximo {qMax} L/min. Reduza a velocidade para ≤ {vMax} m/s, reduza a faixa ou a taxa."
- R9 Drone: tempo por voo > autonomia → amarelo — "Tempo de pulverização por carga ({t} min) maior que a autonomia informada."
- R10 Drone: taxa < taxaMinimaBula → vermelho — "Taxa abaixo do mínimo indicado na bula para aplicação com drone."\[55\]
- R11 Calda: soma das doses líquidas por tanque > 20% do volume útil → amarelo "Verifique a ordem de mistura e compatibilidade (bula)." [PADRÃO DO APP – editável]
- R12 Clima: Seção 8.
Cores: verde #15803D, amarelo #A16207 (texto escuro), vermelho #B91C1C; sempre com ícone e texto (não depender só da cor).

## 10. UX/UI
- Mobile-first (360–430 px), botões ≥ 48 px, fonte base 18 px, alto contraste (WCAG AA), modo "sol" (fundo branco, texto preto) e modo escuro; teclado numérico (inputMode="decimal"); aceitar vírgula ou ponto; seletor de unidade ao lado de cada campo; validação ao sair do campo com mensagem abaixo, em vermelho, com aria-live.
- Cada resultado em "cartão" com valor grande, unidade, semáforo e botão "ⓘ fonte" que abre a referência.
- Cronômetro embutido (tela Velocidade e Coleta) com botão iniciar/parar grande e vibração ao fim de 30/60 s.
- Offline: service worker com cache de todos os assets; dados em localStorage (chave "pulverizacalc:v1"); botão "Exportar backup JSON".
- Histórico: cada cálculo pode ser salvo como Registro (id, data/hora, módulo, entradas, resultados, alertas, observações). Filtros por data, cultura, módulo.
- Relatório imprimível (A4): cabeçalho com nome do app, data/hora, talhão, cultura, alvo, operador/RT; tabela de parâmetros de entrada; resultados; semáforos com texto; para papel, gráfico de barras SVG da densidade por posição; checklist de drone; condições climáticas; lista das fontes usadas naquele registro; rodapé com o aviso da Seção 1 e campo para assinatura.
- Exportação CSV (separador ";" e vírgula decimal, UTF-8 com BOM) e JSON.

## 11. ARQUITETURA
- /src/data/limiares.ts: objeto LIMIARES com {valor, unidade, tipo: 'fonte' | 'padraoApp', fonteId, editavel: true}.
- /src/data/bicos.ts: ISO_10625 (Seção 4.1), FAMILIAS (4.2), CLASSES_GOTA (4.3).
- /src/data/culturas.ts: presets da Seção 3.1. /src/data/fontes.ts: lista da Seção 13 (id, título, instituição, ano, url, sustenta).
- /src/calc: barra.ts (F1–F7, F9–F11), pressao.ts (F8), calda.ts (F12–F13), drone.ts (F14), unidades.ts (F15), estatistica.ts (F16), clima.ts (F17 + regras 8), diagnostico.ts (6.5), semaforo.ts (R1–R12). Todas puras, entradas em SI/unidades declaradas, retornando {valor, alertas[]}.
- Tipos TS: Cultura, Contexto, EntradaBarra, ResultadoBarra, Bico {id, fabricante, modelo, tipo, angulo, qRef, PRef, Pmin, Pmax, classes?: {P:number, classe:'XF'|'VF'|'F'|'M'|'C'|'VC'|'XC'|'UC'}[], fonteId}, Cartao, ResultadoPapel, EntradaDrone, ResultadoDrone, EntradaClima, ResultadoClima, Alerta {nivel:'verde'|'amarelo'|'vermelho', codigo, texto, fonteId}, Registro.
- Estado: React Context + useReducer; persistência com debounce de 500 ms.

## 12. CASOS DE TESTE (Vitest; tolerância ±0,01 na casa exibida)
T1 Barra: Q=120 L/ha; v=12 km/h; e=0,50 m; n=36 → q=1,20 L/min; L=18,0 m; qTot=43,2 L/min; Vesp(30 s)=600 mL; C=21,6 ha/h; bico ISO 03 (azul) com Pnec=3,00 bar → verde.
T2 Velocidade + coleta: 50 m em 15,0 s → v=12,0 km/h. Coleta 30 s em 8 bicos: 590, 605, 598, 612, 600, 585, 670, 595 mL → média 606,875 mL; qMédia=1,214 L/min; bico 7: dNom=+11,67% (vermelho "substituir"), dMed=+10,40%; Qreal=121,4 L/ha (ΔQ=+1,1% → verde).
T3 Troca de pressão: bico 02 (0,80 L/min a 3 bar) → a 2 bar q=0,65 L/min; a 4 bar q=0,92 L/min;\[2\] pressão para q=0,90 L/min: P=3,80 bar = 55,11 psi = 380 kPa.
T4 Papel: densidades 45, 52, 38, 60, 30 gotas/cm²; fungicida sistêmico → x̄=45,0; s=11,70; CV=26,0%; mín 30; máx 60; amplitude 30; densidade vermelho (< 50); CV vermelho (> 25%); D1 dispara para o cartão 5 (30 < 31,5).
T5 Drone: Q=15 L/ha; L=7 m; vm=6 m/s (21,6 km/h); 2 atomizadores; tanque 40 L; área 50 ha → qTot=3,78 L/min; qa=1,89 L/min; Avoo=2,67 ha; t=10,58 min; 19 voos (18 cheios + 1 com 30 L); C=15,12 ha/h; qTot ≤ 16 → verde.
T6 Calda: tanque 2000 L (útil 100%); Q=100 L/ha; A=85 ha; D=0,5 L/ha → Atq=20,00 ha; Vtot=8500 L; N=5 cargas (4 cheias + última de 500 L = 5,00 ha); Ptq=10,00 L; Púlt=2,50 L; Ptot=42,50 L; concentração 0,50% v/v.
T7 Alerta clima: T=32 °C; UR=45%; vento 12 km/h; bicoIndAr=não → Tw=23,07 °C; Delta T=8,9 °C (amarelo); T vermelho; UR vermelho; vento vermelho; geral vermelho com texto de referência.
T8 Drone inviável: Q=60 L/ha; L=7 m; vm=7 m/s (25,2 km/h); qMax=16 L/min → qTot=17,64 L/min → vermelho R8; vMax=6,35 m/s (22,86 km/h). Com 4 atomizadores (qMax=24) → verde.
T9 Altura: θ=110°; e=0,50 m → hMin=0,35 m; hRec=0,50 m; com h=0,30 m: w=0,86 m; R=1,71 → vermelho R6. Com θ=80°: hMin=0,60 m; hRec=0,75 m.
T10 Conversões: 3 bar=300 kPa=43,51 psi; 40 psi=2,76 bar; 6 m/s=21,6 km/h; 0,8 L/min=800 mL/min.

## 13. FONTES (embutir em /src/data/fontes.ts; mostrar por id em cada resultado)
- F-ISO10625 | ISO 10625:2018 Equipment for crop protection — Sprayer nozzles — Colour coding for identification (3ª ed., amostra oficial) | ISO | 2018 | https://cdn.standards.iteh.ai/samples/70624/b487a5c250ed47d58af5d6e4daf78a62/ISO-10625-2018.pdf | Seção 4.1 (cores, vazões a 300 kPa, ±5%; referência a ISO 5682-1).
- F-S5723 | ANSI/ASABE S572.3 Spray Nozzle Classification by Droplet Spectra | ASABE | fev/2020 (R2025) | https://webstore.ansi.org/preview-pages/ASABE/preview_ANSI+ASABE+S572.3+FEB2020.pdf | Seção 4.3 (finalidade e escopo das classes).
- F-NDSU | AE1246 Spray Application Technology: Selecting Spray Nozzles with Drift-Reducing Technology | NDSU Extension | out/2024 | https://www.ndsu.edu/agriculture/extension/publications/spray-application-technology-selecting-spray-nozzles-drift-reducing | Seções 4.2–4.3 (DV aproximados, troca de cores C/VC, pressão mínima de indução de ar).
- F-TJ51A | Catálogo 51A-PT | TeeJet Technologies | — | https://www.teejet.com/pt-br/-/media/dam/agricultural/brazil/sales-material/catalog/cat51a-pt.pdf | F1–F4.
- F-TJINFO | Informações Técnicas (tabelas universais; altura de pulverização) | TeeJet | — | https://www.teejet.com/pt-br/-/media/dam/agricultural/brazil/sales-material/catalog/technical_information-pt.pdf | F8, F11, T3.
- F-TJ245 | Spray Tips Pocket Guide | TeeJet | — | https://www.teejet.com/-/media/dam/agricultural/sales-material/li-tj245-en_spray-tips-book-neutral_a5-lo-res.pdf | Seção 4.2 (faixas de pressão).
- F-MAGNO | Páginas de produto MUG, ST-IA, AD-IA/T | Magnojet | — | https://www.magnojet.com.br/product-page/st-ia | Seção 4.2.
- F-DJI | Especificações DJI Agras T50 (ficha técnica) | DJI (via ficha de revenda) | — | https://dronespec.dronedesk.io/dji-agras-t50 | Seções 4.2 e 7.
- F-EMB477 | Tecnologia de aplicação de pesticidas (Documentos 477) | Embrapa Soja/Unicentro | out/2025 | https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1179274/1/DOC-477.pdf | Seção 8 (vento, UR, T), 6.3 (pré 20–30; pós 30–40), volumes típicos.
- F-EMB38 | Comunicado Técnico 38 (densidade de gotas por tipo de pulverização) | Embrapa Meio Ambiente | — | https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/14239/1/comunicado38.pdf | Seção 6.3.
- F-EMB78 | Tecnologia de Aplicação de Herbicidas (Documentos 78) | Embrapa Cerrados | 2002 | https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/568534/1/doc78.pdf | Seção 8 (UR < 50%, vento > 10 km/h).
- F-EMBAMEIXA | Tecnologia de aplicação de defensivos (Sistema de Produção Ameixa) | Embrapa | — | https://sistemasdeproducao.cnptia.embrapa.br/FontesHTML/Ameixa/AmeixaEuropeia/tecnologia.htm | F6, R5, temperatura mínima.
- F-EMB474 | Uso de drones agrícolas no Brasil: da pesquisa à prática (Documentos 474) | Embrapa Soja | 2025 | https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1175882/1/Doc-474.pdf | Seção 7 (faixa, altura, CV).
- F-IDR | Inspeção e adequação de pulverizadores de barra no Paraná | IDR-Paraná | 2021 | https://www.idrparana.pr.gov.br/system/files/publico/pesquisa/publicacoes/it/003/IT03%20-Inspecao-de-Pulverizadores-Livro.pdf | R5 (8 pontas; ±10%).
- F-ESALQ | Manual de Tecnologia de Aplicação de Produtos Fitossanitários | ESALQ/USP (LPV) | — | http://www.lpv.esalq.usp.br/sites/default/files/Leitura%20-%20Manual%20Tecnologia%20de%20Aplicacao.pdf | R4, R5.
- F-SYNG | Water-sensitive paper (densidades por classe; limites) | Syngenta (citado em USDA-ARS Zhu et al. 2011) | 2011 | https://www.ars.usda.gov/ARSUserFiles/50820500/Publications/Zhu_2010_DepositScan.pdf | Seção 6.3.
- F-SYNGCA | Comparing three brands of water sensitive paper | Syngenta Canadá | — | https://www.syngenta.ca/agronomy/water-sensitive-paper | Seção 6.2 (20% sobreposição; 50% saturação; ~30 µm).
- F-ISO16122 | ISO 16122-2 (inspeção de pulverizadores de barra; CV ≤ 10%) — via Applied Sciences 12(2):889 | MDPI | 2022 | https://www.mdpi.com/2076-3417/12/2/889 | Seção 6.4.
- F-AGROSCOPE | Plant protection treatments in Switzerland using UAVs | Pest Management Science (Anken et al.) | 2025 | https://pmc.ncbi.nlm.nih.gov/articles/PMC12159360/ | Seções 6.4 e 7.
- F-GRDC | Weather essentials for pesticide application | GRDC | set/2022 | https://grdc.com.au/__data/assets/pdf_file/0033/579525/GRDC_WeatherEssen2205_Grower_Final.pdf | Seção 8 (Delta T, inversão, vento).
- F-STULL | Wet-Bulb Temperature from Relative Humidity and Air Temperature | J. Appl. Meteor. Climatol. 50:2267 (Stull) | 2011 | https://calculatorhub.com/tools/wet-bulb-temperature-calculator/ (fórmula; DOI 10.1175/JAMC-D-11-0143.1) | F17.
- F-MAPA298 | Portaria MAPA nº 298, de 22/09/2021 | MAPA | 2021 | https://www.gov.br/agricultura/pt-br/assuntos/insumos-agropecuarios/aviacao-agricola/legislacao/portaria-mapa-298-de-22-09-2021.pdf | Seção 7 (arts. 9º, 10, 11, 19).
- F-MAPA2025 | Mercado de drones agrícolas dispara após regulamentação do Mapa | MAPA | 2025 | https://www.gov.br/agricultura/pt-br/assuntos/noticias/2025/mercado-de-drones-agricolas-dispara-apos-regulamentacao-do-mapa | Aviso de revisão normativa.
- F-SDA1187 | Consulta pública Portaria SDA nº 1.187 (nova portaria aeroagrícola) | Sindag/Aeroin | 2024 | https://aeroin.net/sindag-avalia-propostas-para-novas-regulamentacoes-da-anac-e-mapa-no-setor-de-aviacao-agricola/ | Aviso de revisão.
- F-RBACE94 | RBAC-E nº 94 | ANAC | 2017 (emendas) | https://www.gov.br/defesa/pt-br/arquivos/ajuste-01/cartografia/divcar/2020/05-rbac-e-94_anac_rpa-vant_02_05_2017.pdf | Seção 7 (400 pés AGL; DECEA).
- F-SINDAG | Aeroagrícola remotamente pilotada (RBAC-E 94, Portaria 298, ICA 100-40) | Sindag | — | https://sindag.org.br/aeroagricola-remotamente-pilotada-drones/ | Seção 7 (Classe 3 aeroagrícola).
FIM DA ESPECIFICAÇÃO.
```

## Caveats
- Nenhuma norma ISO/ASABE foi lida na íntegra: a ISO 10625:2018 veio da amostra oficial (com a Tabela 1 completa) e a ASABE S572.3, da prévia ANSI. Os limites de DV0,5 por classe são estimativas da NDSU feitas a partir do gráfico de referência, e as cores da ISO 25358 foram confirmadas só por cópia secundária e pela Sprayers101.
- As faixas de pressão por família vêm de páginas e boletins de fabricantes e variam por região. Para o TTI, por exemplo, há "1–7 bar" e "2–6 bar".\[56\]\[57\] Classes de gota por tamanho/pressão não foram embutidas, porque dependem da tabela de cada ponta; o app manda conferir no catálogo.
- O limiar de CV para cartões no campo, o protocolo de posicionamento e os percentuais do diagnóstico automático são padrões do app, sem base normativa. Por isso aparecem como editáveis.
- Não foi verificada a velocidade máxima operacional nem a autonomia da ficha oficial do DJI T50: o usuário informa esses valores. A especificação do T50 veio de ficha técnica de revenda que reproduz dados da DJI, e não de ag.dji.com.
- A regulamentação de drones está em revisão. As fontes consultadas, inclusive orientações do MAPA atualizadas em 2026 que remetem à Portaria 298, indicam que ela segue vigente, mas o texto final da nova portaria não foi localizado.\[58\]

## Sources

1. [TEEJET® TECHNOLOGIES TEEJET.COM 179 T E C H N I C A L I N F O R M AT I O N](https://www.teejet.com/en/-/media/dam/agricultural/usa/sales-material/catalog/cat52-m_14-technical_information.pdf)
2. <https://www.teejet.com/pt-br/-/media/dam/agricultural/brazil/sales-material/catalog/technical_information-pt.pdf>
3. [ISO 10625:2018 - Sprayer Nozzles Colour Coding for Crop Protection](https://standards.iteh.ai/catalog/standards/iso/3763f276-db31-456c-894d-13bf10c9b9c0/iso-10625-2018)
4. [© ISO 2018 Equipment for crop protection — Sprayer nozzles — Colour coding for](https://cdn.standards.iteh.ai/samples/70624/b487a5c250ed47d58af5d6e4daf78a62/ISO-10625-2018.pdf)
5. [Spray Application Technology: Selecting Spray Nozzles with Drift-Reducing Technology](https://www.ndsu.edu/agriculture/extension/publications/spray-application-technology-selecting-spray-nozzles-drift-reducing)
6. [Featured Article](https://sprayers101.com/articles/featured-article/)
7. [REVISED SEPT 2022 WEATHER ESSENTIALS FOR PESTICIDE APPLICATION GROWER EDITION](https://grdc.com.au/__data/assets/pdf_file/0033/579525/GRDC_WeatherEssen2205_Grower_Final.pdf)
8. [Tecnologia de aplicação de pesticidas Documentos ISSN 2176-2937 477](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1179274/1/DOC-477.pdf)
9. [Evaluation of Different Internal Designs of Hydraulic Nozzles under an Accelerated Wear Test](https://www.mdpi.com/2076-3417/12/2/889)
10. [testing the uniformity of spray distribution under different](https://www.researchgate.net/profile/Alaa-Subr/publication/324043900_TESTING_THE_UNIFORMITY_OF_SPRAY_DISTRIBUTION_UNDER_DIFFERENT_APPLICATION_PARAMETERS/links/5e56ad5a4585152ce8f263a9/TESTING-THE-UNIFORMITY-OF-SPRAY-DISTRIBUTION-UNDER-DIFFERENT-APPLICATION-PARAMETERS.pdf)
11. [2017 ASABE Annual Meeting Template](https://www1.maine.gov/dacf//php/pesticides/documents2/bd_mtgs/nov18/10c-article%20Field%20Eval%20of%20sUAS%20crop%20spray%20systems.pdf)
12. [Plant protection treatments in Switzerland using unmanned aerial vehicles: regulatory framework and lessons learned - Anken - 2025 - Pest Management Science - Wiley Online Library](https://scijournals.onlinelibrary.wiley.com/doi/full/10.1002/ps.8721)
13. [INSPEÇÃO E ADEQUAÇÃO DE PULVERIZADORES DE BARRA NO PARANÁ SAFRA 2020/2021](https://www.idrparana.pr.gov.br/system/files/publico/pesquisa/publicacoes/it/003/IT03%20-Inspecao-de-Pulverizadores-Livro.pdf)
14. [Módulo 1 - Aula 2: Escolha e importância dos bicos na sua pulverização](https://aegro.com.br/cursos/curso-defensivos-agricolas/modulo-1-aula-2-bicos-pulverizacao/)
15. [XR TeeJet®](https://www.teejet.com/de-de/spritztechnik/spray-application-products-overview/dusen/xr)
16. [AD - 01, 015, 02, 025, 03, 04 e 05 - Ponta de Jato plano - Magnojet - AgroTip](https://www.agrotip.com.br/pontas-de-pulverizacao/ad-01-015-02-025-03-04-e-05-ponta-de-jato-plano-magnojet)
17. [Turbo TeeJet®](https://www.teejet.com/spray-application-products/spray-tips/tt)
18. [AIXR TeeJet®](https://www.teejet.com/en-gb/spray-application-products/spray-product-type/spray-tips/aixr)
19. [TURBO TEEJET® INDUCTION FLAT SPRAY TIPS Features and Benefits](https://www.teejet.com/-/media/dam/agricultural/usa/sales-material/product-market-bulletin/li-tj114m--r3-tti-a4-hi-res.pdf)
20. [AD-IA 110 Ponta de jato plano com indução de ar - Antideriva - Magnojet - AgroTip](https://www.agrotip.com.br/pontasdepulverizacao/ad-ia-ponta-de-jato-plano-com-inducao-de-ar-antideriva-magnojet)
21. [Bico de Pulverização Magnojet Super Turbo com Indução de Ar ST-IA - Cartela com 10 unidades](https://www.drspulverizadores.com.br/bico-pulverizacao-magnojet-stia)
22. [MUG (10 unidades) - 015, 02, 025, 03, 035, 04, 05 Ponta jato plano com indução de ar - Magnojet - AgroTip](https://www.agrotip.com.br/pontas-de-pulverizacao/mug-015-02-025-03-035-04-05-ponta-jato-plano-com-inducao-de-ar-magnojet)
23. [AIXR11002VP (120 L/ha, 6 Bar, 11 km/h) TTI60 TURBO TEEJET ® INDUCTION](https://www.teejet.com/en-gb/-/media/dam/agricultural/europe/sales-material/product-market-bulletin/li-tj439-en-tti60-bulletin-hi-res.pdf)
24. [AD-IA/D - Ponta jato plano duplo com indução de ar - Kit 10 und - Magnojet - AgroTip](https://www.agrotip.com.br/pontas-de-pulverizacao/ad-iad-01-015-02-025-03-04-05-06-ponta-jato-plano-duplo-com-inducao-de-ar-magnojet)
25. [TXA ConeJet](https://www.teejet.com/spray-application-products/spray-product-type/spray-tips/txa-conejet)
26. [TeeJet Hollow cone-type nozzles](https://www.spritzenteile.de/Nozzles/Agricultural-Nozzles/Hollow-cone-type-nooles/teejet-hollow-cone-nozzle/TeeJet-ConeJet-TXA-ceramic.html?language=en)
27. [DJI Agras T50 drone technical specification datasheet](https://dronespec.dronedesk.io/dji-agras-t50)
28. [Iso 25358-2018](https://www.scribd.com/document/792199693/ISO-25358-2018)
29. [Nozzles & Droplets](https://sprayers101.com/articles/specialty-sprayers/nozzles-droplets/)
30. [Calibração do pulverizador de barras: passo a passo para acertar a vazão :: Maqsan Agro](https://maqsanagro.com.br/manejo/calibracao-do-pulverizador-de-barras-passo-a-passo-para-acertar-a-vazao/)
31. [InformaÃ§Ãµes TÃ©cnicas - TeeJet](https://www.yumpu.com/pt/document/view/35303047/informaaaues-taccnicas-teejet)
32. [Tecnologia de aplicação de defensivos](https://sistemasdeproducao.cnptia.embrapa.br/FontesHTML/Ameixa/AmeixaEuropeia/tecnologia.htm)
33. [Calibração Pulverizador de Barras](https://pagina.arbcas.pt/images/Fitofarmaceuticos/calibracao_pulverizador_barras.pdf)
34. [Stull's Wet-Bulb Temperature Formula](https://www.scribd.com/document/242292289/Wet-Bulb-From-Temp-Dry-and-Humid)
35. [Wet Bulb Temperature Calculator](https://calcmate.org/physics/wet-bulb)
36. [Wet Bulb Temperature Calculator: Stull Approximation - CalculatorHub](https://calculatorhub.com/tools/wet-bulb-temperature-calculator/)
37. [Wet-Bulb Temperature Calculator (Stull empirical formula)｜Calc](https://globalcalcs.com/en/science/wet-bulb-temperature/)
38. [Tarjeta hidrosensible - Delente](https://laboratoriosdelente.com.ar/wp2/tarjeta-hidrosensible/)
39. [Tecnologia de aplicação - Guy Carvalho](https://guycarvalho.com.br/noticia/cafe/tecnologia-de-aplicacao)
40. [Marco Antonio Ferreira Gomes1 Heloisa Ferreira Filizola2 Aldemir Chaim3](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/14239/1/comunicado38.pdf)
41. [A portable scanning system for evaluation of spray deposit distribution](https://www.ars.usda.gov/ARSUserFiles/50820500/Publications/Zhu_2010_DepositScan.pdf)
42. [Comparing three brands of water sensitive paper](https://www.syngenta.ca/agronomy/water-sensitive-paper)
43. [DropLeaf: a precision farming smartphone application for measuring pesticide spraying methods](https://arxiv.org/pdf/2009.00453)
44. [Plant protection treatments in Switzerland using unmanned aerial vehicles: regulatory framework and lessons learned](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12159360/)
45. <https://www.gov.br/agricultura/pt-br/assuntos/insumos-agropecuarios/aviacao-agricola/legislacao/portaria-mapa-298-de-22-09-2021.pdf>
46. [AEROAGRÍCOLA REMOTAMENTE PILOTADA (DRONES) - Sindag](https://sindag.org.br/aeroagricola-remotamente-pilotada-drones/)
47. [Aeroagrícola Remotamente Pilotada - SINDAG](https://sindag.org.br/aeroagricola-reomotamente-pilotada/)
48. [Direito Aeronáutico por Roberta Andreoli](https://www.radireitoaeronautico.com.br/)
49. [Legislação, Pilotagem e Aerolevantamento](https://www.gov.br/gestao/pt-br/assuntos/patrimonio-da-uniao/fiscalizacao/operacao-com-drones-na-gestao-do-patrimonio-da-uniao.pdf)
50. [INTEGRATED WEED MANAGEMENT](https://grdc.com.au/__data/assets/pdf_file/0036/369477/GrowNote-Durum-South-6-Weed-control.pdf)
51. [Bula Cetrix - Tecnomyl](https://www.agrolink.com.br/agrolinkfito/produto/cetrix_14241.html)
52. [ISSN 1517 - 5111 Dezembro, 2002 78 Tecnologia de Aplicação de Herbicidas](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/568534/1/doc78.pdf)
53. [STABILITY](http://www.lanteksa.co.za/downloads/When%20to%20Spray%20Pesticide.pdf)
54. [1 Manual de Tecnologia de Aplicação de Produtos Fitossanitários Manual de](http://www.lpv.esalq.usp.br/sites/default/files/Leitura%20-%20Manual%20Tecnologia%20de%20Aplicacao.pdf)
55. [AMINOPYRALID + 2,4-D 360 SL YONON](https://www.adapar.pr.gov.br/sites/adapar/arquivos_restritos/files/documento/2025-05/aminopyralid_24d_360_sl_.pdf)
56. [2,4-D](https://www.teejet.com/spray-application-products/spray-product-type/spray-tips/24d)
57. [TTI TURBO TEEJET INDUCTION FLAT SPRAY TIP #05-BROWN](https://www.agspray.com/spray-tips-nozzles-boom-components/nozzles-tips/ai-air-inducted-nozzles/pid9770/tti-turbo-teejet-induction-flat-spray-tip-05-brown/)
58. [Drones agrícolas no Brasil expõem novo gargalo no agro - Economic News Brasil](https://economicnewsbrasil.com.br/2026/10/02/drones-agricolas-no-brasil/)
