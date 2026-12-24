import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { getAjuda, ROTULOS_AJUDA } from '../data/ajudaCampos';
import { getFonteById } from '../data/fontes';
import type { Language } from '../types/calculator';
import { aoApertarTecla } from '../utils/painelAcessivel';
import { MiniaturaCampo } from './croqui/MiniaturaCampo';

/** Nome do campo lido do rótulo que envolve o botão (sem o próprio botão e sem controles). */
function nomeDoCampo(btn: HTMLElement): string {
  const pai = btn.closest('label') ?? btn.parentElement;
  if (!pai) return '';
  const copia = pai.cloneNode(true) as HTMLElement;
  copia.querySelectorAll('button,select,input,textarea,[data-ajuda]').forEach((n) => n.remove());
  return (copia.textContent ?? '').replace(/\s+/g, ' ').trim().replace(/^\d+\.?\s*/, '').slice(0, 60);
}

/**
 * Botão "i" ao lado do rótulo. Abre um cartão com: o que é, unidade, como medir, exemplo,
 * faixa de referência e fonte. Não depende de posição em pixels (CSS puro, cabe em 360 px).
 * O cartão sai por portal para um clique nele não ativar o rótulo (foco/checkbox).
 */
export const AjudaCampo: React.FC<{ id: string; lang: Language }> = ({ id, lang }) => {
  const ajuda = getAjuda(id);
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const uid = useId();
  const rot = ROTULOS_AJUDA[lang];
  const [nome, setNome] = useState('');
  const [posicao, setPosicao] = useState<React.CSSProperties>();
  useEffect(() => {
    if (botao.current) setNome(nomeDoCampo(botao.current));
  }, [lang]);

  useEffect(() => {
    if (!aberto) return;
    painel.current?.focus();
    const aoTecla = (e: KeyboardEvent) => {
      const s = aoApertarTecla(true, e.key);
      if (!s.aberto) {
        setAberto(false);
        if (s.focoNoBotao) botao.current?.focus();
      }
    };
    const aoFora = (e: Event) => {
      const alvo = e.target as Node;
      if (!painel.current?.contains(alvo) && !botao.current?.contains(alvo)) setAberto(false);
    };
    document.addEventListener('keydown', aoTecla);
    document.addEventListener('mousedown', aoFora);
    document.addEventListener('touchstart', aoFora);
    return () => {
      document.removeEventListener('keydown', aoTecla);
      document.removeEventListener('mousedown', aoFora);
      document.removeEventListener('touchstart', aoFora);
    };
  }, [aberto]);

  if (!ajuda) return null;
  const a = ajuda[lang];
  const linhas: [string, string | undefined][] = [
    [rot.oQueE, a.oQueE],
    [rot.comoMedir, a.comoMedir],
    [`${rot.unidade} · ${rot.exemplo}`, `${a.unidade} · ${a.exemplo}`],
    [rot.faixa, a.faixa],
  ];
  const fontes = (ajuda.fontes ?? []).map((f) => getFonteById(f)).filter((f): f is NonNullable<typeof f> => Boolean(f));

  return (
    <>
      <button
        ref={botao}
        type="button"
        data-ajuda={id}
        aria-label={nome ? `${rot.botao}: ${nome}` : rot.botao}
        aria-expanded={aberto}
        aria-haspopup="dialog"
        aria-controls={aberto ? uid : undefined}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // Tela larga: abre ao lado do campo. No celular fica no topo, centralizado (classes abaixo).
          const r = e.currentTarget.getBoundingClientRect();
          setPosicao(
            window.matchMedia('(min-width: 768px)').matches
              ? { left: `min(calc(${r.right}px + 10px), calc(100vw - 23rem))`, top: `min(${r.top}px, 35vh)`, right: 'auto', width: '22rem', maxHeight: '62vh' }
              : undefined
          );
          setAberto((v) => !v);
        }}
        className="relative inline-flex items-center justify-center w-4 h-4 ml-1 before:content-[''] before:absolute before:-inset-2.5 sm:before:hidden align-middle shrink-0 rounded-full border border-[#B8D8B9] bg-[#FFFFFF] text-[#2F7D32] text-[10px] font-bold leading-none cursor-pointer hover:bg-[#EDF5ED] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2F7D32]"
      >
        i
      </button>
      {aberto &&
        createPortal(
          <div
            ref={painel}
            id={uid}
            role="dialog"
            aria-label={rot.titulo}
            tabIndex={-1}
            style={posicao}
            className="fixed z-[70] left-3 right-3 top-24 mx-auto max-w-[22rem] max-h-[70vh] overflow-y-auto bg-[#FFFFFF] border border-[#B8D8B9] rounded-[3px] shadow-lg p-3 text-xs text-[#1A1A1A] outline-none"
          >
            <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[#E2E2E8]">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#2F7D32]">{nome || rot.titulo}</span>
              <button
                type="button"
                aria-label={rot.fechar}
                onClick={() => {
                  setAberto(false);
                  botao.current?.focus();
                }}
                className="text-[#555562] hover:text-[#1A1A1A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <MiniaturaCampo id={id} pt={lang === 'pt'} />
            <dl className="space-y-1.5">
              {linhas.map(([titulo, texto]) =>
                texto ? (
                  <div key={titulo}>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-[#555562]">{titulo}</dt>
                    <dd className="leading-snug">{texto}</dd>
                  </div>
                ) : null
              )}
              {fontes.length > 0 && (
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wide text-[#555562]">{rot.fonte}</dt>
                  <dd className="leading-snug text-[#555562]">{fontes.map((f) => `${f.id}: ${f.instituicao} ${f.ano}`).join('; ')}</dd>
                </div>
              )}
            </dl>
          </div>,
          document.body
        )}
    </>
  );
};
