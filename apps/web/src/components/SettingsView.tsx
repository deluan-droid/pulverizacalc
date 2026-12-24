import React from 'react';
import { RotateCcw, SlidersHorizontal, Sun } from 'lucide-react';
import {
  DEFAULT_LIMIARES,
  LimiarItem,
  LimiaresMap,
} from '../data/limiares';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/calculator';
import { formatNumber, parseStrictNumber } from '../utils/formatting';
import { KnowledgeTag, PermanentDisclaimerFooter } from './KnowledgeBadge';
import { AjudaCampo } from './AjudaCampo';
import { PREFIXO_LIMIAR } from '../data/ajudaCampos';

interface SettingsViewProps {
  lang: Language;
  limiares: LimiaresMap;
  highContrast: boolean;
  onUpdateLimiar: (key: keyof LimiaresMap, value: number) => void;
  onResetDefaults: () => void;
  onToggleHighContrast: () => void;
  onOpenFonte: (fonteId: string) => void;
}

const GROUPS: {
  id: LimiarItem['grupo'];
  pt: string;
  en: string;
}[] = [
  { id: 'barra', pt: 'Barra, Coleta e Altura', en: 'Boom, Collection & Height' },
  { id: 'bicos', pt: 'Bicos e Pressão', en: 'Nozzles & Pressure' },
  { id: 'calda', pt: 'Calda e Tanque', en: 'Mix & Tank' },
  { id: 'papel', pt: 'Papel Hidrossensível', en: 'Water-Sensitive Paper' },
  { id: 'drone', pt: 'Drone Pulverizador (RPA)', en: 'Spray Drone (RPA)' },
  { id: 'clima', pt: 'Clima, Vento e Delta T', en: 'Weather, Wind & Delta T' },
  { id: 'operacao', pt: 'Velocidade, Eficiência e Operação', en: 'Speed, Efficiency & Operation' },
  { id: 'operacao', pt: 'Velocidade, Eficiência e Operação', en: 'Speed, Efficiency & Operation' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  lang,
  limiares,
  highContrast,
  onUpdateLimiar,
  onResetDefaults,
  onToggleHighContrast,
  onOpenFonte,
}) => {
  const t = TRANSLATIONS[lang];
  const entries = Object.entries(limiares) as [keyof LimiaresMap, LimiarItem][];

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#F6F6F8]">
      <div className="px-5 py-3 bg-[#FFFFFF] border-b border-[#E2E2E8] flex items-center justify-between gap-x-4 gap-y-2 shrink-0 flex-wrap">
        <div>
          <h1 className="text-[15px] font-semibold text-[#1A1A1A] flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 shrink-0 text-[#2F7D32]" />
            <span>{t.extras.settingsTitle}</span>
          </h1>
          <p className="text-xs text-[#555562] mt-0.5">
            {t.extras.settingsSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onToggleHighContrast}
            className={`h-8 px-3 text-xs font-semibold border rounded-[3px] flex items-center gap-1.5 cursor-pointer ${
              highContrast
                ? 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1A1A1A]'
                : 'bg-[#FFFFFF] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#F6F6F8]'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>{t.menu.highContrast}</span>
          </button>

          <button
            type="button"
            onClick={onResetDefaults}
            className="h-8 px-3 bg-[#FFFFFF] hover:bg-[#FDECEC] text-[#B91C1C] border border-[#E8B4B4] text-xs font-semibold rounded-[3px] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {lang === 'pt' ? 'Restaurar padrões' : 'Restore defaults'}
            </span>
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {GROUPS.map((grp) => {
            const items = entries.filter(([, cfg]) => cfg.grupo === grp.id);
            return (
              <section
                key={grp.id}
                className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5 space-y-2.5"
              >
                <h2 className="text-xs font-bold text-[#2F7D32] uppercase tracking-wide border-b border-[#E2E2E8] pb-1.5">
                  {lang === 'pt' ? grp.pt : grp.en}
                </h2>
                <div className="divide-y divide-[#E2E2E8]">
                  {items.map(([key, cfg]) => {
                    const defVal = DEFAULT_LIMIARES[key].valor;
                    const isModified = Math.abs(cfg.valor - defVal) > 1e-6;
                    return (
                      <LimiarRow
                        key={key}
                        lang={lang}
                        cfg={cfg}
                        defaultValue={defVal}
                        isModified={isModified}
                        onCommit={(val) => onUpdateLimiar(key, val)}
                        onOpenFonte={onOpenFonte}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="max-w-5xl mx-auto">
          <PermanentDisclaimerFooter lang={lang} />
        </div>
      </div>
    </div>
  );
};

const LimiarRow: React.FC<{
  lang: Language;
  cfg: LimiarItem;
  defaultValue: number;
  isModified: boolean;
  onCommit: (val: number) => void;
  onOpenFonte: (fonteId: string) => void;
}> = ({ lang, cfg, defaultValue, isModified, onCommit, onOpenFonte }) => {
  const [draft, setDraft] = React.useState(
    formatNumber(cfg.valor, lang, 2, { trimTrailingZeros: true })
  );
  const [invalid, setInvalid] = React.useState(false);

  React.useEffect(() => {
    setDraft(formatNumber(cfg.valor, lang, 2, { trimTrailingZeros: true }));
    setInvalid(false);
  }, [cfg.valor, lang]);

  const handleChange = (raw: string) => {
    setDraft(raw);
    const parsed = parseStrictNumber(raw, lang, { allowNegative: false });
    if (!parsed.ok || parsed.value < cfg.min || parsed.value > cfg.max) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    onCommit(parsed.value);
  };

  return (
    <div className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
      <div className="min-w-0 space-y-1">
        <div className="text-xs font-medium text-[#1A1A1A]">
          {lang === 'pt' ? cfg.labelPt : cfg.labelEn}
          <AjudaCampo id={PREFIXO_LIMIAR + cfg.id} lang={lang} />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <KnowledgeTag
            kind={cfg.tipo === 'fonte' ? 'fato' : 'padrao'}
            lang={lang}
            fonteId={cfg.fonteId}
            onOpenFonte={onOpenFonte}
          />
          {isModified && (
            <span className="text-[10px] text-[#A16207] font-semibold">
              ({lang === 'pt' ? 'padrão:' : 'default:'}{' '}
              {formatNumber(defaultValue, lang, 2, { trimTrailingZeros: true })}
              )
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <input
          type="text"
          inputMode="decimal"
          data-ajuda-de={PREFIXO_LIMIAR + cfg.id}
          value={draft}
          onChange={(e) => handleChange(e.target.value)}
          className={`w-20 h-7 px-2 text-xs text-right tabular-nums border rounded-[2px] outline-none ${
            invalid
              ? 'border-[#B91C1C] bg-[#FFF8F8] text-[#B91C1C]'
              : 'border-[#D4D4DC] bg-[#FFFFFF] focus:border-[#2F7D32] text-[#1A1A1A]'
          }`}
        />
        <span className="text-[11px] text-[#555562] w-14 truncate">
          {cfg.unidade}
        </span>
      </div>
    </div>
  );
};
