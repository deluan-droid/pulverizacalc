/** Planilha (CSV) do relatório: a situação atual e, abaixo, cada registro do histórico recalculado pelo motor. */
import { cloneDefaultLimiares, type LimiaresMap } from '../data/limiares';
import { TRANSLATIONS } from '../i18n/translations';
import type { AllCalculatedResults, CalculatorInputs, Language, RegistroHistorico } from '../types/calculator';
import { calculateAll, validateDropletSamples, validateInputs } from '../utils/calculations';
import { formatDateTime, formatNumber } from '../utils/formatting';

type Linha = { quando: Date; cultura: string; talhao: string; inputs: CalculatorInputs; r: AllCalculatedResults };

/** O registro guarda vírgula ou ponto conforme o idioma em que foi salvo: vale o idioma que lê mais campos. */
export function idiomaDoRegistro(inputs: CalculatorInputs, atual: Language): Language {
  const outro: Language = atual === 'pt' ? 'en' : 'pt';
  const erros = (lang: Language) => Object.keys(validateInputs(inputs, lang)).length;
  return erros(outro) < erros(atual) ? outro : atual;
}

function resultadosDoRegistro(rec: RegistroHistorico, atual: Language, limiares: LimiaresMap): AllCalculatedResults {
  const lang = idiomaDoRegistro(rec.inputs, atual);
  return calculateAll(rec.inputs, lang, validateInputs(rec.inputs, lang), validateDropletSamples(rec.inputs.dropletSamples, lang), limiares);
}

/** Texto digitado que começa com = + - @ viraria fórmula ao abrir na planilha. */
const texto = (s: string) => (/^[=+\-@\t\r]/.test(s) ? `'${s}` : s);

export function linhasPlanilha(c: {
  lang: Language;
  inputs: CalculatorInputs;
  results: AllCalculatedResults;
  cultura: string;
  historico: RegistroHistorico[];
  agora: Date;
  limiares?: LimiaresMap;
}): string[][] {
  const { lang } = c;
  const t = TRANSLATIONS[lang];
  const L = (pt: string, en: string) => (lang === 'pt' ? pt : en);
  const n = (ok: boolean, v: number | null, casas: number) => (ok && v !== null ? formatNumber(v, lang, casas, { semMilhar: true }) : '');
  const colunas: [string, (l: Linha) => string][] = [
    [L('Data e hora', 'Date and time'), (l) => formatDateTime(l.quando, lang)],
    [L('Cultura', 'Crop'), (l) => texto(l.cultura)],
    [L('Talhão', 'Field'), (l) => texto(l.talhao)],
    [L('Estádio', 'Stage'), (l) => texto(l.inputs.estadio || '')],
    [L('Operador', 'Operator'), (l) => texto(l.inputs.operador || '')],
    [L('Responsável técnico', 'Technical lead'), (l) => texto(l.inputs.responsavelTecnico || '')],
    [L('Volume aplicado (L/ha)', 'Applied volume (L/ha)'), ({ r }) => n(r.calibration.valid, r.calibration.actualVolume, 1)],
    [L('Desvio da calibração (%)', 'Calibration deviation (%)'), ({ r }) => n(r.calibration.valid, r.calibration.deviationPct, 1)],
    [L('Velocidade (km/h)', 'Speed (km/h)'), ({ r }) => n(r.speedCapacity.valid, r.speedCapacity.speedKmh, 2)],
    [L('Capacidade efetiva (ha/h)', 'Effective capacity (ha/h)'), ({ r }) => n(r.speedCapacity.valid, r.speedCapacity.effectiveCapacity, 2)],
    [L('Vazão necessária por bico (L/min)', 'Required flow per nozzle (L/min)'), ({ r }) => n(r.nozzles.valid, r.nozzles.requiredFlowPerNozzle, 3)],
    [L('Pressão necessária (bar)', 'Required pressure (bar)'), ({ r }) => n(r.nozzles.valid, r.nozzles.requiredPressure, 2)],
    [L('Desgaste do bico (%)', 'Nozzle wear (%)'), ({ r }) => n(r.nozzles.valid, r.nozzles.wearPct, 1)],
    [L('Papel: densidade média (gotas/cm²)', 'Paper: mean density (drops/cm²)'), ({ r }) => n(r.dropletUniformity.valid, r.dropletUniformity.densityMean, 1)],
    [L('Papel: CV (%)', 'Paper: CV (%)'), ({ r }) => n(r.dropletUniformity.valid, r.dropletUniformity.densityCvPct, 1)],
    [L('Papel: cobertura média (%)', 'Paper: mean coverage (%)'), ({ r }) => n(r.dropletUniformity.valid, r.dropletUniformity.coverageMean, 1)],
    [L('Calda total (L)', 'Total mix (L)'), ({ r }) => n(r.dilutionTank.valid, r.dilutionTank.totalSprayMix, 1)],
    [L('Água total (L)', 'Total water (L)'), ({ r }) => n(r.dilutionTank.valid, r.dilutionTank.totalWater, 1)],
    ['Delta T (°C)', ({ r }) => n(r.weatherDeltaT.valid, r.weatherDeltaT.deltaT, 2)],
    [L('Simulação: cargas', 'Simulation: loads'), ({ r }) => n(r.operationSim.valid, r.operationSim.totalLoads, 0)],
    [L('Simulação: tempo total (h)', 'Simulation: total time (h)'), ({ r }) => n(r.operationSim.valid, r.operationSim.totalTimeHours, 2)],
    [L('Drone: vazão total (L/min)', 'Drone: total flow (L/min)'), ({ r }) => n(r.droneSprayer.valid, r.droneSprayer.totalRequiredFlow, 2)],
    [L('Drone: voos', 'Drone: flights'), ({ r }) => n(r.droneSprayer.valid, r.droneSprayer.numFlights, 0)],
    [L('Drone: capacidade teórica (ha/h)', 'Drone: theoretical capacity (ha/h)'), ({ r }) => n(r.droneSprayer.valid, r.droneSprayer.theoreticalCapacity, 2)],
  ];
  const limiares = c.limiares ?? cloneDefaultLimiares();
  const linhas: Linha[] = [
    { quando: c.agora, cultura: c.cultura, talhao: c.inputs.fieldPlotId || '', inputs: c.inputs, r: c.results },
    ...c.historico.map((rec) => ({
      quando: new Date(rec.dataHora),
      cultura: t.context.crops[rec.inputs.cropType] ?? rec.cultura,
      talhao: rec.talhao,
      inputs: rec.inputs,
      r: resultadosDoRegistro(rec, lang, limiares),
    })),
  ];
  return [colunas.map(([nome]) => nome), ...linhas.map((l) => colunas.map(([, valor]) => valor(l)))];
}

/** BOM e ponto e vírgula: o Excel em português abre direto, com acento e em colunas. */
export const textoCsv = (linhas: string[][]): string =>
  '\uFEFF' + linhas.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(';')).join('\r\n');
