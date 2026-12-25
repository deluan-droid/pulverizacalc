/**
 * Ajuda por campo (botão "i" ao lado do rótulo). Texto nosso, PT e EN, num só lugar.
 * Cada campo explica: o que é, unidade, como medir no campo, exemplo com número e,
 * quando houver, faixa de referência com a fonte (ids de data/fontes.ts).
 * Regras do produto: nada de indicar produto ou dose; limiar é do usuário (Configurações);
 * faixa de referência é referência, não autorização.
 * Campos sem ajuda não existem: o teste src/test/ajuda-campos.test.tsx falha se surgir um.
 */
import { DEFAULT_LIMIARES, type LimiarKey } from './limiares';
import type { Language } from '../types/calculator';

export interface AjudaTexto {
  oQueE: string;
  unidade: string;
  comoMedir: string;
  exemplo: string;
  faixa?: string;
}
export interface AjudaCampo {
  pt: AjudaTexto;
  en: AjudaTexto;
  fontes?: string[];
}

type T5 = [oQueE: string, unidade: string, comoMedir: string, exemplo: string, faixa?: string];
const tx = ([oQueE, unidade, comoMedir, exemplo, faixa]: T5): AjudaTexto => ({ oQueE, unidade, comoMedir, exemplo, faixa });
const H = (pt: T5, en: T5, fontes?: string[]): AjudaCampo => ({ pt: tx(pt), en: tx(en), fontes });

/** Prefixo dos ids de ajuda dos limiares (Configurações): `${PREFIXO_LIMIAR}${LimiarKey}`. */
export const PREFIXO_LIMIAR = 'limiar.';

const SEM_FAIXA_PT = 'Sem faixa fixa: depende do equipamento e da bula.';
const SEM_FAIXA_EN = 'No fixed range: it depends on the equipment and the label.';

export const AJUDA_CAMPOS: Record<string, AjudaCampo> = {
  // ---------- Leitura de cartão por foto (estimativa por imagem, em validação) ----------
  fotoArquivo: H(
    ['Foto do papel hidrossensível já seco, que o app lê para estimar manchas, densidade e cobertura.', 'Arquivo de imagem', 'Fotografe o cartão de cima, em superfície plana, com luz uniforme e sem sombra nem reflexo. O cartão deve ocupar boa parte da foto.', 'Foto de celular de um cartão de 76 x 26 mm.', 'Fotos acima de 3000 px no lado maior são reduzidas, e o app mostra a resolução efetiva.'],
    ['Photo of the dried water-sensitive paper that the app reads to estimate stains, density and coverage.', 'Image file', 'Shoot the card from above, on a flat surface, with even light and no shadow or glare. The card should fill a good part of the photo.', 'Phone photo of a 76 x 26 mm card.', 'Photos above 3000 px on the long side are scaled down, and the app shows the effective resolution.'],
    ['F-TJ51A']
  ),
  fotoCantos: H(
    ['Os 4 pontos que marcam os cantos do cartão na foto. O app usa eles para endireitar o cartão antes de contar.', 'Posição na foto (px)', 'Arraste cada ponto até o canto do cartão, ou use Tab para trocar de canto e as setas para mover. Ordem: superior esquerdo, superior direito, inferior direito, inferior esquerdo.', 'Pontos sobre os 4 cantos do papel amarelo.', 'Cantos fora do cartão deslocam a escala e mudam a densidade.'],
    ['The 4 points that mark the card corners in the photo. The app uses them to straighten the card before counting.', 'Position in the photo (px)', 'Drag each point to the card corner, or use Tab to switch corner and the arrow keys to move. Order: top left, top right, bottom right, bottom left.', 'Points on the 4 corners of the yellow paper.', 'Corners off the card shift the scale and change the density.']
  ),
  fotoCartaoLargura: H(
    ['Largura real do cartão, medida entre os dois lados maiores. Define a escala em mm por pixel.', 'mm', 'Meça o cartão com régua, ou use o tamanho informado pelo fabricante do papel. Sem valor padrão: o campo vazio bloqueia a leitura.', '76 mm.', 'Cartões comuns têm cerca de 76 x 26 mm (confira o seu).'],
    ['Real card width, measured between the two longer sides. It sets the mm per pixel scale.', 'mm', 'Measure the card with a ruler, or use the size given by the paper maker. No default value: an empty field blocks the reading.', '76 mm.', 'Common cards are about 76 x 26 mm (check yours).'],
    ['F-TJ51A']
  ),
  fotoCartaoAltura: H(
    ['Altura real do cartão, medida entre os dois lados menores. Junto com a largura, define a escala.', 'mm', 'Meça o cartão com régua, ou use o tamanho informado pelo fabricante do papel. Sem valor padrão: o campo vazio bloqueia a leitura.', '26 mm.', 'Cartões comuns têm cerca de 76 x 26 mm (confira o seu).'],
    ['Real card height, measured between the two shorter sides. With the width, it sets the scale.', 'mm', 'Measure the card with a ruler, or use the size given by the paper maker. No default value: an empty field blocks the reading.', '26 mm.', 'Common cards are about 76 x 26 mm (check yours).'],
    ['F-TJ51A']
  ),
  fotoFatorEspalhamento: H(
    ['Quanto a gota se alarga ao bater no papel: diâmetro da mancha dividido pelo diâmetro da gota. Converte o tamanho da mancha em tamanho de gota.', 'Número sem unidade', 'Vem do fabricante do papel ou da literatura, e depende da calda e do papel. O app não assume valor: você informa. Se não souber, peça ao fabricante ou use um valor de ensaio seu.', '2,0 significa mancha com o dobro do diâmetro da gota.', 'Entre 0,8 e 4. Fora disso o app bloqueia.'],
    ['How much the droplet widens on hitting the paper: stain diameter divided by droplet diameter. It turns stain size into droplet size.', 'Number, no unit', 'It comes from the paper maker or from the literature, and depends on the spray mix and the paper. The app does not assume a value: you enter it. If unsure, ask the maker or use a value from your own test.', '2.0 means a stain twice the droplet diameter.', 'Between 0.8 and 4. Outside that the app blocks.'],
    ['F-TJ51A', 'F-SYNGCA']
  ),
  fotoLimiarAuto: H(
    ['Escolha automática do ponto a partir do qual um pixel conta como mancha, comparando as manchas azuis com o fundo amarelo do papel.', 'Opção (ligada ou desligada)', 'Deixe ligada na primeira leitura. Desligue só se a máscara pegar fundo como mancha ou deixar manchas de fora.', 'Ligada.']
    ,
    ['Automatic choice of the point from which a pixel counts as a stain, comparing the blue stains with the yellow paper background.', 'Option (on or off)', 'Keep it on for the first reading. Turn it off only if the mask takes background as stain or leaves stains out.', 'On.']
  ),
  fotoLimiar: H(
    ['Limiar manual: quanto o azul de um pixel precisa passar do fundo local do papel para contar como mancha. Valor maior marca menos área.', 'Níveis de cor (0 a 255), acima do fundo local', 'Mova o controle e veja a máscara: as manchas devem cobrir só o azul, sem pegar o fundo.', '120.', 'De 5 a 255.'],
    ['Manual threshold: how far a pixel blue must rise above the local paper background to count as a stain. A higher value marks less area.', 'Colour levels (0 to 255), above the local background', 'Move the slider and watch the mask: the stains should cover only the blue, without taking the background.', '120.', 'From 5 to 255.']
  ),
  fotoManchaMinima: H(
    ['Menor área, em pixels, que ainda conta como mancha. Menor que isso é ruído e é descartado.', 'px (pixels)', 'O padrão do motor é 9 px (3 x 3). Aumente se a máscara contar poeira e pontos da câmera como mancha.', '9 px.', 'Número inteiro a partir de 1.'],
    ['Smallest area, in pixels, that still counts as a stain. Smaller than that is noise and is dropped.', 'px (pixels)', 'The engine default is 9 px (3 x 3). Raise it if the mask counts dust and camera specks as stains.', '9 px.', 'Integer from 1.']
  ),
  fotoCartaoDestino: H(
    ['Cartão da tabela de amostras que vai receber os valores lidos na foto (contagem, área, cobertura e DMV).', 'Lista', 'Escolha o cartão e clique em Usar estes valores. Nada é gravado antes do clique, e o cartão fica marcado com origem foto.', 'Cartão 1.'],
    ['Card in the samples table that will receive the values read from the photo (count, area, coverage and DMV).', 'List', 'Pick the card and click Use these values. Nothing is written before the click, and the card is marked with photo origin.', 'Card 1.']
  ),
  // ---------- Contexto compartilhado ----------
  cropType: H(
    ['Cultura da área onde a aplicação acontece. Serve para identificar o registro e o relatório.', 'Lista', 'Escolha a cultura do talhão. Se não estiver na lista, escolha Outra e digite o nome.', 'Soja, milho, algodão.'],
    ['Crop in the field where the application happens. It labels the record and the report.', 'List', 'Pick the field crop. If it is not listed, choose Other and type the name.', 'Soybean, corn, cotton.']
  ),
  customCrop: H(
    ['Nome da cultura quando ela não está na lista.', 'Texto', 'Digite o nome como você usa no talhão.', 'Cana-de-açúcar.'],
    ['Crop name when it is not in the list.', 'Text', 'Type the name as you use it for the field.', 'Sugarcane.']
  ),
  fieldPlotId: H(
    ['Identificação do talhão ou da área, só para o seu controle.', 'Texto', 'Use o código ou o nome que já consta no seu mapa ou caderno de campo.', 'Talhão 04.'],
    ['Field or plot identification, for your own tracking only.', 'Text', 'Use the code or name already on your map or field notebook.', 'Plot 04.']
  ),
  estadio: H(
    ['Estádio da cultura no dia da aplicação, anotado por você.', 'Texto (até 60 caracteres)', 'Observe a lavoura e anote o estádio na escala que você usa.', 'V4.'],
    ['Crop stage on the application day, noted by you.', 'Text (up to 60 characters)', 'Inspect the crop and note the stage on the scale you use.', 'V4.']
  ),
  alvo: H(
    ['Alvo da aplicação (por exemplo planta daninha, praga ou doença). O app só registra; não escolhe produto.', 'Lista', 'Escolha o alvo conforme o seu planejamento.', 'Planta daninha.'],
    ['Application target (for example weed, pest or disease). The app only records it; it does not pick a product.', 'List', 'Pick the target according to your plan.', 'Weed.']
  ),
  tipoProduto: H(
    ['Tipo de produto informado por você (por exemplo herbicida de contato). Define qual faixa de densidade de gotas do papel é comparada.', 'Lista', 'Veja o tipo na bula ou no receituário e escolha o mesmo aqui. O app não indica produto.', 'Fungicida de contato.', 'As faixas de gotas por tipo estão em Configurações, grupo Papel Hidrossensível.'],
    ['Product type entered by you (for example contact herbicide). It sets which droplet density range the paper is compared with.', 'List', 'Check the type on the label or prescription and pick the same one here. The app does not suggest products.', 'Contact fungicide.', 'The droplet ranges per type are in Settings, group Water-Sensitive Paper.'],
    ['F-EMB477', 'F-EMB38']
  ),
  cropRowSpacing: H(
    ['Distância entre as linhas de plantio. Não é o espaçamento entre bicos.', 'm', 'Meça com trena entre duas linhas vizinhas, de centro a centro.', '0,45 m.', 'Depende da cultura e do sistema de plantio.'],
    ['Distance between planting rows. It is not the nozzle spacing.', 'm', 'Measure with a tape between two neighbouring rows, center to center.', '0.45 m.', 'It depends on the crop and planting system.']
  ),
  boomHeight: H(
    ['Altura da barra acima do alvo (topo da planta ou solo).', 'm', 'Com a barra na posição de trabalho, meça com trena do bico até o topo da cultura.', '0,50 m.', 'A altura mínima depende do ângulo do leque e do espaçamento: veja o painel Altura na calibração.'],
    ['Boom height above the target (crop top or soil).', 'm', 'With the boom in working position, measure with a tape from the nozzle to the crop top.', '0.50 m.', 'The minimum height depends on fan angle and spacing: see the Height panel in calibration.'],
    ['F-TJINFO']
  ),
  plantHeight: H(
    ['Altura da planta ou do dossel. O app calcula a altura da barra em relação ao solo com ela.', 'm', 'Meça com trena do solo até o topo da planta em alguns pontos e use um valor representativo.', '0,40 m.'],
    ['Plant or canopy height. The app uses it to get the boom height above the ground.', 'm', 'Measure from the ground to the plant top at a few points and use a representative value.', '0.40 m.']
  ),
  operador: H(
    ['Nome de quem opera o equipamento, para o registro.', 'Texto', 'Digite o nome do operador.', 'João Silva.'],
    ['Name of the person operating the equipment, for the record.', 'Text', 'Type the operator name.', 'John Smith.']
  ),
  responsavelTecnico: H(
    ['Nome do responsável técnico, para o registro e o relatório.', 'Texto', 'Digite o nome como consta no seu receituário ou contrato.', 'Maria Souza.'],
    ['Name of the technical lead, for the record and report.', 'Text', 'Type the name as it appears on your prescription or contract.', 'Mary Jones.']
  ),
  sprayerEquipment: H(
    ['Tipo de pulverizador: autopropelido ou montado no trator. Muda o desenho do croqui.', 'Lista', 'Escolha o tipo do seu equipamento.', 'Autopropelido.'],
    ['Sprayer type: self-propelled or tractor mounted. It changes the sketch drawing.', 'List', 'Pick your equipment type.', 'Self-propelled.']
  ),
  boomWidth: H(
    ['Largura total da barra de pulverização, de ponta a ponta.', 'm', 'Meça com trena a distância entre o primeiro e o último bico e some o meio espaçamento de cada lado, ou use o dado do fabricante.', '24 m.', SEM_FAIXA_PT],
    ['Total spray boom width, tip to tip.', 'm', 'Measure the distance between the first and last nozzle and add half a spacing on each side, or use the manufacturer data.', '24 m.', SEM_FAIXA_EN]
  ),
  sprayerModel: H(
    ['Marca e modelo do pulverizador, só para registro.', 'Texto', 'Copie da placa ou do manual.', 'Pulverizador X 3000.'],
    ['Sprayer make and model, for the record only.', 'Text', 'Copy it from the plate or manual.', 'Sprayer X 3000.']
  ),
  tireSpec: H(
    ['Medida do pneu, como está gravada na lateral. Ao escolher, a largura nominal é preenchida sozinha.', 'Texto', 'Leia na lateral do pneu e escolha na lista. Se não estiver lá, use "Outra medida".', '380/90 R46 (380 mm) ou 18.4-38 (18,4 polegadas).'],
    ['Tire size as marked on the sidewall. Picking one fills in the nominal width.', 'Text', 'Read it on the sidewall and pick it from the list. If it is not there, use "Other size".', '380/90 R46 (380 mm) or 18.4-38 (18.4 inches).']
  ),
  tireWidth: H(
    ['Largura do pneu que passa entre as linhas. Vem preenchida com a nominal da medida; troque pela medida real.', 'm ou cm (escolha ao lado)', 'Meça com trena o pneu carregado, no ponto mais largo. A real varia alguns centímetros com aro, pressão e marca.', '0,38 m ou 38 cm.'],
    ['Width of the tire that runs between rows. Prefilled with the nominal width of the size; replace it with the real one.', 'm or cm (pick beside it)', 'Measure the loaded tire at its widest point. The real width changes a few centimeters with rim, pressure and brand.', '0.38 m or 38 cm.']
  ),
  frontTireSpec: H(
    ['Medida do pneu dianteiro do trator. Ao escolher, a largura nominal é preenchida sozinha.', 'Texto', 'Leia na lateral do pneu dianteiro e escolha na lista.', '14.9-24.'],
    ['Front tire size of the tractor. Picking one fills in the nominal width.', 'Text', 'Read it on the front tire sidewall and pick it from the list.', '14.9-24.']
  ),
  frontTireWidth: H(
    ['Largura do pneu dianteiro do trator, na mesma unidade do traseiro.', 'm ou cm (a mesma do traseiro)', 'Meça com trena o pneu dianteiro carregado, no ponto mais largo.', '0,378 m.'],
    ['Front tire width of the tractor, in the same unit as the rear one.', 'm or cm (same as the rear)', 'Measure the loaded front tire at its widest point.', '0.378 m.']
  ),
  frontTrackWidth: H(
    ['Bitola dianteira: distância entre o centro dos dois pneus da frente. Em branco, o eixo dianteiro não é avaliado.', 'm', 'Meça de centro a centro dos pneus dianteiros, com trena.', '2,40 m.'],
    ['Front track width: distance between the centers of the two front tires. If blank, the front axle is not evaluated.', 'm', 'Measure center to center of the front tires with a tape.', '2.40 m.']
  ),
  trackWidth: H(
    ['Bitola: distância entre o centro dos pneus de um mesmo eixo.', 'm', 'Meça de centro a centro dos pneus do mesmo eixo, com trena.', '2,00 m.', 'Costuma ser múltiplo do espaçamento entre linhas para o pneu passar na entrelinha.'],
    ['Track width: distance between the centers of the tires on the same axle.', 'm', 'Measure center to center of the tires on the same axle with a tape.', '2.00 m.', 'It is usually a multiple of the row spacing so the tire runs between rows.']
  ),
  groundClearance: H(
    ['Vão livre: altura entre o solo e a parte mais baixa do equipamento.', 'm', 'Meça com trena do solo até o ponto mais baixo do chassi, com o equipamento parado em solo plano.', '1,80 m.'],
    ['Ground clearance: height between the ground and the lowest part of the equipment.', 'm', 'Measure from the ground to the lowest chassis point with the equipment parked on flat ground.', '1.80 m.']
  ),

  // ---------- Calibração ----------
  nozzleFlow: H(
    ['Vazão de um bico na pressão de trabalho. Com ela o app calcula o volume aplicado por hectare.', 'L/min', 'Coloque um recipiente graduado sob o bico, cronometre 1 minuto e leia o volume (em mL, divida por 1000). Confira também a aba Coleta.', '0,52 L/min (520 mL em 1 min).', 'Bico ISO 02 vaza 0,8 L/min a 3 bar, com tolerância de ±5 %.'],
    ['Flow of one nozzle at working pressure. The app uses it to get the applied volume per hectare.', 'L/min', 'Place a graduated container under the nozzle, time 1 minute and read the volume (in mL, divide by 1000). Also check the Collection tab.', '0.52 L/min (520 mL in 1 min).', 'An ISO 02 nozzle delivers 0.8 L/min at 3 bar, within ±5 %.'],
    ['F-ISO10625', 'F-TJ51A']
  ),
  speed: H(
    ['Velocidade de deslocamento durante a aplicação.', 'km/h', 'Marque uma pista de distância conhecida e cronometre (aba Velocidade da calibração) ou leia no GPS, mantendo a mesma marcha e rotação da aplicação.', '8,0 km/h (100 m em 45 s).', 'O limite de aviso de velocidade é seu, em Configurações.'],
    ['Travel speed during the application.', 'km/h', 'Mark a track of known length and time it (Speed tab of calibration) or read the GPS, keeping the same gear and engine speed used when spraying.', '8.0 km/h (100 m in 45 s).', 'The speed warning limit is yours, in Settings.'],
    ['F-TJ51A']
  ),
  nozzleSpacing: H(
    ['Distância entre dois bicos vizinhos na barra.', 'm', 'Meça com trena de centro a centro de dois bicos vizinhos.', '0,50 m.', 'Muitas barras usam 0,50 m; confira o seu equipamento.'],
    ['Distance between two neighbouring nozzles on the boom.', 'm', 'Measure center to center of two neighbouring nozzles with a tape.', '0.50 m.', 'Many booms use 0.50 m; check your equipment.'],
    ['F-TJ51A']
  ),
  targetVolume: H(
    ['Volume de calda por hectare que você pretende aplicar. O app compara com o volume real e não sugere o valor.', 'L/ha', 'Use o volume do seu planejamento ou da bula do produto que você escolheu.', '150 L/ha.', 'Veja volumes usuais por tipo de aplicação na fonte.'],
    ['Spray volume per hectare you intend to apply. The app compares it with the actual volume and does not suggest a value.', 'L/ha', 'Use the volume from your plan or from the label of the product you chose.', '150 L/ha.', 'See usual volumes per application type in the source.'],
    ['F-EMB477']
  ),

  // ---------- Velocidade e capacidade ----------
  distance: H(
    ['Distância percorrida na pista de teste.', 'm', 'Marque a pista com estacas e meça com trena ou roda de medição.', '100 m.'],
    ['Distance travelled on the test track.', 'm', 'Mark the track with stakes and measure with a tape or measuring wheel.', '100 m.']
  ),
  timeSec: H(
    ['Tempo gasto para percorrer a distância da pista.', 's', 'Cronometre da passagem da frente do equipamento na primeira estaca até a segunda. Use o cronômetro do app ou o do celular.', '45 s para 100 m.'],
    ['Time taken to travel the track distance.', 's', 'Time from the front of the equipment passing the first stake to the second. Use the app stopwatch or your phone.', '45 s for 100 m.']
  ),
  timeSecRep2: H(
    ['Segunda repetição do tempo na mesma pista (opcional). O app usa a média das repetições.', 's', 'Repita a passada no sentido contrário ou no mesmo e cronometre de novo.', '46 s.'],
    ['Second timing on the same track (optional). The app uses the mean of the repetitions.', 's', 'Repeat the pass in the opposite or same direction and time it again.', '46 s.']
  ),
  timeSecRep3: H(
    ['Terceira repetição do tempo na mesma pista (opcional).', 's', 'Repita a passada e cronometre de novo.', '44 s.'],
    ['Third timing on the same track (optional).', 's', 'Repeat the pass and time it again.', '44 s.']
  ),
  fieldEfficiency: H(
    ['Parcela do tempo em que o equipamento realmente aplica, descontando manobras, paradas e deslocamentos.', '%', 'Divida a área realmente aplicada pela área teórica da jornada, ou use o histórico do seu equipamento.', '70 %.', 'O aviso de eficiência baixa usa o limiar definido em Configurações.'],
    ['Share of time the equipment actually sprays, discounting turns, stops and transport.', '%', 'Divide the area actually sprayed by the theoretical area of the shift, or use your equipment history.', '70 %.', 'The low efficiency warning uses the threshold set in Settings.']
  ),
  maxMachineSpeed: H(
    ['Velocidade máxima de trabalho da máquina, informada por você. O app só compara a velocidade medida com ela.', 'km/h', 'Veja no manual do equipamento ou na sua experiência de campo.', '25 km/h.', SEM_FAIXA_PT],
    ['Maximum working speed of the machine, entered by you. The app only compares the measured speed with it.', 'km/h', 'Check the equipment manual or your field experience.', '25 km/h.', SEM_FAIXA_EN]
  ),
  collectionTimeSec: H(
    ['Tempo de coleta de cada bico no teste de vazão.', 's', 'Use o mesmo tempo para todos os bicos e cronometre com precisão (30 ou 60 s são comuns).', '60 s.'],
    ['Collection time for each nozzle in the flow test.', 's', 'Use the same time for all nozzles and time it accurately (30 or 60 s are common).', '60 s.'],
    ['F-IDR']
  ),
  collectedVolume: H(
    ['Volume coletado de um bico no tempo de coleta. Cada linha da tabela é um bico.', 'mL', 'Colete o jato do bico em recipiente graduado durante o tempo definido e leia o volume. Meça pelo menos 2 bicos por seção da barra.', '600 mL em 60 s.', 'O app compara cada bico com a média e com os limites da coleta definidos em Configurações.'],
    ['Volume collected from one nozzle in the collection time. Each table row is a nozzle.', 'mL', 'Collect the nozzle jet in a graduated container during the set time and read the volume. Measure at least 2 nozzles per boom section.', '600 mL in 60 s.', 'The app compares each nozzle with the mean and with the collection limits set in Settings.'],
    ['F-IDR', 'F-ESALQ']
  ),
  directedMode: H(
    ['Aplicação dirigida na linha: vários bicos por linha da cultura. Muda o espaçamento efetivo usado no cálculo.', 'Marcar ou desmarcar', 'Marque se a sua barra aplica sobre a linha com mais de um bico por linha.', 'Linha de 0,45 m com 3 bicos.'],
    ['Directed row application: several nozzles per crop row. It changes the effective spacing used in the calculation.', 'Check or uncheck', 'Check it if your boom sprays over the row with more than one nozzle per row.', '0.45 m row with 3 nozzles.'],
    ['F-TJ51A']
  ),
  nozzlesPerRow: H(
    ['Número de bicos sobre cada linha da cultura na aplicação dirigida.', 'bicos', 'Conte os bicos que atendem uma mesma linha.', '3 bicos.'],
    ['Number of nozzles over each crop row in directed application.', 'nozzles', 'Count the nozzles serving the same row.', '3 nozzles.'],
    ['F-TJ51A']
  ),

  // ---------- Bicos e pressão ----------
  nominalNozzleFlow: H(
    ['Vazão nominal do bico na pressão de referência, conforme catálogo ou código ISO.', 'L/min', 'Leia no catálogo do fabricante ou escolha o código ISO acima: o app preenche a vazão a 3 bar.', '1,20 L/min (ISO 03 a 3 bar).', 'Cada cor ISO tem uma vazão nominal a 3 bar.'],
    ['Nominal nozzle flow at the reference pressure, from the catalog or ISO code.', 'L/min', 'Read it in the manufacturer catalog or pick the ISO code above: the app fills the flow at 3 bar.', '1.20 L/min (ISO 03 at 3 bar).', 'Each ISO colour has a nominal flow at 3 bar.'],
    ['F-ISO10625']
  ),
  referencePressure: H(
    ['Pressão a que a vazão nominal se refere.', 'bar', 'Leia no catálogo do bico. Para códigos ISO, a referência é 3 bar (300 kPa).', '3,0 bar.', 'ISO 10625 usa 300 kPa (3 bar).'],
    ['Pressure the nominal flow refers to.', 'bar', 'Read it in the nozzle catalog. For ISO codes the reference is 3 bar (300 kPa).', '3.0 bar.', 'ISO 10625 uses 300 kPa (3 bar).'],
    ['F-ISO10625']
  ),
  workingPressure: H(
    ['Pressão que o manômetro mostra na barra durante o trabalho.', 'bar', 'Leia o manômetro da barra com o equipamento pulverizando, na rotação de trabalho.', '3,5 bar.', 'Cada bico tem a sua faixa de pressão no catálogo do fabricante.'],
    ['Pressure the gauge shows at the boom while working.', 'bar', 'Read the boom gauge while spraying, at working engine speed.', '3.5 bar.', 'Each nozzle has its pressure range in the manufacturer catalog.'],
    ['F-TJ245']
  ),
  measuredNozzleFlow: H(
    ['Vazão medida de um bico em uso, para comparar com a vazão esperada na pressão de trabalho (desgaste ou entupimento).', 'L/min', 'Colete o jato por tempo conhecido na pressão de trabalho, em recipiente graduado, e converta para L/min.', '1,14 L/min.', 'A tolerância de desvio é definida em Configurações.'],
    ['Measured flow of a nozzle in use, to compare with the expected flow at working pressure (wear or clogging).', 'L/min', 'Collect the jet for a known time at working pressure in a graduated container and convert to L/min.', '1.14 L/min.', 'The deviation tolerance is set in Settings.'],
    ['F-IDR', 'F-ISO10625']
  ),
  nozzleType: H(
    ['Família do bico (leque, cone, indução de ar e outras). Filtra a lista de bicos compatíveis.', 'Lista', 'Veja no corpo do bico ou no catálogo.', 'Leque plano.'],
    ['Nozzle family (flat fan, cone, air induction and others). It filters the list of compatible nozzles.', 'List', 'Check the nozzle body or catalog.', 'Flat fan.'],
    ['F-NDSU']
  ),
  fanAngle: H(
    ['Ângulo do leque do bico. Define a altura mínima da barra para a sobreposição dos jatos.', 'graus', 'Leia o ângulo no código do bico (por exemplo 110 em 11002).', '110 graus.', 'Valores comuns: 65, 80, 110 e 120.'],
    ['Fan angle of the nozzle. It sets the minimum boom height for jet overlap.', 'degrees', 'Read the angle in the nozzle code (for example 110 in 11002).', '110 degrees.', 'Common values: 65, 80, 110 and 120.'],
    ['F-TJINFO']
  ),
  nozzleIsoCode: H(
    ['Cor ISO do bico, que indica a vazão nominal a 3 bar.', 'Cor / código ISO', 'Veja a cor do bico ou do seu corpo e escolha a mesma cor. Personalizada deixa você digitar a vazão.', 'Azul (ISO 03).'],
    ['ISO colour of the nozzle, which indicates the nominal flow at 3 bar.', 'ISO colour / code', 'Check the nozzle colour or body and pick the same colour. Custom lets you type the flow.', 'Blue (ISO 03).'],
    ['F-ISO10625']
  ),
  filterMesh: H(
    ['Malha do filtro do bico, em mesh. Informação de registro e de conferência do entupimento.', 'mesh', 'Leia a malha marcada no filtro ou na peça.', '50 mesh.'],
    ['Nozzle strainer mesh in mesh. Record information and a clogging check aid.', 'mesh', 'Read the mesh marked on the strainer or part.', '50 mesh.']
  ),
  desiredClass: H(
    ['Classe de gota que você quer na lista de bicos compatíveis (por exemplo Média). O app filtra e mostra o que o fabricante publica.', 'Lista', 'Escolha a classe do seu planejamento. Sem preferência, deixe Qualquer classe.', 'Grossa.'],
    ['Droplet class you want in the compatible nozzle list (for example Medium). The app filters and shows what the manufacturer publishes.', 'List', 'Pick the class from your plan. With no preference, leave Any class.', 'Coarse.'],
    ['F-S5723']
  ),
  bicoAtual: H(
    ['Bico que você já tem no equipamento, para avaliar vazão e taxa com a pressão, velocidade e espaçamento que você usa.', 'Lista', 'Escolha o fabricante e o modelo do seu bico. Se não estiver, cadastre na aba Meus bicos.', 'TeeJet AIXR 11002.'],
    ['Nozzle you already have on the equipment, to assess flow and rate with the pressure, speed and spacing you use.', 'List', 'Pick the manufacturer and model of your nozzle. If missing, add it in the My nozzles tab.', 'TeeJet AIXR 11002.']
  ),
  pressaoAtual: H(
    ['Pressão de trabalho com o bico que você já tem.', 'bar', 'Leia no manômetro da barra com o equipamento pulverizando.', '3,0 bar.'],
    ['Working pressure with the nozzle you already have.', 'bar', 'Read the boom gauge while spraying.', '3.0 bar.']
  ),
  velocidadeAtual: H(
    ['Velocidade de trabalho com o bico que você já tem.', 'km/h', 'Cronometre uma pista de distância conhecida ou leia no GPS.', '8 km/h.'],
    ['Working speed with the nozzle you already have.', 'km/h', 'Time a track of known length or read the GPS.', '8 km/h.']
  ),
  espacamentoAtual: H(
    ['Espaçamento entre bicos da sua barra.', 'm', 'Meça com trena de centro a centro de bicos vizinhos.', '0,50 m.'],
    ['Nozzle spacing on your boom.', 'm', 'Measure center to center of neighbouring nozzles with a tape.', '0.50 m.']
  ),
  taxaAlvoAtual: H(
    ['Taxa de aplicação que você pretende atingir, para o app comparar com a taxa resultante.', 'L/ha', 'Use o volume do seu planejamento.', '150 L/ha.'],
    ['Application rate you intend to reach, so the app can compare it with the resulting rate.', 'L/ha', 'Use the volume from your plan.', '150 L/ha.']
  ),
  nozzleFab: H(
    ['Fabricante do bico que você está cadastrando.', 'Texto', 'Leia no corpo do bico ou na embalagem.', 'TeeJet.'],
    ['Manufacturer of the nozzle you are adding.', 'Text', 'Read it on the nozzle body or package.', 'TeeJet.']
  ),
  nozzleModelo: H(
    ['Modelo ou código do bico que você está cadastrando.', 'Texto', 'Leia no corpo do bico ou no catálogo.', 'AIXR 11002.'],
    ['Model or code of the nozzle you are adding.', 'Text', 'Read it on the nozzle body or catalog.', 'AIXR 11002.']
  ),
  nozzleFamilia: H(
    ['Família do bico que você está cadastrando.', 'Lista', 'Escolha a família que consta no catálogo do fabricante.', 'Indução de ar.'],
    ['Family of the nozzle you are adding.', 'List', 'Pick the family listed in the manufacturer catalog.', 'Air induction.']
  ),
  nozzleAngulo: H(
    ['Ângulo do leque do bico que você está cadastrando.', 'graus', 'Leia no catálogo ou no código do bico.', '110.'],
    ['Fan angle of the nozzle you are adding.', 'degrees', 'Read it in the catalog or nozzle code.', '110.']
  ),
  nozzleQRef: H(
    ['Vazão do bico na pressão de referência (qRef).', 'L/min', 'Leia no catálogo do fabricante, na linha da pressão de referência.', '0,80 L/min.'],
    ['Nozzle flow at the reference pressure (qRef).', 'L/min', 'Read it in the manufacturer catalog, on the reference pressure row.', '0.80 L/min.']
  ),
  nozzlePRef: H(
    ['Pressão de referência da vazão cadastrada (PRef).', 'bar', 'Leia no catálogo; para ISO é 3 bar.', '3,0 bar.', 'ISO 10625 usa 300 kPa (3 bar).'],
    ['Reference pressure of the entered flow (PRef).', 'bar', 'Read it in the catalog; for ISO it is 3 bar.', '3.0 bar.', 'ISO 10625 uses 300 kPa (3 bar).'],
    ['F-ISO10625']
  ),
  nozzlePMin: H(
    ['Menor pressão de trabalho que o fabricante publica para o bico (Pmin).', 'bar', 'Leia a faixa de pressão no catálogo do fabricante.', '1,5 bar.'],
    ['Lowest working pressure the manufacturer publishes for the nozzle (Pmin).', 'bar', 'Read the pressure range in the manufacturer catalog.', '1.5 bar.'],
    ['F-TJ245']
  ),
  nozzlePMax: H(
    ['Maior pressão de trabalho que o fabricante publica para o bico (Pmax).', 'bar', 'Leia a faixa de pressão no catálogo do fabricante.', '6,0 bar.'],
    ['Highest working pressure the manufacturer publishes for the nozzle (Pmax).', 'bar', 'Read the pressure range in the manufacturer catalog.', '6.0 bar.'],
    ['F-TJ245']
  ),
  nozzleCurvaP: H(
    ['Pressão de um ponto da curva pressão x classe de gota do bico. Só preencha com dado do fabricante.', 'bar', 'Copie da tabela de classe de gota do catálogo.', '3,0 bar.'],
    ['Pressure of a point on the nozzle pressure x droplet class curve. Fill only with manufacturer data.', 'bar', 'Copy from the droplet class table in the catalog.', '3.0 bar.'],
    ['F-S5723']
  ),
  nozzleCurvaClasse: H(
    ['Classe de gota publicada para aquela pressão (por exemplo M, C, VC).', 'Lista', 'Copie da tabela de classe de gota do catálogo.', 'C (grossa).'],
    ['Droplet class published for that pressure (for example M, C, VC).', 'List', 'Copy from the droplet class table in the catalog.', 'C (coarse).'],
    ['F-S5723']
  ),

  // ---------- Calda e tanque ----------
  productDose: H(
    ['Dose do produto informada por você, de acordo com a bula e o receituário. O app não indica produto nem dose.', 'Conforme a unidade ao lado (L/ha, kg/ha, mL/ha ou g/ha)', 'Copie da bula ou do receituário que você seguirá.', '2,5 L/ha.'],
    ['Product dose entered by you, according to the label and prescription. The app does not suggest products or doses.', 'As per the unit beside it (L/ha, kg/ha, mL/ha or g/ha)', 'Copy it from the label or prescription you will follow.', '2.5 L/ha.']
  ),
  sprayVolume: H(
    ['Volume de calda por hectare usado na aplicação.', 'L/ha', 'Use o volume definido na calibração ou o do seu planejamento. O botão de sincronização copia o volume-alvo da calibração.', '150 L/ha.', 'Veja volumes usuais por tipo de aplicação na fonte.'],
    ['Spray volume per hectare used in the application.', 'L/ha', 'Use the volume set in calibration or from your plan. The sync button copies the calibration target volume.', '150 L/ha.', 'See usual volumes per application type in the source.'],
    ['F-EMB477']
  ),
  area: H(
    ['Área que será aplicada.', 'ha', 'Use a área do talhão medida em mapa, GPS ou documento da propriedade.', '100 ha.'],
    ['Area that will be sprayed.', 'ha', 'Use the field area measured on a map, GPS or the farm document.', '100 ha.']
  ),
  tankCapacity: H(
    ['Capacidade do tanque do pulverizador.', 'L', 'Leia na placa ou manual do equipamento.', '2000 L.'],
    ['Sprayer tank capacity.', 'L', 'Read it on the plate or equipment manual.', '2000 L.']
  ),
  usableTankPct: H(
    ['Parcela do tanque que você realmente enche, deixando espaço para agitação e espuma.', '%', 'Use o hábito da sua operação: nível máximo de enchimento dividido pela capacidade.', '90 %.', 'O app aceita de 50 a 100 %.'],
    ['Share of the tank you actually fill, leaving room for agitation and foam.', '%', 'Use your operation habit: maximum fill level divided by capacity.', '90 %.', 'The app accepts 50 to 100 %.']
  ),
  caldaProdutoNome: H(
    ['Nome do produto na calda, como você quer ver no relatório.', 'Texto', 'Digite o nome comercial ou o apelido que você usa.', 'Produto 1.'],
    ['Product name in the tank mix, as you want it in the report.', 'Text', 'Type the trade name or nickname you use.', 'Product 1.']
  ),
  caldaProdutoDose: H(
    ['Dose do produto, informada por você. O primeiro produto usa a dose da entrada principal.', 'Conforme a unidade ao lado', 'Copie da bula ou do receituário. O app não indica produto nem dose.', '1,0 L/ha.'],
    ['Product dose entered by you. The first product uses the dose of the main input.', 'As per the unit beside it', 'Copy it from the label or prescription. The app does not suggest products or doses.', '1.0 L/ha.']
  ),

  // ---------- Clima e Delta T ----------
  temperature: H(
    ['Temperatura do ar no momento e local da aplicação.', '°C', 'Meça à sombra, à altura da cultura, com termo-higrômetro, a 1,5 m do solo.', '26 °C.', 'O limite de temperatura é seu, em Configurações (grupo Clima).'],
    ['Air temperature at the time and place of the application.', '°C', 'Measure in the shade, at crop height, with a thermo-hygrometer, 1.5 m above ground.', '26 °C.', 'The temperature limit is yours, in Settings (Weather group).'],
    ['F-EMB477']
  ),
  humidity: H(
    ['Umidade relativa do ar. Com a temperatura, dá o Delta T.', '%', 'Leia no termo-higrômetro no mesmo ponto e hora da temperatura.', '58 %.', 'O limite de umidade é seu, em Configurações (grupo Clima).'],
    ['Relative air humidity. With temperature, it gives Delta T.', '%', 'Read the thermo-hygrometer at the same point and time as the temperature.', '58 %.', 'The humidity limit is yours, in Settings (Weather group).'],
    ['F-EMB477', 'F-EMB78']
  ),
  windSpeed: H(
    ['Velocidade do vento no momento da aplicação.', 'km/h (o app mostra também em m/s)', 'Meça com anemômetro à altura da cultura, durante alguns minutos, e use a média.', '6,5 km/h (1,8 m/s).', 'Os limites de vento são seus, em Configurações (grupo Clima).'],
    ['Wind speed at the time of application.', 'km/h (the app also shows m/s)', 'Measure with an anemometer at crop height for a few minutes and use the mean.', '6.5 km/h (1.8 m/s).', 'The wind limits are yours, in Settings (Weather group).'],
    ['F-EMB477', 'F-GRDC']
  ),
  altitude: H(
    ['Altitude do local acima do nível do mar. Ajusta a pressão atmosférica usada no cálculo do Delta T.', 'm', 'Leia no GPS, em mapa ou no documento da propriedade.', '500 m.', 'O app aceita de 0 a 3000 m.'],
    ['Site altitude above sea level. It adjusts the atmospheric pressure used in the Delta T calculation.', 'm', 'Read it from the GPS, a map or the farm document.', '500 m.', 'The app accepts 0 to 3000 m.'],
    ['F-FAO56']
  ),
  windDirection: H(
    ['Direção de onde o vento sopra. Serve para o registro e para a pergunta sobre área sensível.', 'Pontos cardeais', 'Observe uma fita ou bandeira e anote de onde o vento vem.', 'NE.'],
    ['Direction the wind blows from. For the record and the sensitive area question.', 'Compass points', 'Watch a ribbon or flag and note where the wind comes from.', 'NE.']
  ),
  dayPeriod: H(
    ['Período do dia da aplicação. Madrugada e noite chamam atenção para ar parado e inversão térmica.', 'Lista', 'Escolha o período em que a aplicação acontece.', 'Manhã.'],
    ['Time of day of the application. Pre-dawn and night draw attention to still air and thermal inversion.', 'List', 'Pick the period when the application happens.', 'Morning.'],
    ['F-GRDC']
  ),
  rainForecastHours: H(
    ['Horas até a chuva prevista (opcional). O app compara com a carência de chuva da bula, se você informar.', 'h', 'Veja na previsão do tempo que você usa.', '6 h.'],
    ['Hours until forecast rain (optional). The app compares it with the label rain-free period, if you enter it.', 'h', 'Check the weather forecast you use.', '6 h.']
  ),
  rainFreeLabelHours: H(
    ['Horas sem chuva exigidas pela bula depois da aplicação (opcional).', 'h', 'Copie da bula do produto que você usa.', '4 h.'],
    ['Rain-free hours required by the label after application (optional).', 'h', 'Copy it from the label of the product you use.', '4 h.']
  ),
  windTowardSensitiveArea: H(
    ['Marque se o vento leva a deriva para uma área sensível (cultura vizinha, moradia, água).', 'Marcar ou desmarcar', 'Compare a direção do vento com a posição das áreas sensíveis ao redor.', 'Vento do sul, lavoura vizinha ao norte: marcar.'],
    ['Check if the wind carries drift toward a sensitive area (neighbouring crop, dwelling, water).', 'Check or uncheck', 'Compare the wind direction with the position of surrounding sensitive areas.', 'Wind from the south, neighbouring crop to the north: check.'],
    ['F-GRDC']
  ),
  clearSky: H(
    ['Marque se o céu está limpo. Céu limpo com ar parado, de noite, favorece inversão térmica.', 'Marcar ou desmarcar', 'Olhe o céu no local.', 'Sem nuvens: marcar.'],
    ['Check if the sky is clear. A clear night sky with still air favours thermal inversion.', 'Check or uncheck', 'Look at the sky on site.', 'No clouds: check.'],
    ['F-GRDC']
  ),
  hasAirInductionNozzle: H(
    ['Marque se a barra usa ponta com indução de ar. Muda o limite de vento comparado, conforme Configurações.', 'Marcar ou desmarcar', 'Confira o tipo da ponta instalada.', 'AIXR 11002: marcar.'],
    ['Check if the boom uses an air induction tip. It changes the wind limit compared, as per Settings.', 'Check or uncheck', 'Check the type of the installed tip.', 'AIXR 11002: check.'],
    ['F-NDSU']
  ),

  // ---------- Simulação da operação ----------
  operationalCapacity: H(
    ['Área que o equipamento aplica por hora de trabalho. Pode vir da tela Velocidade e capacidade.', 'ha/h', 'Use a capacidade efetiva da tela Velocidade e capacidade ou o histórico da sua máquina.', '13,44 ha/h.'],
    ['Area the equipment sprays per working hour. It can come from the Speed and capacity screen.', 'ha/h', 'Use the effective capacity from the Speed and capacity screen or your machine history.', '13.44 ha/h.']
  ),
  refillTimeMin: H(
    ['Tempo parado a cada reabastecimento do tanque, incluindo preparo da calda.', 'min', 'Cronometre algumas paradas reais e use um valor representativo.', '20 min.'],
    ['Stopped time at each tank refill, including mix preparation.', 'min', 'Time a few real stops and use a representative value.', '20 min.']
  ),
  simPassWidth: H(
    ['Largura de cada passada usada no mapa de uniformidade. Em geral é a largura da barra.', 'm', 'Use a largura da barra ou a faixa efetiva que você mediu.', '24 m.'],
    ['Width of each pass used in the uniformity map. Usually the boom width.', 'm', 'Use the boom width or the effective swath you measured.', '24 m.']
  ),
  simPassOverlapPct: H(
    ['Sobreposição entre passadas vizinhas no mapa, em % da largura.', '%', 'Observe o seu padrão de trabalho (guiado por barra de luz, piloto automático).', '5 %.', 'O app aceita de 0 a 50 %.'],
    ['Overlap between neighbouring passes on the map, as % of width.', '%', 'Observe your working pattern (light bar, auto-steer).', '5 %.', 'The app accepts 0 to 50 %.']
  ),
  simGuidanceError: H(
    ['Erro de guiagem: o quanto a passada real sai da linha prevista. Entra como simulação no mapa.', 'm', 'Use o dado de precisão do seu sistema de guiagem ou sua observação de campo.', '0,30 m.', 'O app aceita de 0 a 3 m.'],
    ['Guidance error: how far the real pass drifts from the planned line. It enters the map as a simulation.', 'm', 'Use the accuracy figure of your guidance system or your field observation.', '0.30 m.', 'The app accepts 0 to 3 m.']
  ),
  simNozzleProfile: H(
    ['Forma assumida da distribuição de calda de um bico no mapa (trapezoidal, triangular ou uniforme). É uma suposição de simulação, não uma medida.', 'Lista', 'Escolha a forma que mais se parece com o seu bico. Em caso de dúvida, compare com um teste de bancada.', 'Trapezoidal.'],
    ['Assumed shape of one nozzle spray distribution on the map (trapezoidal, triangular or uniform). It is a simulation assumption, not a measurement.', 'List', 'Pick the shape closest to your nozzle. When in doubt, compare with a patternator test.', 'Trapezoidal.']
  ),

  // ---------- Drone ----------
  droneTargetVolume: H(
    ['Volume de calda por hectare que você pretende aplicar com o drone.', 'L/ha', 'Use o volume do seu planejamento ou da bula.', '10 L/ha.', 'O aviso de volume baixo usa o limiar de Configurações.'],
    ['Spray volume per hectare you intend to apply with the drone.', 'L/ha', 'Use the volume from your plan or label.', '10 L/ha.', 'The low volume warning uses the threshold in Settings.'],
    ['F-DJI', 'F-EMB474']
  ),
  droneSpeed: H(
    ['Velocidade de voo durante a aplicação.', 'km/h (o app mostra também em m/s)', 'Leia no controle remoto ou no registro de voo.', '24 km/h (6,7 m/s).', 'O aviso de velocidade alta usa o limiar de Configurações.'],
    ['Flight speed during the application.', 'km/h (the app also shows m/s)', 'Read it on the remote controller or flight log.', '24 km/h (6.7 m/s).', 'The high speed warning uses the threshold in Settings.'],
    ['F-DJI']
  ),
  droneSwathWidth: H(
    ['Largura da faixa efetiva de aplicação do drone.', 'm', 'Use o valor medido em teste de campo (papel ou coletores em transecto). Veja a ferramenta Transecto de faixa efetiva.', '6 m.', 'Sem faixa fixa: varia com altura de voo, vento e atomizador.'],
    ['Effective swath width of the drone.', 'm', 'Use the value measured in a field test (paper or collectors along a transect). See the Effective swath transect tool.', '6 m.', 'No fixed range: it varies with flight height, wind and atomizer.'],
    ['F-EMB474', 'F-AGROSCOPE']
  ),
  droneTankCapacity: H(
    ['Capacidade do tanque do drone.', 'L', 'Leia no manual do drone.', '40 L.'],
    ['Drone tank capacity.', 'L', 'Read it in the drone manual.', '40 L.'],
    ['F-DJI']
  ),
  droneNumAtomizers: H(
    ['Número de atomizadores (ou bicos) em operação no drone.', 'unidades (1 a 16)', 'Conte os atomizadores instalados e ativos.', '4.'],
    ['Number of atomizers (or nozzles) operating on the drone.', 'units (1 to 16)', 'Count the installed and active atomizers.', '4.'],
    ['F-DJI']
  ),
  droneMaxSystemFlow: H(
    ['Vazão máxima do sistema de bombeamento do drone.', 'L/min', 'Leia no manual do fabricante do drone.', '24 L/min.'],
    ['Maximum flow of the drone pumping system.', 'L/min', 'Read it in the drone manufacturer manual.', '24 L/min.'],
    ['F-DJI']
  ),
  droneFlightHeight: H(
    ['Altura de voo acima do alvo durante a aplicação.', 'm', 'Leia no controle remoto ou no registro de voo.', '3 m.', 'Limite legal de altura: veja a fonte de regulamentação.'],
    ['Flight height above the target during the application.', 'm', 'Read it on the remote controller or flight log.', '3 m.', 'Legal height limit: see the regulation source.'],
    ['F-RBACE94', 'F-EMB474']
  ),
  droneArea: H(
    ['Área do talhão a ser aplicada com o drone.', 'ha', 'Use a área medida em mapa ou GPS.', '12 ha.'],
    ['Field area to be sprayed with the drone.', 'ha', 'Use the area measured on a map or GPS.', '12 ha.']
  ),
  droneAutonomyMin: H(
    ['Autonomia da bateria em voo (opcional), para comparar com o tempo de aplicação.', 'min (1 a 60)', 'Use o tempo de voo observado com carga, não o do catálogo.', '18 min.'],
    ['Battery flight time (optional), to compare with the application time.', 'min (1 to 60)', 'Use the flight time observed under load, not the catalog figure.', '18 min.']
  ),
  droneLabelMinRate: H(
    ['Taxa mínima de aplicação indicada na bula (opcional). O app compara com o seu volume-alvo.', 'L/ha', 'Copie da bula do produto que você usa.', '8 L/ha.'],
    ['Minimum application rate stated on the label (optional). The app compares it with your target volume.', 'L/ha', 'Copy it from the label of the product you use.', '8 L/ha.']
  ),
  droneLabelHeight: H(
    ['Altura de voo indicada na bula (opcional). O app compara com a sua altura de voo.', 'm', 'Copie da bula do produto que você usa.', '3 m.'],
    ['Flight height stated on the label (optional). The app compares it with your flight height.', 'm', 'Copy it from the label of the product you use.', '3 m.']
  ),
  droneMeasuredSwath: H(
    ['Largura da faixa molhada medida em papel hidrossensível (opcional).', 'm', 'Estenda cartões em linha atravessando a faixa de voo e meça o trecho com gotas.', '5,5 m.'],
    ['Wetted swath width measured on water-sensitive paper (optional).', 'm', 'Lay cards in a line across the flight path and measure the stretch with droplets.', '5.5 m.'],
    ['F-EMB474']
  ),
  dronePreset: H(
    ['Modelo de drone que preenche os campos com dados do fabricante. Você pode alterar qualquer valor depois.', 'Lista', 'Escolha o modelo mais parecido com o seu ou use Personalizado.', 'DJI T50.'],
    ['Drone model that fills fields with manufacturer data. You can change any value afterwards.', 'List', 'Pick the model closest to yours or use Custom.', 'DJI T50.'],
    ['F-DJI']
  ),
  droneChecklist: H(
    ['Item do checklist pré-voo e de conformidade. É uma lista de conferência sua; o app não conclui nada por você.', 'Marcar ou desmarcar', 'Marque quando você conferiu o item no local. Abra a fonte do item para ler a regra.', 'Plano de voo conferido.'],
    ['Item of the pre-flight and compliance checklist. It is your own checking list; the app concludes nothing for you.', 'Check or uncheck', 'Check it when you have verified the item on site. Open the item source to read the rule.', 'Flight plan checked.'],
    ['F-MAPA298', 'F-RBACE94']
  ),
  horaInicio: H(
    ['Hora em que a aplicação começou, para o registro da operação.', 'hh:mm', 'Anote do relógio ou do registro de voo.', '08:15.'],
    ['Time the application started, for the operation record.', 'hh:mm', 'Note it from the clock or flight log.', '08:15.'],
    ['F-MAPA298']
  ),
  horaTermino: H(
    ['Hora em que a aplicação terminou, para o registro da operação.', 'hh:mm', 'Anote do relógio ou do registro de voo.', '10:30.'],
    ['Time the application ended, for the operation record.', 'hh:mm', 'Note it from the clock or flight log.', '10:30.'],
    ['F-MAPA298']
  ),
  coordenadas: H(
    ['Coordenadas geográficas do local da aplicação, para o registro.', 'graus decimais (latitude, longitude)', 'Leia no GPS do drone ou do celular no centro da área.', '-12,5432, -55,7210.'],
    ['Geographic coordinates of the application site, for the record.', 'decimal degrees (latitude, longitude)', 'Read them from the drone or phone GPS at the center of the area.', '-12.5432, -55.7210.'],
    ['F-MAPA298']
  ),
  tipoAtividade: H(
    ['Tipo de atividade do voo, para o mapa de aplicação.', 'Texto', 'Digite a atividade da operação.', 'Pulverização foliar.'],
    ['Activity type of the flight, for the application map.', 'Text', 'Type the operation activity.', 'Foliar spraying.'],
    ['F-MAPA298']
  ),
  marcaComercial: H(
    ['Nome comercial do produto como aparece na bula, só para registro.', 'Texto', 'Copie da embalagem ou da bula.', 'Nome da bula.'],
    ['Commercial name of the product as on the label, for the record only.', 'Text', 'Copy it from the package or label.', 'Label name.'],
    ['F-MAPA298']
  ),
  identificacaoAnac: H(
    ['Identificação da aeronave remotamente pilotada no cadastro da ANAC.', 'Texto', 'Copie do cadastro da aeronave.', 'AR-0000000.'],
    ['Identification of the remotely piloted aircraft in the ANAC registry.', 'Text', 'Copy it from the aircraft registration.', 'AR-0000000.'],
    ['F-MAPA298']
  ),
  modeloPontaDrone: H(
    ['Ponta ou atomizador instalado no drone no dia.', 'Texto', 'Leia no atomizador ou no registro de manutenção.', 'LX8060SZ.'],
    ['Nozzle or atomizer installed on the drone on the day.', 'Text', 'Read it on the atomizer or maintenance log.', 'LX8060SZ.'],
    ['F-MAPA298']
  ),
  anexoMapa: H(
    ['Referência do arquivo do plano ou do registro de voo (por exemplo KML).', 'Texto', 'Digite o nome do arquivo guardado.', 'voo_talhao04.kml.'],
    ['Reference of the flight plan or flight log file (for example KML).', 'Text', 'Type the name of the saved file.', 'flight_plot04.kml.'],
    ['F-MAPA298']
  ),
  anexoReceituario: H(
    ['Número do receituário agronômico da aplicação, só para registro.', 'Texto', 'Copie do receituário emitido pelo responsável técnico.', 'REC-2026-001.'],
    ['Agronomic prescription number of the application, for the record only.', 'Text', 'Copy it from the prescription issued by the technical lead.', 'REC-2026-001.'],
    ['F-MAPA298']
  ),

  // ---------- Papel hidrossensível ----------
  paperType: H(
    ['Tipo do cartão de papel hidrossensível usado. Serve para o registro e o relatório. Se escolher Outro, descreva o papel no campo que aparece.', 'Lista (e texto, para Outro)', 'Leia na embalagem dos cartões.', 'Papel amarelo 76 x 26 mm.'],
    ['Type of water-sensitive paper card used. For the record and report. If you pick Other, describe the paper in the field that appears.', 'List (and text, for Other)', 'Read it on the card package.', 'Yellow paper 76 x 26 mm.'],
    ['F-AGROSCOPE']
  ),
  amostraPosicao: H(
    ['Onde o cartão foi colocado (por exemplo ponto da barra ou posição na faixa).', 'Texto', 'Anote a posição ao colocar cada cartão para não misturar.', 'Esq. 3.'],
    ['Where the card was placed (for example boom point or swath position).', 'Text', 'Note the position when placing each card so they do not get mixed.', 'Left 3.']
  ),
  amostraEstrato: H(
    ['Altura do dossel em que o cartão ficou: superior, médio, inferior ou solo.', 'Lista', 'Anote ao colocar o cartão na planta.', 'Superior.'],
    ['Canopy level where the card sat: upper, middle, lower or ground.', 'List', 'Note it when placing the card in the plant.', 'Upper.']
  ),
  amostraContagem: H(
    ['Número de gotas contadas no cartão (ou na área contada).', 'gotas', 'Conte as manchas na área do cartão com lupa ou software de contagem e informe o total.', '120 gotas.'],
    ['Number of droplets counted on the card (or the counted area).', 'droplets', 'Count the stains in the card area with a magnifier or counting software and enter the total.', '120 droplets.'],
    ['F-EMB477']
  ),
  amostraArea: H(
    ['Área do cartão em que a contagem foi feita.', 'cm2', 'Meça os lados da área contada, ou use a área do cartão inteiro, e multiplique.', '19,76 cm2 (76 x 26 mm).'],
    ['Card area where the count was made.', 'cm2', 'Measure the sides of the counted area, or use the whole card, and multiply.', '19.76 cm2 (76 x 26 mm).']
  ),
  amostraCobertura: H(
    ['Parcela da área do cartão coberta pelas manchas.', '%', 'Informe o valor do software de análise do cartão, ou estimado por comparação com um gabarito.', '12 %.', 'Cobertura acima do limiar de Configurações indica sobreposição de manchas e pode subestimar a contagem.'],
    ['Share of the card area covered by stains.', '%', 'Enter the value from the card analysis software, or estimated against a reference chart.', '12 %.', 'Coverage above the Settings threshold indicates overlapping stains and may undercount.'],
    ['F-SYNGCA']
  ),
  amostraControle: H(
    ['Marque se o cartão é de controle (fora da aplicação). Ele não entra nas médias do campo.', 'Marcar ou desmarcar', 'Marque o cartão que ficou protegido, sem receber calda.', 'Cartão guardado no carro.'],
    ['Check if the card is a control (outside the application). It does not enter field averages.', 'Check or uncheck', 'Check the card that stayed protected, without receiving spray.', 'Card kept in the vehicle.']
  ),
  uniformityTargetDensity: H(
    ['Densidade de gotas que você quer comparar com o resultado do cartão (opcional).', 'gotas/cm2', 'Use a meta do seu planejamento ou a faixa do tipo de produto em Configurações.', '30 gotas/cm2.', 'As faixas por tipo de produto estão em Configurações.'],
    ['Droplet density you want to compare with the card result (optional).', 'droplets/cm2', 'Use the target from your plan or the range for the product type in Settings.', '30 droplets/cm2.', 'The ranges per product type are in Settings.'],
    ['F-EMB477', 'F-EMB38']
  ),
  uniformityTargetCoverage: H(
    ['Cobertura que você quer comparar com o resultado do cartão (opcional).', '%', 'Use a meta do seu planejamento.', '10 %.'],
    ['Coverage you want to compare with the card result (optional).', '%', 'Use the target from your plan.', '10 %.'],
    ['F-SYNGCA']
  ),

  // ---------- Ferramentas Pro ----------
  proPwmVazao: H(
    ['Vazão do bico com válvula PWM totalmente aberta, na pressão mantida.', 'L/min', 'Leia no catálogo do fabricante na pressão usada, ou colete com o PWM em 100 %.', '1,18 L/min.'],
    ['Flow of the PWM valve nozzle fully open, at the held pressure.', 'L/min', 'Read it in the manufacturer catalog at the pressure used, or collect it with PWM at 100 %.', '1.18 L/min.']
  ),
  proPwmDuty: H(
    ['Parcela do ciclo em que a válvula PWM fica aberta (duty cycle).', '%', 'Leia no controlador da barra.', '70 %.'],
    ['Share of the cycle that the PWM valve stays open (duty cycle).', '%', 'Read it on the boom controller.', '70 %.']
  ),
  proPwmFreq: H(
    ['Frequência de abertura e fechamento da válvula PWM.', 'Hz', 'Leia no controlador ou no manual da válvula.', '10 Hz.'],
    ['Opening and closing frequency of the PWM valve.', 'Hz', 'Read it on the controller or valve manual.', '10 Hz.']
  ),
  proTaxaAlvo: H(
    ['Taxa de aplicação planejada, para medir o custo do erro.', 'L/ha', 'Use o volume do seu planejamento.', '120 L/ha.'],
    ['Planned application rate, to measure the cost of error.', 'L/ha', 'Use the volume from your plan.', '120 L/ha.']
  ),
  proTaxaReal: H(
    ['Taxa realmente aplicada, vinda da calibração ou do monitor.', 'L/ha', 'Use o volume real da calibração ou do monitor da máquina.', '132 L/ha.'],
    ['Rate actually applied, from calibration or the monitor.', 'L/ha', 'Use the actual volume from calibration or the machine monitor.', '132 L/ha.']
  ),
  proArea: H(
    ['Área aplicada, para o custo total do erro.', 'ha', 'Use a área aplicada com essa taxa.', '50 ha.'],
    ['Area sprayed, for the total cost of the error.', 'ha', 'Use the area sprayed at that rate.', '50 ha.']
  ),
  proCustoCalda: H(
    ['Custo da calda por hectare, informado por você.', 'R$/ha', 'Some o custo dos produtos, água e operação que você controla por hectare.', '180 R$/ha.'],
    ['Mix cost per hectare, entered by you.', 'R$/ha', 'Add up the cost of products, water and operation you track per hectare.', '180 R$/ha.']
  ),
  proFaixa: H(
    ['Largura testada no transecto: só pontos dentro dela entram no cálculo.', 'm', 'Use a largura da faixa que você quer avaliar, em torno da linha de voo.', '6 m.'],
    ['Width tested in the transect: only points inside it enter the calculation.', 'm', 'Use the swath width you want to assess, around the flight line.', '6 m.'],
    ['F-EMB474', 'F-AGROSCOPE']
  ),
  proPontos: H(
    ['Pontos do transecto no formato distância:deposição, separados por ponto e vírgula.', 'distância em m (negativa à esquerda da linha de voo); deposição na unidade do seu coletor', 'Meça cada coletor ou cartão e anote a distância até a linha de voo e a deposição.', '-2:96; 0:108; 2:94.'],
    ['Transect points as distance:deposition, separated by semicolons.', 'distance in m (negative left of the flight line); deposition in the unit of your collector', 'Measure each collector or card and note the distance to the flight line and the deposition.', '-2:96; 0:108; 2:94.'],
    ['F-EMB474', 'F-AGROSCOPE']
  ),

  // ---------- Registro de operação ----------
  regBico: H(
    ['Bico do catálogo que você quer favoritar ou registrar na operação.', 'Lista', 'Escolha o fabricante e modelo do bico usado.', 'TeeJet AIXR 11002.'],
    ['Catalog nozzle you want to favourite or log for the operation.', 'List', 'Pick the manufacturer and model of the nozzle used.', 'TeeJet AIXR 11002.']
  ),
  regTalhao: H(
    ['Talhão ou área da operação, para o registro.', 'Texto', 'Use o nome do seu mapa.', 'Talhão 04.'],
    ['Plot or area of the operation, for the record.', 'Text', 'Use the name from your map.', 'Plot 04.']
  ),
  regCultura: H(
    ['Cultura da operação, para o registro.', 'Texto', 'Digite a cultura.', 'Soja.'],
    ['Crop of the operation, for the record.', 'Text', 'Type the crop.', 'Soybean.']
  ),
  regProduto: H(
    ['Produto usado, escrito por você, só para registro. O app não indica produto.', 'Texto', 'Copie o nome do receituário.', 'Nome do receituário.'],
    ['Product used, written by you, for the record only. The app does not suggest products.', 'Text', 'Copy the name from the prescription.', 'Prescription name.']
  ),
  regVento: H(
    ['Vento medido na operação.', 'km/h', 'Meça com anemômetro à altura da cultura.', '8 km/h.'],
    ['Wind measured during the operation.', 'km/h', 'Measure with an anemometer at crop height.', '8 km/h.']
  ),
  regTemp: H(
    ['Temperatura medida na operação.', '°C', 'Meça à sombra com termômetro.', '28 °C.'],
    ['Temperature measured during the operation.', '°C', 'Measure in the shade with a thermometer.', '28 °C.']
  ),
  regUmidade: H(
    ['Umidade relativa medida na operação.', '%', 'Leia no termo-higrômetro.', '55 %.'],
    ['Relative humidity measured during the operation.', '%', 'Read the thermo-hygrometer.', '55 %.']
  ),
  labelWindMax: H(
    ['Vento máximo que a bula do produto admite, informado por você. Vale junto com o limite de Configurações: manda o mais restritivo.', 'km/h', 'Copie da bula. Se a bula não traz, deixe em branco.', '10 km/h.'],
    ['Maximum wind the product label allows, entered by you. It applies together with the limit in Settings: the most restrictive one rules.', 'km/h', 'Copy it from the label. If the label has none, leave it blank.', '10 km/h.']
  ),
  labelTempMax: H(
    ['Temperatura máxima que a bula admite, informada por você.', '°C', 'Copie da bula. Se a bula não traz, deixe em branco.', '30 °C.'],
    ['Maximum temperature the label allows, entered by you.', '°C', 'Copy it from the label. If the label has none, leave it blank.', '30 °C.']
  ),
  labelHumidityMin: H(
    ['Umidade mínima que a bula admite, informada por você.', '%', 'Copie da bula. Se a bula não traz, deixe em branco.', '50 %.'],
    ['Minimum humidity the label allows, entered by you.', '%', 'Copy it from the label. If the label has none, leave it blank.', '50 %.']
  ),
  labelDeltaTMax: H(
    ['Delta T máximo que a bula admite, informado por você.', '°C', 'Copie da bula. Se a bula não traz, deixe em branco.', '8 °C.'],
    ['Maximum Delta T the label allows, entered by you.', '°C', 'Copy it from the label. If the label has none, leave it blank.', '8 °C.']
  ),
};

/** Texto de ajuda de um limiar (Configurações), gerado dos metadados do próprio limiar. */
const COMO_DEFINIR: Record<string, { pt: string; en: string }> = {
  barra: { pt: 'Defina conforme a tolerância que você adota para calibração e coleta de bicos.', en: 'Set it to the tolerance you adopt for calibration and nozzle collection.' },
  bicos: { pt: 'Defina conforme o catálogo do fabricante dos seus bicos.', en: 'Set it according to the manufacturer catalog of your nozzles.' },
  calda: { pt: 'Defina conforme a prática da sua operação com a calda.', en: 'Set it to the practice of your tank mix operation.' },
  papel: { pt: 'Defina conforme a meta que você adota para o cartão de papel hidrossensível.', en: 'Set it to the target you adopt for water-sensitive paper cards.' },
  drone: { pt: 'Defina conforme o manual do seu drone e a sua operação.', en: 'Set it according to your drone manual and operation.' },
  clima: { pt: 'Defina conforme a bula do produto e a sua política de aplicação. O app só diz se o valor medido está dentro ou fora do limite que você definiu.', en: 'Set it according to the product label and your application policy. The app only says whether the measured value is inside or outside the limit you set.' },
  operacao: { pt: 'Defina conforme a sua operação. É só um aviso: o app não bloqueia nada.', en: 'Set it to your operation. It is only a warning: the app blocks nothing.' },
};

export function ajudaLimiar(chave: LimiarKey): AjudaCampo {
  const c = DEFAULT_LIMIARES[chave];
  const padrao = String(c.valor).replace('.', ',');
  const padraoEn = String(c.valor);
  const faixaPt = `Valores aceitos de ${c.min} a ${c.max} ${c.unidade}.`;
  const faixaEn = `Accepted values from ${c.min} to ${c.max} ${c.unidade}.`;
  const origemPt = c.tipo === 'fonte' ? 'valor de uma fonte técnica' : 'padrão do app, que você pode mudar';
  const origemEn = c.tipo === 'fonte' ? 'value from a technical source' : 'app default, which you can change';
  return {
    pt: {
      oQueE: `${c.labelPt}. É o limite que o app usa para comparar o resultado com o que você definiu; o app não decide por você.`,
      unidade: c.unidade,
      comoMedir: COMO_DEFINIR[c.grupo].pt,
      exemplo: `Valor padrão: ${padrao} ${c.unidade} (${origemPt}).`,
      faixa: faixaPt,
    },
    en: {
      oQueE: `${c.labelEn}. It is the limit the app uses to compare the result with what you defined; the app does not decide for you.`,
      unidade: c.unidade,
      comoMedir: COMO_DEFINIR[c.grupo].en,
      exemplo: `Default value: ${padraoEn} ${c.unidade} (${origemEn}).`,
      faixa: faixaEn,
    },
    fontes: [c.fonteId],
  };
}

/** Ajuda de um id: campo da tabela ou limiar (`limiar.<chave>`). Undefined se não existir. */
export function getAjuda(id: string): AjudaCampo | undefined {
  if (id.startsWith(PREFIXO_LIMIAR)) {
    const k = id.slice(PREFIXO_LIMIAR.length) as LimiarKey;
    return k in DEFAULT_LIMIARES ? ajudaLimiar(k) : undefined;
  }
  return AJUDA_CAMPOS[id];
}

export const ROTULOS_AJUDA: Record<Language, { titulo: string; oQueE: string; unidade: string; comoMedir: string; exemplo: string; faixa: string; fonte: string; fechar: string; botao: string }> = {
  pt: { titulo: 'Ajuda do campo', oQueE: 'O que é', unidade: 'Unidade', comoMedir: 'Como medir ou definir', exemplo: 'Exemplo', faixa: 'Faixa de referência', fonte: 'Fonte', fechar: 'Fechar', botao: 'Ajuda' },
  en: { titulo: 'Field help', oQueE: 'What it is', unidade: 'Unit', comoMedir: 'How to measure or set it', exemplo: 'Example', faixa: 'Reference range', fonte: 'Source', fechar: 'Close', botao: 'Help' },
};
