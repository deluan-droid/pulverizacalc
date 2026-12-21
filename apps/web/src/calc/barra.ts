/**
 * Adaptador da barra terrestre: nomes e guardas das telas sobre o motor (packages/core).
 * Nenhuma fórmula aqui: cada função só chama o motor.
 */
import {
  appliedRate_L_ha,
  boomHeightGeometry,
  boomTotalFlow_L_min,
  boomWidth_m,
  collectedFlow_L_min,
  directedSpacing_m,
  expectedCollectedVolume_mL,
  fieldCapacity_ha_h,
  meanPassSpeed_km_h,
  relativeDeviation_pct,
  requiredNozzleFlow_L_min,
  sampleStatistics,
  speedKmh_to_ms,
} from 'pulverizacalc-core';

/** F1: q [L/min] = Q·v·e/600. */
export const calcVazaoBico = requiredNozzleFlow_L_min;

/** F2: Q [L/ha]; 0 se v ou e não forem positivos. */
export function calcTaxa(q: number, v: number, e: number): number {
  return v <= 0 || e <= 0 ? 0 : appliedRate_L_ha(q, v, e);
}

/** F4: espaçamento efetivo da aplicação dirigida. */
export function calcEspacamentoDirigida(espacamentoLinhas: number, bicosPorLinha: number): number {
  return bicosPorLinha <= 0 ? espacamentoLinhas : directedSpacing_m(espacamentoLinhas, bicosPorLinha);
}

/** F5: velocidade pela média das passadas (até 3 repetições). */
export function calcVelocidadeReal(
  distanciaM: number,
  temposSec: number[]
): { speedMs: number; speedKmh: number; avgTimeSec: number } {
  const validTimes = temposSec.filter((t) => Number.isFinite(t) && t > 0).slice(0, 3);
  if (validTimes.length === 0 || distanciaM <= 0) return { speedMs: 0, speedKmh: 0, avgTimeSec: 0 };
  const speedKmh = meanPassSpeed_km_h(distanciaM, validTimes);
  return {
    speedMs: speedKmh_to_ms(speedKmh),
    speedKmh,
    avgTimeSec: sampleStatistics(validTimes).mean ?? 0,
  };
}

/** F6: vazão por coleta; 0 se o tempo não for positivo. */
export function calcVazaoColeta(volumeMl: number, tempoSec: number): number {
  return tempoSec <= 0 ? 0 : collectedFlow_L_min(volumeMl, tempoSec);
}

export const calcVolumeEsperadoColeta = expectedCollectedVolume_mL;

/** F7: desvios do bico em relação ao nominal e à média (%). */
export function calcDesviosBico(qi: number, qNom: number, qMedia: number): { dNomPct: number; dMedPct: number } {
  return {
    dNomPct: qNom > 0 ? relativeDeviation_pct(qi, qNom) : 0,
    dMedPct: qMedia > 0 ? relativeDeviation_pct(qi, qMedia) : 0,
  };
}

export const calcLarguraBarra = boomWidth_m;
export const calcVazaoTotal = boomTotalFlow_L_min;

/** Capacidade [ha/h] com eficiência em % (padrão 100). */
export function calcCapacidadeTeorica(vKmh: number, larguraM: number, eficienciaPct = 100): number {
  return fieldCapacity_ha_h(vKmh, larguraM, eficienciaPct);
}

const GEOMETRIA_VAZIA = { wM: 0, recobrimentoR: 0, hMinM: 0, sobreposicaoPct: 0, hRecM: 0 };

/** F10 e F11: geometria de altura; zeros se espaçamento ou ângulo forem inválidos. */
export function calcGeometriaAltura(
  alturaM: number,
  espacamentoM: number,
  anguloGraus: number,
  fatorOutroAngulo = 1.4
): { wM: number; recobrimentoR: number; hMinM: number; sobreposicaoPct: number; hRecM: number } {
  const r = boomHeightGeometry({ height_m: alturaM, spacing_m: espacamentoM, fanAngle_deg: anguloGraus, otherAngleFactor: fatorOutroAngulo });
  return r.ok ? r.value : GEOMETRIA_VAZIA;
}
