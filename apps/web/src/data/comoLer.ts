/**
 * "Como ler" de cada gráfico, mapa, croqui ou tabela de resultado. Texto nosso, PT e EN.
 * Cada um diz: eixos, unidades, cores e legenda, o que olhar primeiro e os limites do gráfico.
 * O teste src/test/como-ler.test.tsx falha se uma tela com gráfico ficar sem o botão.
 */
export interface ComoLerTexto {
  titulo: string;
  eixos: string;
  unidades: string;
  cores: string;
  olharPrimeiro: string;
  limites: string;
}
export interface ComoLerItem {
  pt: ComoLerTexto;
  en: ComoLerTexto;
}

export const COMO_LER: Record<string, ComoLerItem> = {
  heatmapSimulacao: {
    pt: {
      titulo: 'Como ler o mapa de uniformidade da simulação',
      eixos: 'Horizontal: largura do campo simulado, de uma borda à outra, em metros. As passadas P1, P2 e seguintes aparecem com linha central e seta de sentido. Vertical: comprimento da passada, com as cabeceiras (N e S) em cinza e o interior no meio. A faixa abaixo do mapa é o perfil transversal, alinhado com o mapa.',
      unidades: 'Cor: taxa aplicada em % da taxa-alvo (100 % é a taxa-alvo). Largura em m. CV em %.',
      cores: 'Vermelho: menos de 70 %. Laranja: 70 a 90 %. Verde: 90 a 110 %. Amarelo: 110 a 130 %. Âmbar: 130 a 160 %. Vinho: mais de 160 %. O verde só marca a faixa mais próxima da taxa-alvo; não é aprovação.',
      olharPrimeiro: 'Procure listras: faixas de cor diferente entre passadas indicam sobreposição ou vão. Depois olhe o CV do interior (entre as linhas tracejadas) e o perfil abaixo do mapa.',
      limites: 'É uma simulação com entradas suas e uma forma de bico assumida; não é medição. Não mostra vento, deriva nem bico entupido. Confirme com papel hidrossensível ou ensaio de bancada.',
    },
    en: {
      titulo: 'How to read the simulation uniformity map',
      eixos: 'Horizontal: simulated field width, edge to edge, in meters. Passes P1, P2 and so on show a center line and a direction arrow. Vertical: pass length, with the headlands (N and S) in grey and the interior in the middle. The strip below the map is the transverse profile, aligned with the map.',
      unidades: 'Colour: applied rate as % of the target rate (100 % is the target rate). Width in m. CV in %.',
      cores: 'Red: below 70 %. Orange: 70 to 90 %. Green: 90 to 110 %. Yellow: 110 to 130 %. Amber: 130 to 160 %. Maroon: above 160 %. Green only marks the band closest to the target rate; it is not an approval.',
      olharPrimeiro: 'Look for stripes: bands of a different colour between passes indicate overlap or gaps. Then look at the interior CV (between the dashed lines) and the profile below the map.',
      limites: 'It is a simulation with your inputs and an assumed nozzle shape; it is not a measurement. It does not show wind, drift or a clogged nozzle. Confirm with water-sensitive paper or a patternator test.',
    },
  },
  fotoSobreposicao: {
    pt: {
      titulo: 'Como ler a imagem do cartão por foto',
      eixos: 'A imagem é o cartão já endireitado pelos 4 cantos que você marcou: esquerda para direita é a largura do cartão, cima para baixo é a altura. Não há eixos numéricos; a escala vem da largura e da altura em mm que você informou.',
      unidades: 'Cada mancha vira uma gota pelo fator de espalhamento que você informou. Densidade em gotas/cm2, cobertura em %, diâmetros em micrômetros (µm).',
      cores: 'Azul translúcido: mancha contada. Cinza: ruído descartado (menor que a mancha mínima). Contorno laranja: mancha que provavelmente junta várias gotas. O botão Máscara mostra só as manchas, sem a foto.',
      olharPrimeiro: 'Compare a máscara com a foto: o azul deve cobrir só as manchas reais. Se pegar fundo ou deixar manchas de fora, ajuste o limiar. Confira os 4 cantos antes de aceitar os números.',
      limites: 'É uma estimativa por imagem, em validação. Luz, sombra, foto torta e o fator de espalhamento mudam o resultado. Manchas juntas contam como uma só e subestimam a contagem. Não substitui a contagem conferida por você.',
    },
    en: {
      titulo: 'How to read the card photo image',
      eixos: 'The image is the card straightened by the 4 corners you marked: left to right is the card width, top to bottom is the card height. There are no numeric axes; the scale comes from the width and height in mm you entered.',
      unidades: 'Each stain becomes a droplet through the spread factor you entered. Density in droplets/cm2, coverage in %, diameters in micrometres (µm).',
      cores: 'Translucent blue: counted stain. Grey: discarded noise (smaller than the minimum stain). Orange outline: stain that probably merges several droplets. The Mask button shows only the stains, without the photo.',
      olharPrimeiro: 'Compare the mask with the photo: the blue should cover only real stains. If it takes background or leaves stains out, adjust the threshold. Check the 4 corners before accepting the numbers.',
      limites: 'This is an image estimate, under validation. Light, shadow, a skewed photo and the spread factor change the result. Merged stains count as one and undercount. It does not replace the count checked by you.',
    },
  },
  croqui: {
    pt: {
      titulo: 'Como ler o croqui',
      eixos: 'Desenho esquemático do equipamento (vistas frontal, lateral, superior ou isométrica). Não tem eixos de medida: as cotas escritas vêm dos campos que você preencheu.',
      unidades: 'Cotas em metros (m) e graus. A escala é aproximada: bitola, entrelinha e barra podem estar ampliadas para caber na tela.',
      cores: 'As cores separam estrutura do equipamento, cotas e jatos. O elemento ligado ao campo que você está editando fica destacado. A legenda do próprio desenho prevalece.',
      olharPrimeiro: 'Confira se o desenho confere com o seu equipamento (tipo, número de bicos, bitola). Depois compare as cotas com as que você mediu.',
      limites: 'Croqui não é projeto nem medição. Barras acima de 32 m aparecem limitadas, e bitola e entrelinha em escala ampliada.',
    },
    en: {
      titulo: 'How to read the sketch',
      eixos: 'Schematic drawing of the equipment (front, side, top or isometric view). It has no measurement axes: the written dimensions come from the fields you filled in.',
      unidades: 'Dimensions in meters (m) and degrees. The scale is approximate: track, row spacing and boom may be enlarged to fit the screen.',
      cores: 'Colours separate equipment structure, dimensions and spray jets. The element tied to the field you are editing is highlighted. The legend of the drawing itself prevails.',
      olharPrimeiro: 'Check that the drawing matches your equipment (type, number of nozzles, track). Then compare the dimensions with the ones you measured.',
      limites: 'A sketch is not a design or a measurement. Booms above 32 m are shown capped, and track and row spacing in enlarged scale.',
    },
  },
  densidadeCartoes: {
    pt: {
      titulo: 'Como ler o gráfico de densidade por cartão',
      eixos: 'Cada barra é um cartão de papel hidrossensível, na ordem da tabela, com o número e o estrato. O comprimento da barra é a densidade de gotas daquele cartão. O número ao lado da barra é o valor.',
      unidades: 'Densidade em gotas/cm2.',
      cores: 'Cinza: cartão de controle. Se você informou uma densidade-alvo: verde escuro para cartão que atinge a meta, âmbar para cartão abaixo dela, e linha vermelha tracejada na posição da meta. Sem meta, todas as barras ficam em verde.',
      olharPrimeiro: 'Veja se alguma barra destoa das outras (cartão com queda ou excesso). Depois compare o conjunto com a linha da meta e leia o CV.',
      limites: 'Cartão mostra o que caiu naquele ponto e naquele momento. Poucos cartões dão CV pouco confiável. Cobertura alta pode juntar manchas e subestimar a contagem.',
    },
    en: {
      titulo: 'How to read the per-card density chart',
      eixos: 'Each bar is a water-sensitive paper card, in table order, with its number and stratum. Bar length is that card droplet density. The number beside the bar is the value.',
      unidades: 'Density in droplets/cm2.',
      cores: 'Grey: control card. If you entered a target density: dark green for a card that reaches the target, amber for a card below it, and a dashed red line at the target position. With no target, all bars are green.',
      olharPrimeiro: 'See whether a bar stands out from the others (a card with a drop or excess). Then compare the set with the target line and read the CV.',
      limites: 'A card shows what landed at that point and time. Few cards give a weak CV. High coverage can merge stains and undercount.',
    },
  },
  coletaPorBico: {
    pt: {
      titulo: 'Como ler a tabela de coleta por bico',
      eixos: 'Cada linha é um bico. Colunas: volume coletado (mL), vazão calculada (L/min), desvio contra a vazão necessária para a taxa-alvo (d_nom, %), desvio contra a média dos bicos medidos (d_med, %) e o selo do bico.',
      unidades: 'Volume em mL, vazão em L/min, desvios em %. Desvio positivo: o bico vazou mais que a referência.',
      cores: 'Marca verde: dentro do limite verde de Configurações. Triângulo amarelo: acima do verde e dentro do limite de troca. X vermelho: acima do limite de troca. Os limites são os que você definiu em Configurações.',
      olharPrimeiro: 'Procure primeiro os bicos com X ou triângulo e confira a ponta e o filtro. Depois veja a parcela de bicos fora do limite.',
      limites: 'Só vale se todos os bicos foram coletados na mesma pressão e pelo mesmo tempo. Há um mínimo de bicos medidos definido em Configurações.',
    },
    en: {
      titulo: 'How to read the per-nozzle collection table',
      eixos: 'Each row is a nozzle. Columns: collected volume (mL), calculated flow (L/min), deviation against the flow needed for the target rate (d_nom, %), deviation against the mean of the measured nozzles (d_med, %) and the nozzle mark.',
      unidades: 'Volume in mL, flow in L/min, deviations in %. A positive deviation means the nozzle delivered more than the reference.',
      cores: 'Green check: within the green limit in Settings. Yellow triangle: above green and within the replacement limit. Red X: above the replacement limit. The limits are the ones you set in Settings.',
      olharPrimeiro: 'Look first for nozzles with an X or triangle and check the tip and strainer. Then look at the share of nozzles outside the limit.',
      limites: 'Only valid if all nozzles were collected at the same pressure and for the same time. A minimum number of measured nozzles is set in Settings.',
    },
  },
  deltaT: {
    pt: {
      titulo: 'Como ler o painel de clima e Delta T',
      eixos: 'Não é um gráfico com eixos. São três cartões de número (pressão atmosférica, bulbo úmido e Delta T), um selo geral e a lista de parâmetros de vento, temperatura, umidade e Delta T.',
      unidades: 'Pressão em kPa. Temperaturas e Delta T em °C. Umidade em %. Vento em km/h.',
      cores: 'O selo mostra se o conjunto está dentro, limítrofe ou fora dos limites que você definiu em Configurações. Cada parâmetro tem o seu próprio selo e a faixa usada.',
      olharPrimeiro: 'Veja o selo geral e depois o parâmetro marcado como fora. O Delta T vem da temperatura, da umidade e da altitude que você informou.',
      limites: 'Mostra só as condições físicas do instante e do local medidos. Não autoriza nem proíbe aplicar e não considera a bula do produto.',
    },
    en: {
      titulo: 'How to read the weather and Delta T panel',
      eixos: 'It is not a chart with axes. It has three number cards (atmospheric pressure, wet bulb and Delta T), an overall mark and the list of wind, temperature, humidity and Delta T parameters.',
      unidades: 'Pressure in kPa. Temperatures and Delta T in °C. Humidity in %. Wind in km/h.',
      cores: 'The mark shows whether the set is inside, borderline or outside the limits you set in Settings. Each parameter has its own mark and the range used.',
      olharPrimeiro: 'See the overall mark and then the parameter marked as outside. Delta T comes from the temperature, humidity and altitude you entered.',
      limites: 'It shows only the physical conditions of the measured moment and place. It neither allows nor forbids spraying and does not consider the product label.',
    },
  },
  relatorio: {
    pt: {
      titulo: 'Como ler o relatório',
      eixos: 'Folha com uma seção por tela: contexto, calibração, velocidade, bicos, papel, calda, clima, simulação e drone. Cada número vem da tela de origem.',
      unidades: 'As unidades são as mesmas das telas. Valor sem dado aparece como traço.',
      cores: 'Selos e avisos usam os limiares de Configurações em vigor no momento de gerar o relatório.',
      olharPrimeiro: 'Confira o contexto (talhão, cultura, operador) e depois os avisos de cada seção.',
      limites: 'O relatório reproduz o que foi digitado e calculado. Não substitui bula, receituário nem responsável técnico.',
    },
    en: {
      titulo: 'How to read the report',
      eixos: 'A sheet with one section per screen: context, calibration, speed, nozzles, paper, mix, weather, simulation and drone. Each number comes from its source screen.',
      unidades: 'Units are the same as on the screens. A value with no data shows as a dash.',
      cores: 'Marks and warnings use the Settings thresholds in force when the report is generated.',
      olharPrimeiro: 'Check the context (plot, crop, operator) and then the warnings of each section.',
      limites: 'The report reproduces what was typed and calculated. It does not replace the label, prescription or technical lead.',
    },
  },
};

export const ROTULOS_COMO_LER = {
  pt: { botao: 'Como ler', eixos: 'Eixos e leitura', unidades: 'Unidades', cores: 'Cores e legenda', olharPrimeiro: 'O que olhar primeiro', limites: 'Limites deste gráfico', fechar: 'Fechar' },
  en: { botao: 'How to read', eixos: 'Axes and layout', unidades: 'Units', cores: 'Colours and legend', olharPrimeiro: 'What to look at first', limites: 'Limits of this chart', fechar: 'Close' },
} as const;
