import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, X } from 'lucide-react';
import { COMO_LER, ROTULOS_COMO_LER } from '../data/comoLer';
import type { Language } from '../types/calculator';
import { aoApertarTecla } from '../utils/painelAcessivel';

/** Botão "Como ler" de um gráfico, mapa, croqui ou tabela: abre um painel com eixos, cores e limites. */
export const ComoLer: React.FC<{ id: string; lang: Language }> = ({ id, lang }) => {
  const item = COMO_LER[id];
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const uid = useId();
  const rot = ROTULOS_COMO_LER[lang];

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
    document.addEventListener('keydown', aoTecla);
    return () => document.removeEventListener('keydown', aoTecla);
  }, [aberto]);

  if (!item) return null;
  const t = item[lang];
  const secoes: [string, string][] = [
    [rot.eixos, t.eixos],
    [rot.unidades, t.unidades],
    [rot.cores, t.cores],
    [rot.olharPrimeiro, t.olharPrimeiro],
    [rot.limites, t.limites],
  ];
  const fechar = () => {
    setAberto(false);
    botao.current?.focus();
  };

  return (
    <>
      <button
        ref={botao}
        type="button"
        data-como-ler={id}
        aria-expanded={aberto}
        aria-haspopup="dialog"
        aria-controls={aberto ? uid : undefined}
        onClick={() => setAberto((v) => !v)}
        className="print:hidden h-6 px-2 text-[10px] font-semibold rounded-[2px] border border-[#B8D8B9] bg-[#FFFFFF] text-[#2F7D32] hover:bg-[#EDF5ED] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
      >
        <BookOpen className="w-3 h-3" aria-hidden="true" />
        {rot.botao}
      </button>
      {aberto &&
        createPortal(
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 bg-black/40" onMouseDown={(e) => e.target === e.currentTarget && fechar()}>
            <div
              ref={painel}
              id={uid}
              role="dialog"
              aria-modal="true"
              aria-label={t.titulo}
              tabIndex={-1}
              className="w-full max-w-md max-h-[85vh] overflow-y-auto bg-[#FFFFFF] border border-[#B8D8B9] rounded-[3px] shadow-lg p-4 text-xs text-[#1A1A1A] outline-none"
            >
              <div className="flex items-start justify-between gap-2 pb-2 mb-2 border-b border-[#E2E2E8]">
                <h2 className="text-[13px] font-semibold text-[#1A1A1A]">{t.titulo}</h2>
                <button type="button" aria-label={rot.fechar} onClick={fechar} className="text-[#555562] hover:text-[#1A1A1A] cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <dl className="space-y-2">
                {secoes.map(([titulo, texto]) => (
                  <div key={titulo}>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-[#2F7D32]">{titulo}</dt>
                    <dd className="leading-snug">{texto}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
