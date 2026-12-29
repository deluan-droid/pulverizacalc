/**
 * Contas do PulverizaCalc: cadastro, entrada (senha ou Google), aceites, dados pessoais e projetos salvos.
 * Só atende /api/*; o resto do site é arquivo estático e não passa por aqui.
 * O cálculo não depende de nada deste arquivo.
 */
import { UFS, VERSAO_PRIVACIDADE, VERSAO_TERMOS } from '../src/conta/regras.ts';

interface Consulta {
  bind(...v: unknown[]): Consulta;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}
export interface Banco {
  prepare(sql: string): Consulta;
  batch(c: Consulta[]): Promise<unknown>;
}
export interface Env {
  DB: Banco;
  /** "aberto" libera contas novas. Qualquer outro valor mantém o cadastro fechado. */
  CADASTRO?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
}
interface Usuario {
  id: string;
  email: string;
  nome: string;
  cidade: string;
  uf: string;
  telefone: string | null;
  senha_hash: string | null;
  senha_sal: string | null;
  senha_iter: number | null;
  google_sub: string | null;
  criado_em: string;
}
type Corpo = Record<string, unknown>;

class Erro extends Error {
  constructor(readonly status: number, readonly codigo: string) {
    super(codigo);
  }
}

const DIA = 86_400;
const SESSAO_S = 30 * DIA;
const COOKIE_SESSAO = '__Host-sessao';
const COOKIE_PENDENTE = '__Host-pendente';
const COOKIE_GOOGLE = '__Host-google';
// O navegador já aplica 600 mil iterações antes de enviar (src/conta/api.ts). Aqui entra o sal aleatório
// de cada pessoa. shortcut: 20 mil cabem nos 10 ms de CPU do plano grátis; subir se o plano mudar (a contagem fica por usuário).
const ITERACOES = 20_000;
const MAX_CORPO = 16_384;
const MAX_PROJETO = 1_000_000; // o D1 aceita até 2 MB por linha
const MAX_PROJETOS = 100;

const agora = () => Math.floor(Date.now() / 1000);
const iso = () => new Date().toISOString();
const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
const deHex = (s: string) => Uint8Array.from(s.match(/../g) ?? [], (x) => parseInt(x, 16));
const aleatorio = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha256 = async (s: string) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
const resumo = async (s: string) => hex(await sha256(s));
const b64url = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

async function hashSenha(derivada: string, sal: string, iterations: number): Promise<string> {
  const chave = await crypto.subtle.importKey('raw', deHex(derivada), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: deHex(sal), iterations }, chave, 256));
}
function iguais(a: string, b: string): boolean {
  let d = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

const cookie = (nome: string, valor: string, maxAge: number) => `${nome}=${valor}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
function lerCookie(req: Request, nome: string): string | null {
  for (const p of (req.headers.get('cookie') ?? '').split(';')) {
    const [n, v] = p.trim().split('=');
    if (n === nome && v) return v;
  }
  return null;
}
function json(dados: unknown, status = 200, cookies: string[] = []): Response {
  const h = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  for (const c of cookies) h.append('set-cookie', c);
  return new Response(JSON.stringify(dados), { status, headers: h });
}
function redireciona(url: string, cookies: string[] = []): Response {
  const h = new Headers({ location: url, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' });
  for (const c of cookies) h.append('set-cookie', c);
  return new Response(null, { status: 302, headers: h });
}

async function lerCorpo(req: Request, max = MAX_CORPO): Promise<Corpo> {
  if (!(req.headers.get('content-type') ?? '').startsWith('application/json')) throw new Erro(415, 'formato');
  if (Number(req.headers.get('content-length') ?? 0) > max) throw new Erro(413, 'grande-demais');
  const texto = await req.text();
  if (new TextEncoder().encode(texto).length > max) throw new Erro(413, 'grande-demais');
  try {
    const v: unknown = JSON.parse(texto);
    if (v && typeof v === 'object' && !Array.isArray(v)) return v as Corpo;
  } catch {
    // cai no erro abaixo
  }
  throw new Erro(400, 'formato');
}

function campo(c: Corpo, nome: string, max: number): string {
  const v = c[nome];
  const s = typeof v === 'string' ? v.trim() : '';
  // eslint-disable-next-line no-control-regex
  if (!s || s.length > max || /[\u0000-\u001f\u007f]/.test(s)) throw new Erro(400, `campo-${nome}`);
  return s;
}
function lerEmail(c: Corpo): string {
  const e = campo(c, 'email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Erro(400, 'campo-email');
  return e;
}
function lerSenha(c: Corpo): string {
  if (typeof c.senha !== 'string' || !/^[0-9a-f]{64}$/.test(c.senha)) throw new Erro(400, 'campo-senha');
  return c.senha;
}
function lerPerfil(c: Corpo) {
  const uf = campo(c, 'uf', 2).toUpperCase();
  if (!(UFS as readonly string[]).includes(uf)) throw new Erro(400, 'campo-uf');
  let telefone: string | null = null;
  if (typeof c.telefone === 'string' && c.telefone.trim()) {
    telefone = campo(c, 'telefone', 25);
    if (!/^\+?[\d\s().-]+$/.test(telefone) || !/^\d{10,15}$/.test(telefone.replace(/\D/g, ''))) throw new Erro(400, 'campo-telefone');
  }
  return { nome: campo(c, 'nome', 120), cidade: campo(c, 'cidade', 120), uf, telefone };
}
/** Sem os dois aceites obrigatórios, na versão vigente, nada é gravado. */
function exigeAceites(c: Corpo) {
  if (c.termos !== true) throw new Erro(400, 'aceite-termos');
  if (c.privacidade !== true) throw new Erro(400, 'aceite-privacidade');
  if (c.versaoTermos !== VERSAO_TERMOS || c.versaoPrivacidade !== VERSAO_PRIVACIDADE) throw new Erro(409, 'versao-mudou');
}

/** Janela fixa por chave. A chave é guardada com hash: o banco não tem IP nem e-mail em claro. */
async function limita(env: Env, chave: string, max: number, janelaS: number) {
  const t = agora();
  const r = await env.DB.prepare(
    `INSERT INTO tentativas (chave, expira_em, qtd) VALUES (?1, ?2, 1)
     ON CONFLICT(chave) DO UPDATE SET qtd = CASE WHEN expira_em <= ?3 THEN 1 ELSE qtd + 1 END,
       expira_em = CASE WHEN expira_em <= ?3 THEN ?2 ELSE expira_em END RETURNING qtd`
  ).bind(await resumo(chave), t + janelaS, t).first<{ qtd: number }>();
  if (!r || r.qtd > max) throw new Erro(429, 'muitas-tentativas');
}
const ip = (req: Request) => req.headers.get('cf-connecting-ip') ?? 'local';

const gravaAceite = (env: Env, id: string, tipo: 'termos' | 'privacidade' | 'comercial', aceito: boolean) =>
  env.DB.prepare('INSERT INTO aceites (usuario_id, tipo, versao, aceito, em) VALUES (?, ?, ?, ?, ?)')
    .bind(id, tipo, tipo === 'termos' ? VERSAO_TERMOS : VERSAO_PRIVACIDADE, aceito ? 1 : 0, iso());

async function novaSessao(env: Env, usuarioId: string) {
  const token = aleatorio();
  return {
    grava: env.DB.prepare('INSERT INTO sessoes (token_hash, usuario_id, expira_em) VALUES (?, ?, ?)').bind(await resumo(token), usuarioId, agora() + SESSAO_S),
    cookie: cookie(COOKIE_SESSAO, token, SESSAO_S),
  };
}
async function limpaVencidos(env: Env) {
  const t = agora();
  await env.DB.batch(['sessoes', 'pendentes', 'tentativas'].map((x) => env.DB.prepare(`DELETE FROM ${x} WHERE expira_em <= ?`).bind(t)));
}

async function usuarioDaSessao(req: Request, env: Env): Promise<Usuario | null> {
  const token = lerCookie(req, COOKIE_SESSAO);
  if (!token) return null;
  return env.DB.prepare('SELECT u.* FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id WHERE s.token_hash = ? AND s.expira_em > ?')
    .bind(await resumo(token), agora()).first<Usuario>();
}
async function aceitesAtuais(env: Env, id: string) {
  const { results } = await env.DB.prepare('SELECT tipo, versao, aceito, em FROM aceites WHERE id IN (SELECT MAX(id) FROM aceites WHERE usuario_id = ? GROUP BY tipo)')
    .bind(id).all<{ tipo: string; versao: string; aceito: number; em: string }>();
  const de = (tipo: string) => results.find((a) => a.tipo === tipo);
  const vale = (tipo: string, versao: string) => de(tipo)?.aceito === 1 && de(tipo)?.versao === versao;
  return { pendente: !vale('termos', VERSAO_TERMOS) || !vale('privacidade', VERSAO_PRIVACIDADE), comercial: de('comercial')?.aceito === 1 };
}
async function visaoUsuario(env: Env, u: Usuario) {
  const a = await aceitesAtuais(env, u.id);
  return {
    id: u.id, email: u.email, nome: u.nome, cidade: u.cidade, uf: u.uf, telefone: u.telefone,
    google: u.google_sub !== null, comercial: a.comercial, aceitePendente: a.pendente,
  };
}
async function exigeUsuario(req: Request, env: Env): Promise<Usuario> {
  const u = await usuarioDaSessao(req, env);
  if (!u) throw new Erro(401, 'sem-sessao');
  return u;
}

const pendente = async (req: Request, env: Env) => {
  const token = lerCookie(req, COOKIE_PENDENTE);
  if (!token) return null;
  return env.DB.prepare('SELECT * FROM pendentes WHERE token_hash = ? AND expira_em > ?').bind(await resumo(token), agora())
    .first<{ token_hash: string; google_sub: string; email: string; nome: string }>();
};
const cadastroAberto = (env: Env) => env.CADASTRO === 'aberto';
const googleLigado = (env: Env) => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

async function criaUsuario(env: Env, c: Corpo, email: string, acesso: { senha: string } | { google: string; pendente: string }): Promise<Response> {
  const p = lerPerfil(c);
  const id = crypto.randomUUID();
  const t = iso();
  const sal = 'senha' in acesso ? aleatorio() : null;
  const hash = 'senha' in acesso && sal ? await hashSenha(acesso.senha, sal, ITERACOES) : null;
  const sessao = await novaSessao(env, id);
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO usuarios (id, email, nome, cidade, uf, telefone, senha_hash, senha_sal, senha_iter, google_sub, criado_em, atualizado_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, email, p.nome, p.cidade, p.uf, p.telefone, hash, sal, hash ? ITERACOES : null, 'google' in acesso ? acesso.google : null, t, t),
      gravaAceite(env, id, 'termos', true),
      gravaAceite(env, id, 'privacidade', true),
      // Só vale o "sim" explícito; ausente ou qualquer outro valor é gravado como recusa.
      gravaAceite(env, id, 'comercial', c.comercial === true),
      sessao.grava,
      ...('pendente' in acesso ? [env.DB.prepare('DELETE FROM pendentes WHERE token_hash = ?').bind(acesso.pendente)] : []),
    ]);
  } catch (e) {
    if (/UNIQUE/i.test(String(e))) throw new Erro(409, 'email-em-uso');
    throw e;
  }
  const u = await env.DB.prepare('SELECT * FROM usuarios WHERE id = ?').bind(id).first<Usuario>();
  return json({ usuario: await visaoUsuario(env, u!) }, 201, [sessao.cookie, cookie(COOKIE_PENDENTE, '', 0)]);
}

async function cadastrar(req: Request, env: Env) {
  if (!cadastroAberto(env)) throw new Erro(403, 'cadastro-fechado');
  await limita(env, `cadastro:${ip(req)}`, 10, 3600);
  const c = await lerCorpo(req);
  exigeAceites(c);
  return criaUsuario(env, c, lerEmail(c), { senha: lerSenha(c) });
}
async function completarGoogle(req: Request, env: Env) {
  if (!cadastroAberto(env)) throw new Erro(403, 'cadastro-fechado');
  const c = await lerCorpo(req);
  exigeAceites(c);
  const p = await pendente(req, env);
  if (!p) throw new Erro(401, 'google-expirou');
  return criaUsuario(env, c, p.email, { google: p.google_sub, pendente: p.token_hash });
}

async function entrar(req: Request, env: Env) {
  await limita(env, `entrar:${ip(req)}`, 30, 900);
  const c = await lerCorpo(req);
  const email = lerEmail(c);
  const senha = lerSenha(c);
  await limita(env, `entrar:${email}`, 10, 900);
  const u = await env.DB.prepare('SELECT * FROM usuarios WHERE email = ?').bind(email).first<Usuario>();
  // Mesmo trabalho e mesma resposta com e-mail inexistente ou conta só do Google.
  const calculado = await hashSenha(senha, u?.senha_sal ?? '00'.repeat(32), u?.senha_iter ?? ITERACOES);
  if (!u?.senha_hash || !iguais(calculado, u.senha_hash)) throw new Erro(401, 'credenciais');
  const sessao = await novaSessao(env, u.id);
  await sessao.grava.run();
  await limpaVencidos(env);
  return json({ usuario: await visaoUsuario(env, u) }, 200, [sessao.cookie]);
}
async function sair(req: Request, env: Env) {
  const token = lerCookie(req, COOKIE_SESSAO);
  if (token) await env.DB.prepare('DELETE FROM sessoes WHERE token_hash = ?').bind(await resumo(token)).run();
  return json({ ok: true }, 200, [cookie(COOKIE_SESSAO, '', 0), cookie(COOKIE_PENDENTE, '', 0)]);
}

// ---------------------------------------------------------------- Google (código de autorização + PKCE)
const retornoGoogle = (url: URL) => `${url.origin}/api/google/retorno`;

async function googleIniciar(req: Request, env: Env, url: URL) {
  if (!googleLigado(env)) throw new Erro(503, 'google-desligado');
  await limita(env, `google:${ip(req)}`, 30, 900);
  const state = aleatorio();
  const nonce = aleatorio();
  const verificador = aleatorio();
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID!, redirect_uri: retornoGoogle(url), response_type: 'code', scope: 'openid email profile',
    state, nonce, code_challenge: b64url(await sha256(verificador)), code_challenge_method: 'S256', prompt: 'select_account',
  });
  return redireciona(`https://accounts.google.com/o/oauth2/v2/auth?${q}`, [cookie(COOKIE_GOOGLE, `${state}.${nonce}.${verificador}`, 600)]);
}

async function googleRetorno(req: Request, env: Env, url: URL) {
  if (!googleLigado(env)) throw new Erro(503, 'google-desligado');
  const limpa = cookie(COOKIE_GOOGLE, '', 0);
  const falha = (codigo: string) => redireciona(`/?conta=${codigo}`, [limpa]);
  const [state, nonce, verificador] = (lerCookie(req, COOKIE_GOOGLE) ?? '').split('.');
  const code = url.searchParams.get('code');
  if (!state || !iguais(state, url.searchParams.get('state') ?? '') || !code) return falha('google-falhou');

  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      code, client_id: env.GOOGLE_CLIENT_ID!, client_secret: env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: retornoGoogle(url), grant_type: 'authorization_code', code_verifier: verificador,
    }),
  });
  if (!r.ok) return falha('google-falhou');
  // O id_token vem direto do Google por HTTPS, então a conferência é dos campos, sem precisar da assinatura (OpenID Connect Core 3.1.3.7).
  let d: { iss?: string; aud?: string; exp?: number; nonce?: string; sub?: string; email?: string; email_verified?: boolean; name?: string };
  try {
    const { id_token } = (await r.json()) as { id_token: string };
    const parte = id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(parte), (x) => x.charCodeAt(0))));
  } catch {
    return falha('google-falhou');
  }
  const valido = ['https://accounts.google.com', 'accounts.google.com'].includes(d.iss ?? '') && d.aud === env.GOOGLE_CLIENT_ID &&
    (d.exp ?? 0) > agora() && d.nonce === nonce && d.sub && d.email && d.email_verified === true;
  if (!valido) return falha('google-falhou');
  const sub = d.sub!;
  const email = d.email!.toLowerCase();

  let u = await env.DB.prepare('SELECT * FROM usuarios WHERE google_sub = ?').bind(sub).first<Usuario>();
  if (!u) {
    u = await env.DB.prepare('SELECT * FROM usuarios WHERE email = ?').bind(email).first<Usuario>();
    if (u?.google_sub) return falha('google-falhou');
    if (u) {
      // O cadastro por senha não confirma o e-mail; o Google confirma. Quem provou ser dono fica com a conta,
      // e a senha e as sessões anteriores caem, para ninguém deixar uma porta aberta no e-mail de outra pessoa.
      await env.DB.batch([
        env.DB.prepare('UPDATE usuarios SET google_sub = ?, senha_hash = NULL, senha_sal = NULL, senha_iter = NULL, atualizado_em = ? WHERE id = ?').bind(sub, iso(), u.id),
        env.DB.prepare('DELETE FROM sessoes WHERE usuario_id = ?').bind(u.id),
      ]);
    }
  }
  if (u) {
    const sessao = await novaSessao(env, u.id);
    await sessao.grava.run();
    await limpaVencidos(env);
    return redireciona('/?conta=ok', [sessao.cookie, limpa]);
  }
  if (!cadastroAberto(env)) return falha('cadastro-fechado');
  const token = aleatorio();
  await env.DB.prepare('INSERT INTO pendentes (token_hash, google_sub, email, nome, expira_em) VALUES (?, ?, ?, ?, ?)')
    .bind(await resumo(token), sub, email, (d.name ?? '').slice(0, 120), agora() + 900).run();
  return redireciona('/?conta=completar', [cookie(COOKIE_PENDENTE, token, 900), limpa]);
}

// ---------------------------------------------------------------- rotas protegidas
async function conta(req: Request, env: Env, rota: string): Promise<Response> {
  const u = await exigeUsuario(req, env);
  if (rota === 'POST /api/conta/aceitar') {
    exigeAceites(await lerCorpo(req));
    await env.DB.batch([gravaAceite(env, u.id, 'termos', true), gravaAceite(env, u.id, 'privacidade', true)]);
  } else if (rota === 'POST /api/conta/comercial') {
    const c = await lerCorpo(req);
    if (typeof c.aceito !== 'boolean') throw new Erro(400, 'formato');
    await gravaAceite(env, u.id, 'comercial', c.aceito).run();
  } else if (rota === 'PUT /api/conta/perfil') {
    const p = lerPerfil(await lerCorpo(req));
    await env.DB.prepare('UPDATE usuarios SET nome = ?, cidade = ?, uf = ?, telefone = ?, atualizado_em = ? WHERE id = ?').bind(p.nome, p.cidade, p.uf, p.telefone, iso(), u.id).run();
    Object.assign(u, p);
  } else if (rota === 'DELETE /api/conta') {
    await env.DB.prepare('DELETE FROM usuarios WHERE id = ?').bind(u.id).run();
    return json({ ok: true }, 200, [cookie(COOKIE_SESSAO, '', 0)]);
  } else if (rota === 'GET /api/conta/dados') {
    const aceites = await env.DB.prepare('SELECT tipo, versao, aceito, em FROM aceites WHERE usuario_id = ? ORDER BY id').bind(u.id).all();
    const projetos = await env.DB.prepare('SELECT nome, dados, atualizado_em FROM projetos WHERE usuario_id = ?').bind(u.id).all<{ nome: string; dados: string; atualizado_em: string }>();
    return json({
      usuario: { email: u.email, nome: u.nome, cidade: u.cidade, uf: u.uf, telefone: u.telefone, entraComGoogle: u.google_sub !== null, criadoEm: u.criado_em },
      aceites: aceites.results,
      projetos: projetos.results.map((p) => ({ ...p, dados: JSON.parse(p.dados) })),
    });
  } else throw new Erro(404, 'nao-encontrado');
  return json({ usuario: await visaoUsuario(env, u) });
}

async function projetos(req: Request, env: Env, caminho: string): Promise<Response> {
  const u = await exigeUsuario(req, env);
  if ((await aceitesAtuais(env, u.id)).pendente) throw new Erro(403, 'aceite-pendente');
  const id = caminho.slice('/api/projetos/'.length);
  if (!id) {
    if (req.method !== 'GET') throw new Erro(405, 'metodo');
    const { results } = await env.DB.prepare('SELECT id, nome, atualizado_em AS atualizadoEm FROM projetos WHERE usuario_id = ? ORDER BY atualizado_em DESC').bind(u.id).all();
    return json({ projetos: results });
  }
  if (!/^[0-9a-f-]{36}$/.test(id)) throw new Erro(400, 'formato');
  if (req.method === 'GET') {
    const p = await env.DB.prepare('SELECT nome, dados FROM projetos WHERE usuario_id = ? AND id = ?').bind(u.id, id).first<{ nome: string; dados: string }>();
    if (!p) throw new Erro(404, 'nao-encontrado');
    return json(p);
  }
  if (req.method === 'PUT') {
    const c = await lerCorpo(req, MAX_PROJETO);
    const nome = campo(c, 'nome', 120);
    if (!c.dados || typeof c.dados !== 'object') throw new Erro(400, 'formato');
    const r = await env.DB.prepare(
      `INSERT INTO projetos (id, usuario_id, nome, dados, atualizado_em)
       SELECT ?1, ?2, ?3, ?4, ?5 WHERE (SELECT COUNT(*) FROM projetos WHERE usuario_id = ?2 AND id <> ?1) < ${MAX_PROJETOS}
       ON CONFLICT(usuario_id, id) DO UPDATE SET nome = excluded.nome, dados = excluded.dados, atualizado_em = excluded.atualizado_em`
    ).bind(id, u.id, nome, JSON.stringify(c.dados), iso()).run();
    if (!r.meta.changes) throw new Erro(409, 'limite-projetos');
    return json({ ok: true });
  }
  if (req.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM projetos WHERE usuario_id = ? AND id = ?').bind(u.id, id).run();
    return json({ ok: true });
  }
  throw new Erro(405, 'metodo');
}

async function atende(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  // Contra pedido forjado por outro site, além do SameSite: quem altera dados precisa vir da própria origem.
  if (req.method !== 'GET' && req.headers.get('origin') !== url.origin) throw new Erro(403, 'origem');
  const rota = `${req.method} ${url.pathname}`;
  switch (rota) {
    case 'GET /api/conta': {
      const u = await usuarioDaSessao(req, env);
      const p = u ? null : await pendente(req, env);
      return json({ usuario: u && (await visaoUsuario(env, u)), pendente: p && { email: p.email, nome: p.nome }, cadastroAberto: cadastroAberto(env), google: googleLigado(env) });
    }
    case 'POST /api/conta/cadastrar': return cadastrar(req, env);
    case 'POST /api/conta/completar': return completarGoogle(req, env);
    case 'POST /api/conta/entrar': return entrar(req, env);
    case 'POST /api/conta/sair': return sair(req, env);
    case 'GET /api/google/iniciar': return googleIniciar(req, env, url);
    case 'GET /api/google/retorno': return googleRetorno(req, env, url);
  }
  if (url.pathname === '/api/conta' || url.pathname.startsWith('/api/conta/')) return conta(req, env, rota);
  if (url.pathname === '/api/projetos' || url.pathname.startsWith('/api/projetos/')) return projetos(req, env, url.pathname);
  throw new Erro(404, 'nao-encontrado');
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    try {
      return await atende(req, env);
    } catch (e) {
      if (e instanceof Erro) return json({ erro: e.codigo }, e.status);
      console.error('erro interno', e instanceof Error ? e.message : 'desconhecido');
      return json({ erro: 'interno' }, 500);
    }
  },
};
