import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { idiomaDoRegistro } from './relatorio/planilha';
import { lengthCm_to_m, lengthM_to_cm, tireNominalWidth_m } from 'pulverizacalc-core';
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
  segueOutro,
} from './utils/formatting';
import { runGoldenTests } from './utils/goldenTests';
import {
  carregarEstadoSalvo,
  criarPacote,
  gravarRegistrosEFavoritos,
  lerFavoritosArmazenados,
  lerImportacao,
  lerRegistrosArmazenados,
  montarEstado,
  salvarEstado,
  type EstadoApp,
} from './persistencia/estado';
import {
  cloneInputs,
  convertInputsLanguage,
  mergeInputsWithDefaults,
  mergeLimiares,
} from './persistencia/normalizar';

// Conta só existe no site publicado com servidor (npm run publicar:conta-nova); no HTML único o código nem entra no arquivo.
const Conta = import.meta.env.MODE === 'teste-conta' ? lazy(() => import('./conta/Conta')) : null;

interface InitialBootState {
  lang: Language;
  inputs: CalculatorInputs;
  limiares: LimiaresMap;
  customNozzles: BicoCatalogo[];
  historico: RegistroHistorico[];
  highContrast: boolean;
  docState: DocumentState;
  aviso: 'migrado' | 'corrompido' | 'versaoFutura' | null;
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
    aviso: null,
  };
  try {
    const { estado, aviso } = carregarEstadoSalvo(localStorage);
    if (!estado) return { ...fallback, aviso };
    return {
      lang: estado.language,
      inputs: estado.inputs,
      limiares: mergeLimiares(estado.limiares),
      customNozzles: estado.bicosCustom,
      historico: estado.historico,
      highContrast: estado.highContrast,
      docState: 'saved',
      aviso,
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

  // Registros de operação e favoritos têm dono próprio (RegistroOperacaoPanel, no localStorage); entram no estado na hora de salvar, exportar e imprimir.
  const montaEstadoAtual = (): EstadoApp =>
    montarEstado({
      language: lang,
      inputs,
      limiares,
      bicosCustom: customNozzles,
      historico,
      highContrast,
      registrosOperacao: lerRegistrosArmazenados(localStorage),
      favoritos: lerFavoritosArmazenados(localStorage),
    });

  // Debounced auto-save (500ms) to localStorage under pulverizacalc:v2 (versioned)
  useEffect(() => {
    if (isFirstAutoSave.current) {
      isFirstAutoSave.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      try {
        salvarEstado(localStorage, montaEstadoAtual());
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

  // Aviso da leitura do navegador (dado migrado, ilegível ou de versão futura). O dado antigo fica guardado em pulverizacalc:backup:*.
  useEffect(() => {
    if (!initialBoot.aviso) return;
    const pt = initialBoot.lang === 'pt';
    if (initialBoot.aviso === 'migrado') triggerToast(t.status.toastMigrated);
    else if (initialBoot.aviso === 'corrompido')
      triggerToast(pt ? 'Dados salvos ilegíveis: uma cópia foi guardada e o app abriu com o exemplo.' : 'Saved data unreadable: a copy was kept and the app opened with the example.', true);
    else triggerToast(pt ? 'Dados salvos de uma versão mais nova: uma cópia foi guardada e o app abriu com o exemplo.' : 'Saved data from a newer version: a copy was kept and the app opened with the example.', true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // Velocidade e capacidade medidas alimentam as outras telas enquanto a pessoa não digitar outro valor lá.
  const medidoAntes = useRef<Partial<Record<'speed' | 'operationalCapacity', number | null>>>({});
  const { speedKmh, effectiveCapacity } = results.speedCapacity;
  useEffect(() => {
    const antes = medidoAntes.current;
    medidoAntes.current = { speed: speedKmh, operationalCapacity: effectiveCapacity };
    setInputs((prev) => {
      const next = { ...prev };
      for (const [campo, medido] of [['speed', speedKmh], ['operationalCapacity', effectiveCapacity]] as const) {
        const texto = medido === null ? '' : formatNumber(medido, lang, 2);
        const velho = antes[campo];
        if (texto !== '' && velho !== medido && segueOutro(prev[campo], velho == null ? '' : formatNumber(velho, lang, 2), lang)) next[campo] = texto;
      }
      return next;
    });
    // só quando a medição muda; trocar de idioma já converte os campos
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speedKmh, effectiveCapacity]);

  const handleChangeInput = (field: keyof CalculatorInputs, value: string) => {
    setInputs((prev) => {
      const next: CalculatorInputs = {
        ...prev,
        [field]: value,
      };
      // Mesmo dado em duas telas: o segundo acompanha até ser digitado diferente.
      if (field === 'targetVolume' && segueOutro(prev.sprayVolume, prev.targetVolume, lang)) next.sprayVolume = value;
      if (field === 'boomWidth' && segueOutro(prev.simPassWidth, prev.boomWidth, lang)) next.simPassWidth = value;
      if (field === 'nominalNozzleFlow' || field === 'referencePressure') {
        next.nozzleIsoCode = 'custom';
      }
      if (field === 'productDose' && prev.caldaProdutos.length > 0) {
        next.caldaProdutos = prev.caldaProdutos.map((p, idx) =>
          idx === 0 ? { ...p, dose: value } : p
        );
      }
      if (field === 'tireSpec' || field === 'frontTireSpec') {
        const larguraM = tireNominalWidth_m(value);
        if (larguraM !== null) {
          next[field === 'tireSpec' ? 'tireWidth' : 'frontTireWidth'] =
            prev.tireWidthUnit === 'cm'
              ? formatNumber(lengthM_to_cm(larguraM), lang, 1, { trimTrailingZeros: true })
              : formatNumber(larguraM, lang, 3, { trimTrailingZeros: true });
        }
      }
      if (
        field === 'tireWidthUnit' &&
        (value === 'm' || value === 'cm') &&
        value !== prev.tireWidthUnit
      ) {
        for (const k of ['tireWidth', 'frontTireWidth'] as const) {
          const largura = parseStrictNumber(prev[k], lang);
          if (!largura.ok) continue;
          next[k] =
            value === 'cm'
              ? formatNumber(lengthM_to_cm(largura.value), lang, 1, { trimTrailingZeros: true })
              : formatNumber(lengthCm_to_m(largura.value), lang, 3, { trimTrailingZeros: true });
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
      salvarEstado(localStorage, montaEstadoAtual());
      setDocState('saved');
      triggerToast(t.status.toastSaved);
    } catch {
      triggerToast(t.status.toastCorruptError, true);
    }
  };

  /** Aplica um estado já validado (importação ou leitura do navegador). Só é chamado com estado íntegro. */
  const aplicarEstado = (estado: EstadoApp, gravaRegistros: boolean) => {
    setLang(estado.language);
    setInputs(estado.inputs);
    setLimiares(mergeLimiares(estado.limiares));
    setCustomNozzles(estado.bicosCustom);
    setHistorico(estado.historico);
    setHighContrast(estado.highContrast);
    if (gravaRegistros) {
      try {
        gravarRegistrosEFavoritos(localStorage, estado);
      } catch {
        // sem espaço no navegador: o restante do estado já foi aplicado
      }
    }
    setDocState('saved');
  };

  const handleRestoreSaved = () => {
    try {
      const { estado, aviso } = carregarEstadoSalvo(localStorage);
      if (!estado) {
        triggerToast(aviso ? t.status.toastCorruptError : t.status.toastNoSaved, aviso !== null);
        return;
      }
      aplicarEstado(estado, false);
      triggerToast(aviso === 'migrado' ? t.status.toastMigrated : t.status.toastRestored);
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
      idiomaDoRegistro(rec.inputs, lang),
      lang
    );
    setInputs(restored);
    setDocState('saved');
    triggerToast(t.status.toastRestored);
  };

  const handleDeleteHistory = (id: string) => {
    setHistorico((prev) => prev.filter((item) => item.id !== id));
  };

  const handleExportJsonBackup = async () => {
    const pacote = await criarPacote(montaEstadoAtual());
    const blob = new Blob([JSON.stringify(pacote, null, 2)], {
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
        ? `Backup JSON exportado${pacote.hash ? ` (conferência ${pacote.hash.slice(0, 12)})` : ''}.`
        : `JSON backup exported${pacote.hash ? ` (check ${pacote.hash.slice(0, 12)})` : ''}.`
    );
  };

  const handleImportJsonBackup = async (rawText: string) => {
    const r = await lerImportacao(rawText, lang);
    if (!r.ok) {
      triggerToast(r.mensagem, true);
      return;
    }
    aplicarEstado(r.estado, true);
    triggerToast(r.versaoOrigem === SCHEMA_VERSION ? t.status.toastRestored : t.status.toastMigrated);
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
      {import.meta.env.MODE.startsWith('teste') && (
        <p role="note" className="shrink-0 px-3 py-1 text-center text-[11px] font-semibold bg-[#FEF8E7] text-[#5C3D00] border-b border-[#E6B84C]">
          {lang === 'pt' ? 'Versão de teste, em validação. Confira os resultados antes de usar no campo.' : 'Test version, under validation. Check the results before field use.'}
        </p>
      )}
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
        conta={
          Conta && (
            <Suspense fallback={null}>
              <Conta lang={lang} obterPacote={() => criarPacote(montaEstadoAtual())} abrirPacote={handleImportJsonBackup} />
            </Suspense>
          )
        }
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
              errors={errors}
              sampleErrors={sampleErrors}
              estado={montaEstadoAtual()}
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

