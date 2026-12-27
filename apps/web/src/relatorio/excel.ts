/**
 * Excel com fórmulas vivas, no formato do IrriCalc: Instruções, Dados (entradas que podem ser mudadas), Cálculo
 * (cada resultado como fórmula, ao lado do valor do motor e de "Confere?"), Passos e Registros.
 * As fórmulas aqui são texto para a planilha; o teste excel.test.ts confere cada uma contra o motor.
 */
import { actualVaporPressure_kPa, psychrometricConstant_kPa_C, saturationVaporPressure_kPa } from 'pulverizacalc-core';
import { EMPRESA, SITE } from '../data/marca';
import { getFonteById } from '../data/fontes';
import type { LimiaresMap } from '../data/limiares';
import { TRANSLATIONS } from '../i18n/translations';
import type { AllCalculatedResults, CalculatorInputs, Language, NumericInputKey, RegistroHistorico } from '../types/calculator';
import { FIELD_SPECS } from '../utils/calculations';
import { parseStrictNumber } from '../utils/formatting';
import { rotuloCampo } from '../utils/rotulos';
import { lerTex, type NoTex } from '../utils/tex';
import type { Aba, Celula } from '../utils/xlsx';
import { extrasDaTela, TELAS_RELATORIO } from './extras';
import { passosDaTela } from './passos';
import { linhasPlanilha } from './planilha';

type Contexto = Parameters<typeof extrasDaTela>[1] & { cultura: string; historico: RegistroHistorico[]; agora: Date };

/** Fórmula em uma linha de texto: frações viram (a)/(b). */
export function texEmTexto(n: NoTex): string {
  const f = (n.f ?? []).map(texEmTexto);
  const grupo = (i: number) => (/^[\p{L}\d.,]+$/u.test(f[i]) ? f[i] : `(${f[i]})`);
  if (n.k === 'mo') return '=+−·±×≈⇒'.includes(n.v ?? '') ? ` ${n.v} ` : (n.v ?? '');
  if (n.k === 'mfrac') return `${grupo(0)}/${grupo(1)}`;
  if (n.k === 'msqrt') return `√(${f[0]})`;
  if (n.k === 'mover') return `${f[0]} médio`;
  if (n.k === 'msub') return `${f[0]}_${f[1]}`;
  if (n.k === 'msup') return `${f[0]}^${f[1]}`;
  return n.v ?? f.join('');
}

export function abasDoExcel(c: Contexto): Aba[] {
  const { lang, inputs, results, limiares } = c;
  const t = TRANSLATIONS[lang];
  const L = (pt: string, en: string) => (lang === 'pt' ? pt : en);
  const cab = (nomes: string[]): Celula[] => nomes.map((v) => ({ v, estilo: 'cabecalho' }));
  const abaDados = L('Dados', 'Inputs');
  const dados: Celula[][] = [cab([L('Entrada', 'Input'), L('Valor (pode mudar)', 'Value (editable)'), L('Unidade', 'Unit')])];
  const calculo: Celula[][] = [cab([L('Grandeza', 'Quantity'), L('Fórmula do Excel (valor)', 'Excel formula (value)'), L('Unidade', 'Unit'), L('Valor do PulverizaCalc', 'PulverizaCalc value'), L('Confere?', 'Matches?')])];
  const feitas = new Map<string, string>();

  /** Escreve a entrada uma vez só e devolve o endereço dela. */
  const entrada = (chave: string, rotulo: string, valor: number, unidade: string): string => {
    const ja = feitas.get(chave);
    if (ja) return ja;
    dados.push([{ v: rotulo }, { v: valor, estilo: 'entrada' }, { v: unidade }]);
    const ref = `${abaDados}!$B$${dados.length}`;
    feitas.set(chave, ref);
    return ref;
  };
  const lista = (chave: string, rotulos: string[], valores: number[], unidade: string): string => {
    const refs = valores.map((v, i) => entrada(`${chave}${i}`, rotulos[i], v, unidade));
    return `${refs[0]}:${refs[refs.length - 1].replace(`${abaDados}!`, '')}`;
  };
  const e = (k: NumericInputKey): string => {
    const p = parseStrictNumber(inputs[k], lang, { allowNegative: FIELD_SPECS[k].allowNegative });
    if (!p.ok) throw new Error(`entrada inválida no Excel: ${k}`);
    return entrada(k, rotuloCampo(k, lang), p.value, FIELD_SPECS[k].unit);
  };
  /** Uma linha do Cálculo; devolve o endereço do resultado. */
  const x = (nome: string, formula: string, unidade: string, app: number | null): string => {
    const r = calculo.length + 1;
    const estilo = unidade === '' && Number.isInteger(app) ? 'normal' : 'decimal';
    calculo.push([
      { v: nome },
      { f: formula, v: app, estilo },
      { v: unidade },
      { v: app, estilo },
      app === null ? {} : { f: `IF(ABS(B${r}-D${r})<=0.0001*ABS(D${r})+0.000001,"${L('sim', 'yes')}","${L('difere', 'differs')}")`, v: L('sim', 'yes') },
    ]);
    return `$B$${r}`;
  };

  const montar: Record<(typeof TELAS_RELATORIO)[number], (r: AllCalculatedResults) => void> = {
    calibration: ({ calibration: r, tireClearance: folga }) => {
      const nLinha = parseStrictNumber(inputs.nozzlesPerRow || '1', lang, { integerOnly: true });
      const linhas = parseStrictNumber(inputs.cropRowSpacing, lang);
      const dirigida = inputs.directedMode && linhas.ok && nLinha.ok && nLinha.value > 0;
      const esp = dirigida
        ? x(L('Espaçamento efetivo (dirigida)', 'Effective spacing (directed)'), `${e('cropRowSpacing')}/${entrada('nozzlesPerRow', L('Bicos por linha', 'Nozzles per row'), nLinha.value, '')}`, 'm', null)
        : e('nozzleSpacing');
      const [q, v, alvo] = [e('nozzleFlow'), e('speed'), e('targetVolume')];
      const V = x(L('Volume aplicado', 'Applied volume'), `600*${q}/(${v}*${esp})`, 'L/ha', r.actualVolume);
      x(L('Desvio do volume-alvo', 'Deviation from target'), `100*(${V}-${alvo})/${alvo}`, '%', r.deviationPct);
      const qReq = x(L('Vazão necessária por bico', 'Required flow per nozzle'), `${alvo}*${v}*${esp}/600`, 'L/min', r.requiredNozzleFlow);
      const a = r.alturaAnalise;
      if (a.wM !== null) {
        const ang = entrada('fanAngle', L('Ângulo do leque', 'Fan angle'), Number(inputs.fanAngle), '°');
        const fator = entrada('fatorH', limiares.alturaHRecOutroFator[lang === 'pt' ? 'labelPt' : 'labelEn'], limiares.alturaHRecOutroFator.valor, '');
        const w = x(L('Largura do jato no alvo', 'Spray width at the target'), `2*${e('boomHeight')}*TAN(RADIANS(${ang}/2))`, 'm', a.wM);
        x(L('Recobrimento (R)', 'Coverage ratio (R)'), `${w}/${esp}`, '', a.recobrimentoR);
        x(L('Sobreposição dos jatos', 'Jet overlap'), `100*(${w}-${esp})/${esp}`, '%', a.sobreposicaoPct);
        const hMin = x(L('Altura mínima sem falha', 'Lowest height without gaps'), `${esp}/TAN(RADIANS(${ang}/2))`, 'm', a.hMinM);
        x(L('Altura de referência do fabricante', 'Manufacturer reference height'), `IF(${ang}=110,${esp},IF(${ang}=80,0.75*${esp}/0.5,${fator}*${hMin}))`, 'm', a.hRecM);
      }
      const col = r.coletaAnalise;
      if (col) {
        const tempo = e('collectionTimeSec');
        const ml = lista('coleta', col.bicos.map((b) => L(`Volume coletado, bico ${b.index}`, `Collected volume, nozzle ${b.index}`)), col.bicos.map((b) => b.ml), 'mL');
        const lim = entrada('limColeta', L('Limite de desvio por bico (Configurações)', 'Deviation limit per nozzle (Settings)'), limiares.coletaBicoAmareloPct.valor, '%');
        const desvios = col.bicos.map((b) => b.dNomPct);
        x(L('Volume esperado por copo', 'Expected volume per cup'), `1000*${qReq}*${tempo}/60`, 'mL', col.vespMl);
        const media = x(L('Vazão média coletada', 'Mean collected flow'), `AVERAGE(${ml})/1000*60/${tempo}`, 'L/min', col.mediasLMin);
        x(L('Volume aplicado pela coleta', 'Applied volume from collection'), `600*${media}/(${v}*${esp})`, 'L/ha', col.taxaRealLHa);
        x(L('Maior desvio entre os bicos', 'Highest nozzle deviation'), `100*(MAX(${ml})/1000*60/${tempo}-${qReq})/${qReq}`, '%', Math.max(...desvios));
        x(L('Menor desvio entre os bicos', 'Lowest nozzle deviation'), `100*(MIN(${ml})/1000*60/${tempo}-${qReq})/${qReq}`, '%', Math.min(...desvios));
        x(L('Bicos fora do limite', 'Nozzles out of limit'), `100*SUMPRODUCT((ROUND(ABS(100*(${ml}/1000*60/${tempo}-${qReq})/${qReq}),9)>${lim})*1)/COUNT(${ml})`, '%', col.pctFora10);
      }
      if (folga.ok) {
        const tr = folga.resultado;
        const E = entrada('cropRowSpacing', rotuloCampo('cropRowSpacing', lang), tr.rowSpacingM, 'm');
        const B = entrada('trackWidth', rotuloCampo('trackWidth', lang), tr.trackWidthM, 'm');
        const fase = x(L('Posição da linha em relação ao centro da máquina', 'Row position from the machine center'), `IF(MOD(MAX(1,ROUND(${B}/${E},0)),2)=0,${E}/2,0)`, 'm', tr.rowPhaseOffsetM);
        const eixos = [
          { p: tr, bitola: B, nome: folga.dianteiro ? L(', eixo traseiro', ', rear axle') : '', chave: 'tireWidth' as const },
          ...(folga.dianteiro
            ? [{ p: folga.dianteiro, bitola: entrada('frontTrackWidth', rotuloCampo('frontTrackWidth', lang), folga.dianteiro.trackWidthM, 'm'), nome: L(', eixo dianteiro', ', front axle'), chave: 'frontTireWidth' as const }]
            : []),
        ];
        for (const { p, bitola, nome, chave } of eixos) {
          const W = entrada(chave, rotuloCampo(chave, lang), p.tireWidthM, 'm');
          const xi = x(`${L('Linha por dentro do pneu', 'Row inside the tire')}${nome}`, `${fase}+INT((${bitola}/2-${fase}+0.000000001)/${E})*${E}`, 'm', p.innerRowM);
          const fi = x(`${L('Folga por dentro', 'Inner clearance')}${nome}`, `${bitola}/2-${W}/2-${xi}`, 'm', p.actualInnerClearanceM);
          const fe = x(`${L('Folga por fora', 'Outer clearance')}${nome}`, `${xi}+${E}-${bitola}/2-${W}/2`, 'm', p.actualOuterClearanceM);
          x(`${L('Menor folga (negativa é sobreposição)', 'Smallest clearance (negative is overlap)')}${nome}`, `MIN(${fi},${fe})`, 'm', p.actualMinClearanceM);
        }
      }
    },
    speedCapacity: ({ speedCapacity: r }) => {
      const tempos = [inputs.timeSec, inputs.timeSecRep2, inputs.timeSecRep3].flatMap((s) => {
        const p = parseStrictNumber(s || '', lang);
        return p.ok && p.value >= 1 && p.value <= 600 ? [p.value] : [];
      });
      const ts = lista('tempo', tempos.map((_, i) => L(`Tempo da passada ${i + 1}`, `Time of pass ${i + 1}`)), tempos, 's');
      const tm = x(L('Tempo médio', 'Mean time'), `AVERAGE(${ts})`, 's', r.avgTimeSec);
      const ms = x(L('Velocidade', 'Speed'), `${e('distance')}/${tm}`, 'm/s', r.speedMs);
      const v = x(L('Velocidade', 'Speed'), `3.6*${ms}`, 'km/h', r.speedKmh);
      const ct = x(L('Capacidade teórica', 'Theoretical capacity'), `${v}*${e('boomWidth')}/10`, 'ha/h', r.theoreticalCapacity);
      const ce = x(L('Capacidade efetiva', 'Effective capacity'), `${ct}*${e('fieldEfficiency')}/100`, 'ha/h', r.effectiveCapacity);
      x(L('Tempo por hectare', 'Time per hectare'), `60/${ce}`, 'min/ha', r.timePerHaMin);
      x(L('Área em 8 horas', 'Area in 8 hours'), `8*${ce}`, 'ha', r.areaIn8h);
    },
    nozzles: ({ nozzles: r }) => {
      const [L_, esp] = [e('boomWidth'), e('nozzleSpacing')];
      const q = x(L('Vazão necessária por bico', 'Required flow per nozzle'), `${e('targetVolume')}*${e('speed')}*${esp}/600`, 'L/min', r.requiredFlowPerNozzle);
      const n = x(L('Bicos na barra', 'Nozzles on the boom'), `ROUND(${L_}/${esp},0)`, '', r.nozzleCount);
      x(L('Vazão total da barra', 'Total boom flow'), `${n}*${q}`, 'L/min', r.totalBoomFlow);
      if (r.rowsCoveredByBoom !== null) x(L('Linhas cobertas pela barra', 'Rows covered by the boom'), `${L_}/${e('cropRowSpacing')}`, '', r.rowsCoveredByBoom);
      const pt = e('workingPressure');
      const qc = x(L('Vazão do bico novo na pressão de trabalho', 'New nozzle flow at working pressure'), `${e('nominalNozzleFlow')}*SQRT(${pt}/${e('referencePressure')})`, 'L/min', r.correctedNominalFlow);
      x(L('Pressão necessária', 'Required pressure'), `${pt}*(${q}/${qc})^2`, 'bar', r.requiredPressure);
      x(L('Desvio da regulagem', 'Setting deviation'), `100*(${qc}-${q})/${q}`, '%', r.regulationDeviationPct);
      x(L('Desgaste do bico', 'Nozzle wear'), `100*(${e('measuredNozzleFlow')}-${qc})/${qc}`, '%', r.wearPct);
    },
    dropletUniformity: ({ dropletUniformity: r }) => {
      const campo = r.samples.filter((s) => !s.isControlCard);
      const usados = campo.length > 0 ? campo : r.samples;
      const nomes = usados.map((s, i) => s.position || L(`Cartão ${i + 1}`, `Card ${i + 1}`));
      const [N, A, C] = [
        lista('gotas', nomes.map((p) => `${L('Gotas contadas', 'Drops counted')}, ${p}`), usados.map((s) => s.count), ''),
        lista('areaPapel', nomes.map((p) => `${L('Área contada', 'Area counted')}, ${p}`), usados.map((s) => s.areaCm2), 'cm²'),
        lista('cobertura', nomes.map((p) => `${L('Cobertura', 'Coverage')}, ${p}`), usados.map((s) => s.coveragePct), '%'),
      ];
      const un = L('gotas/cm²', 'drops/cm²');
      const media = x(L('Densidade média', 'Mean density'), `SUMPRODUCT(${N}/${A})/COUNT(${N})`, un, r.densityMean);
      if (r.densityStdDev !== null) {
        const s = x(L('Desvio padrão amostral', 'Sample standard deviation'), `SQRT(SUMPRODUCT((${N}/${A}-${media})^2)/(COUNT(${N})-1))`, un, r.densityStdDev);
        if (r.densityCvPct !== null) x(L('Coeficiente de variação (CV)', 'Coefficient of variation (CV)'), `100*${s}/${media}`, '%', r.densityCvPct);
      }
      const cob = x(L('Cobertura média', 'Mean coverage'), `AVERAGE(${C})`, '%', r.coverageMean);
      if (r.targetDensity !== null) x(L('Densidade: diferença para a sua meta', 'Density: difference from your target'), `100*(${media}/${entrada('metaDens', L('Sua meta de densidade', 'Your density target'), r.targetDensity, un)}-1)`, '%', r.targetDensityDiffPct);
      if (r.targetCoverage !== null) x(L('Cobertura: diferença para a sua meta', 'Coverage: difference from your target'), `100*(${cob}/${entrada('metaCob', L('Sua meta de cobertura', 'Your coverage target'), r.targetCoverage, '%')}-1)`, '%', r.targetCoverageDiffPct);
    },
    dilutionTank: ({ dilutionTank: r }) => {
      const [V, A] = [e('sprayVolume'), e('area')];
      const vu = x(L('Volume útil do tanque', 'Usable tank volume'), `${e('tankCapacity')}*${e('usableTankPct')}/100`, 'L', r.usableTankVolume);
      x(L('Área por tanque', 'Area per tank'), `${vu}/${V}`, 'ha', r.areaPerTank);
      const calda = x(L('Calda total', 'Total mix'), `${A}*${V}`, 'L', r.totalSprayMix);
      const cargas = x(L('Cargas (exatas)', 'Loads (exact)'), `${calda}/${vu}`, '', r.exactLoads);
      const cheias = x(L('Cargas cheias', 'Full loads'), `INT(${cargas}+0.000000001)`, '', r.fullTanksCount);
      const ult = x(L('Calda da última carga (parcial)', 'Mix in the last (partial) load'), `IF(${cargas}-${cheias}<0.000001,0,${calda}-${cheias}*${vu})`, 'L', r.partialLoadMix);
      const liquidos: { total: string; tanque: string; ultima: string }[] = [];
      for (const p of r.produtosCalculados) {
        const u = p.unit.split('/')[0];
        const dose = entrada(`dose:${p.id}`, `${L('Dose digitada', 'Dose entered')}, ${p.nome}`, p.dose, p.unit);
        const total = x(`${p.nome}: ${L('total na área', 'total for the area')}`, `${dose}*${A}`, u, p.total);
        const tanque = x(`${p.nome}: ${L('por tanque cheio', 'per full tank')}`, `${dose}*${vu}/${V}`, u, p.porTanqueCheio);
        const ultima = x(`${p.nome}: ${L('na última carga', 'in the last load')}`, `${dose}*${ult}/${V}`, u, p.naUltimaCarga);
        const litros = (ref: string) => (p.unit === 'mL/ha' ? `${ref}/1000` : ref);
        if (p.baseTipo === 'v/v') liquidos.push({ total: litros(total), tanque: litros(tanque), ultima: litros(ultima) });
      }
      const menos = (k: 'total' | 'tanque' | 'ultima') => liquidos.map((l) => `-${l[k]}`).join('');
      x(L('Água total', 'Total water'), `${calda}${menos('total')}`, 'L', r.totalWater);
      x(L('Água por tanque cheio', 'Water per full tank'), `${vu}${menos('tanque')}`, 'L', r.waterPerFullTank);
      x(L('Água na última carga', 'Water in the last load'), `${ult}${menos('ultima')}`, 'L', r.partialLoadWater);
      if (liquidos.length > 0) x(L('Produto líquido no tanque', 'Liquid product in the tank'), `100*(${liquidos.map((l) => l.tanque).join('+')})/${vu}`, '%', r.liquidVolumePctOfTank);
    },
    weatherDeltaT: ({ weatherDeltaT: r }) => {
      const [T, ur, z] = [e('temperature'), e('humidity'), e('altitude')];
      const num = (k: NumericInputKey) => {
        const p = parseStrictNumber(inputs[k], lang, { allowNegative: true });
        return p.ok ? p.value : 0;
      };
      const es = (ref: string) => `0.6108*EXP(17.27*${ref}/(${ref}+237.3))`;
      const P = x(L('Pressão do ar', 'Air pressure'), `101.325*((293-0.0065*${z})/293)^5.26`, 'kPa', r.pressureKpa);
      const eS = x(L('Pressão de vapor de saturação (es)', 'Saturation vapor pressure (es)'), es(T), 'kPa', saturationVaporPressure_kPa(num('temperature')));
      const eA = x(L('Pressão de vapor do ar (ea)', 'Actual vapor pressure (ea)'), `${ur}/100*${eS}`, 'kPa', actualVaporPressure_kPa(num('temperature'), num('humidity')));
      const g = x(L('Constante psicrométrica', 'Psychrometric constant'), `0.000665*${P}`, 'kPa/°C', psychrometricConstant_kPa_C(num('altitude')));
      let tw = T;
      const PASSOS = [1, 2, 3, 4, 5, 6];
      for (const i of PASSOS) {
        const ultimo = i === PASSOS.length;
        tw = x(
          ultimo ? L('Temperatura do bulbo úmido (Tw)', 'Wet bulb temperature (Tw)') : L(`Bulbo úmido, aproximação ${i}`, `Wet bulb, approximation ${i}`),
          `${tw}-(${es(tw)}-${g}*(${T}-${tw})-${eA})/(${es(tw)}*17.27*237.3/(${tw}+237.3)^2+${g})`,
          '°C',
          ultimo ? r.wetBulbTemp : null
        );
      }
      x('Delta T', `${T}-${tw}`, '°C', r.deltaT);
    },
    operationSim: ({ operationSim: r }) => {
      const [A, V, cap, ce] = [e('area'), e('sprayVolume'), e('tankCapacity'), e('operationalCapacity')];
      const calda = x(L('Calda total', 'Total mix'), `${A}*${V}`, 'L', r.totalSprayMix);
      const N = x(L('Cargas', 'Loads'), `MAX(1,ROUNDUP(${calda}/${cap}-0.000000001,0))`, '', r.totalLoads);
      const n = x(L('Paradas para reabastecer', 'Refill stops'), `${N}-1`, '', r.refillStops);
      const ta = x(L('Tempo aplicando', 'Spraying time'), `${A}/${ce}`, 'h', r.applicationTimeHours);
      const tr = x(L('Tempo reabastecendo', 'Refill time'), `${n}*${e('refillTimeMin')}/60`, 'h', r.refillTotalTimeHours);
      x(L('Tempo total', 'Total time'), `${ta}+${tr}`, 'h', r.totalTimeHours);
      const at = x(L('Área por tanque', 'Area per tank'), `${cap}/${V}`, 'ha', r.autonomyAreaPerTank);
      x(L('Tempo por tanque', 'Time per tank'), `60*${at}/${ce}`, 'min', r.autonomyTimePerTankMin);
      if (r.heatmap?.valid) x(L('Distância entre passadas', 'Distance between passes'), `${e('simPassWidth')}*(1-${e('simPassOverlapPct')}/100)`, 'm', r.heatmap.passStepM);
    },
    droneSprayer: ({ droneSprayer: r }) => {
      const [V, v, f, cap] = [e('droneTargetVolume'), e('droneSpeed'), e('droneSwathWidth'), e('droneTankCapacity')];
      const Q = x(L('Vazão total', 'Total flow'), `${V}*${v}*${f}/600`, 'L/min', r.totalRequiredFlow);
      x(L('Vazão por atomizador', 'Flow per atomizer'), `${Q}/${e('droneNumAtomizers')}`, 'L/min', r.flowPerAtomizer);
      x(L('Velocidade', 'Speed'), `${v}/3.6`, 'm/s', r.speedMs);
      x(L('Velocidade máxima pela vazão', 'Maximum speed by flow'), `600*${e('droneMaxSystemFlow')}/(${V}*${f})`, 'km/h', r.maxSpeedKmh);
      x(L('Área por tanque', 'Area per tank'), `${cap}/${V}`, 'ha', r.areaPerTank);
      x(L('Tempo por tanque', 'Time per tank'), `${cap}/${Q}`, 'min', r.sprayTimePerTankMin);
      x(L('Voos', 'Flights'), `MAX(1,ROUNDUP(${e('droneArea')}*${V}/${cap}-0.000000001,0))`, '', r.numFlights);
      x(L('Capacidade teórica', 'Theoretical capacity'), `${v}*${f}/10`, 'ha/h', r.theoreticalCapacity);
      const m = parseStrictNumber(inputs.droneMeasuredSwath || '', lang);
      if (r.swathOverlapPct !== null && m.ok) x(L('Sobreposição entre passadas', 'Overlap between passes'), `100*(${entrada('faixaMedida', L('Faixa molhada medida', 'Measured wetted swath'), m.value, 'm')}-${f})/${f}`, '%', r.swathOverlapPct);
    },
  };

  const passos: Celula[][] = [cab([L('Tela', 'Screen'), L('Pergunta', 'Question'), L('Explicação', 'Explanation'), L('Fórmula', 'Formula'), L('Com os seus valores', 'With your values'), L('Fonte', 'Source')])];
  const linear = (tex: string) => tex.split('\n').map((l) => texEmTexto(lerTex(l)).trim()).join('\n').replace(/ médio/g, L(' médio', ' mean'));
  for (const tela of TELAS_RELATORIO) {
    const nome = t.sidebar.items[tela];
    calculo.push([{ v: nome, estilo: 'secao' }]);
    if (results[tela].valid) montar[tela](results);
    else calculo.push([{ v: extrasDaTela(tela, c).bloqueio ?? '' }]);
    for (const p of passosDaTela(tela, c)) {
      passos.push([p.titulo && nome, p.titulo, [p.explicacao, p.obs].filter(Boolean).join(' '), linear(p.formula), p.conta && linear(p.conta), p.fonteId ? `${p.fonteId}, ${getFonteById(p.fonteId)?.titulo}` : ''].map((v) => ({ v })));
    }
  }

  const registros = linhasPlanilha(c).map((l, i) =>
    l.map((v, j): Celula => {
      if (i === 0) return { v, estilo: 'cabecalho' };
      const p = parseStrictNumber(v, lang, { allowNegative: true });
      return { v: j >= 6 && p.ok ? p.value : v };
    })
  );
  const instrucoes: Celula[][] = [
    [{ v: L('PulverizaCalc: cálculos com fórmulas', 'PulverizaCalc: calculations with formulas'), estilo: 'titulo' }],
    ...[
      L('Esta planilha foi gerada pelo PulverizaCalc com as fórmulas do cálculo, para você conferir e reaproveitar.', 'This workbook was generated by PulverizaCalc with the calculation formulas, for you to check and reuse.'),
      L('Aba Dados: as entradas, em verde claro. Mude os valores e as contas se atualizam.', 'Inputs sheet: the entries, in light green. Change the values and the results update.'),
      L("Aba Cálculo: cada resultado é uma fórmula do Excel. 'Confere?' compara com o que o programa calculou: diz 'sim' até você mudar um dado, e depois 'difere'.", "Calculation sheet: each result is an Excel formula. 'Matches?' compares it with the program value: it says 'yes' until you change an input, then 'differs'."),
      L("Aba Passos: o 'Como foi calculado' em texto, com as fontes. Mostra os valores do momento em que a planilha foi gerada.", "Steps sheet: 'How it was calculated' as text, with sources. It shows the values at the time the workbook was generated."),
      L('Aba Registros: a situação atual e os registros salvos no histórico, só com valores.', 'Records sheet: the current situation and the saved history records, values only.'),
      L('O mapa de uniformidade da simulação não vira fórmula: ele soma os jatos em milhares de colunas. O CV dele está na aba Passos.', 'The simulation uniformity map is not a formula: it adds the jets over thousands of columns. Its CV is in the Steps sheet.'),
      t.knowledge.footerDisclaimer,
      `${EMPRESA} · ${SITE}`,
    ].map((v): Celula[] => [{ v }]),
  ];
  return [
    { nome: L('Instruções', 'Instructions'), larguras: [120], linhas: instrucoes },
    { nome: abaDados, larguras: [52, 20, 14], linhas: dados, congelar: true },
    { nome: L('Cálculo', 'Calculation'), larguras: [52, 26, 14, 24, 12], linhas: calculo, congelar: true },
    { nome: L('Passos', 'Steps'), larguras: [24, 44, 70, 44, 60, 44], linhas: passos, congelar: true },
    { nome: L('Registros', 'Records'), larguras: registros[0].map(() => 18), linhas: registros, congelar: true },
  ];
}
