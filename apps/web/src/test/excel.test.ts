/** Recalcula cada fórmula do Excel exportado com um leitor pequeno de fórmulas e compara com o motor. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cloneDefaultLimiares } from '../data/limiares';
import { abasDoExcel } from '../relatorio/excel';
import type { CalculatorInputs, Language } from '../types/calculator';
import { calculateAll, getEmptyInputs, getInitialExampleInputs, validateDropletSamples, validateInputs } from '../utils/calculations';
import { gerarXlsx, type Aba } from '../utils/xlsx';

type V = number | string | boolean | V[];
const mapa = (a: V, b: V, f: (x: number, y: number) => V): V =>
  Array.isArray(a) ? a.map((x, i) => mapa(x, Array.isArray(b) ? b[i] : b, f)) : Array.isArray(b) ? b.map((y) => mapa(a, y, f)) : f(Number(a), Number(b));
const um = (f: (x: number) => number) => (a: V): V => mapa(a, 0, (x) => f(x));
const lista = (a: V) => (a as V[]).map(Number);
const FUNCOES: Record<string, (...a: V[]) => V> = {
  TAN: um(Math.tan), RADIANS: um((x) => (x * Math.PI) / 180), EXP: um(Math.exp), SQRT: um(Math.sqrt), ABS: um(Math.abs), INT: um(Math.floor),
  ROUND: (a, c) => mapa(a, c, (x, n) => Math.round(x * 10 ** n) / 10 ** n),
  ROUNDUP: um(Math.ceil),
  MOD: (a, b) => Number(a) % Number(b),
  MAX: (...a) => Math.max(...a.flat().map(Number)), MIN: (...a) => Math.min(...a.flat().map(Number)),
  AVERAGE: (a) => lista(a).reduce((s, x) => s + x, 0) / lista(a).length,
  COUNT: (a) => lista(a).length, SUMPRODUCT: (a) => lista(a).reduce((s, x) => s + x, 0),
  IF: (c, a, b) => (c ? a : b),
};
const OPS: Record<string, [number, (x: number, y: number) => V]> = {
  '>': [1, (x, y) => x > y], '<': [1, (x, y) => x < y], '<=': [1, (x, y) => x <= y], '=': [1, (x, y) => x === y],
  '+': [2, (x, y) => x + y], '-': [2, (x, y) => x - y], '*': [3, (x, y) => x * y], '/': [3, (x, y) => x / y], '^': [4, (x, y) => x ** y],
};

const prontas = new WeakMap<object, V>();
function calcula(abas: Aba[], aba: string, formula: string): V {
  const tk = formula.match(/"[^"]*"|(?:[A-Za-z]+!)?\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?|[A-Z]+(?=\()|\d+(?:\.\d+)?|<=|[-+*/^(),<>=]/g)!;
  expect(tk.join(''), 'fórmula com pedaço não lido').toBe(formula);
  let i = 0;
  const celula = (folha: string, linha: number): V => {
    const c = abas.find((a) => a.nome === folha)!.linhas[linha - 1][1];
    if (c.f === undefined) return c.v!;
    if (!prontas.has(c)) prontas.set(c, calcula(abas, folha, c.f));
    return prontas.get(c)!;
  };
  const atomo = (): V => {
    const t = tk[i++];
    if (t[0] === '"') return t.slice(1, -1);
    if (t in FUNCOES) {
      i += 1;
      const args: V[] = [];
      while (tk[i - 1] !== ')') {
        args.push(expr(0));
        i += 1;
      }
      return FUNCOES[t](...args);
    }
    if (t === '(') {
      const v = expr(0);
      i += 1;
      return v;
    }
    const ref = /^(?:([A-Za-z]+)!)?\$?([A-Z])\$?(\d+)(?::\$?B\$?(\d+))?$/.exec(t);
    if (!ref) return Number(t);
    const folha = ref[1] ?? aba;
    if (ref[2] === 'D') return abas.find((a) => a.nome === folha)!.linhas[Number(ref[3]) - 1][3].v!;
    if (!ref[4]) return celula(folha, Number(ref[3]));
    return Array.from({ length: Number(ref[4]) - Number(ref[3]) + 1 }, (_, k) => celula(folha, Number(ref[3]) + k));
  };
  const expr = (min: number): V => {
    let v = atomo();
    while (i < tk.length && tk[i] in OPS && OPS[tk[i]][0] > min) {
      const [p, f] = OPS[tk[i++]];
      v = mapa(v, expr(p), f);
    }
    return v;
  };
  return expr(0);
}

function gera(inputs: CalculatorInputs, lang: Language) {
  const limiares = cloneDefaultLimiares();
  const errors = validateInputs(inputs, lang);
  const sampleErrors = validateDropletSamples(inputs.dropletSamples, lang);
  const results = calculateAll(inputs, lang, errors, sampleErrors, limiares);
  return { results, abas: abasDoExcel({ lang, inputs, results, limiares, errors, sampleErrors, cultura: 'x', historico: [], agora: new Date(0) }) };
}

const muda: Record<string, (d: (s: string) => string) => Partial<CalculatorInputs>> = {
  exemplo: () => ({}),
  'dirigida, leque 80, trator': (d) => ({
    directedMode: true, nozzlesPerRow: '2', cropRowSpacing: d('0.75'), fanAngle: '80', sprayerEquipment: 'mountedTractor', frontTrackWidth: d('1.6'), frontTireWidth: d('0.3'),
    uniformityTargetDensity: '50', uniformityTargetCoverage: '10',
  }),
  'leque 120, área quebrada, clima seco': (d) => ({ fanAngle: '120', timeSecRep2: d('30.5'), area: d('37.3'), usableTankPct: '90', temperature: d('34.6'), humidity: '28', altitude: '1420', droneMeasuredSwath: '9' }),
};

describe('Excel com fórmulas', () => {
  for (const lang of ['pt', 'en'] as const) {
    for (const [nome, f] of Object.entries(muda)) {
      it(`${lang}, ${nome}: cada fórmula dá o valor do motor e confere`, () => {
        const inputs = { ...getInitialExampleInputs(lang), ...f((s) => (lang === 'pt' ? s.replace('.', ',') : s)) };
        const { abas, results } = gera(inputs, lang);
        for (const r of Object.values(results)) if ('valid' in r) expect(r.valid).toBe(true);
        const folha = abas[2];
        let feitas = 0;
        for (const l of folha.linhas) {
          if (l[1]?.f === undefined || l[3].v === null) continue;
          const v = Number(calcula(abas, folha.nome, l[1].f));
          expect(Math.abs(v - Number(l[3].v)), `${l[0].v}: ${v} x ${l[3].v}`).toBeLessThan(1e-4 * Math.abs(Number(l[3].v)) + 1e-6);
          expect(calcula(abas, folha.nome, l[4].f!)).toBe(lang === 'pt' ? 'sim' : 'yes');
          feitas += 1;
        }
        expect(feitas).toBeGreaterThan(60);
        expect(JSON.stringify(abas)).not.toMatch(/NaN|undefined|[\u2013\u2014]/);
        if (process.env.XLSX_DIR) {
          mkdirSync(process.env.XLSX_DIR, { recursive: true });
          writeFileSync(`${process.env.XLSX_DIR}/${lang}-${nome.split(',')[0].replace(/\W/g, '_')}.xlsx`, gerarXlsx(abas));
        }
      });
    }
  }

  it('telas sem dados dizem o que falta, sem fórmula', () => {
    const { abas } = gera(getEmptyInputs(), 'pt');
    expect(JSON.stringify(abas[2].linhas)).toContain('Não calculado: falta');
    expect(abas[2].linhas.every((l) => l[1]?.f === undefined || l[1].f !== '')).toBe(true);
  });

  it('texto digitado não quebra o arquivo nem vira fórmula', () => {
    const s = new TextDecoder().decode(gerarXlsx([{ nome: 'A', larguras: [9], linhas: [[{ v: '=1+1 <b> & \u0001"x"' }]] }]));
    expect(s).toContain('t="inlineStr"><is><t xml:space="preserve">=1+1 &lt;b&gt; &amp; &quot;x&quot;</t>');
    expect(s).not.toContain('<f>');
  });
});
