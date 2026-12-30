import React, { useEffect, useRef, useState } from 'react';
import type { Language } from '../types/calculator';
import { derivarSenha, ErroConta, pede, type ProjetoResumo, type SituacaoConta, type UsuarioConta } from './api';
import { SENHA_MIN, UFS, VERSAO_PRIVACIDADE, VERSAO_TERMOS } from './regras';
import { TextoLegal } from './TextosLegais';
import { TEXTOS, textoErro } from './textos';

type Tela = 'entrar' | 'criar' | 'completar' | 'conta';
type Legal = 'termos' | 'privacidade';

interface Props {
  lang: Language;
  /** Cálculo da tela no mesmo pacote da exportação em JSON. */
  obterPacote: () => Promise<unknown>;
  /** Abre um pacote pela mesma validação da importação em JSON. */
  abrirPacote: (json: string) => Promise<void>;
}

const CAMPO = 'h-10 md:h-9 w-full px-2.5 rounded-[3px] border border-[#8A8A96] bg-white/90 text-sm text-[#1A1A1A] focus:outline-2 focus:outline-offset-1 focus:outline-[#2F7D32]';
const PRINCIPAL = 'h-10 md:h-9 px-4 rounded-[3px] bg-[#2F7D32] text-white text-sm font-semibold cursor-pointer hover:bg-[#256428] disabled:opacity-60 disabled:cursor-default';
const SECUNDARIO = 'min-h-10 md:min-h-8 px-3 rounded-[3px] border border-[#D4D4DC] bg-white text-xs font-semibold text-[#1A1A1A] cursor-pointer hover:bg-[#ECECF1] disabled:opacity-60';
const LINK = 'underline font-semibold text-[#2F7D32] cursor-pointer';
const aceitesVigentes = { termos: true, privacidade: true, versaoTermos: VERSAO_TERMOS, versaoPrivacidade: VERSAO_PRIVACIDADE };

const Rotulo: React.FC<{ texto: string; children: React.ReactNode }> = ({ texto, children }) => (
  <label className="flex flex-col gap-1 text-xs font-semibold text-[#1A1A1A]">
    {texto}
    {children}
  </label>
);

export default function Conta({ lang, obterPacote, abrirPacote }: Props) {
  const t = TEXTOS[lang];
  const janela = useRef<HTMLDialogElement>(null);
  const [sit, setSit] = useState<SituacaoConta | null>(null);
  const [tela, setTela] = useState<Tela>('entrar');
  const [legal, setLegal] = useState<Legal | null>(null);
  const [verSenha, setVerSenha] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [projetos, setProjetos] = useState<ProjetoResumo[] | null>(null);
  const u = sit?.usuario ?? null;

  const setUsuario = (usuario: UsuarioConta | null) => {
    setSit((s) => s && { ...s, usuario, pendente: null });
    setProjetos(null);
  };

  /** Executa um pedido com estado de espera e mensagem de erro. */
  const faz = async (acao: () => Promise<void>) => {
    setOcupado(true);
    setErro(null);
    setOk(false);
    try {
      await acao();
    } catch (e) {
      const codigo = e instanceof ErroConta ? e.message : 'interno';
      if (codigo === 'sem-sessao') {
        setUsuario(null);
        setTela('entrar');
      }
      setErro(codigo);
    } finally {
      setOcupado(false);
    }
  };

  const abrir = (qual: Tela) => {
    setTela(qual);
    setLegal(null);
    setErro(null);
    setOk(false);
    if (!janela.current?.open) janela.current?.showModal();
  };

  const carregar = async () => {
    const s = await pede<SituacaoConta>('GET', 'conta');
    setSit(s);
    return s;
  };

  useEffect(() => {
    const url = new URL(location.href);
    const volta = url.searchParams.get('conta');
    if (volta) {
      url.searchParams.delete('conta');
      history.replaceState(null, '', url);
    }
    carregar()
      .then((s) => {
        if (volta === 'completar' && s.pendente) abrir('completar');
        else if (volta === 'ok' && s.usuario) abrir('conta');
        else if (volta && volta !== 'ok') {
          abrir('entrar');
          setErro(volta === 'completar' ? 'google-expirou' : volta);
        }
      })
      // Sem servidor o programa segue igual; o erro aparece se a pessoa tentar entrar.
      .catch(() => undefined);
    // só na abertura da página
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const listar = async () => setProjetos((await pede<{ projetos: ProjetoResumo[] }>('GET', 'projetos')).projetos);
  useEffect(() => {
    if (tela === 'conta' && u && !u.aceitePendente && projetos === null) void faz(listar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tela, u, projetos]);

  const enviaEntrada = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void faz(async () => {
      const email = String(f.get('email'));
      const r = await pede<{ usuario: UsuarioConta }>('POST', 'conta/entrar', { email, senha: await derivarSenha(email, String(f.get('senha'))) });
      setSit((s) => ({ cadastroAberto: false, google: false, ...s, usuario: r.usuario, pendente: null }));
      setProjetos(null);
      setTela('conta');
    });
  };

  const perfilDe = (f: FormData) => ({ nome: f.get('nome'), cidade: f.get('cidade'), uf: f.get('uf'), telefone: f.get('telefone') });

  const enviaCadastro = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void faz(async () => {
      const corpo = {
        ...perfilDe(f), ...aceitesVigentes,
        termos: f.get('termos') === 'on', privacidade: f.get('privacidade') === 'on', comercial: f.get('comercial') === 'on',
      };
      const email = String(f.get('email'));
      const r = tela === 'completar'
        ? await pede<{ usuario: UsuarioConta }>('POST', 'conta/completar', corpo)
        : await pede<{ usuario: UsuarioConta }>('POST', 'conta/cadastrar', { ...corpo, email, senha: await derivarSenha(email, String(f.get('senha'))) });
      setUsuario(r.usuario);
      setTela('conta');
    });
  };

  const muda = (metodo: string, rota: string, corpo: unknown) =>
    faz(async () => {
      const r = await pede<{ usuario: UsuarioConta }>(metodo, rota, corpo);
      setSit((s) => s && { ...s, usuario: r.usuario });
      setOk(true);
    });

  const salvaProjeto = (id: string, nome: string) =>
    faz(async () => {
      await pede('PUT', `projetos/${id}`, { nome, dados: await obterPacote() });
      await listar();
      setOk(true);
    });

  const baixar = () =>
    faz(async () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(await pede('GET', 'conta/dados'), null, 2)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pulverizacalc-meus-dados.json';
      a.click();
      URL.revokeObjectURL(url);
    });

  const campoSenha = (nova: boolean) => (
    <div className="flex flex-col gap-1">
      <Rotulo texto={t.senha}>
        <input name="senha" type={verSenha ? 'text' : 'password'} required minLength={nova ? SENHA_MIN : undefined} maxLength={200} autoComplete={nova ? 'new-password' : 'current-password'} className={CAMPO} />
      </Rotulo>
      <div className="flex justify-between gap-2 text-[11px] text-[#3F3F4A]">
        <span>{nova && t.senhaDica}</span>
        <button type="button" aria-pressed={verSenha} onClick={() => setVerSenha((v) => !v)} className={`${LINK} shrink-0 text-right`}>{verSenha ? t.ocultar : t.mostrar}</button>
      </div>
    </div>
  );
  const camposPerfil = (p?: { nome?: string; cidade?: string; uf?: string; telefone?: string | null }) => (
    <>
      <Rotulo texto={t.nome}><input name="nome" required maxLength={120} autoComplete="name" defaultValue={p?.nome} className={CAMPO} /></Rotulo>
      <div className="grid grid-cols-[1fr_6.5rem] gap-2">
        <Rotulo texto={t.cidade}><input name="cidade" required maxLength={120} autoComplete="address-level2" defaultValue={p?.cidade} className={CAMPO} /></Rotulo>
        <Rotulo texto={t.uf}>
          <select name="uf" required defaultValue={p?.uf ?? ''} className={CAMPO}>
            <option value="" disabled>{t.escolha}</option>
            {UFS.map((x) => <option key={x}>{x}</option>)}
          </select>
        </Rotulo>
      </div>
      <Rotulo texto={t.telefone}><input name="telefone" type="tel" maxLength={25} autoComplete="tel" defaultValue={p?.telefone ?? ''} className={CAMPO} /></Rotulo>
    </>
  );
  const caixa = (nome: string, conteudo: React.ReactNode, required = false) => (
    <label className="flex items-start gap-2 text-xs text-[#1A1A1A]">
      <input name={nome} type="checkbox" required={required} className="mt-0.5 w-4 h-4 shrink-0 accent-[#2F7D32]" />
      <span>{conteudo}</span>
    </label>
  );
  const linkLegal = (qual: Legal) => <button type="button" onClick={(e) => { e.preventDefault(); setLegal(qual); }} className={LINK}>{t[qual]}</button>;
  const caixasObrigatorias = (
    <>
      {caixa('termos', <>{t.aceitoOs} {linkLegal('termos')} {t.obrigatorio}</>, true)}
      {caixa('privacidade', <>{t.aceitoA} {linkLegal('privacidade')} {t.obrigatorio}</>, true)}
    </>
  );
  const google = sit?.google && (
    <>
      <a href="/api/google/iniciar" className={`${SECUNDARIO} flex items-center justify-center`}>{t.google}</a>
      <p className="text-center text-[11px] text-[#3F3F4A]">{t.ou}</p>
    </>
  );
  const podeCriar = sit?.cadastroAberto === true;
  const titulo = legal ? t[legal] : tela === 'entrar' ? t.entrar : tela === 'criar' ? t.criar : tela === 'completar' ? t.completar : t.conta;

  return (
    <>
      <button type="button" onClick={() => abrir(u ? 'conta' : sit?.pendente ? 'completar' : 'entrar')} className="max-w-32 truncate px-3 py-2 md:py-1 rounded-[2px] border border-[#2F7D32] bg-white text-[11px] font-semibold text-[#2F7D32] cursor-pointer hover:bg-[#EDF5ED]">
        {u ? u.nome.split(' ')[0] : t.entrar}
      </button>
      <dialog
        ref={janela}
        aria-labelledby="conta-titulo"
        // React repassa o "close" nativo: limpa mensagens ao sair com Esc
        onClose={() => { setErro(null); setVerSenha(false); }}
        className="conta-fundo no-print select-text m-0 w-screen h-dvh max-w-none max-h-none overflow-y-auto p-3 sm:p-6"
      >
        <div className={`mx-auto my-auto w-full ${tela === 'conta' || legal ? 'max-w-2xl' : 'max-w-md'} rounded-[3px] border border-white/60 bg-white/85 backdrop-blur-md p-4 sm:p-6 flex flex-col gap-4`}>
          <header className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold text-[#2F7D32]">PulverizaCalc</p>
              <h2 id="conta-titulo" className="text-lg font-bold text-[#1A1A1A]">{titulo}</h2>
            </div>
            <button type="button" onClick={() => (legal ? setLegal(null) : janela.current?.close())} className={SECUNDARIO}>{legal ? t.voltar : tela === 'conta' ? t.fechar : t.semConta}</button>
          </header>

          {erro && <p role="alert" className="px-3 py-2 text-xs font-semibold rounded-[3px] border border-[#C62828] bg-[#FDECEC] text-[#8E1B1B]">{textoErro(erro, lang)}</p>}
          <p role="status" className={ok ? 'text-xs font-semibold text-[#2F7D32]' : 'sr-only'}>{ocupado ? t.aguarde : ok ? t.salvo : ''}</p>

          {legal && <TextoLegal tipo={legal} />}

          {/* O texto legal cobre o formulário sem desmontar: o que a pessoa digitou continua lá. */}
          <div hidden={legal !== null}>
            {tela === 'entrar' && (
              <div className="flex flex-col gap-3">
                <p className="text-xs text-[#3F3F4A]">{t.intro}</p>
                {google}
                <form onSubmit={enviaEntrada} className="flex flex-col gap-3">
                  <Rotulo texto={t.email}><input name="email" type="email" required maxLength={254} autoComplete="username" className={CAMPO} /></Rotulo>
                  {campoSenha(false)}
                  <button type="submit" disabled={ocupado} className={PRINCIPAL}>{ocupado ? t.aguarde : t.entrar}</button>
                </form>
                <button type="button" onClick={() => abrir('criar')} className={SECUNDARIO}>{t.criar}</button>
              </div>
            )}

            {tela === 'criar' && !podeCriar && (
              <div className="flex flex-col gap-3 text-xs">
                <p>{sit ? t.fechado : textoErro('rede', lang)}</p>
                <p className="flex gap-3">{linkLegal('termos')}{linkLegal('privacidade')}</p>
                <button type="button" onClick={() => abrir('entrar')} className={SECUNDARIO}>{t.voltar}</button>
              </div>
            )}
            {((tela === 'criar' && podeCriar) || tela === 'completar') && (
              <div className="flex flex-col gap-3">
                {tela === 'criar' ? google : <p className="text-xs">{t.completarIntro} <strong>{sit?.pendente?.email}</strong></p>}
                <form onSubmit={enviaCadastro} className="flex flex-col gap-3">
                  {camposPerfil({ nome: sit?.pendente?.nome })}
                  {tela === 'criar' && (
                    <>
                      <Rotulo texto={t.email}><input name="email" type="email" required maxLength={254} autoComplete="username" className={CAMPO} /></Rotulo>
                      {campoSenha(true)}
                    </>
                  )}
                  {caixasObrigatorias}
                  {caixa('comercial', t.comercial)}
                  <button type="submit" disabled={ocupado} className={PRINCIPAL}>{ocupado ? t.aguarde : t.criar}</button>
                </form>
                {tela === 'criar' && <button type="button" onClick={() => abrir('entrar')} className={SECUNDARIO}>{t.entrar}</button>}
              </div>
            )}

            {tela === 'conta' && u && (
              <div className="flex flex-col gap-5">
                {u.aceitePendente ? (
                  <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); void muda('POST', 'conta/aceitar', aceitesVigentes); }}>
                    <p className="text-xs">{t.textosNovos}</p>
                    {caixasObrigatorias}
                    <button type="submit" disabled={ocupado} className={PRINCIPAL}>{t.aceitar}</button>
                  </form>
                ) : (
                  <section className="flex flex-col gap-2">
                    <h3 className="text-sm font-bold">{t.projetos}</h3>
                    <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; void salvaProjeto(crypto.randomUUID(), String(new FormData(f).get('projeto'))).then(() => f.reset()); }}>
                      <div className="flex-1 min-w-48"><Rotulo texto={t.nomeProjeto}><input name="projeto" required maxLength={120} className={CAMPO} /></Rotulo></div>
                      <button type="submit" disabled={ocupado} className={PRINCIPAL}>{t.salvarAtual}</button>
                    </form>
                    {projetos?.length === 0 && <p className="text-xs text-[#3F3F4A]">{t.nenhum}</p>}
                    <ul className="flex flex-col divide-y divide-[#E2E2E8]">
                      {projetos?.map((p) => (
                        <li key={p.id} className="py-2 flex flex-wrap items-center gap-2">
                          <span className="flex-1 min-w-40 text-xs"><strong className="break-words">{p.nome}</strong><br />{new Date(p.atualizadoEm).toLocaleString(lang === 'pt' ? 'pt-BR' : 'en')}</span>
                          <button type="button" disabled={ocupado} className={SECUNDARIO} onClick={() => confirm(t.confirmaAbrir) && faz(async () => { await abrirPacote((await pede<{ dados: string }>('GET', `projetos/${p.id}`)).dados); janela.current?.close(); })}>{t.abrir}</button>
                          <button type="button" disabled={ocupado} className={SECUNDARIO} onClick={() => confirm(t.confirmaAtualizar) && salvaProjeto(p.id, p.nome)}>{t.atualizar}</button>
                          <button type="button" disabled={ocupado} className={SECUNDARIO} onClick={() => confirm(t.confirmaExcluir) && faz(async () => { await pede('DELETE', `projetos/${p.id}`); await listar(); })}>{t.excluir}</button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                <section className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold">{t.dados}</h3>
                  <p className="text-xs">{u.email}</p>
                  <form key={u.id} className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); void muda('PUT', 'conta/perfil', perfilDe(new FormData(e.currentTarget))); }}>
                    {camposPerfil(u)}
                    <button type="submit" disabled={ocupado} className={`${PRINCIPAL} self-start`}>{t.salvar}</button>
                  </form>
                  <label className="flex items-start gap-2 text-xs">
                    <input type="checkbox" checked={u.comercial} disabled={ocupado} onChange={(e) => void muda('POST', 'conta/comercial', { aceito: e.target.checked })} className="mt-0.5 w-4 h-4 shrink-0 accent-[#2F7D32]" />
                    <span>{t.comercial}</span>
                  </label>
                  <p className="flex gap-3 text-xs">{linkLegal('termos')}{linkLegal('privacidade')}</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={ocupado} className={SECUNDARIO} onClick={() => void baixar()}>{t.baixar}</button>
                    <button type="button" disabled={ocupado} className={SECUNDARIO} onClick={() => faz(async () => { await pede('POST', 'conta/sair'); setUsuario(null); abrir('entrar'); })}>{t.sair}</button>
                    <button type="button" disabled={ocupado} className={`${SECUNDARIO} text-[#8E1B1B]`} onClick={() => confirm(t.confirmaExcluirConta) && faz(async () => { await pede('DELETE', 'conta'); setUsuario(null); abrir('entrar'); })}>{t.excluirConta}</button>
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
