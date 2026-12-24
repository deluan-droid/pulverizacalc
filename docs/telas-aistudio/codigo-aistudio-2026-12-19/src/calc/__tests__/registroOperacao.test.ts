import { describe, expect, it } from 'vitest';
import { avaliarLimitesBula } from '../registroOperacao';
describe('limites da bula informados pelo usuário', () => {
  it('aponta somente limites excedidos, sem recomendar aplicação', () => {
    expect(avaliarLimitesBula({ventoKmh:12,temperaturaC:31,umidadePct:45,deltaT:9},{ventoMaxKmh:10,temperaturaMaxC:30,umidadeMinPct:50,deltaTMax:8})).toHaveLength(4);
    expect(avaliarLimitesBula({ventoKmh:5,temperaturaC:25,umidadePct:60,deltaT:5},{ventoMaxKmh:10})).toEqual([]);
  });
});
