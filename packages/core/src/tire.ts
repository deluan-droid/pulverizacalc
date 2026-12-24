/**
 * Folga entre o pneu e as linhas da cultura (geometria pura, sem recomendação).
 *
 * Hipótese declarada: melhor deslocamento lateral possível, com as folgas das rodas
 * esquerda e direita igualadas (as duas rodas só centram juntas quando a bitola é
 * múltiplo do espaçamento entre linhas). A UI traduz esta hipótese.
 *
 * Os campos de saída seguem os nomes já usados pelas telas (sufixo M = metros, Cm).
 */
import { ok, type Result } from './result';
import { Checker } from './validation';

export interface TireClearanceInput {
  rowSpacingM: number;
  trackWidthM: number;
  tireWidthM: number;
}

export interface OverlappedRowInfo {
  rowOffsetFromCenterM: number;
  overlapDistanceM: number;
  side: 'inner' | 'outer' | 'centered';
}

export interface TireClearanceResult {
  rowSpacingM: number;
  trackWidthM: number;
  tireWidthM: number;
  tracksMultipleOfSpacing: boolean;
  nOpt: number;
  centeredSideClearanceM: number;
  centeredSideClearanceCm: number;
  centeredHasOverlap: boolean;
  /** 0 ou rowSpacingM/2 (melhor deslocamento lateral). */
  rowPhaseOffsetM: number;
  halfTrackM: number;
  innerRowM: number;
  outerRowM: number;
  actualInnerClearanceM: number;
  actualOuterClearanceM: number;
  actualMinClearanceM: number;
  actualInnerClearanceCm: number;
  actualOuterClearanceCm: number;
  actualMinClearanceCm: number;
  leftMinClearanceCm: number;
  rightMinClearanceCm: number;
  overlapCm: number;
  hasCrushingRisk: boolean;
  overlappedRows: OverlappedRowInfo[];
}

const EPS = 1e-9;

export function tireRowClearance(i: TireClearanceInput): Result<TireClearanceResult> {
  const c = new Checker();
  c.finite('rowSpacingM', i.rowSpacingM);
  c.finite('trackWidthM', i.trackWidthM);
  c.finite('tireWidthM', i.tireWidthM);
  if (c.failed) return { ok: false, errors: c.errors };

  // Mínimos de segurança (comportamento herdado das telas): evitam divisão por zero.
  const safeRow = Math.max(0.1, i.rowSpacingM);
  const safeTrack = Math.max(0.5, i.trackWidthM);
  const safeTire = Math.max(0.05, i.tireWidthM);

  const centeredSideClearanceM = (safeRow - safeTire) / 2;
  const centeredSideClearanceCm = centeredSideClearanceM * 100;
  const centeredHasOverlap = centeredSideClearanceM <= EPS;

  const halfTrackM = safeTrack / 2;
  // n = round(B/E): n par => linhas em (k+0,5)·E; n ímpar => linhas em k·E.
  const nOpt = Math.max(1, Math.round(safeTrack / safeRow));
  const remainderM = safeTrack - nOpt * safeRow;
  const tracksMultipleOfSpacing = Math.abs(remainderM) < 1e-4;
  const rowPhaseOffsetM = nOpt % 2 === 0 ? safeRow / 2 : 0;

  const kInner = Math.floor((halfTrackM - rowPhaseOffsetM + EPS) / safeRow);
  const innerRowM = rowPhaseOffsetM + kInner * safeRow;
  const outerRowM = innerRowM + safeRow;
  const xTireIn = halfTrackM - safeTire / 2;
  const xTireOut = halfTrackM + safeTire / 2;
  const actualInnerClearanceM = xTireIn - innerRowM;
  const actualOuterClearanceM = outerRowM - xTireOut;
  const actualMinClearanceM = Math.min(actualInnerClearanceM, actualOuterClearanceM);

  const actualInnerClearanceCm = actualInnerClearanceM * 100;
  const actualOuterClearanceCm = actualOuterClearanceM * 100;
  const actualMinClearanceCm = actualMinClearanceM * 100;
  const overlapCm = actualMinClearanceM < -EPS ? Math.abs(actualMinClearanceCm) : 0;

  const overlappedRows: OverlappedRowInfo[] = [];
  if (actualInnerClearanceM <= EPS) {
    overlappedRows.push({
      rowOffsetFromCenterM: innerRowM,
      overlapDistanceM: Math.max(0, -actualInnerClearanceM),
      side: tracksMultipleOfSpacing ? 'centered' : 'inner',
    });
  }
  if (actualOuterClearanceM <= EPS) {
    overlappedRows.push({
      rowOffsetFromCenterM: outerRowM,
      overlapDistanceM: Math.max(0, -actualOuterClearanceM),
      side: tracksMultipleOfSpacing ? 'centered' : 'outer',
    });
  }

  return ok({
    rowSpacingM: safeRow,
    trackWidthM: safeTrack,
    tireWidthM: safeTire,
    tracksMultipleOfSpacing,
    nOpt,
    centeredSideClearanceM,
    centeredSideClearanceCm,
    centeredHasOverlap,
    rowPhaseOffsetM,
    halfTrackM,
    innerRowM,
    outerRowM,
    actualInnerClearanceM,
    actualOuterClearanceM,
    actualMinClearanceM,
    actualInnerClearanceCm,
    actualOuterClearanceCm,
    actualMinClearanceCm,
    leftMinClearanceCm: actualMinClearanceCm,
    rightMinClearanceCm: actualMinClearanceCm,
    overlapCm,
    hasCrushingRisk: actualMinClearanceM <= EPS,
    overlappedRows,
  });
}
