/** Adaptador da calda de tanque sobre o motor (packages/core). */
import { tankMixPlan } from 'pulverizacalc-core';
import type { TankMixProductInput, TankMixProductOutput, TankMixResult } from 'pulverizacalc-core';
import { desembrulhar } from './nucleo';

export type ProdutoCaldaEntrada = TankMixProductInput;
export type ProdutoCaldaSaida = TankMixProductOutput;
export type ResultadoCaldaPuro = TankMixResult;

export function calcCaldaTanque(params: {
  volumeTanqueL: number;
  volumeUtilPct: number;
  taxaLHa: number;
  areaHa: number;
  produtos: ProdutoCaldaEntrada[];
}): ResultadoCaldaPuro {
  return desembrulhar(tankMixPlan(params), 'calda');
}
