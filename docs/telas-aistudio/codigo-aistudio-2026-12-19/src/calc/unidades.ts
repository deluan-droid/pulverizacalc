/**
 * Seção 5 (F15) — Conversões puras de unidades (SI / agrícola).
 */
export const BAR_TO_KPA = 100;
export const BAR_TO_PSI = 14.5038;
export const PSI_TO_BAR = 0.0689476;
export const MS_TO_KMH = 3.6;
export const LMIN_TO_MLMIN = 1000;
export const GPA_TO_LHA = 9.3540;

export function barToKpa(bar: number): number {
  return bar * BAR_TO_KPA;
}

export function kpaToBar(kpa: number): number {
  return kpa / BAR_TO_KPA;
}

export function barToPsi(bar: number): number {
  return bar * BAR_TO_PSI;
}

export function psiToBar(psi: number): number {
  return psi * PSI_TO_BAR;
}

export function msToKmh(ms: number): number {
  return ms * MS_TO_KMH;
}

export function kmhToMs(kmh: number): number {
  return kmh / MS_TO_KMH;
}

export function lMinToMlMin(lMin: number): number {
  return lMin * LMIN_TO_MLMIN;
}

export function mlMinToLMin(mlMin: number): number {
  return mlMin / LMIN_TO_MLMIN;
}

export function gpaToLHa(gpa: number): number {
  return gpa * GPA_TO_LHA;
}

export function lHaToGpa(lHa: number): number {
  return lHa / GPA_TO_LHA;
}
