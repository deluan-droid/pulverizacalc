import { decimaisPt } from '../utils/formatting';
export interface LimitesBula { ventoMaxKmh?: number; temperaturaMaxC?: number; umidadeMinPct?: number; deltaTMax?: number }
export interface CondicoesOperacao { ventoKmh: number; temperaturaC: number; umidadePct: number; deltaT: number }
export function avaliarLimitesBula(c: CondicoesOperacao, l: LimitesBula): string[] {
  const avisos: string[] = [];
  if (l.ventoMaxKmh !== undefined && c.ventoKmh > l.ventoMaxKmh) avisos.push(`Vento ${c.ventoKmh} km/h acima do limite informado da bula (${l.ventoMaxKmh} km/h).`);
  if (l.temperaturaMaxC !== undefined && c.temperaturaC > l.temperaturaMaxC) avisos.push(`Temperatura ${c.temperaturaC} °C acima do limite informado da bula (${l.temperaturaMaxC} °C).`);
  if (l.umidadeMinPct !== undefined && c.umidadePct < l.umidadeMinPct) avisos.push(`Umidade ${c.umidadePct}% abaixo do mínimo informado da bula (${l.umidadeMinPct}%).`);
  if (l.deltaTMax !== undefined && c.deltaT > l.deltaTMax) avisos.push(`Delta T ${c.deltaT} acima do limite informado da bula (${l.deltaTMax}).`);
  return avisos.map(decimaisPt);
}

export interface CondicoesParciais { ventoKmh: number | null; temperaturaC: number | null; umidadePct: number | null; deltaT: number | null }
export type CondicaoRegistro = keyof CondicoesParciais;
export type AvaliacaoRegistro =
  | { ok: true; avisos: string[]; limitesInformados: number }
  | { ok: false; faltam: CondicaoRegistro[] };

/**
 * Campo vazio é ausente, nunca zero: cada limite informado exige a condição correspondente.
 * Sem a condição, bloqueia e diz qual falta; sem nenhum limite, informa que nada foi avaliado.
 */
export function avaliarRegistro(c: CondicoesParciais, l: LimitesBula): AvaliacaoRegistro {
  const exige: [CondicaoRegistro, number | undefined][] = [
    ['ventoKmh', l.ventoMaxKmh], ['temperaturaC', l.temperaturaMaxC], ['umidadePct', l.umidadeMinPct], ['deltaT', l.deltaTMax],
  ];
  const informados = exige.filter(([, lim]) => lim !== undefined);
  const faltam = informados.filter(([k]) => c[k] === null).map(([k]) => k);
  if (faltam.length > 0) return { ok: false, faltam };
  const cond: CondicoesOperacao = {
    ventoKmh: c.ventoKmh ?? 0, temperaturaC: c.temperaturaC ?? 0, umidadePct: c.umidadePct ?? 0, deltaT: c.deltaT ?? 0,
  };
  return { ok: true, avisos: avaliarLimitesBula(cond, l), limitesInformados: informados.length };
}
