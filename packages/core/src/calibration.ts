/**
 * Calibração de barra: q = Q·V·E/600 e inversos, velocidade por cronômetro,
 * desvio vs alvo, vazão da barra, largura efetiva e autonomia do tanque.
 *
 * Unidades: q [L/min por ponta], Q [L/ha], V [km/h], E [m], d [m], t [s].
 * Prova do 600: V·E·1000/60 m²/min ÷ 10 000 m²/ha = V·E/600 ha/min.
 */
import { fail, ok, type Result } from './result';
import { Checker, checkSpacing, checkSpeed } from './validation';

export const CAL = {
  PASSES_DIVERGE: 'W_PASSES_DIVERGE',
  SHORT_TIMING: 'W_SHORT_TIMING',
  SINGLE_PASS: 'W_SINGLE_PASS',
  RESULT_OUT_OF_RANGE: 'W_RESULT_OUT_OF_RANGE',
} as const;

export type ToleranceStatus = 'WITHIN_TOLERANCE' | 'OUTSIDE_TOLERANCE';

/** Tolerância provisória de calibração (sem fonte confirmada; ver README). */
export const DEFAULT_CALIBRATION_TOLERANCE_PCT = 5;
/** Diferença máxima provisória entre passadas do cronômetro. */
export const DEFAULT_PASS_SPREAD_PCT = 5;
/** Tempo mínimo de passada para erro de cronômetro aceitável. */
export const MIN_PASS_TIME_S = 10;

const done = <T>(c: Checker, value: () => T): Result<T> =>
  c.failed ? fail(c.errors) : ok(value(), c.warnings);

/** q [L/min] necessária por ponta para atingir Q. */
export function nozzleFlowRequired(i: { rate_L_ha: number; speed_km_h: number; spacing_m: number }): Result<{ flow_L_min: number }> {
  const c = new Checker();
  c.positive('rate_L_ha', i.rate_L_ha);
  checkSpeed(c, 'speed_km_h', i.speed_km_h);
  checkSpacing(c, 'spacing_m', i.spacing_m);
  return done(c, () => ({ flow_L_min: (i.rate_L_ha * i.speed_km_h * i.spacing_m) / 600 }));
}

/** Q [L/ha] aplicada a partir da vazão por ponta. */
export function applicationRate(i: { flow_L_min: number; speed_km_h: number; spacing_m: number }): Result<{ rate_L_ha: number }> {
  const c = new Checker();
  c.positive('flow_L_min', i.flow_L_min);
  checkSpeed(c, 'speed_km_h', i.speed_km_h);
  checkSpacing(c, 'spacing_m', i.spacing_m);
  return done(c, () => ({ rate_L_ha: (600 * i.flow_L_min) / (i.speed_km_h * i.spacing_m) }));
}

/** V [km/h] que resulta em Q com a vazão e espaçamento dados. */
export function speedForRate(i: { flow_L_min: number; rate_L_ha: number; spacing_m: number }): Result<{ speed_km_h: number }> {
  const c = new Checker();
  c.positive('flow_L_min', i.flow_L_min);
  c.positive('rate_L_ha', i.rate_L_ha);
  checkSpacing(c, 'spacing_m', i.spacing_m);
  if (c.failed) return fail(c.errors);
  const speed_km_h = (600 * i.flow_L_min) / (i.rate_L_ha * i.spacing_m);
  if (speed_km_h < 2 || speed_km_h > 40) c.warn({ code: CAL.RESULT_OUT_OF_RANGE, field: 'speed_km_h', value: speed_km_h, min: 2, max: 40 });
  return ok({ speed_km_h }, c.warnings);
}

/** E [m] que resulta em Q com vazão e velocidade dadas. */
export function spacingForRate(i: { flow_L_min: number; rate_L_ha: number; speed_km_h: number }): Result<{ spacing_m: number }> {
  const c = new Checker();
  c.positive('flow_L_min', i.flow_L_min);
  c.positive('rate_L_ha', i.rate_L_ha);
  checkSpeed(c, 'speed_km_h', i.speed_km_h);
  if (c.failed) return fail(c.errors);
  const spacing_m = (600 * i.flow_L_min) / (i.rate_L_ha * i.speed_km_h);
  if (spacing_m < 0.25 || spacing_m > 1) c.warn({ code: CAL.RESULT_OUT_OF_RANGE, field: 'spacing_m', value: spacing_m, min: 0.25, max: 1 });
  return ok({ spacing_m }, c.warnings);
}

export interface StopwatchPass {
  readonly distance_m: number;
  readonly time_s: number;
}

/**
 * V = 3,6·d/t por passada; resultado = média das velocidades das passadas.
 * Avisa se só uma passada, se t < 10 s, ou se passadas divergem > 5%.
 */
export function speedFromStopwatch(i: { passes: readonly StopwatchPass[]; maxSpread_pct?: number }): Result<{
  speed_km_h: number;
  passSpeeds_km_h: number[];
  spread_pct: number;
}> {
  const c = new Checker();
  if (!Array.isArray(i.passes) || i.passes.length === 0) {
    c.error({ code: 'E_EMPTY_LIST', field: 'passes' });
    return fail(c.errors);
  }
  const maxSpread = i.maxSpread_pct ?? DEFAULT_PASS_SPREAD_PCT;
  c.positive('maxSpread_pct', maxSpread);
  i.passes.forEach((p, k) => {
    c.positive(`passes[${k}].distance_m`, p.distance_m);
    c.positive(`passes[${k}].time_s`, p.time_s);
  });
  if (c.failed) return fail(c.errors);

  const passSpeeds_km_h = i.passes.map((p) => (3.6 * p.distance_m) / p.time_s);
  const speed_km_h = passSpeeds_km_h.reduce((a, b) => a + b, 0) / passSpeeds_km_h.length;
  const spread_pct = ((Math.max(...passSpeeds_km_h) - Math.min(...passSpeeds_km_h)) / speed_km_h) * 100;

  checkSpeed(c, 'speed_km_h', speed_km_h);
  if (c.failed) return fail(c.errors);
  if (i.passes.length === 1) c.warn({ code: CAL.SINGLE_PASS, field: 'passes' });
  i.passes.forEach((p, k) => {
    if (p.time_s < MIN_PASS_TIME_S) c.warn({ code: CAL.SHORT_TIMING, field: `passes[${k}].time_s`, value: p.time_s, min: MIN_PASS_TIME_S });
  });
  if (spread_pct > maxSpread) c.warn({ code: CAL.PASSES_DIVERGE, field: 'passes', value: spread_pct, max: maxSpread });
  return ok({ speed_km_h, passSpeeds_km_h, spread_pct }, c.warnings);
}

/** Calibração: Q aplicada, desvio vs alvo, q requerida e status de tolerância. */
export function calibrationCheck(i: {
  measuredFlow_L_min: number;
  speed_km_h: number;
  spacing_m: number;
  targetRate_L_ha: number;
  tolerance_pct?: number;
}): Result<{
  rate_L_ha: number;
  deviation_pct: number;
  requiredFlow_L_min: number;
  status: ToleranceStatus;
  tolerance_pct: number;
}> {
  const c = new Checker();
  const tol = i.tolerance_pct ?? DEFAULT_CALIBRATION_TOLERANCE_PCT;
  c.positive('measuredFlow_L_min', i.measuredFlow_L_min);
  checkSpeed(c, 'speed_km_h', i.speed_km_h);
  checkSpacing(c, 'spacing_m', i.spacing_m);
  c.positive('targetRate_L_ha', i.targetRate_L_ha);
  c.positive('tolerance_pct', tol);
  return done(c, () => {
    const rate_L_ha = (600 * i.measuredFlow_L_min) / (i.speed_km_h * i.spacing_m);
    const deviation_pct = ((rate_L_ha - i.targetRate_L_ha) / i.targetRate_L_ha) * 100;
    const requiredFlow_L_min = (i.targetRate_L_ha * i.speed_km_h * i.spacing_m) / 600;
    const status: ToleranceStatus = Math.abs(deviation_pct) <= tol ? 'WITHIN_TOLERANCE' : 'OUTSIDE_TOLERANCE';
    return { rate_L_ha, deviation_pct, requiredFlow_L_min, status, tolerance_pct: tol };
  });
}

/** Vazão total da barra [L/min] = n·q. */
export function boomFlow(i: { nozzleCount: number; flow_L_min: number }): Result<{ totalFlow_L_min: number }> {
  const c = new Checker();
  c.integer('nozzleCount', i.nozzleCount, 1);
  c.positive('flow_L_min', i.flow_L_min);
  return done(c, () => ({ totalFlow_L_min: i.nozzleCount * i.flow_L_min }));
}

/** Largura efetiva [m] = n·E, com n inteiro (nunca L/E fracionário). */
export function effectiveWidth(i: { nozzleCount: number; spacing_m: number }): Result<{ width_m: number }> {
  const c = new Checker();
  c.integer('nozzleCount', i.nozzleCount, 1);
  checkSpacing(c, 'spacing_m', i.spacing_m);
  return done(c, () => ({ width_m: i.nozzleCount * i.spacing_m }));
}

/** Autonomia de um tanque: área [ha] e tempo [min] à capacidade operacional dada. */
export function tankAutonomy(i: { tankCapacity_L: number; rate_L_ha: number; fieldCapacity_ha_h: number }): Result<{
  area_ha: number;
  time_min: number;
}> {
  const c = new Checker();
  c.positive('tankCapacity_L', i.tankCapacity_L);
  c.positive('rate_L_ha', i.rate_L_ha);
  c.positive('fieldCapacity_ha_h', i.fieldCapacity_ha_h);
  return done(c, () => {
    const area_ha = i.tankCapacity_L / i.rate_L_ha;
    return { area_ha, time_min: (area_ha / i.fieldCapacity_ha_h) * 60 };
  });
}
