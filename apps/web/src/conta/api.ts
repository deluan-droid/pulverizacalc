export interface UsuarioConta {
  id: string;
  email: string;
  nome: string;
  cidade: string;
  uf: string;
  telefone: string | null;
  google: boolean;
  comercial: boolean;
  aceitePendente: boolean;
}
export interface SituacaoConta {
  usuario: UsuarioConta | null;
  pendente: { email: string; nome: string } | null;
  cadastroAberto: boolean;
  google: boolean;
}
export interface ProjetoResumo {
  id: string;
  nome: string;
  atualizadoEm: string;
}

export class ErroConta extends Error {}

export async function pede<T>(metodo: string, rota: string, corpo?: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/api/${rota}`, {
      method: metodo,
      ...(corpo === undefined ? {} : { headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }),
    });
  } catch {
    throw new ErroConta('rede');
  }
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) throw new ErroConta(d?.erro ?? 'interno');
  return d as T;
}

/**
 * A senha digitada nunca sai do aparelho: vai para o servidor o resultado de 600 mil iterações de PBKDF2,
 * e lá ele ainda passa por outro hash com sal aleatório. Mudar qualquer valor daqui invalida as senhas já criadas.
 */
export async function derivarSenha(email: string, senha: string): Promise<string> {
  const enc = new TextEncoder();
  const salt = await crypto.subtle.digest('SHA-256', enc.encode(`pulverizacalc:v1:${email.trim().toLowerCase()}`));
  const chave = await crypto.subtle.importKey('raw', enc.encode(senha.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 }, chave, 256);
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
}
