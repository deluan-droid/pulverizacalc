/**
 * "Como foi calculado": lê cada conta escrita na tela, refaz a conta com os números que estão nela e
 * compara com o resultado mostrado. Pega fórmula errada, campo trocado e substituição incompleta.
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PassosCalculo } from '../components/PassosCalculo';
import { getFonteById } from '../data/fontes';
import { cloneDefaultLimiares } from '../data/limiares';
import { passosDaTela } from '../relatorio/passos';
import { TELAS_RELATORIO } from '../relatorio/extras';
import { linhasPlanilha, textoCsv } from '../relatorio/planilha';
import type { CalculatorInputs, Language, RegistroHistorico } from '../types/calculator';
import { calculateAll, getEmptyInputs, getInitialExampleInputs, validateInputs } from '../utils/calculations';
import { lerTex, type NoTex } from '../utils/tex';

const numero = (s: string, lang: Language) => Number(lang === 'pt' ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, ''));

/** Valor de uma lista de nós; NaN quando há símbolo sem número. */
function avalia(nos: NoTex[], lang: Language): number {
  const f = nos.filter((x) => x.k !== 'mtext');
  let i = 0;
  const valor = (x: NoTex): number => {
    const g = x.f ?? [];
    if (x.k === 'mn') return numero(x.v!, lang);
    if (x.k === 'mfrac') return valor(g[0]) / valor(g[1]);
    if (x.k === 'msqrt') return Math.sqrt(valor(g[0]));
    if (x.k === 'msup') return valor(g[0]) ** valor(g[1]);
    if (x.k !== 'mrow') return NaN;
    if (g[0]?.v === '⌈') return Math.ceil(valor(g[1]) - 1e-9);
    return g[0]?.v === '(' ? valor(g[1]) : avalia(g, lang);
  };
  const fator = (): number => {
    const x = f[i++];
    if (!x) return NaN;
    if (x.v === '−') return -fator();
    if (x.v === 'tan') return Math.tan((valor(f[i++]) * Math.PI) / 180);
    if (x.v === 'exp') return Math.exp(valor(f[i++]));
    const v = valor(x);
    if (f[i]?.v === '°') i += 1;
    return v;
  };
  const termo = (): number => {
    let v = fator();
    while (f[i]?.v === '·') {
      i += 1;
      v *= fator();
    }
    return v;
  };
  let v = termo();
  while (i < f.length) {
    const op = f[i++].v;
    if (op === '+') v += termo();
    else if (op === '−') v -= termo();
    else return NaN;
  }
  return v;
}

function confere(conta: string, lang: Language): number {
  let feitas = 0;
  for (const linha of conta.split('\n')) {
    expect(linha).not.toMatch(/NaN|undefined|null|Infinity|[\u2013\u2014]/);
    const partes: NoTex[][] = [[]];
    for (const x of lerTex(linha).f!) {
      if (['=', '≈', '⇒'].includes(x.v ?? '')) partes.push([]);
      else partes[partes.length - 1].push(x);
    }
    if (linha.includes('\\Rightarrow')) continue;
    const valores = partes.map((p) => avalia(p, lang)).filter((v) => Number.isFinite(v));
    const visto = linha.replace(/\\u\{[^}]*\}\s*$/, '').match(/[\d.,]*\d$/)?.[0] ?? '';
    const casas = visto.split(lang === 'pt' ? ',' : '.')[1]?.length ?? 0;
    const alvo = valores[valores.length - 1];
    const folga = Math.max((linha.includes('\\approx') ? 0.5 : 1.5) * 10 ** -casas, Math.abs(alvo) * 0.003);
    for (const v of valores.slice(0, -1)) {
      expect(Math.abs(v - alvo), `${linha} => ${v} x ${alvo}`).toBeLessThanOrEqual(folga);
      feitas += 1;
    }
  }
  return feitas;
}

const conta = (inputs: CalculatorInputs, lang: Language) => {
  const limiares = cloneDefaultLimiares();
  return { lang, inputs, limiares, results: calculateAll(inputs, lang, validateInputs(inputs, lang), undefined, limiares) };
};

const variantes: Record<string, (b: CalculatorInputs, dec: (s: string) => string) => Partial<CalculatorInputs>> = {
  exemplo: () => ({}),
  'dirigida e leque 80': (_b, dec) => ({ directedMode: true, nozzlesPerRow: '2', cropRowSpacing: dec('0.75'), fanAngle: '80' }),
  'leque 120, 3 repetições, tanque quebrado': (_b, dec) => ({ fanAngle: '120', timeSecRep2: dec('30.5'), timeSecRep3: '31', area: dec('37.3'), usableTankPct: '90', altitude: '850' }),
  'altitude alta e ar seco': (_b, dec) => ({ temperature: dec('34.6'), humidity: '28', altitude: '1420', droneMeasuredSwath: '9' }),
};

describe('como foi calculado', () => {
  for (const lang of ['pt', 'en'] as const) {
    for (const [nome, muda] of Object.entries(variantes)) {
      it(`${lang}, ${nome}: toda conta escrita dá o resultado mostrado`, () => {
        const base = getInitialExampleInputs(lang);
        const c = conta({ ...base, ...muda(base, (s) => (lang === 'pt' ? s.replace('.', ',') : s)) }, lang);
        for (const tela of TELAS_RELATORIO) {
          expect(c.results[tela].valid, tela).toBe(true);
          const passos = passosDaTela(tela, c);
          expect(passos.length, tela).toBeGreaterThanOrEqual(4);
          let feitas = 0;
          for (const p of passos) {
            expect(p.titulo).toMatch(/\?/);
            expect(`${p.titulo}${p.explicacao}${p.obs ?? ''}`).not.toMatch(/NaN|undefined|[\u2013\u2014]/);
            lerTex(p.formula.split('\n')[0]);
            expect(p.conta, p.titulo).not.toBe('');
            if (p.fonteId) expect(getFonteById(p.fonteId), p.fonteId).toBeTruthy();
            feitas += confere(p.conta, lang);
          }
          expect(feitas, tela).toBeGreaterThanOrEqual(4);
        }
      });
    }
  }

  it('tela sem dados mostra a fórmula e nenhuma conta', () => {
    const c = conta(getEmptyInputs(), 'pt');
    for (const tela of TELAS_RELATORIO.filter((x) => !c.results[x].valid)) {
      const passos = passosDaTela(tela, c);
      expect(passos.length).toBeGreaterThan(0);
      for (const p of passos) expect(p.conta).toBe('');
    }
  });

  it('desenha fração e raiz em MathML', () => {
    const html = renderToStaticMarkup(<PassosCalculo passos={passosDaTela('nozzles', conta(getInitialExampleInputs('pt'), 'pt'))} lang="pt" />);
    expect(html).toContain('<mfrac>');
    expect(html).toContain('<msqrt>');
    expect(html).toContain('Com os seus valores:');
  });
});

describe('planilha', () => {
  it('registro do histórico sai com os resultados, mesmo salvo em outro idioma', () => {
    const { inputs, results } = conta(getInitialExampleInputs('pt'), 'pt');
    const rec = (id: string, i: CalculatorInputs): RegistroHistorico => ({
      id, dataHora: '2026-12-26T12:00:00.000Z', modulo: 'report', resumoTitulo: id, cultura: 'soja', talhao: '=1+1', inputs: i, alertas: [], observacoes: '', fontesUsadas: [],
    });
    const historico = [rec('pt', { ...inputs, talhao: '' } as CalculatorInputs), rec('en', getInitialExampleInputs('en'))];
    const l = linhasPlanilha({ lang: 'pt', inputs, results, cultura: 'Soja', historico, agora: new Date() });
    expect(l).toHaveLength(4);
    for (const linha of l) expect(linha).toHaveLength(l[0].length);
    expect(l[1].slice(6).every((v) => v !== '')).toBe(true);
    expect(l[2].slice(6)).toEqual(l[1].slice(6));
    expect(l[3].slice(6)).toEqual(l[1].slice(6));
    expect(l[1].slice(6).join('')).not.toContain('.');
    expect(textoCsv(l)).toContain(`"'=1+1"`);
  });
});
