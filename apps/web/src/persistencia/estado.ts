/**
 * Estado completo do app (o que é salvo, exportado e conferido por hash), migrações e
 * leitura de dados de fora. Funções puras e sem React: o arquivo importado é dado não
 * confiável, então só é lido como dado (JSON.parse + validação), nunca executado.
 *
 * Versões do esquema (SCHEMA_VERSION):
 *   0  legado: chave pulverizacalc_saved_v1, sem schema_version
 *   1..7  payload plano { schema_version, language, inputs, limiares, bicosCustom, historico, highContrast }
 *   8  envelope { schemaVersion, appVersion, ..., estado }, com registrosOperacao e favoritos
 */
import type { BicoCatalogo } from '../data/bicos';
import { DEFAULT_LIMIARES, cloneDefaultLimiares, type LimiarKey, type LimiaresMap } from '../data/limiares';
import type { CalculatorInputs, Language, RegistroHistorico } from '../types/calculator';
import { APP_VERSION, SCHEMA_VERSION, getInitialExampleInputs } from '../utils/calculations';
import {
  mergeInputsWithDefaults,
  mergeLimiares,
  sanitizeCustomNozzles,
  sanitizeHistorico,
} from './normalizar';

export const CHAVE_ATUAL = 'pulverizacalc:v2';
export const CHAVE_V1 = 'pulverizacalc:v1';
export const CHAVE_LEGADA = 'pulverizacalc_saved_v1';
export const CHAVE_FAVORITOS = 'pulverizacalc:favoritos-v1';
export const CHAVE_REGISTROS = 'pulverizacalc:registros-operacao-v1';
export const PREFIXO_BACKUP = 'pulverizacalc:backup:';
const MAX_BYTES_IMPORTACAO = 20_971_520; // 20 MB

export interface RegistroOperacao {
  id: string;
  criadoEm: string;
  talhao: string;
  cultura: string;
  produtoInformado: string;
  bicoId: string;
  avisos: string[];
  /** null = não informado (nunca NaN: NaN vira null no JSON e some a diferença entre vazio e zero). */
  condicoes: Record<string, number | null>;
  limites: Record<string, number | null>;
}

export interface EstadoApp {
  language: Language;
  inputs: CalculatorInputs;
  /** Só os limiares que o usuário mudou (valor diferente do padrão). */
  limiares: Partial<Record<LimiarKey, number>>;
  bicosCustom: BicoCatalogo[];
  historico: RegistroHistorico[];
  highContrast: boolean;
  registrosOperacao: RegistroOperacao[];
  favoritos: string[];
}

export interface PacoteExportado {
  schemaVersion: number;
  appVersion: string;
  exportadoEm: string;
  /** SHA-256 hex do JSON canônico de `estado`; null se o navegador não oferece crypto.subtle. */
  hash: string | null;
  estado: EstadoApp;
}

type R = Record<string, unknown>;
const ehObjeto = (v: unknown): v is R => !!v && typeof v === 'object' && !Array.isArray(v);

// ---------------------------------------------------------------------------
// JSON canônico e hash
// ---------------------------------------------------------------------------
/** JSON com chaves em ordem alfabética; undefined sai, número não finito vira null (como no JSON.stringify). */
export function canonicalJson(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map((x) => (x === undefined ? 'null' : canonicalJson(x))).join(',')}]`;
  if (ehObjeto(v)) {
    const partes = Object.keys(v)
      .filter((k) => v[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonicalJson(v[k])}`);
    return `{${partes.join(',')}}`;
  }
  return JSON.stringify(typeof v === 'number' && !Number.isFinite(v) ? null : v) ?? 'null';
}

export async function sha256Hex(texto: string): Promise<string | null> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return null;
  const buf = await subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const hashDoEstado = (estado: EstadoApp) => sha256Hex(canonicalJson(estado));

// ---------------------------------------------------------------------------
// Montagem do estado e do pacote
// ---------------------------------------------------------------------------
export function limiaresParaOverrides(limiares: LimiaresMap): Partial<Record<LimiarKey, number>> {
  const overrides: Partial<Record<LimiarKey, number>> = {};
  (Object.keys(limiares) as LimiarKey[]).forEach((k) => {
    if (Math.abs(limiares[k].valor - DEFAULT_LIMIARES[k].valor) > 1e-6) overrides[k] = limiares[k].valor;
  });
  return overrides;
}

export function montarEstado(p: {
  language: Language;
  inputs: CalculatorInputs;
  limiares: LimiaresMap;
  bicosCustom: BicoCatalogo[];
  historico: RegistroHistorico[];
  highContrast: boolean;
  registrosOperacao: RegistroOperacao[];
  favoritos: string[];
}): EstadoApp {
  return { ...p, limiares: limiaresParaOverrides(p.limiares) };
}

export async function criarPacote(estado: EstadoApp, agora = new Date()): Promise<PacoteExportado> {
  return {
    schemaVersion: SCHEMA_VERSION,
    appVersion: APP_VERSION,
    exportadoEm: agora.toISOString(),
    hash: await hashDoEstado(estado),
    estado,
  };
}

// ---------------------------------------------------------------------------
// Registros de operação (valores ausentes são null)
// ---------------------------------------------------------------------------
const numOuNull = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const mapaNumerico = (v: unknown): Record<string, number | null> =>
  ehObjeto(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, numOuNull(x)])) : {};
const txt = (v: unknown) => (typeof v === 'string' ? v : '');

export function sanitizeRegistros(raw: unknown): RegistroOperacao[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 200)
    .filter((x): x is R => ehObjeto(x) && typeof x.id === 'string')
    .map((x) => ({
      id: x.id as string,
      criadoEm: txt(x.criadoEm),
      talhao: txt(x.talhao),
      cultura: txt(x.cultura),
      produtoInformado: txt(x.produtoInformado),
      bicoId: txt(x.bicoId),
      avisos: Array.isArray(x.avisos) ? x.avisos.filter((a): a is string => typeof a === 'string') : [],
      condicoes: mapaNumerico(x.condicoes),
      limites: mapaNumerico(x.limites),
    }));
}

export const sanitizeFavoritos = (raw: unknown): string[] =>
  Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string').slice(0, 2000) : [];

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

function lerJson(st: StorageLike, chave: string): unknown {
  try {
    return JSON.parse(st.getItem(chave) || '');
  } catch {
    return null;
  }
}
export const lerRegistrosArmazenados = (st: StorageLike) => sanitizeRegistros(lerJson(st, CHAVE_REGISTROS));
export const lerFavoritosArmazenados = (st: StorageLike) => sanitizeFavoritos(lerJson(st, CHAVE_FAVORITOS));
export function gravarRegistrosEFavoritos(st: StorageLike, e: Pick<EstadoApp, 'registrosOperacao' | 'favoritos'>) {
  st.setItem(CHAVE_REGISTROS, JSON.stringify(e.registrosOperacao));
  st.setItem(CHAVE_FAVORITOS, JSON.stringify(e.favoritos));
}

// ---------------------------------------------------------------------------
// Validação na fronteira (estrita) e normalização
// ---------------------------------------------------------------------------
const tipoDe = (v: unknown) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);

/** Retorna a descrição do primeiro problema do corpo, ou null se estiver íntegro. */
export function validarCorpo(b: R): string | null {
  if (b.language !== undefined && b.language !== 'pt' && b.language !== 'en') return 'language: use "pt" ou "en"';
  if (!ehObjeto(b.inputs)) return 'inputs: esperado um objeto';
  const padroes = getInitialExampleInputs('pt') as unknown as R;
  for (const k of Object.keys(padroes)) {
    const v = (b.inputs as R)[k];
    if (v === undefined || v === null) continue;
    if (tipoDe(v) !== tipoDe(padroes[k])) return `inputs.${k}: tipo ${tipoDe(v)} no lugar de ${tipoDe(padroes[k])}`;
    if (typeof v === 'string' && v.length > 5000) return `inputs.${k}: texto longo demais`;
    if (Array.isArray(v) && v.length > 500) return `inputs.${k}: lista longa demais`;
  }
  if (b.limiares !== undefined) {
    if (!ehObjeto(b.limiares)) return 'limiares: esperado um objeto';
    const base = cloneDefaultLimiares();
    for (const [k, v] of Object.entries(b.limiares)) {
      const item = base[k as LimiarKey];
      if (!item) continue;
      if (typeof v !== 'number' || !Number.isFinite(v)) return `limiares.${k}: esperado número`;
      if (v < item.min || v > item.max) return `limiares.${k}: ${v} fora da faixa ${item.min} a ${item.max}`;
    }
  }
  for (const [nome, max] of [['bicosCustom', 500], ['historico', 100], ['registrosOperacao', 200], ['favoritos', 2000]] as const) {
    const v = b[nome];
    if (v === undefined) continue;
    if (!Array.isArray(v)) return `${nome}: esperada uma lista`;
    if (v.length > max) return `${nome}: mais de ${max} itens`;
  }
  const quebrado = (b.historico as unknown[] | undefined)?.findIndex((h) => !ehObjeto(h) || typeof h.id !== 'string' || !ehObjeto(h.inputs));
  if (quebrado !== undefined && quebrado >= 0) return `historico[${quebrado}]: item inválido`;
  const bico = (b.bicosCustom as unknown[] | undefined)?.findIndex((x) => !ehObjeto(x) || typeof x.id !== 'string' || typeof x.qRef !== 'number');
  if (bico !== undefined && bico >= 0) return `bicosCustom[${bico}]: item inválido`;
  const reg = (b.registrosOperacao as unknown[] | undefined)?.findIndex((x) => !ehObjeto(x) || typeof x.id !== 'string');
  if (reg !== undefined && reg >= 0) return `registrosOperacao[${reg}]: item inválido`;
  if (b.favoritos !== undefined && (b.favoritos as unknown[]).some((x) => typeof x !== 'string')) return 'favoritos: esperada lista de textos';
  if (b.highContrast !== undefined && typeof b.highContrast !== 'boolean') return 'highContrast: esperado verdadeiro ou falso';
  return null;
}

function normalizar(b: R): EstadoApp {
  const language: Language = b.language === 'en' ? 'en' : 'pt';
  return {
    language,
    inputs: mergeInputsWithDefaults(b.inputs as R, language, language),
    limiares: limiaresParaOverrides(mergeLimiares(b.limiares)),
    bicosCustom: sanitizeCustomNozzles(b.bicosCustom),
    historico: sanitizeHistorico(b.historico, language),
    highContrast: b.highContrast === true,
    registrosOperacao: sanitizeRegistros(b.registrosOperacao),
    favoritos: sanitizeFavoritos(b.favoritos),
  };
}

// ---------------------------------------------------------------------------
// Migrações em sequência: cada passo leva o corpo da versão N para N+1
// ---------------------------------------------------------------------------
const igual = (b: R) => b; // 1..6: o que mudou foi só campos novos de inputs; a normalização preenche os padrões.
const PASSOS: Record<number, (b: R) => R> = {
  0: (b) => ({ ...b, language: b.language ?? b.lang ?? 'pt' }), // legado sem versão
  1: igual,
  2: igual,
  3: igual,
  4: igual,
  5: igual,
  6: igual,
  7: (b) => ({ ...b, registrosOperacao: b.registrosOperacao ?? [], favoritos: b.favoritos ?? [] }), // 7 para 8
};

export type ErroDados =
  | { codigo: 'formato'; detalhe: string }
  | { codigo: 'versaoFutura'; versao: number }
  | { codigo: 'versaoInvalida'; versao: unknown }
  | { codigo: 'campo'; detalhe: string }
  | { codigo: 'hash' };

export type ResultadoMigracao =
  | { ok: true; versaoOrigem: number; estado: EstadoApp }
  | { ok: false; erro: ErroDados };

/** Função pura: dado de qualquer versão (já com JSON.parse) devolve o estado atual normalizado, ou o motivo da rejeição. */
export function migrar(dados: unknown, estrito = true): ResultadoMigracao {
  if (!ehObjeto(dados)) return { ok: false, erro: { codigo: 'formato', detalhe: 'o arquivo não é um objeto JSON' } };
  let versao: number;
  let corpo: R;
  if (dados.schemaVersion !== undefined) {
    versao = dados.schemaVersion as number;
    if (!ehObjeto(dados.estado)) return { ok: false, erro: { codigo: 'formato', detalhe: 'falta o bloco "estado"' } };
    corpo = dados.estado;
  } else if (dados.schema_version !== undefined) {
    versao = dados.schema_version as number;
    corpo = dados;
  } else if (ehObjeto(dados.inputs) && typeof dados.inputs.nozzleFlow === 'string') {
    versao = 0;
    corpo = dados;
  } else {
    return { ok: false, erro: { codigo: 'formato', detalhe: 'sem schemaVersion e sem formato legado reconhecível' } };
  }
  if (typeof versao !== 'number' || !Number.isInteger(versao) || versao < 0) return { ok: false, erro: { codigo: 'versaoInvalida', versao } };
  if (versao > SCHEMA_VERSION) return { ok: false, erro: { codigo: 'versaoFutura', versao } };
  const versaoOrigem = versao;
  for (; versao < SCHEMA_VERSION; versao++) corpo = PASSOS[versao](corpo);
  // Arquivo de fora: validação estrita. Dado já salvo pelo próprio app: tolerante, a normalização descarta o que não serve.
  const problema = estrito ? validarCorpo(corpo) : ehObjeto(corpo.inputs) ? null : 'inputs: esperado um objeto';
  if (problema) return { ok: false, erro: { codigo: 'campo', detalhe: problema } };
  return { ok: true, versaoOrigem, estado: normalizar(corpo) };
}

export function mensagemErro(e: ErroDados, lang: Language): string {
  const pt = lang === 'pt';
  switch (e.codigo) {
    case 'formato':
      return pt ? `Arquivo não reconhecido: ${e.detalhe}. Nada foi alterado.` : `File not recognized: ${e.detalhe}. Nothing was changed.`;
    case 'versaoFutura':
      return pt
        ? `Arquivo de uma versão mais nova do esquema (${e.versao}); esta versão entende até ${SCHEMA_VERSION}. Atualize o app. Nada foi alterado.`
        : `File from a newer schema version (${e.versao}); this version supports up to ${SCHEMA_VERSION}. Update the app. Nothing was changed.`;
    case 'versaoInvalida':
      return pt ? 'Versão do esquema inválida no arquivo. Nada foi alterado.' : 'Invalid schema version in file. Nothing was changed.';
    case 'campo':
      return pt ? `Dado inválido no arquivo (${e.detalhe}). Nada foi alterado.` : `Invalid data in file (${e.detalhe}). Nothing was changed.`;
    case 'hash':
      return pt
        ? 'O código de conferência (hash) não confere com o conteúdo: o arquivo foi alterado ou está danificado. Nada foi alterado.'
        : 'The check code (hash) does not match the content: the file was edited or damaged. Nothing was changed.';
  }
}

/** Importação de arquivo: texto bruto para estado validado, ou mensagem de rejeição. Não toca em nenhum estado. */
export async function lerImportacao(
  texto: string,
  lang: Language
): Promise<{ ok: true; estado: EstadoApp; versaoOrigem: number } | { ok: false; mensagem: string }> {
  const rejeita = (e: ErroDados) => ({ ok: false as const, mensagem: mensagemErro(e, lang) });
  if (texto.length > MAX_BYTES_IMPORTACAO) return rejeita({ codigo: 'formato', detalhe: 'arquivo grande demais' });
  let dados: unknown;
  try {
    dados = JSON.parse(texto);
  } catch {
    return rejeita({ codigo: 'formato', detalhe: 'JSON malformado' });
  }
  if (ehObjeto(dados) && dados.schemaVersion !== undefined && typeof dados.hash === 'string' && ehObjeto(dados.estado)) {
    const calculado = await hashDoEstado(dados.estado as unknown as EstadoApp);
    if (calculado !== null && calculado !== dados.hash) return rejeita({ codigo: 'hash' });
  }
  const r = migrar(dados);
  return r.ok ? { ok: true, estado: r.estado, versaoOrigem: r.versaoOrigem } : rejeita(r.erro);
}

// ---------------------------------------------------------------------------
// localStorage versionado, com backup antes de migrar e tolerância a dado corrompido
// ---------------------------------------------------------------------------
export interface CargaArmazenada {
  estado: EstadoApp | null;
  /** 'migrado': dado antigo convertido (cópia na chave de backup); 'corrompido' / 'versaoFutura': dado ignorado, cópia guardada. */
  aviso: 'migrado' | 'corrompido' | 'versaoFutura' | null;
}

function guardaBackup(st: StorageLike, nome: string, raw: string) {
  try {
    // Nunca sobrescreve um backup que já existe: a primeira cópia é a original.
    if (st.getItem(PREFIXO_BACKUP + nome) === null) st.setItem(PREFIXO_BACKUP + nome, raw);
  } catch {
    // sem espaço: o dado antigo continua na chave original, que nunca é apagada
  }
}

export function salvarEstado(st: StorageLike, estado: EstadoApp, agora = new Date()) {
  st.setItem(
    CHAVE_ATUAL,
    JSON.stringify({ schemaVersion: SCHEMA_VERSION, appVersion: APP_VERSION, salvoEm: agora.toISOString(), estado })
  );
}

/** Lê a chave atual e, na falta, a v1 e a legada. Chaves antigas nunca são apagadas. */
export function carregarEstadoSalvo(st: StorageLike, agora = new Date()): CargaArmazenada {
  let aviso: CargaArmazenada['aviso'] = null;
  for (const chave of [CHAVE_ATUAL, CHAVE_V1, CHAVE_LEGADA]) {
    let raw: string | null = null;
    try {
      raw = st.getItem(chave);
    } catch {
      return { estado: null, aviso };
    }
    if (!raw) continue;
    let dados: unknown = null;
    try {
      dados = JSON.parse(raw);
    } catch {
      // dado corrompido: cai no resultado abaixo
    }
    const r = migrar(dados, false);
    if (!r.ok) {
      guardaBackup(st, `invalido:${chave}:${agora.toISOString()}`, raw);
      aviso = r.erro.codigo === 'versaoFutura' ? 'versaoFutura' : 'corrompido';
      continue;
    }
    if (chave !== CHAVE_ATUAL || r.versaoOrigem < SCHEMA_VERSION) {
      guardaBackup(st, `${chave}:v${r.versaoOrigem}`, raw);
      try {
        salvarEstado(st, r.estado, agora);
      } catch {
        // sem espaço: segue com o estado em memória
      }
      return { estado: r.estado, aviso: 'migrado' };
    }
    return { estado: r.estado, aviso: null };
  }
  return { estado: null, aviso };
}
