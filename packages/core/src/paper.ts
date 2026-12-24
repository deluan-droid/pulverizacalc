/**
 * Papel hidrossensível: densidade de gotas por cartão e as contas dos diagnósticos
 * (queda local, picos e vales, gradiente lateral, bordas x centro). O núcleo só
 * calcula; a regra de semáforo e o texto ficam na UI.
 */
import { fail, ok, type Result } from './result';
import { sampleStatistics } from './statistics';

/** Densidade observada [gotas/cm²] = contagem / área do cartão. */
export const observedDropletDensity_per_cm2 = (count: number, area_cm2: number): number => count / area_cm2;

export interface PaperMeans {
  density_per_cm2: number;
  coverage_pct: number;
}

/** Médias de densidade e cobertura dos cartões de campo. */
export function paperMeans(cards: readonly { density_per_cm2: number; coverage_pct: number }[]): Result<PaperMeans> {
  if (cards.length === 0) return fail([{ code: 'E_EMPTY_LIST', field: 'cards' }]);
  const d = sampleStatistics(cards.map((k) => k.density_per_cm2)).mean as number;
  const v = sampleStatistics(cards.map((k) => k.coverage_pct)).mean as number;
  return ok({ density_per_cm2: d, coverage_pct: v });
}

/** Limite de queda local: fator = 1 - queda%/100; limite [gotas/cm²] = média · fator. */
export function localDropThreshold(i: { meanDensity_per_cm2: number; drop_pct: number }): { factor: number; threshold_per_cm2: number } {
  const factor = 1 - i.drop_pct / 100;
  return { factor, threshold_per_cm2: i.meanDensity_per_cm2 * factor };
}

/**
 * Picos e vales entre cartões vizinhos (ordenados por posição): conta quantos
 * têm densidade > 15% acima, ou < 15% abaixo, de ambos os vizinhos.
 */
export function neighbourAlternations(densities_per_cm2: readonly number[]): number {
  let alternations = 0;
  for (let k = 1; k < densities_per_cm2.length - 1; k++) {
    const prev = densities_per_cm2[k - 1] as number;
    const curr = densities_per_cm2[k] as number;
    const next = densities_per_cm2[k + 1] as number;
    const isPeak = curr > prev * 1.15 && curr > next * 1.15;
    const isValley = curr < prev * 0.85 && curr < next * 0.85;
    if (isPeak || isValley) alternations++;
  }
  return alternations;
}

/**
 * Gradiente lateral: regressão linear densidade x posição; devolve a variação
 * entre as pontas em % da média. null se a faixa de posições for <= minSpan_m (padrão 0,05 m).
 */
export function lateralGradient_pct(points: readonly { x_m: number; density_per_cm2: number }[], meanDensity_per_cm2: number, minSpan_m = 0.05): number | null {
  const n = points.length;
  if (n < 2 || !(meanDensity_per_cm2 > 0)) return null;
  const xs = points.map((p) => p.x_m);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  if (!(xMax - xMin > minSpan_m)) return null;
  const meanX = sampleStatistics(xs).mean as number;
  let num = 0;
  let den = 0;
  for (const p of points) {
    num += (p.x_m - meanX) * (p.density_per_cm2 - meanDensity_per_cm2);
    den += (p.x_m - meanX) ** 2;
  }
  if (!(den > 0)) return null;
  const slope = num / den;
  return (Math.abs(slope * (xMax - xMin)) / meanDensity_per_cm2) * 100;
}

export interface EdgeVsCenter {
  centerMean_per_cm2: number;
  edgeMean_per_cm2: number;
  /** Média das bordas em % da média do centro. */
  edgeToCenter_pct: number;
}

/**
 * Bordas x centro de uma faixa (cartões ordenados por posição, n >= 4): as bordas
 * são os 25% (mín. 1) de cada lado. null se não houver centro.
 */
export function edgeVsCenter(densities_per_cm2: readonly number[]): EdgeVsCenter | null {
  const n = densities_per_cm2.length;
  if (n < 4) return null;
  const edgeCount = Math.max(1, Math.floor(n * 0.25));
  const center = densities_per_cm2.slice(edgeCount, n - edgeCount);
  if (center.length === 0) return null;
  const edges = [...densities_per_cm2.slice(0, edgeCount), ...densities_per_cm2.slice(n - edgeCount)];
  const centerMean_per_cm2 = sampleStatistics(center).mean as number;
  const edgeMean_per_cm2 = sampleStatistics(edges).mean as number;
  return { centerMean_per_cm2, edgeMean_per_cm2, edgeToCenter_pct: (edgeMean_per_cm2 / centerMean_per_cm2) * 100 };
}

/** Índice (0-based) do ponto de pressão mais próximo de p; empate fica com o primeiro. -1 se a lista é vazia. */
export function nearestPressureIndex(pressures_bar: readonly number[], p_bar: number): number {
  let best = -1;
  let bestDist = Infinity;
  pressures_bar.forEach((q, k) => {
    const d = Math.abs(p_bar - q);
    if (d < bestDist) {
      bestDist = d;
      best = k;
    }
  });
  return best;
}

/**
 * Distância normalizada ao centro da faixa de pressão do bico: |P - (Pmin+Pmax)/2| / max(0,1; Pmax-Pmin).
 * Quanto menor, mais central. Usada para ordenar bicos candidatos.
 */
export function pressureRangeOffCenter(i: { pressure_bar: number; min_bar: number; max_bar: number }): number {
  const mid = (i.min_bar + i.max_bar) / 2;
  const span = Math.max(0.1, i.max_bar - i.min_bar);
  return Math.abs(i.pressure_bar - mid) / span;
}
