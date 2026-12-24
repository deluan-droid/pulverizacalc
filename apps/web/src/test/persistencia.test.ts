/**
 * Persistência: estado, hash, exportar e importar, migração e localStorage versionado.
 * O arquivo importado é dado não confiável: rejeição não pode mudar nada.
 */
import { describe, expect, it } from 'vitest';
import { cloneDefaultLimiares } from '../data/limiares';
import {
  CHAVE_ATUAL,
  CHAVE_LEGADA,
  CHAVE_V1,
  PREFIXO_BACKUP,
  canonicalJson,
  carregarEstadoSalvo,
  criarPacote,
  hashDoEstado,
  lerImportacao,
  migrar,
  montarEstado,
  salvarEstado,
  sanitizeRegistros,
  type EstadoApp,
  type RegistroOperacao,
  type StorageLike,
} from '../persistencia/estado';
import { APP_VERSION, SCHEMA_VERSION, getInitialExampleInputs } from '../utils/calculations';
import pkg from '../../package.json';

const memoria = (ini: Record<string, string> = {}): StorageLike & { dados: Record<string, string> } => {
  const dados = { ...ini };
  return { dados, getItem: (k) => (k in dados ? dados[k] : null), setItem: (k, v) => void (dados[k] = v) };
};

const registro = (): RegistroOperacao => ({
  id: 'r1',
  criadoEm: '2026-12-20T10:00:00.000Z',
  talhao: 'T1',
  cultura: 'soja',
  produtoInformado: 'informado pelo usuário',
  bicoId: 'x',
  avisos: ['vento acima do limite informado'],
  condicoes: { vento: 12, temp: null, umidade: 60, deltaT: null },
  limites: { ventoMax: 10, tempMax: null, umidadeMin: null, deltaTMax: null },
});

function estadoExemplo(): EstadoApp {
  const limiares = cloneDefaultLimiares();
  limiares.calibracaoDesvioVerdePct = { ...limiares.calibracaoDesvioVerdePct, valor: 7 };
  return montarEstado({
    language: 'pt',
    inputs: getInitialExampleInputs('pt'),
    limiares,
    bicosCustom: [],
    historico: [],
    highContrast: true,
    registrosOperacao: [registro()],
    favoritos: ['a', 'b'],
  });
}

describe('versões e hash', () => {
  it('a versão do app é a do package.json', () => {
    expect(APP_VERSION).toBe(pkg.version);
  });

  it('JSON canônico não depende da ordem das chaves', () => {
    expect(canonicalJson({ b: 1, a: { d: [1, { z: 1, y: 2 }], c: null } })).toBe(canonicalJson({ a: { c: null, d: [1, { y: 2, z: 1 }] }, b: 1 }));
    expect(canonicalJson({ a: NaN, b: undefined })).toBe('{"a":null}');
  });

  it('hash SHA-256 conhecido', async () => {
    const { sha256Hex } = await import('../persistencia/estado');
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});

describe('exportar e importar (ida e volta)', () => {
  it('mesmo estado e mesmo hash', async () => {
    const estado = estadoExemplo();
    const pacote = await criarPacote(estado);
    expect(pacote.schemaVersion).toBe(SCHEMA_VERSION);
    expect(pacote.appVersion).toBe(APP_VERSION);
    expect(pacote.hash).toMatch(/^[0-9a-f]{64}$/);
    const lido = await lerImportacao(JSON.stringify(pacote, null, 2), 'pt');
    expect(lido.ok).toBe(true);
    if (!lido.ok) return;
    expect(lido.estado).toEqual(estado);
    expect(await hashDoEstado(lido.estado)).toBe(pacote.hash);
    expect(lido.estado.registrosOperacao[0].condicoes.temp).toBeNull();
  });

  it('a ida e volta também vale em inglês', async () => {
    const e = { ...estadoExemplo(), language: 'en' as const, inputs: getInitialExampleInputs('en') };
    const lido = await lerImportacao(JSON.stringify(await criarPacote(e)), 'pt');
    expect(lido.ok && lido.estado).toEqual(e);
  });
});

describe('importação rejeita dado ruim sem mudar nada', () => {
  const rejeita = async (texto: string) => {
    const r = await lerImportacao(texto, 'pt');
    expect(r.ok).toBe(false);
    return r.ok ? '' : r.mensagem;
  };
  it('JSON malformado, lista, número e vazio', async () => {
    expect(await rejeita('{ nao é json')).toMatch(/malformado/);
    expect(await rejeita('[]')).toMatch(/não reconhecido/);
    expect(await rejeita('42')).toMatch(/não reconhecido/);
    expect(await rejeita('')).toMatch(/malformado/);
  });
  it('versão futura do esquema', async () => {
    const p = await criarPacote(estadoExemplo());
    expect(await rejeita(JSON.stringify({ ...p, schemaVersion: SCHEMA_VERSION + 1 }))).toMatch(/mais nova/);
    expect(await rejeita(JSON.stringify({ schema_version: 99, inputs: {} }))).toMatch(/mais nova/);
  });
  it('versão inválida', async () => {
    const p = await criarPacote(estadoExemplo());
    expect(await rejeita(JSON.stringify({ ...p, schemaVersion: 'oito' }))).toMatch(/inválida/);
    expect(await rejeita(JSON.stringify({ ...p, schemaVersion: 2.5 }))).toMatch(/inválida/);
  });
  it('tipos errados e faixas', async () => {
    const p = await criarPacote(estadoExemplo());
    const com = (mudanca: (e: Record<string, unknown>) => void) => {
      const c = JSON.parse(JSON.stringify(p));
      mudanca(c.estado);
      c.hash = null; // o hash não é o assunto aqui
      return JSON.stringify(c);
    };
    expect(await rejeita(com((e) => ((e.inputs as Record<string, unknown>).speed = 12)))).toMatch(/inputs\.speed/);
    expect(await rejeita(com((e) => (e.inputs = 'texto')))).toMatch(/inputs/);
    expect(await rejeita(com((e) => (e.language = 'fr')))).toMatch(/language/);
    expect(await rejeita(com((e) => (e.limiares = { calibracaoDesvioVerdePct: 99999 })))).toMatch(/fora da faixa/);
    expect(await rejeita(com((e) => (e.limiares = { calibracaoDesvioVerdePct: '7' })))).toMatch(/esperado número/);
    expect(await rejeita(com((e) => (e.historico = [{ id: 1 }])))).toMatch(/historico\[0\]/);
    expect(await rejeita(com((e) => (e.registrosOperacao = 'x')))).toMatch(/registrosOperacao/);
    expect(await rejeita(com((e) => (e.favoritos = [1])))).toMatch(/favoritos/);
    expect(await rejeita(com((e) => (e.highContrast = 'sim')))).toMatch(/highContrast/);
  });
  it('hash que não confere (arquivo editado)', async () => {
    const p = await criarPacote(estadoExemplo());
    const editado = JSON.parse(JSON.stringify(p));
    editado.estado.favoritos.push('c');
    expect(await rejeita(JSON.stringify(editado))).toMatch(/hash/);
  });
  it('o conteúdo do arquivo nunca é executado: chaves estranhas são ignoradas', async () => {
    const p = await criarPacote(estadoExemplo());
    const c = JSON.parse(JSON.stringify(p));
    c.estado.__proto__ = { x: 1 };
    c.estado.inputs.constructor = 'x';
    c.estado.script = 'alert(1)';
    c.hash = null;
    const r = await lerImportacao(JSON.stringify(c), 'pt');
    expect(r.ok).toBe(true);
    if (r.ok) expect(JSON.stringify(r.estado)).not.toContain('alert(1)');
  });
});

describe('migração em sequência (função pura)', () => {
  const corpoV7 = () => ({
    schema_version: 7,
    app_version: '2.0.0',
    saved_at: '2026-12-01T00:00:00.000Z',
    language: 'pt',
    inputs: { speed: '7,5', nozzleFlow: '1,2' },
    limiares: { calibracaoDesvioVerdePct: 8 },
    bicosCustom: [],
    historico: [],
    highContrast: true,
  });

  it('v7 vira a versão atual, preenchendo o que faltava', () => {
    const r = migrar(corpoV7());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.versaoOrigem).toBe(7);
    expect(r.estado.inputs.speed).toBe('7,5');
    expect(r.estado.limiares).toEqual({ calibracaoDesvioVerdePct: 8 });
    expect(r.estado.registrosOperacao).toEqual([]);
    expect(r.estado.favoritos).toEqual([]);
    expect(r.estado.highContrast).toBe(true);
    expect(r.estado.inputs.targetVolume).toBe(getInitialExampleInputs('pt').targetVolume);
  });

  it('v1 (esquema mais antigo) vira a versão atual', () => {
    const r = migrar({ schema_version: 1, language: 'en', inputs: { speed: '7.5' } });
    expect(r.ok && r.estado.language).toBe('en');
    expect(r.ok && r.versaoOrigem).toBe(1);
  });

  it('formato legado sem schema_version (chave pulverizacalc_saved_v1)', () => {
    const r = migrar({ inputs: { nozzleFlow: '1,2', speed: '6' } });
    expect(r.ok).toBe(true);
    expect(r.ok && r.versaoOrigem).toBe(0);
    expect(r.ok && r.estado.inputs.speed).toBe('6');
  });

  it('a versão atual passa direto e a migração é idempotente', () => {
    const e = estadoExemplo();
    const a = migrar({ schemaVersion: SCHEMA_VERSION, estado: e });
    expect(a.ok && a.estado).toEqual(e);
    const b = a.ok ? migrar({ schemaVersion: SCHEMA_VERSION, estado: a.estado }) : a;
    expect(b.ok && b.estado).toEqual(e);
  });

  it('dado sem formato reconhecível ou de versão futura é recusado', () => {
    expect(migrar(null).ok).toBe(false);
    expect(migrar({ foo: 1 }).ok).toBe(false);
    expect(migrar({ schemaVersion: 999, estado: {} }).ok).toBe(false);
  });
});

describe('localStorage versionado', () => {
  it('migra a chave v1 para a v2, guarda cópia e não apaga a original', () => {
    const raw = JSON.stringify({ schema_version: 7, language: 'pt', inputs: { speed: '9' }, historico: [], bicosCustom: [], limiares: {}, highContrast: false });
    const st = memoria({ [CHAVE_V1]: raw });
    const c = carregarEstadoSalvo(st);
    expect(c.aviso).toBe('migrado');
    expect(c.estado?.inputs.speed).toBe('9');
    expect(st.dados[PREFIXO_BACKUP + `${CHAVE_V1}:v7`]).toBe(raw);
    expect(st.dados[CHAVE_V1]).toBe(raw);
    expect(JSON.parse(st.dados[CHAVE_ATUAL]).schemaVersion).toBe(SCHEMA_VERSION);
    // segunda leitura vem direto da chave nova, sem aviso
    const c2 = carregarEstadoSalvo(st);
    expect(c2.aviso).toBeNull();
    expect(c2.estado).toEqual(c.estado);
  });

  it('migra a chave legada', () => {
    const raw = JSON.stringify({ inputs: { nozzleFlow: '1,2', speed: '5' } });
    const st = memoria({ [CHAVE_LEGADA]: raw });
    const c = carregarEstadoSalvo(st);
    expect(c.estado?.inputs.speed).toBe('5');
    expect(st.dados[PREFIXO_BACKUP + `${CHAVE_LEGADA}:v0`]).toBe(raw);
  });

  it('dado corrompido não derruba: aviso, cópia guardada, nada apagado', () => {
    const st = memoria({ [CHAVE_ATUAL]: '{ quebrado' });
    const c = carregarEstadoSalvo(st, new Date('2026-12-23T00:00:00Z'));
    expect(c.estado).toBeNull();
    expect(c.aviso).toBe('corrompido');
    expect(Object.entries(st.dados).some(([k, v]) => k.startsWith(PREFIXO_BACKUP) && v === '{ quebrado')).toBe(true);
    expect(st.dados[CHAVE_ATUAL]).toBe('{ quebrado');
  });

  it('chave nova corrompida cai na v1 que ainda está boa', () => {
    const raw = JSON.stringify({ schema_version: 7, language: 'pt', inputs: { speed: '4' } });
    const c = carregarEstadoSalvo(memoria({ [CHAVE_ATUAL]: 'xx', [CHAVE_V1]: raw }));
    expect(c.estado?.inputs.speed).toBe('4');
  });

  it('versão futura guardada: aviso próprio e cópia', () => {
    const raw = JSON.stringify({ schemaVersion: 99, estado: {} });
    const st = memoria({ [CHAVE_ATUAL]: raw });
    const c = carregarEstadoSalvo(st);
    expect(c.aviso).toBe('versaoFutura');
    expect(c.estado).toBeNull();
  });

  it('salvar e ler dá o mesmo estado; sem nada salvo, estado nulo e sem aviso', () => {
    const st = memoria();
    expect(carregarEstadoSalvo(st)).toEqual({ estado: null, aviso: null });
    const e = estadoExemplo();
    salvarEstado(st, e);
    expect(carregarEstadoSalvo(st).estado).toEqual(e);
  });
});

describe('registros de operação: ausente é null, nunca NaN', () => {
  it('NaN e texto viram null; JSON antigo com null continua null', () => {
    const r = sanitizeRegistros([{ id: 'a', condicoes: { vento: NaN, temp: 20, umidade: null, x: 'abc' }, limites: {} }, { semId: 1 }]);
    expect(r).toHaveLength(1);
    expect(r[0].condicoes).toEqual({ vento: null, temp: 20, umidade: null, x: null });
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
  });
});
