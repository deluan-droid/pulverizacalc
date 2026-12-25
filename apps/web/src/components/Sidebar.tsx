import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  CloudSun,
  Crosshair,
  Fan,
  FileText,
  FlaskConical,
  Gauge,
  Grid3x3,
  PlayCircle,
  SlidersHorizontal,
  SprayCan,
  X,
} from 'lucide-react';
import { EMPRESA, LOGO_BENOGUST, SITE } from '../data/marca';
import { TRANSLATIONS } from '../i18n/translations';
import { Language, ScreenId } from '../types/calculator';

interface SidebarProps {
  lang: Language;
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const SCREEN_ICONS: Record<ScreenId, React.ReactNode> = {
  calibration: <Crosshair className="w-3.5 h-3.5 shrink-0" />,
  speedCapacity: <Gauge className="w-3.5 h-3.5 shrink-0" />,
  nozzles: <SprayCan className="w-3.5 h-3.5 shrink-0" />,
  dropletUniformity: <Grid3x3 className="w-3.5 h-3.5 shrink-0" />,
  dilutionTank: <FlaskConical className="w-3.5 h-3.5 shrink-0" />,
  weatherDeltaT: <CloudSun className="w-3.5 h-3.5 shrink-0" />,
  operationSim: <PlayCircle className="w-3.5 h-3.5 shrink-0" />,
  droneSprayer: <Fan className="w-3.5 h-3.5 shrink-0" />,
  report: <FileText className="w-3.5 h-3.5 shrink-0" />,
  settings: <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />,
  sources: <BookOpen className="w-3.5 h-3.5 shrink-0" />,
};

const SPRAYING_ORDER: ScreenId[] = [
  'calibration',
  'speedCapacity',
  'nozzles',
  'dropletUniformity',
  'dilutionTank',
  'weatherDeltaT',
  'operationSim',
  'droneSprayer',
];

const MANAGEMENT_ORDER: ScreenId[] = ['report', 'settings', 'sources'];

export const Sidebar: React.FC<SidebarProps> = ({
  lang,
  activeScreen,
  onSelectScreen,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const t = TRANSLATIONS[lang];
  const [groupOpen, setGroupOpen] = useState(true);
  const [mgmtOpen, setMgmtOpen] = useState(true);

  const renderItem = (id: ScreenId) => {
    const isActive = activeScreen === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => {
          onSelectScreen(id);
          if (onCloseMobile) onCloseMobile();
        }}
        className={`w-full px-2.5 py-2 flex items-center gap-2 text-left text-xs rounded-[3px] cursor-pointer transition-colors ${
          isActive
            ? 'bg-[#2F7D32] text-[#FFFFFF] font-semibold'
            : 'text-[#1A1A1A] hover:bg-[#F6F6F8] font-medium'
        }`}
      >
        <span className={isActive ? 'text-[#FFFFFF]' : 'text-[#555562]'}>
          {SCREEN_ICONS[id]}
        </span>
        <span className="truncate">{t.sidebar.items[id]}</span>
      </button>
    );
  };

  const sidebarContent = (
    <>
      <div className="p-2 space-y-2">
        {onCloseMobile && (
          <div className="md:hidden flex items-center justify-between px-2 py-1 border-b border-[#E2E2E8] mb-1">
            <span className="text-xs font-bold text-[#1A1A1A]">{t.appName}</span>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={t.extras.croquiViews.closeModal}
              className="p-2.5 md:p-1 rounded-[2px] text-[#555562] hover:bg-[#F6F6F8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {/* Group 1: Pulverização */}
        <div>
          <button
            type="button"
            onClick={() => setGroupOpen((v) => !v)}
            className="w-full px-2 py-2.5 md:py-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A] hover:bg-[#F6F6F8] rounded-[2px] cursor-pointer transition-colors"
          >
            {groupOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-[#555562] shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-[#555562] shrink-0" />
            )}
            <span className="truncate">{t.sidebar.groupSpraying}</span>
          </button>

          {groupOpen && (
            <div className="mt-1 ml-2 pl-2 border-l border-[#E2E2E8] space-y-0.5">
              {SPRAYING_ORDER.map(renderItem)}
            </div>
          )}
        </div>

        {/* Group 2: Gestão e Referências */}
        <div>
          <button
            type="button"
            onClick={() => setMgmtOpen((v) => !v)}
            className="w-full px-2 py-2.5 md:py-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A] hover:bg-[#F6F6F8] rounded-[2px] cursor-pointer transition-colors"
          >
            {mgmtOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-[#555562] shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-[#555562] shrink-0" />
            )}
            <span className="truncate">{t.sidebar.groupManagement}</span>
          </button>

          {mgmtOpen && (
            <div className="mt-1 ml-2 pl-2 border-l border-[#E2E2E8] space-y-0.5">
              {MANAGEMENT_ORDER.map(renderItem)}
            </div>
          )}
        </div>
      </div>

      {/* Bottom concise subtitle */}
      <div className="mt-auto p-3 border-t border-[#E2E2E8] bg-[#FFFFFF] text-center">
        <a href={SITE} target="_blank" rel="noopener noreferrer">
          <img src={LOGO_BENOGUST} alt={EMPRESA} width={120} className="mx-auto h-auto" />
        </a>
        <div className="text-[11px] text-[#6E6E7A] mt-1.5 leading-snug">{t.appSubtitle}</div>
      </div>
    </>
  );

  return (
    <>
      <aside className="no-print hidden md:flex w-[230px] shrink-0 bg-[#FFFFFF] border-r border-[#E2E2E8] flex-col select-none overflow-y-auto">
        {sidebarContent}
      </aside>
      {mobileOpen && (
        <div className="no-print md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[230px] max-w-[80vw] h-full bg-[#FFFFFF] border-r border-[#E2E2E8] flex flex-col select-none overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
