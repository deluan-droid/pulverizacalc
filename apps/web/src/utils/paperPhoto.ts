/**
 * Adaptador da leitura de cartão por foto: valida os campos da tela (campo vazio bloqueia) e
 * converte o resultado do motor (packages/core paperImage) nos campos da tela de gotas.
 * Sem conta: só leitura de texto, comparação com a faixa do motor e formatação.
 */
import { SPREAD_FACTOR_RANGE, DEFAULT_MIN_AREA_PX, type PaperImageResult } from 'pulverizacalc-core';
import type { DropletSampleInput, Language } from '../types/calculator';
import { decimaisPt, parseStrictNumber } from './formatting';

export type ErroCampoFoto = 'vazio' | 'invalido' | 'faixa';
export interface CamposFotoBrutos {
  largura: string;
  altura: string;
  fator: string;
  minArea: string;
}
export interface CamposFotoValidos {
  cardWidth_mm: number;
  cardHeight_mm: number;
  spreadFactor: number;
  minAreaPx: number;
}
export type ValidacaoFoto =
  | { ok: true; valor: CamposFotoValidos }
  | { ok: false; erros: Partial<Record<keyof CamposFotoBrutos, ErroCampoFoto>> };

function le(raw: string, lang: Language, opcoes?: { integerOnly?: boolean }): { v: number } | { e: ErroCampoFoto } {
  if (raw.trim().length === 0) return { e: 'vazio' };
  const p = parseStrictNumber(raw, lang, opcoes);
  return p.ok ? { v: p.value } : { e: 'invalido' };
}

/** Largura, altura e fator de espalhamento são obrigatórios e sem valor padrão; mancha mínima vazia usa o padrão do motor. */
export function validaCamposFoto(c: CamposFotoBrutos, lang: Language): ValidacaoFoto {
  const erros: Partial<Record<keyof CamposFotoBrutos, ErroCampoFoto>> = {};
  const w = le(c.largura, lang);
  const h = le(c.altura, lang);
  const f = le(c.fator, lang);
  const m = c.minArea.trim().length === 0 ? { v: DEFAULT_MIN_AREA_PX } : le(c.minArea, lang, { integerOnly: true });
  if ('e' in w) erros.largura = w.e;
  else if (!(w.v > 0)) erros.largura = 'faixa';
  if ('e' in h) erros.altura = h.e;
  else if (!(h.v > 0)) erros.altura = 'faixa';
  if ('e' in f) erros.fator = f.e;
  else if (f.v < SPREAD_FACTOR_RANGE.min || f.v > SPREAD_FACTOR_RANGE.max) erros.fator = 'faixa';
  if ('e' in m) erros.minArea = m.e;
  else if (m.v < 1) erros.minArea = 'faixa';
  if (Object.keys(erros).length > 0 || 'e' in w || 'e' in h || 'e' in f || 'e' in m) return { ok: false, erros };
  return { ok: true, valor: { cardWidth_mm: w.v, cardHeight_mm: h.v, spreadFactor: f.v, minAreaPx: m.v } };
}

/** Texto que o parser estrito da tela aceita (sem separador de milhar). */
const campo = (v: number, d: number, lang: Language) => (lang === 'pt' ? decimaisPt(v.toFixed(d)) : v.toFixed(d));

const DMV_MIN_UM = 30;
const DMV_MAX_UM = 2000;

/** Campos de um cartão da tabela de amostras preenchidos a partir da leitura por foto (origem "foto"). */
export function fotoParaCamposAmostra(r: PaperImageResult, lang: Language): Pick<DropletSampleInput, 'count' | 'areaCm2' | 'coveragePct' | 'dmvUm' | 'origem'> {
  const dmv = r.dv05_um;
    return {
    count: String(r.stainCount),
    areaCm2: campo(r.cardArea_cm2, 2, lang),
    coveragePct: campo(r.coverage_pct, 2, lang),
    dmvUm: dmv !== null && dmv >= DMV_MIN_UM && dmv <= DMV_MAX_UM ? campo(dmv, 0, lang) : '',
    origem: 'foto',
  };
}
