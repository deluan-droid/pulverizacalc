/**
 * Prova de que a UI não duplica fórmula: varre a AST de todo src/ (exceto testes)
 * e falha se achar operador aritmético de cálculo (*, /, **), Math.* de cálculo,
 * constantes das fórmulas do motor, ou import do motor por caminho relativo.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const RAIZ = join(__dirname, '..');
const EXCECAO = 'lib/cronometro.ts'; // ms → s do relógio do aparelho (documentada)

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === 'test' ? [] : arquivos(p);
    return /\.(ts|tsx)$/.test(n) ? [p] : [];
  });
}

interface Achado {
  arquivo: string;
  linha: number;
  trecho: string;
}

function varrer(p: string): Achado[] {
  const texto = readFileSync(p, 'utf8');
  const sf = ts.createSourceFile(p, texto, ts.ScriptTarget.Latest, true, p.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const achados: Achado[] = [];
  const anota = (n: ts.Node) => achados.push({ arquivo: relative(RAIZ, p), linha: sf.getLineAndCharacterOfPosition(n.getStart()).line + 1, trecho: n.getText().slice(0, 80) });
  const ARIT = new Set([ts.SyntaxKind.AsteriskToken, ts.SyntaxKind.SlashToken, ts.SyntaxKind.AsteriskAsteriskToken, ts.SyntaxKind.AsteriskEqualsToken, ts.SyntaxKind.SlashEqualsToken]);
  const visita = (n: ts.Node): void => {
    if (ts.isBinaryExpression(n) && ARIT.has(n.operatorToken.kind)) anota(n);
    if (ts.isPropertyAccessExpression(n) && n.expression.getText() === 'Math' && !['max', 'min'].includes(n.name.text)) anota(n);
    if (ts.isNumericLiteral(n) && ['600', '3.6', '0.6108', '17.27', '237.3', '6e7', '10000', '0.000665'].includes(n.getText())) anota(n);
    ts.forEachChild(n, visita);
  };
  visita(sf);
  return achados;
}

describe('UI sem fórmula de cálculo (tudo vem de pulverizacalc-core)', () => {
  const todos = arquivos(RAIZ);
  it('varre os arquivos da UI', () => expect(todos.length).toBeGreaterThan(15));

  it('nenhum operador/constante de cálculo fora da exceção documentada', () => {
    const achados = todos.filter((p) => !p.endsWith(EXCECAO)).flatMap(varrer);
    expect(achados).toEqual([]);
  });

  it('a exceção tem uma única divisão (ms → s)', () => {
    const x = varrer(join(RAIZ, EXCECAO));
    expect(x).toHaveLength(1);
    expect(x[0]?.trecho).toMatch(/\/ 1000$/);
  });

  it('o motor é importado só pelo pacote do workspace', () => {
    for (const p of todos) {
      const t = readFileSync(p, 'utf8');
      expect(t, p).not.toMatch(/from ['"][./]*(\.\.\/)+packages\/core|from ['"].*core\/src/);
    }
    const usam = todos.filter((p) => /from 'pulverizacalc-core'/.test(readFileSync(p, 'utf8')));
    expect(usam.map((p) => relative(RAIZ, p))).toContain('calc/calculos.ts');
  });

  it('sem rede, CDN, fontes externas ou telemetria no código e no HTML', () => {
    const fontes = [...todos, join(RAIZ, '..', 'index.html'), join(RAIZ, 'estilos.css')];
    for (const p of fontes) {
      const t = readFileSync(p, 'utf8');
      expect(t, p).not.toMatch(/\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|https?:\/\/(?!www\.w3\.org)|googletagmanager|analytics|@import url/i);
    }
  });
});
