import React from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import {
  DocumentState,
  FieldError,
  Language,
  ScreenId,
} from '../types/calculator';

interface StatusBarProps {
  lang: Language;
  activeScreen: ScreenId;
  docState: DocumentState;
  toastMessage: { text: string; isError?: boolean } | null;
  activeError: FieldError | null;
  testsPassed: number;
  testsTotal: number;
  onOpenGoldenTests: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  lang,
  activeScreen,
  docState,
  toastMessage,
  activeError,
  testsPassed,
  testsTotal,
  onOpenGoldenTests,
}) => {
  const t = TRANSLATIONS[lang];
  const allTestsOk = testsPassed === testsTotal;

  return (
    <footer className="no-print min-h-7 bg-[#FFFFFF] border-t border-[#E2E2E8] px-3 flex items-center justify-between text-[11px] text-[#555562] select-none shrink-0 gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        {activeError ? (
          <span className="font-semibold text-[#B71C1C] shrink-0 truncate max-w-[360px]">
            {activeError.message}
          </span>
        ) : (
          <span className="font-semibold text-[#2F7D32] shrink-0">
            {t.status.ready}
          </span>
        )}
        <span className="text-[#D4D4DC] hidden sm:inline">|</span>
        <span className="truncate hidden sm:inline">
          {t.status.screenLabel}:{' '}
          <strong className="font-semibold text-[#1A1A1A]">
            {t.sidebar.items[activeScreen]}
          </strong>
        </span>
        {toastMessage && (
          <>
            <span className="text-[#D4D4DC]">|</span>
            <span
              className={`font-medium truncate ${
                toastMessage.isError ? 'text-[#B71C1C]' : 'text-[#2F7D32]'
              }`}
            >
              {toastMessage.text}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenGoldenTests}
          className={`px-1.5 py-1.5 sm:py-0.5 rounded-[2px] border text-[11px] font-semibold tabular-nums cursor-pointer transition-colors ${
            allTestsOk
              ? 'bg-[#F6F6F8] border-[#E2E2E8] text-[#2F7D32] hover:bg-[#EDF5ED]'
              : 'bg-[#FDECEC] border-[#E8B4B4] text-[#B71C1C] hover:bg-[#FBDCDC]'
          }`}
        >
          {t.status.testsLabel}: {testsPassed}/{testsTotal}{' '}
          {allTestsOk ? t.status.testsOk : t.status.testsFail}
        </button>
        <span className="text-[#D4D4DC] hidden sm:inline">|</span>
        <span className="hidden sm:inline">
          {t.status.languageLabel}:{' '}
          <strong className="font-semibold text-[#1A1A1A]">
            {lang === 'pt' ? 'PT-BR' : 'EN'}
          </strong>
        </span>
        <span className="text-[#D4D4DC]">|</span>
        <span>
          {t.status.stateLabel}:{' '}
          <strong className="font-semibold text-[#1A1A1A]">
            {t.status.states[docState]}
          </strong>
        </span>
      </div>
    </footer>
  );
};
