/** Adaptador da folga pneu x linha sobre o motor (packages/core). */
import { tireRowClearance } from 'pulverizacalc-core';
import type { TireClearanceInput, TireClearanceResult } from 'pulverizacalc-core';
import { desembrulhar } from './nucleo';

export type { OverlappedRowInfo, TireClearanceInput } from 'pulverizacalc-core';
export type TireClearanceCalcResult = TireClearanceResult;

// Valor não finito vira o mínimo de segurança do motor (as telas podem chamar durante a digitação).
const finito = (v: number): number => (Number.isFinite(v) ? v : 0);

export function calcTireRowClearance(input: TireClearanceInput): TireClearanceCalcResult {
  return desembrulhar(
    tireRowClearance({
      rowSpacingM: finito(input.rowSpacingM),
      trackWidthM: finito(input.trackWidthM),
      tireWidthM: finito(input.tireWidthM),
    }),
    'folgaPneu'
  );
}
