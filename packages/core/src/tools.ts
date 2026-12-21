/**
 * Ferramentas profissionais: simulação de PWM, custo do erro de taxa e avaliação
 * de transecto de deposição. Sem recomendação: só números e códigos.
 */
import { fail, ok, type Result } from './result';
import { relativeDeviation_pct, sampleStatistics } from './statistics';
import { Checker } from './validation';

export interface PwmSimulation {
  /** Vazão média [L/min] = vazão à pressão · duty/100. */
  meanFlow_L_min: number;
  /** Tempo aberto por ciclo [ms]; 0 se a frequência for 0. */
  openTime_ms: number;
  /** Tempo fechado por ciclo [ms]; 0 se a frequência for 0. */
  closedTime_ms: number;
}

/** PWM: duty limitado a 0..100%. */
export function pwmSimulation(i: { flowAtPressure_L_min: number; duty_pct: number; frequency_Hz: number }): Result<PwmSimulation> {
  const c = new Checker();
  c.nonNegative('flowAtPressure_L_min', i.flowAtPressure_L_min);
  c.finite('duty_pct', i.duty_pct);
  c.nonNegative('frequency_Hz', i.frequency_Hz);
  if (c.failed) return fail(c.errors);
  const duty = Math.min(100, Math.max(0, i.duty_pct));
  const cycle_ms = i.frequency_Hz > 0 ? 1000 / i.frequency_Hz : 0;
  return ok({
    meanFlow_L_min: (i.flowAtPressure_L_min * duty) / 100,
    openTime_ms: i.frequency_Hz > 0 ? (duty / 100) * cycle_ms : 0,
    closedTime_ms: i.frequency_Hz > 0 ? (1 - duty / 100) * cycle_ms : 0,
  });
}

export interface RateErrorCost {
  /** Erro da taxa real vs alvo [%]. */
  error_pct: number;
  /** Custo extra por hectare = custo da calda por ha · erro/100. */
  extraCostPerHa: number;
  extraCostTotal: number;
}

/** Custo do erro de taxa. Taxa alvo deve ser > 0. */
export function rateErrorCost(i: { targetRate_L_ha: number; actualRate_L_ha: number; area_ha: number; mixCostPerHa: number }): Result<RateErrorCost> {
  const c = new Checker();
  c.positive('targetRate_L_ha', i.targetRate_L_ha);
  c.nonNegative('actualRate_L_ha', i.actualRate_L_ha);
  c.nonNegative('area_ha', i.area_ha);
  c.nonNegative('mixCostPerHa', i.mixCostPerHa);
  if (c.failed) return fail(c.errors);
  const error_pct = relativeDeviation_pct(i.actualRate_L_ha, i.targetRate_L_ha);
  const extraCostPerHa = i.mixCostPerHa * (error_pct / 100);
  return ok({ error_pct, extraCostPerHa, extraCostTotal: extraCostPerHa * i.area_ha });
}

export interface TransectPoint {
  readonly distance_m: number;
  readonly deposition: number;
}

export interface TransectEvaluation {
  /** Pontos dentro da faixa de trabalho (|distância| <= largura/2). */
  readonly n: number;
  readonly mean: number | null;
  /** CV amostral (n-1) [%]; null se n < 2 ou média <= 0 ("sem dados suficientes"). */
  readonly cv_pct: number | null;
  readonly min: number | null;
  readonly max: number | null;
}

export function transectEvaluation(i: { points: readonly TransectPoint[]; swathWidth_m: number }): Result<TransectEvaluation> {
  const c = new Checker();
  c.positive('swathWidth_m', i.swathWidth_m);
  i.points.forEach((p, k) => {
    c.finite(`points[${k}].distance_m`, p.distance_m);
    c.finite(`points[${k}].deposition`, p.deposition);
  });
  if (c.failed) return fail(c.errors);
  const inside = i.points.filter((p) => Math.abs(p.distance_m) <= i.swathWidth_m / 2).map((p) => p.deposition);
  const s = sampleStatistics(inside);
  return ok({ n: s.n, mean: s.mean, cv_pct: s.cv_pct, min: s.min, max: s.max });
}
