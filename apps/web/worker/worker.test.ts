/** Servidor de contas contra um SQLite real com as migrações do D1. O Google é simulado na borda (fetch). */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VERSAO_PRIVACIDADE, VERSAO_TERMOS } from '../src/conta/regras';
import worker, { type Banco, type Env } from './index';

const BASE = 'https://app.teste';
const SENHA = 'a1'.repeat(32);
const migracoes = path.join(__dirname, '../migrations');

function bancoDeTeste(sq: DatabaseSync): Banco {
  const prepara = (sql: string, v: never[] = []): any => ({
    // O node:sqlite não liga ?1, ?2 por posição como o D1: troca cada um por ? e repete o valor.
    bind: (...x: never[]) => (/\?\d/.test(sql) ? prepara(sql.replace(/\?\d/g, '?'), (sql.match(/\?\d/g) ?? []).map((m) => x[Number(m[1]) - 1])) : prepara(sql, x)),
    first: async () => sq.prepare(sql).get(...v) ?? null,
    all: async () => ({ results: sq.prepare(sql).all(...v) }),
    run: async () => ({ meta: { changes: Number(sq.prepare(sql).run(...v).changes) } }),
  });
  return {
    prepare: prepara,
    batch: async (cs) => {
      sq.exec('BEGIN');
      try {
        for (const c of cs) await c.run();
        sq.exec('COMMIT');
      } catch (e) {
        sq.exec('ROLLBACK');
        throw e;
      }
    },
  };
}

let sq: DatabaseSync;
let env: Env;
beforeEach(() => {
  sq = new DatabaseSync(':memory:');
  for (const f of readdirSync(migracoes).sort()) sq.exec(readFileSync(path.join(migracoes, f), 'utf8'));
  env = { DB: bancoDeTeste(sq), CADASTRO: 'aberto', GOOGLE_CLIENT_ID: 'cliente', GOOGLE_CLIENT_SECRET: 'so-de-teste' };
});
afterEach(() => vi.unstubAllGlobals());

/** Navegador mínimo: guarda cookies e manda Origin. */
function navegador() {
  const pote = new Map<string, string>();
  return {
    pote,
    async pede(metodo: string, rota: string, corpo?: unknown, cab: Record<string, string> = {}) {
      const r = await worker.fetch(new Request(BASE + rota, {
        method: metodo,
        headers: { origin: BASE, cookie: [...pote].map(([k, v]) => `${k}=${v}`).join('; '), ...(corpo === undefined ? {} : { 'content-type': 'application/json' }), ...cab },
        body: corpo === undefined ? undefined : JSON.stringify(corpo),
      }), env);
      for (const c of r.headers.getSetCookie()) {
        const [k, v] = c.split(';')[0].split('=');
        if (v) pote.set(k, v);
        else pote.delete(k);
      }
      const texto = await r.text();
      return { status: r.status, cookies: r.headers.getSetCookie(), destino: r.headers.get('location'), corpo: texto ? JSON.parse(texto) : null };
    },
  };
}
const aceites = { termos: true, privacidade: true, versaoTermos: VERSAO_TERMOS, versaoPrivacidade: VERSAO_PRIVACIDADE };
const cadastro = (extra: object = {}) => ({ nome: 'Ana Teste', cidade: 'Maripá', uf: 'PR', email: 'Ana@Exemplo.com', telefone: '(44) 99999-0000', senha: SENHA, ...aceites, ...extra });
const linhas = (sql: string) => sq.prepare(sql).all() as Record<string, any>[];

describe('cadastro e aceites', () => {
  it('grava versão, data e hora dos aceites e nunca a senha recebida', async () => {
    const n = navegador();
    const r = await n.pede('POST', '/api/conta/cadastrar', cadastro({ comercial: true }));
    expect(r.status).toBe(201);
    expect(r.corpo.usuario).toMatchObject({ email: 'ana@exemplo.com', cidade: 'Maripá', uf: 'PR', comercial: true, aceitePendente: false });
    const a = linhas('SELECT * FROM aceites ORDER BY id');
    expect(a.map((x) => [x.tipo, x.versao, x.aceito])).toEqual([['termos', VERSAO_TERMOS, 1], ['privacidade', VERSAO_PRIVACIDADE, 1], ['comercial', VERSAO_PRIVACIDADE, 1]]);
    for (const x of a) expect(Math.abs(Date.now() - Date.parse(x.em))).toBeLessThan(10_000);
    const [u] = linhas('SELECT * FROM usuarios');
    expect(u.senha_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify([u, r.corpo])).not.toContain(SENHA);
    expect(JSON.stringify(r.corpo)).not.toContain(u.senha_hash);
    const c = r.cookies.find((x) => x.startsWith('__Host-sessao='))!;
    for (const parte of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/']) expect(c).toContain(parte);
    expect(linhas('SELECT token_hash FROM sessoes')[0].token_hash).not.toBe(n.pote.get('__Host-sessao'));
  });

  it.each([
    [{ termos: false }, 400, 'aceite-termos'],
    [{ termos: undefined }, 400, 'aceite-termos'],
    [{ termos: 'true' }, 400, 'aceite-termos'],
    [{ privacidade: false }, 400, 'aceite-privacidade'],
    [{ versaoTermos: 'velha' }, 409, 'versao-mudou'],
    [{ uf: 'XX' }, 400, 'campo-uf'],
    [{ cidade: ' ' }, 400, 'campo-cidade'],
    [{ email: 'sem-arroba' }, 400, 'campo-email'],
    [{ telefone: '123' }, 400, 'campo-telefone'],
    [{ senha: 'curta' }, 400, 'campo-senha'],
  ])('bloqueia no servidor %o', async (extra, status, erro) => {
    const r = await navegador().pede('POST', '/api/conta/cadastrar', cadastro(extra));
    expect([r.status, r.corpo.erro]).toEqual([status, erro]);
    expect(linhas('SELECT * FROM usuarios')).toHaveLength(0);
    expect(linhas('SELECT * FROM aceites')).toHaveLength(0);
  });

  it.each([[undefined], [false], ['sim'], [1]])('comercial %o vale como recusa e não bloqueia o uso', async (comercial) => {
    const n = navegador();
    const r = await n.pede('POST', '/api/conta/cadastrar', cadastro({ comercial }));
    expect([r.status, r.corpo.usuario.comercial]).toEqual([201, false]);
    expect(linhas("SELECT aceito FROM aceites WHERE tipo = 'comercial'")).toEqual([{ aceito: 0 }]);
    expect((await n.pede('GET', '/api/projetos')).status).toBe(200);
  });

  it('consentimento comercial pode ser revogado e o histórico fica', async () => {
    const n = navegador();
    await n.pede('POST', '/api/conta/cadastrar', cadastro({ comercial: true }));
    expect((await n.pede('POST', '/api/conta/comercial', { aceito: false })).corpo.usuario.comercial).toBe(false);
    expect(linhas("SELECT aceito FROM aceites WHERE tipo = 'comercial' ORDER BY id")).toEqual([{ aceito: 1 }, { aceito: 0 }]);
  });

  it('e-mail repetido dá 409, sem gravar pela metade; telefone é opcional', async () => {
    expect((await navegador().pede('POST', '/api/conta/cadastrar', cadastro({ telefone: '' }))).status).toBe(201);
    const r = await navegador().pede('POST', '/api/conta/cadastrar', cadastro({ email: 'ANA@exemplo.com' }));
    expect([r.status, r.corpo.erro]).toEqual([409, 'email-em-uso']);
    expect(linhas('SELECT * FROM aceites')).toHaveLength(3);
  });

  it('cadastro fechado barra senha e Google, mas quem já tem conta entra', async () => {
    await navegador().pede('POST', '/api/conta/cadastrar', cadastro());
    env.CADASTRO = undefined;
    expect((await navegador().pede('POST', '/api/conta/cadastrar', cadastro({ email: 'b@b.co' }))).corpo.erro).toBe('cadastro-fechado');
    expect((await navegador().pede('POST', '/api/conta/completar', cadastro())).corpo.erro).toBe('cadastro-fechado');
    expect((await navegador().pede('POST', '/api/conta/entrar', { email: 'ana@exemplo.com', senha: SENHA })).status).toBe(200);
  });
});

describe('entrada e sessão', () => {
  it('entra, sai e a sessão antiga deixa de valer', async () => {
    await navegador().pede('POST', '/api/conta/cadastrar', cadastro());
    const n = navegador();
    expect((await n.pede('POST', '/api/conta/entrar', { email: ' ANA@exemplo.com ', senha: SENHA })).status).toBe(200);
    const velho = new Map(n.pote);
    expect((await n.pede('GET', '/api/conta')).corpo.usuario.nome).toBe('Ana Teste');
    await n.pede('POST', '/api/conta/sair');
    expect(n.pote.size).toBe(0);
    velho.forEach((v, k) => n.pote.set(k, v));
    expect((await n.pede('GET', '/api/projetos')).status).toBe(401);
  });

  it('senha errada e e-mail inexistente têm a mesma resposta; sessão vencida não vale', async () => {
    const dono = navegador();
    await dono.pede('POST', '/api/conta/cadastrar', cadastro());
    const a = await navegador().pede('POST', '/api/conta/entrar', { email: 'ana@exemplo.com', senha: 'b2'.repeat(32) });
    const b = await navegador().pede('POST', '/api/conta/entrar', { email: 'nao@existe.com', senha: SENHA });
    expect([a.status, a.corpo]).toEqual([401, { erro: 'credenciais' }]);
    expect([b.status, b.corpo]).toEqual([a.status, a.corpo]);
    sq.exec('UPDATE sessoes SET expira_em = 1');
    expect((await dono.pede('GET', '/api/projetos')).status).toBe(401);
  });

  it('muitas tentativas no mesmo e-mail param em 429, mesmo com a senha certa e IP trocado', async () => {
    await navegador().pede('POST', '/api/conta/cadastrar', cadastro());
    const tenta = (i: number, senha: string) => navegador().pede('POST', '/api/conta/entrar', { email: 'ana@exemplo.com', senha }, { 'cf-connecting-ip': `10.0.0.${i}` });
    for (let i = 0; i < 10; i++) expect((await tenta(i, 'b2'.repeat(32))).status).toBe(401);
    expect((await tenta(99, SENHA)).status).toBe(429);
    expect(JSON.stringify(linhas('SELECT chave FROM tentativas'))).not.toContain('ana@');
    sq.exec('UPDATE tentativas SET expira_em = 1');
    expect((await tenta(99, SENHA)).status).toBe(200);
  });

  it('recusa outra origem, corpo que não é JSON e corpo grande', async () => {
    const n = navegador();
    expect((await n.pede('POST', '/api/conta/cadastrar', cadastro(), { origin: 'https://outro.teste' })).corpo.erro).toBe('origem');
    expect((await n.pede('POST', '/api/conta/entrar', {}, { 'content-type': 'text/plain' })).status).toBe(415);
    expect((await n.pede('POST', '/api/conta/entrar', { x: 'x'.repeat(20_000) })).status).toBe(413);
  });
});

describe('rotas protegidas', () => {
  it.each([
    ['GET', '/api/projetos'], ['PUT', `/api/projetos/${crypto.randomUUID()}`], ['DELETE', `/api/projetos/${crypto.randomUUID()}`],
    ['GET', '/api/conta/dados'], ['PUT', '/api/conta/perfil'], ['POST', '/api/conta/comercial'], ['POST', '/api/conta/aceitar'], ['DELETE', '/api/conta'],
  ])('%s %s exige sessão', async (m, rota) => {
    const r = await navegador().pede(m, rota, m === 'GET' ? undefined : {});
    expect([r.status, r.corpo.erro]).toEqual([401, 'sem-sessao']);
  });

  it('cada pessoa só enxerga os próprios projetos, mesmo sabendo o id', async () => {
    const [a, b] = [navegador(), navegador()];
    await a.pede('POST', '/api/conta/cadastrar', cadastro());
    await b.pede('POST', '/api/conta/cadastrar', cadastro({ email: 'b@b.co' }));
    const rota = `/api/projetos/${crypto.randomUUID()}`;
    expect((await a.pede('PUT', rota, { nome: 'Talhão 04', dados: { v: 1 } })).status).toBe(200);
    expect((await b.pede('GET', rota)).status).toBe(404);
    await b.pede('PUT', rota, { nome: 'Invasão', dados: { v: 2 } });
    await b.pede('DELETE', rota);
    const lido = await a.pede('GET', rota);
    expect([lido.corpo.nome, JSON.parse(lido.corpo.dados)]).toEqual(['Talhão 04', { v: 1 }]);
    expect((await a.pede('GET', '/api/projetos')).corpo.projetos).toHaveLength(1);
  });

  it('limite de 100 projetos barra o novo e ainda deixa atualizar os que existem', async () => {
    const n = navegador();
    await n.pede('POST', '/api/conta/cadastrar', cadastro());
    const ids = Array.from({ length: 100 }, () => crypto.randomUUID());
    for (const id of ids) await n.pede('PUT', `/api/projetos/${id}`, { nome: 'p', dados: {} });
    expect((await n.pede('PUT', `/api/projetos/${crypto.randomUUID()}`, { nome: 'p', dados: {} })).corpo.erro).toBe('limite-projetos');
    expect((await n.pede('PUT', `/api/projetos/${ids[0]}`, { nome: 'novo nome', dados: {} })).status).toBe(200);
  });

  it('versão nova dos textos bloqueia os projetos até novo aceite', async () => {
    const n = navegador();
    await n.pede('POST', '/api/conta/cadastrar', cadastro());
    sq.exec("UPDATE aceites SET versao = 'velha' WHERE tipo = 'termos'");
    expect((await n.pede('GET', '/api/projetos')).corpo.erro).toBe('aceite-pendente');
    expect((await n.pede('POST', '/api/conta/aceitar', { ...aceites, privacidade: false })).status).toBe(400);
    expect((await n.pede('POST', '/api/conta/aceitar', aceites)).corpo.usuario.aceitePendente).toBe(false);
    expect((await n.pede('GET', '/api/projetos')).status).toBe(200);
  });

  it('atualiza o perfil, baixa os dados e exclui tudo', async () => {
    const n = navegador();
    await n.pede('POST', '/api/conta/cadastrar', cadastro());
    await n.pede('PUT', `/api/projetos/${crypto.randomUUID()}`, { nome: 'p', dados: { a: 1 } });
    expect((await n.pede('PUT', '/api/conta/perfil', { nome: 'Ana B', cidade: 'Toledo', uf: 'pr', telefone: '' })).corpo.usuario).toMatchObject({ cidade: 'Toledo', uf: 'PR', telefone: null });
    const d = (await n.pede('GET', '/api/conta/dados')).corpo;
    expect([d.usuario.nome, d.aceites.length, d.projetos[0].dados]).toEqual(['Ana B', 3, { a: 1 }]);
    expect(JSON.stringify(d)).not.toMatch(/senha_|token/);
    expect((await n.pede('DELETE', '/api/conta')).status).toBe(200);
    for (const t of ['usuarios', 'sessoes', 'aceites', 'projetos']) expect(linhas(`SELECT * FROM ${t}`), t).toHaveLength(0);
  });
});

describe('Google', () => {
  /** Faz a ida e a volta; `muda` altera o que o Google responderia. */
  async function peloGoogle(n: ReturnType<typeof navegador>, muda: object = {}, stateFalso?: string) {
    const ida = await n.pede('GET', '/api/google/iniciar');
    const q = new URL(ida.destino!).searchParams;
    expect([q.get('redirect_uri'), q.get('code_challenge_method')]).toEqual([`${BASE}/api/google/retorno`, 'S256']);
    const campos = { iss: 'https://accounts.google.com', aud: 'cliente', exp: Date.now() / 1000 + 600, nonce: q.get('nonce'), sub: 'g-1', email: 'Ana@Exemplo.com', email_verified: true, name: 'Ana João', ...muda };
    vi.stubGlobal('fetch', async (_u: string, o: { body: URLSearchParams }) => {
      const h = Buffer.from(await crypto.subtle.digest('SHA-256', Buffer.from(o.body.get('code_verifier')!))).toString('base64url');
      expect(h).toBe(q.get('code_challenge'));
      return Response.json({ id_token: `x.${Buffer.from(JSON.stringify(campos)).toString('base64url')}.y` });
    });
    return n.pede('GET', `/api/google/retorno?code=abc&state=${stateFalso ?? q.get('state')}`);
  }

  it('conta nova só nasce depois de cidade/UF e aceites; depois entra direto', async () => {
    const n = navegador();
    expect((await peloGoogle(n)).destino).toBe('/?conta=completar');
    expect(linhas('SELECT * FROM usuarios')).toHaveLength(0);
    expect((await n.pede('GET', '/api/conta')).corpo.pendente).toEqual({ email: 'ana@exemplo.com', nome: 'Ana João' });
    expect((await n.pede('POST', '/api/conta/completar', cadastro({ termos: false }))).corpo.erro).toBe('aceite-termos');
    const r = await n.pede('POST', '/api/conta/completar', cadastro({ email: 'outra@pessoa.com' }));
    expect([r.status, r.corpo.usuario.email, r.corpo.usuario.google]).toEqual([201, 'ana@exemplo.com', true]);
    expect(linhas('SELECT * FROM pendentes')).toHaveLength(0);
    expect((await peloGoogle(navegador())).destino).toBe('/?conta=ok');
  });

  it.each([
    [{ aud: 'outro' }], [{ iss: 'https://falso' }], [{ exp: 1 }], [{ nonce: 'x' }], [{ email_verified: false }],
  ])('recusa resposta com %o', async (muda) => {
    const n = navegador();
    expect((await peloGoogle(n, muda)).destino).toBe('/?conta=google-falhou');
    expect(n.pote.has('__Host-sessao')).toBe(false);
  });

  it('recusa state trocado e avisa quando não está configurado', async () => {
    expect((await peloGoogle(navegador(), {}, 'f'.repeat(64))).destino).toBe('/?conta=google-falhou');
    env.GOOGLE_CLIENT_SECRET = undefined;
    expect((await navegador().pede('GET', '/api/google/iniciar')).corpo.erro).toBe('google-desligado');
    expect((await navegador().pede('GET', '/api/conta')).corpo.google).toBe(false);
  });

  it('dono do e-mail provado pelo Google assume a conta e derruba senha e sessões antigas', async () => {
    const quemCadastrou = navegador();
    await quemCadastrou.pede('POST', '/api/conta/cadastrar', cadastro());
    const n = navegador();
    expect((await peloGoogle(n)).destino).toBe('/?conta=ok');
    expect((await quemCadastrou.pede('GET', '/api/projetos')).status).toBe(401);
    expect((await navegador().pede('POST', '/api/conta/entrar', { email: 'ana@exemplo.com', senha: SENHA })).status).toBe(401);
    expect((await n.pede('GET', '/api/projetos')).status).toBe(200);
  });
});
