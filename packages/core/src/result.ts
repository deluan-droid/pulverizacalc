/**
 * Tipos de resultado e de ocorrência (erro/aviso) do núcleo.
 * O núcleo NUNCA devolve texto em PT/EN: só códigos estáveis. A tradução é da UI.
 */

export type IssueCode = string;

export interface Issue {
  /** Código estável, ex.: "E_OUT_OF_RANGE", "W_DELTA_P_GT_20PCT". */
  readonly code: IssueCode;
  /** Campo de entrada a que se refere (com unidade no nome), quando houver. */
  readonly field?: string;
  /** Valor observado. */
  readonly value?: number;
  /** Limite relacionado (mínimo ou máximo), quando houver. */
  readonly min?: number;
  readonly max?: number;
  /** Pista estável para a UI, ex.: "POSSIBLE_CM_INPUT". */
  readonly hint?: string;
}

export type Result<T> =
  | { readonly ok: true; readonly value: T; readonly warnings: readonly Issue[] }
  | { readonly ok: false; readonly errors: readonly Issue[] };

export function ok<T>(value: T, warnings: readonly Issue[] = []): Result<T> {
  return { ok: true, value, warnings };
}

export function fail<T = never>(errors: readonly Issue[]): Result<T> {
  return { ok: false, errors };
}
