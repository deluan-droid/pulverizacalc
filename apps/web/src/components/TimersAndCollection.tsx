import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  CalculatorInputs,
  CalibrationResult,
  FieldValidationMap,
  Language,
  SpeedCapacityResult,
} from '../types/calculator';
import { formatNumber, parseStrictNumber } from '../utils/formatting';
import { AlertaList, KnowledgeTag, SemaforoBadge } from './KnowledgeBadge';
import { AjudaCampo } from './AjudaCampo';
import { ComoLer } from './ComoLer';

interface SpeedStopwatchProps {
  lang: Language;
  inputs: CalculatorInputs;
  speedResult: SpeedCapacityResult;
  errors: FieldValidationMap;
  onChangeInput: (field: keyof CalculatorInputs, value: string) => void;
  onOpenFonte: (fonteId: string) => void;
}

export const SpeedStopwatchPanel: React.FC<SpeedStopwatchProps> = ({
  lang,
  inputs,
  speedResult,
  onChangeInput,
  onOpenFonte,
}) => {
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [lastTick, setLastTick] = useState<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const now = performance.now();
      setLastTick((prev) => {
        if (prev !== null) {
          setElapsedMs((e) => e + (now - prev));
        }
        return now;
      });
    }, 50);
    return () => window.clearInterval(id);
  }, [running]);

  const toggleRun = () => {
    if (running) {
      setRunning(false);
      setLastTick(null);
    } else {
      setLastTick(performance.now());
      setRunning(true);
    }
  };

  const resetTimer = () => {
    setRunning(false);
    setLastTick(null);
    setElapsedMs(0);
  };

  const applyToRep = (field: 'timeSec' | 'timeSecRep2' | 'timeSecRep3') => {
    const sec = Math.max(1, elapsedMs / 1000);
    onChangeInput(field, formatNumber(sec, lang, 1));
  };

  const secondsStr = formatNumber(elapsedMs / 1000, lang, 1);

  return (
    <div className="space-y-3">
      {/* Stopwatch Widget */}
      <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A]">
            <Timer className="w-3.5 h-3.5 text-[#2F7D32]" />
            <span>
              {lang === 'pt'
                ? 'Cronômetro de pista (F3: até 3 repetições)'
                : 'Course Stopwatch (F3: up to 3 reps)'}
            </span>
          </div>
          <KnowledgeTag
            kind="fato"
            lang={lang}
            fonteId="F-IDR"
            onOpenFonte={onOpenFonte}
          />
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="text-2xl font-mono font-bold text-[#1A1A1A] tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px] px-3 py-1">
            {secondsStr} s
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleRun}
              className="h-7 px-3 bg-[#2F7D32] hover:bg-[#256428] text-[#FFFFFF] text-xs font-semibold rounded-[2px] flex items-center gap-1 cursor-pointer"
            >
              {running ? (
                <>
                  <Pause className="w-3 h-3" />
                  <span>{lang === 'pt' ? 'Parar' : 'Stop'}</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" />
                  <span>{lang === 'pt' ? 'Iniciar' : 'Start'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={resetTimer}
              className="h-7 px-2.5 bg-[#FFFFFF] hover:bg-[#ECECF1] border border-[#D4D4DC] text-xs text-[#1A1A1A] rounded-[2px] flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{lang === 'pt' ? 'Zerar' : 'Reset'}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
          <span className="text-[#555562]">
            {lang === 'pt' ? 'Aplicar leitura em:' : 'Apply time to:'}
          </span>
          {(['timeSec', 'timeSecRep2', 'timeSecRep3'] as const).map((fk, i) => (
            <button
              key={fk}
              type="button"
              disabled={elapsedMs < 500}
              onClick={() => applyToRep(fk)}
              className="h-6 px-2 bg-[#FFFFFF] hover:bg-[#EDF5ED] disabled:opacity-45 border border-[#B8D8B9] text-[#2F7D32] font-semibold rounded-[2px] cursor-pointer disabled:cursor-not-allowed"
            >
              Rep {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Distance & Rep 1..3 + Machine Max Speed (R3) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div>
          <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
            {lang === 'pt' ? 'Distância pista (m)' : 'Track length (m)'}<AjudaCampo id="distance" lang={lang} />
          </label>
          <input
            type="text"
            inputMode="decimal"
            data-ajuda-de="distance"
value={inputs.distance}
            onChange={(e) => onChangeInput('distance', e.target.value)}
            placeholder="50"
            className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
            {lang === 'pt' ? 'Rep 1 (s)' : 'Rep 1 (s)'}<AjudaCampo id="timeSec" lang={lang} />
          </label>
          <input
            type="text"
            inputMode="decimal"
            data-ajuda-de="timeSec"
value={inputs.timeSec}
            onChange={(e) => onChangeInput('timeSec', e.target.value)}
            className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
            {lang === 'pt' ? 'Rep 2 (s, opc.)' : 'Rep 2 (s, opt.)'}<AjudaCampo id="timeSecRep2" lang={lang} />
          </label>
          <input
            type="text"
            inputMode="decimal"
            data-ajuda-de="timeSecRep2"
value={inputs.timeSecRep2}
            onChange={(e) => onChangeInput('timeSecRep2', e.target.value)}
            placeholder="-"
            className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
            {lang === 'pt' ? 'Rep 3 (s, opc.)' : 'Rep 3 (s, opt.)'}<AjudaCampo id="timeSecRep3" lang={lang} />
          </label>
          <input
            type="text"
            inputMode="decimal"
            data-ajuda-de="timeSecRep3"
value={inputs.timeSecRep3}
            onChange={(e) => onChangeInput('timeSecRep3', e.target.value)}
            placeholder="-"
            className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
          />
        </div>
      </div>

      {/* Sync Speed to Calibration + Max Machine Speed */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-end">
        <div>
          <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
            {lang === 'pt'
              ? 'Vel. máx. da máquina, informada por você (km/h, opc. R3)'
              : 'Max machine speed, entered by you (km/h, opt. R3)'}<AjudaCampo id="maxMachineSpeed" lang={lang} />
          </label>
          <input
            type="text"
            inputMode="decimal"
            data-ajuda-de="maxMachineSpeed"
value={inputs.maxMachineSpeed}
            onChange={(e) => onChangeInput('maxMachineSpeed', e.target.value)}
            placeholder="25,0"
            className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
          />
        </div>

        {speedResult.valid && speedResult.speedKmh !== null && (
          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#EDF5ED] border border-[#B8D8B9] rounded-[2px]">
            <div className="text-[11px] text-[#15803D] tabular-nums">
              <strong>{formatNumber(speedResult.speedKmh, lang, 2)} km/h</strong>{' '}
              ({formatNumber(speedResult.speedMs, lang, 2)} m/s ·{' '}
              {speedResult.repsCount} rep)
            </div>
            <button
              type="button"
              onClick={() =>
                onChangeInput(
                  'speed',
                  formatNumber(speedResult.speedKmh, lang, 2)
                )
              }
              className="px-2 py-0.5 bg-[#2F7D32] text-[#FFFFFF] text-[10px] font-semibold rounded-[2px] cursor-pointer whitespace-nowrap"
            >
              {lang === 'pt' ? 'Usar na calibração' : 'Use in calibration'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface CollectionTimerPanelProps {
  lang: Language;
  inputs: CalculatorInputs;
  calibrationResult: CalibrationResult;
  onChangeInput: (field: keyof CalculatorInputs, value: string) => void;
  onChangeCollectedVolumes: (next: string[]) => void;
  onOpenFonte: (fonteId: string) => void;
}

export const CollectionTimerPanel: React.FC<CollectionTimerPanelProps> = ({
  lang,
  inputs,
  calibrationResult,
  onChangeInput,
  onChangeCollectedVolumes,
  onOpenFonte,
}) => {
  const parsedDuration = parseStrictNumber(inputs.collectionTimeSec || '30', lang);
  const targetSec = parsedDuration.ok && parsedDuration.value > 0 ? parsedDuration.value : 30;
  const [remainingSec, setRemainingSec] = useState<number>(targetSec);
  const [running, setRunning] = useState(false);
  const [finishedFlash, setFinishedFlash] = useState(false);

  useEffect(() => {
    if (!running) {
      setRemainingSec(targetSec);
    }
  }, [targetSec, running]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 0.1) {
          setRunning(false);
          setFinishedFlash(true);
          if (typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
          }
          window.setTimeout(() => setFinishedFlash(false), 3000);
          return 0;
        }
        return Number((prev - 0.1).toFixed(1));
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);

  const setVolAt = (idx: number, val: string) => {
    const next = [...inputs.collectedVolumesMl];
    next[idx] = val;
    onChangeCollectedVolumes(next);
  };

  const addNozzleRow = () => {
    if (inputs.collectedVolumesMl.length >= 24) return;
    onChangeCollectedVolumes([...inputs.collectedVolumesMl, '']);
  };

  const removeNozzleRow = (idx: number) => {
    if (inputs.collectedVolumesMl.length <= 1) return;
    onChangeCollectedVolumes(
      inputs.collectedVolumesMl.filter((_, i) => i !== idx)
    );
  };

  const coleta = calibrationResult.coletaAnalise;

  return (
    <div className="space-y-3">
      {/* Countdown Timer */}
      <div
        className={`p-3 border rounded-[2px] space-y-2 ${
          finishedFlash
            ? 'bg-[#EDF5ED] border-[#2F7D32]'
            : 'bg-[#F6F6F8] border-[#E2E2E8]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A]">
            <Timer className="w-3.5 h-3.5 text-[#2F7D32]" />
            <span>
              {lang === 'pt'
                ? 'Timer regressivo de coleta (≥ 8 bicos, F6/F7)'
                : 'Collection countdown timer (≥ 8 nozzles, F6/F7)'}
            </span>
          </div>
          <KnowledgeTag
            kind="fato"
            lang={lang}
            fonteId="F-IDR"
            onOpenFonte={onOpenFonte}
          />
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xl font-mono font-bold text-[#1A1A1A] tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px] px-2.5 py-1">
              {formatNumber(remainingSec, lang, 1)} s
            </span>
            {finishedFlash && (
              <span className="text-xs font-bold text-[#15803D]">
                {lang === 'pt' ? 'Tempo concluído!' : 'Time up!'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(['30', '60'] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setRunning(false);
                  onChangeInput('collectionTimeSec', preset);
                  setRemainingSec(Number(preset));
                }}
                className={`h-7 px-2 text-xs font-semibold border rounded-[2px] cursor-pointer ${
                  inputs.collectionTimeSec === preset
                    ? 'bg-[#2F7D32] text-[#FFFFFF] border-[#2F7D32]'
                    : 'bg-[#FFFFFF] text-[#1A1A1A] border-[#D4D4DC]'
                }`}
              >
                {preset} s
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (!running && remainingSec <= 0) setRemainingSec(targetSec);
                setRunning((v) => !v);
              }}
              className="h-7 px-2.5 bg-[#2F7D32] hover:bg-[#256428] text-[#FFFFFF] text-xs font-semibold rounded-[2px] flex items-center gap-1 cursor-pointer"
            >
              {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>
                {running
                  ? lang === 'pt'
                    ? 'Pausar'
                    : 'Pause'
                  : lang === 'pt'
                    ? 'Iniciar'
                    : 'Start'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setRemainingSec(targetSec);
              }}
              className="h-7 px-2 bg-[#FFFFFF] border border-[#D4D4DC] text-xs rounded-[2px] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#555562]">
          <div className="flex items-center gap-1.5">
            <span>{lang === 'pt' ? 'Duração (s):' : 'Duration (s):'}<AjudaCampo id="collectionTimeSec" lang={lang} /></span>
            <input
              type="text"
              inputMode="decimal"
              data-ajuda-de="collectionTimeSec"
value={inputs.collectionTimeSec}
              onChange={(e) => onChangeInput('collectionTimeSec', e.target.value)}
              className="w-16 h-6 px-1.5 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
            />
          </div>
          {coleta?.vespMl != null && (
            <div className="font-semibold text-[#1A1A1A] tabular-nums">
              V<sub>esp</sub>:{' '}
              <span className="text-[#2F7D32]">
                {formatNumber(coleta.vespMl, lang, 0)} mL
              </span>{' '}
              / {inputs.collectionTimeSec} s
            </div>
          )}
        </div>
      </div>

      {/* Nozzle Collection Table */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[11px] font-semibold text-[#1A1A1A]">
            {lang === 'pt'
              ? `Coleta individual dos bicos (${inputs.collectedVolumesMl.length} linhas)`
              : `Individual nozzle collection (${inputs.collectedVolumesMl.length} rows)`}
          </div>
          <ComoLer id="coletaPorBico" lang={lang} />
          <button
            type="button"
            onClick={addNozzleRow}
            className="h-6 px-2 bg-[#FFFFFF] hover:bg-[#F6F6F8] border border-[#B8D8B9] text-[#2F7D32] text-[11px] font-semibold rounded-[2px] flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>{lang === 'pt' ? 'Adicionar bico' : 'Add nozzle'}</span>
          </button>
        </div>

        <div className="border border-[#E2E2E8] rounded-[2px] overflow-x-auto">
          <table className="w-full border-collapse text-[11px]">
            <thead>
              <tr className="bg-[#F6F6F8] border-b border-[#E2E2E8] text-[#555562]">
                <th className="py-1.5 px-2 text-left font-semibold">#</th>
                <th className="py-1.5 px-2 text-left font-semibold">
                  {lang === 'pt' ? 'Volume (mL)' : 'Volume (mL)'}<AjudaCampo id="collectedVolume" lang={lang} />
                </th>
                <th className="py-1.5 px-2 text-right font-semibold">q (L/min)</th>
                <th className="py-1.5 px-2 text-right font-semibold">{lang === 'pt' ? 'Desvio da meta (%)' : 'Off target (%)'}</th>
                <th className="py-1.5 px-2 text-right font-semibold">{lang === 'pt' ? 'Desvio da média (%)' : 'Off mean (%)'}</th>
                <th className="py-1.5 px-2 text-center font-semibold">R5</th>
                <th className="py-1.5 px-1 w-6" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E2E8]">
              {inputs.collectedVolumesMl.map((raw, idx) => {
                const rowCalc = coleta?.bicos.find((b) => b.index === idx + 1);
                return (
                  <tr key={idx} className="bg-[#FFFFFF]">
                    <td className="py-1 px-2 font-mono text-[#555562]">
                      {idx + 1}
                    </td>
                    <td className="py-1 px-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        data-ajuda-de="collectedVolume"
value={raw}
                        onChange={(e) => setVolAt(idx, e.target.value)}
                        placeholder="600"
                        className="w-20 h-6 px-1.5 text-[11px] tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
                      />
                    </td>
                    <td className="py-1 px-2 text-right tabular-nums font-medium">
                      {rowCalc ? formatNumber(rowCalc.qLMin, lang, 2) : '-'}
                    </td>
                    <td className="py-1 px-2 text-right tabular-nums">
                      {rowCalc
                        ? `${formatNumber(rowCalc.dNomPct, lang, 1, { signed: true })}%`
                        : '-'}
                    </td>
                    <td className="py-1 px-2 text-right tabular-nums">
                      {rowCalc
                        ? `${formatNumber(rowCalc.dMedPct, lang, 1, { signed: true })}%`
                        : '-'}
                    </td>
                    <td className="py-1 px-2 text-center">
                      {rowCalc &&
                        (rowCalc.nivel === 'verde' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] inline" />
                        ) : rowCalc.nivel === 'amarelo' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-[#A16207] inline" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-[#B91C1C] inline" />
                        ))}
                    </td>
                    <td className="py-1 px-1 text-center">
                      <button
                        type="button"
                        disabled={inputs.collectedVolumesMl.length <= 1}
                        onClick={() => removeNozzleRow(idx)}
                        className="text-[#555562] hover:text-[#B91C1C] disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Summary & Divergent Threshold Note */}
        {coleta && (
          <div className="space-y-2">
            <div className="p-2.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div>
                <div className="text-[#555562]">
                  {lang === 'pt' ? 'Vazão média' : 'Mean flow'}
                </div>
                <div className="font-bold text-[#1A1A1A] tabular-nums">
                  {formatNumber(coleta.mediasLMin, lang, 2)} L/min
                </div>
              </div>
              <div>
                <div className="text-[#555562]">
                  {lang === 'pt' ? 'Taxa real média' : 'Actual mean rate'}
                </div>
                <div className="font-bold text-[#1A1A1A] tabular-nums">
                  {formatNumber(coleta.taxaRealLHa, lang, 1)} L/ha
                </div>
              </div>
              <div>
                <div className="text-[#555562]">
                  {lang === 'pt' ? 'Desvio vs alvo' : 'Deviation vs target'}
                </div>
                <div className="font-bold text-[#1A1A1A] tabular-nums">
                  {formatNumber(coleta.desvioTaxaPct, lang, 1, { signed: true })}%
                </div>
              </div>
              <div>
                <div className="text-[#555562]">
                  {lang === 'pt' ? 'Fora ±10%' : 'Outside ±10%'}
                </div>
                <div className="font-bold text-[#1A1A1A] tabular-nums">
                  {formatNumber(coleta.pctFora10, lang, 0)}%
                </div>
              </div>
            </div>

            <div className="text-[10px] text-[#555562] px-2 py-1 bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px]">
              {lang === 'pt'
                ? 'Nota técnica (F-ARBCAS / F-IDR): ARBCAS adota ±5% por bico em inspeções estritas; IDR-Paraná adota ±10% por bico e substituição completa se > 25% estiverem fora.'
                : 'Technical note (F-ARBCAS / F-IDR): ARBCAS uses ±5% per nozzle in strict inspections; IDR-Paraná uses ±10% per nozzle and full-set swap if > 25% fail.'}
            </div>

            <AlertaList
              alertas={coleta.alertas}
              lang={lang}
              onOpenFonte={onOpenFonte}
            />
          </div>
        )}
      </div>
    </div>
  );
};

interface BoomHeightPanelProps {
  lang: Language;
  inputs: CalculatorInputs;
  calibrationResult: CalibrationResult;
  onChangeInput: (field: keyof CalculatorInputs, value: string) => void;
  onToggleDirected: (val: boolean) => void;
  onOpenFonte: (fonteId: string) => void;
}

export const BoomHeightPanel: React.FC<BoomHeightPanelProps> = ({
  lang,
  inputs,
  calibrationResult,
  onChangeInput,
  onToggleDirected,
  onOpenFonte,
}) => {
  const alt = calibrationResult.alturaAnalise;

  return (
    <div className="space-y-3">
      {/* F4 Directed Application Toggle */}
      <div className="p-2.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#1A1A1A] cursor-pointer">
            <input
              type="checkbox"
              checked={inputs.directedMode}
              onChange={(e) => onToggleDirected(e.target.checked)}
              className="accent-[#2F7D32]"
            />
            <span>
              {lang === 'pt'
                ? 'F4: Aplicação dirigida na linha (e = E_linha / n_bicos)'
                : 'F4: Directed row application (e = row_spacing / n_nozzles)'}
            </span>
            <AjudaCampo id="directedMode" lang={lang} />
          </label>
          <KnowledgeTag
            kind="fato"
            lang={lang}
            fonteId="F-TJ51A"
            onOpenFonte={onOpenFonte}
          />
        </div>

        {inputs.directedMode && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                {lang === 'pt' ? 'Espaçamento entre linhas (m)' : 'Crop row spacing (m)'}<AjudaCampo id="cropRowSpacing" lang={lang} />
              </label>
              <input
                type="text"
                inputMode="decimal"
                data-ajuda-de="cropRowSpacing"
value={inputs.cropRowSpacing}
                onChange={(e) => onChangeInput('cropRowSpacing', e.target.value)}
                className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                {lang === 'pt' ? 'Bicos por linha (n)' : 'Nozzles per row (n)'}<AjudaCampo id="nozzlesPerRow" lang={lang} />
              </label>
              <input
                type="text"
                inputMode="numeric"
                data-ajuda-de="nozzlesPerRow"
value={inputs.nozzlesPerRow}
                onChange={(e) => onChangeInput('nozzlesPerRow', e.target.value)}
                className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
              />
            </div>
          </div>
        )}
      </div>

      {/* F10 & F11 Height Geometry */}
      <div className="p-3 bg-[#FFFFFF] border border-[#E2E2E8] rounded-[2px] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-semibold text-[#1A1A1A]">
            {lang === 'pt'
              ? 'F10/F11: Altura da barra, largura do jato e sobreposição'
              : 'F10/F11: Boom height, fan width & overlap'}
          </div>
          <KnowledgeTag
            kind="fato"
            lang={lang}
            fonteId="F-TJINFO"
            onOpenFonte={onOpenFonte}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
              {lang === 'pt' ? 'Altura barra-alvo (m)' : 'Boom height above target (m)'}<AjudaCampo id="boomHeight" lang={lang} />
            </label>
            <input
              type="text"
              inputMode="decimal"
              data-ajuda-de="boomHeight"
value={inputs.boomHeight}
              onChange={(e) => onChangeInput('boomHeight', e.target.value)}
              className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
              {lang === 'pt' ? 'Ângulo da ponta (°)' : 'Tip spray angle (°)'}<AjudaCampo id="fanAngle" lang={lang} />
            </label>
            <select
              data-ajuda-de="fanAngle"
value={inputs.fanAngle}
              onChange={(e) => onChangeInput('fanAngle', e.target.value)}
              className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
            >
              <option value="65">65°</option>
              <option value="80">80°</option>
              <option value="110">110°</option>
              <option value="120">120°</option>
            </select>
          </div>
        </div>

        {alt.wM !== null && (
          <div className="divide-y divide-[#E2E2E8] border border-[#E2E2E8] rounded-[2px] text-xs">
            <div className="px-2.5 py-1.5 flex justify-between">
              <span className="text-[#555562]">
                {lang === 'pt' ? 'Largura do jato no alvo (w)' : 'Fan width at target (w)'}
              </span>
              <span className="font-semibold tabular-nums">
                {formatNumber(alt.wM, lang, 2)} m
              </span>
            </div>
            <div className="px-2.5 py-1.5 flex justify-between">
              <span className="text-[#555562]">
                {lang === 'pt' ? 'Recobrimento (R = w / e)' : 'Coverage ratio (R = w / e)'}
              </span>
              <span className="font-semibold tabular-nums">
                {formatNumber(alt.recobrimentoR, lang, 2)}× (
                {formatNumber(alt.sobreposicaoPct, lang, 0)}%)
              </span>
            </div>
            <div className="px-2.5 py-1.5 flex justify-between">
              <span className="text-[#555562]">
                {lang === 'pt' ? 'Altura mínima R=1 (h_mín)' : 'Minimum height R=1 (h_min)'}
              </span>
              <span className="font-semibold tabular-nums">
                {formatNumber(alt.hMinM, lang, 2)} m
              </span>
            </div>
            <div className="px-2.5 py-1.5 flex justify-between">
              <span className="text-[#555562]">
                {lang === 'pt'
                  ? 'Altura do catálogo (h_rec)'
                  : 'Catalog height (h_rec)'}
              </span>
              <span className="font-semibold text-[#2F7D32] tabular-nums">
                {formatNumber(alt.hRecM, lang, 2)} m
              </span>
            </div>
          </div>
        )}

        {alt.alerta && (
          <SemaforoBadge
            nivel={alt.alerta.nivel}
            label={
              lang === 'en' && alt.alerta.textoEn
                ? alt.alerta.textoEn
                : alt.alerta.texto
            }
            fonteId={alt.alerta.fonteId}
            onOpenFonte={onOpenFonte}
          />
        )}
      </div>
    </div>
  );
};
