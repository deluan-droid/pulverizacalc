import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  Droplets,
  FlaskConical,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { getFonteById } from '../data/fontes';
import { LICENCA_APP, LICENCAS_TERCEIROS } from '../data/licencas';
import { AUTOR, CIDADE, CNPJ, CONTATO, EMPRESA, LOGO_BENOGUST, SITE } from '../data/marca';
import { TRANSLATIONS } from '../i18n/translations';
import { GoldenTestResult, Language, ScreenId } from '../types/calculator';
import { APP_VERSION, SCHEMA_VERSION } from '../utils/calculations';

export type ModalType =
  | 'about'
  | 'concepts'
  | 'howCalculated'
  | 'goldenTests'
  | 'sourceDetail'
  | null;

interface HelpModalsProps {
  modal: ModalType;
  sourceId: string | null;
  lang: Language;
  activeScreen: ScreenId;
  goldenTests: GoldenTestResult[];
  onClose: () => void;
}

const CALC_SCREENS: Exclude<ScreenId, 'report' | 'settings' | 'sources'>[] = [
  'calibration',
  'speedCapacity',
  'nozzles',
  'dropletUniformity',
  'dilutionTank',
  'weatherDeltaT',
  'operationSim',
  'droneSprayer',
];

export const HelpModals: React.FC<HelpModalsProps> = ({
  modal,
  sourceId,
  lang,
  activeScreen,
  goldenTests,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal, onClose]);

  if (!modal) return null;

  const targetScreens: Exclude<ScreenId, 'report' | 'settings' | 'sources'>[] =
    activeScreen === 'report' ||
    activeScreen === 'settings' ||
    activeScreen === 'sources'
      ? CALC_SCREENS
      : [activeScreen];

  const passedCount = goldenTests.filter((g) => g.passed).length;
  const totalCount = goldenTests.length;
  const allPassed = passedCount === totalCount;
  const fonte = sourceId ? getFonteById(sourceId) : undefined;

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-[#1A1A1A]/35 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${
          modal === 'goldenTests' ? 'max-w-3xl' : 'max-w-lg'
        } bg-[#FFFFFF] border border-[#D4D4DC] rounded-[3px] flex flex-col max-h-[84vh] overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 py-3 bg-[#F6F6F8] border-b border-[#E2E2E8] flex items-center justify-between">
          <div className="flex items-center gap-2">
            {modal === 'about' && (
              <Droplets className="w-4 h-4 text-[#2F7D32]" />
            )}
            {modal === 'concepts' && (
              <BookOpen className="w-4 h-4 text-[#2F7D32]" />
            )}
            {modal === 'howCalculated' && (
              <Calculator className="w-4 h-4 text-[#2F7D32]" />
            )}
            {modal === 'goldenTests' && (
              <FlaskConical className="w-4 h-4 text-[#2F7D32]" />
            )}
            {modal === 'sourceDetail' && (
              <Info className="w-4 h-4 text-[#2F7D32]" />
            )}
            <h2 className="text-sm font-semibold text-[#1A1A1A]">
              {modal === 'about' && t.modals.aboutTitle}
              {modal === 'concepts' &&
                `${t.modals.conceptsTitle}${t.sidebar.items[activeScreen]}`}
              {modal === 'howCalculated' &&
                `${t.modals.howCalculatedTitle}${t.sidebar.items[activeScreen]}`}
              {modal === 'goldenTests' && t.modals.goldenTestsTitle}
              {modal === 'sourceDetail' && t.modals.sourceTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="w-6 h-6 rounded-[2px] flex items-center justify-center text-[#555562] hover:bg-[#E2E2E8] hover:text-[#1A1A1A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 overflow-y-auto space-y-3 text-xs text-[#1A1A1A]">
          {modal === 'about' && (
            <>
              <div className="flex items-center gap-3 pb-3 border-b border-[#E2E2E8]">
                <div className="w-10 h-10 rounded-[3px] bg-[#2F7D32] flex items-center justify-center text-[#FFFFFF] shrink-0">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-base font-bold text-[#1A1A1A]">
                    {t.appName}
                  </div>
                  <div className="text-xs text-[#555562] tabular-nums">
                    {t.modals.aboutVersionLabel}: <strong>{APP_VERSION}</strong>{' '}
                    · {t.modals.aboutSchemaLabel}:{' '}
                    <strong>{SCHEMA_VERSION}</strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 pb-3 border-b border-[#E2E2E8]">
                <img src={LOGO_BENOGUST} alt={EMPRESA} width={150} className="h-auto shrink-0" />
                <div className="leading-relaxed text-[#3F3F46]">
                  {lang === 'pt' ? 'Desenvolvido por' : 'Developed by'} <strong>{EMPRESA}</strong>
                  <br />
                  CNPJ {CNPJ} · {CIDADE}
                  <br />
                  {AUTOR}, {lang === 'pt' ? 'Engenheiro Agrícola' : 'Agricultural Engineer'}
                  <br />
                  <a className="text-[#2F7D32] underline" href={SITE} target="_blank" rel="noopener noreferrer">www.benogust.com.br</a>
                  {' · '}
                  <a className="text-[#2F7D32] underline" href={`mailto:${CONTATO}`}>{CONTATO}</a>
                </div>
              </div>

              <div className="p-2.5 bg-[#EDF5ED] border border-[#B8D8B9] rounded-[2px] text-[11px] font-medium text-[#256428]">
                {t.modals.aboutFamily}
              </div>

              <p className="leading-relaxed text-[#3F3F46]">
                {t.modals.aboutPurpose}
              </p>

              <div className="p-2.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] text-xs font-semibold text-[#1A1A1A]">
                {t.modals.aboutOfflineNotice}
              </div>

              <details data-licencas className="border border-[#E2E2E8] rounded-[2px] bg-[#F6F6F8]">
                <summary className="px-2.5 py-2 cursor-pointer text-xs font-semibold text-[#1A1A1A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2F7D32]">
                  {lang === 'pt' ? 'Licença e avisos de terceiros' : 'License and third-party notices'}
                </summary>
                <div className="px-2.5 pb-2.5 space-y-2 text-[10px] text-[#3F3F46]">
                  <div className="font-semibold text-[#1A1A1A]">
                    {lang === 'pt' ? 'PulverizaCalc: licença MIT' : 'PulverizaCalc: MIT license'}
                  </div>
                  <pre className="whitespace-pre-wrap break-words font-sans leading-snug">{LICENCA_APP}</pre>
                  <div className="font-semibold text-[#1A1A1A] pt-1">
                    {lang === 'pt' ? 'Componentes de terceiros embutidos' : 'Bundled third-party components'}
                  </div>
                  {LICENCAS_TERCEIROS.map((l) => (
                    <div key={l.nome}>
                      <div className="font-semibold">{l.nome} {l.versao} ({l.licenca})</div>
                      <pre className="whitespace-pre-wrap break-words font-sans leading-snug">{l.texto}</pre>
                    </div>
                  ))}
                </div>
              </details>
            </>
          )}

          {modal === 'concepts' && (
            <div className="space-y-4">
              {targetScreens.map((scr) => (
                <div key={scr} className="space-y-2">
                  <div className="text-xs font-bold text-[#2F7D32] border-b border-[#E2E2E8] pb-1">
                    {t.sidebar.items[scr]}
                  </div>
                  {t.screens[scr].concepts.map((c, i) => (
                    <div key={i}>
                      <div className="font-semibold text-[#1A1A1A]">
                        {c.term}
                      </div>
                      <div className="text-[#555562] mt-0.5 leading-relaxed">
                        {c.definition}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {modal === 'howCalculated' && (
            <div className="space-y-3">
              {targetScreens.map((scr) => (
                <div
                  key={scr}
                  className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]"
                >
                  <div className="font-bold text-[#1A1A1A]">
                    {t.sidebar.items[scr]}
                  </div>
                  <div className="text-[#555562] mt-1 leading-relaxed">
                    {t.screens[scr].formulaRef}
                  </div>
                </div>
              ))}
            </div>
          )}

          {modal === 'sourceDetail' && (
            <div className="space-y-3">
              {fonte ? (
                <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] space-y-2">
                  <div className="font-mono text-xs font-bold text-[#2F7D32]">
                    {fonte.id}
                  </div>
                  <div className="text-sm font-semibold text-[#1A1A1A]">
                    {fonte.titulo}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-[#555562]">
                        {t.modals.sourceAuthor}:{' '}
                      </span>
                      <strong>{fonte.instituicao}</strong>
                    </div>
                    <div>
                      <span className="text-[#555562]">
                        {t.modals.sourceYear}:{' '}
                      </span>
                      <strong>{fonte.ano}</strong>
                    </div>
                  </div>
                  <div className="text-[11px]">
                    <div className="text-[#555562]">{t.modals.sourceTags}:</div>
                    <div className="font-medium text-[#1A1A1A] mt-0.5">
                      {fonte.sustenta}
                    </div>
                  </div>
                  {fonte.url && (
                    <div className="pt-1 border-t border-[#E2E2E8] space-y-1">
                      <div className="text-[11px] text-[#555562]">
                        {t.modals.sourceUrl}:
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-[#1A1A1A] break-all">
                          {fonte.url}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            try {
                              navigator.clipboard?.writeText(fonte.url);
                            } catch {
                              // ignore
                            }
                            setCopiedUrl(true);
                            window.setTimeout(() => setCopiedUrl(false), 1800);
                          }}
                          className="shrink-0 h-6 px-2 bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px] text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedUrl ? (
                            <Check className="w-3 h-3 text-[#15803D]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{t.modals.copyUrl}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] text-[#555562]">
                  {sourceId || '-'}
                </div>
              )}
            </div>
          )}

          {modal === 'goldenTests' && (
            <div className="space-y-3">
              <div
                className={`p-3 rounded-[2px] border flex items-center justify-between ${
                  allPassed
                    ? 'bg-[#EDF5ED] border-[#B8D8B9] text-[#256428]'
                    : 'bg-[#FDECEC] border-[#E8B4B4] text-[#B71C1C]'
                }`}
              >
                <span className="font-semibold">
                  {t.modals.goldenTestsSummary}
                </span>
                <span className="font-bold tabular-nums text-sm">
                  {passedCount}/{totalCount}{' '}
                  {allPassed ? t.status.testsOk : t.status.testsFail}
                </span>
              </div>

              <div className="border border-[#E2E2E8] rounded-[2px] overflow-x-auto">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-[#F6F6F8] border-b border-[#E2E2E8] text-[#555562]">
                      <th className="py-2 px-2.5 font-semibold">ID</th>
                      <th className="py-2 px-2.5 font-semibold">
                        {t.modals.colCase}
                      </th>
                      <th className="py-2 px-2.5 font-semibold">
                        {t.modals.colExpected}
                      </th>
                      <th className="py-2 px-2.5 font-semibold">
                        {t.modals.colActual}
                      </th>
                      <th className="py-2 px-2.5 font-semibold text-right">
                        {t.modals.colStatus}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E2E8]">
                    {goldenTests.map((gt) => (
                      <tr
                        key={gt.id}
                        className={gt.passed ? 'bg-[#FFFFFF]' : 'bg-[#FFF5F5]'}
                      >
                        <td className="py-2 px-2.5 font-mono font-semibold text-[#555562] whitespace-nowrap">
                          {gt.id}
                        </td>
                        <td className="py-2 px-2.5">
                          <div className="font-semibold text-[#1A1A1A]">
                            {gt.category}
                          </div>
                          <div className="text-[#555562]">
                            {lang === 'pt' ? gt.namePt : gt.nameEn}
                          </div>
                        </td>
                        <td className="py-2 px-2.5 font-mono tabular-nums text-[#1A1A1A]">
                          {gt.expected}
                        </td>
                        <td className="py-2 px-2.5 font-mono tabular-nums text-[#1A1A1A]">
                          {gt.actual}
                        </td>
                        <td className="py-2 px-2.5 text-right whitespace-nowrap">
                          {gt.passed ? (
                            <span className="inline-flex items-center gap-1 text-[#2F7D32] font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {t.modals.passed}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#B71C1C] font-semibold">
                              <XCircle className="w-3.5 h-3.5" />
                              {t.modals.failed}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2.5 bg-[#F6F6F8] border-t border-[#E2E2E8] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-7 px-4 bg-[#2F7D32] hover:bg-[#256428] text-[#FFFFFF] text-xs font-semibold rounded-[3px] cursor-pointer"
          >
            {t.common.close}
          </button>
        </div>
      </div>
    </div>
  );
};
