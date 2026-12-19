/**
 * Seção 5 (F8) — Correção de vazão e pressão para bicos hidráulicos.
 * Não aplicável a atomizadores rotativos de drone.
 */
export function calcVazaoPorPressao(q1: number, p1: number, p2: number): number {
  if (p1 <= 0 || p2 < 0) return 0;
  return q1 * Math.sqrt(p2 / p1);
}

export function calcPressaoNecessaria(q1: number, p1: number, q2: number): number {
  if (q1 <= 0 || p1 <= 0 || q2 < 0) return 0;
  return p1 * Math.pow(q2 / q1, 2);
}
