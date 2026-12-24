/**
 * Fórmulas que antes viviam no app web e agora são do núcleo (um motor só):
 * casos T1 a T12 da especificação (parte numérica), ferramentas Pro, estatística
 * única e o método psicrométrico único do Delta T.
 */
import { describe, expect, it } from 'vitest';
import {
  appliedRate_L_ha,
  atmosphericPressure_kPa,
  boomHeightGeometry,
  boomTotalFlow_L_min,
  boomWidth_m,
  collectedFlow_L_min,
  coefficientOfVariation_pct,
  deltaTemperature_C,
  dronePlan,
  edgeVsCenter,
  expectedCollectedVolume_mL,
  fieldCapacity_ha_h,
  flowAtPressure_L_min,
  lateralGradient_pct,
  localDropThreshold,
  meanPassSpeed_km_h,
  minutesToMinSec,
  neighbourAlternations,
  nearestPressureIndex,
  operationPlan,
  pressureBar_to_kPa,
  pressureBar_to_psi,
  pressureForFlow_bar,
  pressurePsi_to_bar,
  pwmSimulation,
  rateErrorCost,
  relativeDeviation_pct,
  requiredNozzleFlow_L_min,
  sampleStatistics,
  sampleStdDev,
  speedMs_to_kmh,
  spraySimulationMap,
  tankMixPlan,
  tireRowClearance,
  transectEvaluation,
  wetBulbPsychrometric,
  wetBulbPsychrometric_C,
  wetBulbStull,
  flowLmin_to_mLmin,
} from '../src';

const tire = (trackWidthM: number, rowSpacingM: number, tireWidthM: number) => {
  const r = tireRowClearance({ trackWidthM, rowSpacingM, tireWidthM });
  if (!r.ok) throw new Error('folga do pneu falhou');
  return r.value;
};

describe('T1 barra: Q=120 L/ha, v=12 km/h, e=0,50 m, n=36', () => {
  it('vazão, largura, vazão total, volume esperado, capacidade e pressão', () => {
    const q = requiredNozzleFlow_L_min(120, 12, 0.5);
    const L = boomWidth_m(36, 0.5);
    expect(q).toBeCloseTo(1.2, 10);
    expect(appliedRate_L_ha(q, 12, 0.5)).toBeCloseTo(120, 10);
    expect(L).toBeCloseTo(18, 10);
    expect(boomTotalFlow_L_min(36, q)).toBeCloseTo(43.2, 10);
    expect(expectedCollectedVolume_mL(q, 30)).toBeCloseTo(600, 8);
    expect(fieldCapacity_ha_h(12, L, 100)).toBeCloseTo(21.6, 10);
    expect(pressureForFlow_bar(3, 1.2, q)).toBeCloseTo(3, 10);
  });
});

describe('T2 velocidade e coleta', () => {
  it('50 m em 15 s = 12 km/h; média das passadas; coleta por bico', () => {
    expect(meanPassSpeed_km_h(50, [15])).toBeCloseTo(12, 10);
    // média das velocidades por passada (definição única do núcleo): 3 passadas
    expect(meanPassSpeed_km_h(50, [14, 15, 16])).toBeCloseTo((3.6 * 150) / 45, 6);
    expect(meanPassSpeed_km_h(100, [45, 16, 14])).toBeCloseTo(14.4, 6); // decisão do Alan 20/12: distância total ÷ tempo total
    expect(collectedFlow_L_min(600, 30)).toBeCloseTo(1.2, 12);
    expect(relativeDeviation_pct(1.08, 1.2)).toBeCloseTo(-10, 8);
    expect(relativeDeviation_pct(1.32, 1.2)).toBeCloseTo(10, 8);
  });
});

describe('T3 troca de pressão: bico 02 (0,80 L/min a 3 bar)', () => {
  it('vazão e pressão nos dois sentidos', () => {
    expect(flowAtPressure_L_min(3, 0.8, 2)).toBeCloseTo(0.65, 2);
    expect(flowAtPressure_L_min(3, 0.8, 4)).toBeCloseTo(0.92, 2);
    const p = pressureForFlow_bar(3, 0.8, 0.9);
    expect(p).toBeCloseTo(3.8, 2);
    expect(pressureBar_to_psi(p)).toBeCloseTo(55.07, 1);
    expect(pressureBar_to_kPa(p)).toBeCloseTo(380, 0);
  });
});

describe('estatística única (n-1)', () => {
  it('T4: 45, 52, 38, 60, 30', () => {
    const st = sampleStatistics([45, 52, 38, 60, 30], { minCountForCv: 3 });
    expect(st.mean).toBeCloseTo(45, 1);
    expect(st.stdDev).toBeCloseTo(11.7, 2);
    expect(st.cv_pct).toBeCloseTo(26, 1);
    expect(st.min).toBe(30);
    expect(st.max).toBe(60);
    expect(st.range).toBe(30);
  });
  it('n insuficiente devolve null, nunca 0', () => {
    expect(sampleStdDev([5])).toBeNull();
    expect(coefficientOfVariation_pct([5])).toBeNull();
    expect(coefficientOfVariation_pct([0, 0])).toBeNull();
    expect(sampleStatistics([]).mean).toBeNull();
    expect(sampleStatistics([10, 20], { minCountForCv: 3 }).cv_pct).toBeNull();
    expect(sampleStatistics([10, 20]).cv_pct).not.toBeNull();
  });
  it('mesma função serve nozzleCollection e transecto: [90,100,110] tem CV 10%', () => {
    expect(coefficientOfVariation_pct([90, 100, 110])).toBeCloseTo(10, 10);
  });
});

describe('ferramentas Pro', () => {
  it('PWM 50% dá metade da vazão e ciclo de 100 ms a 10 Hz', () => {
    const r = pwmSimulation({ flowAtPressure_L_min: 1.2, duty_pct: 50, frequency_Hz: 10 });
    expect(r.ok && r.value.meanFlow_L_min).toBeCloseTo(0.6, 10);
    expect(r.ok && r.value.openTime_ms).toBeCloseTo(50, 10);
    expect(r.ok && r.value.closedTime_ms).toBeCloseTo(50, 10);
  });
  it('custo do erro de +10% em 50 ha a R$ 200/ha = R$ 1000', () => {
    const r = rateErrorCost({ targetRate_L_ha: 100, actualRate_L_ha: 110, area_ha: 50, mixCostPerHa: 200 });
    expect(r.ok && r.value.extraCostTotal).toBeCloseTo(1000, 8);
    expect(rateErrorCost({ targetRate_L_ha: 0, actualRate_L_ha: 1, area_ha: 1, mixCostPerHa: 1 }).ok).toBe(false);
  });
  it('transecto: 3 pontos na faixa de 6 m, CV 10%; com 1 ponto não há CV', () => {
    const pontos = [
      { distance_m: -2, deposition: 90 },
      { distance_m: 0, deposition: 100 },
      { distance_m: 2, deposition: 110 },
      { distance_m: 5, deposition: 10 },
    ];
    const r = transectEvaluation({ points: pontos, swathWidth_m: 6 });
    expect(r.ok && r.value.n).toBe(3);
    expect(r.ok && r.value.mean).toBe(100);
    expect(r.ok && r.value.cv_pct).toBeCloseTo(10, 8);
    const um = transectEvaluation({ points: [pontos[1]!], swathWidth_m: 6 });
    expect(um.ok && um.value.cv_pct).toBeNull();
  });
});

describe('T5 e T8 drone', () => {
  it('T5: Q=15, L=7, vm=6 m/s, 2 atomizadores, 40 L, 50 ha', () => {
    const r = dronePlan({ taxaLHa: 15, velocidadeKmh: speedMs_to_kmh(6), faixaM: 7, capacidadeTanqueL: 40, numAtomizadores: 2, vazaoMaxSistemaLMin: 16, areaHa: 50 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.qTotLMin).toBeCloseTo(3.78, 2);
    expect(r.value.qaLMin).toBeCloseTo(1.89, 2);
    expect(r.value.areaPorVooHa).toBeCloseTo(2.67, 2);
    expect(r.value.tempoPorVooMin).toBeCloseTo(10.58, 2);
    expect(r.value.numVoos).toBe(19);
    expect(r.value.capacidadeTeoricaHaH).toBeCloseTo(15.12, 2);
    expect(r.value.sobreposicaoPassadasPct).toBeNull();
  });
  it('T8: Q=60, L=7, vm=7 m/s: vazão 17,64 L/min e velocidade máxima 6,35 m/s', () => {
    const r = dronePlan({ taxaLHa: 60, velocidadeKmh: speedMs_to_kmh(7), faixaM: 7, capacidadeTanqueL: 40, numAtomizadores: 2, vazaoMaxSistemaLMin: 16, areaHa: 10 });
    expect(r.ok && r.value.qTotLMin).toBeCloseTo(17.64, 2);
    expect(r.ok && r.value.vmMaxMs).toBeCloseTo(6.35, 2);
    expect(r.ok && r.value.vkMaxKmh).toBeCloseTo(22.86, 2);
  });
  it('drone 20 L/ha, 18 km/h, faixa 6 m = 3,6 L/min e sobreposição de 20%', () => {
    const r = dronePlan({ taxaLHa: 20, velocidadeKmh: 18, faixaM: 6, capacidadeTanqueL: 40, numAtomizadores: 2, vazaoMaxSistemaLMin: 16, areaHa: 10, faixaMolhadaM: 7.2 });
    expect(r.ok && r.value.qTotLMin).toBeCloseTo(3.6, 10);
    expect(r.ok && r.value.numVoos).toBe(5);
    expect(r.ok && r.value.sobreposicaoPassadasPct).toBeCloseTo(20, 10);
  });
  it('entrada não finita falha com código', () => {
    const r = dronePlan({ taxaLHa: NaN, velocidadeKmh: 10, faixaM: 6, capacidadeTanqueL: 40, numAtomizadores: 2, vazaoMaxSistemaLMin: 16, areaHa: 10 });
    expect(r.ok).toBe(false);
  });
});

describe('T6 calda de tanque', () => {
  it('2000 L, Q=100, 85 ha, 0,5 L/ha: 5 cargas, última de 500 L', () => {
    const r = tankMixPlan({ volumeTanqueL: 2000, volumeUtilPct: 100, taxaLHa: 100, areaHa: 85, produtos: [{ id: 'p1', nome: 'P1', dose: 0.5, unit: 'L/ha', formulacao: '' }] });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const v = r.value;
    expect(v.areaPorTanqueHa).toBeCloseTo(20, 2);
    expect(v.caldaTotalL).toBeCloseTo(8500, 1);
    expect(v.totalCargas).toBe(5);
    expect(v.ultimaCargaL).toBeCloseTo(500, 1);
    expect(v.areaUltimaHa).toBeCloseTo(5, 2);
    expect(v.produtos[0]!.porTanqueCheio).toBeCloseTo(10, 2);
    expect(v.produtos[0]!.naUltimaCarga).toBeCloseTo(2.5, 2);
    expect(v.produtos[0]!.total).toBeCloseTo(42.5, 2);
    expect(v.produtos[0]!.concentracaoPct).toBeCloseTo(0.5, 2);
  });
  it('sólido (kg/ha) não desconta água', () => {
    const r = tankMixPlan({ volumeTanqueL: 2000, volumeUtilPct: 100, taxaLHa: 100, areaHa: 150, produtos: [{ id: 's', nome: 'S', dose: 2.5, unit: 'kg/ha', formulacao: '' }] });
    expect(r.ok && r.value.aguaTotalL).toBeCloseTo(15000, 6);
    expect(r.ok && r.value.produtos[0]!.total).toBeCloseTo(375, 6);
  });
});

describe('T9 geometria de altura', () => {
  it('110° e 80° com e=0,50 m', () => {
    const g110 = boomHeightGeometry({ height_m: 0.3, spacing_m: 0.5, fanAngle_deg: 110 });
    expect(g110.ok).toBe(true);
    if (!g110.ok) return;
    expect(g110.value.hMinM).toBeCloseTo(0.35, 2);
    expect(g110.value.hRecM).toBeCloseTo(0.5, 2);
    expect(g110.value.wM).toBeCloseTo(0.86, 2);
    expect(g110.value.recobrimentoR).toBeCloseTo(1.71, 2);
    const g80 = boomHeightGeometry({ height_m: 0.75, spacing_m: 0.5, fanAngle_deg: 80 });
    expect(g80.ok && g80.value.hMinM).toBeCloseTo(0.6, 2);
    expect(g80.ok && g80.value.hRecM).toBeCloseTo(0.75, 2);
  });
  it('ângulo inválido falha', () => {
    expect(boomHeightGeometry({ height_m: 0.5, spacing_m: 0.5, fanAngle_deg: 0 }).ok).toBe(false);
  });
});

describe('T10 conversões', () => {
  it('bar, psi, m/s e mL/min', () => {
    expect(pressureBar_to_kPa(3)).toBeCloseTo(300, 1);
    expect(pressureBar_to_psi(3)).toBeCloseTo(43.51, 2);
    expect(pressurePsi_to_bar(40)).toBeCloseTo(2.76, 2);
    expect(speedMs_to_kmh(6)).toBeCloseTo(21.6, 1);
    expect(flowLmin_to_mLmin(0.8)).toBeCloseTo(800, 1);
    expect(minutesToMinSec(10.58)).toEqual({ min: 10, sec: 35 });
    expect(minutesToMinSec(2.9999)).toEqual({ min: 3, sec: 0 });
  });
});

describe('T11 mapa de simulação', () => {
  const base = { larguraBarraM: 24, espacamentoBicosM: 0.5, alturaBarraM: 0.5, anguloLequeGraus: 110, larguraPassadaM: 24, sobreposicaoPassadasPct: 0 } as const;
  it('uniforme: grade <= 0,05 m, CV 0 e média 100%', () => {
    const r = spraySimulationMap({ ...base, perfil: 'uniforme', erroGuiagemM: 0 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.valid).toBe(true);
    expect(r.value.dxStepM).toBeLessThanOrEqual(0.05);
    expect(r.value.cvPct).toBeCloseTo(0, 6);
    expect(r.value.meanPct).toBeCloseTo(100, 4);
    expect(r.value.passes.map((p) => p.direction)).toEqual(['up', 'down', 'up', 'down']);
  });
  it('trapezoidal com erro de guiagem 0,30 m abre CV e extremos', () => {
    const r = spraySimulationMap({ ...base, perfil: 'trapezoidal', erroGuiagemM: 0.3 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.meanPct).toBeCloseTo(100, 4);
    expect(r.value.cvPct).toBeGreaterThan(5);
    expect(r.value.minPct).toBeLessThan(80);
    expect(r.value.maxPct).toBeGreaterThan(140);
    expect(Math.abs(r.value.totalCvPct - r.value.cvPct)).toBeGreaterThan(0.1);
  });
  it('entrada fora do domínio devolve valid=false', () => {
    const r = spraySimulationMap({ ...base, larguraBarraM: 0, perfil: 'uniforme' });
    expect(r.ok && r.value.valid).toBe(false);
  });
});

describe('T12 folga mínima real do pneu (melhor deslocamento lateral)', () => {
  const casos: [string, number, number, number, number, boolean][] = [
    // bitola, linha, pneu, folga mínima em cm, risco de esmagamento
    ['2,70 / 0,90 / 0,38', 2.7, 0.9, 0.38, 26.0, false],
    ['2,80 / 0,90 / 0,38', 2.8, 0.9, 0.38, 21.0, false],
    ['3,20 / 0,90 / 0,38', 3.2, 0.9, 0.38, 6.0, false],
    ['3,20 / 0,90 / 0,42', 3.2, 0.9, 0.42, 4.0, false],
    ['2,80 / 0,45 / 0,38 (sobreposição 1,5 cm)', 2.8, 0.45, 0.38, -1.5, true],
    ['3,20 / 0,45 / 0,38', 3.2, 0.45, 0.38, 1.0, false],
  ];
  it.each(casos)('%s', (_n, track, row, tireW, cm, risco) => {
    const r = tire(track, row, tireW);
    expect(r.actualMinClearanceCm).toBeCloseTo(cm, 1);
    expect(r.leftMinClearanceCm).toBeCloseTo(cm, 1);
    expect(r.rightMinClearanceCm).toBeCloseTo(cm, 1);
    expect(r.hasCrushingRisk).toBe(risco);
    expect(r.overlapCm).toBeCloseTo(cm < 0 ? -cm : 0, 1);
  });
  it('bitola múltipla do espaçamento fica centrada; a hipótese é só código (sem texto)', () => {
    const r = tire(2.7, 0.9, 0.38);
    expect(r.tracksMultipleOfSpacing).toBe(true);
    expect(r.centeredSideClearanceCm).toBeCloseTo(26, 1);
    expect(tire(2.8, 0.9, 0.38).tracksMultipleOfSpacing).toBe(false);
    expect(tire(2.8, 0.45, 0.38).overlappedRows.length).toBeGreaterThan(0);
    expect(tire(3.2, 0.45, 0.38).overlappedRows).toHaveLength(0);
  });
  it('valor não finito falha', () => {
    expect(tireRowClearance({ trackWidthM: NaN, rowSpacingM: 0.9, tireWidthM: 0.38 }).ok).toBe(false);
  });
});

describe('operação (simulação): operationPlan com totalSpray_L', () => {
  it('100 ha, 150 L/ha, tanque 2000 L: calda total 15000 L', () => {
    const r = operationPlan({ area_ha: 100, fieldCapacity_ha_h: 13.44, rate_L_ha: 150, tankCapacity_L: 2000, refillTime_min: 20, efficiencyIncludesRefill: false });
    expect(r.ok && r.value.totalSpray_L).toBeCloseTo(15000, 8);
    expect(r.ok && r.value.loadCount).toBe(8);
  });
});

describe('Delta T: método único psicrométrico (FAO-56 com pressão por altitude)', () => {
  it('T7 a 0 m: T=32, UR=45% (antes Stull: Tw 23,07 e ΔT 8,93)', () => {
    const tw = wetBulbPsychrometric_C(32, 45, 0);
    expect(tw).toBeCloseTo(22.7317, 3);
    expect(deltaTemperature_C(32, tw)).toBeCloseTo(9.2683, 3);
  });
  it('GT-08 a 1000 m: T=26, UR=58% (antes Magnus: P 89,87, Tw 19,85 e ΔT 6,15)', () => {
    expect(atmosphericPressure_kPa(1000)).toBeCloseTo(90.0468, 3);
    const tw = wetBulbPsychrometric_C(26, 58, 1000);
    expect(tw).toBeCloseTo(19.8561, 3);
    expect(deltaTemperature_C(26, tw)).toBeCloseTo(6.1439, 3);
  });
  it('o Result e o núcleo sem validação concordam; RH 100% só passa pelo núcleo sem validação', () => {
    const ok = wetBulbPsychrometric({ temp_C: 26, rh_pct: 58, altitude_m: 1000 });
    expect(ok.ok && ok.value.wetBulb_C).toBeCloseTo(wetBulbPsychrometric_C(26, 58, 1000), 12);
    expect(wetBulbPsychrometric({ temp_C: 26, rh_pct: 100, altitude_m: 0 }).ok).toBe(false);
    expect(wetBulbPsychrometric_C(26, 100, 0)).toBeCloseTo(26, 4);
  });
  it('Stull fica só como conferência: difere do método único', () => {
    const s = wetBulbStull({ temp_C: 32, rh_pct: 45 });
    expect(s.ok && s.value.wetBulb_C).toBeCloseTo(23.0709, 3);
  });
});

describe('contas dos diagnósticos de papel', () => {
  it('limite de queda local, alternâncias, gradiente lateral e bordas x centro', () => {
    const lim = localDropThreshold({ meanDensity_per_cm2: 45, drop_pct: 30 });
    expect(lim.factor).toBeCloseTo(0.7, 12);
    expect(lim.threshold_per_cm2).toBeCloseTo(31.5, 10);
    expect(neighbourAlternations([10, 30, 10, 30, 10])).toBe(3);
    expect(neighbourAlternations([10, 11, 12, 13, 14])).toBe(0);
    const pts = [0, 1, 2, 3].map((x) => ({ x_m: x, density_per_cm2: 100 - 10 * x }));
    expect(lateralGradient_pct(pts, 85)).toBeCloseTo((30 / 85) * 100, 8);
    expect(lateralGradient_pct(pts.map((p) => ({ ...p, x_m: 1 })), 85)).toBeNull();
    const ev = edgeVsCenter([20, 40, 40, 20]);
    expect(ev?.edgeToCenter_pct).toBeCloseTo(50, 10);
    expect(edgeVsCenter([1, 2, 3])).toBeNull();
    expect(nearestPressureIndex([2, 3, 4], 3.4)).toBe(1);
    expect(nearestPressureIndex([], 3)).toBe(-1);
  });
});
