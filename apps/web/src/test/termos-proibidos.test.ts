/**
 * Busca de termos proibidos nos textos visíveis (strings, templates e texto JSX de
 * src/**\/*.ts(x), incluindo i18n). Comentários não contam. Regra do produto: nada de
 * recomendar, "ideal", "liberado", "aprovado", "seguro para" e nada de travessão.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript-ast';
import { describe, expect, it } from 'vitest';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const TERMOS = [
  'ideal', 'recomend', 'liberado', 'aprovado', 'seguro para', 'recommend', 'approved', 'safe to', '—', '–',
  // Fase 4: sempre errados em texto de tela, sem falso positivo na base atual.
  'liberada', 'aprovada', 'pode aplicar', 'pode pulverizar', 'pode ser aplicado', 'apto para', 'apta para', 'ótim', 'optimal', 'perfeit',
  'favorável', 'favoravel', 'favorable', 'condições boas', 'good conditions', 'good to spray', 'ok to spray', 'can spray', 'luz verde', 'green light',
];

/** Exceções por arquivo (relativo a src/) e motivo. Vazio de propósito. */
export const EXCECOES: Record<string, string> = {};

/** Chave de código em camelCase (ex.: 'climaVentoIdealMaxKmH') não é texto de tela. */
const ehChave = (s: string) => /^[a-z]+[A-Z][A-Za-z0-9]*$/.test(s) || /^[a-z0-9]+(_[a-z0-9]+)+$/.test(s);

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) return n === 'test' || n === '__tests__' ? [] : arquivos(p);
    return /\.(ts|tsx)$/.test(n) && !/\.test\.tsx?$/.test(n) ? [p] : [];
  });
}

export function textosVisiveis(codigo: string, nome: string): { linha: number; texto: string }[] {
  const sf = ts.createSourceFile(nome, codigo, ts.ScriptTarget.Latest, true, nome.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: { linha: number; texto: string }[] = [];
  const add = (n: ts.Node, texto: string) => out.push({ linha: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, texto });
  const visita = (n: ts.Node) => {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) return;
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      if (!ehChave(n.text)) add(n, n.text);
    } else if (ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) add(n, n.text);
    else if (ts.isJsxText(n)) add(n, n.text);
    ts.forEachChild(n, visita);
  };
  visita(sf);
  return out;
}

describe('termos proibidos em texto visível', () => {
  it('nenhum arquivo de src/ tem termo proibido fora das exceções documentadas', () => {
    const achados: string[] = [];
    for (const p of arquivos(RAIZ)) {
      const rel = path.relative(RAIZ, p).split(path.sep).join('/');
      if (rel in EXCECOES) continue;
      for (const { linha, texto } of textosVisiveis(readFileSync(p, 'utf8'), p)) {
        const baixo = texto.toLowerCase();
        const t = TERMOS.find((x) => baixo.includes(x));
        if (t) achados.push(`${rel}:${linha} [${t}] ${texto.trim().slice(0, 80)}`);
      }
    }
    expect(achados, achados.join('\n')).toEqual([]);
  });

  it('o detector enxerga strings, templates e JSX, e ignora comentários e chaves camelCase', () => {
    const cod = '// ideal\nconst a = "faixa ideal"; const b = `x ${1} recomendado`; const c = "climaVentoIdealMaxKmH"; const d = <p>seguro para uso</p>;';
    expect(textosVisiveis(cod, 'x.tsx').map((x) => x.texto)).toEqual(['faixa ideal', 'x ', ' recomendado', 'seguro para uso']);
  });
});
