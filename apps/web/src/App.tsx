import React, { useEffect, useMemo, useRef, useState } from 'react';
import { lengthCm_to_m, lengthM_to_cm } from 'pulverizacalc-core';
import { HelpModals, ModalType } from './components/HelpModals';
import { ReportView } from './components/ReportView';
import { ScreenWorkspace } from './components/ScreenWorkspace';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { SourcesView } from './components/SourcesView';
import { StatusBar } from './components/StatusBar';
import { TopMenuBar } from './components/TopMenuBar';
import { BicoCatalogo, FamiliaBicoId } from './data/bicos';
import { AlvoAplicacao, TipoProdutoAplicacao } from './data/culturas';
import {
  cloneDefaultLimiares,
  DEFAULT_LIMIARES,
  LimiarKey,
  LimiaresMap,
} from './data/limiares';
import { TRANSLATIONS } from './i18n/translations';
import {
  Alerta,
  CaldaProdutoInput,
  CalculatorInputs,
  CropType,
  DirecaoVento,
  DocumentState,
  DroneChecklistState,
  DronePresetId,
  DropletSampleInput,
  EstratoPapel,
  FanAngle,
  FilterMesh,
  Language,
  Mapa298Fields,
  NozzleIsoCode,
  NozzleType,
  PaperType,
  PeriodoDia,
  ProductDoseUnit,
  RegistroHistorico,
  SavedPayloadV2,
  ScreenId,
  SimNozzleProfile,
  SprayerEquipmentType,
} from './types/calculator';
import {
  APP_VERSION,
  applyDronePreset,
  applyIsoNozzlePreset,
  calculateAll,
  FIELD_SPECS,
  getEmptyInputs,
  getInitialExampleInputs,
  getRowSpacingForCrop,
  getScreenExamplePatch,
  getScreenFirstError,
  ISO_NOZZLE_ORDER,
  isNumericInputKey,
  SCHEMA_VERSION,
  validateDropletSamples,
  validateInputs,
} from './utils/calculations';
import {
  convertInputSeparator,
  formatNumber,
  parseStrictNumber,
} from './utils/formatting';
import { runGoldenTests } from './utils/goldenTests';

const PRIMARY_STORAGE_KEY = 'pulverizacalc:v1';
const LEGACY_STORAGE_KEY = 'pulverizacalc_saved_v1';

interface InitialBootState {
  lang: Language;
  inputs: CalculatorInputs;
  limiares: LimiaresMap;
  customNozzles: BicoCatalogo[];
  historico: RegistroHistorico[];
  highContrast: boolean;
  docState: DocumentState;
}

function loadInitialBootState(): InitialBootState {
  const fallback: InitialBootState = {
    lang: 'pt',
    inputs: getInitialExampleInputs('pt'),
    limiares: cloneDefaultLimiares(),
    customNozzles: [],
    historico: [],
    highContrast: false,
    docState: 'example',
  };

  try {
    const raw =
      localStorage.getItem(PRIMARY_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const record = parsed as Record<string, unknown>;
    if (!record.inputs || typeof record.inputs !== 'object') return fallback;

    const rawSchema = record.schema_version;
    const sourceLang: Language =
      record.language === 'en' || record.lang === 'en' ? 'en' : 'pt';

    const canMigrate =
      rawSchema === SCHEMA_VERSION ||
      rawSchema === 1 ||
      rawSchema === 2 ||
      rawSchema === 3 ||
      rawSchema === 4 ||
      rawSchema === 5 ||
      rawSchema === 6 ||
      (rawSchema === undefined &&
        typeof (record.inputs as Record<string, unknown>).nozzleFlow === 'string');

    if (!canMigrate) return fallback;

    const mergedInputs = mergeInputsWithDefaults(
      record.inputs as Record<string, unknown>,
      sourceLang,
      sourceLang
    );

    const limiares = mergeLimiares(record.limiares);
    const customNozzles = sanitizeCustomNozzles(record.bicosCustom);
    const historico = sanitizeHistorico(record.historico, sourceLang);
    const highContrast = Boolean(record.highContrast);

    return {
      lang: sourceLang,
      inputs: mergedInputs,
      limiares,
      customNozzles,
      historico,
      highContrast,
      docState: 'saved',
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const initialBoot = useMemo(() => loadInitialBootState(), []);

  const [lang, setLang] = useState<Language>(initialBoot.lang);
  const [activeScreen, setActiveScreen] = useState<ScreenId>('calibration');
  const [inputs, setInputs] = useState<CalculatorInputs>(initialBoot.inputs);
  const [limiares, setLimiares] = useState<LimiaresMap>(initialBoot.limiares);
  const [customNozzles, setCustomNozzles] = useState<BicoCatalogo[]>(
    initialBoot.customNozzles
  );
  const [historico, setHistorico] = useState<RegistroHistorico[]>(
    initialBoot.historico
  );
  const [highContrast, setHighContrast] = useState<boolean>(
    initialBoot.highContrast
  );
  const [docState, setDocState] = useState<DocumentState>(initialBoot.docState);

  const [showCroqui, setShowCroqui] = useState(true);
  const [showNotes, setShowNotes] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [howCalculatedOpen, setHowCalculatedOpen] = useState(false);
  const [conceptsOpen, setConceptsOpen] = useState(false);
  const [modal, setModal] = useState<ModalType>(null);
  const [modalSourceId, setModalSourceId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  const isFirstAutoSave = useRef(true);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  }, [lang]);

  const buildPayload = (): SavedPayloadV2 => {
    const overrides: Partial<Record<LimiarKey, number>> = {};
    (Object.keys(limiares) as LimiarKey[]).forEach((k) => {
      if (Math.abs(limiares[k].valor - DEFAULT_LIMIARES[k].valor) > 1e-6) {
        overrides[k] = limiares[k].valor;
      }
    });
    return {
      schema_version: SCHEMA_VERSION,
      app_version: APP_VERSION,
      saved_at: new Date().toISOString(),
      language: lang,
      inputs,
      limiares: overrides,
      bicosCustom: customNozzles,
      historico,
      highContrast,
    };
  };

  // Debounced auto-save (500ms) to localStorage under pulverizacalc:v1
  useEffect(() => {
    if (isFirstAutoSave.current) {
      isFirstAutoSave.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(PRIMARY_STORAGE_KEY, JSON.stringify(buildPayload()));
      } catch {
        // Ignore quota / private-mode storage errors on background auto-save
      }
    }, 500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, inputs, limiares, customNozzles, historico, highContrast]);

  const triggerToast = (text: string, isError = false) => {
    setToastMessage({ text, isError });
    window.setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  // Golden tests executed at startup & on language change
  const goldenTests = useMemo(() => runGoldenTests(lang), [lang]);
  const testsPassed = goldenTests.filter((g) => g.passed).length;
  const testsTotal = goldenTests.length;

  // Strict validation & coupled calculations
  const errors = useMemo(() => validateInputs(inputs, lang), [inputs, lang]);
  const sampleErrors = useMemo(
    () => validateDropletSamples(inputs.dropletSamples, lang),
    [inputs.dropletSamples, lang]
  );
  const results = useMemo(
    () =>
      calculateAll(inputs, lang, errors, sampleErrors, limiares, customNozzles),
    [inputs, lang, errors, sampleErrors, limiares, customNozzles]
  );
  const activeError = useMemo(
    () => getScreenFirstError(activeScreen, errors, sampleErrors),
    [activeScreen, errors, sampleErrors]
  );

  const handleChangeLanguage = (nextLang: Language) => {
    if (nextLang === lang) return;
    const prevLang = lang;
    setLang(nextLang);
    setInputs((prev) => convertInputsLanguage(prev, prevLang, nextLang));
  };

  const handleChangeInput = (field: keyof CalculatorInputs, value: string) => {
    setInputs((prev) => {
      const next: CalculatorInputs = {
        ...prev,
        [field]: value,
      };
      if (field === 'nominalNozzleFlow' || field === 'referencePressure') {
        next.nozzleIsoCode = 'custom';
      }
      if (field === 'productDose' && prev.caldaProdutos.length > 0) {
        next.caldaProdutos = prev.caldaProdutos.map((p, idx) =>
          idx === 0 ? { ...p, dose: value } : p
        );
      }
      if (
        field === 'sprayerEquipment' &&
        (value === 'selfPropelled' || value === 'mountedTractor') &&
        value !== prev.sprayerEquipment
      ) {
        const parsedTw = parseStrictNumber(prev.tireWidth, lang);
        const currentM = parsedTw.ok
          ? prev.tireWidthUnit === 'cm'
            ? lengthCm_to_m(parsedTw.value)
            : parsedTw.value
          : null;
        const isDefaultPrev =
          !prev.tireWidth.trim() ||
          (currentM !== null &&
            (Math.abs(currentM - 0.38) < 1e-4 || Math.abs(currentM - 0.42) < 1e-4));
        if (isDefaultPrev) {
          const targetM = value === 'mountedTractor' ? 0.42 : 0.38;
          next.tireWidth =
            prev.tireWidthUnit === 'cm'
              ? formatNumber(lengthM_to_cm(targetM), lang, 0)
              : formatNumber(targetM, lang, 2);
        }
      }
      if (
        field === 'tireWidthUnit' &&
        (value === 'm' || value === 'cm') &&
        value !== prev.tireWidthUnit
      ) {
        const parsedTw = parseStrictNumber(prev.tireWidth, lang);
        if (parsedTw.ok) {
          next.tireWidth =
            value === 'cm'
              ? formatNumber(lengthM_to_cm(parsedTw.value), lang, 1, { trimTrailingZeros: true })
              : formatNumber(lengthCm_to_m(parsedTw.value), lang, 2);
        }
      }
      return next;
    });
    setDocState('edited');
  };

  const handleChangeBoolean = (field: keyof CalculatorInputs, value: boolean) => {
    setInputs((prev) => ({
      ...prev,
      [field]: value,
    }));
    setDocState('edited');
  };

  const handleChangeCrop = (crop: CropType) => {
    const presetSpacing = getRowSpacingForCrop(crop, lang);
    setInputs((prev) => ({
      ...prev,
      cropType: crop,
      ...(presetSpacing !== null ? { cropRowSpacing: presetSpacing } : {}),
    }));
    setDocState('edited');
  };

  const handleChangeIsoNozzle = (isoCode: NozzleIsoCode) => {
    setInputs((prev) => ({
      ...prev,
      ...applyIsoNozzlePreset(isoCode, lang),
    }));
    setDocState('edited');
  };

  const handleSelectCatalogNozzle = (bico: BicoCatalogo) => {
    const isoMatch = ISO_NOZZLE_ORDER.includes(
      bico.tamanhoIso as Exclude<NozzleIsoCode, 'custom'>
    )
      ? (bico.tamanhoIso as Exclude<NozzleIsoCode, 'custom'>)
      : 'custom';
    const mappedType = mapFamiliaToNozzleType(bico.tipo);
    const fanMatch: FanAngle =
      bico.angulo === 65
        ? '65'
        : bico.angulo === 80
          ? '80'
          : bico.angulo === 120
            ? '120'
            : '110';

    setInputs((prev) => ({
      ...prev,
      nozzleIsoCode: isoMatch,
      nozzleType: mappedType,
      fanAngle: fanMatch,
      nominalNozzleFlow: formatNumber(bico.qRef, lang, 2),
      referencePressure: formatNumber(bico.PRef, lang, 1),
      hasAirInductionNozzle: bico.inducaoAr,
    }));
    setDocState('edited');
  };

  const handleAddCustomNozzle = (bico: BicoCatalogo) => {
    setCustomNozzles((prev) => [...prev.filter((b) => b.id !== bico.id), bico]);
  };

  const handleImportCustomNozzles = (bicos: BicoCatalogo[]) => {
    setCustomNozzles((prev) => {
      const ids = new Set(bicos.map((b) => b.id));
      return [...prev.filter((b) => !ids.has(b.id)), ...bicos];
    });
  };

  const handleRemoveCustomNozzle = (id: string) => {
    setCustomNozzles((prev) => prev.filter((b) => b.id !== id));
  };

  const handleChangeProductUnit = (unit: ProductDoseUnit) => {
    setInputs((prev) => ({
      ...prev,
      productDoseUnit: unit,
      caldaProdutos:
        prev.caldaProdutos.length > 0
          ? prev.caldaProdutos.map((p, idx) =>
              idx === 0 ? { ...p, unit } : p
            )
          : prev.caldaProdutos,
    }));
    setDocState('edited');
  };

  const handleChangeCaldaProdutos = (next: CaldaProdutoInput[]) => {
    setInputs((prev) => ({
      ...prev,
      caldaProdutos: next,
      productDose: next[0]?.dose ?? prev.productDose,
      productDoseUnit: next[0]?.unit ?? prev.productDoseUnit,
    }));
    setDocState('edited');
  };

  const handleChangeCollectedVolumes = (next: string[]) => {
    setInputs((prev) => ({
      ...prev,
      collectedVolumesMl: next,
    }));
    setDocState('edited');
  };

  const handleChangeDronePreset = (preset: DronePresetId) => {
    setInputs((prev) => ({
      ...prev,
      ...applyDronePreset(preset, lang),
    }));
    setDocState('edited');
  };

  const handleChangeDroneChecklist = (
    key: keyof DroneChecklistState,
    val: boolean
  ) => {
    setInputs((prev) => ({
      ...prev,
      droneChecklist: {
        ...prev.droneChecklist,
        [key]: val,
      },
    }));
    setDocState('edited');
  };

  const handleChangeDroneMapa298 = (key: keyof Mapa298Fields, val: string) => {
    setInputs((prev) => ({
      ...prev,
      droneMapa298: {
        ...prev.droneMapa298,
        [key]: val,
      },
    }));
    setDocState('edited');
  };

  const handleChangeSample = (
    id: string,
    field: keyof DropletSampleInput,
    value: string | boolean
  ) => {
    setInputs((prev) => ({
      ...prev,
      dropletSamples: prev.dropletSamples.map((s) =>
        s.id === id ? { ...s, [field]: value } : s
      ),
    }));
    setDocState('edited');
  };

  const handleAddSample = () => {
    setInputs((prev) => {
      if (prev.dropletSamples.length >= 60) return prev;
      const nextId = `s${Date.now()}_${prev.dropletSamples.length + 1}`;
      return {
        ...prev,
        dropletSamples: [
          ...prev.dropletSamples,
          {
            id: nextId,
            position: '',
            posicaoX: '',
            estrato: 'na',
            repeticao: '1',
            count: '',
            areaCm2: lang === 'pt' ? '1,00' : '1.00',
            coveragePct: '',
            stainDiameterMm: '',
            dmvUm: '',
            isControlCard: false,
          },
        ],
      };
    });
    setDocState('edited');
  };

  const handleRemoveSample = (id: string) => {
    setInputs((prev) => {
      if (prev.dropletSamples.length <= 1) return prev;
      return {
        ...prev,
        dropletSamples: prev.dropletSamples.filter((s) => s.id !== id),
      };
    });
    setDocState('edited');
  };

  const handleNewCalc = () => {
    setInputs(getEmptyInputs());
    setDocState('new');
  };

  const handleLoadFullExample = () => {
    setInputs(getInitialExampleInputs(lang));
    setDocState('example');
  };

  const handleScreenExample = () => {
    const patch = getScreenExamplePatch(activeScreen, lang);
    setInputs((prev) => ({
      ...prev,
      ...patch,
    }));
    setDocState('example');
  };

  const handleSaveBrowser = () => {
    try {
      const payload = buildPayload();
      const serialized = JSON.stringify(payload);
      localStorage.setItem(PRIMARY_STORAGE_KEY, serialized);
      localStorage.setItem(LEGACY_STORAGE_KEY, serialized);
      setDocState('saved');
      triggerToast(t.status.toastSaved);
    } catch {
      triggerToast(t.status.toastCorruptError, true);
    }
  };

  const restoreFromParsedPayload = (raw: string, silentMigrate = false) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      triggerToast(t.status.toastCorruptError, true);
      return;
    }

    if (!parsed || typeof parsed !== 'object') {
      triggerToast(t.status.toastCorruptError, true);
      return;
    }

    const record = parsed as Record<string, unknown>;
    if (!record.inputs || typeof record.inputs !== 'object') {
      triggerToast(t.status.toastCorruptError, true);
      return;
    }

    const rawSchema = record.schema_version;
    const savedInputs = record.inputs as Record<string, unknown>;
    const sourceLang: Language =
      record.language === 'en' || record.lang === 'en' ? 'en' : 'pt';

    const isExactSchema = rawSchema === SCHEMA_VERSION;
    const isMigratable =
      rawSchema === 1 ||
      rawSchema === 2 ||
      rawSchema === 3 ||
      rawSchema === 4 ||
      rawSchema === 5 ||
      (rawSchema === undefined &&
        typeof savedInputs.nozzleFlow === 'string' &&
        typeof savedInputs.speed === 'string');

    if (!isExactSchema && !isMigratable) {
      triggerToast(t.status.toastSchemaError, true);
      return;
    }

    const merged = mergeInputsWithDefaults(savedInputs, sourceLang, lang);
    setInputs(merged);
    if (record.limiares) {
      setLimiares(mergeLimiares(record.limiares));
    }
    if (Array.isArray(record.bicosCustom)) {
      setCustomNozzles(sanitizeCustomNozzles(record.bicosCustom));
    }
    if (Array.isArray(record.historico)) {
      setHistorico(sanitizeHistorico(record.historico, lang));
    }
    if (typeof record.highContrast === 'boolean') {
      setHighContrast(record.highContrast);
    }
    setDocState('saved');
    triggerToast(
      isExactSchema || silentMigrate
        ? t.status.toastRestored
        : t.status.toastMigrated
    );
  };

  const handleRestoreSaved = () => {
    try {
      const raw =
        localStorage.getItem(PRIMARY_STORAGE_KEY) ||
        localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) {
        triggerToast(t.status.toastNoSaved);
        return;
      }
      restoreFromParsedPayload(raw);
    } catch {
      triggerToast(t.status.toastCorruptError, true);
    }
  };

  const handleSaveToHistory = () => {
    const cropLabel =
      inputs.cropType === 'other' && inputs.customCrop.trim()
        ? inputs.customCrop.trim()
        : t.context.crops[inputs.cropType];

    const collectedAlerts: Alerta[] = [
      ...results.calibration.alertas,
      ...results.nozzles.alertas,
      ...results.dilutionTank.alertas,
      ...results.droneSprayer.alertas,
    ];
    if (results.weatherDeltaT.parametroAlertas) {
      const p = results.weatherDeltaT.parametroAlertas;
      collectedAlerts.push(p.vento, p.temperatura, p.umidade, p.deltaT);
      if (p.inversao) collectedAlerts.push(p.inversao);
      if (p.areaSensivel) collectedAlerts.push(p.areaSensivel);
      if (p.chuva) collectedAlerts.push(p.chuva);
    }
    const fontesUsadas = Array.from(
      new Set(collectedAlerts.map((a) => a.fonteId).filter(Boolean))
    );

    const record: RegistroHistorico = {
      id: `hist_${Date.now()}`,
      dataHora: new Date().toISOString(),
      modulo: activeScreen,
      resumoTitulo: `${cropLabel} · ${inputs.fieldPlotId.trim() || (lang === 'pt' ? 'Sem talhão' : 'No field')} · ${inputs.targetVolume || '-'} L/ha`,
      cultura: cropLabel,
      talhao: inputs.fieldPlotId.trim() || '-',
      inputs: cloneInputs(inputs),
      alertas: collectedAlerts.slice(0, 20),
      observacoes: inputs.paperObservation || '',
      fontesUsadas,
    };

    setHistorico((prev) => [record, ...prev].slice(0, 100));
    triggerToast(
      lang === 'pt'
        ? 'Aplicação salva no histórico local.'
        : 'Application record saved to local history.'
    );
  };

  const handleRestoreHistory = (rec: RegistroHistorico) => {
    const restored = mergeInputsWithDefaults(
      rec.inputs as unknown as Record<string, unknown>,
      lang,
      lang
    );
    setInputs(restored);
    setDocState('saved');
    triggerToast(t.status.toastRestored);
  };

  const handleDeleteHistory = (id: string) => {
    setHistorico((prev) => prev.filter((item) => item.id !== id));
  };

  const handleExportJsonBackup = () => {
    const payload = buildPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulverizacalc-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerToast(
      lang === 'pt'
        ? 'Backup JSON exportado.'
        : 'JSON backup exported.'
    );
  };

  const handleImportJsonBackup = (rawText: string) => {
    restoreFromParsedPayload(rawText, true);
  };

  const handleUpdateLimiar = (key: LimiarKey, value: number) => {
    setLimiares((prev) => ({
      ...prev,
      [key]: { ...prev[key], valor: value },
    }));
  };

  const handleResetLimiares = () => {
    setLimiares(cloneDefaultLimiares());
    triggerToast(
      lang === 'pt'
        ? 'Limiares restaurados para os padrões originais.'
        : 'Thresholds restored to defaults.'
    );
  };

  const handleOpenFonte = (fonteId: string) => {
    setModalSourceId(fonteId);
    setModal('sourceDetail');
  };

  const handlePrintReport = () => {
    setActiveScreen('report');
    window.setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleOpenHowCalculated = () => {
    if (
      activeScreen === 'report' ||
      activeScreen === 'settings' ||
      activeScreen === 'sources'
    ) {
      setModal('howCalculated');
    } else {
      setHowCalculatedOpen(true);
    }
  };

  const handleOpenConcepts = () => {
    if (
      activeScreen !== 'report' &&
      activeScreen !== 'settings' &&
      activeScreen !== 'sources'
    ) {
      setConceptsOpen(true);
    }
    setModal('concepts');
  };

  return (
    <div
      className={`h-screen w-screen overflow-hidden flex flex-col bg-[#F6F6F8] text-[#1A1A1A] print:h-auto print:w-auto print:overflow-visible ${
        highContrast ? 'high-contrast' : ''
      }`}
    >
      <TopMenuBar
        lang={lang}
        showCroqui={showCroqui}
        showNotes={showNotes}
        highContrast={highContrast}
        onNewCalc={handleNewCalc}
        onLoadExample={handleLoadFullExample}
        onSaveBrowser={handleSaveBrowser}
        onRestoreSaved={handleRestoreSaved}
        onPrintReport={handlePrintReport}
        onToggleCroqui={() => setShowCroqui((v) => !v)}
        onToggleNotes={() => setShowNotes((v) => !v)}
        onToggleHighContrast={() => setHighContrast((v) => !v)}
        onChangeLanguage={handleChangeLanguage}
        onOpenConcepts={handleOpenConcepts}
        onOpenHowCalculated={handleOpenHowCalculated}
        onOpenGoldenTests={() => setModal('goldenTests')}
        onOpenSources={() => setActiveScreen('sources')}
        onOpenAbout={() => setModal('about')}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      <div className="flex-1 min-h-0 flex overflow-hidden print:block print:overflow-visible">
        <Sidebar
          lang={lang}
          activeScreen={activeScreen}
          onSelectScreen={setActiveScreen}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden print:block print:overflow-visible">
          {activeScreen === 'report' ? (
            <ReportView
              lang={lang}
              inputs={inputs}
              results={results}
              limiares={limiares}
              historico={historico}
              onCopySuccess={() => triggerToast(t.status.toastCopied)}
              onSaveToHistory={handleSaveToHistory}
              onRestoreHistory={handleRestoreHistory}
              onDeleteHistory={handleDeleteHistory}
              onExportJsonBackup={handleExportJsonBackup}
              onImportJsonBackup={handleImportJsonBackup}
            />
          ) : activeScreen === 'settings' ? (
            <SettingsView
              lang={lang}
              limiares={limiares}
              highContrast={highContrast}
              onUpdateLimiar={handleUpdateLimiar}
              onResetDefaults={handleResetLimiares}
              onToggleHighContrast={() => setHighContrast((v) => !v)}
              onOpenFonte={handleOpenFonte}
            />
          ) : activeScreen === 'sources' ? (
            <SourcesView lang={lang} onOpenFonte={handleOpenFonte} />
          ) : (
            <ScreenWorkspace
              screen={activeScreen}
              lang={lang}
              inputs={inputs}
              results={results}
              errors={errors}
              sampleErrors={sampleErrors}
              customNozzles={customNozzles}
              limiares={limiares}
              showCroqui={showCroqui}
              showNotes={showNotes}
              howCalculatedOpen={howCalculatedOpen}
              conceptsOpen={conceptsOpen}
              onToggleHowCalculated={() => setHowCalculatedOpen((v) => !v)}
              onToggleConcepts={() => setConceptsOpen((v) => !v)}
              onChangeInput={handleChangeInput}
              onChangeCrop={handleChangeCrop}
              onChangeBoolean={handleChangeBoolean}
              onChangeIsoNozzle={handleChangeIsoNozzle}
              onSelectCatalogNozzle={handleSelectCatalogNozzle}
              onAddCustomNozzle={handleAddCustomNozzle}
              onImportCustomNozzles={handleImportCustomNozzles}
              onRemoveCustomNozzle={handleRemoveCustomNozzle}
              onChangeProductUnit={handleChangeProductUnit}
              onChangeCaldaProdutos={handleChangeCaldaProdutos}
              onChangeCollectedVolumes={handleChangeCollectedVolumes}
              onChangeDronePreset={handleChangeDronePreset}
              onChangeDroneChecklist={handleChangeDroneChecklist}
              onChangeDroneMapa298={handleChangeDroneMapa298}
              onChangeSample={handleChangeSample}
              onAddSample={handleAddSample}
              onRemoveSample={handleRemoveSample}
              onCalculateClick={() => setInputs((prev) => ({ ...prev }))}
              onExampleClick={handleScreenExample}
              onOpenFonte={handleOpenFonte}
            />
          )}
        </main>
      </div>

      <StatusBar
        lang={lang}
        activeScreen={activeScreen}
        docState={docState}
        toastMessage={toastMessage}
        activeError={activeError}
        testsPassed={testsPassed}
        testsTotal={testsTotal}
        onOpenGoldenTests={() => setModal('goldenTests')}
      />

      <HelpModals
        modal={modal}
        sourceId={modalSourceId}
        lang={lang}
        activeScreen={activeScreen}
        goldenTests={goldenTests}
        onClose={() => {
          setModal(null);
          setModalSourceId(null);
        }}
      />
    </div>
  );
}

function mapFamiliaToNozzleType(familia: FamiliaBicoId): NozzleType {
  switch (familia) {
    case 'lequeInducaoAr':
      return 'airInductionFlatFan';
    case 'duploLeque':
      return 'twinFlatFan';
    case 'coneVazio':
      return 'hollowCone';
    case 'coneCheio':
      return 'fullCone';
    case 'centrifugoDrone':
      return 'custom';
    default:
      return 'flatFan';
  }
}

function cloneInputs(src: CalculatorInputs): CalculatorInputs {
  return {
    ...src,
    collectedVolumesMl: [...src.collectedVolumesMl],
    caldaProdutos: src.caldaProdutos.map((p) => ({ ...p })),
    droneChecklist: { ...src.droneChecklist },
    droneMapa298: { ...src.droneMapa298 },
    dropletSamples: src.dropletSamples.map((s) => ({ ...s })),
  };
}

function convertInputsLanguage(
  prev: CalculatorInputs,
  prevLang: Language,
  nextLang: Language
): CalculatorInputs {
  const conv = (v: string, allowNeg = false) =>
    convertInputSeparator(v, prevLang, nextLang, allowNeg);

  const converted: CalculatorInputs = { ...prev };
  (Object.keys(prev) as (keyof CalculatorInputs)[]).forEach((k) => {
    if (!isNumericInputKey(k)) return;
    converted[k] = conv(prev[k], FIELD_SPECS[k].allowNegative);
  });

  converted.nozzlesPerRow = conv(prev.nozzlesPerRow);
  converted.timeSecRep2 = conv(prev.timeSecRep2);
  converted.timeSecRep3 = conv(prev.timeSecRep3);
  converted.collectedVolumesMl = prev.collectedVolumesMl.map((v) => conv(v));
  converted.caldaProdutos = prev.caldaProdutos.map((p) => ({
    ...p,
    dose: conv(p.dose),
  }));
  converted.windGust = conv(prev.windGust);
  converted.rainForecastHours = conv(prev.rainForecastHours);
  converted.rainFreeLabelHours = conv(prev.rainFreeLabelHours);
  converted.droneAutonomyMin = conv(prev.droneAutonomyMin);
  converted.droneLabelMinRate = conv(prev.droneLabelMinRate);
  converted.droneLabelHeight = conv(prev.droneLabelHeight);
  converted.droneLabelSwath = conv(prev.droneLabelSwath);
  converted.droneMeasuredSwath = conv(prev.droneMeasuredSwath);
  converted.uniformityTargetDensity = conv(prev.uniformityTargetDensity);
  converted.uniformityTargetCoverage = conv(prev.uniformityTargetCoverage);

  converted.dropletSamples = prev.dropletSamples.map((s) => ({
    ...s,
    areaCm2: conv(s.areaCm2),
    coveragePct: conv(s.coveragePct),
    stainDiameterMm: conv(s.stainDiameterMm),
    posicaoX: conv(s.posicaoX, true),
    dmvUm: conv(s.dmvUm),
  }));

  return converted;
}

const VALID_CROPS = new Set<CropType>([
  'soybean', 'corn', 'cotton', 'bean', 'wheat',
  'sugarcane', 'coffee', 'pasture', 'vegetables', 'other',
]);
const VALID_NOZZLE_TYPES = new Set<NozzleType>([
  'flatFan', 'airInductionFlatFan', 'twinFlatFan',
  'hollowCone', 'fullCone', 'directedJet', 'custom',
]);
const VALID_FAN_ANGLES = new Set<FanAngle>(['65', '80', '110', '120']);
const VALID_ISO_CODES = new Set<NozzleIsoCode>([
  ...ISO_NOZZLE_ORDER,
  'custom',
]);
const VALID_MESHES = new Set<FilterMesh>(['unknown', '50', '80', '100']);
const VALID_PAPER_TYPES = new Set<PaperType>([
  'waterSensitive',
  'photoSensitive',
  'oilSensitive',
  'other',
]);
const VALID_ALVOS = new Set<AlvoAplicacao>(['soloPalhada', 'folha', 'dossel']);
const VALID_TIPOS_PRODUTO = new Set<TipoProdutoAplicacao>([
  'herbicidaPre',
  'herbicidaPosSist',
  'herbicidaPosCont',
  'inseticidaSist',
  'inseticidaCont',
  'fungicidaSist',
  'fungicidaCont',
  'outro',
]);
const VALID_ESTRATOS = new Set<EstratoPapel>([
  'superior',
  'medio',
  'inferior',
  'solo',
  'na',
]);
const VALID_DOSE_UNITS = new Set<ProductDoseUnit>([
  'L/ha',
  'kg/ha',
  'mL/ha',
  'g/ha',
]);
const VALID_WIND_DIRS = new Set<DirecaoVento>([
  'N',
  'NE',
  'L',
  'SE',
  'S',
  'SO',
  'O',
  'NO',
]);
const VALID_DAY_PERIODS = new Set<PeriodoDia>([
  'madrugada',
  'manha',
  'tarde',
  'noite',
]);
const VALID_SIM_PROFILES = new Set<SimNozzleProfile>([
  'triangular',
  'trapezoidal',
  'uniforme',
]);

function mergeInputsWithDefaults(
  saved: Record<string, unknown>,
  fromLang: Language,
  targetLang: Language
): CalculatorInputs {
  const defaults = getInitialExampleInputs(targetLang);
  const result: CalculatorInputs = cloneInputs(defaults);
  const conv = (v: string, allowNeg = false) =>
    convertInputSeparator(v, fromLang, targetLang, allowNeg);

  (Object.keys(defaults) as (keyof CalculatorInputs)[]).forEach((k) => {
    const rawVal = saved[k];
    if (rawVal === undefined || rawVal === null) return;

    if (k === 'productDoseUnit') {
      if (typeof rawVal === 'string' && VALID_DOSE_UNITS.has(rawVal as ProductDoseUnit)) {
        result.productDoseUnit = rawVal as ProductDoseUnit;
      }
      return;
    }
    if (k === 'cropType') {
      if (typeof rawVal === 'string' && VALID_CROPS.has(rawVal as CropType)) {
        result.cropType = rawVal as CropType;
      }
      return;
    }
    if (k === 'alvo') {
      if (typeof rawVal === 'string' && VALID_ALVOS.has(rawVal as AlvoAplicacao)) {
        result.alvo = rawVal as AlvoAplicacao;
      }
      return;
    }
    if (k === 'tipoProduto') {
      if (
        typeof rawVal === 'string' &&
        VALID_TIPOS_PRODUTO.has(rawVal as TipoProdutoAplicacao)
      ) {
        result.tipoProduto = rawVal as TipoProdutoAplicacao;
      }
      return;
    }
    if (k === 'nozzleType') {
      if (typeof rawVal === 'string' && VALID_NOZZLE_TYPES.has(rawVal as NozzleType)) {
        result.nozzleType = rawVal as NozzleType;
      }
      return;
    }
    if (k === 'fanAngle') {
      if (typeof rawVal === 'string' && VALID_FAN_ANGLES.has(rawVal as FanAngle)) {
        result.fanAngle = rawVal as FanAngle;
      }
      return;
    }
    if (k === 'nozzleIsoCode') {
      if (typeof rawVal === 'string' && VALID_ISO_CODES.has(rawVal as NozzleIsoCode)) {
        result.nozzleIsoCode = rawVal as NozzleIsoCode;
      }
      return;
    }
    if (k === 'filterMesh') {
      if (typeof rawVal === 'string' && VALID_MESHES.has(rawVal as FilterMesh)) {
        result.filterMesh = rawVal as FilterMesh;
      }
      return;
    }
    if (k === 'paperType') {
      if (typeof rawVal === 'string' && VALID_PAPER_TYPES.has(rawVal as PaperType)) {
        result.paperType = rawVal as PaperType;
      }
      return;
    }
    if (k === 'pressureUnit') {
      if (rawVal === 'bar' || rawVal === 'psi' || rawVal === 'kPa') {
        result.pressureUnit = rawVal;
      }
      return;
    }
    if (k === 'windUnit') {
      if (rawVal === 'km/h' || rawVal === 'm/s') {
        result.windUnit = rawVal;
      }
      return;
    }
    if (k === 'tireWidthUnit') {
      if (rawVal === 'm' || rawVal === 'cm') {
        result.tireWidthUnit = rawVal;
      }
      return;
    }
    if (k === 'windDirection') {
      if (typeof rawVal === 'string' && VALID_WIND_DIRS.has(rawVal as DirecaoVento)) {
        result.windDirection = rawVal as DirecaoVento;
      }
      return;
    }
    if (k === 'dayPeriod') {
      if (typeof rawVal === 'string' && VALID_DAY_PERIODS.has(rawVal as PeriodoDia)) {
        result.dayPeriod = rawVal as PeriodoDia;
      }
      return;
    }
    if (k === 'simNozzleProfile') {
      if (typeof rawVal === 'string' && VALID_SIM_PROFILES.has(rawVal as SimNozzleProfile)) {
        result.simNozzleProfile = rawVal as SimNozzleProfile;
      }
      return;
    }
    if (k === 'dronePreset') {
      if (rawVal === 't50_2' || rawVal === 't50_4' || rawVal === 'custom') {
        result.dronePreset = rawVal;
      }
      return;
    }
    if (k === 'sprayerEquipment') {
      if (rawVal === 'selfPropelled' || rawVal === 'mountedTractor') {
        result.sprayerEquipment = rawVal as SprayerEquipmentType;
      }
      return;
    }
    if (
      k === 'directedMode' ||
      k === 'windTowardSensitiveArea' ||
      k === 'clearSky' ||
      k === 'hasAirInductionNozzle'
    ) {
      if (typeof rawVal === 'boolean') {
        result[k] = rawVal;
      }
      return;
    }
    if (k === 'collectedVolumesMl' && Array.isArray(rawVal)) {
      const cleaned = rawVal
        .slice(0, 60)
        .map((item) => (typeof item === 'string' ? conv(item) : ''));
      if (cleaned.length >= 1) {
        result.collectedVolumesMl = cleaned;
      }
      return;
    }
    if (k === 'caldaProdutos' && Array.isArray(rawVal) && rawVal.length > 0) {
      const prods: CaldaProdutoInput[] = rawVal
        .slice(0, 8)
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: typeof item.id === 'string' && item.id ? item.id : `p${idx + 1}`,
          nome: typeof item.nome === 'string' ? item.nome : '',
          dose: typeof item.dose === 'string' ? conv(item.dose) : '',
          unit:
            typeof item.unit === 'string' &&
            VALID_DOSE_UNITS.has(item.unit as ProductDoseUnit)
              ? (item.unit as ProductDoseUnit)
              : 'L/ha',
          formulacao: typeof item.formulacao === 'string' ? item.formulacao : '',
        }));
      if (prods.length > 0) result.caldaProdutos = prods;
      return;
    }
    if (k === 'droneChecklist' && typeof rawVal === 'object') {
      const obj = rawVal as Record<string, unknown>;
      const next = { ...defaults.droneChecklist };
      (Object.keys(next) as (keyof DroneChecklistState)[]).forEach((ck) => {
        if (typeof obj[ck] === 'boolean') next[ck] = obj[ck] as boolean;
      });
      result.droneChecklist = next;
      return;
    }
    if (k === 'droneMapa298' && typeof rawVal === 'object') {
      const obj = rawVal as Record<string, unknown>;
      const next = { ...defaults.droneMapa298 };
      (Object.keys(next) as (keyof Mapa298Fields)[]).forEach((mk) => {
        if (typeof obj[mk] === 'string') next[mk] = obj[mk] as string;
      });
      result.droneMapa298 = next;
      return;
    }
    if (k === 'dropletSamples') {
      if (Array.isArray(rawVal) && rawVal.length > 0) {
        const sanitized: DropletSampleInput[] = rawVal
          .slice(0, 60)
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item, idx) => ({
            id: typeof item.id === 'string' && item.id ? item.id : `s${idx + 1}`,
            position: typeof item.position === 'string' ? item.position : '',
            posicaoX: typeof item.posicaoX === 'string' ? conv(item.posicaoX, true) : '',
            estrato:
              typeof item.estrato === 'string' &&
              VALID_ESTRATOS.has(item.estrato as EstratoPapel)
                ? (item.estrato as EstratoPapel)
                : 'na',
            repeticao: typeof item.repeticao === 'string' ? item.repeticao : '1',
            count: typeof item.count === 'string' ? item.count : '',
            areaCm2: typeof item.areaCm2 === 'string' ? conv(item.areaCm2) : '',
            coveragePct:
              typeof item.coveragePct === 'string' ? conv(item.coveragePct) : '',
            stainDiameterMm:
              typeof item.stainDiameterMm === 'string'
                ? conv(item.stainDiameterMm)
                : '',
            dmvUm: typeof item.dmvUm === 'string' ? conv(item.dmvUm) : '',
            isControlCard: Boolean(item.isControlCard),
          }));
        if (sanitized.length > 0) {
          result.dropletSamples = sanitized;
        }
      }
      return;
    }

    if (typeof rawVal === 'string') {
      if (isNumericInputKey(k)) {
        result[k] = conv(rawVal, FIELD_SPECS[k].allowNegative);
      } else if (
        k === 'nozzlesPerRow' ||
        k === 'timeSecRep2' ||
        k === 'timeSecRep3' ||
        k === 'windGust' ||
        k === 'rainForecastHours' ||
        k === 'rainFreeLabelHours' ||
        k === 'droneAutonomyMin' ||
        k === 'droneLabelMinRate' ||
        k === 'droneLabelHeight' ||
        k === 'droneLabelSwath' ||
        k === 'droneMeasuredSwath' ||
        k === 'uniformityTargetDensity' ||
        k === 'uniformityTargetCoverage'
      ) {
        result[k] = conv(rawVal);
      } else {
        (result as unknown as Record<string, unknown>)[k] = rawVal;
      }
    }
  });

  return result;
}

function mergeLimiares(raw: unknown): LimiaresMap {
  const base = cloneDefaultLimiares();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  (Object.keys(base) as LimiarKey[]).forEach((k) => {
    const val = obj[k];
    if (
      typeof val === 'number' &&
      Number.isFinite(val) &&
      val >= base[k].min &&
      val <= base[k].max
    ) {
      base[k] = { ...base[k], valor: val };
    }
  });
  return base;
}

function sanitizeCustomNozzles(raw: unknown): BicoCatalogo[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is BicoCatalogo =>
      Boolean(
        item &&
          typeof item === 'object' &&
          typeof (item as BicoCatalogo).id === 'string' &&
          typeof (item as BicoCatalogo).qRef === 'number'
      )
  );
}

function sanitizeHistorico(
  raw: unknown,
  targetLang: Language
): RegistroHistorico[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 100)
    .filter(
      (item): item is RegistroHistorico =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof (item as RegistroHistorico).id === 'string' &&
            (item as RegistroHistorico).inputs &&
            typeof (item as RegistroHistorico).inputs === 'object'
        )
    )
    .map((item) => ({
      ...item,
      inputs: mergeInputsWithDefaults(
        item.inputs as unknown as Record<string, unknown>,
        targetLang,
        targetLang
      ),
      alertas: Array.isArray(item.alertas) ? item.alertas : [],
      fontesUsadas: Array.isArray(item.fontesUsadas) ? item.fontesUsadas : [],
      observacoes: typeof item.observacoes === 'string' ? item.observacoes : '',
    }));
}
