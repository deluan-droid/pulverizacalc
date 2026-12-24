import type { LimiaresMap } from '../data/limiares';
import type { CalculatorInputs, Language } from '../types/calculator';
import { decimaisPt, parseStrictNumber } from '../utils/formatting';
export interface LimitesBula { ventoMaxKmh?: number; temperaturaMaxC?: number; umidadeMinPct?: number; deltaTMax?: number }
export interface CondicoesOperacao { ventoKmh: number; temperaturaC: number; umidadePct: number; deltaT: number }

export type CampoLimiteBula = 'labelWindMax' | 'labelTempMax' | 'labelHumidityMin' | 'labelDeltaTMax';
export const CAMPOS_LIMITE_BULA: { campo: CampoLimiteBula; limite: keyof LimitesBula; condicao: keyof CondicoesOperacao; pt: string; en: string; unidade: string }[] = [
  { campo: 'labelWindMax', limite: 'ventoMaxKmh', condicao: 'ventoKmh', pt: 'Bula: vento máx.', en: 'Label: max wind', unidade: 'km/h' },
  { campo: 'labelTempMax', limite: 'temperaturaMaxC', condicao: 'temperaturaC', pt: 'Bula: temp. máx.', en: 'Label: max temp.', unidade: '°C' },
  { campo: 'labelHumidityMin', limite: 'umidadeMinPct', condicao: 'umidadePct', pt: 'Bula: umidade mín.', en: 'Label: min humidity', unidade: '%' },
  { campo: 'labelDeltaTMax', limite: 'deltaTMax', condicao: 'deltaT', pt: 'Bula: Delta T máx.', en: 'Label: max Delta T', unidade: '°C' },
];

/** Lê os limites da bula digitados. Texto que não é número não some: volta em `ilegiveis`. */
export function lerLimitesBula(inputs: Pick<CalculatorInputs, CampoLimiteBula>, lang: Language): { limites: LimitesBula; ilegiveis: CampoLimiteBula[] } {
  const limites: LimitesBula = {};
  const ilegiveis: CampoLimiteBula[] = [];
  for (const { campo, limite } of CAMPOS_LIMITE_BULA) {
    const bruto = inputs[campo] ?? '';
    if (bruto.trim() === '') continue;
    const p = parseStrictNumber(bruto, lang, { allowNegative: campo === 'labelTempMax' });
    if (p.ok) limites[limite] = p.value;
    else ilegiveis.push(campo);
  }
  return { limites, ilegiveis };
}

/** Condições que passam do limite (umidade é mínimo; as outras são máximo). Condição ausente não é comparada. */
export function limitesExcedidos(c: CondicoesParciais, l: LimitesBula): (keyof CondicoesOperacao)[] {
  return CAMPOS_LIMITE_BULA.filter(({ limite, condicao }) => {
    const lim = l[limite];
    const v = c[condicao];
    if (lim === undefined || v === null) return false;
    return condicao === 'umidadePct' ? v < lim : v > lim;
  }).map((x) => x.condicao);
}

const textosExcedidos = (c: CondicoesParciais, l: LimitesBula, deOnde: string): string[] => {
  const textos: Record<keyof CondicoesOperacao, string> = {
    ventoKmh: `Vento ${c.ventoKmh} km/h acima do limite ${deOnde} (${l.ventoMaxKmh} km/h).`,
    temperaturaC: `Temperatura ${c.temperaturaC} °C acima do limite ${deOnde} (${l.temperaturaMaxC} °C).`,
    umidadePct: `Umidade ${c.umidadePct}% abaixo do mínimo ${deOnde} (${l.umidadeMinPct}%).`,
    deltaT: `Delta T ${c.deltaT} acima do limite ${deOnde} (${l.deltaTMax}).`,
  };
  return limitesExcedidos(c, l).map((k) => decimaisPt(textos[k]));
};

export const avaliarLimitesBula = (c: CondicoesOperacao, l: LimitesBula): string[] => textosExcedidos(c, l, 'informado da bula');

/** Os limites de Configurações valem junto com os da bula: passar de qualquer um gera aviso, então manda o mais restritivo. */
export const avaliarLimitesConfig = (c: CondicoesParciais, L: LimiaresMap): string[] =>
  textosExcedidos(c, {
    ventoMaxKmh: L.climaVentoMaxBulaKmH.valor,
    temperaturaMaxC: L.climaTempMaxC.valor,
    umidadeMinPct: L.climaUrMinPct.valor,
    deltaTMax: L.climaDeltaTLimiteMaxC.valor,
  }, 'de Configurações');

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
