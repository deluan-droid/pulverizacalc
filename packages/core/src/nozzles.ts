/**
 * Coleta por ponta e três métricas SEPARADAS:
 *  - uniformidade: vazão da ponta vs média das pontas válidas;
 *  - desgaste:     vazão vs NOMINAL da ponta nova na pressão medida (informada);
 *  - regulagem:    vazão vs REQUERIDA para o volume-alvo (ajuste de pressão/velocidade).
 * O núcleo só sinaliza códigos; não recomenda troca de peça.
 *
 * q_i [L/min] = vol_mL/1000 · 60/t_s
 */
import { fail, ok, type Result } from './result';
import { pressureForFlow_bar } from './pressure';
import { coefficientOfVariation_pct, relativeDeviation_pct } from './statistics';
import { Checker, checkPressure } from './validation';

export const NOZ = {
  CLOGGED: 'NOZZLE_CLOGGED',
  UNIFORMITY_OUT: 'NOZZLE_UNIFORMITY_OUTSIDE',
  WEAR_OUT: 'NOZZLE_WEAR_OUTSIDE',
  REGULATION_OUT: 'NOZZLE_REGULATION_OUTSIDE',
  ALL_CLOGGED: 'E_ALL_NOZZLES_CLOGGED',
  FEW_SAMPLES_CV: 'W_TOO_FEW_SAMPLES_FOR_CV',
} as const;

/**
 * Limiares PROVISÓRIOS (sem fonte confirmada; pendentes de decisão do Alan).
 * Todos configuráveis por parâmetro.
 */
export const DEFAULT_NOZZLE_THRESHOLDS = {
  uniformityTol_pct: 5,
  wearTol_pct: 10,
  regulationTol_pct: 5,
  /** Ponta com q < fração × mediana (ou q = 0) é marcada como entupida. */
  clogFraction: 0.5,
} as const;

export interface NozzleSample {
  readonly volume_mL: number;
  readonly time_s: number;
}

export interface NozzleThresholds {
  readonly uniformityTol_pct?: number;
  readonly wearTol_pct?: number;
  readonly regulationTol_pct?: number;
  readonly clogFraction?: number;
}

export interface NozzleRow {
  readonly index: number;
  readonly flow_L_min: number;
  readonly clogged: boolean;
  /** null para ponta entupida (excluída das estatísticas). */
  readonly deviationFromMean_pct: number | null;
  readonly wear_pct: number | null;
  readonly regulation_pct: number | null;
  readonly flags: readonly string[];
}

export interface CollectionResult {
  readonly nozzles: readonly NozzleRow[];
  readonly validCount: number;
  readonly cloggedCount: number;
  readonly mean_L_min: number;
  readonly median_L_min: number;
  /** CV amostral (n−1) das pontas válidas; null se n < 2. */
  readonly cv_pct: number | null;
  readonly meanWear_pct: number | null;
  readonly meanRegulation_pct: number | null;
  readonly thresholds: Required<NozzleThresholds>;
}

/** Parcela de bicos fora da tolerância [%] = fora / total · 100. */
export const nozzlesOutsideShare_pct = (outsideCount: number, totalCount: number): number => (outsideCount / totalCount) * 100;

export function median(values: readonly number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2;
}

const pct = relativeDeviation_pct;

export function nozzleCollection(i: {
  samples: readonly NozzleSample[];
  nominalFlow_L_min?: number;
  requiredFlow_L_min?: number;
  thresholds?: NozzleThresholds;
}): Result<CollectionResult> {
  const c = new Checker();
  if (!Array.isArray(i.samples) || i.samples.length === 0) {
    return fail([{ code: 'E_EMPTY_LIST', field: 'samples' }]);
  }
  i.samples.forEach((s, k) => {
    // volume 0 é medida legítima (ponta entupida); tempo deve ser > 0.
    c.nonNegative(`samples[${k}].volume_mL`, s.volume_mL);
    c.positive(`samples[${k}].time_s`, s.time_s);
  });
  if (i.nominalFlow_L_min !== undefined) c.positive('nominalFlow_L_min', i.nominalFlow_L_min);
  if (i.requiredFlow_L_min !== undefined) c.positive('requiredFlow_L_min', i.requiredFlow_L_min);
  const t: Required<NozzleThresholds> = { ...DEFAULT_NOZZLE_THRESHOLDS, ...i.thresholds };
  c.positive('thresholds.uniformityTol_pct', t.uniformityTol_pct);
  c.positive('thresholds.wearTol_pct', t.wearTol_pct);
  c.positive('thresholds.regulationTol_pct', t.regulationTol_pct);
  if (c.positive('thresholds.clogFraction', t.clogFraction)) c.hard('thresholds.clogFraction', t.clogFraction, { min: 0.01, max: 0.99 });
  if (c.failed) return fail(c.errors);

  const flows = i.samples.map((s) => (s.volume_mL / 1000) * (60 / s.time_s));
  const med = median(flows);
  const clogged = flows.map((q) => q === 0 || q < t.clogFraction * med);
  const valid = flows.filter((_, k) => !clogged[k]);
  if (valid.length === 0) return fail([{ code: NOZ.ALL_CLOGGED, field: 'samples' }]);

  const mean = valid.reduce((a, b) => a + b, 0) / valid.length;
  const validMedian = median(valid);
  let cv_pct: number | null = null;
  if (valid.length >= 2) {
    cv_pct = coefficientOfVariation_pct(valid);
  } else {
    c.warn({ code: NOZ.FEW_SAMPLES_CV, field: 'samples' });
  }

  const nozzles: NozzleRow[] = flows.map((q, k) => {
    const isClogged = clogged[k] === true;
    const flags: string[] = [];
    if (isClogged) {
      flags.push(NOZ.CLOGGED);
      return { index: k, flow_L_min: q, clogged: true, deviationFromMean_pct: null, wear_pct: null, regulation_pct: null, flags };
    }
    const dev = pct(q, mean);
    const wear = i.nominalFlow_L_min !== undefined ? pct(q, i.nominalFlow_L_min) : null;
    const reg = i.requiredFlow_L_min !== undefined ? pct(q, i.requiredFlow_L_min) : null;
    if (Math.abs(dev) > t.uniformityTol_pct) flags.push(NOZ.UNIFORMITY_OUT);
    if (wear !== null && Math.abs(wear) > t.wearTol_pct) flags.push(NOZ.WEAR_OUT);
    if (reg !== null && Math.abs(reg) > t.regulationTol_pct) flags.push(NOZ.REGULATION_OUT);
    return { index: k, flow_L_min: q, clogged: false, deviationFromMean_pct: dev, wear_pct: wear, regulation_pct: reg, flags };
  });

  return ok(
    {
      nozzles,
      validCount: valid.length,
      cloggedCount: flows.length - valid.length,
      mean_L_min: mean,
      median_L_min: validMedian,
      cv_pct,
      meanWear_pct: i.nominalFlow_L_min !== undefined ? pct(mean, i.nominalFlow_L_min) : null,
      meanRegulation_pct: i.requiredFlow_L_min !== undefined ? pct(mean, i.requiredFlow_L_min) : null,
      thresholds: t,
    },
    c.warnings,
  );
}

/**
 * Verificação de uma vazão medida (ex.: tela "Bicos" do protótipo):
 * desgaste vs nominal, regulagem vs requerida e pressão que daria a requerida.
 */
export function nozzleSingleCheck(i: {
  measuredFlow_L_min: number;
  nominalFlow_L_min: number;
  requiredFlow_L_min: number;
  measuredPressure_bar: number;
  thresholds?: Pick<NozzleThresholds, 'wearTol_pct' | 'regulationTol_pct'>;
}): Result<{ wear_pct: number; regulation_pct: number; pressureForRequired_bar: number; flags: string[] }> {
  const c = new Checker();
  c.positive('measuredFlow_L_min', i.measuredFlow_L_min);
  c.positive('nominalFlow_L_min', i.nominalFlow_L_min);
  c.positive('requiredFlow_L_min', i.requiredFlow_L_min);
  checkPressure(c, 'measuredPressure_bar', i.measuredPressure_bar);
  const wearTol = i.thresholds?.wearTol_pct ?? DEFAULT_NOZZLE_THRESHOLDS.wearTol_pct;
  const regTol = i.thresholds?.regulationTol_pct ?? DEFAULT_NOZZLE_THRESHOLDS.regulationTol_pct;
  c.positive('thresholds.wearTol_pct', wearTol);
  c.positive('thresholds.regulationTol_pct', regTol);
  if (c.failed) return fail(c.errors);
  const wear_pct = pct(i.measuredFlow_L_min, i.nominalFlow_L_min);
  const regulation_pct = pct(i.measuredFlow_L_min, i.requiredFlow_L_min);
  const pressureForRequired_bar = pressureForFlow_bar(i.measuredPressure_bar, i.measuredFlow_L_min, i.requiredFlow_L_min);
  const flags: string[] = [];
  if (Math.abs(wear_pct) > wearTol) flags.push(NOZ.WEAR_OUT);
  if (Math.abs(regulation_pct) > regTol) flags.push(NOZ.REGULATION_OUT);
  return ok({ wear_pct, regulation_pct, pressureForRequired_bar, flags });
}
