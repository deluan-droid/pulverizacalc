import { describe, expect, it } from 'vitest';
import { fmt, lerNumero, paraCampo } from '../lib/numero';

describe('lerNumero: vírgula ou ponto decimal', () => {
  it.each([
    ['1,5', 1.5],
    ['1.5', 1.5],
    [' 0,50 ', 0.5],
    ['150', 150],
    [',5', 0.5],
    ['2.000,5', 2000.5],
    ['1.234.567', 1234567],
    ['-3,2', -3.2],
  ])('%s → %d', (t, v) => {
    const l = lerNumero(t);
    expect(l.ok && l.valor).toBe(v);
  });
  it('vazio e inválido não viram NaN', () => {
    expect(lerNumero('')).toEqual({ ok: false, motivo: 'VAZIO' });
    expect(lerNumero('   ')).toEqual({ ok: false, motivo: 'VAZIO' });
    for (const t of ['abc', '1,2,3', '1..2', 'NaN', 'Infinity', '1e999', '12a', '--1']) expect(lerNumero(t)).toEqual({ ok: false, motivo: 'INVALIDO' });
  });
  it('"2.000" vale 2 (ponto decimal) e traz nota para a tela avisar', () => {
    expect(lerNumero('2.000')).toEqual({ ok: true, valor: 2, nota: 'PONTO_COMO_DECIMAL' });
  });
});

describe('fmt: apresentação PT-BR', () => {
  it('vírgula decimal, milhar com ponto, sinal opcional', () => {
    expect(fmt(1.5, 3)).toBe('1,500');
    expect(fmt(15000, 0)).toBe('15.000');
    expect(fmt(4, 1, { sinal: true })).toBe('+4,0');
    expect(fmt(-0.0001, 2)).toBe('0,00');
  });
  it('nunca mostra NaN nem Infinity', () => {
    for (const x of [NaN, Infinity, -Infinity, null, undefined]) expect(fmt(x, 2)).toBe('indisponível');
  });
  it('paraCampo gera texto editável sem milhar', () => {
    expect(paraCampo(11.769, 2)).toBe('11,77');
    expect(paraCampo(2000, 2)).toBe('2000');
  });
});
