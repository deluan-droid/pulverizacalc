/**
 * Persistência local versionada (localStorage). Nada sai do aparelho.
 * Chave e versão explícitas; dado corrompido ou de outra versão volta aos exemplos
 * sem travar a tela.
 */
import { estadoExemplo } from './exemplos';
import type { Aba, Estado } from './tipos';

export const CHAVE_ARMAZENAMENTO = 'pulverizacalc:v1';
export const VERSAO_DADOS = 1;

export interface Pacote {
  readonly versao: number;
  readonly salvoEm: string;
  readonly aba: Aba;
  readonly dados: Estado;
}

const ABAS: readonly Aba[] = ['calibracao', 'bicos', 'calda', 'clima', 'cobertura', 'simulacao', 'relatorio'];

const ehObjeto = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Mescla `salvo` sobre `base`, aceitando só valores do mesmo tipo da base (defesa contra dado estranho). */
function mesclar(base: unknown, salvo: unknown): unknown {
  if (Array.isArray(base)) {
    if (!Array.isArray(salvo) || salvo.length === 0) return base;
    const modelo = base[0];
    const itens = salvo.map((x) => mesclar(modelo, x)).filter((x) => x !== undefined);
    return itens.length > 0 ? itens : base;
  }
  if (ehObjeto(base)) {
    if (!ehObjeto(salvo)) return base;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(base)) out[k] = k in salvo ? mesclar(v, salvo[k]) : v;
    return out;
  }
  if (base === null) return salvo === null || typeof salvo === 'boolean' ? salvo : base;
  if (typeof base === 'boolean') return typeof salvo === 'boolean' || salvo === null ? salvo : base;
  return typeof salvo === typeof base ? salvo : base;
}

export interface Carregado {
  readonly estado: Estado;
  readonly aba: Aba;
  readonly origem: 'salvo' | 'exemplo' | 'descartado';
}

export function carregar(armazenamento: Pick<Storage, 'getItem'> | undefined): Carregado {
  const exemplo = estadoExemplo();
  try {
    const bruto = armazenamento?.getItem(CHAVE_ARMAZENAMENTO);
    if (bruto === null || bruto === undefined) return { estado: exemplo, aba: 'calibracao', origem: 'exemplo' };
    const p: unknown = JSON.parse(bruto);
    if (!ehObjeto(p) || p.versao !== VERSAO_DADOS || !ehObjeto(p.dados)) return { estado: exemplo, aba: 'calibracao', origem: 'descartado' };
    // eficienciaIncluiAbastecimento aceita null; o modelo do exemplo é boolean, então a mescla aceita os dois.
    const estado = mesclar(exemplo, p.dados) as Estado;
    const aba = ABAS.includes(p.aba as Aba) ? (p.aba as Aba) : 'calibracao';
    return { estado, aba, origem: 'salvo' };
  } catch {
    return { estado: exemplo, aba: 'calibracao', origem: 'descartado' };
  }
}

export function salvar(armazenamento: Pick<Storage, 'setItem'> | undefined, estado: Estado, aba: Aba): void {
  if (!armazenamento) return;
  const pacote: Pacote = { versao: VERSAO_DADOS, salvoEm: new Date().toISOString(), aba, dados: estado };
  try {
    armazenamento.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(pacote));
  } catch {
    // armazenamento cheio ou bloqueado: o app continua funcionando sem salvar
  }
}

export function armazenamentoLocal(): Storage | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}
