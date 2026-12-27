/**
 * Prova de que o app web não faz conta agronômica: varre a AST de src/ e falha se
 * achar operador aritmético (+ - * / % ** e atribuições compostas) ou Math.* fora
 * das exceções documentadas abaixo. Toda fórmula vive em packages/core.
 *
 * Regras gerais (valem em todo arquivo, sem lista):
 *  - "+" e "+=" são livres quando algum operando é texto (concatenação), medido pelo
 *    verificador de tipos do compilador.
 *  - Incremento de índice no cabeçalho de um "for" é livre.
 *  - Math.max, Math.min e Math.round são livres (limitar/arredondar para exibição).
 *  - "+ 1" e "- 1" com o literal 1 são livres (numeração de exibição e vizinho de lista).
 *  - Comparador de ".sort((a, b) => a.x - b.x)" é livre (ordenação, não fórmula).
 *  - Math.abs(valor) de grandeza já calculada é livre (módulo para comparar com limiar);
 *    Math.abs(a - b) só é livre quando o resultado é comparado direto com um limite
 *    (<, <=, >, >=), isto é, teste de tolerância.
 * O compilador usado para varrer é o TypeScript 5 (alias "typescript-ast"), porque o
 * TypeScript 7 nativo não expõe a API de AST em JavaScript.
 */
import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript-ast';
import { describe, expect, it } from 'vitest';

const RAIZ_WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const RAIZ = path.join(RAIZ_WEB, 'src');

/** Exceções por arquivo (caminho relativo a src/, barras normais) e motivo. */
export const EXCECOES: Record<string, string> = {
  'utils/formatting.ts': 'leitura e formatação de número (vírgula PT, ponto EN); não produz resultado de engenharia',
  'utils/xlsx.ts': 'formato de arquivo: letras de coluna, CRC-32 e posições em bytes do ZIP; os números vêm do core',
  'utils/goldenTests.ts': 'verificação independente em tempo de execução: reconstrói o valor esperado à mão para conferir o motor; não é caminho de cálculo das telas',
  'components/TimersAndCollection.tsx': 'cronômetro e contagem regressiva: acumula tempo de relógio em ms e passos de 0,1 s (não é grandeza agronômica)',
};

/** Exceções por pasta ou arquivo de desenho: geometria de pixel, não resultado de engenharia. */
export const EXCECOES_PREFIXO: Record<string, string> = {
  'components/croqui/': 'geometria de desenho SVG (coordenadas e escala em pixels)',
  'components/CroquiSvg.tsx': 'geometria de desenho SVG (coordenadas e escala em pixels)',
  'components/Divisoria.tsx': 'largura dos painéis em % da tela ao arrastar a divisória; não é cálculo do produto',
  'components/OperationHeatmap.tsx': 'escala em pixels do mapa de uniformidade; os valores vêm do core',
  'components/PaperPhotoReader.tsx': 'pixels da foto: redução, cantos arrastáveis e pintura da máscara; homografia, amostragem e contagem vivem no core',
  'components/PaperUniformityExtras.tsx': 'gráfico de barras em SVG: escala em pixels; os valores vêm do core',
};

const norm = (p: string) => p.split(path.sep).join('/');
const rel = (p: string) => norm(path.relative(RAIZ, p));
const emExcecao = (r: string) => r in EXCECOES || Object.keys(EXCECOES_PREFIXO).some((k) => r.startsWith(k));

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) return n === 'test' || n === '__tests__' ? [] : arquivos(p);
    return /\.(ts|tsx)$/.test(n) && !/\.test\.tsx?$/.test(n) ? [p] : [];
  });
}

const K = ts.SyntaxKind;
const OPS = new Set<ts.SyntaxKind>([
  K.PlusToken, K.MinusToken, K.AsteriskToken, K.SlashToken, K.PercentToken, K.AsteriskAsteriskToken,
  K.PlusEqualsToken, K.MinusEqualsToken, K.AsteriskEqualsToken, K.SlashEqualsToken, K.PercentEqualsToken,
  K.AsteriskAsteriskEqualsToken,
]);
const MAIS = new Set<ts.SyntaxKind>([K.PlusToken, K.PlusEqualsToken]);
const MATH_LIVRE = new Set(['max', 'min', 'round']);
const COMPARACAO = new Set<ts.SyntaxKind>([K.LessThanToken, K.LessThanEqualsToken, K.GreaterThanToken, K.GreaterThanEqualsToken]);

export interface Achado { arquivo: string; linha: number; trecho: string }

function ehTexto(checker: ts.TypeChecker, n: ts.Expression): boolean {
  if (ts.isStringLiteralLike(n) || ts.isTemplateExpression(n)) return true;
  return (checker.getTypeAtLocation(n).flags & ts.TypeFlags.StringLike) !== 0;
}

const semParenteses = (n: ts.Node): ts.Node => {
  let p = n.parent;
  while (p && ts.isParenthesizedExpression(p)) p = p.parent;
  return p as ts.Node;
};
const desembrulha = (e: ts.Expression): ts.Expression => (ts.isParenthesizedExpression(e) ? desembrulha(e.expression) : e);
const ehMathAbs = (n: ts.Node): n is ts.CallExpression =>
  ts.isCallExpression(n) &&
  ts.isPropertyAccessExpression(n.expression) &&
  ts.isIdentifier(n.expression.expression) &&
  n.expression.expression.text === 'Math' &&
  n.expression.name.text === 'abs';
const ehLiteralUm = (e: ts.Expression): boolean => ts.isNumericLiteral(e) && e.text === '1';

/** Math.abs(a - b) comparado direto com um limite: teste de tolerância. */
function difMoleculaEmTolerancia(n: ts.BinaryExpression): boolean {
  const pai = semParenteses(n);
  if (!ehMathAbs(pai)) return false;
  const avo = semParenteses(pai);
  return ts.isBinaryExpression(avo) && COMPARACAO.has(avo.operatorToken.kind);
}

/** Comparador de ordenação: (a, b) => a.x - b.x passado a .sort(...). */
function comparadorDeSort(n: ts.BinaryExpression): boolean {
  const pai = semParenteses(n);
  if (!ts.isArrowFunction(pai) && !ts.isReturnStatement(pai)) return false;
  let fn: ts.Node = pai;
  while (fn && !ts.isArrowFunction(fn) && !ts.isFunctionExpression(fn)) fn = fn.parent;
  const chamada = fn?.parent;
  return !!chamada && ts.isCallExpression(chamada) && ts.isPropertyAccessExpression(chamada.expression) && chamada.expression.name.text === 'sort';
}

function difMoleculaEmToleranciaChamada(chamada: ts.CallExpression): boolean {
  const avo = semParenteses(chamada);
  return ts.isBinaryExpression(avo) && COMPARACAO.has(avo.operatorToken.kind);
}

function noCabecalhoDeFor(n: ts.Node): boolean {
  for (let p = n.parent; p; p = p.parent) {
    if (ts.isForStatement(p)) return p.incrementor !== undefined && n.pos >= p.incrementor.pos && n.end <= p.incrementor.end;
    if (ts.isBlock(p) || ts.isSourceFile(p)) return false;
  }
  return false;
}

export function varrer(sf: ts.SourceFile, checker: ts.TypeChecker): Achado[] {
  const achados: Achado[] = [];
  const anota = (n: ts.Node) =>
    achados.push({
      arquivo: rel(sf.fileName),
      linha: sf.getLineAndCharacterOfPosition(n.getStart()).line + 1,
      trecho: n.getText().replace(/\s+/g, ' ').slice(0, 90),
    });
  const visita = (n: ts.Node): void => {
    if (ts.isBinaryExpression(n) && OPS.has(n.operatorToken.kind)) {
      const concatenacao = MAIS.has(n.operatorToken.kind) && (ehTexto(checker, n.left) || ehTexto(checker, n.right));
      const aoRedorDeUm = (n.operatorToken.kind === K.PlusToken || n.operatorToken.kind === K.MinusToken) && (ehLiteralUm(n.left) || ehLiteralUm(n.right));
      const toleranciaOuSort = n.operatorToken.kind === K.MinusToken && (difMoleculaEmTolerancia(n) || comparadorDeSort(n));
      if (!concatenacao && !aoRedorDeUm && !toleranciaOuSort && !noCabecalhoDeFor(n)) anota(n);
    }
    if (ts.isPropertyAccessExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'Math' && !MATH_LIVRE.has(n.name.text)) {
      const chamada = n.parent;
      const absSemConta = n.name.text === 'abs' && ts.isCallExpression(chamada) && chamada.arguments.length === 1 && !ts.isBinaryExpression(desembrulha(chamada.arguments[0]!));
      const absEmTolerancia = n.name.text === 'abs' && ts.isCallExpression(chamada) && chamada.arguments.length === 1 && difMoleculaEmToleranciaChamada(chamada);
      if (!absSemConta && !absEmTolerancia) anota(n);
    }
    ts.forEachChild(n, visita);
  };
  visita(sf);
  return achados;
}

function programa(): ts.Program {
  const cfgPath = path.join(RAIZ_WEB, 'tsconfig.json');
  const cfg = ts.readConfigFile(cfgPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, RAIZ_WEB);
  return ts.createProgram({ rootNames: arquivos(RAIZ), options: { ...parsed.options, noEmit: true } });
}

describe('app web sem fórmula agronômica (tudo vem de pulverizacalc-core)', () => {
  const todos = arquivos(RAIZ);

  it('varre os arquivos do app', () => expect(todos.length).toBeGreaterThan(30));

  it('nenhum operador aritmético ou Math de cálculo fora das exceções documentadas', () => {
    const prog = programa();
    const checker = prog.getTypeChecker();
    const achados = todos
      .filter((p) => !emExcecao(rel(p)))
      .flatMap((p) => {
        const sf = prog.getSourceFile(p);
        return sf ? varrer(sf, checker) : [];
      });
    expect(achados).toEqual([]);
  }, 120_000);

  // monta um programa TypeScript inteiro: em máquina ocupada passa dos 5 s padrão
  it('o detector pega conta e Math, e deixa passar concatenação e Math.max', { timeout: 60_000 }, () => {
    const arq = path.join(RAIZ, '__detector__.ts');
    const fonte = [
      'export const a = (x: number) => x * 2;',
      'export const b = (x: number) => Math.sqrt(x);',
      "export const c = (x: string) => 'a' + x;",
      'export const d = (x: number) => Math.max(x, 1);',
      'export const e = (x: number) => `${x}` + x;',
      'export const f = (a: number[]) => [...a].sort((p, q) => p - q);',
      'export const g = (x: number, y: number) => Math.abs(x - y) < 1;',
      'export const h = (x: number, y: number) => Math.abs(x - y);',
      'export const i = (x: number) => x + 1;',
    ].join('\n');
    const host = ts.createCompilerHost({});
    const lido = host.readFile.bind(host);
    host.readFile = (f) => (path.resolve(f) === arq ? fonte : lido(f));
    host.fileExists = ((orig) => (f: string) => path.resolve(f) === arq || orig(f))(host.fileExists.bind(host));
    host.getSourceFile = ((orig) => (f, l, ...r) =>
      path.resolve(f) === arq ? ts.createSourceFile(f, fonte, l, true) : orig(f, l, ...r))(host.getSourceFile.bind(host));
    const prog = ts.createProgram([arq], { noEmit: true, strict: true }, host);
    const sf = prog.getSourceFile(arq)!;
    expect(varrer(sf, prog.getTypeChecker()).map((x) => x.linha)).toEqual([1, 2, 8, 8]); // linha 8: Math.abs e a subtração dentro dela
  });

  it('cada exceção existe', () => {
    const rels = todos.map(rel);
    for (const k of Object.keys(EXCECOES)) expect(rels, k).toContain(k);
    for (const k of Object.keys(EXCECOES_PREFIXO)) expect(rels.some((r) => r.startsWith(k)), k).toBe(true);
  });

  it('o app não importa o motor por caminho relativo', () => {
    // O motor é importado só pelo pacote do workspace "pulverizacalc-core".
    const ruim = todos.filter((p) => {
      const sf = ts.createSourceFile(p, ts.sys.readFile(p) ?? '', ts.ScriptTarget.Latest, true);
      return sf.statements.some(
        (s) => ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier) && /packages\/core|core\/src/.test(s.moduleSpecifier.text),
      );
    });
    expect(ruim.map(rel)).toEqual([]);
  });
});
