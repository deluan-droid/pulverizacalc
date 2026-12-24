/**
 * Pressão × vazão (orifício: q ∝ √P) e código ISO 10625 de ponta.
 *
 * P2 = P1·(q2/q1)². Pressão é NO BICO (não no manômetro do comando).
 * O expoente real varia por modelo; a relação é aproximação na faixa operacional.
 *
 * Vazão nominal por código: o código ISO indica a vazão em galões US/min a 40 psi
 * (ex.: "02" = 0,2 gal/min). Convertida para L/min a 3 bar pela própria lei do
 * orifício: q3 = código × 3,785 × √(3/2,758) ≈ código × 3,95. Valor DERIVADO, sem
 * tabela de fabricante. Conferir contra o texto da norma adquirida.
 */
import { fail, ok, type Result } from './result';
import { Checker, checkPressure } from './validation';
import { US_GALLON_L, pressurePsi_to_bar } from './units';

export const PRESS = {
  DELTA_P_GT_20PCT: 'W_DELTA_P_GT_20PCT',
  PRESSURE_OUT_OF_RANGE: 'W_PRESSURE_OUT_OF_INFORMED_RANGE',
  NO_CODE_IN_RANGE: 'W_NO_CODE_IN_INFORMED_RANGE',
  UNKNOWN_ISO_CODE: 'E_UNKNOWN_ISO_CODE',
  INVALID_RANGE: 'E_INVALID_PRESSURE_RANGE',
} as const;

export interface PressureRange {
  readonly min_bar: number;
  readonly max_bar: number;
}

export const REFERENCE_PRESSURE_BAR = 3;
const ISO_REFERENCE_PRESSURE_BAR = pressurePsi_to_bar(40);
/** Fator de conversão código (gal/min a 40 psi) → L/min a 3 bar. ≈ 3,948. */
export const ISO_CODE_TO_L_MIN_AT_3BAR = US_GALLON_L * Math.sqrt(REFERENCE_PRESSURE_BAR / ISO_REFERENCE_PRESSURE_BAR);

/** Códigos usuais da série de cores ISO 10625 (só os códigos; vazão é derivada). */
export const ISO_CODES = ['01', '015', '02', '025', '03', '04', '05', '06', '08', '10'] as const;
export type IsoCode = (typeof ISO_CODES)[number];

/** "015" → 0,15 gal/min; "10" → 1,0 gal/min. */
function isoCodeToGpm(code: IsoCode): number {
  return code === '10' ? 1.0 : Number(`0.${code.slice(1)}`);
}


/** q2 [L/min] na pressão P2 a partir de (P1, q1): q1·√(P2/P1). Sem validação. */
export const flowAtPressure_L_min = (pressure1_bar: number, flow1_L_min: number, pressure2_bar: number): number =>
  flow1_L_min * Math.sqrt(pressure2_bar / pressure1_bar);

/** P2 [bar] para passar de q1 a q2 na mesma ponta: P1·(q2/q1)². Sem validação. */
export const pressureForFlow_bar = (pressure1_bar: number, flow1_L_min: number, flow2_L_min: number): number =>
  pressure1_bar * (flow2_L_min / flow1_L_min) ** 2;

const DELTA_P_LIMIT_PCT = 20;

function checkRange(c: Checker, range: PressureRange | undefined): void {
  if (range === undefined) return;
  checkPressure(c, 'range.min_bar', range.min_bar);
  checkPressure(c, 'range.max_bar', range.max_bar);
  if (!c.failed && range.min_bar >= range.max_bar) c.error({ code: PRESS.INVALID_RANGE, field: 'range' });
}

function rangeWarning(c: Checker, field: string, p_bar: number, range: PressureRange | undefined): void {
  if (range !== undefined && (p_bar < range.min_bar || p_bar > range.max_bar)) {
    c.warn({ code: PRESS.PRESSURE_OUT_OF_RANGE, field, value: p_bar, min: range.min_bar, max: range.max_bar });
  }
}

/** P2 para passar de q1 a q2 na mesma ponta. */
export function pressureForFlow(i: {
  pressure1_bar: number;
  flow1_L_min: number;
  flow2_L_min: number;
  range?: PressureRange;
}): Result<{ pressure2_bar: number; deltaP_pct: number }> {
  const c = new Checker();
  checkPressure(c, 'pressure1_bar', i.pressure1_bar);
  c.positive('flow1_L_min', i.flow1_L_min);
  c.positive('flow2_L_min', i.flow2_L_min);
  checkRange(c, i.range);
  if (c.failed) return fail(c.errors);
  const pressure2_bar = pressureForFlow_bar(i.pressure1_bar, i.flow1_L_min, i.flow2_L_min);
  const deltaP_pct = ((pressure2_bar - i.pressure1_bar) / i.pressure1_bar) * 100;
  if (Math.abs(deltaP_pct) > DELTA_P_LIMIT_PCT) {
    c.warn({ code: PRESS.DELTA_P_GT_20PCT, field: 'pressure2_bar', value: deltaP_pct, max: DELTA_P_LIMIT_PCT });
  }
  rangeWarning(c, 'pressure2_bar', pressure2_bar, i.range);
  return ok({ pressure2_bar, deltaP_pct }, c.warnings);
}

/** q2 na pressão P2, a partir de (P1, q1). */
export function flowAtPressure(i: { pressure1_bar: number; flow1_L_min: number; pressure2_bar: number }): Result<{ flow2_L_min: number }> {
  const c = new Checker();
  checkPressure(c, 'pressure1_bar', i.pressure1_bar);
  c.positive('flow1_L_min', i.flow1_L_min);
  checkPressure(c, 'pressure2_bar', i.pressure2_bar);
  if (c.failed) return fail(c.errors);
  return ok({ flow2_L_min: flowAtPressure_L_min(i.pressure1_bar, i.flow1_L_min, i.pressure2_bar) });
}

/** Vazão nominal aproximada a 3 bar para um código ISO (derivada, sem catálogo). */
export function isoNominalFlow(i: { isoCode: string }): Result<{ flow_L_min: number; pressure_bar: number }> {
  if (!(ISO_CODES as readonly string[]).includes(i.isoCode)) {
    return fail([{ code: PRESS.UNKNOWN_ISO_CODE, field: 'isoCode' }]);
  }
  return ok({
    flow_L_min: isoCodeToGpm(i.isoCode as IsoCode) * ISO_CODE_TO_L_MIN_AT_3BAR,
    pressure_bar: REFERENCE_PRESSURE_BAR,
  });
}

export interface IsoCandidate {
  readonly isoCode: IsoCode;
  readonly nominalFlow_L_min: number;
  readonly requiredPressure_bar: number;
  readonly inRange: boolean;
}

/**
 * Escolhe o código cuja pressão necessária para a vazão requerida fica mais
 * perto de 3 bar. Se houver faixa informada, prefere códigos dentro dela.
 */
export function selectIsoCode(i: {
  requiredFlow_L_min: number;
  codes?: readonly string[];
  range?: PressureRange;
}): Result<{ selected: IsoCandidate; candidates: IsoCandidate[] }> {
  const c = new Checker();
  c.positive('requiredFlow_L_min', i.requiredFlow_L_min);
  checkRange(c, i.range);
  const codes = i.codes ?? ISO_CODES;
  if (codes.length === 0) c.error({ code: 'E_EMPTY_LIST', field: 'codes' });
  for (const code of codes) {
    if (!(ISO_CODES as readonly string[]).includes(code)) c.error({ code: PRESS.UNKNOWN_ISO_CODE, field: 'codes', hint: code });
  }
  if (c.failed) return fail(c.errors);

  const candidates: IsoCandidate[] = codes.map((code) => {
    const nominalFlow_L_min = isoCodeToGpm(code as IsoCode) * ISO_CODE_TO_L_MIN_AT_3BAR;
    const requiredPressure_bar = pressureForFlow_bar(REFERENCE_PRESSURE_BAR, nominalFlow_L_min, i.requiredFlow_L_min);
    const inRange = i.range === undefined || (requiredPressure_bar >= i.range.min_bar && requiredPressure_bar <= i.range.max_bar);
    return { isoCode: code as IsoCode, nominalFlow_L_min, requiredPressure_bar, inRange };
  });
  const pool = candidates.some((k) => k.inRange) ? candidates.filter((k) => k.inRange) : candidates;
  if (!candidates.some((k) => k.inRange)) c.warn({ code: PRESS.NO_CODE_IN_RANGE, field: 'range' });
  const dist = (k: IsoCandidate): number => Math.abs(k.requiredPressure_bar - REFERENCE_PRESSURE_BAR);
  const selected = pool.reduce((best, k) => (dist(k) < dist(best) ? k : best));
  return ok({ selected, candidates }, c.warnings);
}
