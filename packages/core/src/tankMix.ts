/**
 * Calda de tanque com 1 a 8 produtos, volume útil (50 a 100% do tanque) e
 * dose em L/ha, mL/ha, kg/ha ou g/ha. Produto sólido (kg/ha, g/ha) não desconta
 * massa do volume de água. O núcleo não sugere dose: a bula/receituário manda.
 *
 * Complementa mixPlan (que cobre dose por área, concentração e adjuvante) com a
 * regra de carga parcial, volume útil e concentração % usadas nas telas.
 * Os campos de saída seguem os nomes já usados pelas telas.
 */
import { fail, ok, type Result } from './result';
import { Checker } from './validation';

export type TankMixDoseUnit = 'L/ha' | 'mL/ha' | 'kg/ha' | 'g/ha';

export interface TankMixProductInput {
  id: string;
  nome: string;
  dose: number;
  unit: TankMixDoseUnit;
  formulacao: string;
}

export interface TankMixProductOutput {
  id: string;
  nome: string;
  unit: TankMixDoseUnit;
  formulacao: string;
  dose: number;
  porTanqueCheio: number;
  naUltimaCarga: number;
  total: number;
  concentracaoPct: number;
  baseTipo: 'v/v' | 'm/v';
  volumeLiquidoPorTanqueL: number;
  volumeLiquidoTotalL: number;
  volumeLiquidoUltimaL: number;
}

export interface TankMixResult {
  volumeUtilL: number;
  areaPorTanqueHa: number;
  caldaTotalL: number;
  cargasExatas: number;
  cargasCheias: number;
  totalCargas: number;
  temCargaParcial: boolean;
  ultimaCargaL: number;
  areaUltimaHa: number;
  produtos: TankMixProductOutput[];
  aguaTotalL: number;
  aguaPorTanqueCheioL: number;
  aguaUltimaCargaL: number;
  percentualLiquidoTanque: number;
}

/** Volume útil [L] = capacidade · (volume útil % / 100). */
export const usableTankVolume_L = (tankCapacity_L: number, usablePct: number): number => tankCapacity_L * (usablePct / 100);

/** Produto por tanque = dose · (volume do tanque / taxa). Mesma unidade da dose. */
export const productPerTank = (dose: number, tankVolume_L: number, rate_L_ha: number): number => dose * (tankVolume_L / rate_L_ha);

/** Produto total = dose · área. */
export const productTotal = (dose: number, area_ha: number): number => dose * area_ha;

const baseOf = (dose: number, unit: TankMixDoseUnit): { perHa: number; isLiquid: boolean; baseTipo: 'v/v' | 'm/v' } => {
  switch (unit) {
    case 'L/ha':
      return { perHa: dose, isLiquid: true, baseTipo: 'v/v' };
    case 'mL/ha':
      return { perHa: dose / 1000, isLiquid: true, baseTipo: 'v/v' };
    case 'kg/ha':
      return { perHa: dose, isLiquid: false, baseTipo: 'm/v' };
    case 'g/ha':
      return { perHa: dose / 1000, isLiquid: false, baseTipo: 'm/v' };
  }
};

export function tankMixPlan(i: {
  volumeTanqueL: number;
  volumeUtilPct: number;
  taxaLHa: number;
  areaHa: number;
  produtos: readonly TankMixProductInput[];
}): Result<TankMixResult> {
  const c = new Checker();
  c.finite('volumeTanqueL', i.volumeTanqueL);
  c.finite('volumeUtilPct', i.volumeUtilPct);
  c.finite('taxaLHa', i.taxaLHa);
  c.finite('areaHa', i.areaHa);
  i.produtos.forEach((p, k) => c.finite(`produtos[${k}].dose`, p.dose));
  if (c.failed) return fail(c.errors);

  const { volumeTanqueL, volumeUtilPct, taxaLHa, areaHa, produtos } = i;
  const volumeUtilL = usableTankVolume_L(volumeTanqueL, volumeUtilPct);
  const areaPorTanqueHa = taxaLHa > 0 ? volumeUtilL / taxaLHa : 0;
  const caldaTotalL = areaHa * taxaLHa;
  const cargasExatas = volumeUtilL > 0 ? caldaTotalL / volumeUtilL : 0;
  const cargasCheias = Math.floor(cargasExatas + 1e-9);
  const restanteL = Math.max(0, caldaTotalL - cargasCheias * volumeUtilL);
  const temCargaParcial = restanteL > 0.01;
  const totalCargas = Math.max(1, cargasCheias + (temCargaParcial ? 1 : 0));
  const ultimaCargaL = temCargaParcial ? restanteL : cargasCheias > 0 ? volumeUtilL : 0;
  const areaUltimaHa = taxaLHa > 0 ? ultimaCargaL / taxaLHa : 0;

  let somaLiquidoTanqueCheio = 0;
  let somaLiquidoTotal = 0;
  let somaLiquidoUltima = 0;

  const saida: TankMixProductOutput[] = produtos.map((p) => {
    const { perHa, isLiquid, baseTipo } = baseOf(p.dose, p.unit);
    const porTanqueCheio = taxaLHa > 0 ? productPerTank(p.dose, volumeUtilL, taxaLHa) : 0;
    const naUltimaCarga = taxaLHa > 0 ? productPerTank(p.dose, ultimaCargaL, taxaLHa) : 0;
    const total = productTotal(p.dose, areaHa);
    const concentracaoPct = taxaLHa > 0 ? (perHa / taxaLHa) * 100 : 0;

    const volLiqTanque = isLiquid && taxaLHa > 0 ? productPerTank(perHa, volumeUtilL, taxaLHa) : 0;
    const volLiqTotal = isLiquid ? productTotal(perHa, areaHa) : 0;
    const volLiqUltima = isLiquid && taxaLHa > 0 ? productPerTank(perHa, ultimaCargaL, taxaLHa) : 0;

    somaLiquidoTanqueCheio += volLiqTanque;
    somaLiquidoTotal += volLiqTotal;
    somaLiquidoUltima += volLiqUltima;

    return {
      id: p.id,
      nome: p.nome,
      unit: p.unit,
      formulacao: p.formulacao,
      dose: p.dose,
      porTanqueCheio,
      naUltimaCarga,
      total,
      concentracaoPct,
      baseTipo,
      volumeLiquidoPorTanqueL: volLiqTanque,
      volumeLiquidoTotalL: volLiqTotal,
      volumeLiquidoUltimaL: volLiqUltima,
    };
  });

  return ok({
    volumeUtilL,
    areaPorTanqueHa,
    caldaTotalL,
    cargasExatas,
    cargasCheias,
    totalCargas,
    temCargaParcial,
    ultimaCargaL,
    areaUltimaHa,
    produtos: saida,
    aguaTotalL: Math.max(0, caldaTotalL - somaLiquidoTotal),
    aguaPorTanqueCheioL: Math.max(0, volumeUtilL - somaLiquidoTanqueCheio),
    aguaUltimaCargaL: temCargaParcial ? Math.max(0, ultimaCargaL - somaLiquidoUltima) : 0,
    percentualLiquidoTanque: volumeUtilL > 0 ? (somaLiquidoTanqueCheio / volumeUtilL) * 100 : 0,
  });
}
