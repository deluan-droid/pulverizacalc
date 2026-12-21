import { describe, expect, it } from 'vitest';
import {
  avaliarBicoAtual,
  exportarCatalogoCsv,
  exportarCatalogoJson,
  importarCatalogoCsv,
  importarCatalogoJson,
  MODELO_CSV_CATALOGO,
} from '../catalogo';

describe('catálogo v1', () => {
  it('importa CSV agrupando pontos de pressão do mesmo modelo', () => {
    const r = importarCatalogoCsv(MODELO_CSV_CATALOGO);
    expect(r.erros).toEqual([]);
    expect(r.bicos).toHaveLength(1);
    expect(r.bicos[0].tabelaPressao).toHaveLength(2);
    expect(r.bicos[0].classes).toEqual([
      { P: 2, classe: 'M' },
      { P: 3, classe: 'M' },
    ]);
    expect(r.bicos[0].fonteDetalhe?.documento).toContain('Catalogo oficial');
  });

  it('rejeita dado de gota sem fonte documental', () => {
    const r = importarCatalogoJson(JSON.stringify([{
      fabricante: 'X', modelo: 'Y', tipo: 'lequeAmpliada', qRef: 1.2,
      PRef: 3, Pmin: 1, Pmax: 4,
      tabelaPressao: [{ P: 3, classe: 'M', pctMenor141Um: 10 }],
    }]));
    expect(r.bicos).toHaveLength(0);
    expect(r.erros.join(' ')).toContain('exige fonte documental');
  });

  it('exporta e reimporta JSON e CSV sem perder tabela', () => {
    const original = importarCatalogoCsv(MODELO_CSV_CATALOGO).bicos;
    const viaJson = importarCatalogoJson(exportarCatalogoJson(original));
    const viaCsv = importarCatalogoCsv(exportarCatalogoCsv(original));
    expect(viaJson.erros).toEqual([]);
    expect(viaCsv.erros).toEqual([]);
    expect(viaJson.bicos[0].tabelaPressao?.[1].pctMenor141Um).toBe(15);
    expect(viaCsv.bicos[0].tabelaPressao?.[1].pctMenor141Um).toBe(15);
  });

  it('avalia o bico atual sem inventar classe entre pontos diferentes', () => {
    const bico = importarCatalogoJson(JSON.stringify([{
      fabricante: 'X', modelo: '11003', tipo: 'lequeAmpliada', qRef: 1.2,
      PRef: 3, Pmin: 1, Pmax: 4,
      fonteDetalhe: { documento: 'Catálogo oficial', pagina: '10' },
      tabelaPressao: [
        { P: 2, classe: 'M' },
        { P: 4, classe: 'F' },
      ],
    }])).bicos[0];
    const r = avaliarBicoAtual({
      bico, pressaoBar: 3, velocidadeKmH: 12, espacamentoM: 0.5, taxaAlvoLHa: 120,
    });
    expect(r.vazaoLMin).toBeCloseTo(1.2, 10);
    expect(r.taxaLHa).toBeCloseTo(120, 10);
    expect(r.pressaoParaTaxaAlvoBar).toBeCloseTo(3, 10);
    expect(r.classe).toBeNull();
    expect(r.classeFaixa).toContain('entre M');
  });
});

import { CATALOGO_TEEJET_AIXR } from '../catalogoFabricantes';

describe('pacote TeeJet AIXR incorporado', () => {
  it('tem 9 modelos com tabela oficial por pressão', () => {
    expect(CATALOGO_TEEJET_AIXR).toHaveLength(9);
    const aixr03 = CATALOGO_TEEJET_AIXR.find((b) => b.modelo === 'AIXR11003');
    expect(aixr03?.tabelaPressao).toContainEqual({ P: 3, qLMin: 1.18, classe: 'C' });
    expect(aixr03?.fonteDetalhe?.url).toContain('teejet.com');
  });
});
