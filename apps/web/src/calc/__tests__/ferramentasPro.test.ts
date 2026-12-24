import { describe, expect, it } from 'vitest';
import { avaliarTransecto, custoErroTaxa, simularPwm } from '../ferramentasPro';

// As fórmulas estão em packages/core/tests/motor-unico.test.ts; aqui, o adaptador da tela.
describe('ferramentas pro (adaptador)', () => {
  it('PWM 50% metade vazão', () => expect(simularPwm(1.2, 50, 10)?.qMediaLMin).toBeCloseTo(0.6));
  it('custo erro +10%', () => expect(custoErroTaxa(100, 110, 50, 200)?.custoExtraTotal).toBeCloseTo(1000));
  it('custo com taxa alvo 0 bloqueia (null), sem número', () => expect(custoErroTaxa(0, 110, 50, 200)).toBeNull());
  it('PWM com vazão negativa bloqueia (null)', () => expect(simularPwm(-1, 50, 10)).toBeNull());
  it('transecto CV', () => {
    const r = avaliarTransecto([{ distanciaM: -2, deposicao: 90 }, { distanciaM: 0, deposicao: 100 }, { distanciaM: 2, deposicao: 110 }, { distanciaM: 5, deposicao: 10 }], 6);
    expect(r.n).toBe(3);
    expect(r.media).toBe(100);
    expect(r.cvPct).toBeCloseTo(10);
  });
  it('transecto com menos de 2 pontos não inventa CV (null, a tela mostra "sem dados suficientes")', () => {
    const r = avaliarTransecto([{ distanciaM: 0, deposicao: 100 }], 6);
    expect(r.n).toBe(1);
    expect(r.cvPct).toBeNull();
    const vazio = avaliarTransecto([], 6);
    expect(vazio.media).toBeNull();
    expect(vazio.minimo).toBeNull();
  });
});
