/**
 * Estatística descritiva de cartões de papel hidrossensível sobre o motor
 * (packages/core). O CV exige n >= 3 pela especificação F16.
 */
import { sampleStatistics } from 'pulverizacalc-core';

export interface EstatisticaAmostral {
  n: number;
  mean: number | null;
  min: number | null;
  max: number | null;
  amplitude: number | null;
  stdDev: number | null;
  cvPct: number | null;
}

export function calcEstatistica(values: number[]): EstatisticaAmostral {
  const s = sampleStatistics(values, { minCountForCv: 3 });
  return { n: s.n, mean: s.mean, min: s.min, max: s.max, amplitude: s.range, stdDev: s.stdDev, cvPct: s.cv_pct };
}
