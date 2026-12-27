/**
 * Passos de "Como foi calculado", os mesmos na tela e no relatório. Nada é recalculado: os resultados vêm do
 * motor e aqui só se escreve a conta. O teste passos.test.ts refaz cada conta escrita e compara com o resultado.
 */
import { actualVaporPressure_kPa, psychrometricConstant_kPa_C, saturationVaporPressure_kPa } from 'pulverizacalc-core';
import { calcEspacamentoDirigida } from '../calc/barra';
import type { LimiaresMap } from '../data/limiares';
import type { TelaCalculo } from '../regras/interpretacao';
import type { AllCalculatedResults, CalculatorInputs, Language, NumericInputKey } from '../types/calculator';
import { FIELD_SPECS } from '../utils/calculations';
import { formatNumber, parseStrictNumber } from '../utils/formatting';

export interface Passo {
  titulo: string;
  explicacao: string;
  /** Subconjunto de TeX lido por utils/tex.ts; uma equação por linha. */
  formula: string;
  /** A mesma fórmula com os valores digitados; vazio quando a tela está bloqueada. */
  conta: string;
  obs?: string;
  fonteId?: string;
}

const T = String.raw;

export function passosDaTela(
  tela: TelaCalculo,
  c: { lang: Language; inputs: CalculatorInputs; results: AllCalculatedResults; limiares: LimiaresMap }
): Passo[] {
  const { lang, inputs, results, limiares } = c;
  const L = (pt: string, en: string) => (lang === 'pt' ? pt : en);
  const n = (v: number | null | undefined, casas = 2) => formatNumber(v, lang, casas);
  const enxuto = (v: number | null | undefined) => formatNumber(v, lang, 4, { trimTrailingZeros: true });
  const val = (k: NumericInputKey) => {
    const p = parseStrictNumber(inputs[k], lang, { allowNegative: FIELD_SPECS[k].allowNegative });
    return p.ok ? p.value : null;
  };
  const d = (k: NumericInputKey) => enxuto(val(k));
  /** Parcelas por extenso até 8; acima disso, só as pontas. */
  const soma = (xs: string[]) => (xs.length <= 8 ? xs.join(' + ') : T`${xs.slice(0, 3).join(' + ')} + \ldots + ${xs[xs.length - 1]}`);
  const passos: Passo[] = [];
  const add = (titulo: string, explicacao: string, formula: string, conta: string, resto: Pick<Passo, 'obs' | 'fonteId'> = {}) =>
    passos.push({ titulo, explicacao, formula, conta: results[tela].valid ? conta : '', ...resto });
  const alvo = L('alvo', 'target');

  const angulo = `${inputs.fanAngle}°`;
  const larguraJato = (w: number | null, h: string) =>
    add(
      L('Que largura o jato molha no alvo?', 'How wide is the spray at the target?'),
      L('h é a altura da barra sobre o alvo (m) e θ, o ângulo do leque.', 'h is the boom height above the target (m) and θ, the fan angle.'),
      T`w = 2 \cdot h \cdot tan(\dfrac{\theta}{2})`,
      T`w = 2 \cdot ${h} \cdot tan(\dfrac{${angulo}}{2}) = ${n(w)}\u{m}`,
      { fonteId: 'F-TJINFO' }
    );

  switch (tela) {
    case 'calibration': {
      const r = results.calibration;
      const nLinha = parseStrictNumber(inputs.nozzlesPerRow || '1', lang, { integerOnly: true });
      const linhas = val('cropRowSpacing');
      const dirigida = inputs.directedMode && linhas !== null && nLinha.ok && nLinha.value > 0 ? calcEspacamentoDirigida(linhas, nLinha.value) : null;
      const e = dirigida !== null ? enxuto(dirigida) : d('nozzleSpacing');
      if (dirigida !== null && nLinha.ok) {
        add(
          L('Qual espaçamento vale na aplicação dirigida?', 'Which spacing applies to directed spraying?'),
          L('E é o espaçamento entre linhas (m) e n, os bicos por linha.', 'E is the row spacing (m) and n, the nozzles per row.'),
          T`e = \dfrac{E}{n}`,
          T`e = \dfrac{${d('cropRowSpacing')}}{${enxuto(nLinha.value)}} = ${e}\u{m}`
        );
      }
      add(
        L('Quanto a máquina está aplicando por hectare?', 'How much is the sprayer applying per hectare?'),
        L('q é a vazão do bico (L/min), v a velocidade (km/h) e e o espaçamento entre bicos (m). O 600 acerta as unidades.', 'q is the nozzle flow (L/min), v the speed (km/h) and e the nozzle spacing (m). 600 converts the units.'),
        T`V = \dfrac{600 \cdot q}{v \cdot e}`,
        T`V = \dfrac{600 \cdot ${d('nozzleFlow')}}{${d('speed')} \cdot ${e}} = ${n(r.actualVolume)}\u{L/ha}`
      );
      add(
        L('Quanto isso foge do volume-alvo?', 'How far is that from the target volume?'),
        L('Positivo é aplicação acima do alvo; negativo, abaixo.', 'Positive means above the target; negative, below.'),
        T`\t{${L('Desvio', 'Deviation')}} = 100 \cdot \dfrac{V - V_{${alvo}}}{V_{${alvo}}}`,
        T`\t{${L('Desvio', 'Deviation')}} = 100 \cdot \dfrac{${n(r.actualVolume)} - ${d('targetVolume')}}{${d('targetVolume')}} = ${n(r.deviationPct, 1)}\u{%}`,
        { fonteId: 'F-ESALQ' }
      );
      add(
        L('Que vazão cada bico precisa ter?', 'What flow does each nozzle need?'),
        L('É a primeira fórmula isolando q, com o volume-alvo.', 'The first formula solved for q, with the target volume.'),
        T`q_{req} = \dfrac{V_{${alvo}} \cdot v \cdot e}{600}`,
        T`q_{req} = \dfrac{${d('targetVolume')} \cdot ${d('speed')} \cdot ${e}}{600} = ${n(r.requiredNozzleFlow, 3)}\u{L/min}`
      );
      const a = r.alturaAnalise;
      if (a.wM !== null) {
        larguraJato(a.wM, d('boomHeight'));
        add(
          L('Quanto um jato cobre do vizinho?', 'How much do neighboring jets overlap?'),
          L('R é quantas vezes a largura do jato cobre o espaçamento.', 'R is how many times the jet width covers the spacing.'),
          T`R = \dfrac{w}{e}` + '\n' + T`S = 100 \cdot \dfrac{w - e}{e}`,
          T`R = \dfrac{${n(a.wM, 3)}}{${e}} = ${n(a.recobrimentoR)}` + '\n' + T`S = 100 \cdot \dfrac{${n(a.wM, 3)} - ${e}}{${e}} = ${n(a.sobreposicaoPct, 1)}\u{%}`
        );
        add(
          L('Qual é a menor altura sem deixar falha?', 'What is the lowest height without gaps?'),
          L('Altura em que o jato fica com o dobro do espaçamento.', 'Height at which the jet is twice as wide as the spacing.'),
          T`h_{min} = \dfrac{e}{tan(\dfrac{\theta}{2})}`,
          T`h_{min} = \dfrac{${e}}{tan(\dfrac{${angulo}}{2})} = ${n(a.hMinM)}\u{m}`,
          { fonteId: 'F-TJINFO' }
        );
        const base = inputs.fanAngle === '110' ? 0.5 : inputs.fanAngle === '80' ? 0.75 : null;
        add(
          L('Qual é a altura de referência do fabricante?', 'What is the manufacturer reference height?'),
          base !== null
            ? L('A tabela parte do espaçamento de 0,50 m e varia na mesma proporção.', 'The table is based on 0.50 m spacing and scales in proportion.')
            : L('Para este ângulo, usa-se a altura mínima vezes o fator das Configurações.', 'For this angle, the minimum height times the factor in Settings.'),
          base !== null ? T`h_{ref} = ${n(base)} \cdot \dfrac{e}{${n(0.5)}}` : T`h_{ref} = f \cdot h_{min}`,
          base !== null
            ? T`h_{ref} = ${n(base)} \cdot \dfrac{${e}}{${n(0.5)}} = ${n(a.hRecM)}\u{m}`
            : T`h_{ref} = ${enxuto(limiares.alturaHRecOutroFator.valor)} \cdot ${n(a.hMinM, 3)} = ${n(a.hRecM)}\u{m}`,
          { fonteId: 'F-TJINFO' }
        );
      }
      const col = r.coletaAnalise;
      if (col) {
        const pior = col.bicos.reduce((x, y) => (Math.abs(y.dNomPct) > Math.abs(x.dNomPct) ? y : x));
        const t = d('collectionTimeSec');
        add(
          L('Quanto cada copo deveria coletar?', 'How much should each cup collect?'),
          L('t é o tempo de coleta (s).', 't is the collection time (s).'),
          T`Vol_{${L('esp', 'exp')}} = \dfrac{1000 \cdot q_{req} \cdot t}{60}`,
          T`Vol_{${L('esp', 'exp')}} = \dfrac{1000 \cdot ${n(r.requiredNozzleFlow, 3)} \cdot ${t}}{60} = ${n(col.vespMl, 1)}\u{mL}`
        );
        add(
          L(`Qual a vazão de cada bico? (exemplo: bico ${pior.index}, o de maior desvio)`, `What is each nozzle flow? (example: nozzle ${pior.index}, largest deviation)`),
          L('O volume coletado (mL) vira litros por minuto.', 'The collected volume (mL) becomes liters per minute.'),
          T`q_i = \dfrac{Vol_i}{1000} \cdot \dfrac{60}{t}`,
          T`q_{${pior.index}} = \dfrac{${enxuto(pior.ml)}}{1000} \cdot \dfrac{60}{${t}} = ${n(pior.qLMin, 3)}\u{L/min}`
        );
        add(
          L('E a vazão média?', 'And the mean flow?'),
          L('Soma das vazões dividida pelo número de bicos medidos.', 'Sum of the flows divided by the number of nozzles measured.'),
          T`\bar{q} = \dfrac{\sum q_i}{n}`,
          T`\bar{q} = \dfrac{${soma(col.bicos.map((b) => n(b.qLMin, 3)))}}{${col.bicos.length}} = ${n(col.mediasLMin, 3)}\u{L/min}`
        );
        add(
          L('Que volume por hectare essa média aplica?', 'What rate does that mean flow deliver?'),
          L('A primeira fórmula, agora com a vazão média medida.', 'The first formula, now with the mean measured flow.'),
          T`V_{col} = \dfrac{600 \cdot \bar{q}}{v \cdot e}`,
          T`V_{col} = \dfrac{600 \cdot ${n(col.mediasLMin, 3)}}{${d('speed')} \cdot ${e}} = ${n(col.taxaRealLHa, 1)}\u{L/ha}`
        );
        add(
          L(`Quanto o bico ${pior.index} foge?`, `How far off is nozzle ${pior.index}?`),
          L('Compara com a vazão necessária e com a média do conjunto.', 'Compared with the required flow and with the set mean.'),
          T`d_{nom} = 100 \cdot \dfrac{q_i - q_{req}}{q_{req}}` + '\n' + T`d_{med} = 100 \cdot \dfrac{q_i - \bar{q}}{\bar{q}}`,
          T`d_{nom} = 100 \cdot \dfrac{${n(pior.qLMin, 3)} - ${n(r.requiredNozzleFlow, 3)}}{${n(r.requiredNozzleFlow, 3)}} = ${n(pior.dNomPct, 1)}\u{%}` +
            '\n' +
            T`d_{med} = 100 \cdot \dfrac{${n(pior.qLMin, 3)} - ${n(col.mediasLMin, 3)}}{${n(col.mediasLMin, 3)}} = ${n(pior.dMedPct, 1)}\u{%}`,
          { fonteId: 'F-IDR' }
        );
        const fora = col.bicos.filter((b) => Math.abs(b.dNomPct) > limiares.coletaBicoAmareloPct.valor).length;
        add(
          L('Quantos bicos estão fora do limite?', 'How many nozzles are out of limits?'),
          L(`Fora é desvio maior que ${enxuto(limiares.coletaBicoAmareloPct.valor)} % (Configurações).`, `Out means a deviation above ${enxuto(limiares.coletaBicoAmareloPct.valor)}% (Settings).`),
          T`\t{${L('Fora', 'Out')}} = 100 \cdot \dfrac{n_{${L('fora', 'out')}}}{n}`,
          T`\t{${L('Fora', 'Out')}} = 100 \cdot \dfrac{${fora}}{${col.bicos.length}} = ${n(col.pctFora10, 1)}\u{%}`,
          { fonteId: 'F-IDR' }
        );
      }
      const folga = results.tireClearance;
      if (folga.ok) {
        const eixos = [
          { r: folga.resultado, nome: folga.dianteiro ? L(' (eixo traseiro)', ' (rear axle)') : '' },
          ...(folga.dianteiro ? [{ r: folga.dianteiro, nome: L(' (eixo dianteiro)', ' (front axle)') }] : []),
        ];
        for (const { r: p, nome } of eixos) {
          const [B, W] = [enxuto(p.trackWidthM), enxuto(p.tireWidthM)];
          add(
            L(`O pneu pega na linha da cultura?${nome}`, `Does the tire hit the crop row?${nome}`),
            L('B é a bitola, W a largura do pneu, x a distância do centro da máquina até a linha de dentro (i) e a de fora (e) do pneu. Folga negativa é sobreposição.', 'B is the track width, W the tire width, x the distance from the machine center to the row inside (i) and outside (e) the tire. Negative clearance means overlap.'),
            T`f_i = \dfrac{B}{2} - \dfrac{W}{2} - x_i` + '\n' + T`f_e = x_e - \dfrac{B}{2} - \dfrac{W}{2}`,
            T`f_i = \dfrac{${B}}{2} - \dfrac{${W}}{2} - ${enxuto(p.innerRowM)} = ${n(p.actualInnerClearanceM, 3)}\u{m}` +
              '\n' +
              T`f_e = ${enxuto(p.outerRowM)} - \dfrac{${B}}{2} - \dfrac{${W}}{2} = ${n(p.actualOuterClearanceM, 3)}\u{m}`,
            { obs: L('Vale a menor das duas. Supõe a máquina na melhor posição lateral possível.', 'The smaller one governs. Assumes the best possible lateral position.') }
          );
        }
      }
      break;
    }

    case 'speedCapacity': {
      const r = results.speedCapacity;
      const tempos = [inputs.timeSec, inputs.timeSecRep2, inputs.timeSecRep3].map((x) => parseStrictNumber(x || '', lang)).filter((x) => x.ok && x.value >= 1 && x.value <= 600);
      if (r.repsCount > 1) {
        add(
          L('Qual foi o tempo médio?', 'What was the mean time?'),
          L('Média das passadas cronometradas.', 'Mean of the timed passes.'),
          T`\bar{t} = \dfrac{\sum t_i}{n}`,
          T`\bar{t} = \dfrac{${soma(tempos.map((x) => (x.ok ? enxuto(x.value) : '-')))}}{${r.repsCount}} = ${n(r.avgTimeSec)}\u{s}`
        );
      }
      add(
        L('A que velocidade a máquina andou?', 'How fast did the machine travel?'),
        L('Distância (m) dividida pelo tempo (s). Vezes 3,6 dá km/h.', 'Distance (m) divided by time (s). Times 3.6 gives km/h.'),
        T`v_{m/s} = \dfrac{d}{t}` + '\n' + T`v = ${n(3.6, 1)} \cdot v_{m/s}`,
        T`v_{m/s} = \dfrac{${d('distance')}}{${enxuto(r.avgTimeSec)}} = ${n(r.speedMs, 3)}\u{m/s}` + '\n' + T`v = ${n(3.6, 1)} \cdot ${n(r.speedMs, 3)} = ${n(r.speedKmh)}\u{km/h}`
      );
      add(
        L('Quanto daria para aplicar sem parar?', 'How much could be sprayed without stopping?'),
        L('L é a largura da barra (m). O 10 converte para hectares por hora.', 'L is the boom width (m). 10 converts to hectares per hour.'),
        T`C_t = \dfrac{v \cdot L}{10}`,
        T`C_t = \dfrac{${n(r.speedKmh)} \cdot ${d('boomWidth')}}{10} = ${n(r.theoreticalCapacity)}\u{ha/h}`
      );
      add(
        L('E na prática, com manobras e paradas?', 'And in practice, with turns and stops?'),
        L('Ef é a eficiência de campo (%).', 'Ef is the field efficiency (%).'),
        T`C_e = C_t \cdot \dfrac{Ef}{100}`,
        T`C_e = ${n(r.theoreticalCapacity)} \cdot \dfrac{${d('fieldEfficiency')}}{100} = ${n(r.effectiveCapacity)}\u{ha/h}`
      );
      add(
        L('Quanto tempo leva cada hectare e quanto rende o dia?', 'How long per hectare and how much per day?'),
        L('Jornada de 8 horas.', 'An 8 hour workday.'),
        T`T_{ha} = \dfrac{60}{C_e}` + '\n' + T`A_{8h} = 8 \cdot C_e`,
        T`T_{ha} = \dfrac{60}{${n(r.effectiveCapacity)}} = ${n(r.timePerHaMin)}\u{min/ha}` + '\n' + T`A_{8h} = 8 \cdot ${n(r.effectiveCapacity)} = ${n(r.areaIn8h, 1)}\u{ha}`
      );
      break;
    }

    case 'nozzles': {
      const r = results.nozzles;
      add(
        L('Que vazão cada bico precisa ter?', 'What flow does each nozzle need?'),
        L('V é o volume-alvo (L/ha), v a velocidade (km/h) e e o espaçamento entre bicos (m).', 'V is the target volume (L/ha), v the speed (km/h) and e the nozzle spacing (m).'),
        T`q_{req} = \dfrac{V \cdot v \cdot e}{600}`,
        T`q_{req} = \dfrac{${d('targetVolume')} \cdot ${d('speed')} \cdot ${d('nozzleSpacing')}}{600} = ${n(r.requiredFlowPerNozzle, 3)}\u{L/min}`
      );
      add(
        L('Quantos bicos vão na barra?', 'How many nozzles fit on the boom?'),
        L('Largura da barra dividida pelo espaçamento.', 'Boom width divided by the spacing.'),
        T`n = \dfrac{L}{e}`,
        T`n = \dfrac{${d('boomWidth')}}{${d('nozzleSpacing')}} = ${n(r.exactNozzleRatio)}` + (r.isExactSpacingMatch ? '' : T` \approx ${n(r.nozzleCount, 0)}`),
        r.isExactSpacingMatch ? {} : { obs: L('Arredondado para o número inteiro mais próximo.', 'Rounded to the nearest whole number.') }
      );
      add(
        L('Que vazão a bomba tem de mandar para a barra?', 'What flow must reach the boom?'),
        L('Não inclui retorno nem agitação do tanque.', 'Does not include return or tank agitation.'),
        T`Q = n \cdot q_{req}`,
        T`Q = ${n(r.nozzleCount, 0)} \cdot ${n(r.requiredFlowPerNozzle, 3)} = ${n(r.totalBoomFlow, 1)}\u{L/min}`
      );
      if (r.rowsCoveredByBoom !== null) {
        add(
          L('Quantas linhas a barra cobre?', 'How many rows does the boom cover?'),
          L('E é o espaçamento entre linhas da cultura (m).', 'E is the crop row spacing (m).'),
          T`N = \dfrac{L}{E}`,
          T`N = \dfrac{${d('boomWidth')}}{${d('cropRowSpacing')}} = ${n(r.rowsCoveredByBoom, 1)}`
        );
      }
      add(
        L('Quanto o bico novo daria na pressão de trabalho?', 'What would a new nozzle deliver at the working pressure?'),
        L('A vazão muda com a raiz da pressão. q é a vazão de catálogo na pressão P de catálogo.', 'Flow changes with the square root of pressure. q is the catalog flow at the catalog pressure P.'),
        T`q_{corr} = q_{cat} \cdot \sqrt{\dfrac{P_{trab}}{P_{cat}}}`,
        T`q_{corr} = ${d('nominalNozzleFlow')} \cdot \sqrt{\dfrac{${d('workingPressure')}}{${d('referencePressure')}}} = ${n(r.correctedNominalFlow, 3)}\u{L/min}`
      );
      add(
        L('Que pressão entrega a vazão necessária?', 'Which pressure delivers the required flow?'),
        L('É a mesma relação, isolando a pressão.', 'The same relation, solved for pressure.'),
        T`P_{nec} = P_{trab} \cdot (\dfrac{q_{req}}{q_{corr}})^2`,
        T`P_{nec} = ${d('workingPressure')} \cdot (\dfrac{${n(r.requiredFlowPerNozzle, 3)}}{${n(r.correctedNominalFlow, 3)}})^2 = ${n(r.requiredPressure)}\u{bar}`
      );
      add(
        L('A regulagem atual fica longe do necessário?', 'How far is the current setting from what is needed?'),
        L('Compara a vazão corrigida do bico novo com a necessária.', 'Compares the corrected new nozzle flow with the required one.'),
        T`d_{reg} = 100 \cdot \dfrac{q_{corr} - q_{req}}{q_{req}}`,
        T`d_{reg} = 100 \cdot \dfrac{${n(r.correctedNominalFlow, 3)} - ${n(r.requiredFlowPerNozzle, 3)}}{${n(r.requiredFlowPerNozzle, 3)}} = ${n(r.regulationDeviationPct, 1)}\u{%}`
      );
      add(
        L('O bico está gasto?', 'Is the nozzle worn?'),
        L('Compara a vazão medida com a do bico novo na mesma pressão. Negativo pode ser entupimento.', 'Compares the measured flow with a new nozzle at the same pressure. Negative may be clogging.'),
        T`\t{${L('Desgaste', 'Wear')}} = 100 \cdot \dfrac{q_{med} - q_{corr}}{q_{corr}}`,
        T`\t{${L('Desgaste', 'Wear')}} = 100 \cdot \dfrac{${d('measuredNozzleFlow')} - ${n(r.correctedNominalFlow, 3)}}{${n(r.correctedNominalFlow, 3)}} = ${n(r.wearPct, 1)}\u{%}`,
        { fonteId: 'F-IDR' }
      );
      break;
    }

    case 'dropletUniformity': {
      const r = results.dropletUniformity;
      const campo = r.samples.filter((s) => !s.isControlCard);
      const usados = campo.length > 0 ? campo : r.samples;
      const s0 = usados[0];
      const un = L('gotas/cm²', 'drops/cm²');
      const dens = usados.map((s) => n(s.densityPerCm2));
      const media = n(r.densityMean);
      const quadrados = dens.map((x) => `(${x} - ${media})^2`);
      add(
        L(`Quantas gotas por cm²? (exemplo: ${s0?.position || L('1º cartão', '1st card')})`, `How many drops per cm²? (example: ${s0?.position || '1st card'})`),
        L('Gotas contadas divididas pela área contada (cm²).', 'Drops counted divided by the area counted (cm²).'),
        T`D_i = \dfrac{N_i}{A_i}`,
        s0 ? T`D_1 = \dfrac{${n(s0.count, 0)}}{${enxuto(s0.areaCm2)}} = ${n(s0.densityPerCm2)}\u{${un}}` : ''
      );
      add(
        L('Qual é a densidade média?', 'What is the mean density?'),
        L('Cartões de controle não entram na conta.', 'Control cards are left out.'),
        T`\bar{D} = \dfrac{\sum D_i}{n}`,
        T`\bar{D} = \dfrac{${soma(dens)}}{${usados.length}} = ${media}\u{${un}}`
      );
      if (r.densityStdDev !== null) {
        add(
          L('Quanto os cartões variam entre si?', 'How much do the cards vary?'),
          L('Desvio padrão amostral, com n − 1.', 'Sample standard deviation, with n − 1.'),
          T`s = \sqrt{\dfrac{\sum (D_i - \bar{D})^2}{n - 1}}`,
          T`s = \sqrt{\dfrac{${quadrados.length <= 2 ? quadrados.join(' + ') : T`${quadrados[0]} + \ldots + ${quadrados[quadrados.length - 1]}`}}{${usados.length} - 1}} = ${n(r.densityStdDev)}\u{${un}}`
        );
      }
      if (r.densityCvPct !== null) {
        add(
          L('A distribuição está uniforme?', 'Is the distribution uniform?'),
          L('O CV compara a variação com a média: quanto menor, mais uniforme.', 'CV compares the variation with the mean: lower is more uniform.'),
          T`CV = 100 \cdot \dfrac{s}{\bar{D}}`,
          T`CV = 100 \cdot \dfrac{${n(r.densityStdDev)}}{${media}} = ${n(r.densityCvPct, 1)}\u{%}`,
          { fonteId: 'F-AGROSCOPE' }
        );
      }
      add(
        L('Qual é a cobertura média?', 'What is the mean coverage?'),
        L('Média da área manchada de cada cartão (%).', 'Mean stained area of the cards (%).'),
        T`\bar{C} = \dfrac{\sum C_i}{n}`,
        T`\bar{C} = \dfrac{${soma(usados.map((s) => n(s.coveragePct, 1)))}}{${usados.length}} = ${n(r.coverageMean)}\u{%}`
      );
      const metas: [number | null, number | null, number | null, string][] = [
        [r.targetDensity, r.densityMean, r.targetDensityDiffPct, L('densidade', 'density')],
        [r.targetCoverage, r.coverageMean, r.targetCoverageDiffPct, L('cobertura', 'coverage')],
      ];
      for (const [meta, m, dif, nome] of metas) {
        if (meta === null) continue;
        add(
          L(`Quanto a ${nome} foge da sua meta?`, `How far is ${nome} from your target?`),
          L('A meta é a que você digitou.', 'The target is the one you entered.'),
          T`d = 100 \cdot \dfrac{\bar{x} - x_{${L('meta', 'target')}}}{x_{${L('meta', 'target')}}}`,
          T`d = 100 \cdot \dfrac{${n(m)} - ${enxuto(meta)}}{${enxuto(meta)}} = ${n(dif, 1)}\u{%}`
        );
      }
      break;
    }

    case 'dilutionTank': {
      const r = results.dilutionTank;
      const V = d('sprayVolume');
      const Vu = enxuto(r.usableTankVolume);
      const vutil = L('util', 'use');
      add(
        L('Quanto cabe de calda no tanque?', 'How much mix fits in the tank?'),
        L('Capacidade do tanque (L) vezes a parte que você usa (%).', 'Tank capacity (L) times the part you use (%).'),
        T`V_{${vutil}} = Cap \cdot \dfrac{U}{100}`,
        T`V_{${vutil}} = ${d('tankCapacity')} \cdot \dfrac{${d('usableTankPct')}}{100} = ${Vu}\u{L}`
      );
      add(
        L('Quantos hectares cada tanque faz?', 'How many hectares per tank?'),
        L('V é o volume de calda (L/ha).', 'V is the spray volume (L/ha).'),
        T`A_{${L('tanque', 'tank')}} = \dfrac{V_{${vutil}}}{V}`,
        T`A_{${L('tanque', 'tank')}} = \dfrac{${Vu}}{${V}} = ${n(r.areaPerTank)}\u{ha}`
      );
      add(
        L('Quanta calda a área toda pede?', 'How much mix does the whole area need?'),
        L('Área (ha) vezes o volume de calda (L/ha).', 'Area (ha) times the spray volume (L/ha).'),
        T`C = A \cdot V`,
        T`C = ${d('area')} \cdot ${V} = ${n(r.totalSprayMix, 1)}\u{L}`
      );
      add(
        L('Quantas cargas de tanque?', 'How many tank loads?'),
        L('A parte quebrada é a última carga, com o tanque incompleto.', 'The fraction is the last, partly filled load.'),
        T`N = \dfrac{C}{V_{${vutil}}}`,
        T`N = \dfrac{${n(r.totalSprayMix, 1)}}{${Vu}} = ${n(r.exactLoads)}`,
        { obs: L(`${n(r.fullTanksCount, 0)} carga(s) cheia(s), ${n(r.totalLoadsCount, 0)} no total.`, `${n(r.fullTanksCount, 0)} full load(s), ${n(r.totalLoadsCount, 0)} in total.`) }
      );
      if (r.hasPartialLoad) {
        add(
          L('Quanta calda vai na última carga?', 'How much mix goes in the last load?'),
          L('O que sobra depois das cargas cheias.', 'What is left after the full loads.'),
          T`C_{${L('ult', 'last')}} = C - N_{${L('cheias', 'full')}} \cdot V_{${vutil}}`,
          T`C_{${L('ult', 'last')}} = ${n(r.totalSprayMix, 1)} - ${n(r.fullTanksCount, 0)} \cdot ${Vu} = ${n(r.partialLoadMix, 1)}\u{L}`
        );
      }
      const ult = r.hasPartialLoad;
      for (const p of r.produtosCalculados) {
        const u = p.unit.split('/')[0];
        const dose = enxuto(p.dose);
        add(
          L(`Quanto vai de ${p.nome}?`, `How much ${p.nome}?`),
          L('A dose é a que você digitou, conforme a bula e o receituário.', 'The dose is the one you entered, per label and prescription.'),
          T`P_{total} = \t{${L('dose', 'dose')}} \cdot A` + '\n' + T`P_{${L('tanque', 'tank')}} = \t{dose} \cdot \dfrac{V_{${vutil}}}{V}` + (ult ? '\n' + T`P_{${L('ult', 'last')}} = \t{dose} \cdot \dfrac{C_{${L('ult', 'last')}}}{V}` : ''),
          T`P_{total} = ${dose} \cdot ${d('area')} = ${n(p.total)}\u{${u}}` +
            '\n' +
            T`P_{${L('tanque', 'tank')}} = ${dose} \cdot \dfrac{${Vu}}{${V}} = ${n(p.porTanqueCheio)}\u{${u}}` +
            (ult ? '\n' + T`P_{${L('ult', 'last')}} = ${dose} \cdot \dfrac{${n(r.partialLoadMix, 1)}}{${V}} = ${n(p.naUltimaCarga)}\u{${u}}` : '')
        );
      }
      const liquidos = r.produtosCalculados.filter((p) => p.baseTipo === 'v/v');
      const emLitros = (q: number, unit: string) => (unit === 'mL/ha' ? T`\dfrac{${n(q)}}{1000}` : n(q));
      const menos = (pega: (p: (typeof liquidos)[number]) => number) => liquidos.map((p) => ` - ${emLitros(pega(p), p.unit)}`).join('');
      add(
        L('Quanta água?', 'How much water?'),
        L('A calda menos os produtos líquidos. Produto sólido (kg, g) não desconta água.', 'The mix minus the liquid products. Solids (kg, g) do not displace water.'),
        T`\t{${L('Água', 'Water')}} = \t{${L('Calda', 'Mix')}} - \sum P_{${L('liquidos', 'liquids')}}`,
        T`\t{Total} = ${n(r.totalSprayMix, 1)}${menos((p) => p.total)} = ${n(r.totalWater, 1)}\u{L}` +
          '\n' +
          T`\t{${L('Tanque cheio', 'Full tank')}} = ${Vu}${menos((p) => p.porTanqueCheio)} = ${n(r.waterPerFullTank)}\u{L}` +
          (ult ? '\n' + T`\t{${L('Última carga', 'Last load')}} = ${n(r.partialLoadMix, 1)}${menos((p) => p.naUltimaCarga)} = ${n(r.partialLoadWater)}\u{L}` : '')
      );
      if (liquidos.length > 0) {
        add(
          L('Que parte do tanque é produto líquido?', 'What share of the tank is liquid product?'),
          L('Soma dos líquidos dividida pelo volume útil.', 'Sum of liquids divided by the usable volume.'),
          T`100 \cdot \dfrac{\sum P_{${L('liquidos', 'liquids')}}}{V_{${vutil}}}`,
          T`100 \cdot \dfrac{${liquidos.map((p) => emLitros(p.porTanqueCheio, p.unit)).join(' + ')}}{${Vu}} = ${n(r.liquidVolumePctOfTank)}\u{%}`
        );
      }
      break;
    }

    case 'weatherDeltaT': {
      const r = results.weatherDeltaT;
      const [Ta, ur, alt] = [val('temperature'), val('humidity'), val('altitude')];
      const Tw = r.wetBulbTemp;
      const es = Ta === null ? null : saturationVaporPressure_kPa(Ta);
      const ea = Ta === null || ur === null ? null : actualVaporPressure_kPa(Ta, ur);
      const gama = alt === null ? null : psychrometricConstant_kPa_C(alt);
      const esw = Tw === null ? null : saturationVaporPressure_kPa(Tw);
      const fao = { fonteId: 'F-FAO56' };
      const [k1, k2, k3] = [n(0.6108, 4), n(17.27), n(237.3, 1)];
      const [k4, k5, k6, k7] = [n(101.325, 3), n(0.0065, 4), n(5.26), n(0.000665, 6)];
      add(
        L('Qual é a pressão do ar nesta altitude?', 'What is the air pressure at this altitude?'),
        L('z é a altitude (m).', 'z is the altitude (m).'),
        T`P = ${k4} \cdot (\dfrac{293 - ${k5} \cdot z}{293})^{${k6}}`,
        T`P = ${k4} \cdot (\dfrac{293 - ${k5} \cdot ${d('altitude')}}{293})^{${k6}} = ${n(r.pressureKpa)}\u{kPa}`,
        fao
      );
      add(
        L('Quanto vapor o ar poderia segurar?', 'How much vapor could the air hold?'),
        L('Pressão de vapor de saturação na temperatura T (°C).', 'Saturation vapor pressure at temperature T (°C).'),
        T`e_s(T) = ${k1} \cdot exp(\dfrac{${k2} \cdot T}{T + ${k3}})`,
        T`e_s = ${k1} \cdot exp(\dfrac{${k2} \cdot ${d('temperature')}}{${d('temperature')} + ${k3}}) = ${n(es, 3)}\u{kPa}`,
        fao
      );
      add(
        L('E quanto vapor ele tem agora?', 'And how much does it hold now?'),
        L('A umidade relativa (UR) é a parte ocupada desse limite.', 'Relative humidity (RH) is the occupied share of that limit.'),
        T`e_a = \dfrac{${L('UR', 'RH')}}{100} \cdot e_s`,
        T`e_a = \dfrac{${d('humidity')}}{100} \cdot ${n(es, 3)} = ${n(ea, 3)}\u{kPa}`,
        fao
      );
      add(
        L('Qual é a constante psicrométrica?', 'What is the psychrometric constant?'),
        L('Liga o resfriamento do termômetro úmido à evaporação.', 'Links wet bulb cooling to evaporation.'),
        T`\gamma = ${k7} \cdot P`,
        T`\gamma = ${k7} \cdot ${n(r.pressureKpa)} = ${n(gama, 4)}\u{kPa/°C}`,
        fao
      );
      add(
        L('Qual é a temperatura do bulbo úmido (Tw)?', 'What is the wet bulb temperature (Tw)?'),
        L('É o Tw que faz os dois lados ficarem iguais. O programa procura esse valor por aproximações, dividindo o intervalo ao meio.', 'The Tw that makes both sides equal. The program finds it by repeatedly halving the interval.'),
        T`e_s(T_w) - \gamma \cdot (T - T_w) = e_a`,
        T`T_w = ${n(Tw)}\u{°C}` + '\n' + T`${n(esw, 3)} - ${n(gama, 4)} \cdot (${d('temperature')} - ${n(Tw)}) = ${n(ea, 3)}`,
        { ...fao, obs: L('A segunda linha é a conferência: dá o mesmo valor de vapor do ar.', 'The second line is the check: it returns the same air vapor pressure.') }
      );
      add(
        L('E o Delta T?', 'And Delta T?'),
        L('Diferença entre o ar seco e o bulbo úmido: quanto maior, mais rápido a gota evapora.', 'Dry air minus wet bulb: the larger it is, the faster drops evaporate.'),
        T`\Delta T = T - T_w`,
        T`\Delta T = ${d('temperature')} - ${n(Tw)} = ${n(r.deltaT)}\u{°C}`,
        { fonteId: 'F-GRDC' }
      );
      break;
    }

    case 'operationSim': {
      const r = results.operationSim;
      add(
        L('Quanta calda e quantas cargas?', 'How much mix and how many loads?'),
        L('A é a área (ha), V o volume de calda (L/ha) e Cap a capacidade do tanque (L). As cargas arredondam para cima.', 'A is the area (ha), V the spray volume (L/ha) and Cap the tank capacity (L). Loads round up.'),
        T`C = A \cdot V` + '\n' + T`N = \lceil \dfrac{C}{Cap} \rceil`,
        T`C = ${d('area')} \cdot ${d('sprayVolume')} = ${n(r.totalSprayMix, 0)}\u{L}` + '\n' + T`N = \lceil \dfrac{${n(r.totalSprayMix, 0)}}{${d('tankCapacity')}} \rceil = ${n(r.totalLoads, 0)}`
      );
      add(
        L('Quantas paradas para reabastecer?', 'How many refill stops?'),
        L('Uma a menos que as cargas, porque começa com o tanque cheio.', 'One fewer than the loads, since it starts with a full tank.'),
        T`n = N - 1`,
        T`n = ${n(r.totalLoads, 0)} - 1 = ${n(r.refillStops, 0)}`
      );
      add(
        L('Quanto tempo aplicando?', 'How long spraying?'),
        L('Ce é a capacidade efetiva (ha/h).', 'Ce is the effective capacity (ha/h).'),
        T`T_{${L('aplic', 'spray')}} = \dfrac{A}{C_e}`,
        T`T_{${L('aplic', 'spray')}} = \dfrac{${d('area')}}{${d('operationalCapacity')}} = ${n(r.applicationTimeHours)}\u{h}`
      );
      add(
        L('E parado reabastecendo?', 'And stopped for refills?'),
        L('t é o tempo de cada parada (min).', 't is the time per stop (min).'),
        T`T_{rec} = \dfrac{n \cdot t}{60}`,
        T`T_{rec} = \dfrac{${n(r.refillStops, 0)} \cdot ${d('refillTimeMin')}}{60} = ${n(r.refillTotalTimeHours)}\u{h}`
      );
      add(
        L('Quanto dá no total?', 'What is the total?'),
        L('Não inclui deslocamento até a água nem espera por clima.', 'Does not include travel to water or weather delays.'),
        T`T = T_{${L('aplic', 'spray')}} + T_{rec}`,
        T`T = ${n(r.applicationTimeHours)} + ${n(r.refillTotalTimeHours)} = ${n(r.totalTimeHours)}\u{h}`
      );
      add(
        L('Quanto dura cada tanque?', 'How long does each tank last?'),
        L('Em área e em minutos de aplicação.', 'In area and in spraying minutes.'),
        T`A_{${L('tanque', 'tank')}} = \dfrac{Cap}{V}` + '\n' + T`t_{${L('tanque', 'tank')}} = 60 \cdot \dfrac{A_{${L('tanque', 'tank')}}}{C_e}`,
        T`A_{${L('tanque', 'tank')}} = \dfrac{${d('tankCapacity')}}{${d('sprayVolume')}} = ${n(r.autonomyAreaPerTank)}\u{ha}` +
          '\n' +
          T`t_{${L('tanque', 'tank')}} = 60 \cdot \dfrac{${n(r.autonomyAreaPerTank)}}{${d('operationalCapacity')}} = ${n(r.autonomyTimePerTankMin, 1)}\u{min}`
      );
      const hm = r.heatmap;
      if (hm?.valid) {
        larguraJato(hm.jetWidthM, d('boomHeight'));
        add(
          L('De quanto em quanto a máquina passa?', 'How far apart are the passes?'),
          L('Lp é a largura da passada (m) e S, a sobreposição (%).', 'Lp is the pass width (m) and S, the overlap (%).'),
          T`p = L_p \cdot (1 - \dfrac{S}{100})`,
          T`p = ${d('simPassWidth')} \cdot (1 - \dfrac{${d('simPassOverlapPct')}}{100}) = ${n(hm.passStepM)}\u{m}`,
          { obs: L(`No mapa, as passadas se alternam ${n(hm.erroGuiagemM)} m para cada lado (erro de guiagem).`, `On the map, passes alternate ${n(hm.erroGuiagemM)} m to each side (guidance error).`) }
        );
        add(
          L('O mapa está uniforme?', 'Is the map uniform?'),
          L(`A faixa é cortada em ${n(hm.cols, 0)} colunas; em cada uma somam-se os jatos que chegam. O CV é o desvio padrão (s) dividido pela média.`, `The swath is split into ${n(hm.cols, 0)} columns; the jets reaching each one are added. CV is the standard deviation (s) divided by the mean.`),
          T`CV = 100 \cdot \dfrac{s}{\bar{x}}`,
          T`\bar{x} = ${n(hm.meanPct, 1)}\u{%} \Rightarrow CV = ${n(hm.cvPct, 1)}\u{%}`,
          { obs: L(`Entre as passadas das pontas. No talhão inteiro, com as bordas, o CV é ${n(hm.totalCvPct, 1)} %. É simulação, não medição.`, `Between the outer passes. For the whole field, edges included, CV is ${n(hm.totalCvPct, 1)}%. This is a simulation, not a measurement.`), fonteId: 'F-ISO16122' }
        );
      }
      break;
    }

    case 'droneSprayer': {
      const r = results.droneSprayer;
      const [V, v, f] = [d('droneTargetVolume'), d('droneSpeed'), d('droneSwathWidth')];
      add(
        L('Que vazão o drone precisa soltar?', 'What flow must the drone deliver?'),
        L('V é o volume (L/ha), v a velocidade (km/h) e f a faixa efetiva (m).', 'V is the volume (L/ha), v the speed (km/h) and f the effective swath (m).'),
        T`Q = \dfrac{V \cdot v \cdot f}{600}`,
        T`Q = \dfrac{${V} \cdot ${v} \cdot ${f}}{600} = ${n(r.totalRequiredFlow, 3)}\u{L/min}`
      );
      add(
        L('E cada atomizador?', 'And each atomizer?'),
        L('n é o número de atomizadores.', 'n is the number of atomizers.'),
        T`q = \dfrac{Q}{n}`,
        T`q = \dfrac{${n(r.totalRequiredFlow, 3)}}{${d('droneNumAtomizers')}} = ${n(r.flowPerAtomizer, 3)}\u{L/min}`
      );
      add(
        L('Quanto é a velocidade em m/s?', 'What is the speed in m/s?'),
        L('É a unidade do controle do drone.', 'The unit used on the drone controller.'),
        T`v_{m/s} = \dfrac{v}{${n(3.6, 1)}}`,
        T`v_{m/s} = \dfrac{${v}}{${n(3.6, 1)}} = ${n(r.speedMs)}\u{m/s}`
      );
      add(
        L('Até que velocidade o sistema dá conta?', 'Up to what speed can the system keep up?'),
        L('Com a vazão máxima informada (L/min), mantendo V e f.', 'With the maximum flow entered (L/min), keeping V and f.'),
        T`v_{max} = \dfrac{600 \cdot Q_{max}}{V \cdot f}`,
        T`v_{max} = \dfrac{600 \cdot ${d('droneMaxSystemFlow')}}{${V} \cdot ${f}} = ${n(r.maxSpeedKmh, 1)}\u{km/h}`,
        { obs: L('Limite só da vazão. Não é a velocidade de voo permitida nem a da bula.', 'Flow limit only. Not the permitted flight speed nor the label speed.') }
      );
      add(
        L('Quanto cada tanque rende?', 'How far does each tank go?'),
        L('Em área e em minutos de pulverização.', 'In area and in spraying minutes.'),
        T`A_{${L('tanque', 'tank')}} = \dfrac{Cap}{V}` + '\n' + T`t_{${L('tanque', 'tank')}} = \dfrac{Cap}{Q}`,
        T`A_{${L('tanque', 'tank')}} = \dfrac{${d('droneTankCapacity')}}{${V}} = ${n(r.areaPerTank)}\u{ha}` +
          '\n' +
          T`t_{${L('tanque', 'tank')}} = \dfrac{${d('droneTankCapacity')}}{${n(r.totalRequiredFlow, 3)}} = ${n(r.sprayTimePerTankMin)}\u{min}`
      );
      add(
        L('Quantos voos?', 'How many flights?'),
        L('Arredonda para cima. Conta só o tanque, não a bateria.', 'Rounds up. Counts only the tank, not the battery.'),
        T`N = \lceil \dfrac{A \cdot V}{Cap} \rceil`,
        T`N = \lceil \dfrac{${d('droneArea')} \cdot ${V}}{${d('droneTankCapacity')}} \rceil = ${n(r.numFlights, 0)}`
      );
      add(
        L('Quantos hectares por hora, sem parar?', 'How many hectares per hour, nonstop?'),
        L('Não desconta manobra, troca de bateria nem abastecimento.', 'Turns, battery swaps and refills are not deducted.'),
        T`C_t = \dfrac{v \cdot f}{10}`,
        T`C_t = \dfrac{${v} \cdot ${f}}{10} = ${n(r.theoreticalCapacity)}\u{ha/h}`
      );
      if (r.swathOverlapPct !== null) {
        const m = parseStrictNumber(inputs.droneMeasuredSwath || '', lang);
        add(
          L('Quanto uma passada cobre da outra?', 'How much do the passes overlap?'),
          L('Compara a faixa molhada medida com a faixa usada entre passadas.', 'Compares the measured wetted swath with the swath used between passes.'),
          T`S = 100 \cdot \dfrac{f_{med} - f}{f}`,
          T`S = 100 \cdot \dfrac{${enxuto(m.ok ? m.value : null)} - ${f}}{${f}} = ${n(r.swathOverlapPct, 1)}\u{%}`,
          { fonteId: 'F-EMB474' }
        );
      }
      break;
    }
  }
  return passos;
}
