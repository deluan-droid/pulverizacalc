import { describe, expect, it } from 'vitest';
import fixtures from './fixtures/dourados.json';
import * as core from '../src/index';
import type { Issue, Result } from '../src/index';

interface ExpectedError {
  code: string;
  field?: string;
  hint?: string;
}
interface GoldenCase {
  id: string;
  group: string;
  fn: string;
  note?: string;
  input: unknown;
  expect?: Record<string, number | string | boolean | null>;
  tol?: number;
  expectErrors?: ExpectedError[];
  expectWarnings?: string[];
}

const TOKENS: Record<string, number> = { __NaN__: NaN, __Infinity__: Infinity, '__-Infinity__': -Infinity };

function revive(v: unknown): unknown {
  if (typeof v === 'string' && v in TOKENS) return TOKENS[v];
  if (Array.isArray(v)) return v.map(revive);
  if (v !== null && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, revive(x)]));
  }
  return v;
}

function at(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((o, key) => (o === null || o === undefined ? undefined : (o as Record<string, unknown>)[key]), obj);
}

const cases = (fixtures as { cases: GoldenCase[] }).cases;
const api = core as unknown as Record<string, (input: unknown) => Result<unknown>>;

describe('casos dourados', () => {
  it('tem casos de todos os grupos exigidos', () => {
    const groups = new Set(cases.map((c) => c.group));
    for (const g of ['calibracao', 'coleta', 'pressao', 'calda', 'clima', 'cobertura', 'simulacao', 'validacao']) {
      expect(groups.has(g), g).toBe(true);
    }
    expect(new Set(cases.map((c) => c.id)).size).toBe(cases.length);
  });

  for (const gc of cases) {
    it(`${gc.id} [${gc.group}] ${gc.fn}${gc.note ? ` — ${gc.note}` : ''}`, () => {
      const fn = api[gc.fn];
      expect(typeof fn, `função ${gc.fn} exportada`).toBe('function');
      const result = (fn as (i: unknown) => Result<unknown>)(revive(gc.input));

      if (gc.expectErrors) {
        expect(result.ok, 'deveria bloquear').toBe(false);
        if (result.ok) return;
        for (const e of gc.expectErrors) {
          const match = result.errors.some(
            (x: Issue) =>
              x.code === e.code && (e.field === undefined || x.field === e.field) && (e.hint === undefined || x.hint === e.hint),
          );
          expect(match, `erro ${JSON.stringify(e)} em ${JSON.stringify(result.errors)}`).toBe(true);
        }
        return;
      }

      if (!result.ok) throw new Error(`falhou: ${JSON.stringify(result.errors)}`);
      const tol = gc.tol ?? 1e-6;
      for (const [path, want] of Object.entries(gc.expect ?? {})) {
        const got = at(result.value, path);
        if (typeof want === 'number') {
          expect(typeof got, path).toBe('number');
          expect(Math.abs((got as number) - want), `${path}: obtido ${String(got)}, esperado ${want} ±${tol}`).toBeLessThanOrEqual(tol);
        } else {
          expect(got, path).toBe(want);
        }
      }
      for (const code of gc.expectWarnings ?? []) {
        expect(result.warnings.map((w) => w.code), `aviso ${code}`).toContain(code);
      }
    });
  }
});
