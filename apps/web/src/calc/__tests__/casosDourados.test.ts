import { describe, expect, it } from 'vitest';
import { compararComReferencia, pacoteAuditoria } from '../auditoria';

// As fórmulas dos casos dourados (barra, pressão, coleta, drone, estatística) são testadas
// no motor: packages/core/tests/motor-unico.test.ts. Aqui ficam só as regras do app.
describe('casos dourados do app: auditoria e comparação com referência', () => {
  it('comparação com referência respeita a tolerância informada', () => {
    expect(compararComReferencia(105, 100, 10).dentroTolerancia).toBe(true);
    expect(compararComReferencia(120, 100, 10).dentroTolerancia).toBe(false);
    expect(compararComReferencia(1, 0, 10).dentroTolerancia).toBe(false);
  });
  it('pacote de auditoria declara fórmulas e limites', () => {
    const p = pacoteAuditoria([], ['teejet-aixr11003']);
    expect(p.schema).toBe('pulverizacalc-auditoria-v1');
    expect(p.limites.join(' ')).toContain('Nao recomenda produto');
    expect(p.formulas.deltaT).toContain('FAO-56');
  });
});
