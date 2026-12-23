/** Adaptador das ferramentas Pro (PWM, custo do erro de taxa, transecto) sobre o motor. */
import { pwmSimulation, rateErrorCost, transectEvaluation } from 'pulverizacalc-core';

export function simularPwm(qPressaoLMin: number, dutyPct: number, frequenciaHz: number) {
  const r = pwmSimulation({ flowAtPressure_L_min: qPressaoLMin, duty_pct: dutyPct, frequency_Hz: frequenciaHz });
  return r.ok
    ? { qMediaLMin: r.value.meanFlow_L_min, tempoAbertoMs: r.value.openTime_ms, tempoFechadoMs: r.value.closedTime_ms }
    : null;
}

/** Entrada inválida (por exemplo taxa alvo 0) devolve null: a tela bloqueia, sem número. */
export function custoErroTaxa(taxaAlvo: number, taxaReal: number, areaHa: number, custoCaldaHa: number) {
  const r = rateErrorCost({ targetRate_L_ha: taxaAlvo, actualRate_L_ha: taxaReal, area_ha: areaHa, mixCostPerHa: custoCaldaHa });
  return r.ok
    ? { erroPct: r.value.error_pct, custoExtraHa: r.value.extraCostPerHa, custoExtraTotal: r.value.extraCostTotal }
    : null;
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

/** Campo vazio é ausente (null), nunca zero: sem todos os campos a ferramenta bloqueia e diz quais faltam. */
export type ComEntradas<T> = { ok: true; valor: T } | { ok: false; faltam: string[] };

const faltando = (c: Record<string, number | null>) => Object.keys(c).filter((k) => c[k] === null);

export function pwmComEntradas(e: { vazao: number | null; duty: number | null; freq: number | null }): ComEntradas<NonNullable<ReturnType<typeof simularPwm>>> {
  const faltam = faltando(e);
  if (faltam.length > 0) return { ok: false, faltam };
  const v = simularPwm(e.vazao as number, e.duty as number, e.freq as number);
  return v ? { ok: true, valor: v } : { ok: false, faltam: [] };
}

export function custoErroComEntradas(e: { alvo: number | null; real: number | null; area: number | null; custo: number | null }): ComEntradas<NonNullable<ReturnType<typeof custoErroTaxa>>> {
  const faltam = faltando(e);
  if (faltam.length > 0) return { ok: false, faltam };
  const v = custoErroTaxa(e.alvo as number, e.real as number, e.area as number, e.custo as number);
  return v ? { ok: true, valor: v } : { ok: false, faltam: [] };
}

export function transectoComEntradas(e: { faixa: number | null; pontos: { distanciaM: number; deposicao: number }[] }): ComEntradas<ReturnType<typeof avaliarTransecto>> {
  const faltam: string[] = [];
  if (e.faixa === null) faltam.push('faixa');
  if (e.pontos.length === 0) faltam.push('pontos');
  if (faltam.length > 0 || e.faixa === null) return { ok: false, faltam };
  return { ok: true, valor: avaliarTransecto(e.pontos, e.faixa) };
}
