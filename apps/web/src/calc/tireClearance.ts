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

export type CampoFolgaPneu = 'cropRowSpacing' | 'trackWidth' | 'tireWidth';

/** Folga calculada, ou bloqueada com a lista dos campos que faltam (nunca com valor padrão). */
export type FolgaPneu =
  | { ok: true; resultado: TireClearanceCalcResult }
  | { ok: false; faltam: CampoFolgaPneu[] };

/** Única porta de entrada da folga pneu x linha: tela, croqui e relatório leem o mesmo resultado. */
export function folgaPneu(e: {
  rowSpacingM: number | null;
  trackWidthM: number | null;
  tireWidthM: number | null;
}): FolgaPneu {
  const faltam: CampoFolgaPneu[] = [];
  if (e.rowSpacingM === null) faltam.push('cropRowSpacing');
  if (e.trackWidthM === null) faltam.push('trackWidth');
  if (e.tireWidthM === null) faltam.push('tireWidth');
  if (faltam.length > 0 || e.rowSpacingM === null || e.trackWidthM === null || e.tireWidthM === null) {
    return { ok: false, faltam };
  }
  return {
    ok: true,
    resultado: calcTireRowClearance({ rowSpacingM: e.rowSpacingM, trackWidthM: e.trackWidthM, tireWidthM: e.tireWidthM }),
  };
}
