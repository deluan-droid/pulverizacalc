import type { ProductDoseUnit } from '../types/calculator';

export interface ProdutoCaldaEntrada {
  id: string;
  nome: string;
  dose: number;
  unit: ProductDoseUnit;
  formulacao: string;
}

export interface ProdutoCaldaSaida {
  id: string;
  nome: string;
  unit: ProductDoseUnit;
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

export interface ResultadoCaldaPuro {
  volumeUtilL: number;
  areaPorTanqueHa: number;
  caldaTotalL: number;
  cargasExatas: number;
  cargasCheias: number;
  totalCargas: number;
  temCargaParcial: boolean;
  ultimaCargaL: number;
  areaUltimaHa: number;
  produtos: ProdutoCaldaSaida[];
  aguaTotalL: number;
  aguaPorTanqueCheioL: number;
  aguaUltimaCargaL: number;
  percentualLiquidoTanque: number;
}

function toBaseAndType(
  dose: number,
  unit: ProductDoseUnit
): { baseDosePerHa: number; isLiquid: boolean; baseTipo: 'v/v' | 'm/v' } {
  switch (unit) {
    case 'L/ha':
      return { baseDosePerHa: dose, isLiquid: true, baseTipo: 'v/v' };
    case 'mL/ha':
      return { baseDosePerHa: dose / 1000, isLiquid: true, baseTipo: 'v/v' };
    case 'kg/ha':
      return { baseDosePerHa: dose, isLiquid: false, baseTipo: 'm/v' };
    case 'g/ha':
      return { baseDosePerHa: dose / 1000, isLiquid: false, baseTipo: 'm/v' };
  }
}

/**
 * Seção 5 (F12–F13) — Calda, tanque, múltiplos produtos (1–8) e volume útil (50–100%).
 * Produtos sólidos (kg/ha, g/ha) não subtraem massa do volume de água.
 */
export function calcCaldaTanque(params: {
  volumeTanqueL: number;
  volumeUtilPct: number;
  taxaLHa: number;
  areaHa: number;
  produtos: ProdutoCaldaEntrada[];
}): ResultadoCaldaPuro {
  const { volumeTanqueL, volumeUtilPct, taxaLHa, areaHa, produtos } = params;
  const volumeUtilL = volumeTanqueL * (volumeUtilPct / 100);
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

  const produtosSaida: ProdutoCaldaSaida[] = produtos.map((p) => {
    const { baseDosePerHa, isLiquid, baseTipo } = toBaseAndType(p.dose, p.unit);
    const porTanqueCheio = taxaLHa > 0 ? (p.dose * volumeUtilL) / taxaLHa : 0;
    const naUltimaCarga =
      taxaLHa > 0 ? (p.dose * (temCargaParcial ? ultimaCargaL : cargasCheias > 0 ? volumeUtilL : 0)) / taxaLHa : 0;
    const total = p.dose * areaHa;
    const concentracaoPct = taxaLHa > 0 ? (baseDosePerHa / taxaLHa) * 100 : 0;

    const volLiqTanque = isLiquid && taxaLHa > 0 ? (baseDosePerHa * volumeUtilL) / taxaLHa : 0;
    const volLiqTotal = isLiquid ? baseDosePerHa * areaHa : 0;
    const volLiqUltima =
      isLiquid && taxaLHa > 0
        ? (baseDosePerHa * (temCargaParcial ? ultimaCargaL : cargasCheias > 0 ? volumeUtilL : 0)) / taxaLHa
        : 0;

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

  const aguaTotalL = Math.max(0, caldaTotalL - somaLiquidoTotal);
  const aguaPorTanqueCheioL = Math.max(0, volumeUtilL - somaLiquidoTanqueCheio);
  const aguaUltimaCargaL = temCargaParcial
    ? Math.max(0, ultimaCargaL - somaLiquidoUltima)
    : 0;

  const percentualLiquidoTanque =
    volumeUtilL > 0 ? (somaLiquidoTanqueCheio / volumeUtilL) * 100 : 0;

  return {
    volumeUtilL,
    areaPorTanqueHa,
    caldaTotalL,
    cargasExatas,
    cargasCheias,
    totalCargas,
    temCargaParcial,
    ultimaCargaL,
    areaUltimaHa,
    produtos: produtosSaida,
    aguaTotalL,
    aguaPorTanqueCheioL,
    aguaUltimaCargaL,
    percentualLiquidoTanque,
  };
}
