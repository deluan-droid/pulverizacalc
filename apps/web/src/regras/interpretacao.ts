/**
 * Assistente de interpretação por regras: sem IA, determinístico, offline.
 * Recebe o resultado que a tela já calculou, as entradas e os limiares do usuário, e devolve
 * frases { nivel, texto, origem }. Só compara; não faz conta: todo número vem do resultado
 * (do motor) ou das entradas. Não indica produto nem dose; para equipamento diz "conferir".
 * Cada frase mostra a origem (resultado, limiar com valor, fonte).
 */
import {
  fraction_to_percent,
  refillTimeShare,
} from 'pulverizacalc-core';
import type { Issue, PaperImageResult } from 'pulverizacalc-core';
import type { LimiarKey, LimiaresMap } from '../data/limiares';
import type {
  AllCalculatedResults,
  CalculatorInputs,
  DropletSampleValidationMap,
  FieldValidationMap,
  Language,
  NumericInputKey,
  ScreenId,
} from '../types/calculator';
import { formatHoursMinutes, formatNumber, parseStrictNumber } from '../utils/formatting';
import { valeFaixaInducao } from '../calc/clima';
import { lerLimitesBula, limitesExcedidos, type CondicoesOperacao } from '../calc/registroOperacao';
import { mensagemBloqueio, rotuloCampo } from '../utils/rotulos';

export type TelaCalculo = Exclude<ScreenId, 'report' | 'settings' | 'sources'>;
export type NivelFrase = 'ok' | 'atencao' | 'info' | 'bloqueado';

export interface Frase {
  nivel: NivelFrase;
  texto: string;
  /** De onde vem a frase: resultado usado, limiar com valor e fonte. */
  origem: string;
}

export interface EntradaInterpretacao {
  tela: TelaCalculo;
  lang: Language;
  resultados: AllCalculatedResults;
  entradas: CalculatorInputs;
  limiares: LimiaresMap;
  errors: FieldValidationMap;
  sampleErrors: DropletSampleValidationMap;
}

/** Contexto de uma interpretação: formatadores e leitores já presos ao idioma e aos limiares. */
interface Ctx {
  lang: Language;
  r: AllCalculatedResults;
  e: CalculatorInputs;
  L: LimiaresMap;
  /** Escolhe o texto do idioma. */
  t: (pt: string, en: string) => string;
  /** Número formatado no idioma. */
  n: (v: number | null | undefined, d?: number) => string;
  /** Valor de um campo de entrada, ou null se vazio ou inválido. */
  num: (k: NumericInputKey | 'maxMachineSpeed' | 'droneLabelMinRate' | 'droneLabelHeight') => number | null;
  /** Valor atual do limiar (número). */
  v: (k: LimiarKey) => number;
  /** Valor do limiar formatado, com unidade. */
  lv: (k: LimiarKey) => string;
  /** Origem: resultado + limiares (rótulo, valor, unidade, fonte). */
  o: (resultado: string, ...lims: LimiarKey[]) => string;
}

function criaCtx(inp: EntradaInterpretacao): Ctx {
  const { lang, resultados: r, entradas: e, limiares: L } = inp;
  const t = (pt: string, en: string) => (lang === 'pt' ? pt : en);
  const n = (v: number | null | undefined, d = 1) => formatNumber(v, lang, d);
  const num: Ctx['num'] = (k) => {
    const p = parseStrictNumber(String(e[k] ?? ''), lang);
    return p.ok ? p.value : null;
  };
  const v = (k: LimiarKey) => L[k].valor;
  const lv = (k: LimiarKey) => `${formatNumber(L[k].valor, lang, 2, { trimTrailingZeros: true })} ${L[k].unidade}`;
  const o = (resultado: string, ...lims: LimiarKey[]) => {
    const partes = lims.map((k) => `${lang === 'pt' ? L[k].labelPt : L[k].labelEn} = ${lv(k)} (${L[k].fonteId})`);
    const base = `${t('Resultado', 'Result')}: ${resultado}`;
    return partes.length ? `${base}. ${t('Limiar em Configurações', 'Threshold in Settings')}: ${partes.join('; ')}.` : `${base}.`;
  };
  return { lang, r, e, L, t, n, num, v, lv, o };
}

const ok = (texto: string, origem: string): Frase => ({ nivel: 'ok', texto, origem });
const aten = (texto: string, origem: string): Frase => ({ nivel: 'atencao', texto, origem });
const info = (texto: string, origem: string): Frase => ({ nivel: 'info', texto, origem });

/** "dentro" ou "fora" conforme a condição, no idioma. */
const dentroFora = (c: Ctx, dentro: boolean) => (dentro ? c.t('dentro', 'within') : c.t('fora', 'outside'));
const acimaAbaixo = (c: Ctx, positivo: boolean) => (positivo ? c.t('acima', 'above') : c.t('abaixo', 'below'));

// ---------------------------------------------------------------------------
// Calibração
// ---------------------------------------------------------------------------
function calibracao(c: Ctx): Frase[] {
  const res = c.r.calibration;
  const fs: Frase[] = [];
  const desvio = res.deviationPct as number;
  const abs = Math.abs(desvio);
  const alvo = c.num('targetVolume');
  const lado = desvio === 0 ? '' : c.t(` ${desvio > 0 ? 'acima' : 'abaixo'} da meta`, ` ${desvio > 0 ? 'above' : 'below'} the target`);
  const quanto = desvio === 0 ? c.t('igual à meta', 'equal to the target') : `${c.n(abs, 1)} %${lado}`;
  let faixa: string;
  if (abs <= c.v('calibracaoDesvioVerdePct')) {
    faixa = c.t(`dentro da sua tolerância de ${c.lv('calibracaoDesvioVerdePct')}`, `within your tolerance of ${c.lv('calibracaoDesvioVerdePct')}`);
  } else if (abs <= c.v('calibracaoDesvioAmareloPct')) {
    faixa = c.t(
      `acima da sua tolerância de ${c.lv('calibracaoDesvioVerdePct')}, ainda dentro do limite de alerta de ${c.lv('calibracaoDesvioAmareloPct')}`,
      `above your tolerance of ${c.lv('calibracaoDesvioVerdePct')}, still within the alert limit of ${c.lv('calibracaoDesvioAmareloPct')}`
    );
  } else {
    faixa = c.t(`acima do limite de alerta de ${c.lv('calibracaoDesvioAmareloPct')}`, `above the alert limit of ${c.lv('calibracaoDesvioAmareloPct')}`);
  }
  const meta = alvo === null ? '' : c.t(` (meta ${c.n(alvo, 1)} L/ha)`, ` (target ${c.n(alvo, 1)} L/ha)`);
  fs.push(
    (abs <= c.v('calibracaoDesvioVerdePct') ? ok : aten)(
      c.t(`Taxa real ${c.n(res.actualVolume, 1)} L/ha${meta}, ${quanto}, ${faixa}.`, `Actual rate ${c.n(res.actualVolume, 1)} L/ha${meta}, ${quanto}, ${faixa}.`),
      c.o(c.t('taxa real e desvio da calibração', 'actual rate and deviation of the calibration'), 'calibracaoDesvioVerdePct', 'calibracaoDesvioAmareloPct')
    )
  );
  const q = c.num('nozzleFlow');
  fs.push(
    info(
      c.t(
        `Para atingir a meta com a velocidade e o espaçamento informados, a vazão por bico seria ${c.n(res.requiredNozzleFlow, 2)} L/min; a informada foi ${c.n(q, 2)} L/min.`,
        `To reach the target with the speed and spacing entered, the flow per nozzle would be ${c.n(res.requiredNozzleFlow, 2)} L/min; the one entered was ${c.n(q, 2)} L/min.`
      ),
      c.o(c.t('vazão necessária por bico', 'required flow per nozzle'))
    )
  );
  const spd = c.num('speed');
  if (spd !== null && spd > c.v('velocidadeAvisoKmH')) {
    fs.push(
      aten(
        c.t(`Velocidade ${c.n(spd, 1)} km/h, acima do aviso de ${c.lv('velocidadeAvisoKmH')} definido em Configurações.`, `Speed ${c.n(spd, 1)} km/h, above the warning of ${c.lv('velocidadeAvisoKmH')} set in Settings.`),
        c.o(c.t('velocidade informada', 'speed entered'), 'velocidadeAvisoKmH')
      )
    );
  }
  const alt = res.alturaAnalise;
  const h = c.num('boomHeight');
  if (alt.hMinM !== null && h !== null) {
    const abaixo = h < alt.hMinM;
    fs.push(
      (abaixo ? aten : ok)(
        c.t(
          `Altura da barra ${c.n(h, 2)} m, ${abaixo ? 'abaixo' : 'igual ou acima'} da altura mínima de ${c.n(alt.hMinM, 2)} m calculada para o leque informado${abaixo ? ': conferir a sobreposição dos jatos' : ''}.`,
          `Boom height ${c.n(h, 2)} m, ${abaixo ? 'below' : 'at or above'} the minimum height of ${c.n(alt.hMinM, 2)} m calculated for the fan entered${abaixo ? ': check the jet overlap' : ''}.`
        ),
        c.o(c.t('análise de altura da calibração', 'height analysis of the calibration'), 'alturaToleranciaCm')
      )
    );
  }
  const col = res.coletaAnalise;
  if (col && col.bicos.length > 0) {
    const maior = col.bicos.reduce((a, b) => (Math.abs(b.dNomPct) > Math.abs(a.dNomPct) ? b : a));
    const dentro = Math.abs(maior.dNomPct) <= c.v('coletaBicoVerdePct');
    const lim = c.t(
      dentro
        ? `dentro do limite verde de ${c.lv('coletaBicoVerdePct')}`
        : Math.abs(maior.dNomPct) <= c.v('coletaBicoAmareloPct')
          ? `acima do limite verde de ${c.lv('coletaBicoVerdePct')}, até o limite de ${c.lv('coletaBicoAmareloPct')}`
          : `acima do limite de ${c.lv('coletaBicoAmareloPct')} definido em Configurações`,
      dentro
        ? `within the green limit of ${c.lv('coletaBicoVerdePct')}`
        : Math.abs(maior.dNomPct) <= c.v('coletaBicoAmareloPct')
          ? `above the green limit of ${c.lv('coletaBicoVerdePct')}, up to the limit of ${c.lv('coletaBicoAmareloPct')}`
          : `above the limit of ${c.lv('coletaBicoAmareloPct')} set in Settings`
    );
    fs.push(
      (dentro ? ok : aten)(
        c.t(
          `Coleta: maior desvio no bico ${maior.index}, ${c.n(maior.dNomPct, 1)} % em relação à vazão necessária para a meta, ${lim}${dentro ? '' : '; conferir a ponta e o filtro'}.`,
          `Collection: largest deviation on nozzle ${maior.index}, ${c.n(maior.dNomPct, 1)} % against the flow needed for the target, ${lim}${dentro ? '' : '; check the tip and strainer'}.`
        ),
        c.o(c.t('coleta por bico', 'per-nozzle collection'), 'coletaBicoVerdePct', 'coletaBicoAmareloPct')
      )
    );
    const muitosFora = col.pctFora10 > c.v('coletaMaxBicosForaPct');
    fs.push(
      (muitosFora ? aten : ok)(
        c.t(
          `${c.n(col.pctFora10, 0)} % dos bicos medidos estão fora do limite, ${muitosFora ? 'acima' : 'dentro'} do máximo de ${c.lv('coletaMaxBicosForaPct')}${muitosFora ? '; conferir a pressão e o jogo de pontas' : ''}.`,
          `${c.n(col.pctFora10, 0)} % of the measured nozzles are outside the limit, ${muitosFora ? 'above' : 'within'} the maximum of ${c.lv('coletaMaxBicosForaPct')}${muitosFora ? '; check the pressure and the nozzle set' : ''}.`
        ),
        c.o(c.t('parcela de bicos fora na coleta', 'share of nozzles outside in the collection'), 'coletaMaxBicosForaPct')
      )
    );
    if (col.bicos.length < c.v('coletaMinBicos')) {
      fs.push(
        aten(
          c.t(
            `Só ${col.bicos.length} bicos medidos; o mínimo definido em Configurações é ${c.lv('coletaMinBicos')}.`,
            `Only ${col.bicos.length} nozzles measured; the minimum set in Settings is ${c.lv('coletaMinBicos')}.`
          ),
          c.o(c.t('número de bicos na coleta', 'number of nozzles in the collection'), 'coletaMinBicos')
        )
      );
    }
  }
  return fs;
}

// ---------------------------------------------------------------------------
// Velocidade e capacidade
// ---------------------------------------------------------------------------
function velocidade(c: Ctx): Frase[] {
  const res = c.r.speedCapacity;
  const fs: Frase[] = [];
  fs.push(
    info(
      c.t(
        `Velocidade medida ${c.n(res.speedKmh, 2)} km/h (${c.n(res.speedMs, 2)} m/s) com ${res.repsCount} repetição(ões); capacidade efetiva ${c.n(res.effectiveCapacity, 2)} ha/h, ou ${c.n(res.timePerHaMin, 1)} min/ha.`,
        `Measured speed ${c.n(res.speedKmh, 2)} km/h (${c.n(res.speedMs, 2)} m/s) with ${res.repsCount} repetition(s); effective capacity ${c.n(res.effectiveCapacity, 2)} ha/h, or ${c.n(res.timePerHaMin, 1)} min/ha.`
      ),
      c.o(c.t('velocidade e capacidade efetiva', 'speed and effective capacity'))
    )
  );
  const alta = (res.speedKmh as number) > c.v('velocidadeAvisoKmH');
  fs.push(
    (alta ? aten : ok)(
      c.t(
        `Velocidade ${alta ? 'acima' : 'dentro'} do aviso de ${c.lv('velocidadeAvisoKmH')} definido em Configurações.`,
        `Speed ${alta ? 'above' : 'within'} the warning of ${c.lv('velocidadeAvisoKmH')} set in Settings.`
      ),
      c.o(c.t('velocidade medida', 'measured speed'), 'velocidadeAvisoKmH')
    )
  );
  const ef = c.num('fieldEfficiency');
  if (ef !== null) {
    const baixa = ef < c.v('eficienciaCampoAvisoPct');
    fs.push(
      (baixa ? aten : ok)(
        c.t(
          `Eficiência de campo ${c.n(ef, 0)} %, ${baixa ? 'abaixo' : 'igual ou acima'} do aviso de ${c.lv('eficienciaCampoAvisoPct')}.`,
          `Field efficiency ${c.n(ef, 0)} %, ${baixa ? 'below' : 'at or above'} the warning of ${c.lv('eficienciaCampoAvisoPct')}.`
        ),
        c.o(c.t('eficiência de campo informada', 'field efficiency entered'), 'eficienciaCampoAvisoPct')
      )
    );
  }
  const max = c.num('maxMachineSpeed');
  if (max !== null && res.speedKmh !== null && res.speedKmh > max) {
    fs.push(
      aten(
        c.t(
          `Velocidade medida ${c.n(res.speedKmh, 1)} km/h, acima da velocidade máxima da máquina que você informou (${c.n(max, 1)} km/h): conferir a medição.`,
          `Measured speed ${c.n(res.speedKmh, 1)} km/h, above the machine maximum speed you entered (${c.n(max, 1)} km/h): check the measurement.`
        ),
        c.o(c.t('velocidade medida e velocidade máxima informada', 'measured speed and maximum speed entered'))
      )
    );
  }
  if (res.repsCount < 2) {
    fs.push(
      info(
        c.t('Só uma repetição de tempo: com 2 ou 3 repetições a média fica mais estável.', 'Only one timing repetition: with 2 or 3 repetitions the mean is steadier.'),
        c.o(c.t('número de repetições', 'number of repetitions'))
      )
    );
  }
  return fs;
}

// ---------------------------------------------------------------------------
// Bicos
// ---------------------------------------------------------------------------
function bicos(c: Ctx): Frase[] {
  const res = c.r.nozzles;
  const fs: Frase[] = [];
  fs.push(
    info(
      c.t(
        `Vazão necessária por bico ${c.n(res.requiredFlowPerNozzle, 2)} L/min, com ${c.n(res.nozzleCount, 0)} bicos (${c.n(res.totalBoomFlow, 1)} L/min na barra); pressão necessária ${c.n(res.requiredPressure, 2)} bar para o bico informado.`,
        `Required flow per nozzle ${c.n(res.requiredFlowPerNozzle, 2)} L/min, with ${c.n(res.nozzleCount, 0)} nozzles (${c.n(res.totalBoomFlow, 1)} L/min on the boom); required pressure ${c.n(res.requiredPressure, 2)} bar for the nozzle entered.`
      ),
      c.o(c.t('vazão e pressão necessárias', 'required flow and pressure'))
    )
  );
  if (res.regulationDeviationPct !== null) {
    const fora = Math.abs(res.regulationDeviationPct) > c.v('regulacaoDesvioAvisoPct');
    fs.push(
      (fora ? aten : ok)(
        c.t(
          `Desvio de regulagem da pressão ${c.n(res.regulationDeviationPct, 1)} %, ${fora ? 'acima' : 'dentro'} do destaque de ${c.lv('regulacaoDesvioAvisoPct')}${fora ? '; conferir a regulagem' : ''}.`,
          `Pressure setting deviation ${c.n(res.regulationDeviationPct, 1)} %, ${fora ? 'above' : 'within'} the highlight of ${c.lv('regulacaoDesvioAvisoPct')}${fora ? '; check the setting' : ''}.`
        ),
        c.o(c.t('desvio de regulagem', 'setting deviation'), 'regulacaoDesvioAvisoPct')
      )
    );
  }
  if (res.wearPct !== null) {
    const w = res.wearPct;
    const dentro = Math.abs(w) <= c.v('coletaBicoVerdePct');
    const sinal = res.possibleClog
      ? c.t('; vazão abaixo da esperada: verificar entupimento (filtro e ponta)', '; flow below expected: check clogging (strainer and tip)')
      : res.needsReplacement
        ? c.t('; vazão acima da esperada: verificar o desgaste da ponta', '; flow above expected: check tip wear')
        : '';
    fs.push(
      (dentro ? ok : aten)(
        c.t(
          `Vazão medida ${c.n(Math.abs(w), 1)} % ${acimaAbaixo(c, w > 0)} da esperada na pressão de trabalho (limite verde ${c.lv('coletaBicoVerdePct')}, alerta ${c.lv('coletaBicoAmareloPct')})${sinal}.`,
          `Measured flow ${c.n(Math.abs(w), 1)} % ${acimaAbaixo(c, w > 0)} the expected at working pressure (green limit ${c.lv('coletaBicoVerdePct')}, alert ${c.lv('coletaBicoAmareloPct')})${sinal}.`
        ),
        c.o(c.t('desgaste do bico', 'nozzle wear'), 'coletaBicoVerdePct', 'coletaBicoAmareloPct')
      )
    );
  }
  if (!res.isExactSpacingMatch) {
    fs.push(
      aten(
        c.t(
          `A largura da barra não é múltipla do espaçamento (razão ${c.n(res.exactNozzleRatio, 2)}): conferir o número de bicos.`,
          `The boom width is not a multiple of the spacing (ratio ${c.n(res.exactNozzleRatio, 2)}): check the number of nozzles.`
        ),
        c.o(c.t('largura da barra e espaçamento', 'boom width and spacing'))
      )
    );
  }
  return fs;
}

// ---------------------------------------------------------------------------
// Papel hidrossensível
// ---------------------------------------------------------------------------
function papel(c: Ctx): Frase[] {
  const res = c.r.dropletUniformity;
  const fs: Frase[] = [];
  fs.push(
    info(
      c.t(
        `Densidade média ${c.n(res.densityMean, 1)} gotas/cm2 em ${res.fieldSampleCount} cartão(ões) de campo; cobertura média ${c.n(res.coverageMean, 1)} %.`,
        `Mean density ${c.n(res.densityMean, 1)} droplets/cm2 on ${res.fieldSampleCount} field card(s); mean coverage ${c.n(res.coverageMean, 1)} %.`
      ),
      c.o(c.t('densidade e cobertura médias dos cartões', 'mean density and coverage of the cards'))
    )
  );
  if (res.densityCvPct !== null) {
    const cv = res.densityCvPct;
    const verde = cv <= c.v('papelCvVerdeMaxPct');
    const amarelo = cv <= c.v('papelCvAmareloMaxPct');
    const faixa = verde
      ? c.t(`dentro do limite de ${c.lv('papelCvVerdeMaxPct')}`, `within the limit of ${c.lv('papelCvVerdeMaxPct')}`)
      : amarelo
        ? c.t(
            `acima do limite de ${c.lv('papelCvVerdeMaxPct')}, até o máximo de ${c.lv('papelCvAmareloMaxPct')}`,
            `above the limit of ${c.lv('papelCvVerdeMaxPct')}, up to the maximum of ${c.lv('papelCvAmareloMaxPct')}`
          )
        : c.t(`acima do máximo de ${c.lv('papelCvAmareloMaxPct')}`, `above the maximum of ${c.lv('papelCvAmareloMaxPct')}`);
    const menor = res.samples.find((s) => !s.isControlCard && s.densityPerCm2 === res.densityMin);
    const maior = res.samples.find((s) => !s.isControlCard && s.densityPerCm2 === res.densityMax);
    const extremos =
      !verde && menor && maior
        ? c.t(
            `; menor densidade no cartão ${res.samples.indexOf(menor) + 1} e maior no cartão ${res.samples.indexOf(maior) + 1}: conferir pontas e altura`,
            `; lowest density on card ${res.samples.indexOf(menor) + 1} and highest on card ${res.samples.indexOf(maior) + 1}: check tips and height`
          )
        : '';
    fs.push(
      (verde ? ok : aten)(
        c.t(`CV da densidade ${c.n(cv, 0)} %, ${faixa} definido em Configurações${extremos}.`, `Density CV ${c.n(cv, 0)} %, ${faixa} set in Settings${extremos}.`),
        c.o(c.t('CV da densidade entre cartões', 'density CV across cards'), 'papelCvVerdeMaxPct', 'papelCvAmareloMaxPct')
      )
    );
  } else {
    fs.push(
      info(
        c.t('CV sem dados suficientes: são precisos pelo menos 3 cartões de campo.', 'CV without enough data: at least 3 field cards are needed.'),
        c.o(c.t('número de cartões de campo', 'number of field cards'))
      )
    );
  }
  if (res.targetDensity !== null && res.targetDensityDiffPct !== null) {
    const d = res.targetDensityDiffPct;
    fs.push(
      info(
        c.t(
          `Densidade média ${c.n(Math.abs(d), 1)} % ${acimaAbaixo(c, d > 0)} da meta de ${c.n(res.targetDensity, 1)} gotas/cm2 que você informou.`,
          `Mean density ${c.n(Math.abs(d), 1)} % ${acimaAbaixo(c, d > 0)} the target of ${c.n(res.targetDensity, 1)} droplets/cm2 you entered.`
        ),
        c.o(c.t('densidade média e meta informada', 'mean density and target entered'))
      )
    );
  }
  if (res.coverageMean !== null) {
    const sat = res.coverageMean > c.v('coberturaAlertaSaturacaoPct');
    const sob = res.coverageMean > c.v('coberturaAlertaSobreposicaoPct');
    if (sat || sob) {
      fs.push(
        aten(
          sat
            ? c.t(
                `Cobertura média ${c.n(res.coverageMean, 1)} %, acima do limite de saturação de ${c.lv('coberturaAlertaSaturacaoPct')}: possível escorrimento; conferir os cartões.`,
                `Mean coverage ${c.n(res.coverageMean, 1)} %, above the saturation limit of ${c.lv('coberturaAlertaSaturacaoPct')}: possible run-off; check the cards.`
              )
            : c.t(
                `Cobertura média ${c.n(res.coverageMean, 1)} %, acima do limite de sobreposição de manchas de ${c.lv('coberturaAlertaSobreposicaoPct')}: a contagem de gotas pode estar subestimada.`,
                `Mean coverage ${c.n(res.coverageMean, 1)} %, above the stain overlap limit of ${c.lv('coberturaAlertaSobreposicaoPct')}: the droplet count may be undercounted.`
              ),
          c.o(c.t('cobertura média', 'mean coverage'), 'coberturaAlertaSobreposicaoPct', 'coberturaAlertaSaturacaoPct')
        )
      );
    }
  }
  const sinalizados = res.diagnosticos.filter((d) => d.nivel !== 'verde').map((d) => d.codigo);
  if (sinalizados.length > 0) {
    fs.push(
      aten(
        c.t(`Diagnósticos sinalizados no painel do papel: ${sinalizados.join(', ')}. Ler a causa de cada um e conferir o equipamento.`, `Diagnostics flagged in the paper panel: ${sinalizados.join(', ')}. Read the cause of each and check the equipment.`),
        c.o(c.t('diagnósticos do papel (D1 a D7)', 'paper diagnostics (D1 to D7)'), 'diagD1QuedaLocalPct', 'diagD3GradientePct', 'diagD7BordaDronePct')
      )
    );
  }
  return fs;
}

// ---------------------------------------------------------------------------
// Calda e tanque
// ---------------------------------------------------------------------------
function calda(c: Ctx): Frase[] {
  const res = c.r.dilutionTank;
  const fs: Frase[] = [];
  fs.push(
    info(
      c.t(
        `Calda total ${c.n(res.totalSprayMix, 1)} L em ${c.n(res.totalLoadsCount, 0)} carga(s) de tanque; cada tanque cobre ${c.n(res.areaPerTank, 2)} ha.`,
        `Total mix ${c.n(res.totalSprayMix, 1)} L in ${c.n(res.totalLoadsCount, 0)} tank load(s); each tank covers ${c.n(res.areaPerTank, 2)} ha.`
      ),
      c.o(c.t('calda total e cargas', 'total mix and loads'))
    )
  );
  if (res.hasPartialLoad) {
    fs.push(
      info(
        c.t(
          `A última carga é parcial: ${c.n(res.partialLoadMix, 1)} L de calda para ${c.n(res.partialLoadArea, 2)} ha.`,
          `The last load is partial: ${c.n(res.partialLoadMix, 1)} L of mix for ${c.n(res.partialLoadArea, 2)} ha.`
        ),
        c.o(c.t('última carga', 'last load'))
      )
    );
  }
  if (res.liquidVolumePctOfTank !== null) {
    const alto = res.liquidVolumePctOfTank > c.v('caldaMaxLiquidoPct');
    fs.push(
      (alto ? aten : ok)(
        c.t(
          `Produtos líquidos somam ${c.n(res.liquidVolumePctOfTank, 1)} % do tanque, ${alto ? 'acima' : 'dentro'} do alerta de ${c.lv('caldaMaxLiquidoPct')}${alto ? '; conferir a compatibilidade e a ordem de mistura na bula' : ''}.`,
          `Liquid products add up to ${c.n(res.liquidVolumePctOfTank, 1)} % of the tank, ${alto ? 'above' : 'within'} the alert of ${c.lv('caldaMaxLiquidoPct')}${alto ? '; check compatibility and mixing order on the label' : ''}.`
        ),
        c.o(c.t('parcela de líquidos no tanque', 'liquid share of the tank'), 'caldaMaxLiquidoPct')
      )
    );
  }
  return fs;
}

// ---------------------------------------------------------------------------
// Clima e Delta T
// ---------------------------------------------------------------------------
function clima(c: Ctx): Frase[] {
  const res = c.r.weatherDeltaT;
  const fs: Frase[] = [];
  const dt = res.deltaT as number;
  const { limites } = lerLimitesBula(c.e, c.lang);
  const exc = limitesExcedidos({ ventoKmh: c.num('windSpeed'), temperaturaC: c.num('temperature'), umidadePct: c.num('humidity'), deltaT: dt }, limites);
  /** Complemento quando passa do limite da bula: vale o mais restritivo. */
  const bula = (k: keyof CondicoesOperacao, limite: number | undefined, un: string) =>
    exc.includes(k)
      ? c.t(`; fora do limite da bula que você informou (${c.n(limite, 1)} ${un}), que é o que vale`, `; outside the label limit you entered (${c.n(limite, 1)} ${un}), which is the one that applies`)
      : '';
  const dtMin = c.v('climaDeltaTMinC');
  const dtMax = c.v('climaDeltaTIdealMaxC');
  const dtLim = c.v('climaDeltaTLimiteMaxC');
  const posDt =
    dt < dtMin
      ? c.t(`abaixo do mínimo de ${c.lv('climaDeltaTMinC')}`, `below the minimum of ${c.lv('climaDeltaTMinC')}`)
      : dt <= dtMax
        ? c.t(`dentro da sua faixa de ${c.lv('climaDeltaTMinC')} a ${c.lv('climaDeltaTIdealMaxC')}`, `within your range of ${c.lv('climaDeltaTMinC')} to ${c.lv('climaDeltaTIdealMaxC')}`)
        : dt <= dtLim
          ? c.t(`acima do máximo de ${c.lv('climaDeltaTIdealMaxC')}, até o limite de ${c.lv('climaDeltaTLimiteMaxC')}`, `above the maximum of ${c.lv('climaDeltaTIdealMaxC')}, up to the limit of ${c.lv('climaDeltaTLimiteMaxC')}`)
          : c.t(`acima do limite de ${c.lv('climaDeltaTLimiteMaxC')}`, `above the limit of ${c.lv('climaDeltaTLimiteMaxC')}`);
  fs.push(
    (dt >= dtMin && dt <= dtMax && !exc.includes('deltaT') ? ok : aten)(
      c.t(`Delta T ${c.n(dt, 1)} °C, ${posDt}${bula('deltaT', limites.deltaTMax, '°C')}.`, `Delta T ${c.n(dt, 1)} °C, ${posDt}${bula('deltaT', limites.deltaTMax, '°C')}.`),
      c.o(c.t('Delta T calculado (temperatura, umidade e altitude informadas)', 'calculated Delta T (temperature, humidity and altitude entered)'), 'climaDeltaTMinC', 'climaDeltaTIdealMaxC', 'climaDeltaTLimiteMaxC')
    )
  );
  const ur = c.num('humidity');
  if (ur !== null) {
    const uMin = c.v('climaUrIdealMinPct');
    const uCrit = c.v('climaUrMinPct');
    const pos =
      ur >= uMin
        ? c.t(`igual ou acima do mínimo de ${c.lv('climaUrIdealMinPct')} que você definiu`, `at or above the minimum of ${c.lv('climaUrIdealMinPct')} you set`)
        : ur >= uCrit
          ? c.t(`abaixo do mínimo de ${c.lv('climaUrIdealMinPct')}, ainda acima do mínimo crítico de ${c.lv('climaUrMinPct')}`, `below the minimum of ${c.lv('climaUrIdealMinPct')}, still above the critical minimum of ${c.lv('climaUrMinPct')}`)
          : c.t(`abaixo do mínimo crítico de ${c.lv('climaUrMinPct')}`, `below the critical minimum of ${c.lv('climaUrMinPct')}`);
    fs.push(
      (ur >= uMin && !exc.includes('umidadePct') ? ok : aten)(
        c.t(`Umidade relativa ${c.n(ur, 0)} %, ${pos}${bula('umidadePct', limites.umidadeMinPct, '%')}.`, `Relative humidity ${c.n(ur, 0)} %, ${pos}${bula('umidadePct', limites.umidadeMinPct, '%')}.`),
        c.o(c.t('umidade informada', 'humidity entered'), 'climaUrIdealMinPct', 'climaUrMinPct')
      )
    );
  }
  const vento = c.num('windSpeed');
  if (vento !== null) {
    const tetoK: LimiarKey = valeFaixaInducao(c.e.hasAirInductionNozzle, c.L) ? 'climaVentoIndArMaxKmH' : 'climaVentoMaxBulaKmH';
    const pos =
      vento < c.v('climaVentoMinKmH')
        ? c.t(`abaixo do mínimo de ${c.lv('climaVentoMinKmH')} (ar quase parado)`, `below the minimum of ${c.lv('climaVentoMinKmH')} (almost still air)`)
        : vento <= c.v('climaVentoIdealMaxKmH')
          ? c.t(`dentro da sua faixa de ${c.lv('climaVentoMinKmH')} a ${c.lv('climaVentoIdealMaxKmH')}`, `within your range of ${c.lv('climaVentoMinKmH')} to ${c.lv('climaVentoIdealMaxKmH')}`)
          : vento <= c.v(tetoK)
            ? c.t(`acima de ${c.lv('climaVentoIdealMaxKmH')}, até o máximo de ${c.lv(tetoK)}`, `above ${c.lv('climaVentoIdealMaxKmH')}, up to the maximum of ${c.lv(tetoK)}`)
            : c.t(`acima do máximo de ${c.lv(tetoK)}`, `above the maximum of ${c.lv(tetoK)}`);
    fs.push(
      (vento >= c.v('climaVentoMinKmH') && vento <= c.v('climaVentoIdealMaxKmH') && !exc.includes('ventoKmh') ? ok : aten)(
        c.t(`Vento ${c.n(vento, 1)} km/h, ${pos}${bula('ventoKmh', limites.ventoMaxKmh, 'km/h')}.`, `Wind ${c.n(vento, 1)} km/h, ${pos}${bula('ventoKmh', limites.ventoMaxKmh, 'km/h')}.`),
        c.o(c.t('vento informado', 'wind entered'), 'climaVentoMinKmH', 'climaVentoIdealMaxKmH', tetoK)
      )
    );
  }
  const temp = c.num('temperature');
  if (temp !== null) {
    const fora = temp < c.v('climaTempMinC') || temp > c.v('climaTempMaxC');
    fs.push(
      (fora || exc.includes('temperaturaC') ? aten : ok)(
        c.t(
          `Temperatura ${c.n(temp, 1)} °C, ${dentroFora(c, !fora)} da faixa de ${c.lv('climaTempMinC')} a ${c.lv('climaTempMaxC')} que você definiu${bula('temperaturaC', limites.temperaturaMaxC, '°C')}.`,
          `Temperature ${c.n(temp, 1)} °C, ${dentroFora(c, !fora)} the range of ${c.lv('climaTempMinC')} to ${c.lv('climaTempMaxC')} you set${bula('temperaturaC', limites.temperaturaMaxC, '°C')}.`
        ),
        c.o(c.t('temperatura informada', 'temperature entered'), 'climaTempMinC', 'climaTempMaxC')
      )
    );
  }
  if (res.parametroAlertas?.bulaIlegivel) {
    const a = res.parametroAlertas.bulaIlegivel;
    fs.push(aten(c.t(a.texto, a.textoEn ?? a.texto), c.o(c.t('limites da bula digitados', 'label limits entered'))));
  }
  if (c.e.windTowardSensitiveArea) {
    fs.push(
      aten(
        c.t('Você marcou vento em direção a área sensível: conferir a distância e a faixa de proteção antes de aplicar.', 'You marked wind toward a sensitive area: check the distance and buffer before applying.'),
        c.o(c.t('marcação feita por você', 'mark set by you'))
      )
    );
  }
  const noite = c.e.dayPeriod === 'madrugada' || c.e.dayPeriod === 'noite';
  if (noite && c.e.clearSky && vento !== null && vento < c.v('climaVentoInversaoKmH')) {
    fs.push(
      aten(
        c.t(
          `Período sem sol, céu limpo e vento abaixo de ${c.lv('climaVentoInversaoKmH')}: condição que favorece inversão térmica; conferir.`,
          `Period without sun, clear sky and wind below ${c.lv('climaVentoInversaoKmH')}: a condition that favours thermal inversion; check.`
        ),
        c.o(c.t('período, céu e vento informados', 'period, sky and wind entered'), 'climaVentoInversaoKmH')
      )
    );
  }
  fs.push(
    info(
      c.t('Isto compara o clima com os limites de Configurações e com os limites da bula que você digitou; não lê a bula por você nem autoriza ou proíbe a aplicação.', 'This compares the weather with the limits in Settings and the label limits you typed in; it does not read the label for you and neither allows nor forbids the application.'),
      c.o(c.t('regra fixa do produto', 'fixed product rule'))
    )
  );
  return fs;
}

// ---------------------------------------------------------------------------
// Simulação da operação
// ---------------------------------------------------------------------------
function simulacao(c: Ctx): Frase[] {
  const res = c.r.operationSim;
  const fs: Frase[] = [];
  fs.push(
    info(
      c.t(
        `Simulação: ${c.n(res.totalSprayMix, 0)} L de calda em ${c.n(res.totalLoads, 0)} carga(s), ${c.n(res.refillStops, 0)} parada(s) para reabastecer, tempo total ${formatHoursMinutes(res.totalTimeHours, c.lang)}.`,
        `Simulation: ${c.n(res.totalSprayMix, 0)} L of mix in ${c.n(res.totalLoads, 0)} load(s), ${c.n(res.refillStops, 0)} refill stop(s), total time ${formatHoursMinutes(res.totalTimeHours, c.lang)}.`
      ),
      c.o(c.t('simulação da operação', 'operation simulation'))
    )
  );
  const aut = res.autonomyTimePerTankMin;
  if (aut !== null) {
    const baixa = aut < c.v('autonomiaTanqueAvisoMin');
    fs.push(
      (baixa ? aten : ok)(
        c.t(
          `Autonomia de ${c.n(aut, 0)} min por tanque (${c.n(res.autonomyAreaPerTank, 1)} ha), ${baixa ? 'abaixo' : 'igual ou acima'} do aviso de ${c.lv('autonomiaTanqueAvisoMin')}.`,
          `Autonomy of ${c.n(aut, 0)} min per tank (${c.n(res.autonomyAreaPerTank, 1)} ha), ${baixa ? 'below' : 'at or above'} the warning of ${c.lv('autonomiaTanqueAvisoMin')}.`
        ),
        c.o(c.t('autonomia por tanque', 'autonomy per tank'), 'autonomiaTanqueAvisoMin')
      )
    );
  }
  const totalH = res.totalTimeHours ?? 0;
  const refillH = res.refillTotalTimeHours ?? 0;
  if (totalH > 0) {
    const parcela = fraction_to_percent(refillTimeShare(refillH, totalH));
    const alta = parcela > c.v('recargaParcelaMaxPct');
    fs.push(
      (alta ? aten : ok)(
        c.t(
          `Reabastecer ocupa ${c.n(parcela, 0)} % do tempo total, ${alta ? 'acima' : 'dentro'} do aviso de ${c.lv('recargaParcelaMaxPct')}${alta ? '; verificar a logística de abastecimento' : ''}.`,
          `Refilling takes ${c.n(parcela, 0)} % of the total time, ${alta ? 'above' : 'within'} the warning of ${c.lv('recargaParcelaMaxPct')}${alta ? '; check the refill logistics' : ''}.`
        ),
        c.o(c.t('tempo de reabastecimento sobre o total', 'refill time over the total'), 'recargaParcelaMaxPct')
      )
    );
  }
  if (res.heatmap && res.heatmap.valid) {
    fs.push(
      info(
        c.t(
          `Mapa simulado: CV do interior ${c.n(res.heatmap.cvPct, 1)} %, taxa entre ${c.n(res.heatmap.minPct, 0)} % e ${c.n(res.heatmap.maxPct, 0)} % da taxa-alvo. É uma simulação com forma de bico assumida, não uma medição.`,
          `Simulated map: interior CV ${c.n(res.heatmap.cvPct, 1)} %, rate between ${c.n(res.heatmap.minPct, 0)} % and ${c.n(res.heatmap.maxPct, 0)} % of the target rate. It is a simulation with an assumed nozzle shape, not a measurement.`
        ),
        c.o(c.t('mapa de uniformidade simulado', 'simulated uniformity map'))
      )
    );
  } else if (res.heatmapFaltam.length > 0) {
    const nomes = res.heatmapFaltam.map((k) => rotuloCampo(k, c.lang)).join(', ');
    fs.push(
      info(
        c.t(`Falta para o mapa de uniformidade: ${nomes}.`, `Missing for the uniformity map: ${nomes}.`),
        c.o(c.t('campos de outras telas exigidos pelo mapa', 'fields from other screens required by the map'))
      )
    );
  }
  return fs;
}

// ---------------------------------------------------------------------------
// Drone
// ---------------------------------------------------------------------------
function drone(c: Ctx): Frase[] {
  const res = c.r.droneSprayer;
  const fs: Frase[] = [];
  fs.push(
    info(
      c.t(
        `Vazão total necessária ${c.n(res.totalRequiredFlow, 2)} L/min (${c.n(res.flowPerAtomizer, 2)} L/min por atomizador); capacidade máxima teórica ${c.n(res.theoreticalCapacity, 1)} ha/h; ${c.n(res.sprayTimePerTankMin, 1)} min de aplicação por tanque e ${c.n(res.numFlights, 0)} voo(s).`,
        `Total required flow ${c.n(res.totalRequiredFlow, 2)} L/min (${c.n(res.flowPerAtomizer, 2)} L/min per atomizer); maximum theoretical capacity ${c.n(res.theoreticalCapacity, 1)} ha/h; ${c.n(res.sprayTimePerTankMin, 1)} min of spraying per tank and ${c.n(res.numFlights, 0)} flight(s).`
      ),
      c.o(c.t('vazão, capacidade e voos', 'flow, capacity and flights'))
    )
  );
  const porAtom = res.flowPerAtomizer as number;
  const altaBomba = porAtom > c.v('droneBombaMaxLMin');
  fs.push(
    (altaBomba ? aten : ok)(
      c.t(
        `Vazão por atomizador ${c.n(porAtom, 2)} L/min, ${altaBomba ? 'acima' : 'dentro'} do máximo de ${c.lv('droneBombaMaxLMin')} definido em Configurações${altaBomba ? ': conferir o sistema' : ''}.`,
        `Flow per atomizer ${c.n(porAtom, 2)} L/min, ${altaBomba ? 'above' : 'within'} the maximum of ${c.lv('droneBombaMaxLMin')} set in Settings${altaBomba ? ': check the system' : ''}.`
      ),
      c.o(c.t('vazão por atomizador', 'flow per atomizer'), 'droneBombaMaxLMin')
    )
  );
  const maxSis = c.num('droneMaxSystemFlow');
  if (maxSis !== null && res.totalRequiredFlow !== null && res.totalRequiredFlow > maxSis) {
    fs.push(
      aten(
        c.t(
          `A vazão total necessária (${c.n(res.totalRequiredFlow, 2)} L/min) passa da vazão máxima do sistema que você informou (${c.n(maxSis, 2)} L/min): conferir.`,
          `The total required flow (${c.n(res.totalRequiredFlow, 2)} L/min) exceeds the maximum system flow you entered (${c.n(maxSis, 2)} L/min): check.`
        ),
        c.o(c.t('vazão total e vazão máxima informada', 'total flow and maximum flow entered'))
      )
    );
  }
  const vol = c.num('droneTargetVolume');
  if (vol !== null) {
    const baixo = vol < c.v('droneVolumeAvisoLHa');
    fs.push(
      (baixo ? aten : ok)(
        c.t(
          `Volume-alvo ${c.n(vol, 1)} L/ha, ${baixo ? 'abaixo' : 'igual ou acima'} do aviso de ${c.lv('droneVolumeAvisoLHa')}.`,
          `Target volume ${c.n(vol, 1)} L/ha, ${baixo ? 'below' : 'at or above'} the warning of ${c.lv('droneVolumeAvisoLHa')}.`
        ),
        c.o(c.t('volume-alvo informado', 'target volume entered'), 'droneVolumeAvisoLHa')
      )
    );
    const minBula = c.num('droneLabelMinRate');
    if (minBula !== null && vol < minBula) {
      fs.push(
        aten(
          c.t(
            `Volume-alvo ${c.n(vol, 1)} L/ha abaixo da taxa mínima de bula que você informou (${c.n(minBula, 1)} L/ha): conferir a bula.`,
            `Target volume ${c.n(vol, 1)} L/ha below the label minimum rate you entered (${c.n(minBula, 1)} L/ha): check the label.`
          ),
          c.o(c.t('volume-alvo e taxa mínima da bula informada', 'target volume and label minimum rate entered'))
        )
      );
    }
  }
  const v = c.num('droneSpeed');
  if (v !== null) {
    const alta = v > c.v('droneVelocidadeAvisoKmH');
    fs.push(
      (alta ? aten : ok)(
        c.t(
          `Velocidade de voo ${c.n(v, 1)} km/h, ${alta ? 'acima' : 'dentro'} do aviso de ${c.lv('droneVelocidadeAvisoKmH')}.`,
          `Flight speed ${c.n(v, 1)} km/h, ${alta ? 'above' : 'within'} the warning of ${c.lv('droneVelocidadeAvisoKmH')}.`
        ),
        c.o(c.t('velocidade de voo informada', 'flight speed entered'), 'droneVelocidadeAvisoKmH')
      )
    );
  }
  const tTanque = res.sprayTimePerTankMin;
  if (tTanque !== null) {
    const curto = tTanque < c.v('droneTempoTanqueAvisoMin');
    fs.push(
      (curto ? aten : ok)(
        c.t(
          `Tempo de aplicação por tanque ${c.n(tTanque, 1)} min, ${curto ? 'abaixo' : 'igual ou acima'} do aviso de ${c.lv('droneTempoTanqueAvisoMin')}.`,
          `Spraying time per tank ${c.n(tTanque, 1)} min, ${curto ? 'below' : 'at or above'} the warning of ${c.lv('droneTempoTanqueAvisoMin')}.`
        ),
        c.o(c.t('tempo de aplicação por tanque', 'spraying time per tank'), 'droneTempoTanqueAvisoMin')
      )
    );
  }
  const hBula = c.num('droneLabelHeight');
  const hVoo = c.num('droneFlightHeight');
  if (hBula !== null && hVoo !== null && hVoo !== hBula) {
    fs.push(
      aten(
        c.t(
          `Altura de voo ${c.n(hVoo, 1)} m, diferente da altura de bula que você informou (${c.n(hBula, 1)} m): conferir.`,
          `Flight height ${c.n(hVoo, 1)} m, different from the label height you entered (${c.n(hBula, 1)} m): check.`
        ),
        c.o(c.t('altura de voo e altura de bula informadas', 'flight height and label height entered'))
      )
    );
  }
  return fs;
}

// ---------------------------------------------------------------------------
// Entrada pública
// ---------------------------------------------------------------------------
const VALIDO: Record<TelaCalculo, (r: AllCalculatedResults) => boolean> = {
  calibration: (r) => r.calibration.valid,
  speedCapacity: (r) => r.speedCapacity.valid,
  nozzles: (r) => r.nozzles.valid,
  dropletUniformity: (r) => r.dropletUniformity.valid,
  dilutionTank: (r) => r.dilutionTank.valid,
  weatherDeltaT: (r) => r.weatherDeltaT.valid,
  operationSim: (r) => r.operationSim.valid,
  droneSprayer: (r) => r.droneSprayer.valid,
};

const REGRAS: Record<TelaCalculo, (c: Ctx) => Frase[]> = {
  calibration: calibracao,
  speedCapacity: velocidade,
  nozzles: bicos,
  dropletUniformity: papel,
  dilutionTank: calda,
  weatherDeltaT: clima,
  operationSim: simulacao,
  droneSprayer: drone,
};

/** Frases de interpretação da tela. Cálculo bloqueado: uma frase dizendo o que falta preencher. */
export function interpretar(inp: EntradaInterpretacao): Frase[] {
  const c = criaCtx(inp);
  if (!VALIDO[inp.tela](inp.resultados)) {
    return [
      {
        nivel: 'bloqueado',
        texto: `${c.t('Cálculo bloqueado.', 'Calculation blocked.')} ${mensagemBloqueio(inp.tela, inp.errors, inp.sampleErrors, inp.lang)}`,
        origem: c.t('Campos obrigatórios da tela (nenhum número é mostrado enquanto faltar dado).', 'Required fields of the screen (no number is shown while data is missing).'),
      },
    ];
  }
  return REGRAS[inp.tela](c);
}

// ---------------------------------------------------------------------------
// Leitura de cartão por foto (estimativa por imagem, em validação)
// ---------------------------------------------------------------------------
export interface EntradaInterpretacaoFoto {
  lang: Language;
  resultado: PaperImageResult;
  avisos: readonly Issue[];
  limiares: LimiaresMap;
}

/** Frases do resultado por foto: só compara cobertura com os limiares de Configurações e repete os avisos do motor. */
export function interpretarFoto(inp: EntradaInterpretacaoFoto): Frase[] {
  // resultados e entradas da tela não são usados aqui; criaCtx só os lê sob demanda
  const c = criaCtx({ tela: 'dropletUniformity', lang: inp.lang, resultados: {} as AllCalculatedResults, entradas: {} as CalculatorInputs, limiares: inp.limiares, errors: {}, sampleErrors: {} });
  const r = inp.resultado;
  const origem = c.t('estimativa por imagem (em validação)', 'image estimate (under validation)');
  const fs: Frase[] = [
    info(
      c.t(
        `Estimativa por imagem, em validação: ${r.stainCount} mancha(s), densidade ${c.n(r.density_per_cm2, 1)} gotas/cm2 e cobertura ${c.n(r.coverage_pct, 1)} %.`,
        `Image estimate, under validation: ${r.stainCount} stain(s), density ${c.n(r.density_per_cm2, 1)} droplets/cm2 and coverage ${c.n(r.coverage_pct, 1)} %.`
      ),
      c.o(origem)
    ),
  ];
  const sat = r.coverage_pct > c.v('coberturaAlertaSaturacaoPct');
  const sob = r.coverage_pct > c.v('coberturaAlertaSobreposicaoPct');
  if (sat || sob) {
    fs.push(
      aten(
        sat
          ? c.t(
              `Cobertura ${c.n(r.coverage_pct, 1)} %, acima do limite de saturação de ${c.lv('coberturaAlertaSaturacaoPct')}: possível escorrimento; conferir o cartão.`,
              `Coverage ${c.n(r.coverage_pct, 1)} %, above the saturation limit of ${c.lv('coberturaAlertaSaturacaoPct')}: possible run-off; check the card.`
            )
          : c.t(
              `Cobertura ${c.n(r.coverage_pct, 1)} %, acima do limite de sobreposição de manchas de ${c.lv('coberturaAlertaSobreposicaoPct')}: a contagem pode estar subestimada.`,
              `Coverage ${c.n(r.coverage_pct, 1)} %, above the stain overlap limit of ${c.lv('coberturaAlertaSobreposicaoPct')}: the count may be undercounted.`
            ),
        c.o(c.t('cobertura da leitura por foto', 'photo reading coverage'), 'coberturaAlertaSobreposicaoPct', 'coberturaAlertaSaturacaoPct')
      )
    );
  } else {
    fs.push(
      ok(
        c.t(
          `Cobertura ${c.n(r.coverage_pct, 1)} %, dentro do limite de sobreposição de manchas de ${c.lv('coberturaAlertaSobreposicaoPct')}.`,
          `Coverage ${c.n(r.coverage_pct, 1)} %, within the stain overlap limit of ${c.lv('coberturaAlertaSobreposicaoPct')}.`
        ),
        c.o(c.t('cobertura da leitura por foto', 'photo reading coverage'), 'coberturaAlertaSobreposicaoPct')
      )
    );
  }
  const sobrepostas = inp.avisos.find((a) => a.code === 'W_STAINS_OVERLAP');
  if (sobrepostas) {
    fs.push(
      aten(
        c.t(
          `${c.n(sobrepostas.value, 0)} mancha(s) grande(s) e irregular(es) provavelmente juntam várias gotas e não foram divididas: o número de gotas pode estar subestimado.`,
          `${c.n(sobrepostas.value, 0)} large irregular stain(s) probably merge several droplets and were not split: the droplet count may be undercounted.`
        ),
        c.o(c.t('manchas marcadas pelo motor como possível sobreposição', 'stains flagged by the engine as possible overlap'))
      )
    );
  }
  if (inp.avisos.some((a) => a.code === 'W_RESOLUTION_LOW')) {
    fs.push(
      aten(
        c.t(
          `A menor gota detectável é ${c.n(r.minDetectableDroplet_um, 0)} µm: gotas menores não aparecem nesta foto. Conferir a resolução.`,
          `The smallest detectable droplet is ${c.n(r.minDetectableDroplet_um, 0)} µm: smaller droplets do not show in this photo. Check the resolution.`
        ),
        c.o(c.t('menor gota detectável da leitura', 'smallest detectable droplet of the reading'))
      )
    );
  }
  if (r.stainCount === 0) {
    fs.push(info(c.t('Nenhuma mancha contada: conferir os cantos, o limiar e a mancha mínima.', 'No stain counted: check the corners, the threshold and the minimum stain.'), c.o(origem)));
  }
  return fs;
}
