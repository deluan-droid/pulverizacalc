/** Casos dourados pela camada da tela (estado → motor), sem renderizar. */
import { describe, expect, it } from 'vitest';
import { calcular } from '../calc/calculos';
import { estadoExemplo, estadoVazio } from '../estado/exemplos';
import type { Estado } from '../estado/tipos';

type Patch = { [S in keyof Estado]?: Partial<Estado[S]> };
function com(p: Patch): Estado {
  const e = estadoExemplo();
  const out: Record<string, unknown> = { ...e };
  for (const [k, v] of Object.entries(p)) out[k] = { ...(e as unknown as Record<string, object>)[k], ...v };
  return out as unknown as Estado;
}
const perto = (x: number | undefined | null, alvo: number, tol: number) => {
  expect(x).toBeTypeOf('number');
  expect(Math.abs((x as number) - alvo)).toBeLessThanOrEqual(tol);
};

describe('calibração', () => {
  it.each([
    ['150', '12', '0,50', 1.5],
    ['100', '18', '0,50', 1.5],
    ['200', '6', '0,35', 0.7],
  ])('Q%s V%s E%s → q', (taxaAlvo, velocidade, espacamento, q) => {
    perto(calcular(com({ calibracao: { taxaAlvo, velocidade, espacamento } })).calibracao.regular.valor?.flow_L_min, q, 0.0005);
  });
  it('q1,04 V8 E0,50 alvo 150 → Q156,0 e +4,0%', () => {
    const r = calcular(com({ calibracao: { vazaoMedida: '1,04', velocidade: '8', espacamento: '0,5' } })).calibracao.conferencia.valor;
    perto(r?.rate_L_ha, 156, 0.005);
    perto(r?.deviation_pct, 4, 0.005);
  });
  it('cronômetro 50 m/15 s → 12,0 km/h', () => perto(calcular(estadoExemplo()).calibracao.cronometro.valor?.speed_km_h, 12, 0.005));
  it('autonomia 2000/150 a 13,44 ha/h → 13,33 ha e 59,5 min', () => {
    const r = calcular(estadoExemplo()).calibracao.autonomia.valor;
    perto(r?.area_ha, 13.333, 0.001);
    perto(r?.time_min, 59.52, 0.01);
  });
  it('espaçamento 50 (cm no campo em m) bloqueia com mensagem de centímetros no campo', () => {
    const s = calcular(com({ calibracao: { espacamento: '50' } })).calibracao.regular;
    expect(s.estado).toBe('erro');
    expect(s.errosCampo['cal-esp']).toMatch(/centímetros/);
  });
});

describe('bicos e pressão', () => {
  it('750/780/690 mL em 30 s → média 1,48 e CV 6,19%', () => {
    const r = calcular(estadoExemplo()).bicos.coleta.valor;
    perto(r?.mean_L_min, 1.48, 0.0005);
    perto(r?.cv_pct, 6.19, 0.005);
  });
  it('4 × 1,70 vs nominal 1,50 → desgaste +13,3%', () => {
    const r = calcular(com({ bicos: { volumes: ['850', '850', '850', '850'], nominal: '1,50' } })).bicos.coleta.valor;
    perto(r?.meanWear_pct, 13.33, 0.01);
  });
  it('1,50/1,52/0,00 → entupida, média 1,51', () => {
    const r = calcular(com({ bicos: { volumes: ['750', '760', '0'] } })).bicos.coleta.valor;
    expect(r?.cloggedCount).toBe(1);
    perto(r?.mean_L_min, 1.51, 0.0005);
  });
  it('3 bar 1,20→1,50 L/min = 4,69 bar com aviso ΔP>20%', () => {
    const s = calcular(estadoExemplo()).bicos.pressao;
    perto(s.valor?.pressure2_bar, 4.6875, 0.005);
    expect(s.avisos.join(' ')).toMatch(/±20%/);
  });
  it('1,50 com nominal de catálogo 1,58 (04) → 2,70 bar; 1,18 (03) → 4,85 bar (exato 4,848)', () => {
    perto(calcular(com({ bicos: { q1: '1,58' } })).bicos.pressao.valor?.pressure2_bar, 2.7, 0.01);
    perto(calcular(com({ bicos: { q1: '1,18' } })).bicos.pressao.valor?.pressure2_bar, 4.848, 0.002);
  });
  it('código ISO aproximado para 1,50 L/min → 04', () => expect(calcular(estadoExemplo()).bicos.iso.valor?.selected.isoCode).toBe('04'));
});

describe('calda', () => {
  it('100 ha Q150 dose 2,5 tanque 2000', () => {
    const r = calcular(estadoExemplo()).calda.valor;
    perto(r?.totalSpray_L, 15000, 1e-6);
    perto(r?.totals?.[0]?.amount, 250, 1e-6);
    expect(r?.loadCount).toBe(8);
    perto(r?.fullTank.products[0]?.amount, 33.333, 0.001);
    perto(r?.fullTank.water_L, 1966.667, 0.001);
    perto(r?.lastLoad?.load_L, 1000, 1e-6);
    perto(r?.lastLoad?.products[0]?.amount, 16.667, 0.001);
  });
  it('80 ha múltiplo exato → última carga 2000 L', () => perto(calcular(com({ calda: { area: '80' } })).calda.valor?.lastLoad?.load_L, 2000, 1e-6));
  it('150 mL/100 L em 2000 L → 3,00 L; sólido não subtrai água', () => {
    const r = calcular(
      com({
        calda: {
          produtos: [
            { id: 'a', nome: 'Adj', tipo: 'CONCENTRATION_ML_PER_100L', dose: '150' },
            { id: 's', nome: 'Pó', tipo: 'PER_AREA_KG_HA', dose: '1' },
          ],
        },
      }),
    ).calda;
    perto(r.valor?.fullTank.products[0]?.amount, 3, 1e-9);
    perto(r.valor?.fullTank.water_L, 1997, 1e-9);
    expect(r.avisos.join(' ')).toMatch(/sólido/);
  });
});

describe('clima', () => {
  it.each([
    ['25', '50', '0', 7.04],
    ['25', '50', '1000', 7.32],
    ['30', '40', '0', 9.85],
    ['30', '40', '1000', 10.21],
    ['35', '25', '0', 14.63],
    ['35', '25', '1000', 15.17],
  ])('T%s UR%s alt%s → ΔT', (temp, ur, altitude, dt) => perto(calcular(com({ clima: { temp, ur, altitude } })).clima.avaliacao.valor?.deltaT_C, dt, 0.1));
  it('Stull 32/40 → 9,92', () => perto(calcular(com({ clima: { temp: '32', ur: '40' } })).clima.stull.valor?.deltaT_C, 9.92, 0.01));
  it('regra do mais restritivo: bula 8 km/h governa sobre o padrão 10', () => {
    const l = calcular(estadoExemplo()).clima.avaliacao.valor?.effectiveLimits.find((x) => x.parameter === 'WIND_MAX_KM_H');
    expect(l).toMatchObject({ value: 8, source: 'LABEL' });
  });
});

describe('cobertura', () => {
  it('Q100 d200 → 238,7; Q150 d300 → 106,1', () => {
    perto(calcular(com({ cobertura: { origemQ: 'manual', taxaManual: '100', diametro: '200' } })).cobertura.valor?.density_per_cm2, 238.7, 0.05);
    perto(calcular(estadoExemplo()).cobertura.valor?.density_per_cm2, 106.1, 0.05);
  });
});

describe('simulação', () => {
  it('Ce 8·24·70% = 13,44; 100 ha → 7,440 h; +7×20 min → 9,774 h; 2 jornadas', () => {
    const k = calcular(estadoExemplo()).simulacao;
    perto(k.capacidade.valor?.capacity_ha_h, 13.44, 0.0005);
    perto(k.plano.valor?.sprayTime_h, 7.44, 0.0005);
    expect(k.plano.valor?.refillCount).toBe(7);
    perto(k.plano.valor?.total_h, 9.774, 0.001);
    expect(k.plano.valor?.workdays).toBe(2);
  });
  it('eficiência que já inclui abastecimento não soma de novo', () => {
    perto(calcular(com({ simulacao: { eficienciaIncluiAbastecimento: true } })).simulacao.plano.valor?.total_h, 7.44, 0.0005);
  });
  it('sem a resposta da flag, não calcula', () => {
    const p = calcular(com({ simulacao: { eficienciaIncluiAbastecimento: null } })).simulacao.plano;
    expect(p.estado).toBe('vazio');
    expect(p.faltando).toContain('Eficiência inclui abastecimento?');
  });
  it('eficiência 0,70 em % bloqueia e não vira 70%', () => {
    const s = calcular(com({ simulacao: { eficiencia: '0,70' } })).simulacao.capacidade;
    expect(s.valor).toBeNull();
    expect(s.errosCampo['sim-ef']).toMatch(/porcentagem/);
  });
  it('drone reaproveita a fórmula pela largura de faixa', () => {
    perto(calcular(com({ simulacao: { modo: 'drone', larguraManual: '7', velocidade: '18', eficiencia: '60' } })).simulacao.capacidade.valor?.capacity_ha_h, 7.56, 1e-9);
  });
});

describe('estado vazio', () => {
  it('nenhuma saída quebra nem mostra resultado', () => {
    const k = calcular(estadoVazio());
    expect(k.calibracao.regular.estado).toBe('vazio');
    expect(k.calda.estado).toBe('vazio');
    expect(k.calda.pendentes.join(' ')).toMatch(/Q calibrado indisponível/);
    expect(k.calda.errosGerais).toEqual([]);
    expect(k.clima.avaliacao.estado).toBe('vazio');
  });
});
