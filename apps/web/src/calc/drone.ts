/** Adaptador do drone pulverizador sobre o motor (packages/core). */
import { dronePlan } from 'pulverizacalc-core';
import type { DronePlanInput, DronePlanResult } from 'pulverizacalc-core';
import { desembrulhar } from './nucleo';

export type ResultadoDronePuro = DronePlanResult;

export function calcDronePulverizador(params: DronePlanInput): ResultadoDronePuro {
  return desembrulhar(dronePlan(params), 'drone');
}
