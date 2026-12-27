import { Language } from '../types/calculator';

export type StrictParseResult =
  | { ok: true; value: number }
  | { ok: false; code: 'E001' | 'E002' };

export interface StrictParseOptions {
  allowNegative?: boolean;
  integerOnly?: boolean;
}

/**
 * Strict locale-aware numeric parser.
 * - PT: accepts ONLY comma as decimal separator (e.g. "1,04", "-5,0").
 * - EN: accepts ONLY dot as decimal separator (e.g. "1.04", "-5.0").
 * Rejects: empty (E001), other language separator, scientific notation,
 * letters, internal spaces, multiple separators, ambiguous thousand separators,
 * '+' sign, decimals when integerOnly is true, or '-' when allowNegative is false (E002).
 */
export function parseStrictNumber(
  raw: string,
  lang: Language,
  options?: StrictParseOptions
): StrictParseResult {
  if (raw === undefined || raw === null) {
    return { ok: false, code: 'E001' };
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { ok: false, code: 'E001' };
  }

  // Reject internal spaces, scientific notation, '+' sign, or letters immediately
  if (/\s|[eE+]/.test(trimmed)) {
    return { ok: false, code: 'E002' };
  }

  const allowNeg = options?.allowNegative ?? false;
  const integerOnly = options?.integerOnly ?? false;
  const pattern = integerOnly
    ? allowNeg
      ? /^-?\d+$/
      : /^\d+$/
    : lang === 'pt'
      ? allowNeg
        ? /^-?\d+(,\d+)?$/
        : /^\d+(,\d+)?$/
      : allowNeg
        ? /^-?\d+(\.\d+)?$/
        : /^\d+(\.\d+)?$/;

  if (!pattern.test(trimmed)) {
    return { ok: false, code: 'E002' };
  }

  const normalized = lang === 'pt' ? trimmed.replace(',', '.') : trimmed;
  const num = Number(normalized);
  if (!Number.isFinite(num)) {
    return { ok: false, code: 'E002' };
  }

  return { ok: true, value: num };
}

/**
 * Formats a number strictly using PT-BR comma or EN dot.
 * Never returns NaN, Infinity, or undefined.
 */
export function formatNumber(
  value: number | null | undefined,
  lang: Language,
  decimals = 2,
  options?: { signed?: boolean; trimTrailingZeros?: boolean; semMilhar?: boolean }
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '-';
  }

  const locale = lang === 'pt' ? 'pt-BR' : 'en-US';
  const minFrac = options?.trimTrailingZeros ? 0 : decimals;
  const safeValue = Math.abs(value) < 1e-9 ? 0 : value;

  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: minFrac,
    maximumFractionDigits: decimals,
    useGrouping: !options?.semMilhar,
  }).format(safeValue);

  if (options?.signed && value > 1e-9) {
    return `+${formatted}`;
  }
  return formatted;
}

/**
 * Converts decimal separator of an input string when switching language.
 * Only converts strings valid in the source language so invalid inputs stay flagged.
 */
export function convertInputSeparator(
  raw: string,
  fromLang: Language,
  toLang: Language,
  allowNegative = false
): string {
  if (fromLang === toLang) return raw;
  const parsed = parseStrictNumber(raw, fromLang, { allowNegative });
  if (!parsed.ok) return raw;
  const trimmed = raw.trim();
  return toLang === 'pt' ? trimmed.replace('.', ',') : trimmed.replace(',', '.');
}

/**
 * Formats decimal hours into "X h YY min"
 */
export function formatHoursMinutes(
  hours: number | null | undefined,
  _lang: Language
): string {
  if (hours === null || hours === undefined || !Number.isFinite(hours) || hours < 0) {
    return '-';
  }
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h} h ${String(m).padStart(2, '0')} min`;
}

export function formatDateTime(date: Date, lang: Language): string {
  const locale = lang === 'pt' ? 'pt-BR' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

/** Texto de alerta montado com toFixed ou número solto: troca o ponto decimal por vírgula (só PT). */
export function decimaisPt(texto: string): string {
  return texto.replace(/(\d)\.(\d)/g, '$1,$2');
}

/** Troca {v} do texto pelo limiar vigente (editável em Configurações), no formato do idioma. */
export function comLimiar(texto: string, valor: number, lang: Language): string {
  return texto.split('{v}').join(formatNumber(valor, lang, 1, { trimTrailingZeros: true }));
}

/** O campo acompanha a origem quando está vazio ou ainda tem o mesmo valor dela. */
export function segueOutro(valor: string, origem: string, lang: Language): boolean {
  if (valor.trim() === '' || valor.trim() === origem.trim()) return true;
  const a = parseStrictNumber(valor, lang);
  const b = parseStrictNumber(origem, lang);
  return a.ok && b.ok && a.value === b.value;
}
