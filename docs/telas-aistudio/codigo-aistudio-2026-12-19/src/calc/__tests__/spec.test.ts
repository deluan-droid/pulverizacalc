import { describe, expect, it } from 'vitest';
import {
  avaliarClima,
  avaliarRegraR5BicoColeta,
  avaliarRegraR6Altura,
  avaliarRegraR8DroneInviavel,
  avaliarSemaforosPapel,
  barToKpa,
  barToPsi,
  calcCaldaTanque,
  calcCapacidadeTeorica,
  calcDesviosBico,
  calcDronePulverizador,
  calcEstatistica,
  calcGeometriaAltura,
  calcLarguraBarra,
  calcPressaoNecessaria,
  calcSimulacaoMapa,
  calcTaxa,
  calcVazaoBico,
  calcVazaoColeta,
  calcVazaoPorPressao,
  calcVazaoTotal,
  calcVelocidadeReal,
  calcVolumeEsperadoColeta,
  diagnosticarPapel,
  lMinToMlMin,
  msToKmh,
  psiToBar,
  calcTireRowClearance,
} from '..';
import { DEFAULT_LIMIARES } from '../../data/limiares';

describe('PulverizaCalc — Casos de Teste da Especificação (Seção 12)', () => {
  it('T1 Barra: Q=120 L/ha, v=12 km/h, e=0,50 m, n=36', () => {
    const q = calcVazaoBico(120, 12, 0.5);
    const L = calcLarguraBarra(36, 0.5);
    const qTot = calcVazaoTotal(36, q);
    const vesp = calcVolumeEsperadoColeta(q, 30);
    const C = calcCapacidadeTeorica(12, L, 100);
    const pNec = calcPressaoNecessaria(1.2, 3.0, q);

    expect(q).toBeCloseTo(1.2, 2);
    expect(L).toBeCloseTo(18.0, 1);
    expect(qTot).toBeCloseTo(43.2, 1);
    expect(vesp).toBeCloseTo(600, 1);
    expect(C).toBeCloseTo(21.6, 1);
    expect(pNec).toBeCloseTo(3.0, 2);
  });

  it('T2 Velocidade + coleta: 50 m em 15,0 s + 8 bicos em 30 s', () => {
    const { speedKmh } = calcVelocidadeReal(50, [15]);
    expect(speedKmh).toBeCloseTo(12.0, 1);

    const mls = [590, 605, 598, 612, 600, 585, 670, 595];
    const flows = mls.map((ml) => calcVazaoColeta(ml, 30));
    const qMed = flows.reduce((a, b) => a + b, 0) / flows.length;
    expect(qMed).toBeCloseTo(1.214, 2);

    const d7 = calcDesviosBico(flows[6], 1.2, qMed);
    expect(d7.dNomPct).toBeCloseTo(11.67, 1);
    expect(d7.dMedPct).toBeCloseTo(10.4, 1);
    expect(avaliarRegraR5BicoColeta(7, d7.dNomPct, DEFAULT_LIMIARES).nivel).toBe('vermelho');

    const qReal = calcTaxa(qMed, speedKmh, 0.5);
    expect(qReal).toBeCloseTo(121.4, 1);
  });

  it('T3 Troca de pressão: bico 02 (0,80 L/min @ 3 bar)', () => {
    expect(calcVazaoPorPressao(0.8, 3, 2)).toBeCloseTo(0.65, 2);
    expect(calcVazaoPorPressao(0.8, 3, 4)).toBeCloseTo(0.92, 2);
    const p = calcPressaoNecessaria(0.8, 3, 0.9);
    expect(p).toBeCloseTo(3.8, 2);
    expect(barToPsi(p)).toBeCloseTo(55.07, 1);
    expect(barToKpa(p)).toBeCloseTo(380, 0);
  });

  it('T4 Papel: 45, 52, 38, 60, 30 gotas/cm²; fungicida sistêmico', () => {
    const dens = [45, 52, 38, 60, 30];
    const st = calcEstatistica(dens);
    expect(st.mean).toBeCloseTo(45.0, 1);
    expect(st.stdDev).toBeCloseTo(11.7, 2);
    expect(st.cvPct).toBeCloseTo(26.0, 1);
    expect(st.min).toBe(30);
    expect(st.max).toBe(60);
    expect(st.amplitude).toBe(30);

    const sem = avaliarSemaforosPapel({
      tipoProduto: 'fungicidaSist',
      densityMean: st.mean,
      coverageMean: 12,
      densityCvPct: st.cvPct,
      sampleCount: dens.length,
      limiares: DEFAULT_LIMIARES,
    });
    expect(sem.densitySemaforo?.nivel).toBe('vermelho');
    expect(sem.cvSemaforo?.nivel).toBe('vermelho');

    const diag = diagnosticarPapel({
      samples: dens.map((d, i) => ({
        id: `c${i + 1}`,
        position: `P${i + 1}`,
        posicaoX: i,
        estrato: 'medio',
        repeticao: 1,
        count: d,
        areaCm2: 1,
        coveragePct: 12,
        densityPerCm2: d,
        stainDiameterMm: null,
        dmvUm: null,
        isControlCard: false,
      })),
      tipoProduto: 'fungicidaSist',
      espacamentoBicosM: 0.5,
      recobrimentoR: 2,
      limiares: DEFAULT_LIMIARES,
    });
    expect(diag.some((d) => d.codigo === 'D1' && d.cartoesAfetados.includes(5))).toBe(true);
  });

  it('T5 Drone: Q=15, L=7, vm=6 m/s, 2 atomizadores, 40 L, 50 ha', () => {
    const res = calcDronePulverizador({
      taxaLHa: 15,
      velocidadeKmh: msToKmh(6),
      faixaM: 7,
      capacidadeTanqueL: 40,
      numAtomizadores: 2,
      vazaoMaxSistemaLMin: 16,
      areaHa: 50,
    });
    expect(res.qTotLMin).toBeCloseTo(3.78, 2);
    expect(res.qaLMin).toBeCloseTo(1.89, 2);
    expect(res.areaPorVooHa).toBeCloseTo(2.67, 2);
    expect(res.tempoPorVooMin).toBeCloseTo(10.58, 2);
    expect(res.numVoos).toBe(19);
    expect(res.capacidadeTeoricaHaH).toBeCloseTo(15.12, 2);
  });

  it('T6 Calda: tanque 2000 L (100%), Q=100, A=85, D=0,5 L/ha', () => {
    const res = calcCaldaTanque({
      volumeTanqueL: 2000,
      volumeUtilPct: 100,
      taxaLHa: 100,
      areaHa: 85,
      produtos: [{ id: 'p1', nome: 'P1', dose: 0.5, unit: 'L/ha', formulacao: '' }],
    });
    expect(res.areaPorTanqueHa).toBeCloseTo(20.0, 2);
    expect(res.caldaTotalL).toBeCloseTo(8500, 1);
    expect(res.totalCargas).toBe(5);
    expect(res.ultimaCargaL).toBeCloseTo(500, 1);
    expect(res.areaUltimaHa).toBeCloseTo(5.0, 2);
    expect(res.produtos[0].porTanqueCheio).toBeCloseTo(10.0, 2);
    expect(res.produtos[0].naUltimaCarga).toBeCloseTo(2.5, 2);
    expect(res.produtos[0].total).toBeCloseTo(42.5, 2);
    expect(res.produtos[0].concentracaoPct).toBeCloseTo(0.5, 2);
  });

  it('T7 Clima Stull: T=32 °C, UR=45%, vento 12 km/h, bicoIndAr=não', () => {
    const res = avaliarClima(
      {
        temperaturaC: 32,
        umidadePct: 45,
        ventoKmh: 12,
        ventoEmDirecaoAreaSensivel: false,
        ceuLimpo: false,
        periodo: 'tarde',
        bicoIndAr: false,
        altitudeM: 0,
      },
      DEFAULT_LIMIARES
    );
    expect(res.wetBulbTemp).toBeCloseTo(23.07, 2);
    expect(res.deltaT).toBeCloseTo(8.9, 1);
    expect(res.parametros.deltaT.nivel).toBe('amarelo');
    expect(res.parametros.temperatura.nivel).toBe('vermelho');
    expect(res.parametros.umidade.nivel).toBe('vermelho');
    expect(res.parametros.vento.nivel).toBe('vermelho');
    expect(res.overallLevel).toBe('vermelho');
  });

  it('T8 Drone inviável: Q=60, L=7, vm=7 m/s, qMax=16 vs qMax=24', () => {
    const res = calcDronePulverizador({
      taxaLHa: 60,
      velocidadeKmh: msToKmh(7),
      faixaM: 7,
      capacidadeTanqueL: 40,
      numAtomizadores: 2,
      vazaoMaxSistemaLMin: 16,
      areaHa: 10,
    });
    expect(res.qTotLMin).toBeCloseTo(17.64, 2);
    expect(res.vmMaxMs).toBeCloseTo(6.35, 2);
    expect(res.vkMaxKmh).toBeCloseTo(22.86, 2);
    expect(
      avaliarRegraR8DroneInviavel({
        qTot: res.qTotLMin,
        qMax: 16,
        vMaxMs: res.vmMaxMs,
        vMaxKmh: res.vkMaxKmh,
      }).nivel
    ).toBe('vermelho');
    expect(
      avaliarRegraR8DroneInviavel({
        qTot: res.qTotLMin,
        qMax: 24,
        vMaxMs: res.vmMaxMs,
        vMaxKmh: res.vkMaxKmh,
      }).nivel
    ).toBe('verde');
  });

  it('T9 Altura: 110° e=0,50 m + 80° e=0,50 m', () => {
    const g110 = calcGeometriaAltura(0.3, 0.5, 110);
    expect(g110.hMinM).toBeCloseTo(0.35, 2);
    expect(g110.hRecM).toBeCloseTo(0.5, 2);
    expect(g110.wM).toBeCloseTo(0.86, 2);
    expect(g110.recobrimentoR).toBeCloseTo(1.71, 2);
    expect(avaliarRegraR6Altura(0.3, g110.hMinM, g110.hRecM, DEFAULT_LIMIARES).nivel).toBe(
      'vermelho'
    );

    const g80 = calcGeometriaAltura(0.75, 0.5, 80);
    expect(g80.hMinM).toBeCloseTo(0.6, 2);
    expect(g80.hRecM).toBeCloseTo(0.75, 2);
  });

  it('T10 Conversões de unidades', () => {
    expect(barToKpa(3)).toBeCloseTo(300, 1);
    expect(barToPsi(3)).toBeCloseTo(43.51, 2);
    expect(psiToBar(40)).toBeCloseTo(2.76, 2);
    expect(msToKmh(6)).toBeCloseTo(21.6, 1);
    expect(lMinToMlMin(0.8)).toBeCloseTo(800, 1);
  });

  it('T11 Mapa de simulação: grade <= 0,05 m, média normalizada 100% e erro de guiagem 0,30 m', () => {
    const uni = calcSimulacaoMapa({
      larguraBarraM: 24,
      espacamentoBicosM: 0.5,
      alturaBarraM: 0.5,
      anguloLequeGraus: 110,
      perfil: 'uniforme',
      larguraPassadaM: 24,
      sobreposicaoPassadasPct: 0,
      erroGuiagemM: 0,
    });
    expect(uni.valid).toBe(true);
    expect(uni.dxStepM).toBeLessThanOrEqual(0.05);
    expect(uni.cvPct).toBeCloseTo(0, 6);
    expect(uni.meanPct).toBeCloseTo(100, 4);
    expect(uni.passes).toHaveLength(4);
    expect(uni.passes.map((p) => p.direction)).toEqual(['up', 'down', 'up', 'down']);

    const guided = calcSimulacaoMapa({
      larguraBarraM: 24,
      espacamentoBicosM: 0.5,
      alturaBarraM: 0.5,
      anguloLequeGraus: 110,
      perfil: 'trapezoidal',
      larguraPassadaM: 24,
      sobreposicaoPassadasPct: 0,
      erroGuiagemM: 0.3,
    });
    expect(guided.valid).toBe(true);
    expect(guided.dxStepM).toBeLessThanOrEqual(0.05);
    expect(guided.meanPct).toBeCloseTo(100, 4);
    expect(guided.cvPct).toBeGreaterThan(5);
    expect(guided.minPct).toBeLessThan(80);
    expect(guided.maxPct).toBeGreaterThan(140);
    expect(guided.totalCvPct).toBeGreaterThan(5);
    expect(Math.abs(guided.totalCvPct - guided.cvPct)).toBeGreaterThan(0.1);
  });

  it('T12 Casos obrigatórios de folga mínima real (melhor deslocamento lateral)', () => {
    // 1) 2.70 / 0.90 / 0.38 -> 26.0 cm (múltiplo: ambas centradas)
    const r1 = calcTireRowClearance({ trackWidthM: 2.70, rowSpacingM: 0.90, tireWidthM: 0.38 });
    expect(r1.actualMinClearanceCm).toBeCloseTo(26.0, 1);
    expect(r1.leftMinClearanceCm).toBeCloseTo(26.0, 1);
    expect(r1.rightMinClearanceCm).toBeCloseTo(26.0, 1);
    expect(r1.centeredSideClearanceCm).toBeCloseTo(26.0, 1);
    expect(r1.tracksMultipleOfSpacing).toBe(true);
    expect(r1.overlapCm).toBe(0);
    expect(r1.hasCrushingRisk).toBe(false);
    expect(r1.hypothesisDeclared).toContain('melhor deslocamento lateral');

    // 2) 2.80 / 0.90 / 0.38 -> 21.0 cm (não múltiplo)
    const r2 = calcTireRowClearance({ trackWidthM: 2.80, rowSpacingM: 0.90, tireWidthM: 0.38 });
    expect(r2.actualMinClearanceCm).toBeCloseTo(21.0, 1);
    expect(r2.leftMinClearanceCm).toBeCloseTo(21.0, 1);
    expect(r2.rightMinClearanceCm).toBeCloseTo(21.0, 1);
    expect(r2.centeredSideClearanceCm).toBeCloseTo(26.0, 1);
    expect(r2.tracksMultipleOfSpacing).toBe(false);
    expect(r2.hasCrushingRisk).toBe(false);

    // 3) 3.20 / 0.90 / 0.38 -> 6.0 cm
    const r3 = calcTireRowClearance({ trackWidthM: 3.20, rowSpacingM: 0.90, tireWidthM: 0.38 });
    expect(r3.actualMinClearanceCm).toBeCloseTo(6.0, 1);
    expect(r3.leftMinClearanceCm).toBeCloseTo(6.0, 1);
    expect(r3.rightMinClearanceCm).toBeCloseTo(6.0, 1);
    expect(r3.hasCrushingRisk).toBe(false);

    // 4) 3.20 / 0.90 / 0.42 -> 4.0 cm
    const r4 = calcTireRowClearance({ trackWidthM: 3.20, rowSpacingM: 0.90, tireWidthM: 0.42 });
    expect(r4.actualMinClearanceCm).toBeCloseTo(4.0, 1);
    expect(r4.leftMinClearanceCm).toBeCloseTo(4.0, 1);
    expect(r4.rightMinClearanceCm).toBeCloseTo(4.0, 1);
    expect(r4.hasCrushingRisk).toBe(false);

    // 5) 2.80 / 0.45 / 0.38 -> sobreposição de 1.5 cm (-1.5 cm)
    const r5 = calcTireRowClearance({ trackWidthM: 2.80, rowSpacingM: 0.45, tireWidthM: 0.38 });
    expect(r5.actualMinClearanceCm).toBeCloseTo(-1.5, 1);
    expect(r5.leftMinClearanceCm).toBeCloseTo(-1.5, 1);
    expect(r5.rightMinClearanceCm).toBeCloseTo(-1.5, 1);
    expect(r5.overlapCm).toBeCloseTo(1.5, 1);
    expect(r5.hasCrushingRisk).toBe(true);
    expect(r5.overlappedRows.length).toBeGreaterThan(0);

    // 6) 3.20 / 0.45 / 0.38 -> 1.0 cm (sem risco, zero sobreposição)
    const r6 = calcTireRowClearance({ trackWidthM: 3.20, rowSpacingM: 0.45, tireWidthM: 0.38 });
    expect(r6.actualMinClearanceCm).toBeCloseTo(1.0, 1);
    expect(r6.leftMinClearanceCm).toBeCloseTo(1.0, 1);
    expect(r6.rightMinClearanceCm).toBeCloseTo(1.0, 1);
    expect(r6.overlapCm).toBe(0);
    expect(r6.hasCrushingRisk).toBe(false);
    expect(r6.overlappedRows).toHaveLength(0);
  });
});
