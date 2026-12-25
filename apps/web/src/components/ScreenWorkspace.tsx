import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Info,
  Link2,
  Maximize2,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  X,
  Pause,
  Play,
  Square,
} from 'lucide-react';
import { BicoCatalogo, ClasseGotaCode } from '../data/bicos';
import { ALVOS_APLICACAO, TIPOS_PRODUTO, TipoProdutoAplicacao } from '../data/culturas';
import { TRANSLATIONS } from '../i18n/translations';
import { imagemEquipamento } from '../data/imagensEquipamento';
import {
  AllCalculatedResults,
  CaldaProdutoInput,
  CalculatorInputs,
  CropType,
  DirecaoVento,
  DroneChecklistState,
  DronePresetId,
  DropletSampleInput,
  DropletSampleValidationMap,
  EstratoPapel,
  FanAngle,
  FieldValidationMap,
  FilterMesh,
  Language,
  Mapa298Fields,
  NozzleIsoCode,
  NozzleType,
  NumericInputKey,
  OrthographicView,
  PaperType,
  PeriodoDia,
  ProductDoseUnit,
  ScreenId,
  SimNozzleProfile,
  SprayerEquipmentType,
} from '../types/calculator';
import {
  FIELD_SPECS,
  ISO_NOZZLE_ORDER,
  ISO_NOZZLE_PRESETS,
} from '../utils/calculations';
import {
  comLimiar,
  formatHoursMinutes,
  formatNumber,
  parseStrictNumber,
} from '../utils/formatting';
import type { LimiarKey, LimiaresMap } from '../data/limiares';
import { AjudaCampo } from './AjudaCampo';
import { colunas, Divisoria, lerDivisao, type Divisao } from './Divisoria';
import { SeletorPneu } from './SeletorPneu';
import { ComoLer } from './ComoLer';
import { InterpretacaoPainel } from './InterpretacaoPainel';
import { interpretar } from '../regras/interpretacao';
import { CroquiDimensions, CroquiSvg } from './CroquiSvg';
import { DroneRegulatoryPanel } from './DroneRegulatoryPanel';
import {
  AlertaList,
  KnowledgeTag,
  PermanentDisclaimerFooter,
  SemaforoBadge,
} from './KnowledgeBadge';
import { NozzleCatalogPanel } from './NozzleCatalogPanel';
import { FerramentasProPanel } from './FerramentasProPanel';
import RegistroOperacaoPanel from './RegistroOperacaoPanel';
import { CAMPOS_LIMITE_BULA } from '../calc/registroOperacao';
import { OperationHeatmap } from './OperationHeatmap';
import { PaperUniformityExtras } from './PaperUniformityExtras';
import { PaperPhotoReader } from './PaperPhotoReader';
import {
  BoomHeightPanel,
  CollectionTimerPanel,
  SpeedStopwatchPanel,
} from './TimersAndCollection';
import { barToKpa, barToPsi, kmhToMs } from '../calc/unidades';
import {
  boomHeightAboveGround_m,
  durationMin_to_h,
  lengthCm_to_m,
  minutesToMinSec,
  percent_to_fraction,
  refillTimeShare,
  fraction_to_percent,
} from 'pulverizacalc-core';
import { juntaNomes, mensagemBloqueio, rotuloCampo, TELA_DE_ORIGEM } from '../utils/rotulos';

export interface ScreenWorkspaceProps {
  screen: Exclude<ScreenId, 'report' | 'settings' | 'sources'>;
  lang: Language;
  inputs: CalculatorInputs;
  results: AllCalculatedResults;
  errors: FieldValidationMap;
  sampleErrors: DropletSampleValidationMap;
  customNozzles: BicoCatalogo[];
  limiares: LimiaresMap;
  showCroqui: boolean;
  showNotes: boolean;
  howCalculatedOpen: boolean;
  conceptsOpen: boolean;
  onToggleHowCalculated: () => void;
  onToggleConcepts: () => void;
  onChangeInput: (field: keyof CalculatorInputs, value: string) => void;
  onChangeCrop: (crop: CropType) => void;
  onChangeBoolean: (field: keyof CalculatorInputs, value: boolean) => void;
  onChangeIsoNozzle: (isoCode: NozzleIsoCode) => void;
  onSelectCatalogNozzle: (bico: BicoCatalogo) => void;
  onAddCustomNozzle: (bico: BicoCatalogo) => void;
  onImportCustomNozzles: (bicos: BicoCatalogo[]) => void;
  onRemoveCustomNozzle: (id: string) => void;
  onChangeProductUnit: (unit: ProductDoseUnit) => void;
  onChangeCaldaProdutos: (next: CaldaProdutoInput[]) => void;
  onChangeCollectedVolumes: (next: string[]) => void;
  onChangeDronePreset: (preset: DronePresetId) => void;
  onChangeDroneChecklist: (key: keyof DroneChecklistState, val: boolean) => void;
  onChangeDroneMapa298: (key: keyof Mapa298Fields, val: string) => void;
  onChangeSample: (
    id: string,
    field: keyof DropletSampleInput,
    value: string | boolean
  ) => void;
  onAddSample: () => void;
  onRemoveSample: (id: string) => void;
  onExampleClick: () => void;
  onOpenFonte: (fonteId: string) => void;
}

interface InputFieldConfig {
  num: number;
  key: NumericInputKey;
  label: string;
  unit: string;
  placeholder?: string;
  syncHint?: {
    label: string;
    value: string;
  } | null;
  unitToggle?: boolean;
  pressureHelper?: boolean;
  windHelper?: boolean;
}

const CROP_ORDER: CropType[] = [
  'soybean',
  'corn',
  'cotton',
  'bean',
  'wheat',
  'sugarcane',
  'coffee',
  'pasture',
  'vegetables',
  'other',
];

const NOZZLE_TYPE_ORDER: NozzleType[] = [
  'flatFan',
  'airInductionFlatFan',
  'twinFlatFan',
  'hollowCone',
  'fullCone',
  'directedJet',
  'custom',
];

const FAN_ANGLE_ORDER: FanAngle[] = ['65', '80', '110', '120'];
const FILTER_MESH_ORDER: FilterMesh[] = ['unknown', '50', '80', '100'];
const PAPER_TYPE_ORDER: PaperType[] = [
  'waterSensitive',
  'photoSensitive',
  'oilSensitive',
  'other',
];
const DOSE_UNITS: ProductDoseUnit[] = ['L/ha', 'kg/ha', 'mL/ha', 'g/ha'];
const WIND_DIRS: DirecaoVento[] = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];

export const ScreenWorkspace: React.FC<ScreenWorkspaceProps> = ({
  screen,
  lang,
  inputs,
  results,
  errors,
  sampleErrors,
  customNozzles,
  limiares,
  showCroqui,
  showNotes,
  howCalculatedOpen,
  conceptsOpen,
  onToggleHowCalculated,
  onToggleConcepts,
  onChangeInput,
  onChangeCrop,
  onChangeBoolean,
  onChangeIsoNozzle,
  onSelectCatalogNozzle,
  onAddCustomNozzle,
  onImportCustomNozzles,
  onRemoveCustomNozzle,
  onChangeProductUnit,
  onChangeCaldaProdutos,
  onChangeCollectedVolumes,
  onChangeDronePreset,
  onChangeDroneChecklist,
  onChangeDroneMapa298,
  onChangeSample,
  onAddSample,
  onRemoveSample,
  onExampleClick,
  onOpenFonte,
}) => {
  const t = TRANSLATIONS[lang];
  const screenText = t.screens[screen];
  const bloqueioTexto = `${t.common.invalidPrompt} ${mensagemBloqueio(screen, errors, sampleErrors, lang)}`;
  const aj = (id: string) => <AjudaCampo id={id} lang={lang} />;
  const lim = (texto: string, k: LimiarKey) => comLimiar(texto, limiares[k].valor, lang);
  const [activeFieldNum, setActiveFieldNum] = useState<number | null>(null);
  const [calView, setCalView] = useState<OrthographicView>('front');
  const [croquiIllustration, setCroquiIllustration] = useState<boolean>(false);
  const [croquiExpanded, setCroquiExpanded] = useState<boolean>(false);
  const [movimento, setMovimento] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [ritmo, setRitmo] = useState(1);
  const painelCroqui = useRef<HTMLElement>(null);
  const croquiAmpliado = useRef<HTMLDivElement>(null);
  const [divisao, setDivisao] = useState<Divisao>(lerDivisao);
  const larguraPadrao = screen === 'dropletUniformity' ? 50 : 42;
  useEffect(() => {
    setCroquiIllustration(false);
    setCroquiExpanded(false);
    setMovimento(false);
    setPausado(false);
    if (screen === 'droneSprayer' && calView === 'rear') {
      setCalView('front');
    }
  }, [screen]);
  useEffect(() => {
    if (!croquiExpanded) return;
    // O desenho ampliado continua do ponto em que o do painel está; depois os dois andam juntos.
    const doPainel = painelCroqui.current?.querySelector('svg.em-movimento')?.getAnimations({ subtree: true }) ?? [];
    const doAmpliado = croquiAmpliado.current?.querySelector('svg.em-movimento')?.getAnimations({ subtree: true }) ?? [];
    doAmpliado.forEach((a, i) => {
      if (doPainel[i]) a.currentTime = doPainel[i].currentTime;
    });
    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setCroquiExpanded(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [croquiExpanded]);
  const [calTab, setCalTab] = useState<'regular' | 'speed' | 'collection' | 'height'>(
    'regular'
  );

  const f = (
    val: number | null | undefined,
    dec = 2,
    opts?: { signed?: boolean; trimTrailingZeros?: boolean }
  ) => formatNumber(val, lang, dec, opts);

  const fmtRaw = (key: NumericInputKey, dec = 2) => {
    const parsed = parseStrictNumber(inputs[key], lang, {
      allowNegative: FIELD_SPECS[key].allowNegative,
    });
    if (!parsed.ok) return '?';
    return formatNumber(parsed.value, lang, dec, { trimTrailingZeros: true });
  };

  const buildFields = (): InputFieldConfig[] => {
    const measuredSpeed = results.speedCapacity.speedKmh;
    const currentSpeedParsed = parseStrictNumber(inputs.speed, lang);
    const speedSync =
      measuredSpeed !== null &&
      (!currentSpeedParsed.ok ||
        Math.abs(measuredSpeed - currentSpeedParsed.value) > 0.02)
        ? {
            label: `${t.common.syncSpeedPrefix} (${f(measuredSpeed, 2)} km/h)`,
            value: f(measuredSpeed, 2),
          }
        : null;

    const calcCe = results.speedCapacity.effectiveCapacity;
    const currentCeParsed = parseStrictNumber(inputs.operationalCapacity, lang);
    const ceSync =
      calcCe !== null &&
      (!currentCeParsed.ok || Math.abs(calcCe - currentCeParsed.value) > 0.02)
        ? {
            label: `${t.common.syncCapacityPrefix} (${f(calcCe, 2)} ha/h)`,
            value: f(calcCe, 2),
          }
        : null;

    const targetVolParsed = parseStrictNumber(inputs.targetVolume, lang);
    const sprayVolParsed = parseStrictNumber(inputs.sprayVolume, lang);
    const volSync =
      targetVolParsed.ok &&
      (!sprayVolParsed.ok ||
        Math.abs(targetVolParsed.value - sprayVolParsed.value) > 0.1)
        ? {
            label: `${t.common.syncTargetVolumePrefix} (${f(targetVolParsed.value, 0)} L/ha)`,
            value: f(targetVolParsed.value, 1, { trimTrailingZeros: true }),
          }
        : null;

    switch (screen) {
      case 'calibration':
        return [
          { num: 1, key: 'nozzleFlow', label: t.inputs.nozzleFlow, unit: 'L/min', placeholder: lang === 'pt' ? '1,04' : '1.04' },
          { num: 2, key: 'speed', label: t.inputs.speed, unit: 'km/h', placeholder: lang === 'pt' ? '8,0' : '8.0', syncHint: speedSync },
          { num: 3, key: 'nozzleSpacing', label: t.inputs.nozzleSpacing, unit: 'm', placeholder: lang === 'pt' ? '0,50' : '0.50' },
          { num: 4, key: 'targetVolume', label: t.inputs.targetVolume, unit: 'L/ha', placeholder: '150' },
        ];
      case 'speedCapacity':
        return [
          { num: 1, key: 'distance', label: t.inputs.distance, unit: 'm', placeholder: '100' },
          { num: 2, key: 'timeSec', label: t.inputs.timeSec, unit: 's', placeholder: '45' },
          { num: 3, key: 'boomWidth', label: t.inputs.boomWidth, unit: 'm', placeholder: lang === 'pt' ? '24,0' : '24.0' },
          { num: 4, key: 'fieldEfficiency', label: t.inputs.fieldEfficiency, unit: '%', placeholder: '70' },
        ];
      case 'nozzles':
        return [
          { num: 1, key: 'targetVolume', label: t.inputs.targetVolume, unit: 'L/ha', placeholder: '150' },
          { num: 2, key: 'speed', label: t.inputs.speed, unit: 'km/h', placeholder: lang === 'pt' ? '8,0' : '8.0', syncHint: speedSync },
          { num: 3, key: 'nozzleSpacing', label: t.inputs.nozzleSpacing, unit: 'm', placeholder: lang === 'pt' ? '0,50' : '0.50' },
          { num: 4, key: 'boomWidth', label: t.inputs.boomWidth, unit: 'm', placeholder: lang === 'pt' ? '24,0' : '24.0' },
          { num: 5, key: 'nominalNozzleFlow', label: t.inputs.nominalNozzleFlow, unit: 'L/min', placeholder: lang === 'pt' ? '1,00' : '1.00' },
          { num: 6, key: 'referencePressure', label: t.inputs.referencePressure, unit: 'bar', placeholder: lang === 'pt' ? '3,0' : '3.0', pressureHelper: true },
          { num: 7, key: 'workingPressure', label: t.inputs.workingPressure, unit: 'bar', placeholder: lang === 'pt' ? '3,0' : '3.0', pressureHelper: true },
          { num: 8, key: 'measuredNozzleFlow', label: t.inputs.measuredNozzleFlow, unit: 'L/min', placeholder: lang === 'pt' ? '1,14' : '1.14' },
        ];
      case 'dilutionTank':
        return [
          { num: 1, key: 'productDose', label: t.inputs.productDose, unit: inputs.productDoseUnit, placeholder: lang === 'pt' ? '2,5' : '2.5', unitToggle: true },
          { num: 2, key: 'sprayVolume', label: t.inputs.sprayVolume, unit: 'L/ha', placeholder: '150', syncHint: volSync },
          { num: 3, key: 'area', label: t.inputs.area, unit: 'ha', placeholder: '100' },
          { num: 4, key: 'tankCapacity', label: t.inputs.tankCapacity, unit: 'L', placeholder: '2000' },
        ];
      case 'weatherDeltaT':
        return [
          { num: 1, key: 'temperature', label: t.inputs.temperature, unit: '°C', placeholder: lang === 'pt' ? '26,0' : '26.0' },
          { num: 2, key: 'humidity', label: t.inputs.humidity, unit: '%', placeholder: '58' },
          { num: 3, key: 'windSpeed', label: t.inputs.windSpeed, unit: 'km/h', placeholder: lang === 'pt' ? '6,5' : '6.5', windHelper: true },
          { num: 4, key: 'altitude', label: t.inputs.altitude, unit: 'm', placeholder: '500' },
        ];
      case 'operationSim': {
        const boomW = parseStrictNumber(inputs.boomWidth, lang);
        const simPassW = parseStrictNumber(inputs.simPassWidth, lang);
        const boomSync =
          boomW.ok &&
          (!simPassW.ok || Math.abs(boomW.value - simPassW.value) > 0.05)
            ? {
                label: `${t.extras.simHeatmap.syncBoomWidth} (${f(boomW.value, 1)} m)`,
                value: f(boomW.value, 1),
              }
            : null;
        return [
          { num: 1, key: 'area', label: t.inputs.area, unit: 'ha', placeholder: '100' },
          { num: 2, key: 'sprayVolume', label: t.inputs.sprayVolume, unit: 'L/ha', placeholder: '150', syncHint: volSync },
          { num: 3, key: 'tankCapacity', label: t.inputs.tankCapacity, unit: 'L', placeholder: '2000' },
          { num: 4, key: 'operationalCapacity', label: t.inputs.operationalCapacity, unit: 'ha/h', placeholder: lang === 'pt' ? '13,44' : '13.44', syncHint: ceSync },
          { num: 5, key: 'refillTimeMin', label: t.inputs.refillTimeMin, unit: 'min', placeholder: '20' },
          { num: 6, key: 'simPassWidth', label: t.inputs.simPassWidth, unit: 'm', placeholder: lang === 'pt' ? '24,0' : '24.0', syncHint: boomSync },
          { num: 7, key: 'simPassOverlapPct', label: t.inputs.simPassOverlapPct, unit: '%', placeholder: lang === 'pt' ? '0,0' : '0.0' },
          { num: 8, key: 'simGuidanceError', label: t.inputs.simGuidanceError, unit: 'm', placeholder: lang === 'pt' ? '0,30' : '0.30' },
        ];
      }
      case 'droneSprayer':
        return [
          { num: 1, key: 'droneTargetVolume', label: t.inputs.droneTargetVolume, unit: 'L/ha', placeholder: lang === 'pt' ? '10,0' : '10.0' },
          { num: 2, key: 'droneSpeed', label: t.inputs.droneSpeed, unit: 'km/h', placeholder: lang === 'pt' ? '24,0' : '24.0', windHelper: true },
          { num: 3, key: 'droneSwathWidth', label: t.inputs.droneSwathWidth, unit: 'm', placeholder: lang === 'pt' ? '6,0' : '6.0' },
          { num: 4, key: 'droneTankCapacity', label: t.inputs.droneTankCapacity, unit: 'L', placeholder: '40' },
        ];
      case 'dropletUniformity':
        return [];
    }
  };

  const fields = buildFields();

  const getWarnings = (): string[] => {
    const warns: string[] = [];
    if (screen === 'calibration' && results.calibration.valid) {
      if (results.calibration.withinTolerance === false) {
        warns.push(lim(t.results.calibration.warnOutsideTolerance, 'calibracaoDesvioVerdePct'));
      }
      const spd = parseStrictNumber(inputs.speed, lang);
      if (spd.ok && spd.value > limiares.velocidadeAvisoKmH.valor) {
        warns.push(lim(t.results.speedCapacity.warnHighSpeed, 'velocidadeAvisoKmH'));
      }
    }
    if (screen === 'speedCapacity' && results.speedCapacity.valid) {
      if ((results.speedCapacity.speedKmh ?? 0) > limiares.velocidadeAvisoKmH.valor) {
        warns.push(lim(t.results.speedCapacity.warnHighSpeed, 'velocidadeAvisoKmH'));
      }
      const eff = parseStrictNumber(inputs.fieldEfficiency, lang);
      if (eff.ok && eff.value < limiares.eficienciaCampoAvisoPct.valor) {
        warns.push(lim(t.results.speedCapacity.warnLowEff, 'eficienciaCampoAvisoPct'));
      }
    }
    if (screen === 'nozzles' && results.nozzles.valid) {
      warns.push(t.results.nozzles.warnRegulationRange);
      if (results.nozzles.needsReplacement) {
        warns.push(lim(t.results.nozzles.warnReplace, 'coletaBicoAmareloPct'));
      }
      if (results.nozzles.possibleClog) {
        warns.push(lim(t.results.nozzles.warnClog, 'coletaBicoAmareloPct'));
      }
      if (!results.nozzles.isExactSpacingMatch) {
        warns.push(t.results.nozzles.warnSpacingMismatch);
      }
    }
    if (screen === 'dilutionTank' && results.dilutionTank.valid) {
      if (results.dilutionTank.hasPartialLoad) {
        warns.push(t.results.dilutionTank.warnPartialLoad);
      }
    }
    if (screen === 'weatherDeltaT' && results.weatherDeltaT.valid) {
      if (results.weatherDeltaT.bandStatus === 'outsideReference') {
        for (const rKey of results.weatherDeltaT.reasons) {
          const msg = t.results.weatherDeltaT.reasons[rKey];
          if (msg) warns.push(msg);
        }
      }
    }
    if (screen === 'operationSim' && results.operationSim.valid) {
      const autMin = results.operationSim.autonomyTimePerTankMin;
      if (autMin !== null && autMin < limiares.autonomiaTanqueAvisoMin.valor) {
        warns.push(lim(t.results.operationSim.warnLowAutonomy, 'autonomiaTanqueAvisoMin'));
      }
      const totalH = results.operationSim.totalTimeHours ?? 0;
      const refillH = results.operationSim.refillTotalTimeHours ?? 0;
      if (totalH > 0 && fraction_to_percent(refillTimeShare(refillH, totalH)) > limiares.recargaParcelaMaxPct.valor) {
        warns.push(lim(t.results.operationSim.warnHighDowntime, 'recargaParcelaMaxPct'));
      }
    }
    if (screen === 'droneSprayer' && results.droneSprayer.valid) {
      const vol = parseStrictNumber(inputs.droneTargetVolume, lang);
      if (vol.ok && vol.value < limiares.droneVolumeAvisoLHa.valor) {
        warns.push(lim(t.results.droneSprayer.warnLowVolume, 'droneVolumeAvisoLHa'));
      }
      const spd = parseStrictNumber(inputs.droneSpeed, lang);
      if (spd.ok && spd.value > limiares.droneVelocidadeAvisoKmH.valor) {
        warns.push(lim(t.results.droneSprayer.warnHighSpeed, 'droneVelocidadeAvisoKmH'));
      }
      const tTanque = results.droneSprayer.sprayTimePerTankMin;
      if (tTanque !== null && tTanque < limiares.droneTempoTanqueAvisoMin.valor) {
        warns.push(lim(t.results.droneSprayer.warnShortTankTime, 'droneTempoTanqueAvisoMin'));
      }
    }
    return warns;
  };

  const getCalculationSteps = (): {
    formula: string;
    substitution: string;
  }[] => {
    switch (screen) {
      case 'calibration': {
        const res = results.calibration;
        return [
          {
            formula: 'V = (q × 600) / (v × e)',
            substitution: res.valid
              ? `V = (${fmtRaw('nozzleFlow', 2)} × 600) / (${fmtRaw('speed', 2)} × ${fmtRaw('nozzleSpacing', 2)}) = ${f(res.actualVolume, 1)} L/ha`
              : '-',
          },
          {
            formula:
              lang === 'pt'
                ? 'Desvio (%) = ((V − V_alvo) / V_alvo) × 100'
                : 'Deviation (%) = ((V − V_target) / V_target) × 100',
            substitution: res.valid
              ? `((${f(res.actualVolume, 1)} − ${fmtRaw('targetVolume', 1)}) / ${fmtRaw('targetVolume', 1)}) × 100 = ${f(res.deviationPct, 1, { signed: true })}%`
              : '-',
          },
          {
            formula:
              lang === 'pt'
                ? 'q_req = (V_alvo × v × e) / 600'
                : 'q_req = (V_target × v × e) / 600',
            substitution: res.valid
              ? `q_req = (${fmtRaw('targetVolume', 1)} × ${fmtRaw('speed', 2)} × ${fmtRaw('nozzleSpacing', 2)}) / 600 = ${f(res.requiredNozzleFlow, 2)} L/min`
              : '-',
          },
        ];
      }
      case 'speedCapacity': {
        const res = results.speedCapacity;
        const effVal = parseStrictNumber(inputs.fieldEfficiency, lang);
        const effDec = effVal.ok ? percent_to_fraction(effVal.value) : null;
        return [
          {
            formula:
              lang === 'pt'
                ? 'v (m/s) = d / t_médio   |   v (km/h) = (d / t_médio) × 3,6'
                : 'v (m/s) = d / t_avg   |   v (km/h) = (d / t_avg) × 3.6',
            substitution: res.valid
              ? `v = ${fmtRaw('distance', 1)} / ${f(res.avgTimeSec, 2)} = ${f(res.speedMs, 2)} m/s → ${f(res.speedKmh, 2)} km/h`
              : '-',
          },
          {
            formula:
              lang === 'pt'
                ? 'Ce = (v × L × Ef) / 10   [Ef = Ef% / 100]'
                : 'Ce = (v × W × Ef) / 10   [Ef = Ef% / 100]',
            substitution: res.valid
              ? `Ce = (${f(res.speedKmh, 2)} × ${fmtRaw('boomWidth', 1)} × ${f(effDec, 2)}) / 10 = ${f(res.effectiveCapacity, 2)} ha/h`
              : '-',
          },
          {
            formula:
              lang === 'pt'
                ? 'Tempo/ha = 60 / Ce   |   Área 8 h = Ce × 8'
                : 'Time/ha = 60 / Ce   |   8 h Area = Ce × 8',
            substitution: res.valid
              ? `60 / ${f(res.effectiveCapacity, 2)} = ${f(res.timePerHaMin, 2)} min/ha   |   ${f(res.effectiveCapacity, 2)} × 8 = ${f(res.areaIn8h, 1)} ha`
              : '-',
          },
        ];
      }
      case 'nozzles': {
        const res = results.nozzles;
        return [
          {
            formula:
              lang === 'pt'
                ? 'q_req = (V_alvo × v × e) / 600   |   n = L / e   |   Q_barra = q_req × n'
                : 'q_req = (V_target × v × e) / 600   |   n = W / e   |   Q_boom = q_req × n',
            substitution: res.valid
              ? `q_req = ${f(res.requiredFlowPerNozzle, 2)} L/min   |   n = ${f(res.nozzleCount, 0)}   |   Q = ${f(res.totalBoomFlow, 1)} L/min`
              : '-',
          },
          {
            formula:
              lang === 'pt'
                ? 'q_nom_corr = q_nom × √(P_trab / P_ref)   |   P_nec = P_trab × (q_req / q_nom_corr)²'
                : 'q_nom_corr = q_nom × √(P_work / P_ref)   |   P_req = P_work × (q_req / q_nom_corr)²',
            substitution: res.valid
              ? `q_nom_corr = ${f(res.correctedNominalFlow, 2)} L/min   |   P_nec = ${f(res.requiredPressure, 2)} bar`
              : '-',
          },
          {
            formula:
              lang === 'pt'
                ? 'Desgaste (%) = ((q_medida − q_nom_corr) / q_nom_corr) × 100'
                : 'Wear (%) = ((q_measured − q_nom_corr) / q_nom_corr) × 100',
            substitution: res.valid
              ? `((${fmtRaw('measuredNozzleFlow', 2)} − ${f(res.correctedNominalFlow, 2)}) / ${f(res.correctedNominalFlow, 2)}) × 100 = ${f(res.wearPct, 1, { signed: true })}%`
              : '-',
          },
        ];
      }
      case 'dilutionTank': {
        const res = results.dilutionTank;
        return [
          {
            formula:
              lang === 'pt'
                ? 'V_útil = Cap × (Util% / 100)   |   Calda = V_calda × Área   |   Cargas = Calda / V_útil'
                : 'V_usable = Cap × (Util% / 100)   |   Mix = Vol × Area   |   Loads = Mix / V_usable',
            substitution: res.valid
              ? `V_útil = ${f(res.usableTankVolume, 0)} L   |   Calda = ${f(res.totalSprayMix, 1, { trimTrailingZeros: true })} L   |   Cargas = ${f(res.exactLoads, 2)}`
              : '-',
          },
          {
            formula:
              lang === 'pt'
                ? 'Água = Calda − Σ(Líquidos); Sólidos (kg/ha, g/ha) não deslocam volume de água'
                : 'Water = Mix − Σ(Liquids); Solids (kg/ha, g/ha) do not displace water volume',
            substitution: res.valid
              ? `${f(res.totalWater, 1, { trimTrailingZeros: true })} L (${lang === 'pt' ? 'cheio:' : 'full:'} ${f(res.waterPerFullTank, 2)} L)`
              : '-',
          },
        ];
      }
      case 'weatherDeltaT': {
        const res = results.weatherDeltaT;
        return [
          {
            formula:
              lang === 'pt'
                ? 'Tw pela psicrometria (FAO-56) com P(h) pela altitude; ΔT = T - Tw'
                : 'Tw by psychrometry (FAO-56) with altitude-based P(h); ΔT = T - Tw',
            substitution: res.valid
              ? `P = ${f(res.pressureKpa, 2)} kPa   |   Tw = ${f(res.wetBulbTemp, 2)} °C   |   ΔT = ${f(res.deltaT, 2)} °C`
              : '-',
          },
        ];
      }
      case 'operationSim': {
        const res = results.operationSim;
        const hm = res.heatmap;
        return [
          {
            formula:
              lang === 'pt'
                ? 'Calda = V_calda × Área   |   Reabast. = ⌈Calda / Cap.⌉ − 1   |   T_total = Área/Ce + (Reabast.×t/60)'
                : 'Mix = Vol × Area   |   Refills = ⌈Mix / Cap⌉ − 1   |   T_total = Area/Ce + (Refills×t/60)',
            substitution: res.valid
              ? `${f(res.totalSprayMix, 0)} L   |   ${f(res.refillStops, 0)} paradas   |   ${f(res.totalTimeHours, 2)} h`
              : '-',
          },
          {
            formula:
              lang === 'pt'
                ? 'w = 2·h·tan(θ/2)   |   Passo = L_pass × (1 − Sobrep./100) ± erro_guiagem   |   Grade ≤ 0,05 m   |   Média interior = 100%   [F-TJINFO / F-ISO16122]'
                : 'w = 2·h·tan(θ/2)   |   Step = W_pass × (1 − Overlap/100) ± guidance_err   |   Grid ≤ 0.05 m   |   Interior mean = 100%   [F-TJINFO / F-ISO16122]',
            substitution:
              res.valid && hm && hm.valid
                ? `Passo grade = ${f(hm.dxStepM, 3)} m   |   Média = ${f(hm.meanPct, 1)}%   |   CV interior = ${f(hm.cvPct, 1)}%   |   CV talhão = ${f(hm.totalCvPct, 1)}%`
                : '-',
          },
        ];
      }
      case 'droneSprayer': {
        const res = results.droneSprayer;
        return [
          {
            formula:
              lang === 'pt'
                ? 'Q_tot = (V × v × L_faixa) / 600   |   Ct = (v × L_faixa) / 10   |   v_max = (600 × Q_max)/(V × L)'
                : 'Q_tot = (V × v × W) / 600   |   Ct = (v × W) / 10   |   v_max = (600 × Q_max)/(V × W)',
            substitution: res.valid
              ? `Q = ${f(res.totalRequiredFlow, 2)} L/min   |   Ct = ${f(res.theoreticalCapacity, 2)} ha/h   |   v_max = ${f(res.maxSpeedKmh, 1)} km/h`
              : '-',
          },
        ];
      }
      case 'dropletUniformity': {
        const res = results.dropletUniformity;
        const unitD = t.results.dropletUniformity.densityUnit;
        return [
          {
            formula: 'Densidade_i = Contagem_i / Área_i   |   CV(%) = (s_{n-1} / Média) × 100',
            substitution: res.valid
              ? `${lang === 'pt' ? 'Média' : 'Mean'} = ${f(res.densityMean, 1)} ${unitD}   |   CV = ${res.densityCvPct !== null ? `${f(res.densityCvPct, 1)}%` : 'n < 3'}`
              : '-',
          },
        ];
      }
    }
  };

  const warnings = getWarnings();
  const calcSteps = getCalculationSteps();

  const renderResultsContent = () => {
    switch (screen) {
      case 'calibration': {
        const res = results.calibration;
        if (!res.valid) return <EmptyResultPrompt text={bloqueioTexto} />;
        return (
          <div className="space-y-3">
            <div className="p-3.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] flex items-center justify-between gap-4 flex-wrap">
              <div>
                <div className="text-xs font-medium text-[#555562]">
                  {t.results.calibration.actualVolume}
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {f(res.actualVolume, 1)}{' '}
                  <span className="text-sm font-semibold text-[#555562]">L/ha</span>
                </div>
              </div>
              <SemaforoBadge
                nivel={res.nivel ?? 'vermelho'}
                label={
                  res.withinTolerance
                    ? lim(t.results.calibration.withinTolerance, 'calibracaoDesvioVerdePct')
                    : lim(t.results.calibration.outsideTolerance, 'calibracaoDesvioVerdePct')
                }
                fonteId="F-IDR"
                onOpenFonte={onOpenFonte}
              />
            </div>

            <div className="divide-y divide-[#E2E2E8] border border-[#E2E2E8] rounded-[2px]">
              <ResultRow
                label={t.results.calibration.deviation}
                value={`${f(res.deviationPct, 1, { signed: true })}%`}
                emphasis={!res.withinTolerance ? 'danger' : 'ok'}
              />
              <ResultRow
                label={t.results.calibration.requiredFlow}
                value={`${f(res.requiredNozzleFlow, 2)} L/min`}
              />
              {res.alturaAnalise.hRecM !== null && (
                <ResultRow
                  label={
                    lang === 'pt'
                      ? 'Sobreposição estimada da barra (F10)'
                      : 'Estimated boom overlap (F10)'
                  }
                  value={`${f(res.alturaAnalise.sobreposicaoPct, 0)}% (${f(res.alturaAnalise.recobrimentoR, 2)}×)`}
                />
              )}
            </div>

            <AlertaList
              alertas={res.alertas}
              lang={lang}
              onOpenFonte={onOpenFonte}
            />
          </div>
        );
      }

      case 'speedCapacity': {
        const res = results.speedCapacity;
        if (!res.valid) return <EmptyResultPrompt text={bloqueioTexto} />;
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
                <div className="text-xs font-medium text-[#555562]">
                  {t.results.speedCapacity.speedKmh} ({res.repsCount} rep.)
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {f(res.speedKmh, 2)}{' '}
                  <span className="text-sm font-semibold text-[#555562]">km/h</span>
                </div>
              </div>
              <div className="p-3.5 bg-[#EDF5ED] border border-[#B8D8B9] rounded-[2px]">
                <div className="text-xs font-medium text-[#15803D]">
                  {t.results.speedCapacity.effectiveCapacity}
                </div>
                <div className="text-2xl font-bold text-[#2F7D32] tabular-nums mt-0.5">
                  {f(res.effectiveCapacity, 2)}{' '}
                  <span className="text-sm font-semibold text-[#15803D]">ha/h</span>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#E2E2E8] border border-[#E2E2E8] rounded-[2px]">
              <ResultRow
                label={t.results.speedCapacity.speedMs}
                value={`${f(res.speedMs, 2)} m/s`}
              />
              <ResultRow
                label={t.results.speedCapacity.theoreticalCapacity}
                value={`${f(res.theoreticalCapacity, 2)} ha/h`}
              />
              <ResultRow
                label={t.results.speedCapacity.timePerHa}
                value={`${f(res.timePerHaMin, 2)} min/ha`}
              />
              <ResultRow
                label={t.results.speedCapacity.areaIn8h}
                value={`${f(res.areaIn8h, 1)} ha`}
                emphasis="green"
              />
            </div>
          </div>
        );
      }

      case 'nozzles': {
        const res = results.nozzles;
        if (!res.valid) return <EmptyResultPrompt text={bloqueioTexto} />;
        const wearStatusText = res.needsReplacement
          ? lim(t.results.nozzles.statusReplace, 'coletaBicoAmareloPct')
          : res.possibleClog
            ? lim(t.results.nozzles.statusClog, 'coletaBicoAmareloPct')
            : t.results.nozzles.statusOk;
        const regOutOf5 = Math.abs(res.regulationDeviationPct ?? 0) > limiares.regulacaoDesvioAvisoPct.valor;
        const reqPsi =
          res.requiredPressure !== null
            ? barToPsi(res.requiredPressure)
            : null;
        const reqKpa =
          res.requiredPressure !== null
            ? barToKpa(res.requiredPressure)
            : null;

        return (
          <div className="space-y-3">
            {/* Block 0: Boom Sizing */}
            <div className="border border-[#E2E2E8] rounded-[2px] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#F6F6F8] border-b border-[#E2E2E8] text-[11px] font-semibold text-[#1A1A1A] flex items-center justify-between">
                <span>{t.results.nozzles.sizingTitle}</span>
                <KnowledgeTag
                  kind="fato"
                  lang={lang}
                  fonteId="F-TJ51A"
                  onOpenFonte={onOpenFonte}
                />
              </div>
              <div className="divide-y divide-[#E2E2E8]">
                <ResultRow
                  label={t.results.nozzles.requiredFlow}
                  value={`${f(res.requiredFlowPerNozzle, 2)} L/min`}
                  emphasis="green"
                />
                <ResultRow
                  label={t.results.nozzles.nozzleCount}
                  value={
                    res.isExactSpacingMatch
                      ? `${f(res.nozzleCount, 0)}`
                      : `${f(res.nozzleCount, 0)} (${f(res.exactNozzleRatio, 2)})`
                  }
                />
                <ResultRow
                  label={t.results.nozzles.totalBoomFlow}
                  value={`${f(res.totalBoomFlow, 1)} L/min`}
                />
                <ResultRow
                  label={t.results.nozzles.rowsCovered}
                  value={
                    res.rowsCoveredByBoom !== null
                      ? `${f(res.rowsCoveredByBoom, 1, { trimTrailingZeros: true })} ${t.results.nozzles.rowsUnit}`
                      : '-'
                  }
                />
              </div>
            </div>

            {/* Block 1: Regulation */}
            <div className="border border-[#E2E2E8] rounded-[2px] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#F6F6F8] border-b border-[#E2E2E8] text-[11px] font-semibold text-[#1A1A1A]">
                {t.results.nozzles.regulationTitle}
              </div>
              <div className="divide-y divide-[#E2E2E8]">
                <ResultRow
                  label={t.results.nozzles.correctedNominal}
                  value={`${f(res.correctedNominalFlow, 2)} L/min`}
                />
                <ResultRow
                  label={t.results.nozzles.regulationDeviation}
                  value={`${f(res.regulationDeviationPct, 1, { signed: true })}%`}
                  emphasis={regOutOf5 ? 'danger' : 'ok'}
                />
                <ResultRow
                  label={t.results.nozzles.requiredPressure}
                  value={`${f(res.requiredPressure, 2)} bar (${f(reqPsi, 0)} psi · ${f(reqKpa, 0)} kPa)`}
                />
              </div>
            </div>

            {/* Block 2: Wear */}
            <div className="border border-[#E2E2E8] rounded-[2px] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#F6F6F8] border-b border-[#E2E2E8] text-[11px] font-semibold text-[#1A1A1A]">
                {t.results.nozzles.wearTitle}
              </div>
              <div className="divide-y divide-[#E2E2E8]">
                <ResultRow
                  label={t.results.nozzles.wearPct}
                  value={`${f(res.wearPct, 1, { signed: true })}%`}
                  emphasis={
                    res.needsReplacement || res.possibleClog ? 'danger' : 'ok'
                  }
                />
                <ResultRow
                  label={t.results.calibration.classification}
                  value={wearStatusText}
                  emphasis={
                    res.needsReplacement || res.possibleClog ? 'danger' : 'ok'
                  }
                />
              </div>
            </div>

            <AlertaList
              alertas={res.alertas}
              lang={lang}
              onOpenFonte={onOpenFonte}
            />
          </div>
        );
      }

      case 'dilutionTank': {
        const res = results.dilutionTank;
        if (!res.valid) return <EmptyResultPrompt text={bloqueioTexto} />;
        const prodUnit =
          res.doseUnit === 'L/ha'
            ? 'L'
            : res.doseUnit === 'mL/ha'
              ? 'mL'
              : res.doseUnit === 'g/ha'
                ? 'g'
                : 'kg';
        const tanksDesc = res.hasPartialLoad
          ? t.results.dilutionTank.tanksSummaryWithPartial
              .replace('{full}', f(res.fullTanksCount, 0))
              .replace('{total}', f(res.totalLoadsCount, 0))
          : t.results.dilutionTank.tanksSummaryFullOnly.replace(
              '{full}',
              f(res.fullTanksCount, 0)
            );

        return (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
                <div className="text-[11px] font-medium text-[#555562]">
                  {t.results.dilutionTank.totalMix}
                </div>
                <div className="text-lg font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {f(res.totalSprayMix, 1, { trimTrailingZeros: true })}{' '}
                  <span className="text-xs font-semibold text-[#555562]">L</span>
                </div>
              </div>
              <div className="p-3 bg-[#EDF5ED] border border-[#B8D8B9] rounded-[2px]">
                <div className="text-[11px] font-medium text-[#15803D]">
                  {t.results.dilutionTank.totalProduct}
                </div>
                <div className="text-lg font-bold text-[#2F7D32] tabular-nums mt-0.5">
                  {f(res.totalProduct, 2, { trimTrailingZeros: true })}{' '}
                  <span className="text-xs font-semibold text-[#15803D]">
                    {prodUnit}
                  </span>
                </div>
              </div>
              <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
                <div className="text-[11px] font-medium text-[#555562]">
                  {t.results.dilutionTank.totalWater}
                </div>
                <div className="text-lg font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {f(res.totalWater, 1, { trimTrailingZeros: true })}{' '}
                  <span className="text-xs font-semibold text-[#555562]">L</span>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#E2E2E8] border border-[#E2E2E8] rounded-[2px]">
              <ResultRow
                label={
                  lang === 'pt'
                    ? 'Volume útil do tanque / área por tanque'
                    : 'Usable tank / area per tank'
                }
                value={`${f(res.usableTankVolume, 0)} L (${f(res.areaPerTank, 2)} ha)`}
              />
              <ResultRow
                label={t.results.dilutionTank.tankLoads}
                value={`${f(res.exactLoads, 2)}: ${tanksDesc}`}
              />
              <ResultRow
                label={t.results.dilutionTank.productPerFullTank}
                value={`${f(res.productPerFullTank, 2)} ${prodUnit}`}
                emphasis="green"
              />
              <ResultRow
                label={t.results.dilutionTank.waterPerFullTank}
                value={`${f(res.waterPerFullTank, 2, { trimTrailingZeros: true })} L`}
              />
              <ResultRow
                label={t.results.dilutionTank.partialMix}
                value={
                  res.hasPartialLoad
                    ? `${f(res.partialLoadMix, 1, { trimTrailingZeros: true })} L (${f(res.partialLoadArea, 2)} ha)`
                    : `0 L (${t.results.dilutionTank.noPartialLoad})`
                }
              />
              <ResultRow
                label={t.results.dilutionTank.partialProduct}
                value={
                  res.hasPartialLoad
                    ? `${f(res.partialLoadProduct, 2)} ${prodUnit}`
                    : `0 ${prodUnit}`
                }
              />
              <ResultRow
                label={t.results.dilutionTank.partialWater}
                value={
                  res.hasPartialLoad
                    ? `${f(res.partialLoadWater, 2, { trimTrailingZeros: true })} L`
                    : '0 L'
                }
              />
            </div>

            {/* Multi-product Breakdown Table (F12-F13) */}
            {res.produtosCalculados.length > 0 && (
              <div className="border border-[#E2E2E8] rounded-[2px] overflow-x-auto">
                <div className="px-3 py-1.5 bg-[#F6F6F8] border-b border-[#E2E2E8] text-[11px] font-semibold text-[#1A1A1A] flex justify-between">
                  <span>
                    {lang === 'pt'
                      ? 'Discriminação por produto na calda (1-8)'
                      : 'Per-product tank-mix breakdown (1-8)'}
                  </span>
                  <span className="tabular-nums text-[#555562]">
                    {lang === 'pt' ? 'Líquidos:' : 'Liquids:'}{' '}
                    {f(res.liquidVolumePctOfTank, 1)}% {lang === 'pt' ? 'do tanque' : 'of tank'}
                  </span>
                </div>
                <table className="w-full border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-[#FAFAFC] border-b border-[#E2E2E8] text-[#555562]">
                      <th className="py-1 px-2 text-left">{lang === 'pt' ? 'Produto' : 'Product'}</th>
                      <th className="py-1 px-2 text-right">{lang === 'pt' ? 'Tanque cheio' : 'Full tank'}</th>
                      <th className="py-1 px-2 text-right">{lang === 'pt' ? 'Última carga' : 'Partial load'}</th>
                      <th className="py-1 px-2 text-right">{lang === 'pt' ? 'Total área' : 'Total area'}</th>
                      <th className="py-1 px-2 text-right">{lang === 'pt' ? 'Conc.' : 'Conc.'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E2E8]">
                    {res.produtosCalculados.map((p) => {
                      const outUnit = p.unit.split('/')[0];
                      return (
                        <tr key={p.id}>
                          <td className="py-1 px-2 font-medium text-[#1A1A1A]">
                            {p.nome}
                            {p.formulacao ? ` (${p.formulacao})` : ''}
                          </td>
                          <td className="py-1 px-2 text-right tabular-nums">
                            {f(p.porTanqueCheio, 2)} {outUnit}
                          </td>
                          <td className="py-1 px-2 text-right tabular-nums">
                            {res.hasPartialLoad
                              ? `${f(p.naUltimaCarga, 2)} ${outUnit}`
                              : '-'}
                          </td>
                          <td className="py-1 px-2 text-right tabular-nums font-semibold">
                            {f(p.total, 2)} {outUnit}
                          </td>
                          <td className="py-1 px-2 text-right tabular-nums text-[#555562]">
                            {f(p.concentracaoPct, 2)}% ({p.baseTipo})
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <AlertaList
              alertas={res.alertas}
              lang={lang}
              onOpenFonte={onOpenFonte}
            />
          </div>
        );
      }

      case 'weatherDeltaT': {
        const res = results.weatherDeltaT;
        if (!res.valid || !res.bandStatus || !res.parametroAlertas)
          return <EmptyResultPrompt text={bloqueioTexto} />;

        const pa = res.parametroAlertas;
        const weatherAlerts = [
          pa.vento,
          pa.temperatura,
          pa.umidade,
          pa.deltaT,
          pa.inversao,
          pa.areaSensivel,
          pa.chuva,
          pa.bulaIlegivel,
        ].filter((a): a is NonNullable<typeof a> => Boolean(a));

        return (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
                <div className="text-[11px] font-medium text-[#555562]">
                  {t.results.weatherDeltaT.pressureKpa}
                </div>
                <div className="text-lg font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {f(res.pressureKpa, 2)}{' '}
                  <span className="text-xs font-semibold text-[#555562]">kPa</span>
                </div>
              </div>
              <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
                <div className="text-[11px] font-medium text-[#555562]">
                  {t.results.weatherDeltaT.wetBulb}
                </div>
                <div className="text-lg font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {f(res.wetBulbTemp, 2)}{' '}
                  <span className="text-xs font-semibold text-[#555562]">°C</span>
                </div>
              </div>
              <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
                <div className="text-[11px] font-medium text-[#555562]">
                  {t.results.weatherDeltaT.deltaT}
                </div>
                <div className="text-lg font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {f(res.deltaT, 2)}{' '}
                  <span className="text-xs font-semibold text-[#555562]">°C</span>
                </div>
              </div>
            </div>

            {/* Section 8 fixed non-authorization notice + worst-of-all semaphore */}
            <div className="p-3 rounded-[2px] border border-[#D4D4DC] bg-[#F6F6F8] space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <SemaforoBadge
                  nivel={res.overallLevel ?? 'amarelo'}
                  label={
                    res.overallLevel === 'verde'
                      ? lang === 'pt'
                        ? 'Condições físicas dentro dos limites informados'
                        : 'Physical parameters within the limits entered'
                      : res.overallLevel === 'amarelo'
                        ? lang === 'pt'
                          ? 'Atenção: parâmetros físicos limítrofes'
                          : 'Caution: borderline physical conditions'
                        : lang === 'pt'
                          ? 'Fora de pelo menos um limite: veja os alertas abaixo'
                          : 'Outside at least one limit: see the alerts below'
                  }
                  fonteId="F-FAO56"
                  onOpenFonte={onOpenFonte}
                />
                <ComoLer id="deltaT" lang={lang} />
              </div>

              <div className="text-xs font-semibold text-[#1A1A1A] flex items-start gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#A16207] shrink-0 mt-0.5" />
                <span>{t.extras.weatherDecisionNotice}</span>
              </div>
            </div>

            <AlertaList
              alertas={weatherAlerts}
              lang={lang}
              onOpenFonte={onOpenFonte}
            />
          </div>
        );
      }

      case 'operationSim': {
        const res = results.operationSim;
        if (!res.valid) return <EmptyResultPrompt text={bloqueioTexto} />;
        const refillDesc = t.results.operationSim.refillsDetail
          .replace('{stops}', f(res.refillStops, 0))
          .replace('{total}', f(res.totalLoads, 0));

        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
                <div className="text-xs font-medium text-[#555562]">
                  {t.results.operationSim.applicationTime}
                </div>
                <div className="text-xl font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {formatHoursMinutes(res.applicationTimeHours, lang)}
                </div>
                <div className="text-[11px] text-[#6E6E7A] tabular-nums">
                  {f(res.applicationTimeHours, 2)} h
                </div>
              </div>
              <div className="p-3.5 bg-[#EDF5ED] border border-[#B8D8B9] rounded-[2px]">
                <div className="text-xs font-medium text-[#15803D]">
                  {t.results.operationSim.totalTime}
                </div>
                <div className="text-xl font-bold text-[#2F7D32] tabular-nums mt-0.5">
                  {formatHoursMinutes(res.totalTimeHours, lang)}
                </div>
                <div className="text-[11px] text-[#15803D] tabular-nums">
                  {f(res.totalTimeHours, 2)} h
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#E2E2E8] border border-[#E2E2E8] rounded-[2px]">
              <ResultRow
                label={t.results.operationSim.totalMix}
                value={`${f(res.totalSprayMix, 1, { trimTrailingZeros: true })} L`}
              />
              <ResultRow
                label={t.results.operationSim.refills}
                value={refillDesc}
              />
              <ResultRow
                label={t.results.operationSim.refillDowntime}
                value={formatHoursMinutes(res.refillTotalTimeHours, lang)}
              />
              <ResultRow
                label={t.results.operationSim.autonomyArea}
                value={`${f(res.autonomyAreaPerTank, 2)} ha`}
              />
              <ResultRow
                label={t.results.operationSim.autonomyTime}
                value={`${f(res.autonomyTimePerTankMin, 1)} min (${formatHoursMinutes(durationMin_to_h(res.autonomyTimePerTankMin ?? 0), lang)})`}
              />
            </div>

            {res.heatmapFaltam.length > 0 && (
              <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] text-xs text-[#555562]">
                {lang === 'pt'
                  ? `Mapa de uniformidade bloqueado: preencha ${juntaNomes(res.heatmapFaltam.map((k) => `${rotuloCampo(k, lang)} (tela ${t.screens[TELA_DE_ORIGEM[k] ?? 'calibration'].title})`), lang)}.`
                  : `Uniformity map blocked: fill in ${juntaNomes(res.heatmapFaltam.map((k) => `${rotuloCampo(k, lang)} (${t.screens[TELA_DE_ORIGEM[k] ?? 'calibration'].title} screen)`), lang)}.`}
              </div>
            )}
            {res.heatmapEntradas && (
              <div className="text-[11px] text-[#555562]">
                {lang === 'pt'
                  ? `O mapa usa dados de outras telas: bicos a ${f(res.heatmapEntradas.nozzleSpacingM, 2)} m, altura ${f(res.heatmapEntradas.boomHeightM, 2)} m, barra ${f(res.heatmapEntradas.boomWidthM, 1)} m e leque ${f(res.heatmapEntradas.fanAngleDeg, 0)}°.`
                  : `The map uses data from other screens: nozzles at ${f(res.heatmapEntradas.nozzleSpacingM, 2)} m, height ${f(res.heatmapEntradas.boomHeightM, 2)} m, boom ${f(res.heatmapEntradas.boomWidthM, 1)} m and fan ${f(res.heatmapEntradas.fanAngleDeg, 0)}°.`}
              </div>
            )}

            {res.heatmap && res.heatmap.valid && (
              <OperationHeatmap
                lang={lang}
                heatmap={res.heatmap}
                dropletUniformity={results.dropletUniformity}
                onOpenFonte={onOpenFonte}
              />
            )}
          </div>
        );
      }

      case 'droneSprayer': {
        const res = results.droneSprayer;
        if (!res.valid) return <EmptyResultPrompt text={bloqueioTexto} />;
        const flightTime = minutesToMinSec(res.sprayTimePerTankMin ?? 0);
        const minSecStr = `${flightTime.min} min ${String(flightTime.sec).padStart(2, '0')} s`;

        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#EDF5ED] border border-[#B8D8B9] rounded-[2px]">
                <div className="text-xs font-medium text-[#15803D]">
                  {t.results.droneSprayer.totalRequiredFlow}
                </div>
                <div className="text-2xl font-bold text-[#2F7D32] tabular-nums mt-0.5">
                  {f(res.totalRequiredFlow, 2)}{' '}
                  <span className="text-sm font-semibold text-[#15803D]">
                    L/min
                  </span>
                </div>
              </div>
              <div className="p-3.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
                <div className="text-xs font-medium text-[#555562]">
                  {t.results.droneSprayer.theoreticalCapacity}
                </div>
                <div className="text-2xl font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {f(res.theoreticalCapacity, 2)}{' '}
                  <span className="text-sm font-semibold text-[#555562]">
                    ha/h
                  </span>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#E2E2E8] border border-[#E2E2E8] rounded-[2px]">
              <ResultRow
                label={t.results.droneSprayer.areaPerTank}
                value={`${f(res.areaPerTank, 2)} ha`}
              />
              <ResultRow
                label={t.results.droneSprayer.sprayTimePerTank}
                value={`${f(res.sprayTimePerTankMin, 2)} min (${minSecStr})`}
              />
              <ResultRow
                label={lang === 'pt' ? 'Velocidade em m/s' : 'Flight speed (m/s)'}
                value={`${f(res.speedMs, 2)} m/s`}
              />
            </div>

            <div className="p-3 rounded-[2px] border border-[#D4D4DC] bg-[#F6F6F8] text-[#1A1A1A] flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#555562] mt-0.5 shrink-0" />
              <div className="text-xs text-[#3F3F46] leading-relaxed">
                {t.results.droneSprayer.neutralNotice}
              </div>
            </div>
          </div>
        );
      }

      case 'dropletUniformity': {
        const res = results.dropletUniformity;
        if (!res.valid) return <EmptyResultPrompt text={bloqueioTexto} />;
        const du = t.results.dropletUniformity;
        const unitD = du.densityUnit;

        const formatDispersion = (
          sd: number | null,
          cv: number | null,
          mean: number | null,
          unit: string,
          dec = 2
        ) => {
          if (res.sampleCount < 2) return du.requiresTwoSamples;
          if (sd === null) return '-';
          return {
            sdText: `${f(sd, dec)} ${unit}`,
            cvText:
              cv !== null
                ? `${f(cv, 1)}%`
                : mean === 0
                  ? du.cvZeroMeanNote
                  : '-',
          };
        };

        const dDisp = formatDispersion(
          res.densityStdDev,
          res.densityCvPct,
          res.densityMean,
          unitD,
          2
        );
        const cDisp = formatDispersion(
          res.coverageStdDev,
          res.coverageCvPct,
          res.coverageMean,
          '%',
          2
        );

        return (
          <div className="space-y-3">
            {/* Key KPI summary */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
                <div className="text-[11px] font-medium text-[#555562]">
                  {du.densityMean} ({res.fieldSampleCount})
                </div>
                <div className="text-lg font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {f(res.densityMean, 1)}{' '}
                  <span className="text-xs font-semibold text-[#555562]">
                    {unitD}
                  </span>
                </div>
              </div>
              <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px]">
                <div className="text-[11px] font-medium text-[#555562]">
                  {du.densityCv}
                </div>
                <div className="text-lg font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {res.densityCvPct !== null
                    ? `${f(res.densityCvPct, 1)}%`
                    : lang === 'pt'
                      ? '- (req. ≥ 3)'
                      : '- (req. ≥ 3)'}
                </div>
              </div>
              <div className="p-3 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] col-span-2 sm:col-span-1">
                <div className="text-[11px] font-medium text-[#555562]">
                  {du.coverageMean}
                </div>
                <div className="text-lg font-bold text-[#1A1A1A] tabular-nums mt-0.5">
                  {f(res.coverageMean, 1)}{' '}
                  <span className="text-xs font-semibold text-[#555562]">%</span>
                </div>
              </div>
            </div>

            {/* Density & Coverage Stats */}
            <div className="border border-[#E2E2E8] rounded-[2px] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#F6F6F8] border-b border-[#E2E2E8] text-[11px] font-semibold text-[#1A1A1A]">
                {du.densityBlockTitle}
              </div>
              <div className="divide-y divide-[#E2E2E8]">
                <ResultRow
                  label={du.densityMean}
                  value={`${f(res.densityMean, 2)} ${unitD}`}
                />
                <ResultRow
                  label={du.densityMinMax}
                  value={`${f(res.densityMin, 1)} / ${f(res.densityMax, 1)} ${unitD}`}
                />
                <ResultRow
                  label={du.densityStdDev}
                  value={typeof dDisp === 'string' ? dDisp : dDisp.sdText}
                />
                <ResultRow
                  label={du.densityCv}
                  value={
                    res.densityCvPct !== null
                      ? `${f(res.densityCvPct, 1)}%`
                      : lang === 'pt'
                        ? '- (req. ≥ 3 amostras)'
                        : '- (req. ≥ 3 samples)'
                  }
                />
                <ResultRow
                  label={du.coverageMean}
                  value={`${f(res.coverageMean, 2)}% (CV: ${
                    res.coverageCvPct !== null
                      ? `${f(res.coverageCvPct, 1)}%`
                      : typeof cDisp === 'string'
                        ? cDisp
                        : '-'
                  })`}
                />
              </div>
            </div>

            {/* Paper Protocol, Permanent 6.2 Limits, Semaphores, Chart & D1-D7 */}
            <PaperUniformityExtras
              lang={lang}
              result={res}
              onOpenFonte={onOpenFonte}
            />
          </div>
        );
      }
    }
  };

  const croquiDimensions: CroquiDimensions = (() => {
    const pSpd = parseStrictNumber(inputs.speed, lang);
    const pSpc = parseStrictNumber(inputs.nozzleSpacing, lang);
    const pBoomW = parseStrictNumber(inputs.boomWidth, lang);
    const pBoomH = parseStrictNumber(inputs.boomHeight, lang);
    const pPlantH = parseStrictNumber(inputs.plantHeight, lang);
    const pRowSpc = parseStrictNumber(inputs.cropRowSpacing, lang);
    const pTrackW = parseStrictNumber(inputs.trackWidth, lang);
    const pClearance = parseStrictNumber(inputs.groundClearance, lang);
    const pTireW = parseStrictNumber(inputs.tireWidth, lang);
    const tireWidthMVal = pTireW.ok
      ? inputs.tireWidthUnit === 'cm'
        ? lengthCm_to_m(pTireW.value)
        : pTireW.value
      : null;
    const pTarget = parseStrictNumber(inputs.targetVolume, lang);
    const pFlow = parseStrictNumber(inputs.nozzleFlow, lang);
    const pDist = parseStrictNumber(inputs.distance, lang);
    const pTime = parseStrictNumber(inputs.timeSec, lang);
    const pDroneSwath = parseStrictNumber(inputs.droneSwathWidth, lang);
    const pDroneH = parseStrictNumber(inputs.droneFlightHeight, lang);
    const pDroneSpd = parseStrictNumber(inputs.droneSpeed, lang);
    const pDroneVol = parseStrictNumber(inputs.droneTargetVolume, lang);
    const pDroneTank = parseStrictNumber(inputs.droneTankCapacity, lang);
    const pDroneAtom = parseStrictNumber(inputs.droneNumAtomizers, lang);

    const speedNum =
      screen === 'speedCapacity' && results.speedCapacity.speedKmh !== null
        ? results.speedCapacity.speedKmh
        : pSpd.ok
          ? pSpd.value
          : null;

    const groundHeightNum =
      pBoomH.ok && pPlantH.ok ? boomHeightAboveGround_m(pBoomH.value, pPlantH.value) : null;

    const lido = (raw: string) => {
      const n = parseStrictNumber(raw, lang);
      return n.ok ? n.value : null;
    };
    const dil = results.dilutionTank;
    const sim = results.operationSim;
    const clima = results.weatherDeltaT;

    return {
      calda: {
        tanqueL: lido(inputs.tankCapacity),
        utilL: dil.usableTankVolume,
        aguaL: dil.waterPerFullTank,
        produto: dil.productPerFullTank,
        unidade: dil.doseUnit.replace('/ha', ''),
        cargas: dil.exactLoads,
        areaHa: lido(inputs.area),
        areaCargaHa: dil.areaPerTank,
        volumeLHa: lido(inputs.sprayVolume),
      },
      ciclo: {
        areaHa: lido(inputs.area),
        volumeLHa: lido(inputs.sprayVolume),
        tanqueL: lido(inputs.tankCapacity),
        capacidadeHaH: lido(inputs.operationalCapacity),
        recargaMin: lido(inputs.refillTimeMin),
        paradas: sim.refillStops,
        autonomiaHa: sim.autonomyAreaPerTank,
        velocidadeKmh: speedNum,
        barraM: pBoomW.ok ? pBoomW.value : null,
      },
      clima: {
        tC: lido(inputs.temperature),
        tuC: clima.wetBulbTemp,
        ur: lido(inputs.humidity),
        ventoKmh: lido(inputs.windSpeed),
        altitudeM: lido(inputs.altitude),
        pressaoKpa: clima.pressureKpa,
        deltaT: clima.deltaT,
      },
      tireClearance: results.tireClearance.ok ? results.tireClearance.resultado : null,
      frontTireClearance: results.tireClearance.ok ? results.tireClearance.dianteiro : null,
      equipmentType: inputs.sprayerEquipment,
      speedNum,
      distanceNum: pDist.ok ? pDist.value : null,
      droneSpeedNum: pDroneSpd.ok ? pDroneSpd.value : null,
      speedKmh:
        speedNum !== null ? `${formatNumber(speedNum, lang, 1)} km/h` : undefined,
      nozzleSpacingM: pSpc.ok
        ? `${formatNumber(pSpc.value, lang, 2)} m`
        : undefined,
      boomWidthM: pBoomW.ok
        ? `${formatNumber(pBoomW.value, lang, 1, { trimTrailingZeros: true })} m`
        : undefined,
      boomHeightM: pBoomH.ok
        ? `${formatNumber(pBoomH.value, lang, 2)} m`
        : undefined,
      plantHeightM: pPlantH.ok
        ? `${formatNumber(pPlantH.value, lang, 2)} m`
        : undefined,
      groundHeightM:
        groundHeightNum !== null
          ? `${formatNumber(groundHeightNum, lang, 2)} m`
          : undefined,
      rowSpacingM: pRowSpc.ok
        ? `${formatNumber(pRowSpc.value, lang, 2)} m`
        : undefined,
      trackWidthM: pTrackW.ok
        ? `${formatNumber(pTrackW.value, lang, 2)} m`
        : undefined,
      tireWidthM:
        tireWidthMVal !== null
          ? `${formatNumber(tireWidthMVal, lang, 2)} m`
          : undefined,
      targetVolumeLHa: pTarget.ok
        ? `${formatNumber(pTarget.value, lang, 0)} L/ha`
        : undefined,
      nozzleFlowLMin: pFlow.ok
        ? `${formatNumber(pFlow.value, lang, 2)} L/min`
        : undefined,
      distanceM: pDist.ok
        ? `${formatNumber(pDist.value, lang, 0)} m`
        : undefined,
      timeSec: pTime.ok
        ? `${formatNumber(pTime.value, lang, 1, { trimTrailingZeros: true })} s`
        : undefined,
      droneSwathM: pDroneSwath.ok
        ? `${formatNumber(pDroneSwath.value, lang, 1, { trimTrailingZeros: true })} m`
        : undefined,
      droneFlightHeightM: pDroneH.ok
        ? `${formatNumber(pDroneH.value, lang, 1, { trimTrailingZeros: true })} m`
        : undefined,
      droneSpeedKmh: pDroneSpd.ok
        ? `${formatNumber(pDroneSpd.value, lang, 1, { trimTrailingZeros: true })} km/h`
        : undefined,
      droneTargetVolLHa: pDroneVol.ok
        ? `${formatNumber(pDroneVol.value, lang, 1, { trimTrailingZeros: true })} L/ha`
        : undefined,
      droneTankL: pDroneTank.ok
        ? `${formatNumber(pDroneTank.value, lang, 0)} L`
        : undefined,
      boomWidthNum: pBoomW.ok ? pBoomW.value : null,
      boomHeightNum: pBoomH.ok ? pBoomH.value : null,
      plantHeightNum: pPlantH.ok ? pPlantH.value : null,
      nozzleSpacingNum: pSpc.ok ? pSpc.value : null,
      trackWidthNum: pTrackW.ok ? pTrackW.value : null,
      groundClearanceNum: pClearance.ok ? pClearance.value : null,
      rowSpacingNum: pRowSpc.ok ? pRowSpc.value : null,
      tireWidthNum: pTireW.ok ? pTireW.value : null,
      tireWidthUnit: inputs.tireWidthUnit,
      droneSwathNum: pDroneSwath.ok ? pDroneSwath.value : null,
      droneFlightHeightNum: pDroneH.ok ? pDroneH.value : null,
      droneAtomizersNum: pDroneAtom.ok ? pDroneAtom.value : null,
    };
  })();

  // Folga pneu x linha: um só resultado (results.tireClearance), sem valor padrão.
  // Movimento: todas as vistas da máquina; no drone de frente e na ilustração o botão leva para a lateral.
  const soIlustra = screen === 'dilutionTank' || screen === 'weatherDeltaT';
  const temMovimento = soIlustra || screen === 'calibration' || screen === 'speedCapacity' || screen === 'operationSim' || screen === 'droneSprayer';
  const vistaComMovimento =
    soIlustra || screen === 'speedCapacity' || screen === 'operationSim' || (!croquiIllustration && (screen === 'calibration' || calView !== 'front'));
  const velocidadeOk = soIlustra ||
    (((screen === 'operationSim' ? croquiDimensions.boomWidthNum : 1) ?? 0) > 0 &&
    ((screen === 'droneSprayer' ? croquiDimensions.droneSpeedNum : croquiDimensions.speedNum) ?? 0) > 0);
  const emMovimento = movimento && temMovimento && vistaComMovimento && velocidadeOk;
  // Os mesmos controles servem o painel e o desenho ampliado.
  const classeBotaoMovimento =
    'h-6 px-2 text-[10px] font-semibold bg-[#EDF5ED] hover:bg-[#DDEEDD] text-[#2F7D32] border border-[#B8D8B9] rounded-[2px] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
  const rodando = emMovimento && !pausado;
  const botoesMovimento = temMovimento ? (
    <div className="flex items-center gap-1">
      <button
        type="button"
        disabled={!velocidadeOk}
        title={velocidadeOk ? undefined : t.extras.croquiViews.motionNeedsSpeed}
        onClick={() => {
          setPausado(rodando);
          setMovimento(true);
          if (!vistaComMovimento) {
            setCroquiIllustration(false);
            setCalView('side');
          }
        }}
        className={classeBotaoMovimento}
      >
        {rodando ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
        <span>
          {rodando
            ? t.extras.croquiViews.motionPause
            : emMovimento
              ? t.extras.croquiViews.motionResume
              : t.extras.croquiViews.motionStart}
        </span>
      </button>
      {emMovimento && (
        <button type="button" onClick={() => setMovimento(false)} className={classeBotaoMovimento}>
          <Square className="w-3 h-3" />
          <span>{t.extras.croquiViews.motionStop}</span>
        </button>
      )}
    </div>
  ) : null;
  const opcoesMovimento = (
    <>
      {emMovimento && screen === 'operationSim' && (
        <div className="flex flex-wrap items-center gap-1 text-[10px] text-[#555562]" role="group" aria-label={t.extras.croquiViews.motionPace}>
          <span className="mr-1">{t.extras.croquiViews.motionPace}:</span>
          {[1, 10, 30].map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={ritmo === r}
              onClick={() => setRitmo(r)}
              className={`h-6 px-2 font-semibold rounded-[2px] border cursor-pointer ${
                ritmo === r ? 'bg-[#2E7D32] text-[#FFFFFF] border-[#2E7D32]' : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#ECECF2]'
              }`}
            >
              {r === 1 ? t.extras.croquiViews.motionReal : `${r}x`}
            </button>
          ))}
        </div>
      )}
      {emMovimento && !soIlustra && screen !== 'operationSim' && (
        <p className="text-[10px] text-[#555562]">
          {screen === 'speedCapacity'
            ? t.extras.croquiViews.motionNoteCourse
            : t.extras.croquiViews.motionNote}
        </p>
      )}
    </>
  );
  const mostraFolga = screen === 'calibration' || screen === 'nozzles';
  const tireClearanceAnalysis =
    mostraFolga && results.tireClearance.ok ? results.tireClearance.resultado : null;
  const tireBloqueada = mostraFolga && !results.tireClearance.ok ? results.tireClearance.faltam : null;
  const ehTrator = inputs.sprayerEquipment === 'mountedTractor';
  const tireDianteiro = mostraFolga && results.tireClearance.ok ? results.tireClearance.dianteiro : null;
  const faltamDianteiro = mostraFolga && results.tireClearance.ok ? results.tireClearance.faltamDianteiro : [];
  const algumAmassamento = Boolean(tireClearanceAnalysis?.hasCrushingRisk || tireDianteiro?.hasCrushingRisk);
  const dianteiroNaoAvaliado = t.context.frontMissing.replace(
    '{campos}',
    juntaNomes(faltamDianteiro.map((k) => rotuloCampo(k, lang)), lang)
  );
  const hipoteseFolga = `${t.context.hypothesisText} ${ehTrator ? t.context.hypothesisTractor : t.context.hypothesisSelf}`;
  const tireBloqueioNode = tireBloqueada ? (
    <div className="mt-2.5 p-2.5 bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px] text-[11px] text-[#555562]">
      {lang === 'pt'
        ? `Folga pneu x linha bloqueada: preencha ${juntaNomes(tireBloqueada.map((k) => rotuloCampo(k, lang)), lang)}.`
        : `Tire to row clearance blocked: fill in ${juntaNomes(tireBloqueada.map((k) => rotuloCampo(k, lang)), lang)}.`}
    </div>
  ) : null;

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#F6F6F8]">
      {/* Screen Header Strip */}
      <div className="px-5 py-3 bg-[#FFFFFF] border-b border-[#E2E2E8] shrink-0">
        <h1 className="text-[15px] font-semibold text-[#1A1A1A] leading-tight">
          {screenText.title}
        </h1>
        <p className="text-xs text-[#555562] mt-0.5">{screenText.subtitle}</p>
      </div>

      {/* Simulation disclaimer strip */}
      {screen === 'operationSim' && (
        <div className="mx-4 mt-3 px-3.5 py-2 bg-[#FEF8E7] border border-[#E6B84C] rounded-[3px] flex items-center gap-2 text-xs text-[#5C3D00] shrink-0">
          <ShieldAlert className="w-4 h-4 text-[#A16207] shrink-0" />
          <span className="font-medium">{t.common.simulationBanner}</span>
        </div>
      )}

      {/* Main workspace scroll container */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
        <div
          className="grid grid-cols-1 gap-4 lg:gap-0 lg:[grid-template-columns:var(--colunas)]"
          style={{ '--colunas': colunas(divisao, larguraPadrao) } as React.CSSProperties}
        >
          {/* LEFT PANEL: Croqui + Context + Entradas */}
          <div
            className={`flex flex-col gap-3 min-w-0 ${divisao.oculto === 'esq' ? 'lg:hidden' : ''}`}
          >
            {showCroqui && (
              <section ref={painelCroqui} className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-2.5 sm:p-3">
                <div className="flex flex-col gap-1.5 mb-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-[11px] font-semibold text-[#555562]">
                      {screenText.croquiTitle}
                    </div>
                    <button
                      type="button"
                      onClick={() => setCroquiExpanded(true)}
                      className="h-6 px-2 text-[10px] font-semibold bg-[#F6F6F8] hover:bg-[#ECECF2] text-[#1A1A1A] border border-[#D4D4DC] rounded-[2px] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Maximize2 className="w-3 h-3 text-[#2E7D32]" />
                      <span>{t.extras.croquiViews.expand}</span>
                    </button>
                  </div>

                  {(screen === 'calibration' ||
                    screen === 'speedCapacity' ||
                    screen === 'nozzles' ||
                    screen === 'droneSprayer') && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(screen === 'calibration' ||
                        screen === 'speedCapacity' ||
                        screen === 'nozzles') && (
                        <div
                          className="flex flex-wrap items-center gap-1"
                          role="group"
                          aria-label={t.context.equipmentTypeLabel}
                        >
                          {(['selfPropelled', 'mountedTractor'] as const).map(
                            (eqId) => (
                              <button
                                key={eqId}
                                type="button"
                                onClick={() =>
                                  onChangeInput(
                                    'sprayerEquipment',
                                    eqId as SprayerEquipmentType
                                  )
                                }
                                className={`h-6 px-2 text-[10px] font-semibold rounded-[2px] border whitespace-nowrap cursor-pointer ${
                                  inputs.sprayerEquipment === eqId
                                    ? 'bg-[#2E7D32] text-[#FFFFFF] border-[#2E7D32]'
                                    : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#ECECF2]'
                                }`}
                              >
                                {t.context.equipmentTypes[eqId]}
                              </button>
                            )
                          )}
                        </div>
                      )}

                      {screen === 'calibration' && (
                        <div
                          className="flex flex-wrap items-center gap-1"
                          role="group"
                          aria-label={t.extras.croquiViews.front}
                        >
                          {(['front', 'side', 'top', 'iso', 'rear'] as const).map(
                            (viewId) => (
                              <button
                                key={viewId}
                                type="button"
                                onClick={() => {
                                  setCroquiIllustration(false);
                                  setCalView(viewId);
                                }}
                                className={`h-6 px-2 text-[10px] font-semibold rounded-[2px] border whitespace-nowrap cursor-pointer ${
                                  !croquiIllustration && calView === viewId
                                    ? 'bg-[#2E7D32] text-[#FFFFFF] border-[#2E7D32]'
                                    : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#ECECF2]'
                                }`}
                              >
                                {t.extras.croquiViews[viewId]}
                              </button>
                            )
                          )}
                          <button
                            type="button"
                            onClick={() => setCroquiIllustration(true)}
                            className={`h-6 px-2 text-[10px] font-semibold rounded-[2px] border whitespace-nowrap cursor-pointer ${
                              croquiIllustration
                                ? 'bg-[#2E7D32] text-[#FFFFFF] border-[#2E7D32]'
                                : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#ECECF2]'
                            }`}
                          >
                            {t.extras.croquiViews.illustration}
                          </button>
                        </div>
                      )}

                      {screen === 'droneSprayer' && (
                        <div
                          className="flex flex-wrap items-center gap-1"
                          role="group"
                          aria-label={t.extras.croquiViews.front}
                        >
                          {(['front', 'side', 'top', 'iso'] as const).map(
                            (viewId) => (
                              <button
                                key={viewId}
                                type="button"
                                onClick={() => {
                                  setCroquiIllustration(false);
                                  setCalView(viewId);
                                }}
                                className={`h-6 px-2 text-[10px] font-semibold rounded-[2px] border whitespace-nowrap cursor-pointer ${
                                  !croquiIllustration && calView === viewId
                                    ? 'bg-[#2E7D32] text-[#FFFFFF] border-[#2E7D32]'
                                    : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#ECECF2]'
                                }`}
                              >
                                {t.extras.croquiViews[viewId]}
                              </button>
                            )
                          )}
                          <button
                            type="button"
                            onClick={() => setCroquiIllustration(true)}
                            className={`h-6 px-2 text-[10px] font-semibold rounded-[2px] border whitespace-nowrap cursor-pointer ${
                              croquiIllustration
                                ? 'bg-[#2E7D32] text-[#FFFFFF] border-[#2E7D32]'
                                : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#ECECF2]'
                            }`}
                          >
                            {t.extras.croquiViews.illustration}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex justify-between gap-2 mb-1.5">
                  {botoesMovimento ?? <span />}
                  <ComoLer id="croqui" lang={lang} />
                </div>

                {emMovimento && !soIlustra && <div className="mb-1.5">{opcoesMovimento}</div>}
                {croquiIllustration &&
                (screen === 'calibration' || screen === 'droneSprayer') ? (
                  <div className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[2px] p-2.5">
                    <img
                      src={
                        imagemEquipamento(screen === 'droneSprayer', inputs.sprayerEquipment)
                      }
                      alt={
                        screen === 'droneSprayer'
                          ? 'Drone pulverizador agrícola'
                          : t.context.equipmentTypes[inputs.sprayerEquipment]
                      }
                      className="w-full h-auto max-h-[210px] object-contain mx-auto block"
                    />
                    <div className="mt-1.5 text-[10px] text-[#555562] text-center">
                      {t.extras.croquiViews.perspectiveNote}
                    </div>
                  </div>
                ) : (
                  <CroquiSvg
                    screen={screen}
                    lang={lang}
                    activeField={activeFieldNum}
                    fanAngle={inputs.fanAngle}
                    nozzleIsoCode={inputs.nozzleIsoCode}
                    calView={calView}
                    dimensions={croquiDimensions}
                    emMovimento={emMovimento}
                    pausado={pausado}
                    ritmo={ritmo}
                  />
                )}

              </section>
            )}

            {/* INPUTS CARD */}
            <section className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3.5 flex flex-col">
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#E2E2E8]">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]">
                  {t.common.inputsHeader}
                </h2>
                <span className="text-[11px] text-[#6E6E7A]">
                  {lang === 'pt'
                    ? 'Sep. decimal: apenas vírgula (,)'
                    : 'Decimal sep.: dot only (.)'}
                </span>
              </div>

              {/* CALIBRATION 4 SUB-TABS */}
              {screen === 'calibration' && (
                <div className="mb-3 pb-2.5 border-b border-[#E2E2E8] flex items-center gap-1 flex-wrap">
                  {(
                    [
                      ['regular', t.extras.calibrationTabs.regular],
                      ['speed', t.extras.calibrationTabs.speed],
                      ['collection', t.extras.calibrationTabs.collection],
                      ['height', t.extras.calibrationTabs.height],
                    ] as const
                  ).map(([tid, tlabel]) => (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => setCalTab(tid)}
                      className={`h-7 px-2 text-[11px] font-semibold rounded-[2px] border cursor-pointer ${
                        calTab === tid
                          ? 'bg-[#2F7D32] text-[#FFFFFF] border-[#2F7D32]'
                          : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC]'
                      }`}
                    >
                      {tlabel}
                    </button>
                  ))}
                </div>
              )}

              {/* Calibration sub-tab panels */}
              {screen === 'calibration' && calTab === 'speed' && (
                <SpeedStopwatchPanel
                  lang={lang}
                  inputs={inputs}
                  speedResult={results.speedCapacity}
                  errors={errors}
                  onChangeInput={onChangeInput}
                  onOpenFonte={onOpenFonte}
                />
              )}
              {screen === 'calibration' && calTab === 'collection' && (
                <CollectionTimerPanel
                  lang={lang}
                  inputs={inputs}
                  calibrationResult={results.calibration}
                  onChangeInput={onChangeInput}
                  onChangeCollectedVolumes={onChangeCollectedVolumes}
                  onOpenFonte={onOpenFonte}
                />
              )}
              {screen === 'calibration' && calTab === 'height' && (
                <BoomHeightPanel
                  lang={lang}
                  inputs={inputs}
                  calibrationResult={results.calibration}
                  onChangeInput={onChangeInput}
                  onToggleDirected={(val) => onChangeBoolean('directedMode', val)}
                  onOpenFonte={onOpenFonte}
                />
              )}

              {/* NOZZLE SELECTION BLOCK ON BICOS */}
              {screen === 'nozzles' && (
                <div className="mb-3 pb-3 border-b border-[#E2E2E8] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#1A1A1A]">
                      {t.nozzleSelector.sectionTitle}
                    </span>
                    <span className="text-[10px] text-[#6E6E7A]">
                      {t.nozzleSelector.autoFillHint}
                    </span>
                  </div>

                  <div className="campos">
                    <div>
                      <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                        {t.nozzleSelector.nozzleTypeLabel}{aj('nozzleType')}
                      </label>
                      <select
                        data-ajuda-de="nozzleType"
value={inputs.nozzleType}
                        onChange={(e) =>
                          onChangeInput('nozzleType', e.target.value as NozzleType)
                        }
                        className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      >
                        {NOZZLE_TYPE_ORDER.map((nt) => (
                          <option key={nt} value={nt}>
                            {t.nozzleSelector.types[nt]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                        {t.nozzleSelector.fanAngleLabel}{aj('fanAngle')}
                      </label>
                      <select
                        data-ajuda-de="fanAngle"
value={inputs.fanAngle}
                        onChange={(e) =>
                          onChangeInput('fanAngle', e.target.value as FanAngle)
                        }
                        className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      >
                        {FAN_ANGLE_ORDER.map((ang) => (
                          <option key={ang} value={ang}>
                            {t.nozzleSelector.angles[ang]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                        {t.nozzleSelector.isoCodeLabel}{aj('nozzleIsoCode')}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <svg
                          className="w-5 h-7 shrink-0"
                          viewBox="0 0 20 28"
                          aria-hidden="true"
                        >
                          <rect
                            x="0.5"
                            y="0.5"
                            width="19"
                            height="27"
                            rx="2"
                            fill={
                              inputs.nozzleIsoCode === 'custom'
                                ? '#F4F4F5'
                                : ISO_NOZZLE_PRESETS[inputs.nozzleIsoCode].colorHex
                            }
                            stroke="#A1A1AA"
                          />
                        </svg>
                        <select
                          data-ajuda-de="nozzleIsoCode"
value={inputs.nozzleIsoCode}
                          onChange={(e) =>
                            onChangeIsoNozzle(e.target.value as NozzleIsoCode)
                          }
                          className="flex-1 min-w-0 h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                        >
                          {ISO_NOZZLE_ORDER.map((code) => (
                            <option key={code} value={code}>
                              {t.nozzleSelector.isoColors[code]}
                            </option>
                          ))}
                          <option value="custom">
                            {t.nozzleSelector.isoCustomOption}
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                        {t.nozzleSelector.filterMeshLabel}{aj('filterMesh')}
                      </label>
                      <select
                        data-ajuda-de="filterMesh"
value={inputs.filterMesh}
                        onChange={(e) =>
                          onChangeInput('filterMesh', e.target.value as FilterMesh)
                        }
                        className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      >
                        {FILTER_MESH_ORDER.map((m) => (
                          <option key={m} value={m}>
                            {t.nozzleSelector.meshes[m]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Standard Numbered Fields (rendered on Regular calibration + other screens) */}
              {(screen !== 'calibration' || calTab === 'regular') && (
                <div className="campos-num">
                  {fields.map((field) => {
                    const val = String(inputs[field.key] ?? '');
                    const err = errors[field.key];
                    const hasError = Boolean(err);
                    const parsedVal = parseStrictNumber(val, lang, {
                      allowNegative: FIELD_SPECS[field.key].allowNegative,
                    });

                    return (
                      <div key={field.key}>
                        <div className="rotulo-num">
                          <label
                            htmlFor={`input-${field.key}`}
                            className="flex items-center gap-1.5 text-[11px] font-medium text-[#1A1A1A] min-w-0"
                          >
                            <span
                              className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 border ${
                                activeFieldNum === field.num
                                  ? 'bg-[#2F7D32] text-[#FFFFFF] border-[#2F7D32]'
                                  : 'bg-[#EDF5ED] text-[#2F7D32] border-[#B8D8B9]'
                              }`}
                            >
                              {field.num}
                            </span>
                            <span className="break-words">{field.label}</span>{aj(field.key)}
                          </label>

                          {field.syncHint && (
                            <button
                              type="button"
                              onClick={() =>
                                onChangeInput(field.key, field.syncHint!.value)
                              }
                              className="text-[11px] text-[#2F7D32] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                            >
                              <Link2 className="w-3 h-3" />
                              <span>{field.syncHint.label}</span>
                            </button>
                          )}
                        </div>

                        <div className="caixa-num">
                          <input
                            id={`input-${field.key}`}
                            type="text"
                            inputMode="decimal"
                            value={val}
                            placeholder={field.placeholder}
                            onFocus={() => setActiveFieldNum(field.num)}
                            onBlur={() => setActiveFieldNum(null)}
                            onChange={(e) => onChangeInput(field.key, e.target.value)}
                            aria-invalid={hasError}
                            className={`flex-1 min-w-0 h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border rounded-[2px] outline-none transition-colors ${
                              hasError
                                ? 'border-[#C62828] bg-[#FFF8F8] text-[#B71C1C]'
                                : 'border-[#D4D4DC] focus:border-[#2F7D32] text-[#1A1A1A]'
                            }`}
                          />

                          {field.unitToggle ? (
                            <select
                              data-ajuda-de="productDose"
value={inputs.productDoseUnit}
                              onChange={(e) =>
                                onChangeProductUnit(
                                  e.target.value as ProductDoseUnit
                                )
                              }
                              className="h-8 px-2 text-[11px] font-semibold bg-[#F6F6F8] border border-[#D4D4DC] rounded-[2px] text-[#1A1A1A]"
                            >
                              {DOSE_UNITS.map((u) => (
                                <option key={u} value={u}>
                                  {u}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="w-12 text-xs font-medium text-[#555562] shrink-0">
                              {field.unit}
                            </span>
                          )}
                        </div>

                        {field.pressureHelper && parsedVal.ok && (
                          <div className="text-[10px] text-[#555562] tabular-nums">
                            {f(barToPsi(parsedVal.value), 1)} psi ·{' '}
                            {f(barToKpa(parsedVal.value), 0)} kPa
                          </div>
                        )}
                        {field.windHelper && parsedVal.ok && (
                          <div className="text-[10px] text-[#555562] tabular-nums">
                            = {f(kmhToMs(parsedVal.value), 2)} m/s
                          </div>
                        )}

                        {err && (
                          <div className="text-[11px] text-[#B71C1C] font-medium">
                            {err.message}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* EXTRA INPUTS FOR DILUTION: Usable Tank % + Multi-Product 1..8 */}
              {screen === 'dilutionTank' && (
                <div className="mt-3 pt-3 border-t border-[#E2E2E8] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-medium text-[#3F3F46]">
                      {lang === 'pt'
                        ? 'Volume útil do tanque (50-100%)'
                        : 'Usable tank volume (50-100%)'}{aj('usableTankPct')}
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        data-ajuda-de="usableTankPct"
value={inputs.usableTankPct}
                        onChange={(e) =>
                          onChangeInput('usableTankPct', e.target.value)
                        }
                        className="w-16 h-7 px-2 text-xs text-right tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      />
                      <span className="text-xs text-[#555562]">%</span>
                    </div>
                  </div>

                  {/* Multi-product rows (1..8) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[#1A1A1A]">
                        {lang === 'pt'
                          ? `Produtos na calda (${inputs.caldaProdutos.length}/8)`
                          : `Tank-mix products (${inputs.caldaProdutos.length}/8)`}
                      </span>
                      <button
                        type="button"
                        disabled={inputs.caldaProdutos.length >= 8}
                        onClick={() =>
                          onChangeCaldaProdutos([
                            ...inputs.caldaProdutos,
                            {
                              id: `p${Date.now()}`,
                              nome: `${lang === 'pt' ? 'Produto' : 'Product'} ${inputs.caldaProdutos.length + 1}`,
                              dose: '',
                              unit: 'L/ha',
                              formulacao: '',
                            },
                          ])
                        }
                        className="h-6 px-2 bg-[#FFFFFF] border border-[#B8D8B9] text-[#2F7D32] text-[10px] font-semibold rounded-[2px] flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{lang === 'pt' ? 'Adicionar' : 'Add'}</span>
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-3 text-[10px] font-medium text-[#555562]">
                        <span>
                          {lang === 'pt' ? 'Nome' : 'Name'}
                          {aj('caldaProdutoNome')}
                        </span>
                        <span>
                          {lang === 'pt' ? 'Dose e unidade' : 'Dose and unit'}
                          {aj('caldaProdutoDose')}
                        </span>
                      </div>
                      {inputs.caldaProdutos.map((prod, idx) => (
                        <div
                          key={prod.id}
                          className="grid grid-cols-12 gap-1 items-center text-[11px]"
                        >
                          <input
                            type="text"
                            data-ajuda-de="caldaProdutoNome"
value={prod.nome}
                            placeholder={lang === 'pt' ? 'Nome' : 'Name'}
                            onChange={(e) => {
                              const next = [...inputs.caldaProdutos];
                              next[idx] = { ...prod, nome: e.target.value };
                              onChangeCaldaProdutos(next);
                            }}
                            className="col-span-5 h-7 px-1.5 bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                          />
                          <input
                            type="text"
                            inputMode="decimal"
                            disabled={idx === 0}
                            data-ajuda-de="caldaProdutoDose"
value={idx === 0 ? inputs.productDose : prod.dose}
                            placeholder="Dose"
                            onChange={(e) => {
                              const next = [...inputs.caldaProdutos];
                              next[idx] = { ...prod, dose: e.target.value };
                              onChangeCaldaProdutos(next);
                            }}
                            className="col-span-3 h-7 px-1.5 tabular-nums bg-[#FFFFFF] disabled:bg-[#F6F6F8] border border-[#D4D4DC] rounded-[2px]"
                          />
                          <select
                            disabled={idx === 0}
                            data-ajuda-de="caldaProdutoDose"
value={idx === 0 ? inputs.productDoseUnit : prod.unit}
                            onChange={(e) => {
                              const next = [...inputs.caldaProdutos];
                              next[idx] = {
                                ...prod,
                                unit: e.target.value as ProductDoseUnit,
                              };
                              onChangeCaldaProdutos(next);
                            }}
                            className="col-span-3 h-7 px-1 bg-[#FFFFFF] disabled:bg-[#F6F6F8] border border-[#D4D4DC] rounded-[2px]"
                          >
                            {DOSE_UNITS.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              onChangeCaldaProdutos(
                                inputs.caldaProdutos.filter((_, i) => i !== idx)
                              )
                            }
                            className="col-span-1 flex justify-center text-[#555562] hover:text-[#B91C1C] disabled:opacity-25 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* EXTRA INPUTS FOR WEATHER (Section 8) */}
              {screen === 'weatherDeltaT' && (
                <div className="mt-3 pt-3 border-t border-[#E2E2E8] space-y-2.5 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                        {lang === 'pt' ? 'Direção vento' : 'Wind dir.'}{aj('windDirection')}
                      </label>
                      <select
                        data-ajuda-de="windDirection"
value={inputs.windDirection}
                        onChange={(e) =>
                          onChangeInput('windDirection', e.target.value)
                        }
                        className="w-full h-7 px-1.5 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      >
                        {WIND_DIRS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                        {lang === 'pt' ? 'Período do dia' : 'Time of day'}{aj('dayPeriod')}
                      </label>
                      <select
                        data-ajuda-de="dayPeriod"
value={inputs.dayPeriod}
                        onChange={(e) =>
                          onChangeInput('dayPeriod', e.target.value as PeriodoDia)
                        }
                        className="w-full h-7 px-1.5 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      >
                        <option value="madrugada">{lang === 'pt' ? 'Madrugada' : 'Pre-dawn'}</option>
                        <option value="manha">{lang === 'pt' ? 'Manhã' : 'Morning'}</option>
                        <option value="tarde">{lang === 'pt' ? 'Tarde' : 'Afternoon'}</option>
                        <option value="noite">{lang === 'pt' ? 'Noite' : 'Night'}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                        {lang === 'pt' ? 'Chuva prev. (h, opc.)' : 'Rain ETA (h, opt.)'}{aj('rainForecastHours')}
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        data-ajuda-de="rainForecastHours"
value={inputs.rainForecastHours}
                        placeholder="-"
                        onChange={(e) =>
                          onChangeInput('rainForecastHours', e.target.value)
                        }
                        className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                        {lang === 'pt' ? 'Carência chuva bula (h)' : 'Label rain-free (h)'}{aj('rainFreeLabelHours')}
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        data-ajuda-de="rainFreeLabelHours"
value={inputs.rainFreeLabelHours}
                        placeholder="-"
                        onChange={(e) =>
                          onChangeInput('rainFreeLabelHours', e.target.value)
                        }
                        className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-wrap text-[11px]">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={inputs.windTowardSensitiveArea}
                        onChange={(e) =>
                          onChangeBoolean(
                            'windTowardSensitiveArea',
                            e.target.checked
                          )
                        }
                        className="accent-[#2F7D32]"
                      />
                      <span>
                        {lang === 'pt'
                          ? 'Vento p/ área sensível'
                          : 'Wind toward sensitive area'}
                      </span>
{aj('windTowardSensitiveArea')}
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={inputs.clearSky}
                        onChange={(e) =>
                          onChangeBoolean('clearSky', e.target.checked)
                        }
                        className="accent-[#2F7D32]"
                      />
                      <span>{lang === 'pt' ? 'Céu limpo' : 'Clear sky'}</span>{aj('clearSky')}
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={inputs.hasAirInductionNozzle}
                        onChange={(e) =>
                          onChangeBoolean(
                            'hasAirInductionNozzle',
                            e.target.checked
                          )
                        }
                        className="accent-[#2F7D32]"
                      />
                      <span>
                        {lang === 'pt' ? 'Ponta c/ indução de ar' : 'Air-induction tip'}
                      </span>
{aj('hasAirInductionNozzle')}
                    </label>
                  </div>

                  <fieldset className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <legend className="text-[11px] text-[#555562] mb-1">
                      {lang === 'pt'
                        ? 'Limites da bula (opcionais, copie da bula). Vale o mais restritivo entre a bula e Configurações.'
                        : 'Label limits (optional, copy from the label). The most restrictive of label and Settings applies.'}
                    </legend>
                    {CAMPOS_LIMITE_BULA.map((c) => (
                      <div key={c.campo}>
                        <label htmlFor={`clima-${c.campo}`} className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                          {c[lang]} ({c.unidade}){aj(c.campo)}
                        </label>
                        <input
                          id={`clima-${c.campo}`}
                          type="text"
                          inputMode="decimal"
                          data-ajuda-de={c.campo}
                          value={inputs[c.campo]}
                          placeholder="-"
                          onChange={(e) => onChangeInput(c.campo, e.target.value)}
                          className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                        />
                      </div>
                    ))}
                  </fieldset>
                </div>
              )}

              {/* EXTRA INPUTS FOR OPERATION SIM: Nozzle Overlap Profile */}
              {screen === 'operationSim' && (
                <div className="mt-3 pt-3 border-t border-[#E2E2E8]">
                  <label
                    htmlFor="sim-nozzle-profile"
                    className="block text-[11px] font-medium text-[#3F3F46] mb-1"
                  >
                    {t.extras.simHeatmap.profileLabel}{aj('simNozzleProfile')}
                  </label>
                  <select
                    id="sim-nozzle-profile"
                    value={inputs.simNozzleProfile}
                    onChange={(e) =>
                      onChangeInput(
                        'simNozzleProfile',
                        e.target.value as SimNozzleProfile
                      )
                    }
                    className="w-full h-8 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none text-[#1A1A1A]"
                  >
                    {(['trapezoidal', 'triangular', 'uniforme'] as const).map(
                      (prof) => (
                        <option key={prof} value={prof}>
                          {t.extras.simHeatmap.profiles[prof]}
                        </option>
                      )
                    )}
                  </select>
                  <details className="mt-3">
                    <summary className="text-[11px] font-semibold text-[#2F7D32] cursor-pointer">
                      {lang === 'pt' ? 'Ferramentas extras: PWM, custo do erro de taxa, transecto' : 'Extra tools: PWM, rate error cost, transect'}
                    </summary>
                    <FerramentasProPanel lang={lang} />
                  </details>
                  <details className="mt-3">
                    <summary className="text-[11px] font-semibold text-[#2F7D32] cursor-pointer">
                      {lang === 'pt' ? 'Registro da operação' : 'Operation log'}
                    </summary>
                    <RegistroOperacaoPanel lang={lang} inputs={inputs} limiares={limiares} onChangeInput={onChangeInput} deltaT={results.weatherDeltaT.valid ? results.weatherDeltaT.deltaT : null} />
                  </details>
                </div>
              )}

              {/* DROPLET UNIFORMITY DEDICATED INPUTS (up to 60 cards + estrato + control card) */}
              {screen === 'dropletUniformity' && (
                <div className="space-y-3">
                  <div className="campos">
                    <div>
                      <label className="block text-[11px] font-medium text-[#1A1A1A] mb-1">
                        1. {t.uniformityInputs.paperTypeLabel}{aj('paperType')}
                      </label>
                      <select
                        data-ajuda-de="paperType"
value={inputs.paperType}
                        onChange={(e) =>
                          onChangeInput('paperType', e.target.value as PaperType)
                        }
                        className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      >
                        {PAPER_TYPE_ORDER.map((pt) => (
                          <option key={pt} value={pt}>
                            {t.uniformityInputs.paperTypes[pt]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[#1A1A1A] mb-1">
                        {t.extras.contextExtra.productTypeLabel}{aj('tipoProduto')}
                      </label>
                      <select
                        data-ajuda-de="tipoProduto"
value={inputs.tipoProduto}
                        onChange={(e) =>
                          onChangeInput(
                            'tipoProduto',
                            e.target.value as TipoProdutoAplicacao
                          )
                        }
                        className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      >
                        {TIPOS_PRODUTO.map((tp) => (
                          <option key={tp.id} value={tp.id}>
                            {lang === 'pt' ? tp.labelPt : tp.labelEn}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {inputs.paperType === 'other' && (
                    <input
                      type="text"
                      data-ajuda-de="paperType"
value={inputs.customPaperType}
                      placeholder={t.uniformityInputs.customPaperPlaceholder}
                      onChange={(e) =>
                        onChangeInput('customPaperType', e.target.value)
                      }
                      className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                    />
                  )}

                  <p className="text-[10px] text-[#6E6E7A]">{t.uniformityInputs.userMeasuredNotice}</p>
                  <PaperPhotoReader lang={lang} limiares={limiares} samples={inputs.dropletSamples} onChangeSample={onChangeSample} />

                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold text-[#1A1A1A]">
                        {t.uniformityInputs.samplesTitle} (
                        {inputs.dropletSamples.length}/60)
                      </div>
                      <div className="text-[10px] text-[#6E6E7A]">
                        {lang === 'pt'
                          ? 'Mín. 3 p/ CV (F16) · Máx. 60 cartões'
                          : 'Min 3 for CV (F16) · Max 60 cards'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onAddSample}
                      disabled={inputs.dropletSamples.length >= 60}
                      className="h-7 px-2.5 bg-[#FFFFFF] hover:bg-[#F6F6F8] disabled:opacity-45 text-[#2F7D32] border border-[#B8D8B9] text-[11px] font-semibold rounded-[2px] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.uniformityInputs.addSampleBtn}</span>
                    </button>
                  </div>

                  <div className="border border-[#E2E2E8] rounded-[2px] overflow-x-auto max-h-80 overflow-y-auto">
                    <table className="w-full min-w-[440px] border-collapse text-[11px]">
                      <thead className="sticky top-0 bg-[#F6F6F8] border-b border-[#E2E2E8] text-[#555562]">
                        <tr>
                          <th className="py-1 px-1 text-center w-6">#</th>
                          <th className="py-1 px-1 text-left min-w-[95px]">
                            {t.uniformityInputs.colPosition}{aj('amostraPosicao')}
                          </th>
                          <th className="py-1 px-1 text-left">
                            {lang === 'pt' ? 'Estrato' : 'Stratum'}{aj('amostraEstrato')}
                          </th>
                          <th className="py-1 px-1 text-left w-14">
                            {t.uniformityInputs.colCount}{aj('amostraContagem')}
                          </th>
                          <th className="py-1 px-1 text-left w-14">cm²{aj('amostraArea')}</th>
                          <th className="py-1 px-1 text-left w-14">%{aj('amostraCobertura')}</th>
                          <th className="py-1 px-1 text-center" title="Controle">
                            Ctrl{aj('amostraControle')}
                          </th>
                          <th className="py-1 px-1 w-6" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E2E8]">
                        {inputs.dropletSamples.map((sample, idx) => {
                          const rowErr = sampleErrors[sample.id] ?? {};
                          return (
                            <tr key={sample.id} className="bg-[#FFFFFF]">
                              <td className="p-1 text-center font-semibold text-[#555562]">
                                {idx + 1}
                              </td>
                              <td className="p-1">
                                <input
                                  type="text"
                                  data-ajuda-de="amostraPosicao"
value={sample.position}
                                  placeholder={t.uniformityInputs.positionPlaceholder}
                                  onChange={(e) =>
                                    onChangeSample(
                                      sample.id,
                                      'position',
                                      e.target.value
                                    )
                                  }
                                  className="w-full h-6 px-1 text-[11px] bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                                />
                              </td>
                              <td className="p-1">
                                <select
                                  data-ajuda-de="amostraEstrato"
value={sample.estrato || 'na'}
                                  onChange={(e) =>
                                    onChangeSample(
                                      sample.id,
                                      'estrato',
                                      e.target.value as EstratoPapel
                                    )
                                  }
                                  className="h-6 px-1 text-[10px] bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                                >
                                  <option value="superior">Sup.</option>
                                  <option value="medio">Médio</option>
                                  <option value="inferior">Inf.</option>
                                  <option value="solo">Solo</option>
                                  <option value="na">N/A</option>
                                </select>
                              </td>
                              <td className="p-1">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  data-ajuda-de="amostraContagem"
value={sample.count}
                                  onChange={(e) =>
                                    onChangeSample(sample.id, 'count', e.target.value)
                                  }
                                  className={`w-full h-6 px-1 text-[11px] tabular-nums border rounded-[2px] ${
                                    rowErr.count
                                      ? 'border-[#C62828] bg-[#FFF8F8]'
                                      : 'border-[#D4D4DC]'
                                  }`}
                                />
                              </td>
                              <td className="p-1">
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  data-ajuda-de="amostraArea"
value={sample.areaCm2}
                                  onChange={(e) =>
                                    onChangeSample(
                                      sample.id,
                                      'areaCm2',
                                      e.target.value
                                    )
                                  }
                                  className={`w-full h-6 px-1 text-[11px] tabular-nums border rounded-[2px] ${
                                    rowErr.areaCm2
                                      ? 'border-[#C62828] bg-[#FFF8F8]'
                                      : 'border-[#D4D4DC]'
                                  }`}
                                />
                              </td>
                              <td className="p-1">
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  data-ajuda-de="amostraCobertura"
value={sample.coveragePct}
                                  onChange={(e) =>
                                    onChangeSample(
                                      sample.id,
                                      'coveragePct',
                                      e.target.value
                                    )
                                  }
                                  className={`w-full h-6 px-1 text-[11px] tabular-nums border rounded-[2px] ${
                                    rowErr.coveragePct
                                      ? 'border-[#C62828] bg-[#FFF8F8]'
                                      : 'border-[#D4D4DC]'
                                  }`}
                                />
                              </td>
                              <td className="p-1 text-center">
                                <input
                                  type="checkbox"
                                  data-ajuda-de="amostraControle"
checked={Boolean(sample.isControlCard)}
                                  onChange={(e) =>
                                    onChangeSample(
                                      sample.id,
                                      'isControlCard',
                                      e.target.checked
                                    )
                                  }
                                  className="accent-[#2F7D32]"
                                />
                              </td>
                              <td className="p-1 text-center">
                                <button
                                  type="button"
                                  onClick={() => onRemoveSample(sample.id)}
                                  disabled={inputs.dropletSamples.length <= 1}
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

                  {/* Optional targets */}
                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#E2E2E8]">
                    <div>
                      <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                        {t.uniformityInputs.targetDensityLabel}{aj('uniformityTargetDensity')}
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        data-ajuda-de="uniformityTargetDensity"
value={inputs.uniformityTargetDensity}
                        placeholder="-"
                        onChange={(e) =>
                          onChangeInput('uniformityTargetDensity', e.target.value)
                        }
                        className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-[#3F3F46] mb-1">
                        {t.uniformityInputs.targetCoverageLabel}{aj('uniformityTargetCoverage')}
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        data-ajuda-de="uniformityTargetCoverage"
value={inputs.uniformityTargetCoverage}
                        placeholder="-"
                        onChange={(e) =>
                          onChangeInput('uniformityTargetCoverage', e.target.value)
                        }
                        className="w-full h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div
                className={`mt-4 pt-3 border-t border-[#E2E2E8] flex items-center gap-2.5`}
              >
                <button
                  type="button"
                  onClick={onExampleClick}
                  className="h-8 px-3.5 bg-[#FFFFFF] hover:bg-[#F6F6F8] text-[#1A1A1A] border border-[#D4D4DC] text-xs font-medium rounded-[3px] flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#555562]" />
                  <span>{t.common.exampleBtn}</span>
                </button>
              </div>
            </section>

            {/* SHARED CONTEXT PANEL (Calibração & Bicos — Section 3.1 complete) */}
            {(screen === 'calibration' || screen === 'nozzles') && (
              <section className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3">
                <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-[#E2E2E8]">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[#1A1A1A]">
                    {t.context.panelTitle}
                  </h2>
                  <KnowledgeTag
                    kind="padrao"
                    lang={lang}
                    fonteId="F-EMB477"
                    onOpenFonte={onOpenFonte}
                  />
                </div>

                <h3 className="text-[11px] font-semibold text-[#2F7D32] mb-1.5">{t.context.groupCrop}</h3>
                <div className="campos text-xs">
                  <div>
                    <label
                      htmlFor="ctx-cropType"
                      className="block text-[11px] font-medium text-[#3F3F46] mb-1"
                    >
                      {t.context.cropLabel}{aj('cropType')}
                    </label>
                    <select
                      id="ctx-cropType"
                      value={inputs.cropType}
                      onChange={(e) => onChangeCrop(e.target.value as CropType)}
                      className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none text-[#1A1A1A]"
                    >
                      {CROP_ORDER.map((c) => (
                        <option key={c} value={c}>
                          {t.context.crops[c]}
                        </option>
                      ))}
                    </select>
                  </div>
                  {inputs.cropType === 'other' && (
                    <div>
                      <label
                        htmlFor="ctx-customCrop"
                        className="block text-[11px] font-medium text-[#3F3F46] mb-1"
                      >
                        {t.context.customCropLabel}{aj('customCrop')}
                      </label>
                      <input
                        id="ctx-customCrop"
                        type="text"
                        value={inputs.customCrop}
                        placeholder={t.context.customCropPlaceholder}
                        onChange={(e) => onChangeInput('customCrop', e.target.value)}
                        className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none text-[#1A1A1A]"
                      />
                    </div>
                  )}
                  <div>
                    <label
                      htmlFor="ctx-alvo"
                      className="block text-[11px] font-medium text-[#3F3F46] mb-1"
                    >
                      {t.extras.contextExtra.targetLabel}{aj('alvo')}
                    </label>
                    <select
                      id="ctx-alvo"
                      value={inputs.alvo}
                      onChange={(e) => onChangeInput('alvo', e.target.value)}
                      className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none text-[#1A1A1A]"
                    >
                      {ALVOS_APLICACAO.map((a) => (
                        <option key={a.id} value={a.id}>
                          {lang === 'pt' ? a.labelPt : a.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="ctx-cropRowSpacing"
                      className="flex items-center justify-between gap-1 text-[11px] font-medium text-[#3F3F46] mb-1"
                    >
                      <span className="break-words">{t.context.cropRowSpacingLabel}</span>{aj('cropRowSpacing')}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="ctx-cropRowSpacing"
                        type="text"
                        inputMode="decimal"
                        value={inputs.cropRowSpacing}
                        onChange={(e) =>
                          onChangeInput('cropRowSpacing', e.target.value)
                        }
                        className={`flex-1 min-w-0 h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border rounded-[2px] outline-none ${
                          errors.cropRowSpacing
                            ? 'border-[#C62828] bg-[#FFF8F8] text-[#B71C1C]'
                            : 'border-[#D4D4DC] focus:border-[#2F7D32] text-[#1A1A1A]'
                        }`}
                      />
                      <span className="text-[11px] text-[#555562] shrink-0">m</span>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="ctx-boomHeight"
                      className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words"
                    >
                      {t.context.boomHeightLabel}{aj('boomHeight')}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="ctx-boomHeight"
                        type="text"
                        inputMode="decimal"
                        value={inputs.boomHeight}
                        onChange={(e) => onChangeInput('boomHeight', e.target.value)}
                        className={`flex-1 min-w-0 h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border rounded-[2px] outline-none ${
                          errors.boomHeight
                            ? 'border-[#C62828] bg-[#FFF8F8] text-[#B71C1C]'
                            : 'border-[#D4D4DC] focus:border-[#2F7D32] text-[#1A1A1A]'
                        }`}
                      />
                      <span className="text-[11px] text-[#555562] shrink-0">m</span>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="ctx-plantHeight"
                      className="flex items-center justify-between gap-1 text-[11px] font-medium text-[#3F3F46] mb-1"
                    >
                      <span className="break-words">{t.context.plantHeightLabel}</span>{aj('plantHeight')}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="ctx-plantHeight"
                        type="text"
                        inputMode="decimal"
                        value={inputs.plantHeight}
                        onChange={(e) => onChangeInput('plantHeight', e.target.value)}
                        className={`flex-1 min-w-0 h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border rounded-[2px] outline-none ${
                          errors.plantHeight
                            ? 'border-[#C62828] bg-[#FFF8F8] text-[#B71C1C]'
                            : 'border-[#D4D4DC] focus:border-[#2F7D32] text-[#1A1A1A]'
                        }`}
                      />
                      <span className="text-[11px] text-[#555562] shrink-0">m</span>
                    </div>
                  </div>
                  <div className="campo-largo">
                    <label
                      htmlFor="ctx-tipoProduto"
                      className="block text-[11px] font-medium text-[#3F3F46] mb-1"
                    >
                      {t.extras.contextExtra.productTypeLabel}{aj('tipoProduto')}
                    </label>
                    <select
                      id="ctx-tipoProduto"
                      data-ajuda-de="tipoProduto"
value={inputs.tipoProduto}
                      onChange={(e) =>
                        onChangeInput(
                          'tipoProduto',
                          e.target.value as TipoProdutoAplicacao
                        )
                      }
                      className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none text-[#1A1A1A]"
                    >
                      {TIPOS_PRODUTO.map((tp) => (
                        <option key={tp.id} value={tp.id}>
                          {lang === 'pt' ? tp.labelPt : tp.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <h3 className="text-[11px] font-semibold text-[#2F7D32] mt-3 pt-2.5 border-t border-[#E2E2E8] mb-1.5">{t.context.groupMachine}</h3>
                <div className="campos text-xs">
                  <div>
                    <label
                      htmlFor="ctx-equipmentType"
                      className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words"
                    >
                      {t.context.equipmentTypeLabel}{aj('sprayerEquipment')}
                    </label>
                    <select
                      id="ctx-equipmentType"
                      value={inputs.sprayerEquipment}
                      onChange={(e) =>
                        onChangeInput(
                          'sprayerEquipment',
                          e.target.value as SprayerEquipmentType
                        )
                      }
                      className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none text-[#1A1A1A]"
                    >
                      <option value="selfPropelled">
                        {t.context.equipmentTypes.selfPropelled}
                      </option>
                      <option value="mountedTractor">
                        {t.context.equipmentTypes.mountedTractor}
                      </option>
                    </select>
                  </div>
                  {screen === 'calibration' && (
                    <div>
                      <label
                        htmlFor="ctx-boomWidth"
                        className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words"
                      >
                        {t.inputs.boomWidth}{aj('boomWidth')}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="ctx-boomWidth"
                          type="text"
                          inputMode="decimal"
                          value={inputs.boomWidth}
                          onChange={(e) =>
                            onChangeInput('boomWidth', e.target.value)
                          }
                          className={`flex-1 min-w-0 h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border rounded-[2px] outline-none ${
                            errors.boomWidth
                              ? 'border-[#C62828] bg-[#FFF8F8] text-[#B71C1C]'
                              : 'border-[#D4D4DC] focus:border-[#2F7D32] text-[#1A1A1A]'
                          }`}
                        />
                        <span className="text-[11px] text-[#555562] shrink-0">
                          m
                        </span>
                      </div>
                    </div>
                  )}
                  <div>
                    <label htmlFor="ctx-tireSpec" className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words">
                      {t.context.tireSpecLabel}{aj('tireSpec')}
                    </label>
                    <SeletorPneu
                      id="ctx-tireSpec"
                      ajudaId="tireSpec"
                      rotulo={t.context.tireSpecLabel}
                      valor={inputs.tireSpec}
                      lang={lang}
                      onChange={(v) => onChangeInput('tireSpec', v)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ctx-tireWidth"
                      className="flex items-center justify-between gap-1 text-[11px] font-medium text-[#3F3F46] mb-1"
                    >
                      <span className="break-words">{t.context.tireWidthLabel}</span>{aj('tireWidth')}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="ctx-tireWidth"
                        type="text"
                        inputMode="decimal"
                        value={inputs.tireWidth}
                        onChange={(e) => onChangeInput('tireWidth', e.target.value)}
                        className={`flex-1 min-w-0 h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border rounded-[2px] outline-none ${
                          errors.tireWidth
                            ? 'border-[#C62828] bg-[#FFF8F8] text-[#B71C1C]'
                            : 'border-[#D4D4DC] focus:border-[#2F7D32] text-[#1A1A1A]'
                        }`}
                      />
                      <select
                        aria-label={t.context.tireWidthLabel}
                        data-ajuda-de="tireWidth"
value={inputs.tireWidthUnit}
                        onChange={(e) =>
                          onChangeInput(
                            'tireWidthUnit',
                            e.target.value as 'm' | 'cm'
                          )
                        }
                        className="h-7 px-1 text-[11px] bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px] text-[#1A1A1A]"
                      >
                        <option value="m">m</option>
                        <option value="cm">cm</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="ctx-trackWidth"
                      className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words"
                    >
                      {t.context.trackWidthLabel}{aj('trackWidth')}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="ctx-trackWidth"
                        type="text"
                        inputMode="decimal"
                        value={inputs.trackWidth}
                        onChange={(e) => onChangeInput('trackWidth', e.target.value)}
                        className={`flex-1 min-w-0 h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border rounded-[2px] outline-none ${
                          errors.trackWidth
                            ? 'border-[#C62828] bg-[#FFF8F8] text-[#B71C1C]'
                            : 'border-[#D4D4DC] focus:border-[#2F7D32] text-[#1A1A1A]'
                        }`}
                      />
                      <span className="text-[11px] text-[#555562] shrink-0">m</span>
                    </div>
                  </div>
                  {ehTrator && (
                    <>
                      <div>
                        <label htmlFor="ctx-frontTireSpec" className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words">
                          {t.context.frontTireSpecLabel}{aj('frontTireSpec')}
                        </label>
                        <SeletorPneu
                          id="ctx-frontTireSpec"
                          ajudaId="frontTireSpec"
                          rotulo={t.context.frontTireSpecLabel}
                          valor={inputs.frontTireSpec}
                          lang={lang}
                          onChange={(v) => onChangeInput('frontTireSpec', v)}
                        />
                      </div>
                      {(
                        [
                          ['frontTireWidth', t.context.frontTireWidthLabel, inputs.tireWidthUnit],
                          ['frontTrackWidth', t.context.frontTrackWidthLabel, 'm'],
                        ] as const
                      ).map(([campo, rotulo, unidade]) => (
                        <div key={campo}>
                          <label htmlFor={`ctx-${campo}`} className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words">
                            {rotulo}{aj(campo)}
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id={`ctx-${campo}`}
                              type="text"
                              inputMode="decimal"
                              data-ajuda-de={campo}
                              value={inputs[campo]}
                              onChange={(e) => onChangeInput(campo, e.target.value)}
                              className={`flex-1 min-w-0 h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border rounded-[2px] outline-none ${
                                errors[campo]
                                  ? 'border-[#C62828] bg-[#FFF8F8] text-[#B71C1C]'
                                  : 'border-[#D4D4DC] focus:border-[#2F7D32] text-[#1A1A1A]'
                              }`}
                            />
                            <span className="text-[11px] text-[#555562] shrink-0">{unidade}</span>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                  <div>
                    <label className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words">
                      {t.context.groundClearanceLabel}{aj('groundClearance')}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        inputMode="decimal"
                        data-ajuda-de="groundClearance"
value={inputs.groundClearance}
                        onChange={(e) =>
                          onChangeInput('groundClearance', e.target.value)
                        }
                        className="flex-1 min-w-0 h-7 px-2 text-xs tabular-nums bg-[#FFFFFF] border border-[#D4D4DC] rounded-[2px]"
                      />
                      <span className="text-[11px] text-[#555562] shrink-0">m</span>
                    </div>
                  </div>
                </div>
                <details className="mt-3 pt-2.5 border-t border-[#E2E2E8]">
                  <summary className="text-[11px] font-semibold text-[#2F7D32] cursor-pointer">{t.context.groupId}</summary>
                <div className="campos text-xs mt-1.5">
                    <div>
                      <label
                        htmlFor="ctx-fieldPlotId"
                        className="block text-[11px] font-medium text-[#3F3F46] mb-1"
                      >
                        {t.context.fieldPlotLabel}{aj('fieldPlotId')}
                      </label>
                      <input
                        id="ctx-fieldPlotId"
                        type="text"
                        value={inputs.fieldPlotId}
                        placeholder={t.context.fieldPlotPlaceholder}
                        onChange={(e) => onChangeInput('fieldPlotId', e.target.value)}
                        className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none text-[#1A1A1A]"
                      />
                    </div>
                  <div>
                    <label
                      htmlFor="ctx-estadio"
                      className="block text-[11px] font-medium text-[#3F3F46] mb-1"
                    >
                      {t.extras.contextExtra.stageLabel}{aj('estadio')}
                    </label>
                    <input
                      id="ctx-estadio"
                      type="text"
                      maxLength={60}
                      value={inputs.estadio}
                      placeholder={t.extras.contextExtra.stagePlaceholder}
                      onChange={(e) => onChangeInput('estadio', e.target.value)}
                      className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none text-[#1A1A1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words">
                      {t.extras.contextExtra.operatorLabel}{aj('operador')}
                    </label>
                    <input
                      type="text"
                      data-ajuda-de="operador"
value={inputs.operador}
                      onChange={(e) => onChangeInput('operador', e.target.value)}
                      className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words">
                      {t.extras.contextExtra.rtLabel}{aj('responsavelTecnico')}
                    </label>
                    <input
                      type="text"
                      data-ajuda-de="responsavelTecnico"
value={inputs.responsavelTecnico}
                      onChange={(e) =>
                        onChangeInput('responsavelTecnico', e.target.value)
                      }
                      className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#3F3F46] mb-1 break-words">
                      {t.context.sprayerModelLabel}{aj('sprayerModel')}
                    </label>
                    <input
                      type="text"
                      data-ajuda-de="sprayerModel"
value={inputs.sprayerModel}
                      placeholder={t.context.sprayerModelPlaceholder}
                      onChange={(e) => onChangeInput('sprayerModel', e.target.value)}
                      className="w-full h-7 px-2 text-xs bg-[#FFFFFF] border border-[#D4D4DC] focus:border-[#2F7D32] rounded-[2px] outline-none"
                    />
                  </div>
                </div>
                </details>
              </section>
            )}

            {/* FOLGA DOS PNEUS: uma linha por eixo */}
            {mostraFolga && (
              <section className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-3 text-[11px]">
                {tireBloqueioNode}
                {tireClearanceAnalysis && (
                  <>
                    <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                      <h2 className="font-semibold text-[#1A1A1A]">{t.context.tireClearanceTitle}</h2>
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-semibold rounded-[2px] border ${
                          algumAmassamento
                            ? 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]'
                            : faltamDianteiro.length > 0
                            ? 'bg-[#F4F4F6] text-[#555562] border-[#D4D4DC]'
                            : 'bg-[#EDF5ED] text-[#15803D] border-[#B8D8B9]'
                        }`}
                      >
                        {algumAmassamento
                          ? t.context.crushingRiskBadge
                          : faltamDianteiro.length > 0
                          ? t.context.frontMissingBadge
                          : t.context.crushingSafeBadge}
                      </span>
                    </div>
                    <table className="w-full tabular-nums">
                      <thead>
                        <tr className="text-left text-[10px] text-[#555562]">
                          <th className="font-medium py-0.5">{t.context.axle}</th>
                          <th className="font-medium">{t.context.trackWidthLabel}</th>
                          <th className="font-medium">{t.context.tireSpecLabel}</th>
                          <th className="font-medium">{t.context.minClearanceLabel}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(ehTrator
                          ? ([[t.context.rearAxle, tireClearanceAnalysis], [t.context.frontAxle, tireDianteiro]] as const)
                          : ([[t.context.bothAxles, tireClearanceAnalysis]] as const)
                        ).map(([nome, c]) => (
                          <tr key={nome} className="border-t border-[#E2E2E8]">
                            <th scope="row" className="text-left font-medium py-1">{nome}</th>
                            {c ? (
                              <>
                                <td>{f(c.trackWidthM, 2)} m</td>
                                <td>{f(c.tireWidthM, 2)} m</td>
                                <td className={`font-bold ${c.hasCrushingRisk ? 'text-[#B91C1C]' : 'text-[#15803D]'}`}>
                                  {c.hasCrushingRisk
                                    ? t.context.overlapsBy.replace('{cm}', f(c.overlapCm, 1))
                                    : `${f(c.actualMinClearanceCm, 1)} cm`}
                                </td>
                              </>
                            ) : (
                              <td colSpan={3} className="text-[#555562]">{dianteiroNaoAvaliado}</td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="mt-1.5 text-[10px] text-[#555562] leading-snug">
                      {t.context.hypothesisLabel}: {hipoteseFolga} {t.context.tireNominalNote}
                    </p>
                  </>
                )}
              </section>
            )}
          </div>

          <Divisoria lang={lang} divisao={divisao} padrao={larguraPadrao} onChange={setDivisao} />

          {/* RIGHT PANEL: Resultados + Atenção + Como foi calculado + Observações + Conceitos */}
          <div
            className={`flex flex-col gap-3 min-w-0 ${divisao.oculto === 'dir' ? 'lg:hidden' : ''}`}
          >
            <section className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px] p-4">
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#E2E2E8]">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#1A1A1A]">
                  {t.common.resultsHeader}
                </h2>
              </div>

              {renderResultsContent()}
            </section>

            <InterpretacaoPainel
              lang={lang}
              frases={interpretar({
                tela: screen,
                lang,
                resultados: results,
                entradas: inputs,
                limiares,
                errors,
                sampleErrors,
              })}
            />

            {/* Nozzle Catalog, Recommender, ISO Table, 7 Families, ASABE S572.3 & Custom CRUD */}
            {screen === 'nozzles' && (
              <NozzleCatalogPanel
                lang={lang}
                desiredClass={inputs.desiredDropletClass}
                recomendados={results.nozzles.recomendados}
                customNozzles={customNozzles}
                onChangeDesiredClass={(c: ClasseGotaCode | '') =>
                  onChangeInput('desiredDropletClass', c)
                }
                onSelectIsoCode={onChangeIsoNozzle}
                onSelectCatalogNozzle={onSelectCatalogNozzle}
                onAddCustomNozzle={onAddCustomNozzle}
                onImportCustomNozzles={onImportCustomNozzles}
                onRemoveCustomNozzle={onRemoveCustomNozzle}
                onOpenFonte={onOpenFonte}
              />
            )}

            {/* Drone Regulatory, MAPA 298 & 12-Item Safety Checklist */}
            {screen === 'droneSprayer' && (
              <DroneRegulatoryPanel
                lang={lang}
                inputs={inputs}
                result={results.droneSprayer}
                onChangePreset={onChangeDronePreset}
                onChangeInput={onChangeInput}
                onChangeChecklist={onChangeDroneChecklist}
                onChangeMapa298={onChangeDroneMapa298}
                onOpenFonte={onOpenFonte}
              />
            )}

            {warnings.length > 0 && (
              <section className="bg-[#FEF8E7] border border-[#E6B84C] rounded-[3px] p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#A16207] mb-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{t.common.attentionTitle}</span>
                </div>
                <ul className="space-y-1 text-xs text-[#5C3D00] leading-relaxed">
                  {warnings.map((w, idx) => (
                    <li key={idx}>• {w}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Como foi calculado */}
            <section className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px]">
              <button
                type="button"
                onClick={onToggleHowCalculated}
                className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[#FAFAFC] cursor-pointer"
              >
                <span className="text-xs font-semibold text-[#1A1A1A] flex items-center gap-2">
                  {howCalculatedOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-[#555562]" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-[#555562]" />
                  )}
                  <span>{t.common.howCalculatedTitle}</span>
                </span>
                <span className="text-[11px] text-[#6E6E7A] break-words text-right max-w-[260px]">
                  {screenText.formulaRef.split('-')[0].trim()}
                </span>
              </button>

              {howCalculatedOpen && (
                <div className="px-4 pb-3.5 pt-1 border-t border-[#E2E2E8] space-y-2.5">
                  {calcSteps.map((step, i) => (
                    <div
                      key={i}
                      className="p-2.5 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] space-y-1"
                    >
                      <div className="text-[11px] font-semibold text-[#555562]">
                        {t.common.formulaLabel}
                      </div>
                      <div className="text-xs font-mono text-[#1A1A1A] break-words">
                        {step.formula}
                      </div>
                      <div className="text-[11px] font-semibold text-[#555562] pt-1">
                        {t.common.substitutionLabel}
                      </div>
                      <div className="text-xs font-mono text-[#2F7D32] tabular-nums break-words">
                        {step.substitution}
                      </div>
                    </div>
                  ))}
                  <div className="text-[11px] text-[#555562]">
                    <span className="font-semibold">
                      {t.common.referenceLabel}:{' '}
                    </span>
                    {screenText.formulaRef}
                  </div>
                </div>
              )}
            </section>

            {showNotes && (
              <details className="group bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px]">
                <summary className="px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#1A1A1A] cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-[#FAFAFC]">
                  <ChevronRight className="w-3.5 h-3.5 text-[#555562] group-open:rotate-90" />
                  <Info className="w-3.5 h-3.5 text-[#2F7D32]" />
                  <span>{t.common.observationsTitle}</span>
                </summary>
                <ul className="px-4 pb-3.5 pt-1 space-y-1.5 text-xs text-[#3F3F46] leading-relaxed">
                  {screenText.observations.map((obs, idx) => (
                    <li key={idx}>• {obs}</li>
                  ))}
                </ul>
              </details>
            )}

            <section className="bg-[#FFFFFF] border border-[#E2E2E8] rounded-[3px]">
              <button
                type="button"
                onClick={onToggleConcepts}
                className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[#FAFAFC] cursor-pointer"
              >
                <span className="text-xs font-semibold text-[#1A1A1A] flex items-center gap-2">
                  {conceptsOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-[#555562]" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-[#555562]" />
                  )}
                  <BookOpen className="w-3.5 h-3.5 text-[#2F7D32]" />
                  <span>{t.common.conceptsTitle}</span>
                </span>
                <span className="text-[11px] text-[#6E6E7A]">
                  {screenText.concepts.length}{' '}
                  {lang === 'pt' ? 'termos' : 'terms'}
                </span>
              </button>

              {conceptsOpen && (
                <div className="px-4 pb-3.5 pt-2 border-t border-[#E2E2E8] divide-y divide-[#E2E2E8]">
                  {screenText.concepts.map((c, idx) => (
                    <div key={idx} className="py-2 first:pt-0 last:pb-0">
                      <div className="text-xs font-semibold text-[#1A1A1A]">
                        {c.term}
                      </div>
                      <div className="text-xs text-[#555562] mt-0.5 leading-relaxed">
                        {c.definition}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Section 1 Permanent Footer Disclaimer */}
        <PermanentDisclaimerFooter lang={lang} />
      </div>

      {/* Enlarged Croqui Modal ("Ampliar croqui") */}
      {croquiExpanded && showCroqui && (
        <div
          className="fixed inset-0 z-50 bg-black/55 p-2 sm:p-5 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={screenText.croquiTitle}
          onClick={() => setCroquiExpanded(false)}
        >
          <div
            className="bg-[#FFFFFF] border border-[#D4D4DC] rounded-[3px] w-full max-w-[1040px] max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3.5 py-2.5 bg-[#FFFFFF] border-b border-[#E2E2E8] flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="text-xs font-semibold text-[#1A1A1A]">
                {screenText.croquiTitle}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(screen === 'calibration' ||
                  screen === 'speedCapacity' ||
                  screen === 'nozzles') && (
                  <div className="flex flex-wrap items-center gap-1">
                    {(['selfPropelled', 'mountedTractor'] as const).map((eqId) => (
                      <button
                        key={eqId}
                        type="button"
                        onClick={() =>
                          onChangeInput(
                            'sprayerEquipment',
                            eqId as SprayerEquipmentType
                          )
                        }
                        className={`h-6 px-2 text-[10px] font-semibold rounded-[2px] border whitespace-nowrap cursor-pointer ${
                          inputs.sprayerEquipment === eqId
                            ? 'bg-[#2E7D32] text-[#FFFFFF] border-[#2E7D32]'
                            : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#ECECF2]'
                        }`}
                      >
                        {t.context.equipmentTypes[eqId]}
                      </button>
                    ))}
                  </div>
                )}

                {(screen === 'calibration' || screen === 'droneSprayer') && (
                  <div className="flex flex-wrap items-center gap-1">
                    {(screen === 'calibration'
                      ? (['front', 'side', 'top', 'iso', 'rear'] as const)
                      : (['front', 'side', 'top', 'iso'] as const)
                    ).map((viewId) => (
                      <button
                        key={viewId}
                        type="button"
                        onClick={() => {
                          setCroquiIllustration(false);
                          setCalView(viewId);
                        }}
                        className={`h-6 px-2 text-[10px] font-semibold rounded-[2px] border whitespace-nowrap cursor-pointer ${
                          !croquiIllustration && calView === viewId
                            ? 'bg-[#2E7D32] text-[#FFFFFF] border-[#2E7D32]'
                            : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#ECECF2]'
                        }`}
                      >
                        {t.extras.croquiViews[viewId]}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setCroquiIllustration(true)}
                      className={`h-6 px-2 text-[10px] font-semibold rounded-[2px] border whitespace-nowrap cursor-pointer ${
                        croquiIllustration
                          ? 'bg-[#2E7D32] text-[#FFFFFF] border-[#2E7D32]'
                          : 'bg-[#F6F6F8] text-[#1A1A1A] border-[#D4D4DC] hover:bg-[#ECECF2]'
                      }`}
                    >
                      {t.extras.croquiViews.illustration}
                    </button>
                  </div>
                )}

                <ComoLer id="croqui" lang={lang} />
                <button
                  type="button"
                  onClick={() => setCroquiExpanded(false)}
                  className="h-6 px-2.5 text-[10px] font-semibold bg-[#F6F6F8] hover:bg-[#ECECF2] text-[#1A1A1A] border border-[#D4D4DC] rounded-[2px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>{t.extras.croquiViews.closeModal}</span>
                </button>
              </div>
            </div>

            {botoesMovimento && (
              <div className="px-3.5 py-2 bg-[#FFFFFF] border-b border-[#E2E2E8] flex flex-wrap items-center gap-x-3 gap-y-1.5 shrink-0">
                {botoesMovimento}
                {opcoesMovimento}
              </div>
            )}

            <div ref={croquiAmpliado} className="p-3 sm:p-4 overflow-y-auto bg-[#F6F6F8] flex-1 flex flex-col items-center justify-center">
              {croquiIllustration &&
              (screen === 'calibration' || screen === 'droneSprayer') ? (
                <div className="w-full bg-[#FFFFFF] border border-[#E2E2E8] rounded-[2px] p-3">
                  <img
                    src={
                      imagemEquipamento(screen === 'droneSprayer', inputs.sprayerEquipment)
                    }
                    alt={
                      screen === 'droneSprayer'
                        ? 'Drone pulverizador agrícola'
                        : t.context.equipmentTypes[inputs.sprayerEquipment]
                    }
                    className="w-full h-auto max-h-[68vh] object-contain mx-auto block"
                  />
                  <div className="mt-2 text-xs text-[#555562] text-center">
                    {t.extras.croquiViews.perspectiveNote}
                  </div>
                </div>
              ) : (
                <div className="w-full space-y-2.5">
                  <CroquiSvg
                    screen={screen}
                    lang={lang}
                    activeField={activeFieldNum}
                    fanAngle={inputs.fanAngle}
                    nozzleIsoCode={inputs.nozzleIsoCode}
                    calView={calView}
                    dimensions={croquiDimensions}
                    emMovimento={emMovimento}
                    pausado={pausado}
                    ritmo={ritmo}
                    className="w-full h-auto max-h-[68vh] block select-none bg-[#FAFAFC] border border-[#E2E2E8] rounded-[2px]"
                  />
                  {tireBloqueioNode}
                  {tireClearanceAnalysis && (
                    <div className="p-2.5 bg-[#FFFFFF] border border-[#E2E2E8] rounded-[2px] text-[11px] flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[#3F3F46]">
                        <span className="font-semibold text-[#1A1A1A]">
                          {t.context.leftMinClearanceLabel} / {t.context.rightMinClearanceLabel}:{' '}
                        </span>
                        <span
                          className={`font-bold tabular-nums ${
                            tireClearanceAnalysis.hasCrushingRisk
                              ? 'text-[#B91C1C]'
                              : 'text-[#15803D]'
                          }`}
                        >
                          {f(tireClearanceAnalysis.leftMinClearanceCm, 1)} cm /{' '}
                          {f(tireClearanceAnalysis.rightMinClearanceCm, 1)} cm
                        </span>
                        {' · '}
                        <span>
                          {t.context.centeredClearanceLabel}:{' '}
                          {f(tireClearanceAnalysis.centeredSideClearanceCm, 1)} cm
                        </span>
                        {ehTrator && (
                          <div>
                            <span className="font-semibold text-[#1A1A1A]">{t.context.frontAxle}: </span>
                            {tireDianteiro ? (
                              <span
                                className={`font-bold tabular-nums ${
                                  tireDianteiro.hasCrushingRisk ? 'text-[#B91C1C]' : 'text-[#15803D]'
                                }`}
                              >
                                {f(tireDianteiro.actualMinClearanceCm, 1)} cm
                              </span>
                            ) : (
                              dianteiroNaoAvaliado
                            )}
                          </div>
                        )}
                      </div>
                      <div className="text-[10px] text-[#555562]">
                        {t.context.hypothesisLabel}: {hipoteseFolga}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ResultRow: React.FC<{
  label: string;
  value: string;
  emphasis?: 'ok' | 'danger' | 'green';
}> = ({ label, value, emphasis }) => {
  const colorClass =
    emphasis === 'ok' || emphasis === 'green'
      ? 'text-[#15803D] font-semibold'
      : emphasis === 'danger'
        ? 'text-[#B91C1C] font-semibold'
        : 'text-[#1A1A1A] font-medium';

  return (
    <div className="px-3 py-2 flex items-center justify-between gap-4 text-xs bg-[#FFFFFF]">
      <span className="text-[#555562]">{label}</span>
      <span className={`tabular-nums text-right ${colorClass}`}>{value}</span>
    </div>
  );
};

const EmptyResultPrompt: React.FC<{ text: string }> = ({ text }) => (
  <div className="p-4 bg-[#F6F6F8] border border-[#E2E2E8] rounded-[2px] text-xs text-[#555562]">
    {text}
  </div>
);
