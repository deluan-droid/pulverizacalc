/**
 * Leitura de cartão por foto (tela): campos vazios bloqueiam, adaptador do resultado do motor
 * para os campos da tela, textos PT/EN para cada código do motor e frases de interpretação.
 */
import { analyzePaperImage, SPREAD_FACTOR_RANGE } from 'pulverizacalc-core';
import { describe, expect, it } from 'vitest';
import { cloneDefaultLimiares } from '../data/limiares';
import { TRANSLATIONS } from '../i18n/translations';
import { interpretarFoto } from '../regras/interpretacao';
import { fotoParaCamposAmostra, validaCamposFoto } from '../utils/paperPhoto';

function imagem(w: number, h: number, circulos: { cx: number; cy: number; r: number }[]) {
  const px = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) px.set([240, 220, 60, 255], 4 * i);
  for (const c of circulos)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) if ((x - c.cx) ** 2 + (y - c.cy) ** 2 <= c.r * c.r) px.set([30, 60, 160, 255], 4 * (y * w + x));
  return px;
}
const leitura = () => {
  const r = analyzePaperImage({ rgba: imagem(760, 260, [{ cx: 100, cy: 100, r: 10 }, { cx: 300, cy: 100, r: 20 }, { cx: 500, cy: 100, r: 20 }]), width: 760, height: 260, cardWidth_mm: 7.6, cardHeight_mm: 2.6, spreadFactor: 2 });
  if (!r.ok) throw new Error('motor');
  return r;
};

describe('foto: campos obrigatórios bloqueiam', () => {
  const ok = { largura: '76', altura: '26', fator: '2,0', minArea: '' };
  it('tudo preenchido passa; mancha mínima vazia usa o padrão do motor (9)', () => {
    const v = validaCamposFoto(ok, 'pt');
    expect(v.ok && v.valor).toEqual({ cardWidth_mm: 76, cardHeight_mm: 26, spreadFactor: 2, minAreaPx: 9 });
  });
  it.each(['largura', 'altura', 'fator'] as const)('%s vazio bloqueia', (k) => {
    const v = validaCamposFoto({ ...ok, [k]: '' }, 'pt');
    expect(v.ok).toBe(false);
    expect(!v.ok && v.erros[k]).toBe('vazio');
  });
  it('fator fora da faixa e formato do outro idioma bloqueiam', () => {
    const baixo = validaCamposFoto({ ...ok, fator: String(SPREAD_FACTOR_RANGE.min - 0.1).replace('.', ',') }, 'pt');
    expect(!baixo.ok && baixo.erros.fator).toBe('faixa');
    const alto = validaCamposFoto({ ...ok, fator: '4,5' }, 'pt');
    expect(!alto.ok && alto.erros.fator).toBe('faixa');
    const ponto = validaCamposFoto({ ...ok, fator: '2.0' }, 'pt');
    expect(!ponto.ok && ponto.erros.fator).toBe('invalido');
    expect(validaCamposFoto({ ...ok, largura: '0' }, 'pt').ok).toBe(false);
    expect(validaCamposFoto({ ...ok, minArea: '2,5' }, 'pt').ok).toBe(false);
  });
});

describe('foto: adaptador do resultado do motor para os campos da tela', () => {
  it('PT: vírgula decimal, área do cartão, contagem e origem foto', () => {
    const r = leitura();
    const c = fotoParaCamposAmostra(r.value, 'pt');
    expect(c.count).toBe('3');
    expect(c.areaCm2).toBe('0,20');
    expect(c.coveragePct).toBe(r.value.coverage_pct.toFixed(2).replace('.', ','));
    expect(c.dmvUm).toBe(String(Math.round(r.value.dv05_um as number)));
    expect(c.origem).toBe('foto');
  });
  it('EN: ponto decimal', () => {
    const c = fotoParaCamposAmostra(leitura().value, 'en');
    expect(c.areaCm2).toBe('0.20');
    expect(c.coveragePct).toMatch(/^\d+\.\d{2}$/);
  });
  it('DMV fora de 30 a 2000 µm ou ausente fica vazio', () => {
    const v = leitura().value;
    expect(fotoParaCamposAmostra({ ...v, dv05_um: null }, 'pt').dmvUm).toBe('');
    expect(fotoParaCamposAmostra({ ...v, dv05_um: 5000 }, 'pt').dmvUm).toBe('');
  });
});

describe('foto: textos e frases', () => {
  it.each(['pt', 'en'] as const)('todo código W_/E_ do motor tem texto (%s)', (lang) => {
    const t = TRANSLATIONS[lang].photoReader;
    for (const c of ['W_SCALE_INCONSISTENT', 'W_RESOLUTION_LOW', 'W_COVERAGE_HIGH', 'W_STAINS_OVERLAP', 'W_NO_STAINS']) expect(t.warnings[c]?.length, c).toBeGreaterThan(10);
    for (const c of ['E_INVALID_IMAGE', 'E_OUT_OF_RANGE', 'E_SPREAD_FACTOR_MISSING', 'E_SPREAD_FACTOR_OUT_OF_RANGE', 'E_DEGENERATE_CORNERS']) expect(t.errors[c]?.length, c).toBeGreaterThan(10);
  });
  it('interpretação compara a cobertura com os limiares de Configurações e cita a origem', () => {
    const r = leitura();
    const L = cloneDefaultLimiares();
    const f = interpretarFoto({ lang: 'pt', resultado: r.value, avisos: r.warnings, limiares: L });
    expect(f[0]?.texto).toContain('Estimativa por imagem, em validação');
    expect(f.some((x) => x.nivel === 'ok' && x.texto.includes('dentro do limite'))).toBe(true);
    const alta = interpretarFoto({ lang: 'en', resultado: { ...r.value, coverage_pct: L.coberturaAlertaSaturacaoPct.valor + 1 }, avisos: [{ code: 'W_STAINS_OVERLAP', value: 2 }], limiares: L });
    expect(alta.some((x) => x.nivel === 'atencao' && x.texto.includes('saturation'))).toBe(true);
    expect(alta.some((x) => x.texto.includes('2 large irregular stain'))).toBe(true);
  });
});
