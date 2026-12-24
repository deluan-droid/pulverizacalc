/** Adaptador F8: vazão e pressão no bico (lei do orifício) sobre o motor. */
import { flowAtPressure_L_min, pressureForFlow_bar } from 'pulverizacalc-core';

export function calcVazaoPorPressao(q1: number, p1: number, p2: number): number {
  return p1 <= 0 || p2 < 0 ? 0 : flowAtPressure_L_min(p1, q1, p2);
}

export function calcPressaoNecessaria(q1: number, p1: number, q2: number): number {
  return q1 <= 0 || p1 <= 0 || q2 < 0 ? 0 : pressureForFlow_bar(p1, q1, q2);
}
