/**
 * Validação de entradas por códigos. Limites "duros" bloqueiam (erro);
 * limites "moles" só avisam. Toda função pública de cálculo valida aqui.
 */
import type { Issue } from './result';

export const ERR = {
  NOT_A_NUMBER: 'E_NOT_A_NUMBER',
  NOT_FINITE: 'E_NOT_FINITE',
  NOT_POSITIVE: 'E_NOT_POSITIVE',
  NEGATIVE: 'E_NEGATIVE',
  OUT_OF_RANGE: 'E_OUT_OF_RANGE',
  NOT_INTEGER: 'E_NOT_INTEGER',
  EMPTY_LIST: 'E_EMPTY_LIST',
} as const;

export const WARN = {
  OUTSIDE_TYPICAL_RANGE: 'W_OUTSIDE_TYPICAL_RANGE',
} as const;

export interface Range {
  readonly min: number;
  readonly max: number;
}

/**
 * Limites duros e moles por grandeza. Os duros protegem contra erro de unidade
 * (cm digitado como m, fração digitada como %); os moles indicam valor atípico.
 */
export const LIMITS = {
  spacing_m: { hard: { min: 0.25, max: 1.0 } },
  speed_km_h: { hard: { min: 2, max: 40 }, soft: { min: 3, max: 25 } },
  efficiency_pct: { hard: { min: 30, max: 95 } },
  rh_pct: { hard: { min: 5, max: 99 } },
  temp_C: { hard: { min: -10, max: 50 } },
  wind_km_h: { hard: { min: 0, max: 100 } },
  altitude_m: { hard: { min: -500, max: 5000 } },
  dropletDiameter_um: { hard: { min: 10, max: 2000 } },
  workingWidth_m: { hard: { min: 0.5, max: 60 } },
  pressure_bar: { hard: { min: 0.1, max: 30 } },
} as const satisfies Record<string, { hard: Range; soft?: Range }>;

/** Acumulador de ocorrências para uma chamada. */
export class Checker {
  readonly errors: Issue[] = [];
  readonly warnings: Issue[] = [];

  get failed(): boolean {
    return this.errors.length > 0;
  }

  /** Número finito (não NaN, não ±Infinity). Retorna true se válido. */
  finite(field: string, value: unknown): value is number {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      this.errors.push({ code: ERR.NOT_A_NUMBER, field });
      return false;
    }
    if (!Number.isFinite(value)) {
      this.errors.push({ code: ERR.NOT_FINITE, field, value });
      return false;
    }
    return true;
  }

  /** Finito e > 0. */
  positive(field: string, value: unknown): value is number {
    if (!this.finite(field, value)) return false;
    if (value <= 0) {
      this.errors.push({ code: ERR.NOT_POSITIVE, field, value });
      return false;
    }
    return true;
  }

  /** Finito e >= 0 (para grandezas em que zero é medida legítima). */
  nonNegative(field: string, value: unknown): value is number {
    if (!this.finite(field, value)) return false;
    if (value < 0) {
      this.errors.push({ code: ERR.NEGATIVE, field, value });
      return false;
    }
    return true;
  }

  /** Inteiro >= min. */
  integer(field: string, value: unknown, min = 1): value is number {
    if (!this.finite(field, value)) return false;
    if (!Number.isInteger(value)) {
      this.errors.push({ code: ERR.NOT_INTEGER, field, value });
      return false;
    }
    if (value < min) {
      this.errors.push({ code: ERR.OUT_OF_RANGE, field, value, min });
      return false;
    }
    return true;
  }

  /** Limite duro (bloqueia). Supõe valor já finito. */
  hard(field: string, value: number, range: Range, hint?: string): boolean {
    if (value < range.min || value > range.max) {
      const issue: Issue = hint === undefined
        ? { code: ERR.OUT_OF_RANGE, field, value, min: range.min, max: range.max }
        : { code: ERR.OUT_OF_RANGE, field, value, min: range.min, max: range.max, hint };
      this.errors.push(issue);
      return false;
    }
    return true;
  }

  /** Limite mole (só avisa). */
  soft(field: string, value: number, range: Range): void {
    if (value < range.min || value > range.max) {
      this.warnings.push({ code: WARN.OUTSIDE_TYPICAL_RANGE, field, value, min: range.min, max: range.max });
    }
  }

  warn(issue: Issue): void {
    this.warnings.push(issue);
  }

  error(issue: Issue): void {
    this.errors.push(issue);
  }
}

/* ---------- validadores de grandezas com regras próprias ---------- */

/** Espaçamento entre bicos em METROS. 50 (cm digitado como m) bloqueia. */
export function checkSpacing(c: Checker, field: string, v: unknown): void {
  if (!c.positive(field, v)) return;
  const hint = v > 1 && v <= 100 ? 'POSSIBLE_CM_INPUT' : undefined;
  c.hard(field, v, LIMITS.spacing_m.hard, hint);
}

/** Velocidade em km/h: duro 2–40, aviso fora de 3–25. */
export function checkSpeed(c: Checker, field: string, v: unknown): void {
  if (!c.positive(field, v)) return;
  if (c.hard(field, v, LIMITS.speed_km_h.hard)) c.soft(field, v, LIMITS.speed_km_h.soft);
}

/** Eficiência em PORCENTAGEM (70 = 70%). 0,70 bloqueia como 0,70% (nunca vira 70%). */
export function checkEfficiencyPct(c: Checker, field: string, v: unknown): void {
  if (!c.positive(field, v)) return;
  const hint = v <= 1 ? 'POSSIBLE_FRACTION_INPUT' : undefined;
  c.hard(field, v, LIMITS.efficiency_pct.hard, hint);
}

export function checkRh(c: Checker, field: string, v: unknown): void {
  if (!c.finite(field, v)) return;
  c.hard(field, v, LIMITS.rh_pct.hard);
}

export function checkTemp(c: Checker, field: string, v: unknown): void {
  if (!c.finite(field, v)) return;
  c.hard(field, v, LIMITS.temp_C.hard);
}

/** Pressão em bar, > 0 e plausível. */
export function checkPressure(c: Checker, field: string, v: unknown): void {
  if (!c.positive(field, v)) return;
  c.hard(field, v, LIMITS.pressure_bar.hard);
}
