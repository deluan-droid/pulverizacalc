import React from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  Info,
  ShieldAlert,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { getFonteById } from '../data/fontes';
import { TRANSLATIONS } from '../i18n/translations';
import { Alerta, Language, NivelSemaforo } from '../types/calculator';

export type KnowledgeKind = 'fato' | 'padrao' | 'alerta';

export const KnowledgeTag: React.FC<{
  kind: KnowledgeKind;
  lang: Language;
  fonteId?: string;
  onOpenFonte?: (fonteId: string) => void;
}> = ({ kind, lang, fonteId, onOpenFonte }) => {
  const t = TRANSLATIONS[lang];
  const fonte = fonteId ? getFonteById(fonteId) : undefined;

  const badgeStyle =
    kind === 'fato'
      ? 'bg-[#EDF5ED] border-[#B8D8B9] text-[#15803D]'
      : kind === 'padrao'
        ? 'bg-[#FEF8E7] border-[#E6B84C] text-[#A16207]'
        : 'bg-[#FDECEC] border-[#E8B4B4] text-[#B91C1C]';

  const Icon =
    kind === 'fato'
      ? BookOpenCheck
      : kind === 'padrao'
        ? SlidersHorizontal
        : ShieldAlert;

  const label =
    kind === 'fato'
      ? t.knowledge.factSource
      : kind === 'padrao'
        ? t.knowledge.appDefaultEditable
        : t.knowledge.safetyAlert;

  return (
    <span className="inline-flex items-center gap-1 flex-wrap">
      <span
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] border text-[10px] font-semibold tracking-tight ${badgeStyle}`}
      >
        <Icon className="w-2.5 h-2.5 shrink-0" />
        <span>{label}</span>
      </span>
      {fonteId && onOpenFonte && (
        <button
          type="button"
          onClick={() => onOpenFonte(fonteId)}
          title={fonte ? `${fonte.instituicao} (${fonte.ano})` : fonteId}
          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[2px] border border-[#D4D4DC] bg-[#FFFFFF] hover:bg-[#F6F6F8] text-[#2F7D32] text-[10px] font-semibold cursor-pointer transition-colors"
        >
          <Info className="w-2.5 h-2.5 shrink-0" />
          <span>{fonte ? `${fonteId}` : fonteId}</span>
        </button>
      )}
    </span>
  );
};

export const SemaforoBadge: React.FC<{
  nivel: NivelSemaforo;
  label: string;
  fonteId?: string;
  onOpenFonte?: (fonteId: string) => void;
}> = ({ nivel, label, fonteId, onOpenFonte }) => {
  const style =
    nivel === 'verde'
      ? 'bg-[#EDF5ED] border-[#B8D8B9] text-[#15803D]'
      : nivel === 'amarelo'
        ? 'bg-[#FEF8E7] border-[#E6B84C] text-[#A16207]'
        : 'bg-[#FDECEC] border-[#E8B4B4] text-[#B91C1C]';

  const Icon =
    nivel === 'verde'
      ? CheckCircle2
      : nivel === 'amarelo'
        ? AlertTriangle
        : XCircle;

  return (
    <span className="inline-flex items-center gap-1.5 flex-wrap">
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] border text-[11px] font-semibold ${style}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
      {fonteId && onOpenFonte && (
        <button
          type="button"
          onClick={() => onOpenFonte(fonteId)}
          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[2px] border border-[#D4D4DC] bg-[#FFFFFF] hover:bg-[#F6F6F8] text-[#2F7D32] text-[10px] font-semibold cursor-pointer"
          title={fonteId}
        >
          <Info className="w-2.5 h-2.5 shrink-0" />
          <span>{fonteId}</span>
        </button>
      )}
    </span>
  );
};

export const AlertaList: React.FC<{
  alertas: Alerta[];
  lang: Language;
  onOpenFonte: (fonteId: string) => void;
}> = ({ alertas, lang, onOpenFonte }) => {
  if (!alertas || alertas.length === 0) return null;

  return (
    <div className="space-y-1.5">
      {alertas.map((a, idx) => {
        const box =
          a.nivel === 'verde'
            ? 'bg-[#EDF5ED] border-[#B8D8B9] text-[#15803D]'
            : a.nivel === 'amarelo'
              ? 'bg-[#FEF8E7] border-[#E6B84C] text-[#A16207]'
              : 'bg-[#FDECEC] border-[#E8B4B4] text-[#B91C1C]';

        const Icon =
          a.nivel === 'verde'
            ? CheckCircle2
            : a.nivel === 'amarelo'
              ? AlertTriangle
              : XCircle;

        const text = lang === 'en' && a.textoEn ? a.textoEn : a.texto;

        return (
          <div
            key={`${a.codigo}-${idx}`}
            className={`px-2.5 py-2 rounded-[2px] border flex items-start justify-between gap-2 text-xs ${box}`}
          >
            <div className="flex items-start gap-2 min-w-0">
              <Icon className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <div className="min-w-0 leading-snug">
                <span className="font-mono text-[10px] font-bold mr-1.5">
                  [{a.codigo}]
                </span>
                <span className="font-medium text-[#1A1A1A]">{text}</span>
              </div>
            </div>
            {a.fonteId && (
              <button
                type="button"
                onClick={() => onOpenFonte(a.fonteId)}
                className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[2px] border border-[#D4D4DC] bg-[#FFFFFF] hover:bg-[#F6F6F8] text-[#2F7D32] text-[10px] font-semibold cursor-pointer"
              >
                <Info className="w-2.5 h-2.5" />
                <span>{a.fonteId}</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const PermanentDisclaimerFooter: React.FC<{ lang: Language }> = ({
  lang,
}) => {
  const t = TRANSLATIONS[lang];
  return (
    <div className="no-print px-3.5 py-2 bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px] flex items-center gap-2 text-[11px] text-[#555562]">
      <ShieldAlert className="w-3.5 h-3.5 text-[#A16207] shrink-0" />
      <span>{t.knowledge.footerDisclaimer}</span>
    </div>
  );
};
