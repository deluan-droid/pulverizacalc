import React, { useEffect, useRef, useState } from 'react';
import { EMPRESA, LOGO_BENOGUST } from '../data/marca';
import { lengthCm_to_m } from 'pulverizacalc-core';
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  Info,
  Printer,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { FONTES } from '../data/fontes';
import { TRANSLATIONS } from '../i18n/translations';
import {
  AllCalculatedResults,
  CalculatorInputs,
  DropletSampleValidationMap,
  FieldValidationMap,
  Language,
  NumericInputKey,
  RegistroHistorico,
} from '../types/calculator';
import { juntaNomes, rotuloCampo } from '../utils/rotulos';
import { APP_VERSION, FIELD_SPECS, SCHEMA_VERSION } from '../utils/calculations';
import {
  formatDateTime,
  comLimiar,
  formatHoursMinutes,
  formatNumber,
  parseStrictNumber,
} from '../utils/formatting';
import { CAMPOS_LIMITE_BULA } from '../calc/registroOperacao';
import type { LimiaresMap } from '../data/limiares';
import { hashDoEstado, type EstadoApp, type RegistroOperacao } from '../persistencia/estado';
import { extrasDaTela, TELAS_RELATORIO, type ExtrasTela } from '../relatorio/extras';
import type { TelaCalculo } from '../regras/interpretacao';
import { ReportHeaderEmblem } from './croqui/SvgPrimitives';
import { abasDoExcel } from '../relatorio/excel';
import { gerarXlsx } from '../utils/xlsx';
import { linhasPlanilha, textoCsv } from '../relatorio/planilha';
import { passosDaTela } from '../relatorio/passos';
import { ComoLer } from './ComoLer';
import { PassosCalculo } from './PassosCalculo';
import { OperationHeatmap } from './OperationHeatmap';

interface ReportViewProps {
  lang: Language;
  inputs: CalculatorInputs;
  results: AllCalculatedResults;
  limiares: LimiaresMap;
  errors: FieldValidationMap;
  sampleErrors: DropletSampleValidationMap;
  /** Estado completo (mesmo que vai para o JSON): é dele que sai o código de conferência. */
  estado: EstadoApp;
  historico: RegistroHistorico[];
  onCopySuccess: () => void;
  onSaveToHistory: () => void;
  onRestoreHistory: (rec: RegistroHistorico) => void;
  onDeleteHistory: (id: string) => void;
  onExportJsonBackup: () => void | Promise<void>;
  onImportJsonBackup: (rawText: string) => void | Promise<void>;
}

export const ReportView: React.FC<ReportViewProps> = ({
  lang,
  inputs,
  results,
  limiares,
  errors,
  sampleErrors,
  estado,
  historico,
  onCopySuccess,
  onSaveToHistory,
  onRestoreHistory,
  onDeleteHistory,
  onExportJsonBackup,
  onImportJsonBackup,
}) => {
  const t = TRANSLATIONS[lang];
  const [copied, setCopied] = useState(false);
  const [historyFilter, setHistoryFilter] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [now] = useState(() => new Date());
  const [hash, setHash] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let vivo = true;
    hashDoEstado(estado).then((h) => vivo && setHash(h), () => vivo && setHash(null));
    return () => {
      vivo = false;
    };
  }, [estado]);
  const hashTexto =
    hash === undefined
      ? lang === 'pt' ? 'calculando...' : 'computing...'
      : hash ?? (lang === 'pt' ? 'indisponível neste navegador' : 'unavailable in this browser');
  const extras = Object.fromEntries(
    TELAS_RELATORIO.map((tela) => [tela, extrasDaTela(tela, { lang, inputs, results, limiares, errors, sampleErrors })])
  ) as Record<TelaCalculo, ExtrasTela>;

  const f = (
    val: number | null | undefined,
    dec = 2,
    opts?: { signed?: boolean; trimTrailingZeros?: boolean }
  ) => formatNumber(val, lang, dec, opts);

  const rawFmt = (key: NumericInputKey, dec = 2) => {
    const parsed = parseStrictNumber(inputs[key], lang, {
      allowNegative: FIELD_SPECS[key].allowNegative,
    });
    if (!parsed.ok) return '-';
    return formatNumber(parsed.value, lang, dec, { trimTrailingZeros: true });
  };

  const cropDisplay =
    inputs.cropType === 'other' && inputs.customCrop.trim()
      ? `${t.context.crops.other} (${inputs.customCrop.trim()})`
      : t.context.crops[inputs.cropType];

  const nozzleSummary = `${t.nozzleSelector.types[inputs.nozzleType]} · ${t.nozzleSelector.angles[inputs.fanAngle]} · ${
    inputs.nozzleIsoCode === 'custom'
      ? t.nozzleSelector.isoCustomOption
      : `ISO ${inputs.nozzleIsoCode}`
  } · ${t.nozzleSelector.meshes[inputs.filterMesh]}`;

  const prodUnit =
    inputs.productDoseUnit === 'L/ha'
      ? 'L'
      : inputs.productDoseUnit === 'mL/ha'
        ? 'mL'
        : inputs.productDoseUnit === 'g/ha'
          ? 'g'
          : 'kg';

  const fotoCount = inputs.dropletSamples.filter((x) => x.origem === 'foto').length;
  const checklistCheckedCount = Object.values(inputs.droneChecklist).filter(
    Boolean
  ).length;

  const filteredHistory = historico.filter((item) => {
    const q = historyFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      item.cultura.toLowerCase().includes(q) ||
      item.talhao.toLowerCase().includes(q) ||
      item.resumoTitulo.toLowerCase().includes(q) ||
      item.dataHora.toLowerCase().includes(q)
    );
  });

  const baixar = (conteudo: BlobPart, tipo: string, extensao: string) => {
    const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulverizacalc-${now.toISOString().slice(0, 10)}.${extensao}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () =>
    baixar(textoCsv(linhasPlanilha({ lang, inputs, results, cultura: cropDisplay, historico, agora: now, limiares })), 'text/csv;charset=utf-8;', 'csv');

  const handleExportExcel = () =>
    baixar(
      gerarXlsx(abasDoExcel({ lang, inputs, results, limiares, errors, sampleErrors, cultura: cropDisplay, historico, agora: now })) as Uint8Array<ArrayBuffer>,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'xlsx'
    );

  const buildPlainTextSummary = (): string => {
    const lines: string[] = [
      t.report.summaryHeader,
      `v${APP_VERSION} | schema_version=${SCHEMA_VERSION} | ${t.report.generatedAt}: ${formatDateTime(now, lang)}`,
      t.report.disclaimerNote,
      '========================================',
      '',
      t.report.sectionContext,
      `  ${t.context.cropLabel}: ${cropDisplay} | ${t.extras.contextExtra.stageLabel}: ${inputs.estadio || '-'} | ${t.context.fieldPlotLabel}: ${inputs.fieldPlotId || '-'}`,
      `  ${t.extras.contextExtra.operatorLabel}: ${inputs.operador || '-'} | ${t.extras.contextExtra.rtLabel}: ${inputs.responsavelTecnico || '-'}`,
      '',
      t.report.sectionCalibration,
    ];
    if (results.calibration.valid) {
      lines.push(
        `  -> ${t.results.calibration.actualVolume}: ${f(results.calibration.actualVolume, 1)} L/ha (${f(results.calibration.deviationPct, 1, { signed: true })}%) | q_req: ${f(results.calibration.requiredNozzleFlow, 2)} L/min`
      );
    }
    if (results.speedCapacity.valid) {
      lines.push(
        '',
        t.report.sectionSpeed,
        `  -> ${f(results.speedCapacity.speedKmh, 2)} km/h | Ce: ${f(results.speedCapacity.effectiveCapacity, 2)} ha/h | ${f(results.speedCapacity.areaIn8h, 1)} ha/8h`
      );
    }
    if (results.nozzles.valid) {
      lines.push(
        '',
        t.report.sectionNozzles,
        `  ${nozzleSummary} -> q_corr: ${f(results.nozzles.correctedNominalFlow, 2)} L/min | P_nec: ${f(results.nozzles.requiredPressure, 2)} bar | ${lang === 'pt' ? 'Desgaste' : 'Wear'}: ${f(results.nozzles.wearPct, 1, { signed: true })}%`
      );
    }
    if (results.dropletUniformity.valid) {
      lines.push(
        '',
        t.report.sectionUniformity,
        `  -> ${lang === 'pt' ? 'Densidade média' : 'Mean density'}: ${f(results.dropletUniformity.densityMean, 1)} ${lang === 'pt' ? 'gotas/cm²' : 'drops/cm²'} | CV: ${results.dropletUniformity.densityCvPct !== null ? `${f(results.dropletUniformity.densityCvPct, 1)}%` : 'n<3'} | ${lang === 'pt' ? 'Cobertura' : 'Coverage'}: ${f(results.dropletUniformity.coverageMean, 1)}%`
      );
    }
    if (results.dilutionTank.valid) {
      lines.push(
        '',
        t.report.sectionDilution,
        `  -> ${lang === 'pt' ? 'Calda' : 'Mix'}: ${f(results.dilutionTank.totalSprayMix, 1)} L | ${lang === 'pt' ? 'Produto' : 'Product'}: ${f(results.dilutionTank.totalProduct, 2)} ${prodUnit} | ${lang === 'pt' ? 'Água' : 'Water'}: ${f(results.dilutionTank.totalWater, 1)} L`
      );
    }
    if (results.weatherDeltaT.valid) {
      lines.push(
        '',
        t.report.sectionWeather,
        `  -> P: ${f(results.weatherDeltaT.pressureKpa, 2)} kPa | Tw: ${f(results.weatherDeltaT.wetBulbTemp, 2)} °C | ΔT: ${f(results.weatherDeltaT.deltaT, 2)} °C`,
        `  -> ${t.extras.weatherDecisionNotice}`
      );
    }
    if (results.operationSim.valid) {
      const sim = results.operationSim;
      lines.push(
        '',
        t.report.sectionSimulation,
        `  -> ${lang === 'pt' ? 'Cargas' : 'Loads'}: ${f(sim.totalLoads, 0)} | ${lang === 'pt' ? 'Tempo total' : 'Total time'}: ${formatHoursMinutes(sim.totalTimeHours, lang)}`
      );
    }
    if (results.droneSprayer.valid) {
      lines.push(
        '',
        t.report.sectionDrone,
        `  -> Q_total: ${f(results.droneSprayer.totalRequiredFlow, 2)} L/min | Ct: ${f(results.droneSprayer.theoreticalCapacity, 2)} ha/h | Checklist MAPA 298: ${checklistCheckedCount}/12`
      );
    }
    lines.push('', t.knowledge.footerDisclaimer);
    return lines.join('\n');
  };

  const handleCopy = async () => {
    const text = buildPlainTextSummary();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    onCopySuccess();
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="print-container flex-1 min-h-0 flex flex-col overflow-hidden bg-[#F6F6F8]">
      {/* Report Top Action Header */}
      <div className="px-5 py-3 bg-[#FFFFFF] border-b border-[#E2E2E8] flex items-center justify-between gap-3 shrink-0 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <img src={LOGO_BENOGUST} alt={EMPRESA} width={96} className="h-auto shrink-0" />
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold text-[#1A1A1A] leading-tight">
              {t.report.title}
            </h1>
            <p className="text-xs text-[#555562] mt-0.5 tabular-nums">
              {t.report.generatedAt}:{' '}
              <strong className="font-semibold text-[#1A1A1A]">
                {formatDateTime(now, lang)}
              </strong>{' '}
              · v{APP_VERSION} · schema_version={SCHEMA_VERSION}
            </p>
            <p className="text-[10px] text-[#555562] mt-0.5 tabular-nums break-all">
              {lang === 'pt' ? 'Código de conferência (SHA-256 do estado)' : 'Check code (SHA-256 of the state)'}:{' '}
              <span className="font-mono">{hashTexto}</span>
            </p>
            <div className="mt-1">
              <ComoLer id="relatorio" lang={lang} />
            </div>
          </div>
        </div>

        <div className="no-print flex items-center gap-1.5 flex-wrap min-w-0 max-w-full">
          <button
            type="button"
            onClick={onSaveToHistory}
            className="h-8 px-2.5 bg-[#EDF5ED] hover:bg-[#DCECDC] text-[#15803D] border border-[#B8D8B9] text-xs font-semibold rounded-[3px] flex items-center gap-1.5 cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span>{lang === 'pt' ? 'Salvar registro' : 'Save record'}</span>
          </button>

          <button
            type="button"
            onClick={onExportJsonBackup}
            className="h-8 px-2.5 bg-[#FFFFFF] hover:bg-[#F6F6F8] text-[#1A1A1A] border border-[#D4D4DC] text-xs font-medium rounded-[3px] flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#555562]" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-8 px-2.5 bg-[#FFFFFF] hover:bg-[#F6F6F8] text-[#1A1A1A] border border-[#D4D4DC] text-xs font-medium rounded-[3px] flex items-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#555562]" />
            <span>{lang === 'pt' ? 'Importar JSON' : 'Import JSON'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  onImportJsonBackup(reader.result);
                }
              };
              reader.readAsText(file);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            onClick={handleExportExcel}
            className="h-8 px-2.5 bg-[#FFFFFF] hover:bg-[#F6F6F8] text-[#1A1A1A] border border-[#D4D4DC] text-xs font-medium rounded-[3px] flex items-center gap-1 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#2F7D32]" />
            <span>{lang === 'pt' ? 'Excel com fórmulas' : 'Excel with formulas'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="h-8 px-2.5 bg-[#FFFFFF] hover:bg-[#F6F6F8] text-[#1A1A1A] border border-[#D4D4DC] text-xs font-medium rounded-[3px] flex items-center gap-1 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#555562]" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="h-8 px-2.5 bg-[#FFFFFF] hover:bg-[#F6F6F8] text-[#1A1A1A] border border-[#D4D4DC] text-xs font-medium rounded-[3px] flex items-center gap-1 cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#2F7D32]" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#555562]" />
            )}
            <span>{copied ? t.report.copiedBtn : t.report.copyBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="h-8 px-3 bg-[#2F7D32] hover:bg-[#256428] text-[#FFFFFF] text-xs font-semibold rounded-[3px] flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{lang === 'pt' ? 'Gerar PDF' : 'Generate PDF'}</span>
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="print-body flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5">
        {/* Saved History Section (no-print) */}
        <section className="no-print max-w-5xl mx-auto bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap border-b border-[#E2E2E8] pb-2">
            <h2 className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wide">
              {lang === 'pt'
                ? `Histórico de Registros Salvos (${historico.length})`
                : `Saved Operation History (${historico.length})`}
            </h2>
            <input
              type="text"
              value={historyFilter}
              onChange={(e) => setHistoryFilter(e.target.value)}
              placeholder={
                lang === 'pt'
                  ? 'Filtrar por cultura, talhão ou data...'
                  : 'Filter by crop, field, or date...'
              }
              className="w-60 h-7 px-2 text-xs bg-[#F6F6F8] border border-[#D4D4DC] rounded-[2px] outline-none"
            />
          </div>

          {filteredHistory.length === 0 ? (
            <div className="text-xs text-[#6E6E7A] py-2">
              {lang === 'pt'
                ? 'Nenhum registro salvo ainda. Clique em "Salvar registro" acima para guardar uma fotografia dos cálculos atuais.'
                : 'No saved records yet. Click "Save record" above to store a snapshot of current calculations.'}
            </div>
          ) : (
            <div className="divide-y divide-[#E2E2E8] max-h-48 overflow-y-auto">
              {filteredHistory.map((rec) => (
                <div
                  key={rec.id}
                  className="py-2 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#1A1A1A] break-words">
                      {rec.resumoTitulo}
                    </div>
                    <div className="text-[11px] text-[#555562] tabular-nums">
                      {formatDateTime(new Date(rec.dataHora), lang)} ·{' '}
                      {rec.cultura} · {rec.talhao || '-'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRestoreHistory(rec)}
                      className="h-6 px-2 bg-[#EDF5ED] text-[#15803D] border border-[#B8D8B9] text-[11px] font-semibold rounded-[2px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{lang === 'pt' ? 'Carregar' : 'Load'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHistory(rec.id)}
                      className="h-6 px-1.5 text-[#555562] hover:text-[#B91C1C] cursor-pointer"
                      title={lang === 'pt' ? 'Excluir' : 'Delete'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="max-w-5xl mx-auto px-3.5 py-2 bg-[#FEF8E7] border border-[#E6B84C] rounded-[3px] flex items-center gap-2 text-xs text-[#5C3D00]">
          <ShieldAlert className="w-4 h-4 text-[#A16207] shrink-0" />
          <span className="font-medium">{t.report.disclaimerNote}</span>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* 0. Crop & Equipment Context */}
          <div className="md:col-span-2">
            <ReportSection
              lang={lang}
              title={t.report.sectionContext}
              valid={true}
              incompleteText={t.report.incompleteSection}
              inputsCol={lang === 'pt' ? 'Cultura e Equipe' : 'Crop & Team'}
              outputsCol={lang === 'pt' ? 'Equipamento (Usuário)' : 'Equipment (User)'}
              inputsList={[
                [t.context.cropLabel, cropDisplay],
                [t.extras.contextExtra.stageLabel, inputs.estadio.trim() || '-'],
                [t.context.fieldPlotLabel, inputs.fieldPlotId.trim() || '-'],
                [t.extras.contextExtra.operatorLabel, inputs.operador.trim() || '-'],
                [t.extras.contextExtra.rtLabel, inputs.responsavelTecnico.trim() || '-'],
              ]}
              outputsList={[
                [t.context.equipmentTypeLabel, t.context.equipmentTypes[inputs.sprayerEquipment]],
                [t.context.sprayerModelLabel, inputs.sprayerModel.trim() || '-'],
                [t.context.cropRowSpacingLabel, `${rawFmt('cropRowSpacing', 2)} m`],
                [t.inputs.nozzleSpacing, `${rawFmt('nozzleSpacing', 2)} m`],
                [t.context.boomHeightLabel, `${rawFmt('boomHeight', 2)} m`],
                [t.context.plantHeightLabel, `${rawFmt('plantHeight', 2)} m`],
                [t.context.trackWidthLabel, `${rawFmt('trackWidth', 2)} m`],
                [t.context.tireSpecLabel, inputs.tireSpec.trim() || '-'],
                ...(() => {
                  const tcr = results.tireClearance;
                  const rows: [string, string][] = [
                    [
                      t.context.tireWidthLabel,
                      tcr.ok ? `${f(tcr.resultado.tireWidthM, 2)} m` : '-',
                    ],
                  ];
                  if (tcr.ok) {
                    const tc = tcr.resultado;
                    rows.push([
                      `${t.context.leftMinClearanceLabel} / ${t.context.rightMinClearanceLabel}`,
                      `${f(tc.leftMinClearanceCm, 1)} cm / ${f(tc.rightMinClearanceCm, 1)} cm${
                        tc.hasCrushingRisk
                          ? ` (${t.context.crushingRiskBadge}: ${f(tc.overlapCm, 1)} cm)`
                          : ''
                      }`,
                    ]);
                    rows.push([
                      t.context.centeredClearanceLabel,
                      `${f(tc.centeredSideClearanceCm, 1)} cm`,
                    ]);
                    if (inputs.sprayerEquipment === 'mountedTractor') {
                      const d = tcr.dianteiro;
                      rows.push([t.context.frontTireSpecLabel, inputs.frontTireSpec.trim() || '-']);
                      rows.push([
                        t.context.frontAxle,
                        d
                          ? `${t.context.trackWidthLabel} ${f(d.trackWidthM, 2)} m · ${t.context.tireSpecLabel} ${f(d.tireWidthM, 2)} m · ${t.context.minClearanceLabel} ${f(d.actualMinClearanceCm, 1)} cm${
                              d.hasCrushingRisk ? ` (${t.context.crushingRiskBadge}: ${f(d.overlapCm, 1)} cm)` : ''
                            }`
                          : t.context.frontMissing.replace('{campos}', juntaNomes(tcr.faltamDianteiro.map((k) => rotuloCampo(k, lang)), lang)),
                      ]);
                    }
                    rows.push([
                      t.context.hypothesisLabel,
                      `${t.context.hypothesisText} ${inputs.sprayerEquipment === 'mountedTractor' ? t.context.hypothesisTractor : t.context.hypothesisSelf}`,
                    ]);
                  } else {
                    const nomes = juntaNomes(tcr.faltam.map((k) => rotuloCampo(k, lang)), lang);
                    rows.push([
                      `${t.context.leftMinClearanceLabel} / ${t.context.rightMinClearanceLabel}`,
                      lang === 'pt' ? `não calculado: falta ${nomes}` : `not calculated: missing ${nomes}`,
                    ]);
                  }
                  return rows;
                })(),
                [t.context.groundClearanceLabel, `${rawFmt('groundClearance', 2)} m`],
              ]}
            />
          </div>

          {/* 1. Calibration */}
          <ReportSection
              lang={lang}
            title={t.report.sectionCalibration}
            valid={results.calibration.valid}
            extras={extras.calibration}
            incompleteText={t.report.incompleteSection}
            inputsCol={t.report.inputsCol}
            outputsCol={t.report.outputsCol}
            statusBadge={
              results.calibration.valid ? (
                results.calibration.withinTolerance ? (
                  <Badge tone="ok" text={comLimiar(t.results.calibration.withinTolerance, limiares.calibracaoDesvioVerdePct.valor, lang)} />
                ) : (
                  <Badge tone="danger" text={comLimiar(t.results.calibration.outsideTolerance, limiares.calibracaoDesvioVerdePct.valor, lang)} />
                )
              ) : null
            }
            inputsList={[
              [t.inputs.nozzleFlow, `${rawFmt('nozzleFlow', 2)} L/min`],
              [t.inputs.speed, `${rawFmt('speed', 2)} km/h`],
              [t.inputs.nozzleSpacing, `${rawFmt('nozzleSpacing', 2)} m`],
              [t.inputs.targetVolume, `${rawFmt('targetVolume', 1)} L/ha`],
            ]}
            outputsList={
              results.calibration.valid
                ? [
                    [t.results.calibration.actualVolume, `${f(results.calibration.actualVolume, 1)} L/ha`],
                    [t.results.calibration.deviation, `${f(results.calibration.deviationPct, 1, { signed: true })}%`],
                    [t.results.calibration.requiredFlow, `${f(results.calibration.requiredNozzleFlow, 2)} L/min`],
                  ]
                : []
            }
          />

          {/* 2. Speed & Capacity */}
          <ReportSection
              lang={lang}
            title={t.report.sectionSpeed}
            valid={results.speedCapacity.valid}
            extras={extras.speedCapacity}
            incompleteText={t.report.incompleteSection}
            inputsCol={t.report.inputsCol}
            outputsCol={t.report.outputsCol}
            inputsList={[
              [t.inputs.distance, `${rawFmt('distance', 1)} m`],
              [t.inputs.timeSec, `${rawFmt('timeSec', 1)} s`],
              [t.inputs.boomWidth, `${rawFmt('boomWidth', 1)} m`],
              [t.inputs.fieldEfficiency, `${rawFmt('fieldEfficiency', 1)}%`],
            ]}
            outputsList={
              results.speedCapacity.valid
                ? [
                    [t.results.speedCapacity.speedKmh, `${f(results.speedCapacity.speedKmh, 2)} km/h`],
                    [t.results.speedCapacity.effectiveCapacity, `${f(results.speedCapacity.effectiveCapacity, 2)} ha/h`],
                    [t.results.speedCapacity.timePerHa, `${f(results.speedCapacity.timePerHaMin, 2)} min/ha`],
                    [t.results.speedCapacity.areaIn8h, `${f(results.speedCapacity.areaIn8h, 1)} ha`],
                  ]
                : []
            }
          />

          {/* 3. Nozzles */}
          <ReportSection
              lang={lang}
            title={t.report.sectionNozzles}
            valid={results.nozzles.valid}
            extras={extras.nozzles}
            incompleteText={t.report.incompleteSection}
            inputsCol={t.report.inputsCol}
            outputsCol={t.report.outputsCol}
            statusBadge={
              results.nozzles.valid ? (
                results.nozzles.needsReplacement ? (
                  <Badge tone="amber" text={comLimiar(t.results.nozzles.statusReplace, limiares.coletaBicoAmareloPct.valor, lang)} />
                ) : results.nozzles.possibleClog ? (
                  <Badge tone="amber" text={comLimiar(t.results.nozzles.statusClog, limiares.coletaBicoAmareloPct.valor, lang)} />
                ) : (
                  <Badge tone="ok" text={t.results.nozzles.statusOk} />
                )
              ) : null
            }
            inputsList={[
              [t.results.nozzles.selectedNozzleSummary, nozzleSummary],
              [t.inputs.nominalNozzleFlow, `${rawFmt('nominalNozzleFlow', 2)} L/min @ ${rawFmt('referencePressure', 1)} bar`],
              [t.inputs.workingPressure, `${rawFmt('workingPressure', 1)} bar`],
              [t.inputs.measuredNozzleFlow, `${rawFmt('measuredNozzleFlow', 2)} L/min`],
            ]}
            outputsList={
              results.nozzles.valid
                ? [
                    [t.results.nozzles.requiredFlow, `${f(results.nozzles.requiredFlowPerNozzle, 2)} L/min`],
                    [t.results.nozzles.rowsCovered, results.nozzles.rowsCoveredByBoom !== null ? `${f(results.nozzles.rowsCoveredByBoom, 1, { trimTrailingZeros: true })} ${t.results.nozzles.rowsUnit}` : '-'],
                    [t.results.nozzles.correctedNominal, `${f(results.nozzles.correctedNominalFlow, 2)} L/min`],
                    [t.results.nozzles.requiredPressure, `${f(results.nozzles.requiredPressure, 2)} bar`],
                    [t.results.nozzles.wearPct, `${f(results.nozzles.wearPct, 1, { signed: true })}%`],
                  ]
                : []
            }
          />

          {/* 4. Paper Uniformity */}
          <ReportSection
              lang={lang}
            title={t.report.sectionUniformity}
            valid={results.dropletUniformity.valid}
            extras={extras.dropletUniformity}
            incompleteText={t.report.incompleteSection}
            inputsCol={t.report.inputsCol}
            outputsCol={t.report.outputsCol}
            inputsList={[
              [t.uniformityInputs.paperTypeLabel, t.uniformityInputs.paperTypes[inputs.paperType]],
              [t.results.dropletUniformity.sampleCountLabel, `${results.dropletUniformity.sampleCount}`],
              [
                lang === 'pt' ? 'Origem das contagens' : 'Count origin',
                fotoCount > 0
                  ? lang === 'pt'
                    ? `${fotoCount} de ${inputs.dropletSamples.length} cartões: estimativa por imagem (em validação)`
                    : `${fotoCount} of ${inputs.dropletSamples.length} cards: image estimate (under validation)`
                  : lang === 'pt' ? 'contagem manual' : 'manual count',
              ],
            ]}
            outputsList={
              results.dropletUniformity.valid
                ? [
                    [t.results.dropletUniformity.densityMean, `${f(results.dropletUniformity.densityMean, 2)} ${t.results.dropletUniformity.densityUnit}`],
                    [t.results.dropletUniformity.densityCv, results.dropletUniformity.densityCvPct !== null ? `${f(results.dropletUniformity.densityCvPct, 1)}%` : '-'],
                    [t.results.dropletUniformity.coverageMean, `${f(results.dropletUniformity.coverageMean, 2)}%`],
                    ['Diagnósticos D1-D7', results.dropletUniformity.diagnosticos.length > 0 ? results.dropletUniformity.diagnosticos.map((d) => d.codigo).join(', ') : lang === 'pt' ? 'nenhum disparado' : 'none triggered'],
                  ]
                : []
            }
          />

          {/* 5. Dilution */}
          <ReportSection
              lang={lang}
            title={t.report.sectionDilution}
            valid={results.dilutionTank.valid}
            extras={extras.dilutionTank}
            incompleteText={t.report.incompleteSection}
            inputsCol={t.report.inputsCol}
            outputsCol={t.report.outputsCol}
            inputsList={[
              [t.inputs.productDose, `${rawFmt('productDose', 2)} ${inputs.productDoseUnit}`],
              [t.inputs.sprayVolume, `${rawFmt('sprayVolume', 1)} L/ha`],
              [t.inputs.area, `${rawFmt('area', 1)} ha`],
              [t.inputs.tankCapacity, `${rawFmt('tankCapacity', 0)} L (${rawFmt('usableTankPct', 0)}%)`],
            ]}
            outputsList={
              results.dilutionTank.valid
                ? [
                    [t.results.dilutionTank.totalMix, `${f(results.dilutionTank.totalSprayMix, 1)} L`],
                    [t.results.dilutionTank.totalProduct, `${f(results.dilutionTank.totalProduct, 2)} ${prodUnit}`],
                    [t.results.dilutionTank.totalWater, `${f(results.dilutionTank.totalWater, 1)} L`],
                    [t.results.dilutionTank.tankLoads, `${f(results.dilutionTank.exactLoads, 2)}`],
                  ]
                : []
            }
          />

          {/* 6. Weather */}
          <ReportSection
              lang={lang}
            title={t.report.sectionWeather}
            valid={results.weatherDeltaT.valid}
            extras={extras.weatherDeltaT}
            incompleteText={t.report.incompleteSection}
            inputsCol={t.report.inputsCol}
            outputsCol={t.report.outputsCol}
            inputsList={[
              [t.inputs.temperature, `${rawFmt('temperature', 1)} °C`],
              [t.inputs.humidity, `${rawFmt('humidity', 0)}%`],
              [t.inputs.windSpeed, `${rawFmt('windSpeed', 1)} km/h (${inputs.windDirection})`],
              [t.inputs.altitude, `${rawFmt('altitude', 0)} m`],
              ...CAMPOS_LIMITE_BULA.filter((c) => inputs[c.campo].trim() !== '').map((c): [string, string] => [c[lang], `${inputs[c.campo]} ${c.unidade}`]),
            ]}
            outputsList={
              results.weatherDeltaT.valid
                ? [
                    [t.results.weatherDeltaT.pressureKpa, `${f(results.weatherDeltaT.pressureKpa, 2)} kPa`],
                    [t.results.weatherDeltaT.wetBulb, `${f(results.weatherDeltaT.wetBulbTemp, 2)} °C`],
                    [t.results.weatherDeltaT.deltaT, `${f(results.weatherDeltaT.deltaT, 2)} °C`],
                  ]
                : []
            }
          />

          {/* 7. Simulation */}
          <ReportSection
              lang={lang}
            title={t.report.sectionSimulation}
            valid={results.operationSim.valid}
            extras={extras.operationSim}
            grafico={
              results.operationSim.heatmap && results.operationSim.heatmap.valid ? (
                <OperationHeatmap
                  lang={lang}
                  heatmap={results.operationSim.heatmap}
                  dropletUniformity={results.dropletUniformity}
                  onOpenFonte={() => undefined}
                />
              ) : undefined
            }
            nota={lang === 'pt' ? 'Simulação: valores de um modelo com os dados informados, não medições de campo.' : 'Simulation: values from a model using the entered data, not field measurements.'}
            incompleteText={t.report.incompleteSection}
            inputsCol={t.report.inputsCol}
            outputsCol={t.report.outputsCol}
            inputsList={[
              [t.inputs.operationalCapacity, `${rawFmt('operationalCapacity', 2)} ha/h`],
              [t.inputs.refillTimeMin, `${rawFmt('refillTimeMin', 0)} min`],
              [t.inputs.simPassWidth, `${rawFmt('simPassWidth', 1)} m (${rawFmt('simPassOverlapPct', 1)}%, ±${rawFmt('simGuidanceError', 2)} m)`],
            ]}
            outputsList={
              results.operationSim.valid
                ? [
                    [t.results.operationSim.refills, `${f(results.operationSim.refillStops, 0)}`],
                    [t.results.operationSim.totalTime, formatHoursMinutes(results.operationSim.totalTimeHours, lang)],
                    [t.results.operationSim.autonomyTime, `${f(results.operationSim.autonomyTimePerTankMin, 1)} min`],
                    ...(results.operationSim.heatmap && results.operationSim.heatmap.valid
                      ? [
                          [t.extras.simHeatmap.interiorCvLabel, `${f(results.operationSim.heatmap.cvPct, 1)}%`] as [string, string],
                          ...(Math.abs(results.operationSim.heatmap.totalCvPct - results.operationSim.heatmap.cvPct) >= 0.05
                            ? [[t.extras.simHeatmap.totalCvLabel, `${f(results.operationSim.heatmap.totalCvPct, 1)}%`] as [string, string]]
                            : []),
                        ]
                      : []),
                  ]
                : []
            }
          />

          {/* 8. Drone & MAPA 298 */}
          <ReportSection
              lang={lang}
            title={t.report.sectionDrone}
            valid={results.droneSprayer.valid}
            extras={extras.droneSprayer}
            incompleteText={t.report.incompleteSection}
            inputsCol={t.report.inputsCol}
            outputsCol={t.report.outputsCol}
            inputsList={[
              [t.inputs.droneTargetVolume, `${rawFmt('droneTargetVolume', 1)} L/ha`],
              [t.inputs.droneSpeed, `${rawFmt('droneSpeed', 1)} km/h`],
              [t.inputs.droneSwathWidth, `${rawFmt('droneSwathWidth', 1)} m`],
              ['ANAC / SIPEAGRO', inputs.droneMapa298.identificacaoAnac || '-'],
              ['Checklist MAPA 298', `${checklistCheckedCount}/12`],
            ]}
            outputsList={
              results.droneSprayer.valid
                ? [
                    [t.results.droneSprayer.totalRequiredFlow, `${f(results.droneSprayer.totalRequiredFlow, 2)} L/min`],
                    [t.results.droneSprayer.areaPerTank, `${f(results.droneSprayer.areaPerTank, 2)} ha`],
                    [t.results.droneSprayer.sprayTimePerTank, `${f(results.droneSprayer.sprayTimePerTankMin, 2)} min`],
                    [t.results.droneSprayer.theoreticalCapacity, `${f(results.droneSprayer.theoreticalCapacity, 2)} ha/h`],
                  ]
                : []
            }
          />

          {/* Technical Sources Summary & RT Signature Strip */}
          <div className="md:col-span-2 print-card bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5 space-y-3 text-xs">
            <div>
              <div className="font-bold text-[#1A1A1A] mb-1">
                {lang === 'pt' ? 'Referências e fontes técnicas' : 'References and technical sources'}
              </div>
              <ol className="text-[11px] text-[#555562] space-y-0.5" data-testid="relatorio-referencias">
                {FONTES.map((fn) => (
                  <li key={fn.id}>
                    <strong className="font-mono text-[#1A1A1A]">{fn.id}</strong> · {fn.titulo} ({fn.instituicao}, {fn.ano}){fn.url ? <> · <span className="break-all">{fn.url}</span></> : null}
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E2E2E8] text-[11px] text-[#555562]">
              <div>
                <div className="h-6 border-b border-[#D4D4DC]" />
                <div className="mt-1">
                  {t.extras.contextExtra.operatorLabel}:{' '}
                  <strong className="text-[#1A1A1A]">
                    {inputs.operador.trim() || '__________________________'}
                  </strong>
                </div>
              </div>
              <div>
                <div className="h-6 border-b border-[#D4D4DC]" />
                <div className="mt-1">
                  {t.extras.contextExtra.rtLabel}:{' '}
                  <strong className="text-[#1A1A1A]">
                    {inputs.responsavelTecnico.trim() || '__________________________'}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        <RegistrosOperacaoReport lang={lang} registros={estado.registrosOperacao} favoritos={estado.favoritos.length} />

        <section className="max-w-5xl mx-auto print-apendice bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5">
          <h2 className="text-xs font-bold text-[#1A1A1A] pb-2 border-b border-[#E2E2E8]">
            {lang === 'pt' ? 'Apêndice: como foi calculado' : 'Appendix: how it was calculated'}
          </h2>
          {TELAS_RELATORIO.map((tela) => (
            <div key={tela} className="passos-relatorio mt-3">
              <h3 className="mb-1.5 text-xs font-bold text-[#1A1A1A]">{t.sidebar.items[tela]}</h3>
              {extras[tela].bloqueio && <p className="mb-1 text-[11px] text-[#555562]">{extras[tela].bloqueio}</p>}
              <PassosCalculo passos={passosDaTela(tela, { lang, inputs, results, limiares })} lang={lang} />
            </div>
          ))}
        </section>

        {/* Aviso legal: aparece na tela e no PDF. */}
        <div className="max-w-5xl mx-auto print-card px-3.5 py-2 border border-[#E2E2E8] rounded-[2px] text-[11px] text-[#555562]">
          {t.knowledge.footerDisclaimer}
        </div>

        {/* Rodapé de cada página impressa: fica na margem da folha, nunca por cima do texto */}
        <style className="print-rodape">{`@media print { @page {
          @bottom-left { content: "${EMPRESA} · PulverizaCalc v${APP_VERSION} · schema ${SCHEMA_VERSION} · ${lang === 'pt' ? 'conferência' : 'check'} ${hash ? hash.slice(0, 16) : '-'}"; font-size: 8pt; color: #333333; }
          @bottom-right { content: "${lang === 'pt' ? 'Pág.' : 'Page'} " counter(page) " / " counter(pages); font-size: 8pt; color: #333333; }
        } }`}</style>
      </div>
    </div>
  );
};

const Badge: React.FC<{
  tone: 'ok' | 'amber' | 'danger' | 'neutral';
  text: string;
}> = ({ tone, text }) => {
  const styles =
    tone === 'ok'
      ? 'bg-[#EDF5ED] border-[#B8D8B9] text-[#15803D]'
      : tone === 'amber'
        ? 'bg-[#FEF8E7] border-[#E6B84C] text-[#A16207]'
        : tone === 'danger'
          ? 'bg-[#FDECEC] border-[#E8B4B4] text-[#B91C1C]'
          : 'bg-[#F6F6F8] border-[#D4D4DC] text-[#555562]';

  const icon =
    tone === 'ok' ? (
      <CheckCircle2 className="w-3 h-3 shrink-0" />
    ) : tone === 'amber' ? (
      <AlertTriangle className="w-3 h-3 shrink-0" />
    ) : tone === 'danger' ? (
      <XCircle className="w-3 h-3 shrink-0" />
    ) : (
      <Info className="w-3 h-3 shrink-0" />
    );

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold border rounded-[2px] ${styles}`}
    >
      {icon}
      <span>{text}</span>
    </span>
  );
};

const NOME_NIVEL: Record<'verde' | 'amarelo' | 'vermelho', { pt: string; en: string }> = {
  verde: { pt: 'VERDE', en: 'GREEN' },
  amarelo: { pt: 'AMARELO', en: 'YELLOW' },
  vermelho: { pt: 'VERMELHO', en: 'RED' },
};
const NOME_FRASE: Record<string, { pt: string; en: string }> = {
  ok: { pt: 'DENTRO', en: 'WITHIN' },
  atencao: { pt: 'ATENÇÃO', en: 'ATTENTION' },
  info: { pt: 'INFO', en: 'INFO' },
  bloqueado: { pt: 'BLOQUEADO', en: 'BLOCKED' },
};

const ReportSection: React.FC<{
  lang: Language;
  title: string;
  valid: boolean;
  incompleteText: string;
  inputsCol: string;
  outputsCol: string;
  statusBadge?: React.ReactNode;
  inputsList: [string, string][];
  outputsList: [string, string][];
  extras?: ExtrasTela;
  nota?: string;
  grafico?: React.ReactNode;
}> = ({
  lang,
  title,
  valid,
  incompleteText,
  inputsCol,
  outputsCol,
  statusBadge,
  inputsList,
  outputsList,
  extras,
  nota,
  grafico,
}) => (
  <section className="print-card bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5 flex flex-col">
    <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-[#E2E2E8]">
      <h2 className="text-xs font-bold text-[#1A1A1A]">{title}</h2>
      {statusBadge}
    </div>

    {nota && <div className="text-[11px] font-semibold text-[#1A1A1A] mb-2">{nota}</div>}

    {!valid ? (
      <div className="text-xs text-[#1A1A1A] py-3 font-semibold">
        {extras?.bloqueio ?? incompleteText}
        <div className="mt-2 font-normal text-[#555562]">
          <div className="font-semibold text-[#555562] mb-1.5 uppercase tracking-wide text-[10px]">{inputsCol}</div>
          {inputsList.map(([k, v], i) => (
            <div key={i} className="flex items-baseline justify-between gap-2 text-[11px]">
              <span>{k}</span>
              <span className="tabular-nums text-right break-words min-w-0">{v}</span>
            </div>
          ))}
        </div>
      </div>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 text-[11px]">
        <div>
          <div className="font-semibold text-[#555562] mb-1.5 uppercase tracking-wide text-[10px]">
            {inputsCol}
          </div>
          <div className="space-y-1">
            {inputsList.map(([k, v], i) => (
              <div key={i} className="flex items-baseline justify-between gap-2">
                <span className="text-[#555562]">{k}</span>
                <span className="font-medium text-[#1A1A1A] tabular-nums text-right break-words min-w-0">
                  {v}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="sm:border-l sm:border-[#E2E2E8] sm:pl-3">
          <div className="font-semibold text-[#15803D] mb-1.5 uppercase tracking-wide text-[10px]">
            {outputsCol}
          </div>
          <div className="space-y-1">
            {outputsList.map(([k, v], i) => (
              <div key={i} className="flex items-baseline justify-between gap-2">
                <span className="text-[#555562]">{k}</span>
                <span className="font-semibold text-[#1A1A1A] tabular-nums text-right break-words min-w-0">
                  {v}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )}

    {valid && grafico && <div className="mt-3 print-card">{grafico}</div>}

    {extras && extras.alertas.length > 0 && (
      <div className="mt-3 text-[11px]">
        <div className="font-semibold text-[#555562] mb-1 uppercase tracking-wide text-[10px]">
          {lang === 'pt' ? 'Alertas (nível e fonte)' : 'Alerts (level and source)'}
        </div>
        <ul className="space-y-0.5">
          {extras.alertas.map((a, i) => (
            <li key={i} className="text-[#1A1A1A]">
              <strong>[{NOME_NIVEL[a.nivel][lang]}]</strong> {a.codigo}: {a.texto}
              {a.fonte ? ` (${lang === 'pt' ? 'fonte' : 'source'}: ${a.fonte})` : ''}
            </li>
          ))}
        </ul>
      </div>
    )}

    {extras && extras.frases.length > 0 && (
      <div className="mt-3 text-[11px]">
        <div className="font-semibold text-[#555562] mb-1 uppercase tracking-wide text-[10px]">
          {lang === 'pt' ? 'Interpretação do resultado (regras do app)' : 'Result interpretation (app rules)'}
        </div>
        <ul className="space-y-0.5">
          {extras.frases.map((f, i) => (
            <li key={i} className="text-[#1A1A1A]">
              <strong>[{NOME_FRASE[f.nivel][lang]}]</strong> {f.texto}
            </li>
          ))}
        </ul>
      </div>
    )}

    {extras && extras.limiares.length > 0 && (
      <div className="mt-3 text-[11px]">
        <div className="font-semibold text-[#555562] mb-1 uppercase tracking-wide text-[10px]">
          {lang === 'pt' ? 'Limiares usados (valores vigentes nas Configurações)' : 'Thresholds used (current Settings values)'}
        </div>
        <ul className="grid grid-cols-1 print:grid-cols-2 gap-x-4 gap-y-0.5">
          {extras.limiares.map((l, i) => (
            <li key={i} className="flex items-baseline justify-between gap-2 text-[#555562]">
              <span>{l.rotulo}</span>
              <span className="tabular-nums text-right break-words min-w-0 text-[#1A1A1A]">
                {l.valor} ({l.fonte})
              </span>
            </li>
          ))}
        </ul>
      </div>
    )}
  </section>
);

const RegistrosOperacaoReport: React.FC<{ lang: Language; registros: RegistroOperacao[]; favoritos: number }> = ({
  lang,
  registros,
  favoritos,
}) => {
  const pt = lang === 'pt';
  const mostra = registros.slice(0, 20);
  const val = (v: number | null | undefined) => (v === null || v === undefined ? (pt ? 'não informado' : 'not entered') : formatNumber(v, lang, 2, { trimTrailingZeros: true }));
  return (
    <section className="max-w-5xl mx-auto print-card bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5 text-[11px]">
      <h2 className="text-xs font-bold text-[#1A1A1A] pb-2 mb-2 border-b border-[#E2E2E8]">
        {pt ? '9. Registros de operação (salvos neste aparelho)' : '9. Operation records (saved on this device)'}
      </h2>
      <p className="text-[#555562] mb-2">
        {pt
          ? `${registros.length} registro(s) e ${favoritos} bico(s) favorito(s). Registro do que o usuário informou; o app não indica produto nem dose.`
          : `${registros.length} record(s) and ${favoritos} favorite nozzle(s). A log of what the user entered; the app does not indicate product or dose.`}
      </p>
      {mostra.length === 0 ? (
        <div className="text-[#555562]">{pt ? 'Nenhum registro salvo.' : 'No saved record.'}</div>
      ) : (
        <ul className="space-y-1.5">
          {mostra.map((r) => (
            <li key={r.id} className="text-[#1A1A1A]">
              <strong>{r.criadoEm.slice(0, 16).replace('T', ' ')}</strong> · {r.talhao || '-'} · {r.cultura || '-'} · {pt ? 'produto informado' : 'product entered'}: {r.produtoInformado || '-'} · {pt ? 'bico' : 'nozzle'}: {r.bicoId || '-'}
              <div className="text-[#555562]">
                {pt ? 'Vento' : 'Wind'} {val(r.condicoes.vento)} km/h · {pt ? 'Temperatura' : 'Temperature'} {val(r.condicoes.temp)} °C · {pt ? 'Umidade' : 'Humidity'} {val(r.condicoes.umidade)}% · Delta T {val(r.condicoes.deltaT)} °C
                {' | '}
                {pt ? 'Limites informados' : 'Entered limits'}: {pt ? 'vento' : 'wind'} {val(r.limites.ventoMax)}, {pt ? 'temp.' : 'temp.'} {val(r.limites.tempMax)}, {pt ? 'umidade mín.' : 'min. humidity'} {val(r.limites.umidadeMin)}, Delta T {val(r.limites.deltaTMax)}
              </div>
              {r.avisos.length > 0 && <div className="text-[#1A1A1A]">{pt ? 'Avisos' : 'Warnings'}: {r.avisos.join(' ')}</div>}
            </li>
          ))}
        </ul>
      )}
      {registros.length > 20 && (
        <div className="mt-2 text-[#555562]">
          {pt ? `Mais ${registros.slice(mostra.length).length} registro(s) constam só no JSON exportado.` : `${registros.slice(mostra.length).length} more record(s) are only in the exported JSON.`}
        </div>
      )}
    </section>
  );
};
