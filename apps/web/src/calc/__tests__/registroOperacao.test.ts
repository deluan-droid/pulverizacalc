import { describe, expect, it } from 'vitest';
import { avaliarLimitesBula } from '../registroOperacao';
describe('limites da bula informados pelo usuário', () => {
  it('aponta somente limites excedidos, sem recomendar aplicação', () => {
    expect(avaliarLimitesBula({ventoKmh:12,temperaturaC:31,umidadePct:45,deltaT:9},{ventoMaxKmh:10,temperaturaMaxC:30,umidadeMinPct:50,deltaTMax:8})).toHaveLength(4);
    expect(avaliarLimitesBula({ventoKmh:5,temperaturaC:25,umidadePct:60,deltaT:5},{ventoMaxKmh:10})).toEqual([]);
  });
});

import { avaliarRegistro } from '../registroOperacao';
describe('registro de operação: vazio é ausente, não zero', () => {
  it('limite informado sem a condição correspondente bloqueia e nomeia o campo', () => {
    const r = avaliarRegistro({ ventoKmh: null, temperaturaC: 25, umidadePct: 60, deltaT: null }, { ventoMaxKmh: 10, deltaTMax: 8 });
    expect(r).toEqual({ ok: false, faltam: ['ventoKmh', 'deltaT'] });
  });
  it('sem nenhum limite informado nada é avaliado (não diz que está dentro)', () => {
    const r = avaliarRegistro({ ventoKmh: 5, temperaturaC: 25, umidadePct: 60, deltaT: 5 }, {});
    expect(r).toEqual({ ok: true, avisos: [], limitesInformados: 0 });
  });
  it('condição presente e limite excedido gera aviso', () => {
    const r = avaliarRegistro({ ventoKmh: 12, temperaturaC: null, umidadePct: null, deltaT: null }, { ventoMaxKmh: 10 });
    expect(r.ok && r.avisos).toHaveLength(1);
  });
});
