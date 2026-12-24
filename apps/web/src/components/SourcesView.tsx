import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Search } from 'lucide-react';
import { BIBLIOGRAFIA_COMPLETA, FONTES, FonteTecnica } from '../data/fontes';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/calculator';
import { PermanentDisclaimerFooter } from './KnowledgeBadge';

interface SourcesViewProps {
  lang: Language;
  onOpenFonte: (fonteId: string) => void;
}

export const SourcesView: React.FC<SourcesViewProps> = ({
  lang,
  onOpenFonte,
}) => {
  const t = TRANSLATIONS[lang];
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const q = query.trim().toLowerCase();

  const filteredFontes = useMemo(() => {
    if (!q) return FONTES;
    return FONTES.filter(
      (f) =>
        f.id.toLowerCase().includes(q) ||
        f.titulo.toLowerCase().includes(q) ||
        f.instituicao.toLowerCase().includes(q) ||
        f.sustenta.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredBib = useMemo(() => {
    if (!q) return BIBLIOGRAFIA_COMPLETA;
    return BIBLIOGRAFIA_COMPLETA.filter(
      (b) =>
        b.titulo.toLowerCase().includes(q) ||
        b.url.toLowerCase().includes(q) ||
        String(b.num).includes(q)
    );
  }, [q]);

  const copyText = (id: string, text: string) => {
    try {
      navigator.clipboard?.writeText(text);
    } catch {
      // ignore clipboard errors
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#F6F6F8]">
      <div className="px-5 py-3 bg-[#FFFFFF] border-b border-[#E2E2E8] flex items-center justify-between gap-x-4 gap-y-2 shrink-0 flex-wrap">
        <div>
          <h1 className="text-[15px] font-semibold text-[#1A1A1A] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#2F7D32]" />
            <span>{t.extras.sourcesTitle}</span>
          </h1>
          <p className="text-xs text-[#555562] mt-0.5">
            {t.extras.sourcesSubtitle}
          </p>
        </div>

        <div className="relative w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-[#555562] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'pt' ? 'Filtrar fontes, normas, autor...' : 'Filter sources...'
            }
            className="w-full h-8 pl-8 pr-2.5 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[3px] outline-none"
          />
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
        {/* Structured F-* Sources (Section 13) */}
        <section className="max-w-5xl mx-auto bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between border-b border-[#E2E2E8] pb-2">
            <h2 className="text-xs font-bold text-[#2F7D32] uppercase tracking-wide">
              {lang === 'pt'
                ? `Seção 13: Fontes Estruturadas F-* (${filteredFontes.length}/${FONTES.length})`
                : `Section 13: Structured F-* Sources (${filteredFontes.length}/${FONTES.length})`}
            </h2>
            <span className="text-[11px] text-[#555562]">
              {lang === 'pt' ? 'Clique para inspecionar' : 'Click to inspect'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredFontes.map((f: FonteTecnica) => (
              <div
                key={f.id}
                className="p-2.5 bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px] text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenFonte(f.id)}
                    className="font-mono font-bold text-[#2F7D32] hover:underline cursor-pointer"
                  >
                    {f.id} · {f.instituicao} ({f.ano})
                  </button>
                  {f.url && (
                    <button
                      type="button"
                      onClick={() => copyText(f.id, f.url)}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px] text-[#555562] hover:text-[#1A1A1A] cursor-pointer"
                    >
                      {copiedId === f.id ? (
                        <Check className="w-2.5 h-2.5 text-[#15803D]" />
                      ) : (
                        <Copy className="w-2.5 h-2.5" />
                      )}
                      <span>{t.modals.copyUrl}</span>
                    </button>
                  )}
                </div>
                <div className="font-semibold text-[#1A1A1A] leading-snug">
                  {f.titulo}
                </div>
                <div className="text-[11px] text-[#555562]">
                  {f.sustenta}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Full Bibliography (58 Entries) */}
        <section className="max-w-5xl mx-auto bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5 space-y-2.5">
          <h2 className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wide border-b border-[#E2E2E8] pb-2">
            {lang === 'pt'
              ? `Referências Bibliográficas Verificáveis (${filteredBib.length}/${BIBLIOGRAFIA_COMPLETA.length})`
              : `Verifiable Reference Bibliography (${filteredBib.length}/${BIBLIOGRAFIA_COMPLETA.length})`}
          </h2>
          <div className="divide-y divide-[#E2E2E8]">
            {filteredBib.map((entry) => (
              <div
                key={entry.num}
                className="py-2 flex items-start justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[#1A1A1A]">
                    <span className="font-mono text-[#555562] mr-1.5">
                      [{entry.num}]
                    </span>
                    {entry.titulo}
                  </div>
                  <div className="text-[11px] text-[#555562] font-mono break-all mt-0.5">
                    {entry.url}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(`bib-${entry.num}`, entry.url)}
                  className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 text-[10px] bg-[#F6F6F8] border border-[#D4D4DC] rounded-[2px] text-[#1A1A1A] cursor-pointer"
                >
                  {copiedId === `bib-${entry.num}` ? (
                    <Check className="w-2.5 h-2.5 text-[#15803D]" />
                  ) : (
                    <Copy className="w-2.5 h-2.5" />
                  )}
                  <span>{t.modals.copyUrl}</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="max-w-5xl mx-auto">
          <PermanentDisclaimerFooter lang={lang} />
        </div>
      </div>
    </div>
  );
};
