/**
 * Calda: produto por carga e total, água por carga, nº de cargas e última carga.
 *
 * Tipos de dose (a bula/receituário define qual; o núcleo NÃO sugere valor):
 *  - PER_AREA_L_HA            produto [L]  = dose·carga/Q
 *  - PER_AREA_KG_HA           produto [kg] = dose·carga/Q   (sólido: NÃO desconta volume de água)
 *  - CONCENTRATION_ML_PER_100L produto [L] = c·carga/100/1000 (independe de Q)
 *  - ADJUVANT_PCT_V_V         produto [L]  = %·carga/100     (independe de Q)
 * Q é o volume de calda CALIBRADO informado; não há valor presumido.
 */
import { fail, ok, type Result } from './result';
import { Checker } from './validation';

export type DoseKind = 'PER_AREA_L_HA' | 'PER_AREA_KG_HA' | 'CONCENTRATION_ML_PER_100L' | 'ADJUVANT_PCT_V_V';

export interface ProductInput {
  /** Identificador livre (o núcleo não conhece produtos). */
  readonly id: string;
  readonly kind: DoseKind;
  /** Valor da dose na unidade do tipo: L/ha, kg/ha, mL/100 L ou % v/v. */
  readonly dose: number;
}

export interface ProductAmount {
  readonly id: string;
  readonly kind: DoseKind;
  readonly amount: number;
  readonly unit: 'L' | 'kg';
  /** Volume líquido que desloca água [L]; 0 para sólido. */
  readonly liquidVolume_L: number;
}

export interface LoadPlan {
  readonly load_L: number;
  readonly area_ha: number;
  readonly products: readonly ProductAmount[];
  readonly water_L: number;
}

export const MIX = {
  SOLID_VOLUME_IGNORED: 'W_SOLID_VOLUME_IGNORED',
  PRODUCTS_EXCEED_LOAD: 'E_PRODUCTS_EXCEED_LOAD',
  DUPLICATE_PRODUCT_ID: 'E_DUPLICATE_PRODUCT_ID',
  UNKNOWN_DOSE_KIND: 'E_UNKNOWN_DOSE_KIND',
  ADJUVANT_PCT_HIGH: 'W_ADJUVANT_PCT_HIGH',
} as const;

const KINDS: readonly DoseKind[] = ['PER_AREA_L_HA', 'PER_AREA_KG_HA', 'CONCENTRATION_ML_PER_100L', 'ADJUVANT_PCT_V_V'];
/** Tolerância numérica para decidir múltiplo exato do tanque. */
const EPS = 1e-9;

function amountFor(p: ProductInput, load_L: number, rate_L_ha: number): ProductAmount {
  switch (p.kind) {
    case 'PER_AREA_L_HA': {
      const amount = (p.dose * load_L) / rate_L_ha;
      return { id: p.id, kind: p.kind, amount, unit: 'L', liquidVolume_L: amount };
    }
    case 'PER_AREA_KG_HA':
      return { id: p.id, kind: p.kind, amount: (p.dose * load_L) / rate_L_ha, unit: 'kg', liquidVolume_L: 0 };
    case 'CONCENTRATION_ML_PER_100L': {
      const amount = (p.dose * load_L) / 100 / 1000;
      return { id: p.id, kind: p.kind, amount, unit: 'L', liquidVolume_L: amount };
    }
    case 'ADJUVANT_PCT_V_V': {
      const amount = (p.dose * load_L) / 100;
      return { id: p.id, kind: p.kind, amount, unit: 'L', liquidVolume_L: amount };
    }
  }
}

function plan(load_L: number, rate_L_ha: number, products: readonly ProductInput[]): LoadPlan {
  const items = products.map((p) => amountFor(p, load_L, rate_L_ha));
  const liquid = items.reduce((a, p) => a + p.liquidVolume_L, 0);
  return { load_L, area_ha: load_L / rate_L_ha, products: items, water_L: load_L - liquid };
}

export interface MixResult {
  readonly haPerTank_ha: number;
  readonly fullTank: LoadPlan;
  /** Presentes só quando area_ha é informada. */
  readonly totalSpray_L?: number;
  readonly loadCount?: number;
  readonly fullLoadCount?: number;
  readonly lastLoad?: LoadPlan;
  readonly totals?: readonly { id: string; amount: number; unit: 'L' | 'kg' }[];
}

export function mixPlan(i: {
  rate_L_ha: number;
  tankCapacity_L: number;
  products: readonly ProductInput[];
  area_ha?: number;
}): Result<MixResult> {
  const c = new Checker();
  c.positive('rate_L_ha', i.rate_L_ha);
  c.positive('tankCapacity_L', i.tankCapacity_L);
  if (i.area_ha !== undefined) c.positive('area_ha', i.area_ha);
  if (!Array.isArray(i.products)) c.error({ code: 'E_EMPTY_LIST', field: 'products' });
  const products = Array.isArray(i.products) ? i.products : [];
  const ids = new Set<string>();
  products.forEach((p, k) => {
    if (!KINDS.includes(p.kind)) c.error({ code: MIX.UNKNOWN_DOSE_KIND, field: `products[${k}].kind` });
    c.positive(`products[${k}].dose`, p.dose);
    if (ids.has(p.id)) c.error({ code: MIX.DUPLICATE_PRODUCT_ID, field: `products[${k}].id` });
    ids.add(p.id);
    if (p.kind === 'PER_AREA_KG_HA') c.warn({ code: MIX.SOLID_VOLUME_IGNORED, field: `products[${k}]` });
    if (p.kind === 'ADJUVANT_PCT_V_V' && p.dose > 5) c.warn({ code: MIX.ADJUVANT_PCT_HIGH, field: `products[${k}].dose`, value: p.dose, max: 5 });
  });
  if (c.failed) return fail(c.errors);

  const fullTank = plan(i.tankCapacity_L, i.rate_L_ha, products);
  if (fullTank.water_L < 0) return fail([{ code: MIX.PRODUCTS_EXCEED_LOAD, field: 'products', value: fullTank.water_L }]);
  const base = { haPerTank_ha: i.tankCapacity_L / i.rate_L_ha, fullTank };
  if (i.area_ha === undefined) return ok(base, c.warnings);

  const totalSpray_L = i.area_ha * i.rate_L_ha;
  const loadCount = Math.max(1, Math.ceil(totalSpray_L / i.tankCapacity_L - EPS));
  const lastLoad_L = totalSpray_L - (loadCount - 1) * i.tankCapacity_L;
  const lastLoad = plan(lastLoad_L, i.rate_L_ha, products);
  const fullLoadCount = Math.abs(lastLoad_L - i.tankCapacity_L) <= EPS * i.tankCapacity_L ? loadCount : loadCount - 1;
  const total = plan(totalSpray_L, i.rate_L_ha, products);
  return ok(
    {
      ...base,
      totalSpray_L,
      loadCount,
      fullLoadCount,
      lastLoad,
      totals: total.products.map((p) => ({ id: p.id, amount: p.amount, unit: p.unit })),
    },
    c.warnings,
  );
}
