/**
 * Ida e volta, monotonicidade, regra do mais restritivo e pureza do núcleo.
 * Sem dependência extra: gerador pseudoaleatório determinístico (LCG) com semente fixa.
 */
import { describe, expect, it } from 'vitest';
import * as core from '../src/index';
import type { Result } from '../src/index';

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const between = (r: () => number, a: number, b: number): number => a + (b - a) * r();
const val = <T>(res: Result<T>): T => {
  if (!res.ok) throw new Error(JSON.stringify(res.errors));
  return res.value;
};
const N = 300;

describe('units: ida e volta', () => {
  const r = rng(1);
  const pairs: [string, (x: number) => number, (x: number) => number][] = [
    ['L/min↔mL/s', core.flowLmin_to_mLs, core.flowmLs_to_Lmin],
    ['km/h↔m/s', core.speedKmh_to_ms, core.speedMs_to_kmh],
    ['bar↔kPa', core.pressureBar_to_kPa, core.pressureKPa_to_bar],
    ['bar↔psi', core.pressureBar_to_psi, core.pressurePsi_to_bar],
    ['kPa↔psi', core.pressureKPa_to_psi, core.pressurePsi_to_kPa],
    ['ha↔m²', core.areaHa_to_m2, core.areaM2_to_ha],
    ['m↔cm', core.lengthM_to_cm, core.lengthCm_to_m],
    ['mL↔L', core.volumeML_to_L, core.volumeL_to_mL],
  ];
  for (const [name, f, g] of pairs) {
    it(name, () => {
      for (let k = 0; k < N; k++) {
        const x = between(r, 0.001, 1e5);
        expect(Math.abs(g(f(x)) - x) / x).toBeLessThan(1e-12);
      }
    });
  }
  it('valores de referência', () => {
    expect(core.flowLmin_to_mLs(1.2)).toBeCloseTo(20, 12);
    expect(core.speedKmh_to_ms(36)).toBeCloseTo(10, 12);
    expect(core.pressureBar_to_psi(1)).toBeCloseTo(14.5038, 4);
    expect(core.areaHa_to_m2(1)).toBe(10000);
    expect(core.lengthCm_to_m(50)).toBe(0.5);
  });
});

describe('calibração: ida e volta e monotonicidade', () => {
  const r = rng(2);
  it('q → Q → q e inversos V, E', () => {
    for (let k = 0; k < N; k++) {
      const rate_L_ha = between(r, 30, 400);
      const speed_km_h = between(r, 3, 25);
      const spacing_m = between(r, 0.35, 0.75);
      const { flow_L_min } = val(core.nozzleFlowRequired({ rate_L_ha, speed_km_h, spacing_m }));
      expect(val(core.applicationRate({ flow_L_min, speed_km_h, spacing_m })).rate_L_ha).toBeCloseTo(rate_L_ha, 9);
      expect(val(core.speedForRate({ flow_L_min, rate_L_ha, spacing_m })).speed_km_h).toBeCloseTo(speed_km_h, 9);
      expect(val(core.spacingForRate({ flow_L_min, rate_L_ha, speed_km_h })).spacing_m).toBeCloseTo(spacing_m, 9);
    }
  });
  it('Q cresce com q e cai com V', () => {
    for (let k = 0; k < N; k++) {
      const flow = between(r, 0.3, 3);
      const speed = between(r, 3, 20);
      const a = val(core.applicationRate({ flow_L_min: flow, speed_km_h: speed, spacing_m: 0.5 })).rate_L_ha;
      const b = val(core.applicationRate({ flow_L_min: flow * 1.1, speed_km_h: speed, spacing_m: 0.5 })).rate_L_ha;
      const c = val(core.applicationRate({ flow_L_min: flow, speed_km_h: speed * 1.1, spacing_m: 0.5 })).rate_L_ha;
      expect(b).toBeGreaterThan(a);
      expect(c).toBeLessThan(a);
    }
  });
  it('passadas divergentes geram aviso', () => {
    const res = core.speedFromStopwatch({ passes: [{ distance_m: 50, time_s: 15 }, { distance_m: 50, time_s: 18 }] });
    expect(res.ok && res.warnings.map((w) => w.code)).toContain('W_PASSES_DIVERGE');
  });
  it('passada curta (< 10 s) gera aviso', () => {
    const res = core.speedFromStopwatch({ passes: [{ distance_m: 50, time_s: 8 }, { distance_m: 50, time_s: 8 }] });
    expect(res.ok && res.warnings.map((w) => w.code)).toContain('W_SHORT_TIMING');
  });
  it('fora da tolerância', () => {
    const v = val(core.calibrationCheck({ measuredFlow_L_min: 1.14, speed_km_h: 8, spacing_m: 0.5, targetRate_L_ha: 150 }));
    expect(v.status).toBe('OUTSIDE_TOLERANCE');
  });
});

describe('pressão: ida e volta e monotonicidade', () => {
  const r = rng(3);
  it('P2(q2) e q2(P2) são inversas', () => {
    for (let k = 0; k < N; k++) {
      const p1 = between(r, 1, 6);
      const q1 = between(r, 0.4, 3);
      const q2 = between(r, 0.4, 3);
      const { pressure2_bar } = val(core.pressureForFlow({ pressure1_bar: p1, flow1_L_min: q1, flow2_L_min: q2 }));
      if (pressure2_bar > 30 || pressure2_bar < 0.1) continue;
      expect(val(core.flowAtPressure({ pressure1_bar: p1, flow1_L_min: q1, pressure2_bar })).flow2_L_min).toBeCloseTo(q2, 9);
    }
  });
  it('vazão nominal ISO cresce com o código', () => {
    const flows = core.ISO_CODES.map((code) => val(core.isoNominalFlow({ isoCode: code })).flow_L_min);
    for (let k = 1; k < flows.length; k++) expect(flows[k]).toBeGreaterThan(flows[k - 1] as number);
  });
  it('fator do código ≈ 3,95 L/min a 3 bar', () => {
    expect(core.ISO_CODE_TO_L_MIN_AT_3BAR).toBeGreaterThan(3.94);
    expect(core.ISO_CODE_TO_L_MIN_AT_3BAR).toBeLessThan(3.96);
  });
  it('faixa informada restringe a escolha', () => {
    const v = val(core.selectIsoCode({ requiredFlow_L_min: 1.5, codes: ['03', '05'], range: { min_bar: 1.5, max_bar: 4 } }));
    expect(v.selected.isoCode).toBe('05');
  });
});

describe('calda: propriedades', () => {
  const r = rng(4);
  it('soma das cargas = calda total e produto total = dose × área', () => {
    for (let k = 0; k < N; k++) {
      const area_ha = between(r, 1, 500);
      const rate_L_ha = between(r, 50, 300);
      const tankCapacity_L = between(r, 200, 4000);
      const dose = between(r, 0.1, 5);
      const v = val(core.mixPlan({ area_ha, rate_L_ha, tankCapacity_L, products: [{ id: 'A', kind: 'PER_AREA_L_HA', dose }] }));
      const sum = ((v.loadCount as number) - 1) * tankCapacity_L + (v.lastLoad?.load_L as number);
      expect(sum).toBeCloseTo(v.totalSpray_L as number, 6);
      expect(v.lastLoad?.load_L).toBeGreaterThan(0);
      expect(v.lastLoad?.load_L as number).toBeLessThanOrEqual(tankCapacity_L * (1 + 1e-9));
      expect(v.totals?.[0]?.amount).toBeCloseTo(dose * area_ha, 6);
    }
  });
  it('produto por área cai quando Q sobe (mesma carga)', () => {
    const a = val(core.mixPlan({ rate_L_ha: 100, tankCapacity_L: 2000, products: [{ id: 'A', kind: 'PER_AREA_L_HA', dose: 2 }] }));
    const b = val(core.mixPlan({ rate_L_ha: 200, tankCapacity_L: 2000, products: [{ id: 'A', kind: 'PER_AREA_L_HA', dose: 2 }] }));
    expect(b.fullTank.products[0]?.amount).toBeLessThan(a.fullTank.products[0]?.amount as number);
  });
});

describe('clima: monotonicidade e regra do mais restritivo', () => {
  it('ΔT cai com UR e sobe com altitude', () => {
    let prev = Infinity;
    for (let rh = 10; rh <= 95; rh += 5) {
      const dt = val(core.wetBulbPsychrometric({ temp_C: 28, rh_pct: rh, altitude_m: 0 })).deltaT_C;
      expect(dt).toBeLessThan(prev);
      prev = dt;
    }
    const z0 = val(core.wetBulbPsychrometric({ temp_C: 28, rh_pct: 50, altitude_m: 0 })).deltaT_C;
    const z1 = val(core.wetBulbPsychrometric({ temp_C: 28, rh_pct: 50, altitude_m: 1200 })).deltaT_C;
    expect(z1).toBeGreaterThan(z0);
  });

  const base = { temp_C: 26, rh_pct: 58, wind_km_h: 6.5, altitude_m: 0 };

  it('exemplo da tela: dentro dos limites provisórios, com aviso de limite provisório', () => {
    const res = core.evaluateClimate({ ...base, limitSets: [core.DEFAULT_CLIMATE_LIMITS_PROVISIONAL] });
    if (!res.ok) throw new Error('falhou');
    expect(res.value.status).toBe('WITHIN_LIMITS');
    expect(res.value.deltaT_C).toBeCloseTo(5.93, 1);
    expect(res.warnings.map((w) => w.code)).toContain('W_PROVISIONAL_DEFAULT_LIMIT_GOVERNS');
  });
  it('bula mais restritiva prevalece e é identificada como fonte', () => {
    const v = val(core.evaluateClimate({ ...base, limitSets: [core.DEFAULT_CLIMATE_LIMITS_PROVISIONAL, { source: 'LABEL', windMax_km_h: 5 }] }));
    expect(v.status).toBe('OUTSIDE_LIMITS');
    expect(v.violations).toEqual([{ parameter: 'WIND_MAX_KM_H', observed: 6.5, limit: 5, source: 'LABEL' }]);
  });
  it('limite mais permissivo de outra fonte nunca afrouxa', () => {
    const v = val(core.evaluateClimate({ ...base, wind_km_h: 12, limitSets: [core.DEFAULT_CLIMATE_LIMITS_PROVISIONAL, { source: 'USER', windMax_km_h: 15 }] }));
    expect(v.status).toBe('OUTSIDE_LIMITS');
    expect(v.effectiveLimits.find((l) => l.parameter === 'WIND_MAX_KM_H')).toEqual({ parameter: 'WIND_MAX_KM_H', value: 10, source: 'DEFAULT_PROVISIONAL' });
  });
  it('mais restritivo: propriedade com limites aleatórios', () => {
    const r = rng(5);
    for (let k = 0; k < N; k++) {
      const sets: core.LimitSet[] = [
        { source: 'LABEL', windMax_km_h: between(r, 5, 20), rhMin_pct: between(r, 30, 70) },
        { source: 'USER', windMax_km_h: between(r, 5, 20), rhMin_pct: between(r, 30, 70) },
      ];
      const eff = core.mostRestrictiveLimits(sets);
      const wmax = eff.find((l) => l.parameter === 'WIND_MAX_KM_H')?.value;
      const rmin = eff.find((l) => l.parameter === 'RH_MIN_PCT')?.value;
      expect(wmax).toBe(Math.min(...sets.map((s) => s.windMax_km_h as number)));
      expect(rmin).toBe(Math.max(...sets.map((s) => s.rhMin_pct as number)));
    }
  });
  it('calmaria abaixo do mínimo fica fora dos limites', () => {
    const v = val(core.evaluateClimate({ ...base, wind_km_h: 0, limitSets: [core.DEFAULT_CLIMATE_LIMITS_PROVISIONAL] }));
    expect(v.status).toBe('OUTSIDE_LIMITS');
  });
  it('sem limites informados não há status', () => {
    const res = core.evaluateClimate({ ...base, limitSets: [] });
    expect(res.ok).toBe(false);
  });
});

describe('capacidade: drone reutiliza a mesma fórmula', () => {
  it('faixa de 7 m a 18 km/h, 60%', () => {
    expect(val(core.fieldCapacity({ speed_km_h: 18, workingWidth_m: 7, efficiency_pct: 60 })).capacity_ha_h).toBeCloseTo(7.56, 9);
  });
});

describe('apresentação', () => {
  it('roundTo e hoursToHM', () => {
    expect(core.roundTo(1.005, 2)).toBe(1.01);
    expect(core.roundTo(-2.345, 2)).toBe(-2.35);
    expect(core.roundSignificant(149.73, 3)).toBe(150);
    expect(core.hoursToHM(9.7738)).toEqual({ h: 9, min: 46 });
  });
});

describe('pureza e segurança do núcleo', () => {
  const sources = (import.meta as unknown as { glob: (p: string, o: object) => Record<string, string> }).glob('../src/*.ts', {
    query: '?raw',
    import: 'default',
    eager: true,
  });
  const all = Object.entries(sources);

  it('lê todos os módulos', () => {
    expect(all.length).toBeGreaterThanOrEqual(12);
  });
  it('sem DOM, armazenamento, rede ou React', () => {
    const forbidden = /\b(window|document|localStorage|sessionStorage|fetch|XMLHttpRequest|WebSocket|navigator|react)\b|from ['"](?!\.\/)/;
    for (const [file, text] of all) {
      const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(forbidden.test(code), file).toBe(false);
    }
  });
  it('sem linguagem de autorização ou recomendação', () => {
    const forbidden = /ideal|liberad|apto|pode aplicar|trocar bico|recomend|approved|safe to spray|replace nozzle/i;
    for (const [file, text] of all) {
      const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(forbidden.test(code), file).toBe(false);
    }
  });
  it('package.json sem dependências de runtime', async () => {
    const pkg = (await import('../package.json')).default as { dependencies?: object; devDependencies: object };
    expect(pkg.dependencies).toBeUndefined();
    expect(Object.keys(pkg.devDependencies).sort()).toEqual(['typescript', 'vitest']);
  });
});
