/**
 * Arredondamento SÓ para apresentação. O núcleo calcula em float pleno;
 * nenhuma função de cálculo chama estes helpers.
 */

/** Arredonda para n casas decimais (meio para longe do zero). */
export function roundTo(value: number, decimals: number): number {
  if (!Number.isFinite(value)) return value;
  const f = 10 ** decimals;
  const r = Math.round(Math.abs(value) * f + Number.EPSILON * f) / f;
  return Math.sign(value) * r;
}

/** Arredonda para n algarismos significativos. */
export function roundSignificant(value: number, digits: number): number {
  if (!Number.isFinite(value) || value === 0) return value;
  const magnitude = Math.floor(Math.log10(Math.abs(value)));
  return roundTo(value, digits - 1 - magnitude);
}

/** Horas decimais → { h, min } inteiros, para exibir "9 h 46 min". */
export function hoursToHM(hours: number): { h: number; min: number } {
  const total = Math.round(hours * 60);
  return { h: Math.floor(total / 60), min: total % 60 };
}

/** Minutos decimais → { min, sec } inteiros; 59,6 s arredonda para o minuto seguinte (sem "60 s"). */
export function minutesToMinSec(minutes: number): { min: number; sec: number } {
  const total = Math.round(minutes * 60);
  return { min: Math.floor(total / 60), sec: total % 60 };
}
