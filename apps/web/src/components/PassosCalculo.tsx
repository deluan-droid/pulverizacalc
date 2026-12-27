import React from 'react';
import { getFonteById } from '../data/fontes';
import type { Passo } from '../relatorio/passos';
import type { Language } from '../types/calculator';
import { lerTex, type NoTex } from '../utils/tex';

const desenha = (n: NoTex, i?: number): React.ReactElement => React.createElement(n.k, { key: i }, n.v ?? n.f?.map(desenha));

/** Uma equação por linha; linha mais larga que o painel rola para o lado. */
const Equacoes: React.FC<{ tex: string; className: string }> = ({ tex, className }) => (
  <>
    {tex.split('\n').map((linha, i) => (
      <div key={i} className={`equacao ${className}`}>
        {React.createElement('math', { displaystyle: 'true' }, desenha(lerTex(linha)))}
      </div>
    ))}
  </>
);

/** "Como foi calculado": pergunta, explicação, fórmula, conta com os valores da pessoa, observação e fonte. */
export const PassosCalculo: React.FC<{ passos: Passo[]; lang: Language }> = ({ passos, lang }) => (
  <ol className="space-y-3">
    {passos.map((p, i) => (
      <li key={i} className="passo-calculo text-xs text-[#1A1A1A]">
        <div className="font-semibold">
          <span className="text-[#2F7D32]">{i + 1}.</span> {p.titulo}
        </div>
        <p className="mt-0.5 text-[11px] text-[#555562]">{p.explicacao}</p>
        <div className="passo-formula mt-1 px-3 py-2 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
          <Equacoes tex={p.formula} className="text-[#1A1A1A]" />
          {p.conta && (
            <>
              <div className="mt-1.5 text-[10px] font-semibold text-[#555562]">{lang === 'pt' ? 'Com os seus valores:' : 'With your values:'}</div>
              <Equacoes tex={p.conta} className="passo-conta text-[#2F7D32]" />
            </>
          )}
        </div>
        {p.obs && <p className="mt-1 text-[10px] text-[#555562]">{p.obs}</p>}
        {p.fonteId && (
          <p className="mt-0.5 text-[10px] text-[#555562]">
            {lang === 'pt' ? 'Fonte' : 'Source'}: {p.fonteId}, {getFonteById(p.fonteId)?.titulo}
          </p>
        )}
      </li>
    ))}
  </ol>
);
