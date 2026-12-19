/**
 * Seção 5 (F14) — Cálculos puros de pulverização com drone (ARP).
 */
export interface ResultadoDronePuro {
  qTotLMin: number;
  qaLMin: number;
  vkKmh: number;
  vmMs: number;
  vkMaxKmh: number;
  vmMaxMs: number;
  areaPorVooHa: number;
  tempoPorVooMin: number;
  numVoos: number;
  capacidadeTeoricaHaH: number;
  sobreposicaoPassadasPct: number | null;
}

export function calcDronePulverizador(params: {
  taxaLHa: number;
  velocidadeKmh: number;
  faixaM: number;
  capacidadeTanqueL: number;
  numAtomizadores: number;
  vazaoMaxSistemaLMin: number;
  areaHa: number;
  faixaMolhadaM?: number | null;
}): ResultadoDronePuro {
  const {
    taxaLHa,
    velocidadeKmh,
    faixaM,
    capacidadeTanqueL,
    numAtomizadores,
    vazaoMaxSistemaLMin,
    areaHa,
    faixaMolhadaM,
  } = params;

  const vkKmh = velocidadeKmh;
  const vmMs = vkKmh / 3.6;
  const qTotLMin = (taxaLHa * vkKmh * faixaM) / 600;
  const qaLMin = numAtomizadores > 0 ? qTotLMin / numAtomizadores : qTotLMin;
  const vkMaxKmh =
    taxaLHa > 0 && faixaM > 0 ? (600 * vazaoMaxSistemaLMin) / (taxaLHa * faixaM) : 0;
  const vmMaxMs = vkMaxKmh / 3.6;
  const areaPorVooHa = taxaLHa > 0 ? capacidadeTanqueL / taxaLHa : 0;
  const tempoPorVooMin = qTotLMin > 0 ? capacidadeTanqueL / qTotLMin : 0;
  const numVoos =
    capacidadeTanqueL > 0
      ? Math.max(1, Math.ceil((areaHa * taxaLHa) / capacidadeTanqueL - 1e-9))
      : 0;
  const capacidadeTeoricaHaH = (vkKmh * faixaM) / 10;

  const sobreposicaoPassadasPct =
    faixaMolhadaM !== null &&
    faixaMolhadaM !== undefined &&
    Number.isFinite(faixaMolhadaM) &&
    faixaM > 0
      ? ((faixaMolhadaM - faixaM) / faixaM) * 100
      : null;

  return {
    qTotLMin,
    qaLMin,
    vkKmh,
    vmMs,
    vkMaxKmh,
    vmMaxMs,
    areaPorVooHa,
    tempoPorVooMin,
    numVoos,
    capacidadeTeoricaHaH,
    sobreposicaoPassadasPct,
  };
}
