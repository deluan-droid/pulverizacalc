import { describe, expect, it } from 'vitest';
import * as core from 'pulverizacalc-core';
import { textoIssue, FLAG_PONTA } from '../lib/mensagens';

/** Todos os códigos estáveis exportados pelo motor (objetos ERR, WARN, CAL, NOZ, ...). */
function codigosDoCore(): string[] {
  const out = new Set<string>(['E_REQUIRED_FLAG', 'E_EMPTY_LIST']);
  for (const v of Object.values(core)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const x of Object.values(v as Record<string, unknown>)) if (typeof x === 'string' && /^[EW]_[A-Z0-9_]+$/.test(x)) out.add(x);
    }
  }
  return [...out];
}

describe('tradução PT-BR dos códigos do motor', () => {
  const codigos = codigosDoCore();
  it('encontra os códigos do motor', () => expect(codigos.length).toBeGreaterThan(25));
  it.each(codigos)('%s tem texto próprio (sem cair no genérico)', (code) => {
    const t = textoIssue({ code, field: 'spacing_m', value: 50, min: 0.25, max: 1 });
    expect(t).not.toMatch(/^Ocorrência /);
    expect(t).not.toMatch(/NaN|Infinity|undefined/);
  });
  it('flags de ponta traduzidas', () => {
    for (const v of Object.values(core.NOZ)) if (!v.startsWith('E_') && !v.startsWith('W_')) expect(FLAG_PONTA[v]).toBeDefined();
  });
  it('pistas de unidade viram mensagens claras', () => {
    expect(textoIssue({ code: 'E_OUT_OF_RANGE', field: 'spacing_m', value: 50, min: 0.25, max: 1, hint: 'POSSIBLE_CM_INPUT' })).toMatch(/centímetros/);
    expect(textoIssue({ code: 'E_OUT_OF_RANGE', field: 'efficiency_pct', value: 0.7, min: 30, max: 95, hint: 'POSSIBLE_FRACTION_INPUT' })).toMatch(/não é convertido/);
  });
});
