import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { estadoExemplo, estadoVazio } from './exemplos';
import { armazenamentoLocal, carregar, salvar, type Carregado } from './persistencia';
import type { Aba, Estado } from './tipos';

type Secao = keyof Estado;

interface Interno {
  readonly estado: Estado;
  readonly aba: Aba;
  readonly aviso: 'descartado' | null;
}

type Acao =
  | { readonly tipo: 'atualizar'; readonly secao: Secao; readonly patch: object }
  | { readonly tipo: 'substituir'; readonly estado: Estado }
  | { readonly tipo: 'aba'; readonly aba: Aba }
  | { readonly tipo: 'fecharAviso' };

function redutor(s: Interno, a: Acao): Interno {
  switch (a.tipo) {
    case 'atualizar':
      return { ...s, estado: { ...s.estado, [a.secao]: { ...s.estado[a.secao], ...a.patch } } };
    case 'substituir':
      return { ...s, estado: a.estado };
    case 'aba':
      return { ...s, aba: a.aba };
    case 'fecharAviso':
      return { ...s, aviso: null };
  }
}

export interface Loja {
  readonly estado: Estado;
  readonly aba: Aba;
  readonly aviso: 'descartado' | null;
  atualizar<S extends Secao>(secao: S, patch: Partial<Estado[S]>): void;
  irPara(aba: Aba): void;
  restaurarExemplos(): void;
  limparDados(): void;
  fecharAviso(): void;
}

const Contexto = createContext<Loja | null>(null);

export function ProvedorEstado({ children, inicial }: { children: ReactNode; inicial?: Carregado }) {
  const [s, despachar] = useReducer(redutor, undefined, (): Interno => {
    const c = inicial ?? carregar(armazenamentoLocal());
    return { estado: c.estado, aba: c.aba, aviso: c.origem === 'descartado' ? 'descartado' : null };
  });

  useEffect(() => {
    salvar(armazenamentoLocal(), s.estado, s.aba);
  }, [s.estado, s.aba]);

  const atualizar = useCallback(<S extends Secao>(secao: S, patch: Partial<Estado[S]>) => {
    despachar({ tipo: 'atualizar', secao, patch });
  }, []);

  const loja = useMemo<Loja>(
    () => ({
      estado: s.estado,
      aba: s.aba,
      aviso: s.aviso,
      atualizar,
      irPara: (aba) => despachar({ tipo: 'aba', aba }),
      restaurarExemplos: () => despachar({ tipo: 'substituir', estado: estadoExemplo() }),
      limparDados: () => despachar({ tipo: 'substituir', estado: estadoVazio() }),
      fecharAviso: () => despachar({ tipo: 'fecharAviso' }),
    }),
    [s, atualizar],
  );

  return <Contexto.Provider value={loja}>{children}</Contexto.Provider>;
}

export function useLoja(): Loja {
  const l = useContext(Contexto);
  if (l === null) throw new Error('useLoja fora do ProvedorEstado');
  return l;
}
