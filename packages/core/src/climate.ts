/**
 * Clima: bulbo úmido psicrométrico com altitude, ΔT = T − Tw, e avaliação
 * contra LIMITES INFORMADOS com a regra do mais restritivo.
 *
 * Status: WITHIN_LIMITS / OUTSIDE_LIMITS ("dentro/fora dos limites informados").
 * Não é autorização de aplicação: a bula/receituário prevalece.
 *
 * Psicrometria (FAO-56):
 *   es(T) = 0,6108·exp(17,27·T/(T+237,3))            [kPa]
 *   P(z)  = 101,325·((293 − 0,0065·z)/293)^5,26      [kPa]
 *   γ     = 0,000665·P                               [kPa/°C]
 *   ea    = UR/100·es(T);  Tw resolve es(Tw) − γ·(T − Tw) = ea (bisseção)
 * Stull (2011) só como conferência: válido ao nível do mar.
 */
import { fail, ok, type Result } from './result';
import { Checker, LIMITS, checkRh, checkTemp } from './validation';

export const CLIM = {
  STULL_SEA_LEVEL_ONLY: 'W_STULL_SEA_LEVEL_ONLY',
  NO_LIMITS: 'E_NO_LIMITS_INFORMED',
  PROVISIONAL_LIMIT_GOVERNS: 'W_PROVISIONAL_DEFAULT_LIMIT_GOVERNS',
  INCONSISTENT_LIMITS: 'W_INCONSISTENT_LIMITS',
} as const;

export type ClimateStatus = 'WITHIN_LIMITS' | 'OUTSIDE_LIMITS';
export type LimitSource = 'DEFAULT_PROVISIONAL' | 'LABEL' | 'PRESCRIPTION' | 'USER';
export type LimitParameter =
  | 'WIND_MIN_KM_H'
  | 'WIND_MAX_KM_H'
  | 'TEMP_MAX_C'
  | 'RH_MIN_PCT'
  | 'DELTA_T_MIN_C'
  | 'DELTA_T_MAX_C';

export interface LimitSet {
  readonly source: LimitSource;
  readonly windMin_km_h?: number;
  readonly windMax_km_h?: number;
  readonly tempMax_C?: number;
  readonly rhMin_pct?: number;
  readonly deltaTMin_C?: number;
  readonly deltaTMax_C?: number;
}

/**
 * Limites padrão PROVISÓRIOS, SEM FONTE CONFIRMADA, pendentes de decisão do Alan.
 * Usá-los gera aviso W_PROVISIONAL_DEFAULT_LIMIT_GOVERNS quando governam.
 */
export const DEFAULT_CLIMATE_LIMITS_PROVISIONAL: LimitSet = {
  source: 'DEFAULT_PROVISIONAL',
  windMin_km_h: 3,
  windMax_km_h: 10,
  tempMax_C: 30,
  rhMin_pct: 55,
  deltaTMin_C: 2,
  deltaTMax_C: 8,
};

export function saturationVaporPressure_kPa(temp_C: number): number {
  return 0.6108 * Math.exp((17.27 * temp_C) / (temp_C + 237.3));
}

export function atmosphericPressure_kPa(altitude_m: number): number {
  return 101.325 * ((293 - 0.0065 * altitude_m) / 293) ** 5.26;
}

/** Constante psicrométrica [kPa/°C] pela altitude. */
export const psychrometricConstant_kPa_C = (altitude_m: number): number => 0.000665 * atmosphericPressure_kPa(altitude_m);

/** Pressão de vapor atual do ar [kPa]. */
export const actualVaporPressure_kPa = (temp_C: number, rh_pct: number): number => (rh_pct / 100) * saturationVaporPressure_kPa(temp_C);

/** Bulbo úmido [°C] psicrométrico com altitude. Sem validação: o chamador valida a entrada. */
export function wetBulbPsychrometric_C(temp_C: number, rh_pct: number, altitude_m: number): number {
  const gamma = psychrometricConstant_kPa_C(altitude_m);
  const ea = actualVaporPressure_kPa(temp_C, rh_pct);
  let lo = -60;
  let hi = temp_C;
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    if (saturationVaporPressure_kPa(mid) - gamma * (temp_C - mid) > ea) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

function checkAltitude(c: Checker, v: unknown): void {
  if (!c.finite('altitude_m', v)) return;
  c.hard('altitude_m', v, LIMITS.altitude_m.hard);
}

/** Delta T [°C] = T seco - T bulbo úmido. */
export const deltaTemperature_C = (temp_C: number, wetBulb_C: number): number => temp_C - wetBulb_C;

/** Bulbo úmido psicrométrico com altitude e ΔT. */
export function wetBulbPsychrometric(i: { temp_C: number; rh_pct: number; altitude_m: number }): Result<{
  wetBulb_C: number;
  deltaT_C: number;
  pressure_kPa: number;
}> {
  const c = new Checker();
  checkTemp(c, 'temp_C', i.temp_C);
  checkRh(c, 'rh_pct', i.rh_pct);
  checkAltitude(c, i.altitude_m);
  if (c.failed) return fail(c.errors);
  const wetBulb_C = wetBulbPsychrometric_C(i.temp_C, i.rh_pct, i.altitude_m);
  return ok({ wetBulb_C, deltaT_C: deltaTemperature_C(i.temp_C, wetBulb_C), pressure_kPa: atmosphericPressure_kPa(i.altitude_m) });
}

/** Stull (2011): só para conferência; sempre avisa que assume nível do mar. */
export function wetBulbStull(i: { temp_C: number; rh_pct: number }): Result<{ wetBulb_C: number; deltaT_C: number }> {
  const c = new Checker();
  checkTemp(c, 'temp_C', i.temp_C);
  checkRh(c, 'rh_pct', i.rh_pct);
  if (c.failed) return fail(c.errors);
  const T = i.temp_C;
  const RH = i.rh_pct;
  const wetBulb_C =
    T * Math.atan(0.151977 * Math.sqrt(RH + 8.313659)) +
    Math.atan(T + RH) -
    Math.atan(RH - 1.676331) +
    0.00391838 * RH ** 1.5 * Math.atan(0.023101 * RH) -
    4.686035;
  return ok({ wetBulb_C, deltaT_C: deltaTemperature_C(T, wetBulb_C) }, [{ code: CLIM.STULL_SEA_LEVEL_ONLY }]);
}

export interface EffectiveLimit {
  readonly parameter: LimitParameter;
  readonly value: number;
  /** Fonte que governou (a mais restritiva). */
  readonly source: LimitSource;
}

export interface Violation {
  readonly parameter: LimitParameter;
  readonly observed: number;
  readonly limit: number;
  readonly source: LimitSource;
}

const PARAMS: readonly { p: LimitParameter; key: keyof Omit<LimitSet, 'source'>; kind: 'min' | 'max'; obs: 'wind' | 'temp' | 'rh' | 'dt' }[] = [
  { p: 'WIND_MIN_KM_H', key: 'windMin_km_h', kind: 'min', obs: 'wind' },
  { p: 'WIND_MAX_KM_H', key: 'windMax_km_h', kind: 'max', obs: 'wind' },
  { p: 'TEMP_MAX_C', key: 'tempMax_C', kind: 'max', obs: 'temp' },
  { p: 'RH_MIN_PCT', key: 'rhMin_pct', kind: 'min', obs: 'rh' },
  { p: 'DELTA_T_MIN_C', key: 'deltaTMin_C', kind: 'min', obs: 'dt' },
  { p: 'DELTA_T_MAX_C', key: 'deltaTMax_C', kind: 'max', obs: 'dt' },
];

/**
 * Regra do mais restritivo: para mínimos vale o MAIOR, para máximos o MENOR,
 * entre todas as fontes informadas. Em empate, fonte não provisória prevalece.
 */
export function mostRestrictiveLimits(sets: readonly LimitSet[]): EffectiveLimit[] {
  const out: EffectiveLimit[] = [];
  for (const { p, key, kind } of PARAMS) {
    let best: EffectiveLimit | undefined;
    for (const s of sets) {
      const v = s[key];
      if (v === undefined) continue;
      const better =
        best === undefined ||
        (kind === 'min' ? v > best.value : v < best.value) ||
        (v === best.value && best.source === 'DEFAULT_PROVISIONAL' && s.source !== 'DEFAULT_PROVISIONAL');
      if (better) best = { parameter: p, value: v, source: s.source };
    }
    if (best !== undefined) out.push(best);
  }
  return out;
}

export function evaluateClimate(i: {
  temp_C: number;
  rh_pct: number;
  wind_km_h: number;
  altitude_m: number;
  limitSets: readonly LimitSet[];
}): Result<{
  status: ClimateStatus;
  wetBulb_C: number;
  deltaT_C: number;
  effectiveLimits: EffectiveLimit[];
  violations: Violation[];
}> {
  const c = new Checker();
  checkTemp(c, 'temp_C', i.temp_C);
  checkRh(c, 'rh_pct', i.rh_pct);
  if (c.nonNegative('wind_km_h', i.wind_km_h)) c.hard('wind_km_h', i.wind_km_h, LIMITS.wind_km_h.hard);
  checkAltitude(c, i.altitude_m);
  const sets = Array.isArray(i.limitSets) ? i.limitSets : [];
  sets.forEach((s, k) => {
    for (const { key } of PARAMS) {
      const v = s[key];
      if (v !== undefined) c.finite(`limitSets[${k}].${key}`, v);
    }
  });
  if (c.failed) return fail(c.errors);

  const effectiveLimits = mostRestrictiveLimits(sets);
  if (effectiveLimits.length === 0) return fail([{ code: CLIM.NO_LIMITS, field: 'limitSets' }]);

  const wetBulb_C = wetBulbPsychrometric_C(i.temp_C, i.rh_pct, i.altitude_m);
  const deltaT_C = deltaTemperature_C(i.temp_C, wetBulb_C);
  const observed = { wind: i.wind_km_h, temp: i.temp_C, rh: i.rh_pct, dt: deltaT_C };

  const violations: Violation[] = [];
  for (const lim of effectiveLimits) {
    const def = PARAMS.find((d) => d.p === lim.parameter);
    if (def === undefined) continue;
    const obs = observed[def.obs];
    const outside = def.kind === 'min' ? obs < lim.value : obs > lim.value;
    if (outside) violations.push({ parameter: lim.parameter, observed: obs, limit: lim.value, source: lim.source });
    if (lim.source === 'DEFAULT_PROVISIONAL') c.warn({ code: CLIM.PROVISIONAL_LIMIT_GOVERNS, field: lim.parameter, value: lim.value });
  }
  const get = (p: LimitParameter): number | undefined => effectiveLimits.find((l) => l.parameter === p)?.value;
  const pairs: [LimitParameter, LimitParameter][] = [
    ['WIND_MIN_KM_H', 'WIND_MAX_KM_H'],
    ['DELTA_T_MIN_C', 'DELTA_T_MAX_C'],
  ];
  for (const [a, b] of pairs) {
    const lo = get(a);
    const hi = get(b);
    if (lo !== undefined && hi !== undefined && lo > hi) c.warn({ code: CLIM.INCONSISTENT_LIMITS, field: `${a}/${b}`, min: lo, max: hi });
  }

  return ok(
    { status: violations.length === 0 ? 'WITHIN_LIMITS' : 'OUTSIDE_LIMITS', wetBulb_C, deltaT_C, effectiveLimits, violations },
    c.warnings,
  );
}
