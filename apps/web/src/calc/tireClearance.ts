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
      rowPhaseOffsetM: input.rowPhaseOffsetM,
    }),
    'folgaPneu'
  );
}

export type CampoFolgaPneu = 'cropRowSpacing' | 'trackWidth' | 'tireWidth' | 'frontTrackWidth' | 'frontTireWidth';

/** Folga calculada, ou bloqueada com a lista dos campos que faltam (nunca com valor padrão). */
export type FolgaPneu =
  | {
      ok: true;
      /** Eixo traseiro (ou os dois eixos, no autopropelido: mesma bitola e mesmo pneu). */
      resultado: TireClearanceCalcResult;
      /** Eixo dianteiro do trator; null no autopropelido ou quando faltam dados. */
      dianteiro: TireClearanceCalcResult | null;
      faltamDianteiro: CampoFolgaPneu[];
    }
  | { ok: false; faltam: CampoFolgaPneu[] };

/** Única porta de entrada da folga pneu x linha: tela, croqui e relatório leem o mesmo resultado. */
export function folgaPneu(e: {
  rowSpacingM: number | null;
  trackWidthM: number | null;
  tireWidthM: number | null;
  /** Só no trator: eixo dianteiro com bitola e pneu próprios. */
  dianteiro?: { trackWidthM: number | null; tireWidthM: number | null };
}): FolgaPneu {
  const faltam: CampoFolgaPneu[] = [];
  if (e.rowSpacingM === null) faltam.push('cropRowSpacing');
  if (e.trackWidthM === null) faltam.push('trackWidth');
  if (e.tireWidthM === null) faltam.push('tireWidth');
  if (faltam.length > 0 || e.rowSpacingM === null || e.trackWidthM === null || e.tireWidthM === null) {
    return { ok: false, faltam };
  }
  const resultado = calcTireRowClearance({ rowSpacingM: e.rowSpacingM, trackWidthM: e.trackWidthM, tireWidthM: e.tireWidthM });
  const faltamDianteiro: CampoFolgaPneu[] = [];
  let dianteiro: TireClearanceCalcResult | null = null;
  if (e.dianteiro) {
    const { trackWidthM, tireWidthM } = e.dianteiro;
    if (trackWidthM === null) faltamDianteiro.push('frontTrackWidth');
    if (tireWidthM === null) faltamDianteiro.push('frontTireWidth');
    if (trackWidthM !== null && tireWidthM !== null) {
      dianteiro = calcTireRowClearance({ rowSpacingM: e.rowSpacingM, trackWidthM, tireWidthM, rowPhaseOffsetM: resultado.rowPhaseOffsetM });
    }
  }
  return { ok: true, resultado, dianteiro, faltamDianteiro };
}
