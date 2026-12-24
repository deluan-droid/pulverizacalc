/**
 * Seção 5 (F1–F7, F9–F11) — Cálculos puros de pulverização em barra terrestre.
 * Todas as funções são puras e usam SI / unidades declaradas.
 */

// F1: q (L/min) = Q (L/ha) * v (km/h) * e (m) / 600
export function calcVazaoBico(Q: number, v: number, e: number): number {
  return (Q * v * e) / 600;
}

// F2: Q (L/ha) = 600 * q (L/min) / (v (km/h) * e (m))
export function calcTaxa(q: number, v: number, e: number): number {
  if (v <= 0 || e <= 0) return 0;
  return (600 * q) / (v * e);
}

// F3: v (km/h) = 600 * q (L/min) / (Q (L/ha) * e (m))
export function calcVelocidadeNecessaria(q: number, Q: number, e: number): number {
  if (Q <= 0 || e <= 0) return 0;
  return (600 * q) / (Q * e);
}

// F4: e_efetivo (m) = espacamentoLinhas (m) / bicosPorLinha
export function calcEspacamentoDirigida(
  espacamentoLinhas: number,
  bicosPorLinha: number
): number {
  if (bicosPorLinha <= 0) return espacamentoLinhas;
  return espacamentoLinhas / bicosPorLinha;
}

// F5: v (km/h) = 3.6 * d (m) / t (s); suporta média de até 3 repetições
export function calcVelocidadeReal(
  distanciaM: number,
  temposSec: number[]
): { speedMs: number; speedKmh: number; avgTimeSec: number } {
  const validTimes = temposSec.filter((t) => Number.isFinite(t) && t > 0).slice(0, 3);
  if (validTimes.length === 0 || distanciaM <= 0) {
    return { speedMs: 0, speedKmh: 0, avgTimeSec: 0 };
  }
  const avgTimeSec =
    validTimes.reduce((acc, t) => acc + t, 0) / validTimes.length;
  const speedMs = distanciaM / avgTimeSec;
  const speedKmh = speedMs * 3.6;
  return { speedMs, speedKmh, avgTimeSec };
}

// F6: q (L/min) = 0.06 * V (mL) / t (s)
export function calcVazaoColeta(volumeMl: number, tempoSec: number): number {
  if (tempoSec <= 0) return 0;
  return (0.06 * volumeMl) / tempoSec;
}

// F6 inverso: Vesp (mL) = q (L/min) * t (s) / 0.06
export function calcVolumeEsperadoColeta(qLMin: number, tempoSec: number): number {
  return (qLMin * tempoSec) / 0.06;
}

// F7: desvios do bico em relação ao nominal e à média (%)
export function calcDesviosBico(
  qi: number,
  qNom: number,
  qMedia: number
): { dNomPct: number; dMedPct: number } {
  const dNomPct = qNom > 0 ? ((qi - qNom) / qNom) * 100 : 0;
  const dMedPct = qMedia > 0 ? ((qi - qMedia) / qMedia) * 100 : 0;
  return { dNomPct, dMedPct };
}

// F9: largura efetiva (m), vazão total (L/min) e capacidade teórica (ha/h)
export function calcLarguraBarra(numBicos: number, espacamentoM: number): number {
  return numBicos * espacamentoM;
}

export function calcVazaoTotal(numBicos: number, qBicoLMin: number): number {
  return numBicos * qBicoLMin;
}

export function calcCapacidadeTeorica(
  vKmh: number,
  larguraM: number,
  eficienciaPct = 100
): number {
  return (vKmh * larguraM * (eficienciaPct / 100)) / 10;
}

// F10: geometria de barra e cobertura de jatos
export function calcGeometriaAltura(
  alturaM: number,
  espacamentoM: number,
  anguloGraus: number,
  fatorOutroAngulo = 1.4
): {
  wM: number;
  recobrimentoR: number;
  hMinM: number;
  sobreposicaoPct: number;
  hRecM: number;
} {
  const halfRad = ((anguloGraus / 2) * Math.PI) / 180;
  const tanHalf = Math.tan(halfRad);
  if (tanHalf <= 0 || espacamentoM <= 0) {
    return {
      wM: 0,
      recobrimentoR: 0,
      hMinM: 0,
      sobreposicaoPct: 0,
      hRecM: 0,
    };
  }
  const wM = 2 * alturaM * tanHalf;
  const recobrimentoR = wM / espacamentoM;
  const hMinM = espacamentoM / tanHalf;
  const sobreposicaoPct = ((wM - espacamentoM) / espacamentoM) * 100;

  // F11: TeeJet 110° -> 0.50*(e/0.50); 80° -> 0.75*(e/0.50); outros -> hMin * fator
  let hRecM: number;
  if (Math.abs(anguloGraus - 110) < 0.5) {
    hRecM = 0.5 * (espacamentoM / 0.5);
  } else if (Math.abs(anguloGraus - 80) < 0.5) {
    hRecM = 0.75 * (espacamentoM / 0.5);
  } else {
    hRecM = hMinM * fatorOutroAngulo;
  }

  return { wM, recobrimentoR, hMinM, sobreposicaoPct, hRecM };
}
