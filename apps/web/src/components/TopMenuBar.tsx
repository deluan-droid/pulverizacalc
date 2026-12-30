import React, { useEffect, useRef, useState } from 'react';
import { Check, Droplets, Menu } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/calculator';

type MenuKey = 'file' | 'view' | 'language' | 'help';

interface TopMenuBarProps {
  lang: Language;
  showCroqui: boolean;
  showNotes: boolean;
  highContrast: boolean;
  onNewCalc: () => void;
  onLoadExample: () => void;
  onSaveBrowser: () => void;
  onRestoreSaved: () => void;
  onPrintReport: () => void;
  onToggleCroqui: () => void;
  onToggleNotes: () => void;
  onToggleHighContrast: () => void;
  onChangeLanguage: (lang: Language) => void;
  onOpenConcepts: () => void;
  onOpenHowCalculated: () => void;
  onOpenGoldenTests: () => void;
  onOpenSources: () => void;
  onOpenAbout: () => void;
  onToggleMobileMenu?: () => void;
  conta?: React.ReactNode;
}

export const TopMenuBar: React.FC<TopMenuBarProps> = ({
  lang,
  showCroqui,
  showNotes,
  highContrast,
  onNewCalc,
  onLoadExample,
  onSaveBrowser,
  onRestoreSaved,
  onPrintReport,
  onToggleCroqui,
  onToggleNotes,
  onToggleHighContrast,
  onChangeLanguage,
  onOpenConcepts,
  onOpenHowCalculated,
  onOpenGoldenTests,
  onOpenSources,
  onOpenAbout,
  onToggleMobileMenu,
  conta,
}) => {
  const t = TRANSLATIONS[lang];
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const runAction = (fn: () => void) => {
    setOpenMenu(null);
    fn();
  };

  const renderMenuButton = (key: MenuKey, label: string) => {
    const isOpen = openMenu === key;
    return (
      <button
        type="button"
        onClick={() => setOpenMenu(isOpen ? null : key)}
        onMouseEnter={() => {
          if (openMenu !== null && openMenu !== key) setOpenMenu(key);
        }}
        className={`h-9 md:h-7 px-2 sm:px-2.5 text-xs font-medium rounded-[2px] cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
          isOpen
            ? 'bg-[#2F7D32] text-[#FFFFFF]'
            : 'text-[#1A1A1A] hover:bg-[#ECECF1]'
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <header
      ref={barRef}
      className="no-print min-h-10 md:h-10 bg-[#FFFFFF] border-b border-[#E2E2E8] px-2 sm:px-3 py-1 md:py-0 flex flex-wrap md:flex-nowrap items-center justify-between gap-x-2 gap-y-1 select-none shrink-0 z-30"
    >
      <div className="flex items-center flex-wrap md:flex-nowrap gap-2 sm:gap-3 md:gap-4 min-w-0">
        {/* Application identity + mobile sidebar drawer button */}
        <div className="flex items-center gap-1.5 sm:gap-2 pr-2 sm:pr-3 border-r border-[#E2E2E8] shrink-0">
          {onToggleMobileMenu && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label="Menu"
              className="md:hidden w-9 h-9 rounded-[2px] border border-[#D4D4DC] bg-[#F6F6F8] hover:bg-[#ECECF2] flex items-center justify-center text-[#1A1A1A] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
          <div className="w-6 h-6 rounded-[2px] bg-[#2F7D32] flex items-center justify-center text-[#FFFFFF]">
            <Droplets className="w-3.5 h-3.5" />
          </div>
          <span className="text-[13px] font-bold tracking-tight text-[#1A1A1A] whitespace-nowrap">
            {t.appName}
          </span>
        </div>

        {/* Classic desktop menus */}
        <nav className="flex items-center gap-0.5 sm:gap-1 relative flex-wrap">
          {/* Arquivo / File */}
          <div className="md:relative">
            {renderMenuButton('file', t.menu.file)}
            {openMenu === 'file' && (
              <div className="absolute left-0 top-full mt-0.5 w-56 bg-[#FFFFFF] border border-[#D4D4DC] rounded-[3px] py-1 z-40">
                <MenuItem label={t.menu.newCalc} onClick={() => runAction(onNewCalc)} />
                <MenuItem label={t.menu.loadExample} onClick={() => runAction(onLoadExample)} />
                <div className="my-1 border-t border-[#E2E2E8]" />
                <MenuItem label={t.menu.saveBrowser} onClick={() => runAction(onSaveBrowser)} />
                <MenuItem label={t.menu.restoreSaved} onClick={() => runAction(onRestoreSaved)} />
                <div className="my-1 border-t border-[#E2E2E8]" />
                <MenuItem label={t.menu.printReport} onClick={() => runAction(onPrintReport)} />
              </div>
            )}
          </div>

          {/* Exibir / View */}
          <div className="md:relative">
            {renderMenuButton('view', t.menu.view)}
            {openMenu === 'view' && (
              <div className="absolute left-0 top-full mt-0.5 w-60 bg-[#FFFFFF] border border-[#D4D4DC] rounded-[3px] py-1 z-40">
                <MenuItem
                  label={t.menu.showCroqui}
                  checked={showCroqui}
                  onClick={() => runAction(onToggleCroqui)}
                />
                <MenuItem
                  label={t.menu.showNotes}
                  checked={showNotes}
                  onClick={() => runAction(onToggleNotes)}
                />
                <div className="my-1 border-t border-[#E2E2E8]" />
                <MenuItem
                  label={t.menu.highContrast}
                  checked={highContrast}
                  onClick={() => runAction(onToggleHighContrast)}
                />
              </div>
            )}
          </div>

          {/* Idioma / Language */}
          <div className="md:relative">
            {renderMenuButton('language', t.menu.language)}
            {openMenu === 'language' && (
              <div className="absolute left-0 top-full mt-0.5 w-52 bg-[#FFFFFF] border border-[#D4D4DC] rounded-[3px] py-1 z-40">
                <MenuItem
                  label={t.menu.portuguese}
                  checked={lang === 'pt'}
                  onClick={() => runAction(() => onChangeLanguage('pt'))}
                />
                <MenuItem
                  label={t.menu.english}
                  checked={lang === 'en'}
                  onClick={() => runAction(() => onChangeLanguage('en'))}
                />
              </div>
            )}
          </div>

          {/* Ajuda / Help */}
          <div className="md:relative">
            {renderMenuButton('help', t.menu.help)}
            {openMenu === 'help' && (
              <div className="absolute left-0 top-full mt-0.5 w-56 bg-[#FFFFFF] border border-[#D4D4DC] rounded-[3px] py-1 z-40">
                <MenuItem label={t.menu.concepts} onClick={() => runAction(onOpenConcepts)} />
                <MenuItem label={t.menu.howCalculated} onClick={() => runAction(onOpenHowCalculated)} />
                <MenuItem label={t.menu.goldenTests} onClick={() => runAction(onOpenGoldenTests)} />
                <MenuItem label={t.menu.sources} onClick={() => runAction(onOpenSources)} />
                <div className="my-1 border-t border-[#E2E2E8]" />
                <MenuItem label={t.menu.about} onClick={() => runAction(onOpenAbout)} />
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Right quick controls */}
      <div className="flex items-center gap-2 shrink-0">
        {highContrast && (
          <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#1A1A1A] text-[#FFFFFF] rounded-[2px]">
            {t.extras.highContrastBadge}
          </span>
        )}
        <div className="flex items-center border border-[#D4D4DC] rounded-[2px] overflow-hidden">
          <button
            type="button"
            onClick={() => onChangeLanguage('pt')}
            className={`px-3 md:px-2 py-2 md:py-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              lang === 'pt'
                ? 'bg-[#2F7D32] text-[#FFFFFF]'
                : 'bg-[#F6F6F8] text-[#555562] hover:bg-[#ECECF1]'
            }`}
          >
            PT
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className={`px-3 md:px-2 py-2 md:py-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              lang === 'en'
                ? 'bg-[#2F7D32] text-[#FFFFFF]'
                : 'bg-[#F6F6F8] text-[#555562] hover:bg-[#ECECF1]'
            }`}
          >
            EN
          </button>
        </div>
        {conta}
      </div>
    </header>
  );
};

const MenuItem: React.FC<{
  label: string;
  checked?: boolean;
  onClick: () => void;
}> = ({ label, checked, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full px-3 py-2.5 md:py-1.5 text-left text-xs text-[#1A1A1A] hover:bg-[#EDF5ED] hover:text-[#2F7D32] flex items-center gap-2 cursor-pointer transition-colors"
  >
    <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
      {checked ? <Check className="w-3.5 h-3.5 text-[#2F7D32]" /> : null}
    </span>
    <span className="truncate">{label}</span>
  </button>
);
