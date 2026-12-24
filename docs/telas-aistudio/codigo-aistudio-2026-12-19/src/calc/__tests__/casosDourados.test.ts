import { describe, expect, it } from 'vitest';
import { calcTaxa, calcVazaoBico, calcVazaoColeta, calcDesviosBico } from '../barra';
import { calcPressaoNecessaria, calcVazaoPorPressao } from '../pressao';
import { calcDronePulverizador } from '../drone';
import { calcEstatistica } from '../estatistica';
import { compararComReferencia, pacoteAuditoria } from '../auditoria';

describe('casos dourados tela-motor', () => {
  it('barra: 120 L/ha, 12 km/h, 0,50 m = 1,20 L/min e volta para 120', () => {
    expect(calcVazaoBico(120, 12, 0.5)).toBeCloseTo(1.2, 10);
    expect(calcTaxa(1.2, 12, 0.5)).toBeCloseTo(120, 10);
  });
  it('pressão: raiz quadrada nos dois sentidos', () => {
    expect(calcVazaoPorPressao(1.2, 3, 4)).toBeCloseTo(1.3856, 4);
    expect(calcPressaoNecessaria(1.2, 3, 1.3856)).toBeCloseTo(4, 3);
  });
  it('coleta e desvio bico a bico', () => {
    expect(calcVazaoColeta(600, 30)).toBeCloseTo(1.2, 10);
    expect(calcDesviosBico(1.08, 1.2, 1.2).dNomPct).toBeCloseTo(-10, 8);
    expect(calcDesviosBico(1.32, 1.2, 1.2).dNomPct).toBeCloseTo(10, 8);
  });
  it('drone: 20 L/ha, 18 km/h, faixa 6 m = 3,6 L/min', () => {
    const r = calcDronePulverizador({ taxaLHa: 20, velocidadeKmh: 18, faixaM: 6, capacidadeTanqueL: 40, numAtomizadores: 2, vazaoMaxSistemaLMin: 16, areaHa: 10, faixaMolhadaM: 7.2 });
    expect(r.qTotLMin).toBeCloseTo(3.6, 10);
    expect(r.areaPorVooHa).toBeCloseTo(2, 10);
    expect(r.numVoos).toBe(5);
    expect(r.sobreposicaoPassadasPct).toBeCloseTo(20, 10);
  });
  it('papel hidrossensível: média, CV e comparação com referência', () => {
    const e = calcEstatistica([90, 100, 110]);
    expect(e.mean).toBe(100); expect(e.cvPct).toBeCloseTo(10, 10);
    expect(compararComReferencia(105, 100, 10).dentroTolerancia).toBe(true);
    expect(compararComReferencia(120, 100, 10).dentroTolerancia).toBe(false);
  });
  it('pacote de auditoria declara fórmulas e limites', () => {
    const p = pacoteAuditoria([], ['teejet-aixr11003']);
    expect(p.schema).toBe('pulverizacalc-auditoria-v1');
    expect(p.limites.join(' ')).toContain('Nao recomenda produto');
  });
});
