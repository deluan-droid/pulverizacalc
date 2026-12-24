import { describe, expect, it } from 'vitest';
import {
  avaliarClima,
  avaliarRegraR5BicoColeta,
  avaliarRegraR6Altura,
  avaliarRegraR8DroneInviavel,
  avaliarSemaforosPapel,
  calcDesviosBico,
  calcDronePulverizador,
  calcEstatistica,
  calcGeometriaAltura,
  calcTaxa,
  calcVazaoColeta,
  calcVelocidadeReal,
  diagnosticarPapel,
  msToKmh,
} from '..';
import { DEFAULT_LIMIARES } from '../../data/limiares';

describe('PulverizaCalc: casos da especificação (Seção 12) que dependem das regras de semáforo da tela; as fórmulas estão em packages/core/tests', () => {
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

  it('T7 Clima (psicrometria única): T=32 °C, UR=45%, vento 12 km/h, bicoIndAr=não', () => {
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
    // Antes (Stull a 0 m): Tw 23,07 e ΔT 8,93. Agora, método único do motor (FAO-56 com altitude).
    expect(res.wetBulbTemp).toBeCloseTo(22.73, 2);
    expect(res.deltaT).toBeCloseTo(9.27, 2);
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
});
