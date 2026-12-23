import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, Info, Lock } from 'lucide-react';
import type { Language } from '../types/calculator';
import type { Frase } from '../regras/interpretacao';

const ICONE = {
  ok: <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />,
  atencao: <AlertTriangle className="w-3.5 h-3.5 text-[#A16207] shrink-0 mt-0.5" aria-hidden="true" />,
  info: <Info className="w-3.5 h-3.5 text-[#555562] shrink-0 mt-0.5" aria-hidden="true" />,
  bloqueado: <Lock className="w-3.5 h-3.5 text-[#555562] shrink-0 mt-0.5" aria-hidden="true" />,
} as const;

/** Painel recolhível "O que esse resultado quer dizer": frases por regra, cada uma com a sua origem. */
export const InterpretacaoPainel: React.FC<{ frases: Frase[]; lang: Language }> = ({ frases, lang }) => {
  const [aberto, setAberto] = useState(true);
  const titulo = lang === 'pt' ? 'O que esse resultado quer dizer' : 'What this result means';
  const nota =
    lang === 'pt'
      ? 'Leitura por regras, sem IA: compara o resultado com os limites que você definiu em Configurações.'
      : 'Rule-based reading, no AI: it compares the result with the limits you set in Settings.';
  const origemRot = lang === 'pt' ? 'Origem' : 'Source';
  return (
    <section className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px]" data-interpretacao="painel">
      <button
        type="button"
        aria-expanded={aberto}
        onClick={() => setAberto((v) => !v)}
        className="w-full px-4 py-2.5 flex items-center gap-1.5 text-left text-xs font-semibold uppercase tracking-wide text-[#1A1A1A] cursor-pointer"
      >
        {aberto ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        <span>{titulo}</span>
      </button>
      {aberto && (
        <div className="px-4 pb-3 space-y-2">
          <p className="text-[10px] text-[#555562]">{nota}</p>
          <ul className="space-y-2">
            {frases.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-[#1A1A1A]" data-nivel={f.nivel}>
                {ICONE[f.nivel]}
                <div className="min-w-0">
                  <div className="leading-snug">{f.texto}</div>
                  <div className="text-[10px] text-[#6E6E7A] leading-snug">
                    {origemRot}: {f.origem}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
