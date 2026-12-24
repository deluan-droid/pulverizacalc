import React, { useRef, useState } from 'react';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import type { Language } from '../types/calculator';

/** Divisão entre o painel do desenho (esquerda) e o dos resultados (direita). Preferência de tela, não dado do usuário. */
export interface Divisao {
  /** Largura do painel esquerdo em %; null usa a largura padrão da tela. */
  pct: number | null;
  oculto: 'esq' | 'dir' | null;
}

const CHAVE = 'pulverizacalc:divisao-telas';
export const PCT_MIN = 25;
export const PCT_MAX = 75;
const limita = (v: number) => Math.min(PCT_MAX, Math.max(PCT_MIN, v));

export function lerDivisao(): Divisao {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Partial<Divisao> | null;
    return {
      pct: typeof d?.pct === 'number' && Number.isFinite(d.pct) ? limita(d.pct) : null,
      oculto: d?.oculto === 'esq' || d?.oculto === 'dir' ? d.oculto : null,
    };
  } catch {
    return { pct: null, oculto: null };
  }
}

function gravar(d: Divisao) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(d));
  } catch {
    // sem armazenamento: a divisão vale só enquanto a página está aberta
  }
}

/** Colunas da grade, para telas largas (no celular os painéis ficam um embaixo do outro). */
export function colunas(d: Divisao, padrao: number): string {
  if (d.oculto === 'esq') return '20px minmax(0, 1fr)';
  if (d.oculto === 'dir') return 'minmax(0, 1fr) 20px';
  const esq = d.pct ?? padrao;
  return `minmax(0, ${esq}fr) 20px minmax(0, ${100 - esq}fr)`;
}

const BOTAO =
  'w-5 h-7 flex items-center justify-center rounded-[2px] border border-[#D4D4DC] bg-[#FFFFFF] text-[#2F7D32] hover:bg-[#EDF5ED] cursor-pointer';

export const Divisoria: React.FC<{
  lang: Language;
  divisao: Divisao;
  padrao: number;
  onChange: (d: Divisao) => void;
}> = ({ lang, divisao, padrao, onChange }) => {
  const raiz = useRef<HTMLDivElement>(null);
  const [arrastando, setArrastando] = useState(false);
  const t = (pt: string, en: string) => (lang === 'pt' ? pt : en);
  const pct = divisao.pct ?? padrao;
  const muda = (d: Divisao) => {
    onChange(d);
    gravar(d);
  };
  const arrasta = (x: number) => {
    const r = raiz.current?.parentElement?.getBoundingClientRect();
    if (r && r.width > 0) onChange({ pct: limita(Math.round(((x - r.left) / r.width) * 1000) / 10), oculto: null });
  };
  const solta = () => {
    if (!arrastando) return;
    setArrastando(false);
    gravar(divisao);
  };
  const esqTxt = t('Esconder desenho e entradas', 'Hide drawing and inputs');
  const dirTxt = t('Esconder resultados', 'Hide results');
  const voltaTxt = divisao.oculto === 'esq' ? t('Mostrar desenho e entradas', 'Show drawing and inputs') : t('Mostrar resultados', 'Show results');

  return (
    <div ref={raiz} className="no-print hidden lg:block relative">
      {divisao.oculto === null && (
        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label={t('Largura do desenho e dos resultados', 'Width of drawing and results')}
          aria-valuemin={PCT_MIN}
          aria-valuemax={PCT_MAX}
          aria-valuenow={Math.round(pct)}
          title={t('Arraste para ajustar. Dois cliques voltam ao padrão.', 'Drag to resize. Double-click to reset.')}
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setArrastando(true);
          }}
          onPointerMove={(e) => arrastando && arrasta(e.clientX)}
          onPointerUp={solta}
          onPointerCancel={solta}
          onDoubleClick={() => muda({ pct: null, oculto: null })}
          onKeyDown={(e) => {
            const passo = e.key === 'ArrowLeft' ? -2 : e.key === 'ArrowRight' ? 2 : 0;
            if (passo === 0) return;
            e.preventDefault();
            muda({ pct: limita(pct + passo), oculto: null });
          }}
          className="group absolute inset-0 cursor-col-resize touch-none outline-none"
        >
          <div
            className={`mx-auto h-full w-[3px] rounded group-hover:bg-[#2F7D32] group-focus-visible:bg-[#2F7D32] ${
              arrastando ? 'bg-[#2F7D32]' : 'bg-[#D4D4DC]'
            }`}
          />
        </div>
      )}
      <div className="sticky top-2 z-10 flex flex-col gap-1">
        {divisao.oculto === null ? (
          <>
            <button type="button" className={BOTAO} aria-label={esqTxt} title={esqTxt} onClick={() => muda({ ...divisao, oculto: 'esq' })}>
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>
            <button type="button" className={BOTAO} aria-label={dirTxt} title={dirTxt} onClick={() => muda({ ...divisao, oculto: 'dir' })}>
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <button type="button" className={BOTAO} aria-label={voltaTxt} title={voltaTxt} onClick={() => muda({ ...divisao, oculto: null })}>
            {divisao.oculto === 'esq' ? <ChevronsRight className="w-3.5 h-3.5" /> : <ChevronsLeft className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
};
