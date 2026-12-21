/** Adaptador das ferramentas Pro (PWM, custo do erro de taxa, transecto) sobre o motor. */
import { pwmSimulation, rateErrorCost, transectEvaluation } from 'pulverizacalc-core';

export function simularPwm(qPressaoLMin: number, dutyPct: number, frequenciaHz: number) {
  const r = pwmSimulation({ flowAtPressure_L_min: qPressaoLMin, duty_pct: dutyPct, frequency_Hz: frequenciaHz });
  return r.ok
    ? { qMediaLMin: r.value.meanFlow_L_min, tempoAbertoMs: r.value.openTime_ms, tempoFechadoMs: r.value.closedTime_ms }
    : { qMediaLMin: 0, tempoAbertoMs: 0, tempoFechadoMs: 0 };
}

/** Entrada inválida (por exemplo taxa alvo 0) mostra zeros, como a tela sempre mostrou. */
export function custoErroTaxa(taxaAlvo: number, taxaReal: number, areaHa: number, custoCaldaHa: number) {
  const r = rateErrorCost({ targetRate_L_ha: taxaAlvo, actualRate_L_ha: taxaReal, area_ha: areaHa, mixCostPerHa: custoCaldaHa });
  return r.ok
    ? { erroPct: r.value.error_pct, custoExtraHa: r.value.extraCostPerHa, custoExtraTotal: r.value.extraCostTotal }
    : { erroPct: 0, custoExtraHa: 0, custoExtraTotal: 0 };
}

/** CV, média, mínimo e máximo ficam null quando não há dados suficientes (a tela avisa). */
export function avaliarTransecto(pontos: { distanciaM: number; deposicao: number }[], larguraFaixaM: number) {
  const r = transectEvaluation({
    points: pontos.map((p) => ({ distance_m: p.distanciaM, deposition: p.deposicao })),
    swathWidth_m: larguraFaixaM,
  });
  const v = r.ok ? r.value : { n: 0, mean: null, cv_pct: null, min: null, max: null };
  return { n: v.n, media: v.mean, cvPct: v.cv_pct, minimo: v.min, maximo: v.max };
}
