/**
 * Ponte única com o motor (packages/core). Aqui só se desembrulha Result; nenhuma
 * conta agronômica vive no app web.
 */
import type { Result } from 'pulverizacalc-core';

/**
 * Devolve o valor de um Result. As telas já validaram os campos antes de chamar o
 * motor, então uma falha aqui é erro de programação: lança com os códigos do motor.
 */
export function desembrulhar<T>(r: Result<T>, contexto: string): T {
  if (r.ok) return r.value;
  throw new Error(`${contexto}: ${r.errors.map((e) => `${e.code}${e.field ? `(${e.field})` : ''}`).join(', ')}`);
}
