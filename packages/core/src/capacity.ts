/**
 * Capacidade operacional e plano de operação.
 *   Ce [ha/h] = V [km/h] · L [m] · ef [%]/100 / 10
 * L = largura de trabalho: barra (n·E) OU faixa de drone. Mesma fórmula.
 *
 * efficiencyIncludesRefill é OBRIGATÓRIO: se a eficiência já inclui o tempo de
 * abastecimento, ele não é somado de novo (evita dupla contagem).
 */
import { fail, ok, type Result } from './result';
import { Checker, LIMITS, checkEfficiencyPct, checkSpeed } from './validation';

export const CAP = {
  EXCEEDS_WORKDAY: 'W_EXCEEDS_ONE_WORKDAY',
} as const;

const EPS = 1e-9;
export const DEFAULT_WORKDAY_H = 8;


/** Ce [ha/h] = V·L·(ef/100)/10. Sem validação (o chamador valida). */
export const fieldCapacity_ha_h = (speed_km_h: number, workingWidth_m: number, efficiency_pct: number): number =>
  (speed_km_h * workingWidth_m * (efficiency_pct / 100)) / 10;

/** Tempo [min] para tratar 1 ha à capacidade dada. */
export const timePerHectare_min = (capacity_ha_h: number): number => 60 / capacity_ha_h;

/** Área [ha] tratada em uma jornada de workday_h horas. */
export const areaPerWorkday_ha = (capacity_ha_h: number, workday_h: number = DEFAULT_WORKDAY_H): number => capacity_ha_h * workday_h;

/** Fração do tempo total gasta com abastecimento (0 a 1). total_h deve ser > 0. */
export const refillTimeShare = (refillTime_h: number, total_h: number): number => refillTime_h / total_h;

export function fieldCapacity(i: { speed_km_h: number; workingWidth_m: number; efficiency_pct: number }): Result<{ capacity_ha_h: number }> {
  const c = new Checker();
  checkSpeed(c, 'speed_km_h', i.speed_km_h);
  if (c.positive('workingWidth_m', i.workingWidth_m)) c.hard('workingWidth_m', i.workingWidth_m, LIMITS.workingWidth_m.hard);
  checkEfficiencyPct(c, 'efficiency_pct', i.efficiency_pct);
  if (c.failed) return fail(c.errors);
  return ok({ capacity_ha_h: fieldCapacity_ha_h(i.speed_km_h, i.workingWidth_m, i.efficiency_pct) }, c.warnings);
}

export interface OperationPlan {
  readonly totalSpray_L: number;
  readonly sprayTime_h: number;
  readonly loadCount: number;
  readonly refillCount: number;
  /** 0 quando a eficiência já inclui abastecimento. */
  readonly refillTime_h: number;
  readonly total_h: number;
  readonly workdays: number;
  readonly workday_h: number;
  readonly autonomy_ha: number;
  readonly autonomy_min: number;
  readonly efficiencyIncludesRefill: boolean;
}

/**
 * Premissas: começa com o tanque cheio; reabastecimentos = cargas − 1;
 * não inclui deslocamento até o ponto de água nem janelas climáticas.
 */
export function operationPlan(i: {
  area_ha: number;
  fieldCapacity_ha_h: number;
  rate_L_ha: number;
  tankCapacity_L: number;
  refillTime_min: number;
  efficiencyIncludesRefill: boolean;
  workday_h?: number;
}): Result<OperationPlan> {
  const c = new Checker();
  c.positive('area_ha', i.area_ha);
  c.positive('fieldCapacity_ha_h', i.fieldCapacity_ha_h);
  c.positive('rate_L_ha', i.rate_L_ha);
  c.positive('tankCapacity_L', i.tankCapacity_L);
  c.nonNegative('refillTime_min', i.refillTime_min);
  if (typeof i.efficiencyIncludesRefill !== 'boolean') c.error({ code: 'E_REQUIRED_FLAG', field: 'efficiencyIncludesRefill' });
  const workday_h = i.workday_h ?? DEFAULT_WORKDAY_H;
  if (c.positive('workday_h', workday_h)) c.hard('workday_h', workday_h, { min: 1, max: 24 });
  if (c.failed) return fail(c.errors);

  const sprayTime_h = i.area_ha / i.fieldCapacity_ha_h;
  const loadCount = Math.max(1, Math.ceil((i.area_ha * i.rate_L_ha) / i.tankCapacity_L - EPS));
  const refillCount = loadCount - 1;
  const refillTime_h = i.efficiencyIncludesRefill ? 0 : (refillCount * i.refillTime_min) / 60;
  const total_h = sprayTime_h + refillTime_h;
  const workdays = Math.max(1, Math.ceil(total_h / workday_h - EPS));
  if (workdays > 1) c.warn({ code: CAP.EXCEEDS_WORKDAY, field: 'total_h', value: total_h, max: workday_h });
  const autonomy_ha = i.tankCapacity_L / i.rate_L_ha;
  return ok(
    {
      totalSpray_L: i.area_ha * i.rate_L_ha,
      sprayTime_h,
      loadCount,
      refillCount,
      refillTime_h,
      total_h,
      workdays,
      workday_h,
      autonomy_ha,
      autonomy_min: (autonomy_ha / i.fieldCapacity_ha_h) * 60,
      efficiencyIncludesRefill: i.efficiencyIncludesRefill,
    },
    c.warnings,
  );
}
