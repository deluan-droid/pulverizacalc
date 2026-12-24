/**
 * Seção 5 (F16) — Estatística descritiva de cartões de papel hidrossensível.
 * Exige n >= 3 para CV conforme especificação F16.
 */
export interface EstatisticaAmostral {
  n: number;
  mean: number | null;
  min: number | null;
  max: number | null;
  amplitude: number | null;
  stdDev: number | null; // s amostral (n - 1), requer n >= 2
  cvPct: number | null; // CV = (s / mean) * 100, requer n >= 3 e mean > 0
}

export function calcEstatistica(values: number[]): EstatisticaAmostral {
  const n = values.length;
  if (n === 0) {
    return {
      n: 0,
      mean: null,
      min: null,
      max: null,
      amplitude: null,
      stdDev: null,
      cvPct: null,
    };
  }

  const mean = values.reduce((acc, v) => acc + v, 0) / n;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const amplitude = max - min;

  if (n < 2) {
    return {
      n,
      mean,
      min,
      max,
      amplitude,
      stdDev: null,
      cvPct: null,
    };
  }

  const variance =
    values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (n - 1);
  const stdDev = Math.sqrt(variance);
  const cvPct = n >= 3 && mean > 0 ? (stdDev / mean) * 100 : null;

  return {
    n,
    mean,
    min,
    max,
    amplitude,
    stdDev,
    cvPct,
  };
}
