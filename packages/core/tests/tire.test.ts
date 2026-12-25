import { describe, expect, it } from 'vitest';
import { tireNominalWidth_m, tireRowClearance } from '../src';

describe('largura nominal lida na medida do pneu', () => {
  it.each([
    ['380/90 R46', 0.38],
    ['VF 380/90R46', 0.38],
    ['18.4-38', 0.46736],
    ['18,4-38', 0.46736],
    ['14.9 R28', 0.37846],
    ['28L-26', 0.7112],
    ['7.50-16', 0.1905],
  ])('%s', (spec, m) => expect(tireNominalWidth_m(spec)).toBeCloseTo(m, 6));
  it.each(['', '380', 'pneu largo', '18.4', '66x43.00-25', '2-1'])('não inventa largura para "%s"', (s) =>
    expect(tireNominalWidth_m(s)).toBeNull());
});

describe('eixo dianteiro na posição definida pelo traseiro', () => {
  const folga = (trackWidthM: number, tireWidthM: number, rowPhaseOffsetM?: number) => {
    const r = tireRowClearance({ rowSpacingM: 0.5, trackWidthM, tireWidthM, rowPhaseOffsetM });
    if (!r.ok) throw new Error('falhou');
    return r.value;
  };
  it('traseiro 3,00 m passa na entrelinha; dianteiro 2,50 m, sozinho, também; juntos, o dianteiro pega a linha', () => {
    const tras = folga(3, 0.38);
    expect(tras.actualMinClearanceCm).toBeCloseTo(6, 6);
    expect(folga(2.5, 0.38).actualMinClearanceCm).toBeCloseTo(6, 6);
    const diant = folga(2.5, 0.38, tras.rowPhaseOffsetM);
    // linhas em 0,25 + k·0,50; roda em 1,25 = em cima da linha: sobra -(0,38/2) = -19 cm
    expect(diant.actualMinClearanceCm).toBeCloseTo(-19, 6);
    expect(diant.hasCrushingRisk).toBe(true);
  });
  it('bitola menor que uma entrelinha não quebra a busca da linha interna', () => {
    expect(tireRowClearance({ rowSpacingM: 3, trackWidthM: 1, tireWidthM: 0.2, rowPhaseOffsetM: 1.5 }))
      .toMatchObject({ ok: true, value: { innerRowM: -1.5, outerRowM: 1.5 } });
  });
});
