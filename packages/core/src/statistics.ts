/**
 * Estatística amostral única do núcleo: média, desvio padrão amostral (n-1) e
 * coeficiente de variação. Toda tela e toda ferramenta usa estas funções.
 * Sem dados suficientes o resultado é null (nunca 0 disfarçado de medida).
 */
import { fail, ok, type Result } from './result';
import { Checker } from './validation';

export interface SampleStatistics {
  readonly n: number;
  readonly mean: number | null;
  readonly min: number | null;
  readonly max: number | null;
  /** max - min. */
  readonly range: number | null;
  /** Desvio padrão amostral (n-1); null se n < 2. */
  readonly stdDev: number | null;
  /** CV [%] = s/média·100; null se n < minCountForCv ou média <= 0. */
  readonly cv_pct: number | null;
}

/** Desvio padrão amostral (n-1). null se n < 2. */
export function sampleStdDev(values: readonly number[]): number | null {
  const n = values.length;
  if (n < 2) return null;
  const mean = values.reduce((a, v) => a + v, 0) / n;
  const variance = values.reduce((a, v) => a + (v - mean) ** 2, 0) / (n - 1);
  return Math.sqrt(variance);
}

/** CV [%] com desvio amostral (n-1). null se n < 2 ou média <= 0. */
export function coefficientOfVariation_pct(values: readonly number[]): number | null {
  const s = sampleStdDev(values);
  if (s === null) return null;
  const mean = values.reduce((a, v) => a + v, 0) / values.length;
  return mean > 0 ? (s / mean) * 100 : null;
}

/**
 * Estatística descritiva. minCountForCv: nº mínimo de valores para informar o CV
 * (padrão 2; o papel hidrossensível exige 3 pela especificação F16).
 */
export function sampleStatistics(values: readonly number[], opts: { minCountForCv?: number } = {}): SampleStatistics {
  const n = values.length;
  if (n === 0) return { n: 0, mean: null, min: null, max: null, range: null, stdDev: null, cv_pct: null };
  const minCountForCv = opts.minCountForCv ?? 2;
  const mean = values.reduce((a, v) => a + v, 0) / n;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const stdDev = sampleStdDev(values);
  const cv_pct = stdDev !== null && n >= minCountForCv && mean > 0 ? (stdDev / mean) * 100 : null;
  return { n, mean, min, max, range: max - min, stdDev, cv_pct };
}

/** Desvio relativo [%] de um valor em relação à referência: (valor - ref)/ref·100. */
export function relativeDeviation_pct(value: number, reference: number): number {
  return ((value - reference) / reference) * 100;
}

/** Valida a lista e devolve a estatística (para chamadas que querem Result). */
export function checkedSampleStatistics(values: readonly number[], opts: { minCountForCv?: number } = {}): Result<SampleStatistics> {
  const c = new Checker();
  if (!Array.isArray(values) || values.length === 0) return fail([{ code: 'E_EMPTY_LIST', field: 'values' }]);
  values.forEach((v, k) => c.finite(`values[${k}]`, v));
  return c.failed ? fail(c.errors) : ok(sampleStatistics(values, opts), c.warnings);
}
