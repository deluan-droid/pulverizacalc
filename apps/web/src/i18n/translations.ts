import { ISO_10625 } from '../data/bicos';
import {
  CropType,
  FanAngle,
  FilterMesh,
  Language,
  NozzleIsoCode,
  NozzleType,
  PaperType,
  ScreenId,
} from '../types/calculator';

export interface ConceptEntry {
  term: string;
  definition: string;
}

export interface ScreenText {
  title: string;
  subtitle: string;
  croquiTitle: string;
  observations: string[];
  concepts: ConceptEntry[];
  formulaRef: string;
}

export const TRANSLATIONS: Record<
  Language,
  {
    appName: string;
    appSubtitle: string;
    menu: {
      file: string;
      newCalc: string;
      loadExample: string;
      saveBrowser: string;
      restoreSaved: string;
      printReport: string;
      view: string;
      showCroqui: string;
      showNotes: string;
      language: string;
      portuguese: string;
      english: string;
      help: string;
      concepts: string;
      howCalculated: string;
      goldenTests: string;
      sources: string;
      about: string;
      highContrast: string;
    };
    sidebar: {
      groupSpraying: string;
      groupManagement: string;
      items: Record<ScreenId, string>;
    };
    common: {
      inputsHeader: string;
      resultsHeader: string;
      calculateBtn: string;
      exampleBtn: string;
      howCalculatedTitle: string;
      formulaLabel: string;
      substitutionLabel: string;
      referenceLabel: string;
      observationsTitle: string;
      attentionTitle: string;
      conceptsTitle: string;
      close: string;
      invalidPrompt: string;
      syncSpeedPrefix: string;
      syncCapacityPrefix: string;
      syncTargetVolumePrefix: string;
      simulationBanner: string;
    };
    status: {
      ready: string;
      screenLabel: string;
      languageLabel: string;
      stateLabel: string;
      testsLabel: string;
      testsOk: string;
      testsFail: string;
      states: {
        example: string;
        edited: string;
        saved: string;
        new: string;
      };
      toastSaved: string;
      toastRestored: string;
      toastMigrated: string;
      toastNoSaved: string;
      toastSchemaError: string;
      toastCorruptError: string;
      toastCopied: string;
    };
    inputs: {
      nozzleFlow: string;
      speed: string;
      nozzleSpacing: string;
      targetVolume: string;
      distance: string;
      timeSec: string;
      boomWidth: string;
      fieldEfficiency: string;
      nominalNozzleFlow: string;
      referencePressure: string;
      workingPressure: string;
      measuredNozzleFlow: string;
      productDose: string;
      sprayVolume: string;
      area: string;
      tankCapacity: string;
      temperature: string;
      humidity: string;
      windSpeed: string;
      altitude: string;
      operationalCapacity: string;
      refillTimeMin: string;
      simPassWidth: string;
      simPassOverlapPct: string;
      simGuidanceError: string;
      droneTargetVolume: string;
      droneSpeed: string;
      droneSwathWidth: string;
      droneTankCapacity: string;
    };
    context: {
      panelTitle: string;
      panelHint: string;
      cropLabel: string;
      customCropLabel: string;
      customCropPlaceholder: string;
      cropRowSpacingLabel: string;
      cropRowSpacingHint: string;
      boomHeightLabel: string;
      plantHeightLabel: string;
      fieldPlotLabel: string;
      fieldPlotPlaceholder: string;
      equipmentTypeLabel: string;
      equipmentTypes: {
        selfPropelled: string;
        mountedTractor: string;
      };
      sprayerModelLabel: string;
      sprayerModelPlaceholder: string;
      trackWidthLabel: string;
      tireSpecLabel: string;
      tireSpecPlaceholder: string;
      tireWidthLabel: string;
      tireClearanceTitle: string;
      hypothesisLabel: string;
      hypothesisText: string;
      hypothesisMultipleNote: string;
      leftMinClearanceLabel: string;
      rightMinClearanceLabel: string;
      centeredClearanceLabel: string;
      crushingSafeBadge: string;
      crushingRiskBadge: string;
      crushingOverlapText: string;
      groundClearanceLabel: string;
      crops: Record<CropType, string>;
    };
    nozzleSelector: {
      sectionTitle: string;
      nozzleTypeLabel: string;
      fanAngleLabel: string;
      isoCodeLabel: string;
      filterMeshLabel: string;
      autoFillHint: string;
      customAutoHint: string;
      types: Record<NozzleType, string>;
      angles: Record<FanAngle, string>;
      isoColors: Record<Exclude<NozzleIsoCode, 'custom'>, string>;
      isoCustomOption: string;
      meshes: Record<FilterMesh, string>;
    };
    screens: Record<Exclude<ScreenId, 'report' | 'settings' | 'sources'>, ScreenText>;
    results: {
      calibration: {
        actualVolume: string;
        deviation: string;
        requiredFlow: string;
        classification: string;
        withinTolerance: string;
        outsideTolerance: string;
        warnOutsideTolerance: string;
      };
      speedCapacity: {
        speedKmh: string;
        speedMs: string;
        effectiveCapacity: string;
        theoreticalCapacity: string;
        timePerHa: string;
        areaIn8h: string;
        warnHighSpeed: string;
        warnLowEff: string;
      };
      nozzles: {
        sizingTitle: string;
        regulationTitle: string;
        wearTitle: string;
        requiredFlow: string;
        nozzleCount: string;
        totalBoomFlow: string;
        rowsCovered: string;
        rowsUnit: string;
        selectedNozzleSummary: string;
        correctedNominal: string;
        regulationDeviation: string;
        requiredPressure: string;
        wearPct: string;
        statusOk: string;
        statusReplace: string;
        statusClog: string;
        warnRegulationRange: string;
        warnReplace: string;
        warnClog: string;
        warnSpacingMismatch: string;
      };
      dilutionTank: {
        totalMix: string;
        totalProduct: string;
        totalWater: string;
        solidNote: string;
        tankLoads: string;
        tanksSummaryFullOnly: string;
        tanksSummaryWithPartial: string;
        productPerFullTank: string;
        waterPerFullTank: string;
        partialLoadTitle: string;
        partialMix: string;
        partialProduct: string;
        partialWater: string;
        noPartialLoad: string;
        warnPartialLoad: string;
      };
      weatherDeltaT: {
        pressureKpa: string;
        wetBulb: string;
        deltaT: string;
        referenceBandsTitle: string;
        referenceBandsSummary: string;
        neutralWithin: string;
        neutralOutside: string;
        reasons: Record<string, string>;
      };
      operationSim: {
        totalMix: string;
        refills: string;
        refillsDetail: string;
        applicationTime: string;
        totalTime: string;
        refillDowntime: string;
        autonomyArea: string;
        autonomyTime: string;
        warnLowAutonomy: string;
        warnHighDowntime: string;
      };
      droneSprayer: {
        totalRequiredFlow: string;
        areaPerTank: string;
        sprayTimePerTank: string;
        theoreticalCapacity: string;
        neutralNotice: string;
        warnLowVolume: string;
        warnHighSpeed: string;
        warnShortTankTime: string;
      };
      dropletUniformity: {
        neutralBadge: string;
        densityUnit: string;
        sampleCountLabel: string;
        densityBlockTitle: string;
        densityMean: string;
        densityMinMax: string;
        densityStdDev: string;
        densityCv: string;
        coverageBlockTitle: string;
        coverageMean: string;
        coverageMinMax: string;
        coverageStdDev: string;
        coverageCv: string;
        stainBlockTitle: string;
        stainMean: string;
        stainMinMax: string;
        stainNone: string;
        stainNoConversionNote: string;
        targetsBlockTitle: string;
        targetDensityDiff: string;
        targetCoverageDiff: string;
        targetDiffSuffix: string;
        requiresTwoSamples: string;
        cvZeroMeanNote: string;
        perSampleTableTitle: string;
        colSample: string;
        colPosition: string;
        colCount: string;
        colArea: string;
        colDensity: string;
        colCoverage: string;
        colStainDiam: string;
      };
    };
    uniformityInputs: {
      paperTypeLabel: string;
      customPaperLabel: string;
      customPaperPlaceholder: string;
      paperTypes: Record<PaperType, string>;
      userMeasuredNotice: string;
      samplesTitle: string;
      samplesHint: string;
      addSampleBtn: string;
      removeSampleTitle: string;
      colNum: string;
      colPosition: string;
      positionPlaceholder: string;
      colCount: string;
      colArea: string;
      colCoverage: string;
      colStainDiam: string;
      optionalTargetsTitle: string;
      optionalTargetsHint: string;
      targetDensityLabel: string;
      targetCoverageLabel: string;
    };
    photoReader: {
      title: string;
      intro: string;
      openBtn: string;
      closeBtn: string;
      chooseFile: string;
      resolutionReduced: string;
      resolutionEffective: string;
      decodeError: string;
      cornersTitle: string;
      cornersHint: string;
      cornerNames: string[];
      cardWidth: string;
      cardHeight: string;
      spreadFactor: string;
      spreadHint: string;
      placeholderWidth: string;
      placeholderHeight: string;
      thresholdAuto: string;
      thresholdManualLabel: string;
      thresholdUsed: string;
      minArea: string;
      minAreaDefault: string;
      analyze: string;
      analyzing: string;
      fieldEmpty: string;
      fieldInvalid: string;
      fieldRange: string;
      blockedHint: string;
      overlayTitle: string;
      viewPhoto: string;
      viewMask: string;
      legend: string;
      resultTitle: string;
      resultNote: string;
      stainCount: string;
      noise: string;
      density: string;
      coverage: string;
      dv05: string;
      dv01: string;
      dv09: string;
      span: string;
      nmd: string;
      minDetectable: string;
      applyTo: string;
      cardOption: string;
      useValues: string;
      applied: string;
      warningsTitle: string;
      warnings: Record<string, string>;
      errors: Record<string, string>;
    };
    report: {
      title: string;
      subtitle: string;
      generatedAt: string;
      disclaimerNote: string;
      printBtn: string;
      copyBtn: string;
      copiedBtn: string;
      sectionCalibration: string;
      sectionSpeed: string;
      sectionNozzles: string;
      sectionUniformity: string;
      sectionDilution: string;
      sectionWeather: string;
      sectionSimulation: string;
      sectionDrone: string;
      sectionContext: string;
      incompleteSection: string;
      summaryHeader: string;
      inputsCol: string;
      outputsCol: string;
    };
    modals: {
      aboutTitle: string;
      aboutVersionLabel: string;
      aboutSchemaLabel: string;
      aboutFamily: string;
      aboutPurpose: string;
      aboutOfflineNotice: string;
      aboutBullets: string[];
      conceptsTitle: string;
      howCalculatedTitle: string;
      goldenTestsTitle: string;
      goldenTestsSummary: string;
      colCase: string;
      colExpected: string;
      colActual: string;
      colStatus: string;
      passed: string;
      failed: string;
      sourceTitle: string;
      sourceAuthor: string;
      sourceYear: string;
      sourceUrl: string;
      sourceTags: string;
      copyUrl: string;
    };
    knowledge: {
      factSource: string;
      appDefaultEditable: string;
      safetyAlert: string;
      viewSource: string;
      footerDisclaimer: string;
    };
    extras: {
      highContrastBadge: string;
      contextExtra: {
        stageLabel: string;
        stagePlaceholder: string;
        targetLabel: string;
        productTypeLabel: string;
        operatorLabel: string;
        rtLabel: string;
        rowPresetTag: string;
      };
      calibrationTabs: {
        regular: string;
        speed: string;
        collection: string;
        height: string;
      };
      weatherDecisionNotice: string;
      droneSdaNotice: string;
      paperLimitsTitle: string;
      paperLimitsBody: string;
      settingsTitle: string;
      settingsSubtitle: string;
      sourcesTitle: string;
      sourcesSubtitle: string;
      croquiViews: {
        front: string;
        side: string;
        top: string;
        iso: string;
        rear: string;
        illustration: string;
        technical: string;
        expand: string;
        closeModal: string;
        perspectiveNote: string;
        isoNote: string;
      };
      simHeatmap: {
        sectionTitle: string;
        profileLabel: string;
        profiles: {
          triangular: string;
          trapezoidal: string;
          uniforme: string;
        };
        syncBoomWidth: string;
        mapTitle: string;
        disclaimer: string;
        headlandLabel: string;
        refillPointLabel: string;
        passPrefix: string;
        scaleTitle: string;
        interiorCvLabel: string;
        totalCvLabel: string;
        meanRateLabel: string;
        minRateLabel: string;
        maxRateLabel: string;
        comparisonTitle: string;
        simCvRow: string;
        simTotalCvRow: string;
        paperCvRow: string;
        paperUnavailable: string;
        comparisonNote: string;
      };
    };
  }
> = {
  pt: {
    appName: 'PulverizaCalc',
    appSubtitle: 'Calculadora de Pulverização Agrícola',
    menu: {
      file: 'Arquivo',
      newCalc: 'Novo cálculo',
      loadExample: 'Carregar exemplo',
      saveBrowser: 'Salvar no navegador',
      restoreSaved: 'Restaurar salvo',
      printReport: 'Imprimir relatório',
      view: 'Exibir',
      showCroqui: 'Mostrar croqui',
      showNotes: 'Mostrar observações',
      language: 'Idioma',
      portuguese: 'Português (PT-BR)',
      english: 'English (EN)',
      help: 'Ajuda',
      concepts: 'Conceitos',
      howCalculated: 'Como foi calculado',
      goldenTests: 'Testes dourados',
      sources: 'Fontes técnicas',
      about: 'Sobre o PulverizaCalc',
      highContrast: 'Modo Sol (alto contraste)',
    },
    sidebar: {
      groupSpraying: 'Pulverização',
      groupManagement: 'Gestão e Referências',
      items: {
        calibration: 'Calibração',
        speedCapacity: 'Velocidade e capacidade',
        nozzles: 'Bicos',
        dropletUniformity: 'Uniformidade e gotas',
        dilutionTank: 'Diluição e tanque',
        weatherDeltaT: 'Clima e Delta T',
        operationSim: 'Simulação da operação',
        droneSprayer: 'Drone pulverizador',
        report: 'Histórico e Relatório',
        settings: 'Configurações (Limiares)',
        sources: 'Fontes técnicas',
      },
    },
    common: {
      inputsHeader: 'Entradas',
      resultsHeader: 'Resultados',
      calculateBtn: 'Calcular',
      exampleBtn: 'Exemplo',
      howCalculatedTitle: 'Como foi calculado',
      formulaLabel: 'Fórmula',
      substitutionLabel: 'Substituição com valores atuais',
      referenceLabel: 'Fonte / Referência',
      observationsTitle: 'Observações',
      attentionTitle: 'Atenção',
      conceptsTitle: 'Conceitos',
      close: 'Fechar',
      invalidPrompt:
        'Corrija ou preencha os campos destacados na seção Entradas para exibir resultados válidos.',
      syncSpeedPrefix: 'Usar velocidade medida',
      syncCapacityPrefix: 'Usar Ce calculada',
      syncTargetVolumePrefix: 'Usar volume-alvo',
      simulationBanner:
        'Simulação: não substitui o receituário agronômico, a bula do produto nem a orientação do Responsável Técnico (RT). Confira dose registrada, EPI e condições no momento da aplicação.',
    },
    status: {
      ready: 'Sem erro de campo',
      screenLabel: 'Tela',
      languageLabel: 'Idioma',
      stateLabel: 'Estado',
      testsLabel: 'Testes',
      testsOk: 'OK',
      testsFail: 'FALHA',
      states: {
        example: 'Exemplo carregado',
        edited: 'Editado',
        saved: 'Salvo no navegador',
        new: 'Novo cálculo',
      },
      toastSaved: 'Dados salvos no navegador (localStorage).',
      toastRestored: 'Último cálculo salvo restaurado.',
      toastMigrated: 'Dados legados migrados com sucesso para o esquema atual.',
      toastNoSaved: 'Nenhum cálculo salvo encontrado no navegador.',
      toastSchemaError: 'E010: Versão de dados incompatível (schema_version).',
      toastCorruptError: 'E011: Dados salvos corrompidos ou inválidos no navegador.',
      toastCopied: 'Resumo copiado para a área de transferência.',
    },
    inputs: {
      nozzleFlow: 'Vazão coletada por bico',
      speed: 'Velocidade de trabalho',
      nozzleSpacing: 'Espaçamento entre bicos',
      targetVolume: 'Volume-alvo de calda',
      distance: 'Distância percorrida',
      timeSec: 'Tempo medido',
      boomWidth: 'Largura da barra',
      fieldEfficiency: 'Eficiência de campo',
      nominalNozzleFlow: 'Vazão nominal de catálogo da ponta',
      referencePressure: 'Pressão de referência do catálogo',
      workingPressure: 'Pressão de trabalho',
      measuredNozzleFlow: 'Vazão medida do bico usado',
      productDose: 'Dose do produto',
      sprayVolume: 'Volume de calda',
      area: 'Área a pulverizar',
      tankCapacity: 'Capacidade do tanque',
      temperature: 'Temperatura do ar (bulbo seco)',
      humidity: 'Umidade relativa do ar',
      windSpeed: 'Velocidade do vento',
      altitude: 'Altitude do local',
      operationalCapacity: 'Capacidade operacional efetiva',
      refillTimeMin: 'Tempo por reabastecimento',
      simPassWidth: 'Largura da passada / faixa',
      simPassOverlapPct: 'Sobreposição entre passadas',
      simGuidanceError: 'Erro de guiagem entre passadas',
      droneTargetVolume: 'Volume-alvo de aplicação',
      droneSpeed: 'Velocidade de voo',
      droneSwathWidth: 'Largura da faixa efetiva',
      droneTankCapacity: 'Capacidade do tanque do drone',
    },
    context: {
      panelTitle: 'Cultura e equipamento, especificações do usuário',
      panelHint: 'Contexto compartilhado (sem indicação de produto ou dose)',
      cropLabel: 'Cultura',
      customCropLabel: 'Cultura informada pelo usuário',
      customCropPlaceholder: 'Ex.: Sorgo, Girassol...',
      cropRowSpacingLabel: 'Espaçamento entre linhas da cultura',
      cropRowSpacingHint: '≠ espaçamento entre bicos',
      boomHeightLabel: 'Altura da barra sobre o alvo',
      plantHeightLabel: 'Altura da planta',
      fieldPlotLabel: 'Talhão / identificação (opcional)',
      fieldPlotPlaceholder: 'Ex.: Talhão 01',
      equipmentTypeLabel: 'Equipamento de aplicação',
      equipmentTypes: {
        selfPropelled: 'Autopropelido',
        mountedTractor: 'Trator + montado',
      },
      sprayerModelLabel: 'Modelo do pulverizador',
      sprayerModelPlaceholder: 'Ex.: Autopropelido 24 m',
      trackWidthLabel: 'Bitola',
      tireSpecLabel: 'Pneu',
      tireSpecPlaceholder: 'Ex.: 380/90 R46',
      tireWidthLabel: 'Largura do pneu / roda',
      tireClearanceTitle: 'Folga pneu × linha da cultura (análise geométrica)',
      hypothesisLabel: 'Hipótese adotada',
      hypothesisText:
        'Melhor deslocamento lateral possível, com as folgas das rodas esquerda e direita igualadas (as duas rodas só centram juntas na entrelinha quando a bitola é múltiplo do espaçamento entre linhas).',
      hypothesisMultipleNote:
        'Bitola múltipla do espaçamento: as duas rodas centram juntas na entrelinha.',
      leftMinClearanceLabel: 'Folga mín. real (roda esq.)',
      rightMinClearanceLabel: 'Folga mín. real (roda dir.)',
      centeredClearanceLabel: 'Folga se centrada (E − Wp)/2',
      crushingSafeBadge: 'Sem sobreposição à linha',
      crushingRiskBadge: 'Risco de amassamento',
      crushingOverlapText:
        'Sobreposição geométrica de {cm} cm sobre a linha da cultura, risco de amassamento (análise geométrica, sem indicação de produto ou dose).',
      groundClearanceLabel: 'Vão livre',
      crops: {
        soybean: 'Soja',
        corn: 'Milho',
        cotton: 'Algodão',
        bean: 'Feijão',
        wheat: 'Trigo',
        sugarcane: 'Cana-de-açúcar',
        coffee: 'Café',
        pasture: 'Pastagem',
        vegetables: 'Hortaliças',
        other: 'Outra',
      },
    },
    nozzleSelector: {
      sectionTitle: 'Seleção da ponta e filtro (especificação)',
      nozzleTypeLabel: 'Tipo de ponta',
      fanAngleLabel: 'Ângulo do leque',
      isoCodeLabel: 'Código ISO / tamanho',
      filterMeshLabel: 'Malha do filtro',
      autoFillHint: 'Ao escolher um código ISO, preenche entradas 5 e 6 (3,0 bar).',
      customAutoHint: 'Edição manual nas entradas 5/6 altera para Personalizada.',
      types: {
        flatFan: 'Leque plano',
        airInductionFlatFan: 'Leque plano com indução de ar',
        twinFlatFan: 'Leque duplo',
        hollowCone: 'Cone vazio',
        fullCone: 'Cone cheio',
        directedJet: 'Jato dirigido',
        custom: 'Personalizada do usuário',
      },
      angles: {
        '65': '65°',
        '80': '80°',
        '110': '110°',
        '120': '120°',
      },
      isoColors: Object.fromEntries(
        ISO_10625.map((item) => [
          item.tamanho,
          `${item.tamanho} ${item.corPt}: ${item.vazao3BarLMin.toFixed(2).replace('.', ',')} L/min @ 3 bar`,
        ])
      ) as Record<Exclude<NozzleIsoCode, 'custom'>, string>,
      isoCustomOption: 'Personalizada (especificação do usuário)',
      meshes: {
        unknown: 'Não informado',
        '50': '50 mesh',
        '80': '80 mesh',
        '100': '100 mesh',
      },
    },
    screens: {
      calibration: {
        title: 'Calibração do Pulverizador',
        subtitle:
          'Verificação da taxa de aplicação atual em campo frente ao volume-alvo.',
        croquiTitle: 'Croqui esquemático, Barra e coleta de vazão por bico',
        formulaRef:
          'FAO / Embrapa / ASABE EP389, Equação fundamental de calibração de barras hidráulicas.',
        observations: [
          'Colete a vazão de pelo menos 4 bicos ao longo da barra por 60 segundos com água limpa e rotação nominal da TDP/bomba.',
          'Meça a velocidade real no próprio talhão em condição de solo e carga representativas da operação.',
          'Desvios além da tolerância definida em Configurações (padrão ±5%) indicam conferir pressão (dentro da faixa da ponta), velocidade e pontas, conforme orientação técnica.',
        ],
        concepts: [
          {
            term: 'Volume de aplicação (L/ha)',
            definition:
              'Quantidade total de calda distribuída por hectare de área tratada.',
          },
          {
            term: 'Fator 600',
            definition:
              'Constante de conversão dimensional que relaciona L/min, km/h e m para obter L/ha (10.000 m²/ha ÷ (1.000 m/km ÷ 60 min/h) = 600).',
          },
          {
            term: 'Tolerância de ±5%',
            definition:
              'Faixa de referência técnica adotada na verificação de calibração em barra.',
          },
        ],
      },
      speedCapacity: {
        title: 'Velocidade e Capacidade Operacional',
        subtitle:
          'Determinação da velocidade real de deslocamento e do rendimento operacional efetivo.',
        croquiTitle:
          'Croqui esquemático, Pista cronometrada e faixa de trabalho da barra',
        formulaRef:
          'ASABE EP496.3 / Mialhe, Capacidade de campo efetiva de máquinas agrícolas.',
        observations: [
          'Demarque uma pista plana ou representativa do talhão (ex.: 50 m ou 100 m) e cronometre o conjunto já embalado antes da marca inicial.',
          'A eficiência de campo contempla manobras de cabeceira e sobreposição de passadas (valores típicos entre 65% e 80% para barras).',
          'Velocidades acima de 14 km/h sem barra estabilizada elevam a oscilação vertical dos bicos e o potencial de deriva.',
        ],
        concepts: [
          {
            term: 'Capacidade operacional máxima teórica (ha/h)',
            definition:
              'Rendimento contínuo calculado apenas com velocidade e largura da barra, sem perdas de manobra.',
          },
          {
            term: 'Capacidade operacional efetiva (Ce)',
            definition:
              'Área trabalhada por hora considerando o fator de eficiência de campo (exclui paradas externas de abastecimento).',
          },
          {
            term: 'Eficiência de campo (%)',
            definition:
              'Relação percentual entre o tempo produtivo com barra acionada e o tempo total dentro do talhão.',
          },
        ],
      },
      nozzles: {
        title: 'Bicos: Regulagem e Desgaste',
        subtitle:
          'Separação entre regulagem (requerida × nominal corrigida por pressão) e desgaste (medida × nominal corrigida).',
        croquiTitle:
          'Croqui esquemático, Pontas na barra, pressão de trabalho e inspeção de vazão',
        formulaRef:
          'ISO 10625 / ANDEF / Embrapa, Relação vazão-pressão em pontas hidráulicas (q₂ = q₁·√(P₂/P₁)) e critério de desgaste de +10%.',
        observations: [
          'Regulagem compara a vazão requerida para o alvo contra a vazão nominal da ponta corrigida para a pressão de trabalho atual.',
          'Desgaste compara a vazão medida do bico usado contra a vazão nominal corrigida à mesma pressão de trabalho, evitando confundir erro de regulagem com desgaste de orifício.',
          'Substitua o conjunto de pontas quando o desgaste superar +10%; vazões abaixo de −10% indicam possível entupimento de bico/pré-filtro ou erro de manômetro.',
        ],
        concepts: [
          {
            term: 'Vazão nominal corrigida (L/min)',
            definition:
              'Vazão de catálogo da ponta ajustada da pressão de referência para a pressão de trabalho pela lei da raiz quadrada: q_nom × √(P_trab / P_ref).',
          },
          {
            term: 'Pressão necessária (bar)',
            definition:
              'Pressão teórica para que a ponta escolhida entregue exatamente a vazão requerida: P_trab × (q_req / q_nom_corr)².',
          },
          {
            term: 'Desgaste de orifício (%)',
            definition:
              'Diferença percentual entre a vazão medida na ponta usada e a vazão nominal corrigida à mesma pressão.',
          },
        ],
      },
      dropletUniformity: {
        title: 'Uniformidade e Gotas (Papel Sensível)',
        subtitle:
          'Estatística descritiva de densidade, cobertura e dispersão amostral entre cartões informados pelo usuário.',
        croquiTitle:
          'Croqui esquemático, Cartões na planta, manchas e área de 1 cm² na lupa',
        formulaRef:
          'Estatística descritiva amostral (n − 1) para densidade (gotas/cm²), cobertura (%) e coeficiente de variação (CV%).',
        observations: [
          'Manuseie os papéis sensíveis com luvas secas e proteja-os da umidade antes e imediatamente após a coleta.',
          'Registre em cada amostra a posição na barra, o terço da planta/altura e a orientação do cartão.',
          'Digitalize ou fotografe os cartões logo após a secagem para manter registro auditável junto à contagem manual ou ao aplicativo externo.',
          'Repita amostragens em múltiplos pontos ao longo da barra e em diferentes níveis do dossel para representar a variabilidade espacial.',
          'Interprete os valores descritivos sempre em conjunto com a bula do produto, as especificações do fabricante do papel e o Responsável Técnico (RT).',
        ],
        concepts: [
          {
            term: 'Densidade de manchas (gotas/cm²)',
            definition:
              'Razão entre a contagem de manchas informada pelo usuário e a área analisada do cartão (contagem / área em cm²).',
          },
          {
            term: 'Desvio-padrão amostral (n − 1) e CV (%)',
            definition:
              'Medidas descritivas de dispersão entre cartões válidos (requer ao menos 2 amostras); CV (%) = (desvio-padrão / média) × 100.',
          },
          {
            term: 'Diâmetro de mancha vs. diâmetro real de gota',
            definition:
              'A mancha no papel resulta do espalhamento líquido após o impacto; o PulverizaCalc resume apenas a dimensão informada da mancha, sem assumir fator de espalhamento nem estimar DMV.',
          },
        ],
      },
      dilutionTank: {
        title: 'Diluição e Planejamento de Tanque',
        subtitle:
          'Cálculo separado para formulações líquidas (L/ha) e sólidas (kg/ha), com água exata por carga.',
        croquiTitle:
          'Croqui esquemático, Preparo de calda, tanque e fracionamento de cargas',
        formulaRef:
          'Estequiometria volumétrica de calda, dose e volume definidos pelo receituário agronômico e bula.',
        observations: [
          'A dose do produto e o volume de calda devem seguir estritamente o receituário agronômico, a bula do fabricante e a orientação do Responsável Técnico (RT).',
          'Em formulações líquidas (L/ha), o volume de água descontado corresponde ao volume do produto adicionado; em formulações sólidas (kg/ha), o deslocamento volumétrico do sólido é desprezado (água ≈ calda).',
          'Em cargas parciais, confira o visor de nível do tanque antes da adição do produto e respeite a sequência de mistura da bula e uso de EPI.',
        ],
        concepts: [
          {
            term: 'Dose líquida (L/ha) vs. sólida (kg/ha)',
            definition:
              'Produtos líquidos somam volume diretamente à calda (Água = Calda − Produto); pós/grânulos em kg/ha mantêm Água ≈ Calda.',
          },
          {
            term: 'Água por tanque cheio (L)',
            definition:
              'Volume de água limpa necessário em cada carga completa para atingir o volume final igual à capacidade do tanque.',
          },
          {
            term: 'Carga parcial',
            definition:
              'Fração restante de calda, produto e água para completar a área sem excedente ao final do talhão.',
          },
        ],
      },
      weatherDeltaT: {
        title: 'Clima e Delta T (Psicrometria com Altitude)',
        subtitle:
          'Pressão atmosférica pela altitude, bulbo úmido psicrométrico (FAO-56) e comparação com faixas de referência.',
        croquiTitle:
          'Croqui esquemático, Altitude, pressão atmosférica, psicrometria e vento na barra',
        formulaRef:
          'Psicrometria FAO-56: pressão atmosférica pela altitude, pressão de vapor de saturação e equação psicrométrica resolvida por bisseção.',
        observations: [
          'Os parâmetros exibidos servem apenas como referência física de evaporação e deriva; a decisão de aplicar cabe exclusivamente ao Responsável Técnico (RT), ao receituário agronômico e à bula do produto.',
          'A altitude altera a pressão atmosférica local e o coeficiente psicrométrico (γ = 0,000665·P), modificando a temperatura de bulbo úmido e o Delta T.',
          'Faixas de referência usualmente citadas em literatura técnica: Delta T entre 2 °C e 8 °C, umidade relativa ≥ 55% e vento entre 3 e 10 km/h.',
        ],
        concepts: [
          {
            term: 'Pressão atmosférica estimada (kPa)',
            definition:
              'Pressão atmosférica calculada a partir da altitude do local (FAO-56): 101,325 × ((293 − 0,0065 × h) / 293)^5,26.',
          },
          {
            term: 'Bulbo úmido psicrométrico (Tw)',
            definition:
              'Temperatura de equilíbrio evaporativo obtida iterativamente pela equação psicrométrica dependente da pressão local: es(Tw) − γ·(T − Tw) = ea.',
          },
          {
            term: 'Delta T (T − Tw)',
            definition:
              'Diferença entre a temperatura de bulbo seco e a de bulbo úmido, indicativa da taxa evaporativa do ambiente sobre gotas.',
          },
        ],
      },
      operationSim: {
        title: 'Simulação Operacional da Pulverização',
        subtitle:
          'Estimativa logística de reabastecimentos, autonomia por tanque e tempo total com paradas.',
        croquiTitle:
          'Croqui esquemático, Ciclo operacional de campo e logística de reabastecimento',
        formulaRef:
          'Balanço logístico operacional, tempos produtivos de aplicação vs. paradas de abastecimento.',
        observations: [
          'Esta simulação estima apenas tempos e número de cargas para apoio ao planejamento logístico.',
          'Reduzir o tempo de parada com apoio de abastecimento próximo ao talhão impacta diretamente o tempo total da operação.',
          'Considere adicionalmente deslocamentos entre talhões, limpeza de filtros e lavagem do circuito ao programar o turno.',
        ],
        concepts: [
          {
            term: 'Autonomia por tanque (ha e min)',
            definition:
              'Área coberta e tempo contínuo de pulverização por carga completa do tanque.',
          },
          {
            term: 'Reabastecimentos em operação',
            definition:
              'Número de paradas após a carga inicial para completar o volume total de calda calculado.',
          },
          {
            term: 'Tempo total com paradas',
            definition:
              'Soma do tempo líquido de pulverização com o tempo acumulado das paradas de reabastecimento.',
          },
        ],
      },
      droneSprayer: {
        title: 'Drone Pulverizador (RPA Agrícola)',
        subtitle:
          'Dimensionamento de vazão requerida, autonomia por tanque e capacidade máxima teórica em aplicações com drone.',
        croquiTitle:
          'Croqui esquemático, Aeronave RPA, downwash, leques e faixa efetiva',
        formulaRef:
          'Portaria MAPA nº 298/2021 / ANAC RBAC-E nº 94 / Equação de vazão em faixa efetiva de aplicação aérea.',
        observations: [
          'A operação com drone pulverizador (RPA) exige bula/registro compatível com aplicação aérea/RPA, receituário agronômico, piloto habilitado e cumprimento das normas do MAPA, ANAC e DECEA.',
          'A largura da faixa efetiva depende da altura de voo, do espectro de gotas, do downwash dos rotores e do vento cruzado; valide a uniformidade em campo com papéis hidrossensíveis.',
          'A capacidade operacional máxima teórica não inclui o tempo de pouso, troca de baterias, reabastecimento de calda e deslocamento até a cabeceira.',
        ],
        concepts: [
          {
            term: 'Faixa efetiva de deposição (m)',
            definition:
              'Largura útil entre passadas paralelas na qual a sobreposição do downwash garante cobertura uniforme do alvo.',
          },
          {
            term: 'Downwash',
            definition:
              'Fluxo de ar descendente gerado pelas hélices que direciona as gotas para o dossel da cultura e reduz a deriva lateral quando a velocidade está dentro do indicado pelo fabricante.',
          },
          {
            term: 'Vazão total requerida (L/min)',
            definition:
              'Vazão combinada de todos os bicos/atomizadores rotativos do drone para manter o volume-alvo na velocidade e faixa programadas.',
          },
        ],
      },
    },
    results: {
      calibration: {
        actualVolume: 'Volume de aplicação atual',
        deviation: 'Desvio em relação ao alvo',
        requiredFlow: 'Vazão necessária por bico para o alvo',
        classification: 'Faixa de tolerância',
        withinTolerance: 'Dentro da tolerância (±{v}%)',
        outsideTolerance: 'Fora da tolerância (±{v}%)',
        warnOutsideTolerance:
          'Desvio acima de ±{v}% (limite definido em Configurações) em relação ao volume-alvo. Conferir pressão, velocidade e pontas antes de operar.',
      },
      speedCapacity: {
        speedKmh: 'Velocidade de deslocamento',
        speedMs: 'Velocidade em m/s',
        effectiveCapacity: 'Capacidade operacional efetiva (Ce)',
        theoreticalCapacity: 'Capacidade máxima teórica (100%)',
        timePerHa: 'Tempo por hectare',
        areaIn8h: 'Área estimada em jornada de 8 h',
        warnHighSpeed:
          'Velocidade acima de {v} km/h eleva o risco de oscilação vertical da barra e deriva em terreno irregular.',
        warnLowEff:
          'Eficiência de campo abaixo de {v}% indica perda elevada em manobras ou talhões muito curtos.',
      },
      nozzles: {
        sizingTitle: 'Dimensionamento da barra',
        regulationTitle: 'Regulagem (requerida × nominal corrigida)',
        wearTitle: 'Desgaste (medida × nominal corrigida)',
        requiredFlow: 'Vazão requerida por bico',
        nozzleCount: 'Número de bicos na barra',
        totalBoomFlow: 'Vazão total requerida da barra',
        rowsCovered: 'Linhas cobertas pela barra',
        rowsUnit: 'linhas',
        selectedNozzleSummary: 'Ponta selecionada',
        correctedNominal: 'Vazão nominal corrigida à P_trabalho',
        regulationDeviation: 'Desvio de regulagem (nom. corr. vs. req.)',
        requiredPressure: 'Pressão necessária para o alvo',
        wearPct: 'Desgaste do bico medido vs. nom. corrigida',
        statusOk: 'Dentro do padrão de desgaste (±10%)',
        statusReplace: 'Desgaste acima de +{v}%, Substituir bico',
        statusClog: 'Subvazão abaixo de −{v}%, Verificar entupimento/filtro',
        warnRegulationRange:
          'Confira no catálogo do fabricante se a pressão necessária calculada está dentro da faixa de trabalho informada pelo fabricante para a ponta.',
        warnReplace:
          'Vazão acima do limite de desgaste definido (+{v}% sobre a vazão nominal corrigida à pressão de trabalho): conferir a ponta (ou o jogo completo).',
        warnClog:
          'Vazão medida mais de {v}% abaixo da nominal corrigida. Verifique entupimento parcial na ponta, pré-filtro obstruído ou pressão na barra.',
        warnSpacingMismatch:
          'A largura da barra não é múltiplo exato do espaçamento entre bicos. Verifique o número inteiro de pontas instaladas.',
      },
      dilutionTank: {
        totalMix: 'Calda total necessária',
        totalProduct: 'Produto total necessário',
        totalWater: 'Água total necessária',
        solidNote:
          'Formulação sólida (kg/ha): deslocamento volumétrico do sólido desprezado (água ≈ calda).',
        tankLoads: 'Número de cargas / tanques',
        tanksSummaryFullOnly: '{full} tanque(s) cheio(s) exato(s)',
        tanksSummaryWithPartial: '{full} cheio(s) + 1 carga parcial ({total} cargas)',
        productPerFullTank: 'Produto por tanque cheio',
        waterPerFullTank: 'Água por tanque cheio',
        partialLoadTitle: 'Última carga parcial',
        partialMix: 'Calda da carga parcial',
        partialProduct: 'Produto da carga parcial',
        partialWater: 'Água da carga parcial',
        noPartialLoad: 'Sem carga parcial (volume exato em tanques cheios).',
        warnPartialLoad:
          'Haverá uma última carga parcial. Confirme o volume de água no visor graduado do tanque antes de adicionar o produto.',
      },
      weatherDeltaT: {
        pressureKpa: 'Pressão atmosférica estimada',
        wetBulb: 'Temperatura de bulbo úmido',
        deltaT: 'Delta T (T − Tw)',
        referenceBandsTitle: 'Comparação com faixas de referência',
        referenceBandsSummary:
          'Referências usuais: ΔT 2-8 °C · UR ≥ 55% · Vento 3-10 km/h',
        neutralWithin:
          'Parâmetros dentro dos limites informados. Isto não autoriza a aplicação: a decisão cabe ao responsável técnico, à bula e ao receituário.',
        neutralOutside:
          'Parâmetros fora dos limites informados. A decisão de aplicar cabe ao responsável técnico, à bula e ao receituário.',
        reasons: {
          allWithinBand:
            'Delta T, umidade relativa e vento estão dentro dos limites informados (padrão do app: Delta T 2-8 °C, umidade ≥ 55%, vento 3-10 km/h; editáveis em Configurações).',
          labelLimitExceeded: 'Condição fora de um limite da bula que você informou: vale o limite mais restritivo.',
          deltaTLow: 'Delta T abaixo do mínimo definido: risco elevado de inversão térmica e permanência de gotas finas em suspensão.',
          deltaTHighSevere: 'Delta T acima do limite máximo definido: risco severo de evaporação rápida das gotas antes de atingir o alvo.',
          deltaTHighModerate: 'Delta T acima da faixa verde e abaixo do limite máximo: demanda evaporativa elevada.',
          windTooHigh: 'Vento acima do limite máximo definido: risco severo de deriva para áreas adjacentes.',
          windModerateHigh: 'Vento acima da faixa verde: risco aumentado de deriva.',
          windTooLow: 'Vento abaixo do mínimo definido (ar calmo): atenção ao risco de inversão térmica.',
          humidityVeryLow: 'Umidade relativa abaixo do mínimo crítico definido: ambiente muito seco com perda expressiva por evaporação.',
          humidityModerateLow: 'Umidade relativa abaixo da faixa verde: atenção à evaporação.',
        },
      },
      operationSim: {
        totalMix: 'Calda total da operação',
        refills: 'Reabastecimentos em campo',
        refillsDetail: '{stops} parada(s) após carga inicial ({total} cargas totais)',
        applicationTime: 'Tempo só de aplicação',
        totalTime: 'Tempo total com paradas',
        refillDowntime: 'Tempo acumulado em paradas',
        autonomyArea: 'Autonomia por tanque (área)',
        autonomyTime: 'Autonomia por tanque (tempo)',
        warnLowAutonomy:
          'Autonomia inferior a {v} minutos por tanque implica elevada frequência de paradas para reabastecimento.',
        warnHighDowntime:
          'O tempo estimado em reabastecimentos supera {v}% do tempo total da operação.',
      },
      droneSprayer: {
        totalRequiredFlow: 'Vazão total requerida (bomba / bicos)',
        areaPerTank: 'Área por tanque',
        sprayTimePerTank: 'Tempo de pulverização por tanque',
        theoreticalCapacity: 'Capacidade operacional máxima teórica',
        neutralNotice:
          'Parâmetros de referência, a operação com drone (RPA) deve seguir o receituário agronômico, a bula, as normas MAPA/ANAC/DECEA e a avaliação do Responsável Técnico (RT).',
        warnLowVolume:
          'Volume-alvo abaixo de {v} L/ha (baixo/ultrabaixo volume): exige controle rigoroso do espectro de gotas, umidade relativa e adjuvantes antievaporantes.',
        warnHighSpeed:
          'Velocidade de voo acima de {v} km/h pode distorcer o padrão de downwash e reduzir a penetração de gotas no dossel.',
        warnShortTankTime:
          'Tempo de pulverização por tanque inferior a {v} minutos exige logística ágil de mistura e troca de baterias na cabeceira.',
      },
      dropletUniformity: {
        neutralBadge:
          'Estatística descritiva das amostras informadas, sem diagnóstico',
        densityUnit: 'gotas/cm²',
        sampleCountLabel: 'Amostras válidas',
        densityBlockTitle: 'Densidade de manchas/gotas (gotas/cm²)',
        densityMean: 'Densidade média',
        densityMinMax: 'Mínima / Máxima',
        densityStdDev: 'Desvio-padrão amostral (n − 1)',
        densityCv: 'Coeficiente de variação (CV)',
        coverageBlockTitle: 'Cobertura informada (%)',
        coverageMean: 'Cobertura média',
        coverageMinMax: 'Mínima / Máxima',
        coverageStdDev: 'Desvio-padrão amostral (n − 1)',
        coverageCv: 'CV da cobertura',
        stainBlockTitle: 'Diâmetro médio das manchas (mm: sem conversão para DMV)',
        stainMean: 'Média das manchas informadas',
        stainMinMax: 'Mínima / Máxima',
        stainNone: 'Não informado (campo opcional)',
        stainNoConversionNote:
          'Resumo direto das manchas informadas em mm; não converte em diâmetro real da gota nem assume fator de espalhamento.',
        targetsBlockTitle: 'Comparação com metas informadas pelo usuário/RT',
        targetDensityDiff: 'Diferença da densidade média vs. meta',
        targetCoverageDiff: 'Diferença da cobertura média vs. meta',
        targetDiffSuffix: 'em relação à meta informada pelo usuário/RT',
        requiresTwoSamples: '- (requer ≥ 2 amostras)',
        cvZeroMeanNote: '- (média igual a zero)',
        perSampleTableTitle: 'Densidade calculada por amostra',
        colSample: 'Amostra',
        colPosition: 'Posição / identificação',
        colCount: 'Manchas',
        colArea: 'Área (cm²)',
        colDensity: 'Densidade (gotas/cm²)',
        colCoverage: 'Cobertura (%)',
        colStainDiam: 'Diâm. mancha (mm)',
      },
    },
    uniformityInputs: {
      paperTypeLabel: 'Tipo de papel sensível',
      customPaperLabel: 'Tipo informado pelo usuário',
      customPaperPlaceholder: 'Ex.: Papel cartão com traçador...',
      paperTypes: {
        waterSensitive: 'Hidrossensível',
        photoSensitive: 'Fotossensível',
        oilSensitive: 'Oleossensível',
        other: 'Outro informado pelo usuário',
      },
      userMeasuredNotice:
        'Contagem e cobertura são medidas/informadas pelo usuário (contagem manual ou aplicativo externo); o PulverizaCalc não inventa valores; a leitura por foto é uma estimativa por imagem que você revisa antes de usar.',
      samplesTitle: 'Amostras / cartões avaliados',
      samplesHint: 'Mín. 2 para CV · Máx. 12 amostras',
      addSampleBtn: 'Adicionar amostra',
      removeSampleTitle: 'Remover amostra',
      colNum: '#',
      colPosition: 'Posição / identificação',
      positionPlaceholder: 'Ex.: Barra esquerda: topo da planta',
      colCount: 'Contagem',
      colArea: 'Área (cm²)',
      colCoverage: 'Cobertura (%)',
      colStainDiam: 'Diâm. mancha (mm, opc.)',
      optionalTargetsTitle: 'Metas opcionais informadas pelo usuário / RT',
      optionalTargetsHint:
        'Deixe em branco se não houver meta definida; nenhuma meta padrão é assumida.',
      targetDensityLabel: 'Densidade-alvo (gotas/cm²)',
      targetCoverageLabel: 'Cobertura-alvo (%)',
    },
    photoReader: {
      title: 'Leitura de cartão por foto',
      intro: 'Envie a foto do papel hidrossensível seco, marque os 4 cantos do cartão e confira a leitura. É uma estimativa por imagem, em validação.',
      openBtn: 'Ler cartão por foto (estimativa por imagem, em validação)',
      closeBtn: 'Fechar leitura por foto',
      chooseFile: 'Foto do cartão',
      resolutionReduced: 'Foto reduzida de {w0} x {h0} px para {w} x {h} px (máximo de 3000 px no lado maior). Resolução efetiva: {w} x {h} px.',
      resolutionEffective: 'Resolução efetiva: {w} x {h} px.',
      decodeError: 'Não foi possível abrir esta imagem. Tente uma foto em JPG ou PNG.',
      cornersTitle: 'Cantos do cartão',
      cornersHint: 'Arraste os 4 pontos até os cantos do cartão. Com o teclado, use Tab para trocar de canto e as setas para mover (Shift move mais).',
      cornerNames: ['superior esquerdo', 'superior direito', 'inferior direito', 'inferior esquerdo'],
      cardWidth: 'Largura do cartão (mm)',
      cardHeight: 'Altura do cartão (mm)',
      spreadFactor: 'Fator de espalhamento',
      spreadHint: 'Vem do fabricante do papel ou da literatura e depende da calda. Faixa aceita: de {min} a {max}.',
      placeholderWidth: '76',
      placeholderHeight: '26',
      thresholdAuto: 'Limiar automático',
      thresholdManualLabel: 'Ajustar o limiar manualmente',
      thresholdUsed: 'Limiar usado: {v} níveis acima do fundo do papel',
      minArea: 'Mancha mínima (px)',
      minAreaDefault: 'Padrão do motor: {v} px',
      analyze: 'Analisar cartão',
      analyzing: 'Analisando...',
      fieldEmpty: 'Preencha este campo.',
      fieldInvalid: 'Valor inválido. Use número no formato do idioma.',
      fieldRange: 'Fora da faixa aceita.',
      blockedHint: 'Preencha largura, altura e fator de espalhamento para analisar.',
      overlayTitle: 'Imagem retificada com as manchas',
      viewPhoto: 'Foto com manchas',
      viewMask: 'Máscara',
      legend: 'Azul: mancha contada. Cinza: ruído descartado. Contorno laranja: possível sobreposição de gotas.',
      resultTitle: 'Estimativa por imagem (em validação)',
      resultNote: 'O resultado depende da foto, da luz e do fator de espalhamento que você informou. Confira com a máscara.',
      stainCount: 'Manchas contadas',
      noise: 'Ruído descartado',
      density: 'Densidade (gotas/cm²)',
      coverage: 'Cobertura (%)',
      dv05: 'DMV, Dv0,5 (µm)',
      dv01: 'Dv0,1 (µm)',
      dv09: 'Dv0,9 (µm)',
      span: 'Amplitude relativa',
      nmd: 'Diâmetro médio numérico (µm)',
      minDetectable: 'Menor gota detectável (µm)',
      applyTo: 'Aplicar ao cartão',
      cardOption: 'Cartão {n}',
      useValues: 'Usar estes valores',
      applied: 'Valores aplicados ao cartão {n}, com origem foto. Revise na tabela de amostras.',
      warningsTitle: 'Avisos da leitura',
      warnings: {
        W_SCALE_INCONSISTENT: 'A escala em x e em y difere em mais de 2 %: a proporção da imagem não bate com a largura e a altura informadas. Confira os cantos e as medidas do cartão.',
        W_RESOLUTION_LOW: 'A menor gota detectável é grande (acima de 150 µm) para esta resolução: gotas pequenas não aparecem. Fotografe mais perto.',
        W_COVERAGE_HIGH: 'Cobertura acima de 20 %: manchas juntas contam como uma só e a contagem tende a ser subestimada.',
        W_STAINS_OVERLAP: 'Há manchas grandes e irregulares, que provavelmente juntam várias gotas (contornadas em laranja). Elas não foram divididas.',
        W_NO_STAINS: 'Nenhuma mancha encontrada. Confira os cantos, o limiar e a mancha mínima.',
      },
      errors: {
        E_INVALID_IMAGE: 'Imagem inválida ou vazia.',
        E_OUT_OF_RANGE: 'Largura ou altura do cartão inválida: informe um valor maior que zero.',
        E_SPREAD_FACTOR_MISSING: 'Informe o fator de espalhamento: o app não assume valor.',
        E_SPREAD_FACTOR_OUT_OF_RANGE: 'Fator de espalhamento fora da faixa aceita.',
        E_DEGENERATE_CORNERS: 'Os 4 cantos não formam um quadrilátero válido. Reposicione os pontos.',
      },
    },
    report: {
      title: 'Relatório Técnico Consolidado de Pulverização',
      subtitle:
        'Resumo integrado de calibração, capacidade, bicos, uniformidade, diluição, psicrometria, simulação e drone.',
      generatedAt: 'Emitido em',
      disclaimerNote:
        'Nota técnica: este relatório consolida parâmetros simulados/calculados e não substitui o receituário agronômico, a bula do produto nem a decisão do Responsável Técnico (RT).',
      printBtn: 'Imprimir / Exportar PDF',
      copyBtn: 'Copiar resumo',
      copiedBtn: 'Resumo copiado',
      sectionCalibration: '1. Calibração',
      sectionSpeed: '2. Velocidade e Capacidade',
      sectionNozzles: '3. Bicos: Regulagem e Desgaste',
      sectionUniformity: '4. Uniformidade e Gotas (Papel Sensível)',
      sectionDilution: '5. Diluição e Tanque',
      sectionWeather: '6. Clima e Delta T',
      sectionSimulation: '7. Simulação da Operação',
      sectionDrone: '8. Drone Pulverizador',
      sectionContext: '0. Cultura e Equipamento (Especificações do Usuário)',
      incompleteSection: 'Parâmetros ausentes ou com erro de validação nesta seção.',
      summaryHeader: 'RESUMO TÉCNICO, PULVERIZACALC',
      inputsCol: 'Entradas',
      outputsCol: 'Resultados calculados',
    },
    modals: {
      aboutTitle: 'Sobre o PulverizaCalc',
      aboutVersionLabel: 'Versão do aplicativo',
      aboutSchemaLabel: 'Schema de dados (localStorage)',
      aboutFamily:
        'Família de Calculadoras Técnicas: SecaCalc · IrriCalc · ValorCalc · PulverizaCalc',
      aboutPurpose:
        'O PulverizaCalc apoia engenheiros agrônomos, técnicos e operadores na calibração de barras, verificação de regulagem e desgaste de bicos, preparo de calda, psicrometria com altitude e planejamento logístico.',
      aboutOfflineNotice: 'Funciona offline; nenhum dado sai do navegador.',
      aboutBullets: [
        'Cálculos determinísticos locais e testes dourados executados automaticamente.',
        'Validação estrita por idioma (vírgula em PT-BR, ponto em EN) com códigos de erro E001-E005.',
        'Persistência local versionada (schema_version) em localStorage.',
      ],
      conceptsTitle: 'Conceitos Técnicos, ',
      howCalculatedTitle: 'Detalhamento dos Cálculos, ',
      goldenTestsTitle: 'Testes Dourados de Verificação',
      goldenTestsSummary: 'Resultado da bateria de verificação automática',
      colCase: 'Caso de teste',
      colExpected: 'Esperado',
      colActual: 'Obtido',
      colStatus: 'Status',
      passed: 'Passou',
      failed: 'Falhou',
      sourceTitle: 'Detalhe da Fonte Técnica',
      sourceAuthor: 'Autor / Instituição',
      sourceYear: 'Ano',
      sourceUrl: 'URL / Referência (somente texto offline)',
      sourceTags: 'Aplicação no PulverizaCalc',
      copyUrl: 'Copiar URL',
    },
    knowledge: {
      factSource: 'FATO/FONTE',
      appDefaultEditable: 'PADRÃO DO APP, editável',
      safetyAlert: 'ALERTA DE SEGURANÇA',
      viewSource: 'Ver fonte',
      footerDisclaimer:
        'Ferramenta de apoio ao cálculo operacional. Não substitui receituário agronômico, bula do produto, Engenheiro Agrônomo ou normas do MAPA/ANAC/DECEA.',
    },
    extras: {
      highContrastBadge: 'Modo Sol',
      contextExtra: {
        stageLabel: 'Estádio fenológico (até 60 car.)',
        stagePlaceholder: 'Ex.: V6, R1, pré-plantio...',
        targetLabel: 'Alvo da aplicação',
        productTypeLabel: 'Tipo de produto (densidade de gotas)',
        operatorLabel: 'Operador / Aplicador',
        rtLabel: 'Responsável Técnico (RT)',
        rowPresetTag: 'Espaçamento padrão do app (referência de literatura; confirmar no seu campo)',
      },
      calibrationTabs: {
        regular: '1. Regular',
        speed: '2. Velocidade + Cronômetro',
        collection: '3. Coleta ≥ 8 bicos + Timer',
        height: '4. Altura e Sobreposição',
      },
      weatherDecisionNotice:
        'Referência técnica. A decisão de aplicar é do responsável técnico, conforme bula e receituário.',
      droneSdaNotice:
        'Portaria SDA nº 1.187/2024: a Portaria MAPA nº 298/2021 esteve em revisão em consulta pública (consulte vigência atual no MAPA).',
      paperLimitsTitle: 'Limites do papel hidrossensível [ALERTA DE SEGURANÇA]',
      paperLimitsBody:
        'Gotas < 50 µm (ou < 100 µm conforme umidade) podem não deixar mancha visível; gotas > 500 µm respingam ou coalescem; cobertura > 20% aumenta sobreposição de manchas e reduz precisão; cobertura > 50% perde confiabilidade quantitativa; UR > 85% escurece o papel pela umidade do ar. Avaliação em papel é referência de distribuição, nunca aprovação isolada de eficiência.',
      settingsTitle: 'Configurações: Limiares Editáveis e Exibição',
      settingsSubtitle:
        'Ajuste os limiares padrão do app. Valores com tag [FATO/FONTE] exibem a fonte original; valores [PADRÃO DO APP, editável] podem ser adaptados ao protocolo da propriedade.',
      sourcesTitle: 'Fontes Técnicas e Referências Bibliográficas',
      sourcesSubtitle:
        'Catálogo completo das fontes verificáveis utilizadas nas fórmulas, tabelas ISO/ASABE, protocolos de papel, normas de drone e psicrometria (0 chamadas externas em tempo de execução).',
      croquiViews: {
        front: 'Frontal',
        side: 'Lateral',
        top: 'Superior',
        iso: 'Isométrica',
        rear: 'Traseira',
        illustration: 'Ilustração',
        technical: 'Desenho técnico',
        expand: 'Ampliar croqui',
        closeModal: 'Fechar',
        perspectiveNote: 'Ilustração de referência (perspectiva 3/4, cotas apenas no desenho ortográfico)',
        isoNote: 'Vista isométrica de apoio visual (barra/faixa e alturas proporcionais; sem escala de cota)',
      },
      simHeatmap: {
        sectionTitle: 'Modelo de uniformidade da faixa (passadas)',
        profileLabel: 'Perfil de distribuição do bico',
        profiles: {
          triangular: 'Triangular (leque padrão)',
          trapezoidal: 'Trapezoidal (platô 50%)',
          uniforme: 'Uniforme (faixa dos seus limites)',
        },
        syncBoomWidth: 'Usar L da barra',
        mapTitle: 'Mapa simulado de taxa aplicada (% do alvo), 4 passadas',
        disclaimer: 'Simulação calculada do modelo de sobreposição, não é medição de campo',
        headlandLabel: 'Cabeceira',
        refillPointLabel: 'Ponto de reabast.',
        passPrefix: 'P',
        scaleTitle: '% do alvo:',
        interiorCvLabel: 'CV simulado (interior)',
        totalCvLabel: 'CV talhão inteiro (c/ bordas)',
        meanRateLabel: 'Taxa média (interior)',
        minRateLabel: 'Mínima (interior)',
        maxRateLabel: 'Máxima (interior)',
        comparisonTitle: 'Comparação descritiva: CV simulado vs. papel sensível',
        simCvRow: 'CV simulado: interior (junções entre passadas)',
        simTotalCvRow: 'CV simulado: talhão inteiro (inclui bordas)',
        paperCvRow: 'CV medido em papel sensível (Uniformidade)',
        paperUnavailable: 'Sem leitura válida (≥ 3 cartões em Uniformidade e gotas)',
        comparisonNote:
          'Comparação puramente descritiva entre o modelo geométrico de sobreposição e a variabilidade medida nos cartões informados, sem diagnóstico automático.',
      },
    },
  },
  en: {
    appName: 'PulverizaCalc',
    appSubtitle: 'Agricultural Spraying Calculator',
    menu: {
      file: 'File',
      newCalc: 'New calculation',
      loadExample: 'Load example',
      saveBrowser: 'Save in browser',
      restoreSaved: 'Restore saved',
      printReport: 'Print report',
      view: 'View',
      showCroqui: 'Show schematic diagram',
      showNotes: 'Show observations',
      language: 'Language',
      portuguese: 'Português (PT-BR)',
      english: 'English (EN)',
      help: 'Help',
      concepts: 'Concepts',
      howCalculated: 'How it was calculated',
      goldenTests: 'Golden tests',
      sources: 'Technical sources',
      about: 'About PulverizaCalc',
      highContrast: 'Sun Mode (high contrast)',
    },
    sidebar: {
      groupSpraying: 'Spraying',
      groupManagement: 'Records & References',
      items: {
        calibration: 'Calibration',
        speedCapacity: 'Speed & Capacity',
        nozzles: 'Nozzles',
        dropletUniformity: 'Uniformity & Droplets',
        dilutionTank: 'Dilution & Tank',
        weatherDeltaT: 'Weather & Delta T',
        operationSim: 'Operation Simulation',
        droneSprayer: 'Spray Drone',
        report: 'History & Report',
        settings: 'Settings (Thresholds)',
        sources: 'Technical Sources',
      },
    },
    common: {
      inputsHeader: 'Inputs',
      resultsHeader: 'Results',
      calculateBtn: 'Calculate',
      exampleBtn: 'Example',
      howCalculatedTitle: 'How it was calculated',
      formulaLabel: 'Formula',
      substitutionLabel: 'Substitution with current values',
      referenceLabel: 'Source / Reference',
      observationsTitle: 'Observations',
      attentionTitle: 'Attention',
      conceptsTitle: 'Concepts',
      close: 'Close',
      invalidPrompt:
        'Fix or fill in the highlighted input fields to display valid calculation results.',
      syncSpeedPrefix: 'Use measured speed',
      syncCapacityPrefix: 'Use calculated Ce',
      syncTargetVolumePrefix: 'Use target volume',
      simulationBanner:
        'Simulation: does not replace the agronomic prescription, product label, or Technical Advisor (RT) guidance. Verify registered dose, PPE, and field conditions at application time.',
    },
    status: {
      ready: 'No field error',
      screenLabel: 'Screen',
      languageLabel: 'Language',
      stateLabel: 'Status',
      testsLabel: 'Tests',
      testsOk: 'OK',
      testsFail: 'FAIL',
      states: {
        example: 'Example loaded',
        edited: 'Edited',
        saved: 'Saved in browser',
        new: 'New calculation',
      },
      toastSaved: 'Data saved in browser (localStorage).',
      toastRestored: 'Last saved calculation restored.',
      toastMigrated: 'Legacy saved data migrated to the current schema.',
      toastNoSaved: 'No saved calculation found in browser.',
      toastSchemaError: 'E010: Incompatible saved data version (schema_version).',
      toastCorruptError: 'E011: Corrupted or invalid saved data in browser.',
      toastCopied: 'Summary copied to clipboard.',
    },
    inputs: {
      nozzleFlow: 'Collected nozzle flow',
      speed: 'Travel speed',
      nozzleSpacing: 'Nozzle spacing',
      targetVolume: 'Target spray volume',
      distance: 'Measured distance',
      timeSec: 'Measured time',
      boomWidth: 'Boom width',
      fieldEfficiency: 'Field efficiency',
      nominalNozzleFlow: 'Catalog nominal nozzle flow',
      referencePressure: 'Catalog reference pressure',
      workingPressure: 'Working pressure',
      measuredNozzleFlow: 'Measured used nozzle flow',
      productDose: 'Product dose',
      sprayVolume: 'Spray volume',
      area: 'Target area',
      tankCapacity: 'Tank capacity',
      temperature: 'Air temperature (dry bulb)',
      humidity: 'Relative humidity',
      windSpeed: 'Wind speed',
      altitude: 'Site altitude',
      operationalCapacity: 'Effective field capacity',
      refillTimeMin: 'Refill stop duration',
      simPassWidth: 'Pass / swath width',
      simPassOverlapPct: 'Pass-to-pass overlap',
      simGuidanceError: 'Pass-to-pass guidance error',
      droneTargetVolume: 'Target spray volume',
      droneSpeed: 'Flight speed',
      droneSwathWidth: 'Effective swath width',
      droneTankCapacity: 'Drone tank capacity',
    },
    context: {
      panelTitle: 'Crop & equipment, user specifications',
      panelHint: 'Shared context (no product or dose indication)',
      cropLabel: 'Crop',
      customCropLabel: 'User-entered crop',
      customCropPlaceholder: 'e.g. Sorghum, Sunflower...',
      cropRowSpacingLabel: 'Crop row spacing',
      cropRowSpacingHint: '≠ nozzle spacing',
      boomHeightLabel: 'Boom height above target',
      plantHeightLabel: 'Plant height',
      fieldPlotLabel: 'Field / plot ID (optional)',
      fieldPlotPlaceholder: 'e.g. Plot 01',
      equipmentTypeLabel: 'Application equipment',
      equipmentTypes: {
        selfPropelled: 'Self-propelled',
        mountedTractor: 'Mounted tractor',
      },
      sprayerModelLabel: 'Sprayer model',
      sprayerModelPlaceholder: 'e.g. Self-propelled 24 m',
      trackWidthLabel: 'Track width',
      tireSpecLabel: 'Tire',
      tireSpecPlaceholder: 'e.g. 380/90 R46',
      tireWidthLabel: 'Tire / wheel width',
      tireClearanceTitle: 'Tire-to-row clearance (geometric analysis)',
      hypothesisLabel: 'Adopted hypothesis',
      hypothesisText:
        'Best lateral shift, equalizing left and right wheel clearances (both wheels center together in the inter-row only when track width is a multiple of row spacing).',
      hypothesisMultipleNote:
        'Track width is a multiple of row spacing: both wheels center together.',
      leftMinClearanceLabel: 'Actual min. clear. (left wheel)',
      rightMinClearanceLabel: 'Actual min. clear. (right wheel)',
      centeredClearanceLabel: 'Centered clear. (E − Wp)/2',
      crushingSafeBadge: 'No row overlap',
      crushingRiskBadge: 'Crushing risk',
      crushingOverlapText:
        'Geometric overlap of {cm} cm on the crop row, crushing risk (pure geometric calculation, no product or dose indication).',
      groundClearanceLabel: 'Ground clearance',
      crops: {
        soybean: 'Soybean',
        corn: 'Corn',
        cotton: 'Cotton',
        bean: 'Dry beans',
        wheat: 'Wheat',
        sugarcane: 'Sugarcane',
        coffee: 'Coffee',
        pasture: 'Pasture',
        vegetables: 'Vegetables',
        other: 'Other',
      },
    },
    nozzleSelector: {
      sectionTitle: 'Nozzle tip & strainer selection',
      nozzleTypeLabel: 'Tip type',
      fanAngleLabel: 'Spray angle',
      isoCodeLabel: 'ISO code / size',
      filterMeshLabel: 'Strainer mesh',
      autoFillHint: 'Selecting an ISO code fills inputs 5 & 6 (3.0 bar).',
      customAutoHint: 'Manual edits to inputs 5/6 switch ISO to Custom.',
      types: {
        flatFan: 'Flat fan',
        airInductionFlatFan: 'Air-induction flat fan',
        twinFlatFan: 'Twin flat fan',
        hollowCone: 'Hollow cone',
        fullCone: 'Full cone',
        directedJet: 'Directed jet',
        custom: 'User custom',
      },
      angles: {
        '65': '65°',
        '80': '80°',
        '110': '110°',
        '120': '120°',
      },
      isoColors: Object.fromEntries(
        ISO_10625.map((item) => [
          item.tamanho,
          `${item.tamanho} ${item.corEn}: ${item.vazao3BarLMin.toFixed(2)} L/min @ 3 bar`,
        ])
      ) as Record<Exclude<NozzleIsoCode, 'custom'>, string>,
      isoCustomOption: 'Custom (user specification)',
      meshes: {
        unknown: 'Not specified',
        '50': '50 mesh',
        '80': '80 mesh',
        '100': '100 mesh',
      },
    },
    screens: {
      calibration: {
        title: 'Sprayer Calibration',
        subtitle:
          'Verify actual field application rate against the target spray volume.',
        croquiTitle: 'Schematic diagram, Spray boom and nozzle flow collection',
        formulaRef:
          'FAO / Embrapa / ASABE EP389, Fundamental hydraulic boom calibration equation.',
        observations: [
          'Collect output from at least 4 nozzles across the boom for 60 seconds using clean water at rated PTO/pump RPM.',
          'Measure actual travel speed inside the field under representative soil and load conditions.',
          'Deviations beyond the tolerance set in Settings (default ±5%) call for checking pressure (within tip limits), ground speed and nozzles, per technical guidance.',
        ],
        concepts: [
          {
            term: 'Application rate (L/ha)',
            definition: 'Total spray mix delivered per hectare of treated area.',
          },
          {
            term: 'Constant 600',
            definition:
              'Unit conversion factor linking L/min, km/h, and m into L/ha (10,000 m²/ha ÷ (1,000 m/km ÷ 60 min/h) = 600).',
          },
          {
            term: '±5% Tolerance',
            definition:
              'Default reference margin for field boom calibration checks; editable in Settings.',
          },
        ],
      },
      speedCapacity: {
        title: 'Speed & Field Capacity',
        subtitle:
          'Determine true ground speed and effective operational field capacity.',
        croquiTitle: 'Schematic diagram, Timed course and effective boom swath',
        formulaRef:
          'ASABE EP496.3: Agricultural machinery effective field capacity.',
        observations: [
          'Mark a representative test course (e.g., 50 m or 100 m) and cross the start marker already at steady operating speed.',
          'Field efficiency accounts for headland turns and pass overlap (typically 65%-80% for boom sprayers).',
          'Speeds above 14 km/h without active boom suspension increase vertical boom bounce and drift potential.',
        ],
        concepts: [
          {
            term: 'Maximum theoretical field capacity (ha/h)',
            definition:
              'Continuous coverage rate from speed and boom width assuming zero turning losses.',
          },
          {
            term: 'Effective field capacity (Ce)',
            definition:
              'Area sprayed per hour after applying field efficiency (excludes external refill stops).',
          },
          {
            term: 'Field efficiency (%)',
            definition:
              'Percentage of productive spraying time relative to total active time inside the field.',
          },
        ],
      },
      nozzles: {
        title: 'Nozzles: Regulation & Wear',
        subtitle:
          'Separate regulation (required vs. pressure-corrected nominal) from tip wear (measured vs. corrected nominal).',
        croquiTitle:
          'Schematic diagram, Boom tips, working pressure, and flow inspection',
        formulaRef:
          'ISO 10625 / Standard Spray Engineering, Orifice flow-pressure law (q₂ = q₁·√(P₂/P₁)) and +10% wear threshold.',
        observations: [
          'Regulation compares required flow against catalog nominal flow corrected to current working pressure.',
          'Wear compares measured flow of the used tip against corrected nominal flow at the same working pressure-preventing regulation errors from being masked as wear.',
          'Replace tips when wear exceeds +10%; flows below −10% suggest partial tip/strainer clogging or pressure gauge discrepancy.',
        ],
        concepts: [
          {
            term: 'Corrected nominal flow (L/min)',
            definition:
              'Catalog flow adjusted from reference pressure to working pressure via square-root law: q_nom × √(P_work / P_ref).',
          },
          {
            term: 'Required pressure (bar)',
            definition:
              'Theoretical operating pressure for the chosen tip to match required nozzle output: P_work × (q_req / q_nom_corr)².',
          },
          {
            term: 'Nozzle wear (%)',
            definition:
              'Percentage difference between measured used tip flow and corrected nominal flow at the same pressure.',
          },
        ],
      },
      dropletUniformity: {
        title: 'Uniformity & Droplets (Sensitive Paper)',
        subtitle:
          'Descriptive statistics for density, coverage, and sample dispersion across user-entered cards.',
        croquiTitle:
          'Schematic diagram, Cards in canopy, spots, and 1 cm² area under magnifier',
        formulaRef:
          'Sample descriptive statistics (n − 1) for density (drops/cm²), coverage (%), and coefficient of variation (CV%).',
        observations: [
          'Handle sensitive cards with dry gloves and protect them from ambient humidity before and immediately after sampling.',
          'Record boom position, canopy height/level, and card orientation for every sample.',
          'Scan or photograph cards promptly after drying to keep an auditable record alongside manual counts or external app readings.',
          'Collect repeated samples across multiple boom stations and canopy levels to represent spatial variability.',
          'Interpret descriptive results only together with the product label, paper manufacturer specifications, and Technical Advisor (RT) review.',
        ],
        concepts: [
          {
            term: 'Spot density (drops/cm²)',
            definition:
              'Ratio between the user-entered spot count and the analyzed card area (count / analyzed area in cm²).',
          },
          {
            term: 'Sample standard deviation (n − 1) & CV (%)',
            definition:
              'Descriptive dispersion metrics across valid cards (requires at least 2 samples); CV (%) = (std. dev. / mean) × 100.',
          },
          {
            term: 'Stain size vs. true droplet diameter',
            definition:
              'Card spots result from liquid spreading upon impact; PulverizaCalc summarizes only the entered stain size without assuming a spread factor or estimating VMD.',
          },
        ],
      },
      dilutionTank: {
        title: 'Dilution & Tank Planning',
        subtitle:
          'Distinct handling of liquid (L/ha) vs. solid (kg/ha) doses with exact water per tank load.',
        croquiTitle:
          'Schematic diagram, Tank mix preparation and load breakdown',
        formulaRef:
          'Volumetric tank-mix proportioning, dose and volume set by agronomic prescription and product label.',
        observations: [
          'Product dose and spray volume must strictly follow the agronomic prescription, product label, and Technical Advisor (RT) guidance.',
          'For liquid formulations (L/ha), product volume is subtracted from spray mix to obtain carrier water; for solid formulations (kg/ha), solid displacement is neglected (water ≈ spray mix).',
          'For partial final loads, verify the tank sight-gauge before adding product and follow label mixing order and PPE rules.',
        ],
        concepts: [
          {
            term: 'Liquid (L/ha) vs. solid (kg/ha) dose',
            definition:
              'Liquid formulations displace water volume (Water = Mix − Product); dry/granular formulations in kg/ha keep Water ≈ Mix.',
          },
          {
            term: 'Water per full tank (L)',
            definition:
              'Clean carrier water needed in each full load to reach tank capacity after mixing.',
          },
          {
            term: 'Partial load',
            definition:
              'Exact final batch of mix, product, and water needed to finish the field without leftover solution.',
          },
        ],
      },
      weatherDeltaT: {
        title: 'Weather & Delta T (Altitude Psychrometry)',
        subtitle:
          'Atmospheric pressure from altitude, psychrometric wet-bulb temperature (FAO-56), and reference band comparison.',
        croquiTitle:
          'Schematic diagram, Site altitude, atmospheric pressure, psychrometry, and wind',
        formulaRef:
          'FAO-56 psychrometry: atmospheric pressure from altitude, saturation vapor pressure, and psychrometric equation solved by bisection.',
        observations: [
          'Displayed parameters are physical evaporation and drift indicators only; any decision to spray belongs exclusively to the Technical Advisor (RT), agronomic prescription, and product label.',
          'Site altitude lowers barometric pressure and alters the psychrometric constant (γ = 0.000665·P), shifting wet-bulb temperature and Delta T.',
          'Common technical reference bands: Delta T 2-8 °C, relative humidity ≥ 55%, and wind 3-10 km/h.',
        ],
        concepts: [
          {
            term: 'Estimated barometric pressure (kPa)',
            definition:
              'Atmospheric pressure derived from site altitude (FAO-56): 101.325 × ((293 − 0.0065 × h) / 293)^5.26.',
          },
          {
            term: 'Psychrometric wet-bulb temperature (Tw)',
            definition:
              'Evaporative equilibrium temperature solved iteratively from the pressure-dependent psychrometric equation: es(Tw) − γ·(T − Tw) = ea.',
          },
          {
            term: 'Delta T (T − Tw)',
            definition:
              'Dry-bulb minus wet-bulb depression indicating ambient evaporative stress on spray droplets.',
          },
        ],
      },
      operationSim: {
        title: 'Operation Logistics Simulation',
        subtitle:
          'Estimate refill stops, per-tank autonomy, and total duration including stops.',
        croquiTitle: 'Schematic diagram, Field cycle and tank refill logistics',
        formulaRef:
          'Operational logistics balance, productive spraying hours vs. refill downtime.',
        observations: [
          'This simulation estimates time and tank loads for logistical planning only.',
          'Reducing refill turnaround with nurse-tank support near the field strongly impacts total shift time.',
          'Allow additional margin for field-to-field transport, strainer inspection, and circuit rinsing.',
        ],
        concepts: [
          {
            term: 'Tank autonomy (ha & min)',
            definition:
              'Area covered and continuous spraying time per full tank load.',
          },
          {
            term: 'In-field refill stops',
            definition:
              'Number of refill stops required after the initial load to complete the total mix volume.',
          },
          {
            term: 'Total time with stops',
            definition:
              'Sum of net spraying time plus accumulated refill stop duration.',
          },
        ],
      },
      droneSprayer: {
        title: 'Spray Drone (Agricultural RPA)',
        subtitle:
          'Calculate required pump/nozzle flow, per-tank autonomy, and maximum theoretical field capacity for drone spraying.',
        croquiTitle:
          'Schematic diagram, Agricultural RPA, downwash, spray fans, and effective swath',
        formulaRef:
          'Aerial / RPA swath-flow calibration equation (Q = V × v × W / 600) and theoretical swath capacity.',
        observations: [
          'Agricultural spray drone (RPA) operations require compatible label registration, an agronomic prescription, licensed piloting, and compliance with aviation/agricultural regulations and Technical Advisor (RT) guidance.',
          'Effective swath width depends on flight altitude, droplet spectrum, rotor downwash, and crosswind; always validate uniformity with water-sensitive cards.',
          'Maximum theoretical capacity excludes turnaround turns, battery swaps, tank refills, and ferry flights to the headland.',
        ],
        concepts: [
          {
            term: 'Effective swath width (m)',
            definition:
              'Useful spacing between parallel flight lines where rotor downwash overlap achieves uniform canopy deposition.',
          },
          {
            term: 'Rotor downwash',
            definition:
              'Downward airflow induced by the propellers that drives droplets into the crop canopy and mitigates off-target drift when speed is within the manufacturer indication.',
          },
          {
            term: 'Total required flow (L/min)',
            definition:
              'Combined flow delivered across all drone nozzles/rotary atomizers to maintain target volume at the programmed speed and swath.',
          },
        ],
      },
    },
    results: {
      calibration: {
        actualVolume: 'Actual application volume',
        deviation: 'Deviation vs. target',
        requiredFlow: 'Required nozzle flow for target',
        classification: 'Tolerance band',
        withinTolerance: 'Within tolerance (±{v}%)',
        outsideTolerance: 'Outside tolerance (±{v}%)',
        warnOutsideTolerance:
          'Deviation above ±{v}% (limit set in Settings) from target volume. Check pressure, speed and nozzles before operating.',
      },
      speedCapacity: {
        speedKmh: 'Ground speed',
        speedMs: 'Speed in m/s',
        effectiveCapacity: 'Effective field capacity (Ce)',
        theoreticalCapacity: 'Maximum theoretical capacity (100%)',
        timePerHa: 'Time per hectare',
        areaIn8h: 'Estimated area in 8 h shift',
        warnHighSpeed:
          'Ground speed above {v} km/h increases vertical boom oscillation and off-target drift risk.',
        warnLowEff:
          'Field efficiency below {v}% indicates high turning losses or very short passes.',
      },
      nozzles: {
        sizingTitle: 'Boom sizing',
        regulationTitle: 'Regulation (required vs. corrected nominal)',
        wearTitle: 'Wear (measured vs. corrected nominal)',
        requiredFlow: 'Required flow per nozzle',
        nozzleCount: 'Number of boom nozzles',
        totalBoomFlow: 'Total required boom flow',
        rowsCovered: 'Crop rows covered by boom',
        rowsUnit: 'rows',
        selectedNozzleSummary: 'Selected tip',
        correctedNominal: 'Corrected nominal flow at P_working',
        regulationDeviation: 'Regulation deviation (corr. nom. vs. req.)',
        requiredPressure: 'Required pressure for target',
        wearPct: 'Measured tip wear vs. corrected nominal',
        statusOk: 'Within wear service band (±10%)',
        statusReplace: 'Wear > +{v}%, Replace nozzle',
        statusClog: 'Under-delivery < −{v}%, Check clog/strainer',
        warnRegulationRange:
          'Verify in the nozzle manufacturer catalog that the calculated required pressure lies within the tip’s manufacturer-listed pressure range.',
        warnReplace:
          'Flow above the defined wear limit (+{v}% over pressure-corrected nominal flow): check the tip (or the full set).',
        warnClog:
          'Measured flow is more than {v}% below corrected nominal flow. Inspect tip orifice, nozzle strainer, or boom pressure.',
        warnSpacingMismatch:
          'Boom width is not an exact multiple of nozzle spacing. Verify the integer number of installed tips.',
      },
      dilutionTank: {
        totalMix: 'Total spray mix required',
        totalProduct: 'Total product required',
        totalWater: 'Total water required',
        solidNote:
          'Solid formulation (kg/ha): solid volumetric displacement neglected (water ≈ spray mix).',
        tankLoads: 'Number of loads / tanks',
        tanksSummaryFullOnly: '{full} exact full tank(s)',
        tanksSummaryWithPartial: '{full} full + 1 partial load ({total} loads)',
        productPerFullTank: 'Product per full tank',
        waterPerFullTank: 'Water per full tank',
        partialLoadTitle: 'Final partial load',
        partialMix: 'Partial load spray mix',
        partialProduct: 'Partial load product',
        partialWater: 'Partial load water',
        noPartialLoad: 'No partial load (exact multiple of full tanks).',
        warnPartialLoad:
          'A final partial load is required. Verify water level on the tank sight-gauge before adding chemical product.',
      },
      weatherDeltaT: {
        pressureKpa: 'Estimated barometric pressure',
        wetBulb: 'Wet-bulb temperature',
        deltaT: 'Delta T (T − Tw)',
        referenceBandsTitle: 'Reference band comparison',
        referenceBandsSummary:
          'Common references: ΔT 2-8 °C · RH ≥ 55% · Wind 3-10 km/h',
        neutralWithin:
          'Parameters within the limits entered. This does not authorize the application: the decision rests with the technical advisor (RT), the label and the prescription.',
        neutralOutside:
          'Parameters outside the limits entered. The decision to spray rests with the technical advisor (RT), the label and the prescription.',
        reasons: {
          allWithinBand:
            'Delta T, relative humidity and wind are within the limits entered (app default: Delta T 2-8 °C, humidity ≥ 55%, wind 3-10 km/h; editable in Settings).',
          labelLimitExceeded: 'Condition outside a label limit you entered: the most restrictive limit applies.',
          deltaTLow: 'Delta T below the minimum set: high risk of thermal inversion and suspended fine-droplet drift.',
          deltaTHighSevere: 'Delta T above the maximum limit set: severe risk of rapid droplet evaporation before reaching the target.',
          deltaTHighModerate: 'Delta T above the green band and below the maximum limit: elevated evaporative demand.',
          windTooHigh: 'Wind above the maximum limit set: severe off-target drift hazard.',
          windModerateHigh: 'Wind above the green band: elevated drift risk.',
          windTooLow: 'Wind below the minimum set (calm air): watch for thermal inversion risk.',
          humidityVeryLow: 'Relative humidity below the critical minimum set: very dry air with high evaporative loss.',
          humidityModerateLow: 'Relative humidity below the green band: watch for evaporation.',
        },
      },
      operationSim: {
        totalMix: 'Total operation spray mix',
        refills: 'In-field refill stops',
        refillsDetail: '{stops} stop(s) after initial load ({total} total loads)',
        applicationTime: 'Net spraying time',
        totalTime: 'Total time with stops',
        refillDowntime: 'Accumulated refill downtime',
        autonomyArea: 'Autonomy per tank (area)',
        autonomyTime: 'Autonomy per tank (time)',
        warnLowAutonomy:
          'Tank autonomy below {v} minutes implies frequent refill stops.',
        warnHighDowntime:
          'Estimated refill downtime exceeds {v}% of total operation time.',
      },
      droneSprayer: {
        totalRequiredFlow: 'Total required flow (pump / nozzles)',
        areaPerTank: 'Area per tank',
        sprayTimePerTank: 'Spraying time per tank',
        theoreticalCapacity: 'Maximum theoretical operational capacity',
        neutralNotice:
          'Reference parameters, spray drone (RPA) operation must follow the agronomic prescription, product label, applicable aviation/agricultural regulations, and Technical Advisor (RT) review.',
        warnLowVolume:
          'Target volume below {v} L/ha (low/ultra-low volume): requires strict control of droplet spectrum, relative humidity, and anti-evaporant adjuvants.',
        warnHighSpeed:
          'Flight speed above {v} km/h may distort rotor downwash and reduce canopy droplet penetration.',
        warnShortTankTime:
          'Spraying time per tank below {v} minutes requires fast headland refill and battery-swap logistics.',
      },
      dropletUniformity: {
        neutralBadge:
          'Descriptive statistics of entered samples, no diagnosis',
        densityUnit: 'drops/cm²',
        sampleCountLabel: 'Valid samples',
        densityBlockTitle: 'Spot / droplet density (drops/cm²)',
        densityMean: 'Mean density',
        densityMinMax: 'Min / Max',
        densityStdDev: 'Sample std. dev. (n − 1)',
        densityCv: 'Coefficient of variation (CV)',
        coverageBlockTitle: 'Entered coverage (%)',
        coverageMean: 'Mean coverage',
        coverageMinMax: 'Min / Max',
        coverageStdDev: 'Sample std. dev. (n − 1)',
        coverageCv: 'Coverage CV',
        stainBlockTitle: 'Mean stain diameter (mm: no VMD conversion)',
        stainMean: 'Mean of entered stains',
        stainMinMax: 'Min / Max',
        stainNone: 'Not entered (optional field)',
        stainNoConversionNote:
          'Direct summary of entered stain dimensions in mm; does not convert to true droplet diameter or assume a spread factor.',
        targetsBlockTitle: 'Comparison vs. user/RT-entered targets',
        targetDensityDiff: 'Mean density diff. vs. target',
        targetCoverageDiff: 'Mean coverage diff. vs. target',
        targetDiffSuffix: 'relative to user/RT-entered target',
        requiresTwoSamples: '- (requires ≥ 2 samples)',
        cvZeroMeanNote: '- (mean equals zero)',
        perSampleTableTitle: 'Calculated density per sample',
        colSample: 'Sample',
        colPosition: 'Position / ID',
        colCount: 'Spots',
        colArea: 'Area (cm²)',
        colDensity: 'Density (drops/cm²)',
        colCoverage: 'Coverage (%)',
        colStainDiam: 'Stain diam. (mm)',
      },
    },
    uniformityInputs: {
      paperTypeLabel: 'Sensitive paper type',
      customPaperLabel: 'User-entered paper type',
      customPaperPlaceholder: 'e.g. Tracer card paper...',
      paperTypes: {
        waterSensitive: 'Water-sensitive',
        photoSensitive: 'Photo-sensitive',
        oilSensitive: 'Oil-sensitive',
        other: 'Other (user-entered)',
      },
      userMeasuredNotice:
        'Counts and coverage are measured/entered by the user (manual count or external app); PulverizaCalc never invents values; a photo reading is an image estimate you review before using.',
      samplesTitle: 'Evaluated samples / cards',
      samplesHint: 'Min 2 for CV · Max 12 samples',
      addSampleBtn: 'Add sample',
      removeSampleTitle: 'Remove sample',
      colNum: '#',
      colPosition: 'Position / ID',
      positionPlaceholder: 'e.g. Left boom: canopy top',
      colCount: 'Count',
      colArea: 'Area (cm²)',
      colCoverage: 'Coverage (%)',
      colStainDiam: 'Stain mm (opt.)',
      optionalTargetsTitle: 'Optional user / RT-entered targets',
      optionalTargetsHint:
        'Leave blank if no target is set; no hidden default target is ever assumed.',
      targetDensityLabel: 'Target density (drops/cm²)',
      targetCoverageLabel: 'Target coverage (%)',
    },
    photoReader: {
      title: 'Card reading from a photo',
      intro: 'Upload a photo of the dried water-sensitive paper, mark the 4 card corners and check the reading. This is an image estimate, under validation.',
      openBtn: 'Read card from photo (image estimate, under validation)',
      closeBtn: 'Close photo reading',
      chooseFile: 'Card photo',
      resolutionReduced: 'Photo scaled down from {w0} x {h0} px to {w} x {h} px (maximum 3000 px on the long side). Effective resolution: {w} x {h} px.',
      resolutionEffective: 'Effective resolution: {w} x {h} px.',
      decodeError: 'This image could not be opened. Try a JPG or PNG photo.',
      cornersTitle: 'Card corners',
      cornersHint: 'Drag the 4 points to the card corners. With the keyboard, use Tab to switch corner and the arrow keys to move (Shift moves more).',
      cornerNames: ['top left', 'top right', 'bottom right', 'bottom left'],
      cardWidth: 'Card width (mm)',
      cardHeight: 'Card height (mm)',
      spreadFactor: 'Spread factor',
      spreadHint: 'It comes from the paper maker or the literature and depends on the spray mix. Accepted range: {min} to {max}.',
      placeholderWidth: '76',
      placeholderHeight: '26',
      thresholdAuto: 'Automatic threshold',
      thresholdManualLabel: 'Adjust the threshold manually',
      thresholdUsed: 'Threshold used: {v} levels above the paper background',
      minArea: 'Minimum stain (px)',
      minAreaDefault: 'Engine default: {v} px',
      analyze: 'Analyze card',
      analyzing: 'Analyzing...',
      fieldEmpty: 'Fill in this field.',
      fieldInvalid: 'Invalid value. Use a number in the language format.',
      fieldRange: 'Outside the accepted range.',
      blockedHint: 'Fill in width, height and spread factor to analyze.',
      overlayTitle: 'Straightened image with the stains',
      viewPhoto: 'Photo with stains',
      viewMask: 'Mask',
      legend: 'Blue: counted stain. Grey: discarded noise. Orange outline: possible droplet overlap.',
      resultTitle: 'Image estimate (under validation)',
      resultNote: 'The result depends on the photo, the light and the spread factor you entered. Check it against the mask.',
      stainCount: 'Stains counted',
      noise: 'Noise discarded',
      density: 'Density (droplets/cm²)',
      coverage: 'Coverage (%)',
      dv05: 'VMD, Dv0.5 (µm)',
      dv01: 'Dv0.1 (µm)',
      dv09: 'Dv0.9 (µm)',
      span: 'Relative span',
      nmd: 'Number mean diameter (µm)',
      minDetectable: 'Smallest detectable droplet (µm)',
      applyTo: 'Apply to card',
      cardOption: 'Card {n}',
      useValues: 'Use these values',
      applied: 'Values applied to card {n}, with photo origin. Review them in the samples table.',
      warningsTitle: 'Reading warnings',
      warnings: {
        W_SCALE_INCONSISTENT: 'The x and y scales differ by more than 2 %: the image proportion does not match the width and height entered. Check the corners and the card measurements.',
        W_RESOLUTION_LOW: 'The smallest detectable droplet is large (above 150 µm) for this resolution: small droplets do not show. Shoot closer.',
        W_COVERAGE_HIGH: 'Coverage above 20 %: merged stains count as one and the count tends to be undercounted.',
        W_STAINS_OVERLAP: 'There are large irregular stains that probably merge several droplets (outlined in orange). They were not split.',
        W_NO_STAINS: 'No stains found. Check the corners, the threshold and the minimum stain.',
      },
      errors: {
        E_INVALID_IMAGE: 'Invalid or empty image.',
        E_OUT_OF_RANGE: 'Invalid card width or height: enter a value greater than zero.',
        E_SPREAD_FACTOR_MISSING: 'Enter the spread factor: the app does not assume a value.',
        E_SPREAD_FACTOR_OUT_OF_RANGE: 'Spread factor outside the accepted range.',
        E_DEGENERATE_CORNERS: 'The 4 corners do not form a valid quadrilateral. Move the points.',
      },
    },
    report: {
      title: 'Consolidated Technical Spraying Report',
      subtitle:
        'Integrated summary of calibration, capacity, nozzles, uniformity, dilution, psychrometry, simulation, and spray drone.',
      generatedAt: 'Generated on',
      disclaimerNote:
        'Technical note: this report summarizes simulated/calculated parameters and does not replace the agronomic prescription, product label, or Technical Advisor (RT) decision.',
      printBtn: 'Print / Export PDF',
      copyBtn: 'Copy summary',
      copiedBtn: 'Summary copied',
      sectionCalibration: '1. Calibration',
      sectionSpeed: '2. Speed & Capacity',
      sectionNozzles: '3. Nozzles: Regulation & Wear',
      sectionUniformity: '4. Uniformity & Droplets (Sensitive Paper)',
      sectionDilution: '5. Dilution & Tank',
      sectionWeather: '6. Weather & Delta T',
      sectionSimulation: '7. Operation Simulation',
      sectionDrone: '8. Spray Drone',
      sectionContext: '0. Crop & Equipment (User Specifications)',
      incompleteSection:
        'Missing parameters or validation error in this section.',
      summaryHeader: 'TECHNICAL SUMMARY, PULVERIZACALC',
      inputsCol: 'Inputs',
      outputsCol: 'Calculated results',
    },
    modals: {
      aboutTitle: 'About PulverizaCalc',
      aboutVersionLabel: 'App version',
      aboutSchemaLabel: 'Data schema (localStorage)',
      aboutFamily:
        'Technical Calculator Family: SecaCalc · IrriCalc · ValorCalc · PulverizaCalc',
      aboutPurpose:
        'PulverizaCalc supports agronomists, technicians, and operators with boom calibration, nozzle regulation vs. wear checks, tank dilution, altitude psychrometry, and operational logistics.',
      aboutOfflineNotice: 'Works offline; no data leaves the browser.',
      aboutBullets: [
        'Local deterministic calculations with automatic golden-test verification.',
        'Strict per-language numeric parsing (comma in PT-BR, dot in EN) with E001-E005 error codes.',
        'Versioned local browser persistence (schema_version) via localStorage.',
      ],
      conceptsTitle: 'Technical Concepts, ',
      howCalculatedTitle: 'Calculation Breakdown, ',
      goldenTestsTitle: 'Golden Verification Tests',
      goldenTestsSummary: 'Automated verification suite result',
      colCase: 'Test case',
      colExpected: 'Expected',
      colActual: 'Obtained',
      colStatus: 'Status',
      passed: 'Pass',
      failed: 'Fail',
      sourceTitle: 'Technical Source Details',
      sourceAuthor: 'Author / Organization',
      sourceYear: 'Year',
      sourceUrl: 'URL / Reference (offline text only)',
      sourceTags: 'Usage in PulverizaCalc',
      copyUrl: 'Copy URL',
    },
    knowledge: {
      factSource: 'FACT/SOURCE',
      appDefaultEditable: 'APP DEFAULT: editable',
      safetyAlert: 'SAFETY ALERT',
      viewSource: 'View source',
      footerDisclaimer:
        'Operational calculation support tool. Does not replace the agronomic prescription, product label, licensed Agronomist, or MAPA/ANAC/DECEA regulations.',
    },
    extras: {
      highContrastBadge: 'Sun Mode',
      contextExtra: {
        stageLabel: 'Growth stage (max 60 chars)',
        stagePlaceholder: 'e.g. V6, R1, pre-plant...',
        targetLabel: 'Application target',
        productTypeLabel: 'Product type (droplet density)',
        operatorLabel: 'Operator / Applicator',
        rtLabel: 'Technical Advisor (RT)',
        rowPresetTag: 'App default spacing (literature reference; confirm in your field)',
      },
      calibrationTabs: {
        regular: '1. Calibrate',
        speed: '2. Speed + Stopwatch',
        collection: '3. Collection ≥ 8 nozzles + Timer',
        height: '4. Height & Overlap',
      },
      weatherDecisionNotice:
        'Technical reference. Any decision to spray belongs to the Technical Advisor (RT), per label and agronomic prescription.',
      droneSdaNotice:
        'Ordinance SDA No. 1,187/2024: MAPA Ordinance No. 298/2021 underwent public consultation review (check current MAPA rules).',
      paperLimitsTitle: 'Water-sensitive paper limits [SAFETY ALERT]',
      paperLimitsBody:
        'Droplets < 50 µm (or < 100 µm at high RH) may not leave a visible stain; droplets > 500 µm splash or coalesce; coverage > 20% increases stain overlap; coverage > 50% loses quantitative reliability; RH > 85% darkens cards from ambient moisture. Card checks are distribution indicators, never standalone efficacy approval.',
      settingsTitle: 'Settings: Editable Thresholds & Display',
      settingsSubtitle:
        'Customize app default thresholds. Items marked [FACT/SOURCE] show the primary source; [APP DEFAULT: editable] items can be tuned to farm protocols.',
      sourcesTitle: 'Technical Sources & Bibliography',
      sourcesSubtitle:
        'Complete catalog of verifiable sources behind formulas, ISO/ASABE tables, card protocols, drone rules, and psychrometry (zero runtime external requests).',
      croquiViews: {
        front: 'Front',
        side: 'Side',
        top: 'Top',
        iso: 'Isometric',
        rear: 'Rear',
        illustration: 'Illustration',
        technical: 'Technical drawing',
        expand: 'Expand diagram',
        closeModal: 'Close',
        perspectiveNote: 'Reference illustration (3/4 perspective, dimensions shown only on orthographic drawings)',
        isoNote: 'Isometric visual support view (proportional boom/swath & heights; non-scaled)',
      },
      simHeatmap: {
        sectionTitle: 'Swath uniformity model (passes)',
        profileLabel: 'Nozzle distribution profile',
        profiles: {
          triangular: 'Triangular (standard fan)',
          trapezoidal: 'Trapezoidal (50% plateau)',
          uniforme: 'Uniform (swath within your limits)',
        },
        syncBoomWidth: 'Use boom width L',
        mapTitle: 'Simulated application rate map (% of target), 4 passes',
        disclaimer: 'Calculated simulation from overlap model, not a field measurement',
        headlandLabel: 'Headland',
        refillPointLabel: 'Refill point',
        passPrefix: 'P',
        scaleTitle: '% of target:',
        interiorCvLabel: 'Simulated CV (interior)',
        totalCvLabel: 'Whole-field CV (w/ borders)',
        meanRateLabel: 'Mean rate (interior)',
        minRateLabel: 'Minimum (interior)',
        maxRateLabel: 'Maximum (interior)',
        comparisonTitle: 'Descriptive comparison: simulated CV vs. sensitive paper',
        simCvRow: 'Simulated CV: interior (pass junctions)',
        simTotalCvRow: 'Simulated CV: whole field (incl. borders)',
        paperCvRow: 'Measured CV on sensitive paper (Uniformity)',
        paperUnavailable: 'No valid reading (requires ≥ 3 cards in Uniformity)',
        comparisonNote:
          'Purely descriptive side-by-side comparison between geometric overlap model and card variability, no automated diagnosis.',
      },
    },
  },
};
