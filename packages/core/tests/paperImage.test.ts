import { describe, expect, it } from 'vitest';
import { analyzePaperImage } from '../src/paperImage';

type Circle = { cx: number; cy: number; r: number };
function makeImage(w: number, h: number, circles: Circle[]): Uint8ClampedArray {
  const px = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) px.set([240, 220, 60, 255], 4 * i);
  for (const c of circles) {
    for (let y = Math.floor(c.cy - c.r) - 1; y <= c.cy + c.r + 1; y++)
      for (let x = Math.floor(c.cx - c.r) - 1; x <= c.cx + c.r + 1; x++) {
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        if ((x - c.cx) ** 2 + (y - c.cy) ** 2 <= c.r * c.r) px.set([30, 60, 160, 255], 4 * (y * w + x));
      }
  }
  return px;
}
// 0,1 mm/px: cartão 76 x 26 mm em 760 x 260 px
const base = { width: 760, height: 260, cardWidth_mm: 76, cardHeight_mm: 26, spreadFactor: 2 };
const three: Circle[] = [
  { cx: 100, cy: 100, r: 10 },
  { cx: 300, cy: 100, r: 20 },
  { cx: 500, cy: 100, r: 20 },
];

describe('analyzePaperImage', () => {
  it('conta, cobertura, diâmetros e densidade', () => {
    const r = analyzePaperImage({ ...base, rgba: makeImage(760, 260, three) });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const v = r.value;
    expect(v.stainCount).toBe(3);
    expect(v.label).toBe('IMAGE_ESTIMATE');
    const analytic = ((Math.PI * (100 + 400 + 400)) / (760 * 260)) * 100;
    expect(Math.abs(v.coverage_pct - analytic) / analytic).toBeLessThan(0.02);
    expect(v.density_per_cm2).toBeCloseTo(3 / (7.6 * 2.6), 6);
    // gota de r=20 px: mancha 4 mm / fator 2 = 2000 um
    expect(v.dv05_um as number).toBeGreaterThan(1900);
    expect(v.dv05_um as number).toBeLessThan(2100);
    expect(v.dv01_um as number).toBeGreaterThan(1900); // gota pequena é só 6% do volume
    expect(Math.abs((v.nmd_um as number) - 5000 / 3)).toBeLessThan(100);
    expect(v.relativeSpan).not.toBeNull();
    expect(v.thresholdAuto).toBe(true);
    expect(r.warnings.find((w) => w.code === 'W_STAINS_OVERLAP')).toBeUndefined();
  });

  it('imagem vazia', () => {
    const r = analyzePaperImage({ ...base, rgba: makeImage(760, 260, []) });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.stainCount).toBe(0);
    expect(r.value.dv05_um).toBeNull();
    expect(r.warnings.some((w) => w.code === 'W_NO_STAINS')).toBe(true);
  });

  it('dois círculos se tocando geram aviso de sobreposição', () => {
    const cs: Circle[] = [{ cx: 100, cy: 100, r: 20 }, { cx: 138, cy: 100, r: 20 }, { cx: 400, cy: 100, r: 20 }, { cx: 500, cy: 100, r: 20 }, { cx: 600, cy: 100, r: 20 }];
    const r = analyzePaperImage({ ...base, rgba: makeImage(760, 260, cs) });
    expect(r.ok && r.value.stainCount).toBe(4);
    expect(r.ok && r.warnings.some((w) => w.code === 'W_STAINS_OVERLAP')).toBe(true);
  });

  it('resolução baixa gera aviso', () => {
    // cartão 76 mm em 76 px: 1 mm/px, mancha mínima 3x3 => gota ~ 1900 um
    const r = analyzePaperImage({ rgba: makeImage(76, 26, []), width: 76, height: 26, cardWidth_mm: 76, cardHeight_mm: 26, spreadFactor: 2 });
    expect(r.ok && r.warnings.some((w) => w.code === 'W_RESOLUTION_LOW')).toBe(true);
  });

  it('fator de espalhamento ausente ou fora da faixa dá fail', () => {
    const { spreadFactor: _s, ...semFator } = base;
    const r = analyzePaperImage({ ...semFator, rgba: makeImage(760, 260, three) });
    expect(!r.ok && r.errors[0]?.code).toBe('E_SPREAD_FACTOR_MISSING');
    const r2 = analyzePaperImage({ ...base, spreadFactor: 10, rgba: makeImage(760, 260, three) });
    expect(!r2.ok && r2.errors[0]?.code).toBe('E_SPREAD_FACTOR_OUT_OF_RANGE');
  });

  it('fundo com gradiente de iluminação: Otsu não corta o fundo e a contagem se mantém', () => {
    const img = makeImage(760, 260, three);
    // papel mais escuro à esquerda e mais claro à direita: B - R do fundo varia ~150 níveis
    for (let y = 0; y < 260; y++)
      for (let x = 0; x < 760; x++) {
        const q = 4 * (y * 760 + x);
        if ((img[q + 2] as number) === 160) continue; // mancha
        img[q] = 100 + Math.round((150 * x) / 759);
      }
    const r = analyzePaperImage({ ...base, rgba: img });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.stainCount).toBe(3);
    const analytic = ((Math.PI * (100 + 400 + 400)) / (760 * 260)) * 100;
    expect(Math.abs(r.value.coverage_pct - analytic) / analytic).toBeLessThan(0.05);
  });

  it('escala inconsistente e cobertura alta avisam', () => {
    const r = analyzePaperImage({ ...base, cardHeight_mm: 40, rgba: makeImage(760, 260, three) });
    expect(r.ok && r.warnings.some((w) => w.code === 'W_SCALE_INCONSISTENT')).toBe(true);
    const r2 = analyzePaperImage({ ...base, rgba: makeImage(760, 260, [{ cx: 380, cy: 130, r: 120 }]) });
    expect(r2.ok && r2.warnings.some((w) => w.code === 'W_COVERAGE_HIGH')).toBe(true);
  });

  it('ruído é descartado e limiar manual funciona', () => {
    const img = makeImage(760, 260, [...three, { cx: 650, cy: 200, r: 1 }]);
    const r = analyzePaperImage({ ...base, rgba: img });
    expect(r.ok && r.value.stainCount).toBe(3);
    expect(r.ok && r.value.discardedNoise).toBe(1);
    // limiar manual na mesma escala do automático (B - R acima do fundo local)
    const m = analyzePaperImage({ ...base, rgba: img, threshold: 150 });
    expect(m.ok && m.value.thresholdAuto).toBe(false);
    expect(m.ok && m.value.threshold).toBe(150);
    expect(m.ok && m.value.stainCount).toBe(3);
    const same = analyzePaperImage({ ...base, rgba: img, threshold: r.ok ? r.value.threshold : 0 });
    expect(same.ok && same.value.stainCount).toBe(3);
    const none = analyzePaperImage({ ...base, rgba: img, threshold: 400 });
    expect(none.ok && none.value.stainCount).toBe(0);
  });

  it('desempenho: 2000x700 com 500 círculos', () => {
    const cs: Circle[] = [];
    for (let j = 0; j < 10; j++) for (let i = 0; i < 50; i++) cs.push({ cx: 20 + i * 39, cy: 35 + j * 70, r: 4 + ((i + j) % 6) });
    const img = makeImage(2000, 700, cs);
    const t0 = Date.now();
    const r = analyzePaperImage({ rgba: img, width: 2000, height: 700, cardWidth_mm: 200, cardHeight_mm: 70, spreadFactor: 2 });
    const dt = Date.now() - t0;
    expect(r.ok && r.value.stainCount).toBe(500);
    expect(dt).toBeLessThan(2000);
  });
});
