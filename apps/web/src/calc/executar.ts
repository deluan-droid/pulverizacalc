/**
 * Ponte genérica tela → motor: lê os textos, chama UMA função do core e
 * distribui erros/avisos traduzidos por campo. Não contém fórmula de cálculo.
 */
import type { Issue, Result } from 'pulverizacalc-core';
import { lerNumero } from '../lib/numero';
import { textoIssue, type DescritorCampo } from '../lib/mensagens';

interface Base {
  /** Chave do campo na tela (id do input). */
  readonly chave: string;
  readonly campo: DescritorCampo;
  /** Nome do campo no motor (para casar erro do core com o campo da tela). */
  readonly coreField: string;
  readonly opcional?: boolean;
}

export type Entrada =
  | (Base & { readonly texto: string })
  | (Base & { readonly vinculado: number | null; readonly faltaMsg: string });

export type Valores = Readonly<Record<string, number | undefined>>;

export interface Saida<T> {
  readonly estado: 'vazio' | 'erro' | 'ok';
  readonly valor: T | null;
  /** Erros por chave de campo da tela. */
  readonly errosCampo: Readonly<Record<string, string>>;
  /** Notas por campo (ex.: ponto interpretado como decimal). */
  readonly notasCampo: Readonly<Record<string, string>>;
  readonly errosGerais: readonly string[];
  readonly avisos: readonly string[];
  /** Rótulos dos campos obrigatórios vazios. */
  readonly faltando: readonly string[];
  /** Valores que vêm de outra aba e ainda não existem (pendência, não erro). */
  readonly pendentes: readonly string[];
}

export function textoInvalido(c: DescritorCampo): string {
  return `${c.rotulo}: número inválido. Use só algarismos e vírgula ou ponto decimal (ex.: 1,5).`;
}

export function textoVazio(c: DescritorCampo): string {
  return `${c.rotulo}: campo obrigatório.`;
}

export function executar<T>(entradas: readonly Entrada[], chamar: (v: Valores) => Result<T>, avisosExtras: readonly string[] = []): Saida<T> {
  const valores: Record<string, number | undefined> = {};
  const errosCampo: Record<string, string> = {};
  const notasCampo: Record<string, string> = {};
  const errosGerais: string[] = [];
  const avisos: string[] = [...avisosExtras];
  const faltando: string[] = [];
  const pendentes: string[] = [];

  for (const e of entradas) {
    if ('vinculado' in e) {
      if (e.vinculado === null) {
        if (e.opcional) avisos.push(e.faltaMsg);
        else pendentes.push(e.faltaMsg);
      } else valores[e.chave] = e.vinculado;
      continue;
    }
    const l = lerNumero(e.texto);
    if (l.ok) {
      valores[e.chave] = l.valor;
      if (l.nota === 'PONTO_COMO_DECIMAL') {
        notasCampo[e.chave] = `Lido como ${e.texto.replace('.', ',')} (ponto vale como vírgula decimal). Para milhar, digite sem ponto (ex.: 2000).`;
      }
    } else if (l.motivo === 'VAZIO') {
      if (!e.opcional) faltando.push(e.campo.rotulo);
    } else {
      errosCampo[e.chave] = textoInvalido(e.campo);
    }
  }

  const base = { errosCampo, notasCampo, errosGerais, avisos, faltando, pendentes };
  if (Object.keys(errosCampo).length > 0 || errosGerais.length > 0) return { ...base, estado: 'erro', valor: null };
  if (faltando.length > 0 || pendentes.length > 0) return { ...base, estado: 'vazio', valor: null };

  const porCore = new Map(entradas.map((e) => [e.coreField, e] as const));
  const destino = (i: Issue): Entrada | undefined => (i.field === undefined ? undefined : porCore.get(i.field));

  const r = chamar(valores);
  if (!r.ok) {
    for (const i of r.errors) {
      const e = destino(i);
      const texto = textoIssue(i, e?.campo);
      if (e && !('vinculado' in e) && errosCampo[e.chave] === undefined) errosCampo[e.chave] = texto;
      else errosGerais.push(texto);
    }
    return { ...base, estado: 'erro', valor: null };
  }
  for (const w of r.warnings) avisos.push(textoIssue(w, destino(w)?.campo));
  return { ...base, estado: 'ok', valor: r.value };
}

/** Número de um campo já validado (a chamada só ocorre quando todos os obrigatórios são válidos). */
export function num(v: Valores, chave: string): number {
  const x = v[chave];
  if (x === undefined) throw new Error(`campo ${chave} ausente`);
  return x;
}
