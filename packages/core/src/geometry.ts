/**
 * Geometria do leque e da barra: largura do jato na altura da barra, recobrimento,
 * altura mínima e recomendada. Sem recomendação de produto.
 *
 * Altura mínima (geométrica): h_min = E / tan(α/2), onde jato = 2·h·tan(α/2) = E.
 * Altura recomendada (regra do fabricante, F11): 110° => 0,50·(E/0,50);
 * 80° => 0,75·(E/0,50); outros ângulos => h_min · fator.
 */
import { fail, ok, type Result } from './result';
import { Checker } from './validation';
import { lengthCm_to_m } from './units';

const DEG = Math.PI / 180;

export const DEFAULT_OTHER_ANGLE_FACTOR = 1.4;

/** Largura [m] do leque no alvo: 2·h·tan(α/2). Sem validação. */
export const fanFootprintWidth_m = (height_m: number, fanAngle_deg: number): number =>
  2 * height_m * Math.tan((fanAngle_deg / 2) * DEG);

export interface BoomHeightGeometry {
  /** Largura do jato no alvo [m]. */
  wM: number;
  /** Recobrimento R = largura / espaçamento. */
  recobrimentoR: number;
  /** Altura mínima geométrica [m]. */
  hMinM: number;
  /** Sobreposição entre jatos vizinhos [%]. */
  sobreposicaoPct: number;
  /** Altura recomendada [m]. */
  hRecM: number;
}

export function boomHeightGeometry(i: {
  height_m: number;
  spacing_m: number;
  fanAngle_deg: number;
  otherAngleFactor?: number;
}): Result<BoomHeightGeometry> {
  const c = new Checker();
  c.finite('height_m', i.height_m);
  c.positive('spacing_m', i.spacing_m);
  if (c.positive('fanAngle_deg', i.fanAngle_deg)) c.hard('fanAngle_deg', i.fanAngle_deg, { min: 1, max: 179 });
  const factor = i.otherAngleFactor ?? DEFAULT_OTHER_ANGLE_FACTOR;
  c.positive('otherAngleFactor', factor);
  if (c.failed) return fail(c.errors);

  const tanHalf = Math.tan((i.fanAngle_deg / 2) * DEG);
  const wM = fanFootprintWidth_m(i.height_m, i.fanAngle_deg);
  const hMinM = i.spacing_m / tanHalf;
  let hRecM: number;
  if (Math.abs(i.fanAngle_deg - 110) < 0.5) hRecM = 0.5 * (i.spacing_m / 0.5);
  else if (Math.abs(i.fanAngle_deg - 80) < 0.5) hRecM = 0.75 * (i.spacing_m / 0.5);
  else hRecM = hMinM * factor;
  return ok({ wM, recobrimentoR: wM / i.spacing_m, hMinM, sobreposicaoPct: ((wM - i.spacing_m) / i.spacing_m) * 100, hRecM });
}

/** Faixa de altura aceita em torno da recomendada: [rec - tol, rec + tol] em metros. */
export function recommendedHeightBand_m(recommended_m: number, tolerance_cm: number): { min_m: number; max_m: number } {
  const tol_m = lengthCm_to_m(tolerance_cm);
  return { min_m: recommended_m - tol_m, max_m: recommended_m + tol_m };
}

/** Altura da barra acima do solo [m] = altura sobre o alvo + altura da planta. */
export const boomHeightAboveGround_m = (boomHeightAboveCanopy_m: number, plantHeight_m: number): number =>
  boomHeightAboveCanopy_m + plantHeight_m;
