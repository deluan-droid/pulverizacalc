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

export interface TireClearanceCalcResult {
  rowSpacingM: number;
  trackWidthM: number;
  tireWidthM: number;
  // Theoretical centered clearance under the declared hypothesis
  hypothesisDeclared: string;
  tracksMultipleOfSpacing: boolean;
  nOpt: number;
  centeredSideClearanceM: number;
  centeredSideClearanceCm: number;
  centeredHasOverlap: boolean;

  // Real track-aligned clearance on symmetric field grid
  rowPhaseOffsetM: number; // 0 or rowSpacingM / 2 (best lateral shift equalizing left & right)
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

/**
 * Pure deterministic calculation of tire footprint, side clearances, and geometric crushing risk.
 * Strictly calculates geometric dimensions without making any agronomic adjustment recommendations.
 */
export function calcTireRowClearance({
  rowSpacingM,
  trackWidthM,
  tireWidthM,
}: TireClearanceInput): TireClearanceCalcResult {
  const safeRow = Math.max(0.1, rowSpacingM);
  const safeTrack = Math.max(0.5, trackWidthM);
  const safeTire = Math.max(0.05, tireWidthM);

  // 1. Theoretical centered clearance: (E - Wp) / 2
  const centeredSideClearanceM = (safeRow - safeTire) / 2;
  const centeredSideClearanceCm = centeredSideClearanceM * 100;
  const centeredHasOverlap = centeredSideClearanceM <= 1e-9;

  const halfTrackM = safeTrack / 2;

  // 2. Best lateral shift (melhor deslocamento lateral) equalizing left & right clearances
  // on a fixed symmetric crop row grid:
  // n = round(B / E); if n is even, rows sit at (k + 0.5) * E; if n is odd, rows sit at k * E.
  const nOpt = Math.max(1, Math.round(safeTrack / safeRow));
  const remainderM = safeTrack - nOpt * safeRow;
  const tracksMultipleOfSpacing = Math.abs(remainderM) < 1e-4;
  const rowPhaseOffsetM = nOpt % 2 === 0 ? safeRow / 2 : 0;

  const kInner = Math.floor((halfTrackM - rowPhaseOffsetM + 1e-9) / safeRow);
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
  const leftMinClearanceCm = actualMinClearanceCm;
  const rightMinClearanceCm = actualMinClearanceCm;
  const overlapCm = actualMinClearanceM < -1e-9 ? Math.abs(actualMinClearanceCm) : 0;

  // Overlap checking against inner and outer adjacent crop rows
  const overlappedRows: OverlappedRowInfo[] = [];
  if (actualInnerClearanceM <= 1e-9) {
    overlappedRows.push({
      rowOffsetFromCenterM: innerRowM,
      overlapDistanceM: Math.max(0, -actualInnerClearanceM),
      side: tracksMultipleOfSpacing ? 'centered' : 'inner',
    });
  }
  if (actualOuterClearanceM <= 1e-9) {
    overlappedRows.push({
      rowOffsetFromCenterM: outerRowM,
      overlapDistanceM: Math.max(0, -actualOuterClearanceM),
      side: tracksMultipleOfSpacing ? 'centered' : 'outer',
    });
  }

  // Crushing risk is present if actual min clearance <= 0
  const hasCrushingRisk = actualMinClearanceM <= 1e-9;

  const hypothesisDeclared = tracksMultipleOfSpacing
    ? 'Hipótese: melhor deslocamento lateral — bitola múltipla do espaçamento, com as duas rodas centradas juntas na entrelinha (folgas esquerda e direita igualadas).'
    : 'Hipótese: melhor deslocamento lateral possível, com as folgas das rodas esquerda e direita igualadas (as duas rodas só centram juntas quando a bitola é múltiplo do espaçamento).';

  return {
    rowSpacingM: safeRow,
    trackWidthM: safeTrack,
    tireWidthM: safeTire,
    hypothesisDeclared,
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
    leftMinClearanceCm,
    rightMinClearanceCm,
    overlapCm,
    hasCrushingRisk,
    overlappedRows,
  };
}
