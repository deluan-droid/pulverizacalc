import {
  areaPerWorkday_ha,
  atmosphericPressure_kPa,
  lengthCm_to_m,
  deltaTemperature_C,
  nozzleCountRatio,
  nozzlesOutsideShare_pct,
  observedDropletDensity_per_cm2,
  operationPlan,
  productPerTank,
  productTotal,
  relativeDeviation_pct,
  rowsSpannedByBoom,
  sampleStatistics,
  saturationVaporPressure_kPa,
  timePerHectare_min,
  usableTankVolume_L,
  wetBulbPsychrometric_C,
} from 'pulverizacalc-core';
import { CAMPOS_LIMITE_BULA, lerLimitesBula } from '../calc/registroOperacao';
import {
  avaliarClima,
  avaliarRegraR10DroneTaxaBula,
  avaliarRegraR11CaldaConcentracao,
  avaliarRegraR1PressaoBico,
  avaliarRegraR2InducaoAr,
  avaliarRegraR3VelocidadeMax,
  avaliarRegraR4TaxaReal,
  avaliarRegraR5BicoColeta,
  avaliarRegraR6Altura,
  avaliarRegraR8DroneInviavel,
  avaliarRegraR9DroneAutonomia,
  avaliarSemaforosPapel,
  calcCaldaTanque,
  calcCapacidadeTeorica,
  calcDesviosBico,
  calcDronePulverizador,
  calcEspacamentoDirigida,
  calcEstatistica,
  calcGeometriaAltura,
  calcLarguraBarra,
  calcPressaoNecessaria,
  calcSimulacaoMapa,
  calcTaxa,
  folgaPneu,
  calcVazaoBico,
  calcVazaoColeta,
  calcVazaoPorPressao,
  calcVazaoTotal,
  calcVelocidadeReal,
  calcVolumeEsperadoColeta,
  diagnosticarPapel,
  recomendarBicos,
} from '../calc';
import {
  BicoCatalogo,
  CATALOGO_BICOS_PADRAO,
  FAMILIAS_BICOS,
  ISO_10625,
} from '../data/bicos';
import { CATALOGO_TEEJET_AIXR } from '../data/catalogoFabricantes';
import { CATALOGO_FABRICANTES_EXTRA } from '../data/catalogoFabricantesExtra';
import { getCulturaPreset } from '../data/culturas';
import { DEFAULT_LIMIARES, LimiaresMap } from '../data/limiares';
import {
  Alerta,
  AllCalculatedResults,
  CaldaProdutoInput,
  CalculatorInputs,
  CalibrationResult,
  CropType,
  DilutionTankResult,
  DronePresetId,
  DroneSprayerResult,
  DropletSampleComputed,
  DropletSampleFieldKey,
  DropletSampleInput,
  DropletSampleValidationMap,
  DropletUniformityResult,
  EstratoPapel,
  FieldError,
  FieldValidationMap,
  Language,
  NozzleIsoCode,
  NozzlesResult,
  NumericInputKey,
  OperationSimResult,
  ProductDoseUnit,
  ScreenId,
  SpeedCapacityResult,
  SprayerEquipmentType,
  WeatherDeltaTResult,
} from '../types/calculator';
import { desembrulhar } from '../calc/nucleo';
import type { FolgaPneu } from '../calc/tireClearance';
import { decimaisPt, formatNumber, parseStrictNumber } from './formatting';
import pkg from '../../package.json';

// Versão única: a do package.json do app.
export const APP_VERSION: string = pkg.version;
/** Versão do esquema de dados salvos e exportados. 8: estado versionado com registros de operação e favoritos. */
export const SCHEMA_VERSION = 8;

export interface IsoNozzlePreset {
  code: Exclude<NozzleIsoCode, 'custom'>;
  colorHex: string;
  textDark?: boolean;
  flowLMin: number; // at 3.0 bar
  refPressureBar: number;
  ral: string;
}

export const ISO_NOZZLE_PRESETS: Record<
  Exclude<NozzleIsoCode, 'custom'>,
  IsoNozzlePreset
> = Object.fromEntries(
  ISO_10625.map((item) => [
    item.tamanho,
    {
      code: item.tamanho as Exclude<NozzleIsoCode, 'custom'>,
      colorHex: item.colorHex,
      textDark: item.textDark,
      flowLMin: item.vazao3BarLMin,
      refPressureBar: 3.0,
      ral: item.ral,
    },
  ])
) as Record<Exclude<NozzleIsoCode, 'custom'>, IsoNozzlePreset>;

export const ISO_NOZZLE_ORDER: Exclude<NozzleIsoCode, 'custom'>[] = ISO_10625.map(
  (item) => item.tamanho as Exclude<NozzleIsoCode, 'custom'>
);

export function applyIsoNozzlePreset(
  isoCode: NozzleIsoCode,
  lang: Language
): Partial<CalculatorInputs> {
  if (isoCode === 'custom') {
    return { nozzleIsoCode: 'custom' };
  }
  const preset = ISO_NOZZLE_PRESETS[isoCode];
  return {
    nozzleIsoCode: isoCode,
    nominalNozzleFlow: formatNumber(preset.flowLMin, lang, 2),
    referencePressure: formatNumber(preset.refPressureBar, lang, 1),
  };
}

export function applyDronePreset(
  preset: DronePresetId,
  lang: Language
): Partial<CalculatorInputs> {
  if (preset === 't50_2') {
    return {
      dronePreset: 't50_2',
      droneTankCapacity: '40',
      droneNumAtomizers: '2',
      droneMaxSystemFlow: lang === 'pt' ? '16,0' : '16.0',
    };
  }
  if (preset === 't50_4') {
    return {
      dronePreset: 't50_4',
      droneTankCapacity: '40',
      droneNumAtomizers: '4',
      droneMaxSystemFlow: lang === 'pt' ? '24,0' : '24.0',
    };
  }
  return { dronePreset: 'custom' };
}

export function getRowSpacingForCrop(
  crop: CropType,
  lang: Language
): string | null {
  const preset = getCulturaPreset(crop);
  if (!preset || preset.espacamentoLinhasPadraoM === null) return null;
  return formatNumber(preset.espacamentoLinhasPadraoM, lang, 2);
}

export interface FieldSpec {
  min: number;
  max: number;
  mustBePositive: boolean;
  allowNegative: boolean;
  unit: string;
}

export const FIELD_SPECS: Record<NumericInputKey, FieldSpec> = {
  cropRowSpacing: { min: 0.1, max: 6, mustBePositive: true, allowNegative: false, unit: 'm' },
  boomHeight: { min: 0.2, max: 1.5, mustBePositive: true, allowNegative: false, unit: 'm' },
  plantHeight: { min: 0.05, max: 5, mustBePositive: true, allowNegative: false, unit: 'm' },
  trackWidth: { min: 0.8, max: 5, mustBePositive: true, allowNegative: false, unit: 'm' },
  tireWidth: { min: 0.1, max: 1.2, mustBePositive: true, allowNegative: false, unit: 'm' },
  frontTrackWidth: { min: 0.8, max: 5, mustBePositive: true, allowNegative: false, unit: 'm' },
  frontTireWidth: { min: 0.1, max: 1.2, mustBePositive: true, allowNegative: false, unit: 'm' },
  groundClearance: { min: 0.2, max: 3.5, mustBePositive: true, allowNegative: false, unit: 'm' },

  nozzleFlow: { min: 0.05, max: 40, mustBePositive: true, allowNegative: false, unit: 'L/min' },
  speed: { min: 2, max: 40, mustBePositive: true, allowNegative: false, unit: 'km/h' },
  maxMachineSpeed: { min: 2, max: 60, mustBePositive: true, allowNegative: false, unit: 'km/h' },
  nozzleSpacing: { min: 0.1, max: 1.5, mustBePositive: true, allowNegative: false, unit: 'm' },
  targetVolume: { min: 5, max: 1000, mustBePositive: true, allowNegative: false, unit: 'L/ha' },

  distance: { min: 10, max: 500, mustBePositive: true, allowNegative: false, unit: 'm' },
  timeSec: { min: 1, max: 600, mustBePositive: true, allowNegative: false, unit: 's' },
  boomWidth: { min: 0.2, max: 60, mustBePositive: true, allowNegative: false, unit: 'm' },
  fieldEfficiency: { min: 10, max: 100, mustBePositive: true, allowNegative: false, unit: '%' },
  collectionTimeSec: { min: 10, max: 120, mustBePositive: true, allowNegative: false, unit: 's' },

  nominalNozzleFlow: { min: 0.05, max: 40, mustBePositive: true, allowNegative: false, unit: 'L/min' },
  referencePressure: { min: 0.5, max: 20, mustBePositive: true, allowNegative: false, unit: 'bar' },
  workingPressure: { min: 0.5, max: 20, mustBePositive: true, allowNegative: false, unit: 'bar' },
  measuredNozzleFlow: { min: 0.05, max: 40, mustBePositive: true, allowNegative: false, unit: 'L/min' },

  productDose: { min: 0.001, max: 100000, mustBePositive: true, allowNegative: false, unit: 'L/ha' },
  sprayVolume: { min: 5, max: 1000, mustBePositive: true, allowNegative: false, unit: 'L/ha' },
  area: { min: 0.01, max: 100000, mustBePositive: true, allowNegative: false, unit: 'ha' },
  tankCapacity: { min: 5, max: 20000, mustBePositive: true, allowNegative: false, unit: 'L' },
  usableTankPct: { min: 50, max: 100, mustBePositive: true, allowNegative: false, unit: '%' },

  temperature: { min: -10, max: 50, mustBePositive: false, allowNegative: true, unit: '°C' },
  humidity: { min: 5, max: 100, mustBePositive: true, allowNegative: false, unit: '%' },
  windSpeed: { min: 0, max: 80, mustBePositive: false, allowNegative: false, unit: 'km/h' },
  altitude: { min: 0, max: 3000, mustBePositive: false, allowNegative: false, unit: 'm' },

  operationalCapacity: { min: 0.1, max: 150, mustBePositive: true, allowNegative: false, unit: 'ha/h' },
  refillTimeMin: { min: 0, max: 240, mustBePositive: false, allowNegative: false, unit: 'min' },
  simPassWidth: { min: 1, max: 60, mustBePositive: true, allowNegative: false, unit: 'm' },
  simPassOverlapPct: { min: 0, max: 50, mustBePositive: false, allowNegative: false, unit: '%' },
  simGuidanceError: { min: 0, max: 3, mustBePositive: false, allowNegative: false, unit: 'm' },

  droneNumAtomizers: { min: 1, max: 16, mustBePositive: true, allowNegative: false, unit: '' },
  droneMaxSystemFlow: { min: 0.1, max: 100, mustBePositive: true, allowNegative: false, unit: 'L/min' },
  droneFlightHeight: { min: 1, max: 30, mustBePositive: true, allowNegative: false, unit: 'm' },
  droneArea: { min: 0.01, max: 100000, mustBePositive: true, allowNegative: false, unit: 'ha' },
  droneTargetVolume: { min: 1, max: 100, mustBePositive: true, allowNegative: false, unit: 'L/ha' },
  droneSpeed: { min: 3.6, max: 54, mustBePositive: true, allowNegative: false, unit: 'km/h' },
  droneSwathWidth: { min: 1, max: 20, mustBePositive: true, allowNegative: false, unit: 'm' },
  droneTankCapacity: { min: 1, max: 300, mustBePositive: true, allowNegative: false, unit: 'L' },
};

export function isNumericInputKey(key: keyof CalculatorInputs): key is NumericInputKey {
  return Object.prototype.hasOwnProperty.call(FIELD_SPECS, key);
}

export const SCREEN_FIELDS: Record<
  Exclude<ScreenId, 'report' | 'settings' | 'sources'>,
  NumericInputKey[]
> = {
  calibration: ['nozzleFlow', 'speed', 'nozzleSpacing', 'targetVolume'],
  speedCapacity: ['distance', 'timeSec', 'boomWidth', 'fieldEfficiency'],
  nozzles: [
    'targetVolume',
    'speed',
    'nozzleSpacing',
    'boomWidth',
    'nominalNozzleFlow',
    'referencePressure',
    'workingPressure',
    'measuredNozzleFlow',
  ],
  dropletUniformity: [],
  dilutionTank: ['productDose', 'sprayVolume', 'area', 'tankCapacity', 'usableTankPct'],
  weatherDeltaT: ['temperature', 'humidity', 'windSpeed', 'altitude'],
  operationSim: [
    'area',
    'sprayVolume',
    'tankCapacity',
    'operationalCapacity',
    'refillTimeMin',
    'simPassWidth',
    'simPassOverlapPct',
    'simGuidanceError',
  ],
  droneSprayer: [
    'droneTargetVolume',
    'droneSpeed',
    'droneSwathWidth',
    'droneTankCapacity',
    'droneNumAtomizers',
    'droneMaxSystemFlow',
    'droneFlightHeight',
    'droneArea',
  ],
};

export const OPTIONAL_UNIFORMITY_SPECS: Record<
  'uniformityTargetDensity' | 'uniformityTargetCoverage',
  FieldSpec
> = {
  uniformityTargetDensity: {
    min: 0.1,
    max: 5000,
    mustBePositive: true,
    allowNegative: false,
    unit: 'gotas/cm²',
  },
  uniformityTargetCoverage: {
    min: 0.1,
    max: 100,
    mustBePositive: true,
    allowNegative: false,
    unit: '%',
  },
};

export const SAMPLE_FIELD_SPECS: Record<
  DropletSampleFieldKey,
  FieldSpec & { optional?: boolean; integerOnly?: boolean }
> = {
  count: {
    min: 0,
    max: 50000,
    mustBePositive: false,
    allowNegative: false,
    unit: '',
    integerOnly: true,
  },
  areaCm2: {
    min: 0.01,
    max: 100,
    mustBePositive: true,
    allowNegative: false,
    unit: 'cm²',
  },
  coveragePct: {
    min: 0,
    max: 100,
    mustBePositive: false,
    allowNegative: false,
    unit: '%',
  },
  stainDiameterMm: {
    min: 0.01,
    max: 20,
    mustBePositive: true,
    allowNegative: false,
    unit: 'mm',
    optional: true,
  },
  posicaoX: {
    min: -20,
    max: 60,
    mustBePositive: false,
    allowNegative: true,
    unit: 'm',
    optional: true,
  },
  repeticao: {
    min: 1,
    max: 10,
    mustBePositive: true,
    allowNegative: false,
    unit: '',
    integerOnly: true,
    optional: true,
  },
  dmvUm: {
    min: 30,
    max: 2000,
    mustBePositive: true,
    allowNegative: false,
    unit: 'µm',
    optional: true,
  },
};

export const CONTEXT_NUMERIC_FIELDS: NumericInputKey[] = [
  'cropRowSpacing',
  'boomHeight',
  'plantHeight',
  'trackWidth',
  'tireWidth',
  'frontTrackWidth',
  'frontTireWidth',
  'groundClearance',
];

export function getInitialExampleInputs(lang: Language): CalculatorInputs {
  const sep = (v: string) => (lang === 'pt' ? v : v.replace(',', '.'));
  return {
    cropType: 'soybean',
    customCrop: '',
    cropRowSpacing: sep('0,50'),
    estadio: lang === 'pt' ? 'R1 (início florescimento)' : 'R1 (beginning bloom)',
    alvo: 'folha',
    tipoProduto: 'fungicidaSist',
    boomHeight: sep('0,50'),
    plantHeight: sep('0,80'),
    fieldPlotId: lang === 'pt' ? 'Talhão 04' : 'Field 04',
    operador: '',
    responsavelTecnico: '',
    sprayerEquipment: 'selfPropelled' as SprayerEquipmentType,
    sprayerModel: '',
    trackWidth: sep('2,80'),
    tireSpec: '380/90 R46',
    tireWidth: sep('0,38'),
    tireWidthUnit: 'm',
    frontTrackWidth: sep('2,40'),
    frontTireSpec: '14.9-24',
    frontTireWidth: sep('0,378'),
    groundClearance: sep('1,60'),

    nozzleType: 'flatFan',
    fanAngle: '110',
    nozzleIsoCode: '025',
    filterMesh: '80',
    desiredDropletClass: '',

    nozzleFlow: sep('1,04'),
    speed: sep('8,0'),
    maxMachineSpeed: sep('25,0'),
    nozzleSpacing: sep('0,50'),
    targetVolume: '150',
    pressureUnit: 'bar',
    directedMode: false,
    nozzlesPerRow: '1',

    distance: '100',
    timeSec: '45',
    timeSecRep2: '',
    timeSecRep3: '',
    boomWidth: sep('24,0'),
    fieldEfficiency: '70',

    collectionTimeSec: '30',
    collectedVolumesMl: ['510', '520', '515', '522', '518', '508', '545', '522'],

    nominalNozzleFlow: sep('1,00'),
    referencePressure: sep('3,0'),
    workingPressure: sep('3,0'),
    measuredNozzleFlow: sep('1,14'),

    productDose: sep('2,5'),
    productDoseUnit: 'L/ha',
    sprayVolume: '150',
    area: '100',
    tankCapacity: '2000',
    usableTankPct: '100',
    caldaProdutos: [
      {
        id: 'p1',
        nome: lang === 'pt' ? 'Produto 1 (conforme bula)' : 'Product 1 (per label)',
        dose: sep('2,5'),
        unit: 'L/ha',
        formulacao: 'SC',
      },
    ],

    temperature: sep('26,0'),
    humidity: '58',
    windSpeed: sep('6,5'),
    windUnit: 'km/h',
    windGust: '',
    windDirection: 'NE',
    windTowardSensitiveArea: false,
    clearSky: true,
    dayPeriod: 'manha',
    rainForecastHours: '',
    rainFreeLabelHours: '',
    labelWindMax: '',
    labelTempMax: '',
    labelHumidityMin: '',
    labelDeltaTMax: '',
    hasAirInductionNozzle: false,
    altitude: '500',

    operationalCapacity: sep('13,44'),
    refillTimeMin: '20',
    simNozzleProfile: 'trapezoidal',
    simPassWidth: sep('24,0'),
    simPassOverlapPct: sep('0,0'),
    simGuidanceError: sep('0,30'),

    dronePreset: 't50_2',
    droneNumAtomizers: '2',
    droneMaxSystemFlow: sep('16,0'),
    droneFlightHeight: sep('3,0'),
    droneArea: '50',
    droneTargetVolume: sep('10,0'),
    droneSpeed: sep('24,0'),
    droneSwathWidth: sep('6,0'),
    droneTankCapacity: '40',
    droneAutonomyMin: '18',
    droneLabelMinRate: '',
    droneLabelHeight: '',
    droneLabelSwath: '',
    droneMeasuredSwath: '',
    droneChecklist: {
      distancia20m: false,
      naoSobrevoarPovoadosAbastecido: false,
      placaAviso: false,
      extintorAguaSabaoPrimeirosSocorros: false,
      telefonesEmergenciaCiatox: false,
      epiColetes: false,
      registroSipeagro: false,
      caarAplicador: false,
      anacRbacE94: false,
      deceaSarpas: false,
      relatorioMensalDia15: false,
      guardaRegistros2Anos: false,
    },
    droneMapa298: {
      horaInicio: '',
      horaTermino: '',
      coordenadas: '',
      tipoAtividade: lang === 'pt' ? 'Pulverização foliar' : 'Foliar spraying',
      marcaComercial: '',
      identificacaoAnac: '',
      modeloPontaDrone: 'DJI LX8060SZ (rotativo)',
      anexoMapa: '',
      anexoReceituario: '',
    },

    paperType: 'waterSensitive',
    customPaperType: '',
    uniformityTargetDensity: '',
    uniformityTargetCoverage: '',
    paperObservation: '',
    dropletSamples: [
      {
        id: 's1',
        position:
          lang === 'pt'
            ? 'Barra esquerda, topo da planta'
            : 'Left boom: canopy top',
        posicaoX: sep('0,0'),
        estrato: 'superior',
        repeticao: '1',
        count: '62',
        areaCm2: sep('1,00'),
        coveragePct: sep('12,4'),
        stainDiameterMm: '',
        dmvUm: '',
        isControlCard: false,
      },
      {
        id: 's2',
        position:
          lang === 'pt'
            ? 'Barra centro-esq., topo da planta'
            : 'Center-left: canopy top',
        posicaoX: sep('1,0'),
        estrato: 'superior',
        repeticao: '1',
        count: '58',
        areaCm2: sep('1,00'),
        coveragePct: sep('11,8'),
        stainDiameterMm: '',
        dmvUm: '',
        isControlCard: false,
      },
      {
        id: 's3',
        position:
          lang === 'pt'
            ? 'Barra centro-dir., terço médio'
            : 'Center-right: mid canopy',
        posicaoX: sep('2,0'),
        estrato: 'medio',
        repeticao: '1',
        count: '71',
        areaCm2: sep('1,00'),
        coveragePct: sep('14,1'),
        stainDiameterMm: '',
        dmvUm: '',
        isControlCard: false,
      },
      {
        id: 's4',
        position:
          lang === 'pt'
            ? 'Barra direita: terço médio'
            : 'Right boom: mid canopy',
        posicaoX: sep('3,0'),
        estrato: 'medio',
        repeticao: '1',
        count: '55',
        areaCm2: sep('1,00'),
        coveragePct: sep('10,9'),
        stainDiameterMm: '',
        dmvUm: '',
        isControlCard: false,
      },
    ],
  };
}

export function getEmptyInputs(): CalculatorInputs {
  const emptySample = (id: string): DropletSampleInput => ({
    id,
    position: '',
    posicaoX: '',
    estrato: 'na',
    repeticao: '1',
    count: '',
    areaCm2: '',
    coveragePct: '',
    stainDiameterMm: '',
    dmvUm: '',
    isControlCard: false,
  });

  return {
    cropType: 'soybean',
    customCrop: '',
    cropRowSpacing: '',
    estadio: '',
    alvo: 'folha',
    tipoProduto: 'fungicidaSist',
    boomHeight: '',
    plantHeight: '',
    fieldPlotId: '',
    operador: '',
    responsavelTecnico: '',
    sprayerEquipment: 'selfPropelled',
    sprayerModel: '',
    trackWidth: '',
    tireSpec: '',
    tireWidth: '',
    tireWidthUnit: 'm',
    frontTrackWidth: '',
    frontTireSpec: '',
    frontTireWidth: '',
    groundClearance: '',

    nozzleType: 'flatFan',
    fanAngle: '110',
    nozzleIsoCode: 'custom',
    filterMesh: 'unknown',
    desiredDropletClass: '',

    nozzleFlow: '',
    speed: '',
    maxMachineSpeed: '',
    nozzleSpacing: '',
    targetVolume: '',
    pressureUnit: 'bar',
    directedMode: false,
    nozzlesPerRow: '1',

    distance: '',
    timeSec: '',
    timeSecRep2: '',
    timeSecRep3: '',
    boomWidth: '',
    fieldEfficiency: '',

    collectionTimeSec: '30',
    collectedVolumesMl: ['', '', '', '', '', '', '', ''],

    nominalNozzleFlow: '',
    referencePressure: '',
    workingPressure: '',
    measuredNozzleFlow: '',

    productDose: '',
    productDoseUnit: 'L/ha',
    sprayVolume: '',
    area: '',
    tankCapacity: '',
    usableTankPct: '100',
    caldaProdutos: [
      { id: 'p1', nome: '', dose: '', unit: 'L/ha', formulacao: '' },
    ],

    temperature: '',
    humidity: '',
    windSpeed: '',
    windUnit: 'km/h',
    windGust: '',
    windDirection: 'N',
    windTowardSensitiveArea: false,
    clearSky: false,
    dayPeriod: 'manha',
    rainForecastHours: '',
    rainFreeLabelHours: '',
    labelWindMax: '',
    labelTempMax: '',
    labelHumidityMin: '',
    labelDeltaTMax: '',
    hasAirInductionNozzle: false,
    altitude: '',

    operationalCapacity: '',
    refillTimeMin: '',
    simNozzleProfile: 'trapezoidal',
    simPassWidth: '',
    simPassOverlapPct: '0',
    simGuidanceError: '0',

    dronePreset: 't50_2',
    droneNumAtomizers: '2',
    droneMaxSystemFlow: '',
    droneFlightHeight: '',
    droneArea: '',
    droneTargetVolume: '',
    droneSpeed: '',
    droneSwathWidth: '',
    droneTankCapacity: '',
    droneAutonomyMin: '',
    droneLabelMinRate: '',
    droneLabelHeight: '',
    droneLabelSwath: '',
    droneMeasuredSwath: '',
    droneChecklist: {
      distancia20m: false,
      naoSobrevoarPovoadosAbastecido: false,
      placaAviso: false,
      extintorAguaSabaoPrimeirosSocorros: false,
      telefonesEmergenciaCiatox: false,
      epiColetes: false,
      registroSipeagro: false,
      caarAplicador: false,
      anacRbacE94: false,
      deceaSarpas: false,
      relatorioMensalDia15: false,
      guardaRegistros2Anos: false,
    },
    droneMapa298: {
      horaInicio: '',
      horaTermino: '',
      coordenadas: '',
      tipoAtividade: '',
      marcaComercial: '',
      identificacaoAnac: '',
      modeloPontaDrone: '',
      anexoMapa: '',
      anexoReceituario: '',
    },

    paperType: 'waterSensitive',
    customPaperType: '',
    uniformityTargetDensity: '',
    uniformityTargetCoverage: '',
    paperObservation: '',
    dropletSamples: [emptySample('s1'), emptySample('s2'), emptySample('s3')],
  };
}

export function getScreenExamplePatch(
  screen: ScreenId,
  lang: Language
): Partial<CalculatorInputs> {
  const full = getInitialExampleInputs(lang);
  if (screen === 'report' || screen === 'settings' || screen === 'sources') return full;

  const patch: Partial<CalculatorInputs> = {};
  for (const key of SCREEN_FIELDS[screen]) {
    (patch as Record<string, unknown>)[key] = full[key];
  }
  if (screen === 'calibration' || screen === 'nozzles') {
    patch.cropType = full.cropType;
    patch.customCrop = full.customCrop;
    patch.cropRowSpacing = full.cropRowSpacing;
    patch.estadio = full.estadio;
    patch.alvo = full.alvo;
    patch.tipoProduto = full.tipoProduto;
    patch.boomHeight = full.boomHeight;
    patch.plantHeight = full.plantHeight;
    patch.fieldPlotId = full.fieldPlotId;
    patch.sprayerEquipment = full.sprayerEquipment;
    patch.sprayerModel = full.sprayerModel;
    patch.trackWidth = full.trackWidth;
    patch.tireSpec = full.tireSpec;
    patch.tireWidth = full.tireWidth;
    patch.tireWidthUnit = full.tireWidthUnit;
    patch.frontTrackWidth = full.frontTrackWidth;
    patch.frontTireSpec = full.frontTireSpec;
    patch.frontTireWidth = full.frontTireWidth;
    patch.groundClearance = full.groundClearance;
  }
  if (screen === 'calibration') {
    patch.maxMachineSpeed = full.maxMachineSpeed;
    patch.collectionTimeSec = full.collectionTimeSec;
    patch.collectedVolumesMl = [...full.collectedVolumesMl];
    patch.directedMode = full.directedMode;
    patch.nozzlesPerRow = full.nozzlesPerRow;
  }
  if (screen === 'speedCapacity') {
    patch.timeSecRep2 = full.timeSecRep2;
    patch.timeSecRep3 = full.timeSecRep3;
  }
  if (screen === 'nozzles') {
    patch.nozzleType = full.nozzleType;
    patch.fanAngle = full.fanAngle;
    patch.nozzleIsoCode = full.nozzleIsoCode;
    patch.filterMesh = full.filterMesh;
    patch.desiredDropletClass = full.desiredDropletClass;
  }
  if (screen === 'dropletUniformity') {
    patch.paperType = full.paperType;
    patch.customPaperType = full.customPaperType;
    patch.uniformityTargetDensity = full.uniformityTargetDensity;
    patch.uniformityTargetCoverage = full.uniformityTargetCoverage;
    patch.dropletSamples = full.dropletSamples.map((s) => ({ ...s }));
    patch.tipoProduto = full.tipoProduto;
  }
  if (screen === 'dilutionTank') {
    patch.productDoseUnit = full.productDoseUnit;
    patch.caldaProdutos = full.caldaProdutos.map((p) => ({ ...p }));
  }
  if (screen === 'weatherDeltaT') {
    patch.windUnit = full.windUnit;
    patch.windDirection = full.windDirection;
    patch.windTowardSensitiveArea = full.windTowardSensitiveArea;
    patch.clearSky = full.clearSky;
    patch.dayPeriod = full.dayPeriod;
    patch.hasAirInductionNozzle = full.hasAirInductionNozzle;
  }
  if (screen === 'operationSim') {
    patch.simNozzleProfile = full.simNozzleProfile;
  }
  if (screen === 'droneSprayer') {
    patch.dronePreset = full.dronePreset;
    patch.droneAutonomyMin = full.droneAutonomyMin;
  }
  return patch;
}

export function validateInputs(
  inputs: CalculatorInputs,
  lang: Language
): FieldValidationMap {
  const errors: FieldValidationMap = {};
  const numericValues: Partial<Record<NumericInputKey, number>> = {};

  (Object.keys(FIELD_SPECS) as NumericInputKey[]).forEach((key) => {
    let spec = FIELD_SPECS[key];
    if ((key === 'tireWidth' || key === 'frontTireWidth') && inputs.tireWidthUnit === 'cm') {
      spec = { min: 10, max: 120, mustBePositive: true, allowNegative: false, unit: 'cm' };
    }
    const unit = key === 'productDose' ? inputs.productDoseUnit : spec.unit;
    const raw = inputs[key];

    // Optional numeric fields (allow blank without E001)
    if (key === 'maxMachineSpeed' && (!raw || raw.trim().length === 0)) {
      return;
    }

    // Eixo dianteiro: só existe no trator e pode ficar em branco (a tela avisa que não foi avaliado)
    if (
      (key === 'frontTrackWidth' || key === 'frontTireWidth') &&
      (inputs.sprayerEquipment !== 'mountedTractor' || !raw || raw.trim().length === 0)
    ) {
      return;
    }

    const parsed = parseStrictNumber(raw, lang, {
      allowNegative: spec.allowNegative,
      integerOnly: key === 'droneNumAtomizers',
    });

    if (!parsed.ok) {
      if (parsed.code === 'E001') {
        errors[key] = {
          code: 'E001',
          message:
            lang === 'pt'
              ? 'E001: Campo obrigatório vazio.'
              : 'E001: Required field is empty.',
        };
      } else {
        errors[key] = {
          code: 'E002',
          message:
            lang === 'pt'
              ? 'E002: Formato inválido para PT-BR (use apenas vírgula decimal, ex.: 1,04).'
              : 'E002: Invalid format for EN (use only dot decimal, e.g. 1.04).',
        };
      }
      return;
    }

    const val = parsed.value;
    if (spec.mustBePositive && val <= 0) {
      errors[key] = {
        code: 'E004',
        message:
          lang === 'pt'
            ? 'E004: O valor deve ser maior que zero.'
            : 'E004: Value must be greater than zero.',
      };
      return;
    }

    if (val < spec.min || val > spec.max) {
      const minStr = formatNumber(spec.min, lang, 2, {
        trimTrailingZeros: true,
      });
      const maxStr = formatNumber(spec.max, lang, 2, {
        trimTrailingZeros: true,
      });
      errors[key] = {
        code: 'E003',
        message:
          lang === 'pt'
            ? `E003: Fora da faixa permitida (${minStr} a ${maxStr} ${unit}).`
            : `E003: Out of allowed range (${minStr} to ${maxStr} ${unit}).`,
      };
      return;
    }

    numericValues[key] = val;
  });

  // Cross-field combinations (E005)
  const dose = numericValues.productDose;
  const sprayVol = numericValues.sprayVolume;
  const tankCap = numericValues.tankCapacity;
  const utilPct = numericValues.usableTankPct;
  const usableTank =
    tankCap !== undefined && utilPct !== undefined ? usableTankVolume_L(tankCap, utilPct) : undefined;
  if (
    inputs.productDoseUnit === 'L/ha' &&
    dose !== undefined &&
    sprayVol !== undefined &&
    usableTank !== undefined
  ) {
    const doseNoTanque = productPerTank(dose, usableTank, sprayVol);
    if (dose >= sprayVol || doseNoTanque >= usableTank) {
      const msg =
        lang === 'pt'
          ? 'E005: Combinação inválida, produto líquido por tanque iguala ou excede o volume útil do tanque.'
          : 'E005: Invalid combination, liquid product per tank equals or exceeds usable tank volume.';
      errors.productDose = { code: 'E005', message: msg };
    }
  }

  const boomW = numericValues.boomWidth;
  const spacing = numericValues.nozzleSpacing;
  if (boomW !== undefined && spacing !== undefined && boomW < spacing) {
    const msg =
      lang === 'pt'
        ? 'E005: Combinação inválida, largura da barra menor que o espaçamento entre bicos.'
        : 'E005: Invalid combination, boom width is smaller than nozzle spacing.';
    errors.boomWidth = { code: 'E005', message: msg };
  }

  // Optional user/RT targets on dropletUniformity
  (['uniformityTargetDensity', 'uniformityTargetCoverage'] as const).forEach(
    (key) => {
      const raw = inputs[key];
      if (!raw || raw.trim().length === 0) return;
      const spec = OPTIONAL_UNIFORMITY_SPECS[key];
      const unitLabel =
        key === 'uniformityTargetDensity'
          ? lang === 'pt'
            ? 'gotas/cm²'
            : 'drops/cm²'
          : '%';
      const err = validateSpecValue(raw, { ...spec, unit: unitLabel }, lang);
      if (err) errors[key] = err;
    }
  );

  return errors;
}

function validateSpecValue(
  raw: string,
  spec: FieldSpec & { optional?: boolean; integerOnly?: boolean },
  lang: Language
): FieldError | null {
  if (spec.optional && (!raw || raw.trim().length === 0)) {
    return null;
  }

  const parsed = parseStrictNumber(raw, lang, {
    allowNegative: spec.allowNegative,
    integerOnly: spec.integerOnly,
  });

  if (!parsed.ok) {
    if (parsed.code === 'E001') {
      return {
        code: 'E001',
        message:
          lang === 'pt'
            ? 'E001: Campo obrigatório vazio.'
            : 'E001: Required field is empty.',
      };
    }
    return {
      code: 'E002',
      message: spec.integerOnly
        ? lang === 'pt'
          ? 'E002: Informe um número inteiro válido.'
          : 'E002: Enter a valid integer.'
        : lang === 'pt'
          ? 'E002: Formato inválido para PT-BR (use apenas vírgula decimal, ex.: 1,04).'
          : 'E002: Invalid format for EN (use only dot decimal, e.g. 1.04).',
    };
  }

  const val = parsed.value;
  if (spec.mustBePositive && val <= 0) {
    return {
      code: 'E004',
      message:
        lang === 'pt'
          ? 'E004: O valor deve ser maior que zero.'
          : 'E004: Value must be greater than zero.',
    };
  }

  if (val < spec.min || val > spec.max) {
    const minStr = formatNumber(spec.min, lang, 2, { trimTrailingZeros: true });
    const maxStr = formatNumber(spec.max, lang, 2, { trimTrailingZeros: true });
    return {
      code: 'E003',
      message:
        lang === 'pt'
          ? `E003: Fora da faixa permitida (${minStr} a ${maxStr}${spec.unit ? ' ' + spec.unit : ''}).`
          : `E003: Out of allowed range (${minStr} to ${maxStr}${spec.unit ? ' ' + spec.unit : ''}).`,
    };
  }

  return null;
}

export function validateDropletSamples(
  samples: DropletSampleInput[],
  lang: Language
): DropletSampleValidationMap {
  const map: DropletSampleValidationMap = {};
  samples.forEach((sample) => {
    const rowErrs: Partial<Record<DropletSampleFieldKey, FieldError>> = {};
    (Object.keys(SAMPLE_FIELD_SPECS) as DropletSampleFieldKey[]).forEach(
      (field) => {
        const raw = sample[field] ?? '';
        const err = validateSpecValue(
          raw,
          SAMPLE_FIELD_SPECS[field],
          lang
        );
        if (err) rowErrs[field] = err;
      }
    );
    if (Object.keys(rowErrs).length > 0) {
      map[sample.id] = rowErrs;
    }
  });
  return map;
}

export function hasDropletSampleErrors(
  sampleErrors: DropletSampleValidationMap
): boolean {
  return Object.keys(sampleErrors).length > 0;
}

export function hasScreenErrors(
  screen: Exclude<ScreenId, 'report' | 'settings' | 'sources'>,
  errors: FieldValidationMap,
  sampleErrors: DropletSampleValidationMap = {}
): boolean {
  if (screen === 'dropletUniformity') {
    return (
      Boolean(errors.uniformityTargetDensity) ||
      Boolean(errors.uniformityTargetCoverage) ||
      hasDropletSampleErrors(sampleErrors)
    );
  }
  return SCREEN_FIELDS[screen].some((k) => Boolean(errors[k]));
}

export function getScreenFirstError(
  screen: ScreenId,
  errors: FieldValidationMap,
  sampleErrors: DropletSampleValidationMap = {}
): FieldError | null {
  if (screen === 'settings' || screen === 'sources') return null;
  if (screen === 'report') {
    for (const k of Object.keys(errors) as (keyof CalculatorInputs)[]) {
      const err = errors[k];
      if (err) return err;
    }
    for (const rowId of Object.keys(sampleErrors)) {
      const row = sampleErrors[rowId];
      for (const fk of Object.keys(row) as DropletSampleFieldKey[]) {
        if (row[fk]) return row[fk]!;
      }
    }
    return null;
  }
  if (screen === 'dropletUniformity') {
    for (const rowId of Object.keys(sampleErrors)) {
      const row = sampleErrors[rowId];
      for (const fk of Object.keys(row) as DropletSampleFieldKey[]) {
        if (row[fk]) return row[fk]!;
      }
    }
    if (errors.uniformityTargetDensity) return errors.uniformityTargetDensity;
    if (errors.uniformityTargetCoverage) return errors.uniformityTargetCoverage;
    return null;
  }
  const fieldsToCheck: NumericInputKey[] =
    screen === 'calibration' || screen === 'nozzles'
      ? [...CONTEXT_NUMERIC_FIELDS, ...SCREEN_FIELDS[screen]]
      : SCREEN_FIELDS[screen];
  for (const k of fieldsToCheck) {
    const err = errors[k];
    if (err) return err;
  }
  return null;
}

function getValidNumber(
  inputs: CalculatorInputs,
  key: NumericInputKey,
  lang: Language,
  errors: FieldValidationMap
): number | null {
  if (errors[key]) return null;
  const parsed = parseStrictNumber(inputs[key], lang, {
    allowNegative: FIELD_SPECS[key].allowNegative,
  });
  return parsed.ok ? parsed.value : null;
}

export function calculateCalibration(
  inputs: CalculatorInputs,
  lang: Language,
  errors: FieldValidationMap,
  limiares: LimiaresMap = DEFAULT_LIMIARES
): CalibrationResult {
  const emptyAltura: CalibrationResult['alturaAnalise'] = {
    wM: null,
    recobrimentoR: null,
    hMinM: null,
    sobreposicaoPct: null,
    hRecM: null,
    alerta: null,
  };

  if (hasScreenErrors('calibration', errors)) {
    return {
      valid: false,
      actualVolume: null,
      deviationPct: null,
      requiredNozzleFlow: null,
      withinTolerance: null,
      nivel: null,
      alertas: [],
      alturaAnalise: emptyAltura,
      coletaAnalise: null,
    };
  }

  const q = getValidNumber(inputs, 'nozzleFlow', lang, errors)!;
  const v = getValidNumber(inputs, 'speed', lang, errors)!;
  const eRaw = getValidNumber(inputs, 'nozzleSpacing', lang, errors)!;
  const rowSp = getValidNumber(inputs, 'cropRowSpacing', lang, errors);
  const bicosPorLinhaParsed = parseStrictNumber(inputs.nozzlesPerRow || '1', lang, {
    integerOnly: true,
  });
  const e =
    inputs.directedMode &&
    rowSp !== null &&
    bicosPorLinhaParsed.ok &&
    bicosPorLinhaParsed.value > 0
      ? calcEspacamentoDirigida(rowSp, bicosPorLinhaParsed.value)
      : eRaw;
  const target = getValidNumber(inputs, 'targetVolume', lang, errors)!;

  const actualVolume = calcTaxa(q, v, e);
  const deviationPct = relativeDeviation_pct(actualVolume, target);
  const requiredNozzleFlow = calcVazaoBico(target, v, e);
  const withinTolerance =
    Math.abs(deviationPct) <= limiares.calibracaoDesvioVerdePct.valor;
  const nivel =
    withinTolerance ? 'verde' : Math.abs(deviationPct) <= limiares.calibracaoDesvioAmareloPct.valor ? 'amarelo' : 'vermelho';

  const alertas: Alerta[] = [];
  alertas.push(avaliarRegraR4TaxaReal(actualVolume, target, limiares));

  const maxSpd = getValidNumber(inputs, 'maxMachineSpeed', lang, errors);
  const r3 = avaliarRegraR3VelocidadeMax(v, maxSpd);
  if (r3) alertas.push(r3);

  // F10 & F11 Altura
  const hM = getValidNumber(inputs, 'boomHeight', lang, errors);
  const angle = Number(inputs.fanAngle) || 110;
  let alturaAnalise = emptyAltura;
  if (hM !== null && hM > 0) {
    const geom = calcGeometriaAltura(
      hM,
      e,
      angle,
      limiares.alturaHRecOutroFator.valor
    );
    const r6 = avaliarRegraR6Altura(hM, geom.hMinM, geom.hRecM, limiares);
    alturaAnalise = {
      wM: geom.wM,
      recobrimentoR: geom.recobrimentoR,
      hMinM: geom.hMinM,
      sobreposicaoPct: geom.sobreposicaoPct,
      hRecM: geom.hRecM,
      alerta: r6,
    };
  }

  // F6 & F7 Coleta
  let coletaAnalise: CalibrationResult['coletaAnalise'] = null;
  const tCol = getValidNumber(inputs, 'collectionTimeSec', lang, errors);
  if (tCol !== null && tCol > 0 && inputs.collectedVolumesMl.length > 0) {
    const parsedMls: { index: number; ml: number }[] = [];
    inputs.collectedVolumesMl.forEach((raw, idx) => {
      if (!raw.trim()) return;
      const p = parseStrictNumber(raw, lang);
      if (p.ok && p.value >= 0) {
        parsedMls.push({ index: idx + 1, ml: p.value });
      }
    });

    if (parsedMls.length > 0) {
      const vespMl = calcVolumeEsperadoColeta(requiredNozzleFlow, tCol);
      const flows = parsedMls.map((m) => ({
        ...m,
        qLMin: calcVazaoColeta(m.ml, tCol),
      }));
      const mediasLMin = sampleStatistics(flows.map((m) => m.qLMin)).mean ?? 0;
      const taxaRealLHa = calcTaxa(mediasLMin, v, e);
      const desvioTaxaPct = relativeDeviation_pct(taxaRealLHa, target);

      const coletaAlertas: Alerta[] = [];
      const r4Coleta = avaliarRegraR4TaxaReal(taxaRealLHa, target, limiares);
      // rótulo próprio: a taxa da coleta por bico pode divergir da vazão coletada informada
      coletaAlertas.push({ ...r4Coleta, texto: `Coleta por bico: ${r4Coleta.texto}`, textoEn: `Per-nozzle collection: ${r4Coleta.textoEn}` });

      let countOut10 = 0;
      const bicos = flows.map((item) => {
        const { dNomPct, dMedPct } = calcDesviosBico(
          item.qLMin,
          requiredNozzleFlow,
          mediasLMin
        );
        const r5 = avaliarRegraR5BicoColeta(item.index, dNomPct, limiares);
        if (Math.abs(dNomPct) > limiares.coletaBicoAmareloPct.valor) {
          countOut10++;
        }
        if (r5.alerta) coletaAlertas.push(r5.alerta);
        return {
          index: item.index,
          ml: item.ml,
          qLMin: item.qLMin,
          dNomPct,
          dMedPct,
          nivel: r5.nivel,
        };
      });

      const pctFora10 = nozzlesOutsideShare_pct(countOut10, flows.length);
      const trocarJogo = pctFora10 > limiares.coletaMaxBicosForaPct.valor;
      if (trocarJogo) {
        coletaAlertas.push({
          nivel: 'vermelho',
          codigo: 'R5-FULL',
          texto: decimaisPt(`${pctFora10.toFixed(0)}% dos bicos fora de ±${limiares.coletaBicoAmareloPct.valor}% (> ${limiares.coletaMaxBicosForaPct.valor}%): confira a pressão; com a pressão certa, a referência orienta trocar o jogo completo de pontas.`),
          textoEn: `${pctFora10.toFixed(0)}% of nozzles outside ±${limiares.coletaBicoAmareloPct.valor}% (> ${limiares.coletaMaxBicosForaPct.valor}%): check the pressure; if it is correct, the reference advises replacing the full nozzle set.`,
          fonteId: 'F-IDR',
        });
      }

      if (flows.length < limiares.coletaMinBicos.valor) {
        coletaAlertas.push({
          nivel: 'amarelo',
          codigo: 'R5-MIN',
          texto: decimaisPt(`Amostragem com ${flows.length} bico(s): o IDR-Paraná orienta coletar pelo menos ${limiares.coletaMinBicos.valor} pontas (2 por seção).`),
          textoEn: `Sample has ${flows.length} nozzle(s): IDR-Paraná advises measuring at least ${limiares.coletaMinBicos.valor} tips (2 per boom section).`,
          fonteId: 'F-IDR',
        });
      }

      coletaAnalise = {
        vespMl,
        mediasLMin,
        taxaRealLHa,
        desvioTaxaPct,
        bicos,
        pctFora10,
        trocarJogo,
        alertas: coletaAlertas,
      };
    }
  }

  return {
    valid: true,
    actualVolume,
    deviationPct,
    requiredNozzleFlow,
    withinTolerance,
    nivel,
    alertas,
    alturaAnalise,
    coletaAnalise,
  };
}

export function calculateSpeedCapacity(
  inputs: CalculatorInputs,
  lang: Language,
  errors: FieldValidationMap
): SpeedCapacityResult {
  if (hasScreenErrors('speedCapacity', errors)) {
    return {
      valid: false,
      speedMs: null,
      speedKmh: null,
      effectiveCapacity: null,
      theoreticalCapacity: null,
      timePerHaMin: null,
      areaIn8h: null,
      avgTimeSec: null,
      repsCount: 0,
    };
  }

  const dist = getValidNumber(inputs, 'distance', lang, errors)!;
  const time1 = getValidNumber(inputs, 'timeSec', lang, errors)!;
  const times = [time1];

  const pRep2 = parseStrictNumber(inputs.timeSecRep2 || '', lang);
  if (pRep2.ok && pRep2.value >= 1 && pRep2.value <= 600) {
    times.push(pRep2.value);
  }
  const pRep3 = parseStrictNumber(inputs.timeSecRep3 || '', lang);
  if (pRep3.ok && pRep3.value >= 1 && pRep3.value <= 600) {
    times.push(pRep3.value);
  }

  const width = getValidNumber(inputs, 'boomWidth', lang, errors)!;
  const eff = getValidNumber(inputs, 'fieldEfficiency', lang, errors)!;

  const { speedMs, speedKmh, avgTimeSec } = calcVelocidadeReal(dist, times);
  const theoreticalCapacity = calcCapacidadeTeorica(speedKmh, width, 100);
  const effectiveCapacity = calcCapacidadeTeorica(speedKmh, width, eff);
  const timePerHaMin = effectiveCapacity > 0 ? timePerHectare_min(effectiveCapacity) : null;
  const areaIn8h = areaPerWorkday_ha(effectiveCapacity);

  return {
    valid: true,
    speedMs,
    speedKmh,
    effectiveCapacity,
    theoreticalCapacity,
    timePerHaMin,
    areaIn8h,
    avgTimeSec,
    repsCount: times.length,
  };
}

export function calculateNozzles(
  inputs: CalculatorInputs,
  lang: Language,
  errors: FieldValidationMap,
  limiares: LimiaresMap = DEFAULT_LIMIARES,
  customNozzles: BicoCatalogo[] = []
): NozzlesResult {
  if (hasScreenErrors('nozzles', errors)) {
    return {
      valid: false,
      requiredFlowPerNozzle: null,
      nozzleCount: null,
      exactNozzleRatio: null,
      isExactSpacingMatch: true,
      totalBoomFlow: null,
      rowsCoveredByBoom: null,
      correctedNominalFlow: null,
      regulationDeviationPct: null,
      requiredPressure: null,
      wearPct: null,
      needsReplacement: false,
      possibleClog: false,
      recomendados: [],
      alertas: [],
    };
  }

  const target = getValidNumber(inputs, 'targetVolume', lang, errors)!;
  const speed = getValidNumber(inputs, 'speed', lang, errors)!;
  const spacing = getValidNumber(inputs, 'nozzleSpacing', lang, errors)!;
  const width = getValidNumber(inputs, 'boomWidth', lang, errors)!;
  const nominal = getValidNumber(inputs, 'nominalNozzleFlow', lang, errors)!;
  const pRef = getValidNumber(inputs, 'referencePressure', lang, errors)!;
  const pWork = getValidNumber(inputs, 'workingPressure', lang, errors)!;
  const measured = getValidNumber(inputs, 'measuredNozzleFlow', lang, errors)!;
  const rowSpacing = getValidNumber(inputs, 'cropRowSpacing', lang, errors);

  const requiredFlowPerNozzle = calcVazaoBico(target, speed, spacing);
  const exactNozzleRatio = nozzleCountRatio(width, spacing);
  const nozzleCount = Math.max(1, Math.round(exactNozzleRatio));
  const isExactSpacingMatch = Math.abs(exactNozzleRatio - nozzleCount) < 0.01;
  const totalBoomFlow = calcVazaoTotal(nozzleCount, requiredFlowPerNozzle);
  const rowsCoveredByBoom =
    rowSpacing !== null && rowSpacing > 0 ? rowsSpannedByBoom(width, rowSpacing) : null;

  const correctedNominalFlow = calcVazaoPorPressao(nominal, pRef, pWork);
  const regulationDeviationPct = relativeDeviation_pct(correctedNominalFlow, requiredFlowPerNozzle);
  const requiredPressure = calcPressaoNecessaria(
    correctedNominalFlow,
    pWork,
    requiredFlowPerNozzle
  );

  const wearPct = relativeDeviation_pct(measured, correctedNominalFlow);

  const alertas: Alerta[] = [];
  const isAirInd = inputs.nozzleType === 'airInductionFlatFan';
  const fam = FAMILIAS_BICOS.find(
    (f) =>
      (inputs.nozzleType === 'flatFan' && f.id === 'lequeAmpliada') ||
      (inputs.nozzleType === 'airInductionFlatFan' && f.id === 'lequeInducaoAr') ||
      (inputs.nozzleType === 'twinFlatFan' && f.id === 'duploLeque') ||
      (inputs.nozzleType === 'hollowCone' && f.id === 'coneVazio')
  );
  if (fam?.pressaoMinBar !== null && fam?.pressaoMaxBar !== null && fam) {
    const r1 = avaliarRegraR1PressaoBico(
      requiredPressure,
      fam.pressaoMinBar,
      fam.pressaoMaxBar
    );
    if (r1) alertas.push(r1);
  }
  const r2 = avaliarRegraR2InducaoAr(isAirInd, requiredPressure, limiares);
  if (r2) alertas.push(r2);

  const maxSpd = getValidNumber(inputs, 'maxMachineSpeed', lang, errors);
  const r3 = avaliarRegraR3VelocidadeMax(speed, maxSpd);
  if (r3) alertas.push(r3);

  const recomendados = recomendarBicos({
    qAlvoLMin: requiredFlowPerNozzle,
    catalogo: [...customNozzles, ...CATALOGO_TEEJET_AIXR, ...CATALOGO_FABRICANTES_EXTRA, ...CATALOGO_BICOS_PADRAO],
    limiares,
    classeGotaDesejada: inputs.desiredDropletClass || '',
  });

  return {
    valid: true,
    requiredFlowPerNozzle,
    nozzleCount,
    exactNozzleRatio,
    isExactSpacingMatch,
    totalBoomFlow,
    rowsCoveredByBoom,
    correctedNominalFlow,
    regulationDeviationPct,
    requiredPressure,
    wearPct,
    needsReplacement: wearPct > limiares.coletaBicoAmareloPct.valor,
    possibleClog: wearPct < -limiares.coletaBicoAmareloPct.valor,
    recomendados,
    alertas,
  };
}

export function calculateDilutionTank(
  inputs: CalculatorInputs,
  lang: Language,
  errors: FieldValidationMap,
  limiares: LimiaresMap = DEFAULT_LIMIARES
): DilutionTankResult {
  if (hasScreenErrors('dilutionTank', errors)) {
    return {
      valid: false,
      doseUnit: inputs.productDoseUnit,
      usableTankVolume: null,
      areaPerTank: null,
      totalSprayMix: null,
      totalProduct: null,
      totalWater: null,
      exactLoads: null,
      fullTanksCount: null,
      totalLoadsCount: null,
      productPerFullTank: null,
      waterPerFullTank: null,
      hasPartialLoad: false,
      partialLoadMix: null,
      partialLoadProduct: null,
      partialLoadWater: null,
      partialLoadArea: null,
      produtosCalculados: [],
      liquidVolumePctOfTank: null,
      alertas: [],
    };
  }

  const primaryDose = getValidNumber(inputs, 'productDose', lang, errors)!;
  const sprayVol = getValidNumber(inputs, 'sprayVolume', lang, errors)!;
  const area = getValidNumber(inputs, 'area', lang, errors)!;
  const tankCap = getValidNumber(inputs, 'tankCapacity', lang, errors)!;
  const utilPct = getValidNumber(inputs, 'usableTankPct', lang, errors)!;

  // Build product list coupled with primary dose
  const rawList: CaldaProdutoInput[] =
    inputs.caldaProdutos && inputs.caldaProdutos.length > 0
      ? inputs.caldaProdutos
      : [
          {
            id: 'p1',
            nome: lang === 'pt' ? 'Produto 1' : 'Product 1',
            dose: inputs.productDose,
            unit: inputs.productDoseUnit,
            formulacao: '',
          },
        ];

  const validProducts = rawList.map((item, idx) => {
    if (idx === 0) {
      return {
        id: item.id,
        nome: item.nome || (lang === 'pt' ? 'Produto 1' : 'Product 1'),
        dose: primaryDose,
        unit: inputs.productDoseUnit,
        formulacao: item.formulacao,
      };
    }
    const p = parseStrictNumber(item.dose, lang);
    return {
      id: item.id,
      nome: item.nome || `${lang === 'pt' ? 'Produto' : 'Product'} ${idx + 1}`,
      dose: p.ok && p.value > 0 ? p.value : 0,
      unit: item.unit,
      formulacao: item.formulacao,
    };
  }).filter((p) => p.dose > 0);

  const calc = calcCaldaTanque({
    volumeTanqueL: tankCap,
    volumeUtilPct: utilPct,
    taxaLHa: sprayVol,
    areaHa: area,
    produtos: validProducts,
  });

  const primaryOut = calc.produtos[0];
  const alertas: Alerta[] = [];
  const r11 = avaliarRegraR11CaldaConcentracao(
    calc.percentualLiquidoTanque,
    limiares
  );
  if (r11) alertas.push(r11);

  return {
    valid: true,
    doseUnit: inputs.productDoseUnit,
    usableTankVolume: calc.volumeUtilL,
    areaPerTank: calc.areaPorTanqueHa,
    totalSprayMix: calc.caldaTotalL,
    totalProduct: primaryOut ? primaryOut.total : productTotal(primaryDose, area),
    totalWater: calc.aguaTotalL,
    exactLoads: calc.cargasExatas,
    fullTanksCount: calc.cargasCheias,
    totalLoadsCount: calc.totalCargas,
    productPerFullTank: primaryOut
      ? primaryOut.porTanqueCheio
      : productPerTank(primaryDose, calc.volumeUtilL, sprayVol),
    waterPerFullTank: calc.aguaPorTanqueCheioL,
    hasPartialLoad: calc.temCargaParcial,
    partialLoadMix: calc.temCargaParcial ? calc.ultimaCargaL : 0,
    partialLoadProduct: calc.temCargaParcial && primaryOut ? primaryOut.naUltimaCarga : 0,
    partialLoadWater: calc.aguaUltimaCargaL,
    partialLoadArea: calc.temCargaParcial ? calc.areaUltimaHa : 0,
    produtosCalculados: calc.produtos.map((p) => ({
      id: p.id,
      nome: p.nome,
      unit: p.unit,
      formulacao: p.formulacao,
      dose: p.dose,
      porTanqueCheio: p.porTanqueCheio,
      naUltimaCarga: p.naUltimaCarga,
      total: p.total,
      concentracaoPct: p.concentracaoPct,
      baseTipo: p.baseTipo,
    })),
    liquidVolumePctOfTank: calc.percentualLiquidoTanque,
    alertas,
  };
}

export const calculateBarometricPressureKpa = atmosphericPressure_kPa;

export const saturationVaporPressureKpa = saturationVaporPressure_kPa;

/** Bulbo úmido [°C] pelo método único do motor (psicrometria FAO-56 com pressão pela altitude). */
export const calculatePsychrometricWetBulb = wetBulbPsychrometric_C;

/** ΔT [°C] = T seco - T bulbo úmido. */
export const calculateDeltaT = deltaTemperature_C;

export function calculateWeatherDeltaT(
  inputs: CalculatorInputs,
  lang: Language,
  errors: FieldValidationMap,
  limiares: LimiaresMap = DEFAULT_LIMIARES
): WeatherDeltaTResult {
  if (hasScreenErrors('weatherDeltaT', errors)) {
    return {
      valid: false,
      pressureKpa: null,
      wetBulbTemp: null,
      deltaT: null,
      bandStatus: null,
      overallLevel: null,
      deltaTInBand: false,
      humidityInBand: false,
      windInBand: false,
      reasons: [],
      parametroAlertas: null,
    };
  }

  const T = getValidNumber(inputs, 'temperature', lang, errors)!;
  const RH = getValidNumber(inputs, 'humidity', lang, errors)!;
  const wind = getValidNumber(inputs, 'windSpeed', lang, errors)!;
  const altitude = getValidNumber(inputs, 'altitude', lang, errors)!;

  const pRain = parseStrictNumber(inputs.rainForecastHours || '', lang);
  const pRainLabel = parseStrictNumber(inputs.rainFreeLabelHours || '', lang);

  const { limites: limitesBula, ilegiveis } = lerLimitesBula(inputs, lang);

  const res = avaliarClima(
    {
      temperaturaC: T,
      umidadePct: RH,
      ventoKmh: wind,
      ventoEmDirecaoAreaSensivel: inputs.windTowardSensitiveArea,
      ceuLimpo: inputs.clearSky,
      periodo: inputs.dayPeriod,
      chuvaPrevistaEmHoras: pRain.ok ? pRain.value : null,
      intervaloSemChuvaBula: pRainLabel.ok ? pRainLabel.value : null,
      limitesBula,
      bicoIndAr: inputs.hasAirInductionNozzle,
      altitudeM: altitude,
    },
    limiares
  );

  // Limite da bula digitado e não lido nunca pode passar por "dentro dos limites".
  const nomes = (l: 'pt' | 'en') => CAMPOS_LIMITE_BULA.filter((x) => ilegiveis.includes(x.campo)).map((x) => x[l]).join(', ');
  const bulaIlegivel: Alerta | null = ilegiveis.length
    ? {
        nivel: 'amarelo',
        codigo: 'R12-BULA-LER',
        texto: `Limite da bula não comparado, o valor digitado não é um número: ${nomes('pt')}.`,
        textoEn: `Label limit not compared, the value entered is not a number: ${nomes('en')}.`,
        fonteId: '',
      }
    : null;
  const overallLevel = bulaIlegivel && res.overallLevel === 'verde' ? 'amarelo' : res.overallLevel;

  const bandStatus =
    overallLevel === 'verde' ? 'withinReference' : 'outsideReference';

  return {
    valid: true,
    pressureKpa: res.pressureKpa,
    wetBulbTemp: res.wetBulbTemp,
    deltaT: res.deltaT,
    bandStatus,
    overallLevel,
    deltaTInBand: res.deltaTInBand,
    humidityInBand: res.humidityInBand,
    windInBand: res.windInBand,
    reasons: res.reasons,
    parametroAlertas: { ...res.parametros, bulaIlegivel },
  };
}

/** Folga pneu x linha a partir dos campos de contexto; sem valor padrão (campo vazio bloqueia). */
export function calculateTireClearance(inputs: CalculatorInputs, lang: Language): FolgaPneu {
  const num = (raw: string) => {
    const p = parseStrictNumber(raw, lang);
    return p.ok ? p.value : null;
  };
  const larguraM = (raw: string) => {
    const v = num(raw);
    return v !== null && inputs.tireWidthUnit === 'cm' ? lengthCm_to_m(v) : v;
  };
  return folgaPneu({
    rowSpacingM: num(inputs.cropRowSpacing),
    trackWidthM: num(inputs.trackWidth),
    tireWidthM: larguraM(inputs.tireWidth),
    dianteiro:
      inputs.sprayerEquipment === 'mountedTractor'
        ? { trackWidthM: num(inputs.frontTrackWidth), tireWidthM: larguraM(inputs.frontTireWidth) }
        : undefined,
  });
}

export function calculateOperationSim(
  inputs: CalculatorInputs,
  lang: Language,
  errors: FieldValidationMap
): OperationSimResult {
  if (hasScreenErrors('operationSim', errors)) {
    return {
      valid: false,
      totalSprayMix: null,
      totalLoads: null,
      refillStops: null,
      applicationTimeHours: null,
      refillTotalTimeHours: null,
      totalTimeHours: null,
      autonomyAreaPerTank: null,
      autonomyTimePerTankMin: null,
      heatmap: null,
      heatmapFaltam: [],
      heatmapEntradas: null,
    };
  }

  const area = getValidNumber(inputs, 'area', lang, errors)!;
  const sprayVol = getValidNumber(inputs, 'sprayVolume', lang, errors)!;
  const tankCap = getValidNumber(inputs, 'tankCapacity', lang, errors)!;
  const opCap = getValidNumber(inputs, 'operationalCapacity', lang, errors)!;
  const refillMin = getValidNumber(inputs, 'refillTimeMin', lang, errors)!;
  const passWidthM = getValidNumber(inputs, 'simPassWidth', lang, errors)!;
  const passOverlapPct = getValidNumber(inputs, 'simPassOverlapPct', lang, errors)!;
  const guidanceErrM = getValidNumber(inputs, 'simGuidanceError', lang, errors)!;

  // Sem valor padrão: largura da barra, espaçamento entre bicos, altura da barra e ângulo do leque
  // vêm das telas Velocidade e capacidade, Calibração e Bicos. Se faltar um, o mapa fica bloqueado.
  const boomWidthM = getValidNumber(inputs, 'boomWidth', lang, errors);
  const nozzleSpacingM = getValidNumber(inputs, 'nozzleSpacing', lang, errors);
  const boomHeightM = getValidNumber(inputs, 'boomHeight', lang, errors);
  const fanAngleDeg = Number(inputs.fanAngle);
  const heatmapFaltam: NumericInputKey[] = [];
  if (boomWidthM === null) heatmapFaltam.push('boomWidth');
  if (nozzleSpacingM === null) heatmapFaltam.push('nozzleSpacing');
  if (boomHeightM === null) heatmapFaltam.push('boomHeight');

  const plan = desembrulhar(
    operationPlan({
      area_ha: area,
      fieldCapacity_ha_h: opCap,
      rate_L_ha: sprayVol,
      tankCapacity_L: tankCap,
      refillTime_min: refillMin,
      efficiencyIncludesRefill: false,
    }),
    'simulacaoOperacao'
  );

  const heatmap =
    heatmapFaltam.length > 0 || !Number.isFinite(fanAngleDeg)
      ? null
      : calcSimulacaoMapa({
    larguraBarraM: boomWidthM!,
    espacamentoBicosM: nozzleSpacingM!,
    alturaBarraM: boomHeightM!,
    anguloLequeGraus: fanAngleDeg,
    perfil: inputs.simNozzleProfile || 'trapezoidal',
    larguraPassadaM: passWidthM,
    sobreposicaoPassadasPct: passOverlapPct,
    erroGuiagemM: guidanceErrM,
    numPassadas: 4,
  });

  return {
    valid: true,
    totalSprayMix: plan.totalSpray_L,
    totalLoads: plan.loadCount,
    refillStops: plan.refillCount,
    applicationTimeHours: plan.sprayTime_h,
    refillTotalTimeHours: plan.refillTime_h,
    totalTimeHours: plan.total_h,
    autonomyAreaPerTank: plan.autonomy_ha,
    autonomyTimePerTankMin: plan.autonomy_min,
    heatmap,
    heatmapFaltam,
    heatmapEntradas: heatmap
      ? { nozzleSpacingM: nozzleSpacingM!, boomHeightM: boomHeightM!, boomWidthM: boomWidthM!, fanAngleDeg }
      : null,
  };
}

export function calculateDroneSprayer(
  inputs: CalculatorInputs,
  lang: Language,
  errors: FieldValidationMap,
  limiares: LimiaresMap = DEFAULT_LIMIARES
): DroneSprayerResult {
  if (hasScreenErrors('droneSprayer', errors)) {
    return {
      valid: false,
      totalRequiredFlow: null,
      flowPerAtomizer: null,
      speedMs: null,
      maxSpeedKmh: null,
      maxSpeedMs: null,
      areaPerTank: null,
      sprayTimePerTankMin: null,
      numFlights: null,
      theoreticalCapacity: null,
      swathOverlapPct: null,
      alertas: [],
    };
  }

  const vol = getValidNumber(inputs, 'droneTargetVolume', lang, errors)!;
  const speed = getValidNumber(inputs, 'droneSpeed', lang, errors)!;
  const swath = getValidNumber(inputs, 'droneSwathWidth', lang, errors)!;
  const tank = getValidNumber(inputs, 'droneTankCapacity', lang, errors)!;
  const numAtom = getValidNumber(inputs, 'droneNumAtomizers', lang, errors)!;
  const maxFlow = getValidNumber(inputs, 'droneMaxSystemFlow', lang, errors)!;
  const area = getValidNumber(inputs, 'droneArea', lang, errors)!;
  const flightH = getValidNumber(inputs, 'droneFlightHeight', lang, errors)!;

  const pMeasuredSwath = parseStrictNumber(inputs.droneMeasuredSwath || '', lang);
  const pure = calcDronePulverizador({
    taxaLHa: vol,
    velocidadeKmh: speed,
    faixaM: swath,
    capacidadeTanqueL: tank,
    numAtomizadores: numAtom,
    vazaoMaxSistemaLMin: maxFlow,
    areaHa: area,
    faixaMolhadaM: pMeasuredSwath.ok && pMeasuredSwath.value > 0 ? pMeasuredSwath.value : null,
  });

  const alertas: Alerta[] = [];
  alertas.push(
    avaliarRegraR8DroneInviavel({
      qTot: pure.qTotLMin,
      qMax: maxFlow,
      vMaxMs: pure.vmMaxMs,
      vMaxKmh: pure.vkMaxKmh,
    })
  );

  // Checagem de limite da bomba no T50 (12 L/min por atomizador)
  if (
    (inputs.dronePreset === 't50_2' || inputs.dronePreset === 't50_4') &&
    pure.qaLMin > limiares.droneBombaMaxLMin.valor
  ) {
    alertas.push({
      nivel: 'vermelho',
      codigo: 'R8-PUMP',
      texto: decimaisPt(`Vazão por atomizador (${pure.qaLMin.toFixed(2)} L/min) excede o limite de ${limiares.droneBombaMaxLMin.valor} L/min por bomba do T50.`),
      textoEn: `Flow per atomizer (${pure.qaLMin.toFixed(2)} L/min) exceeds the ${limiares.droneBombaMaxLMin.valor} L/min pump limit on T50.`,
      fonteId: 'F-DJI',
    });
  }

  const pAuton = parseStrictNumber(inputs.droneAutonomyMin || '', lang);
  const r9 = avaliarRegraR9DroneAutonomia(
    pure.tempoPorVooMin,
    pAuton.ok && pAuton.value > 0 ? pAuton.value : null
  );
  if (r9) alertas.push(r9);

  const pLabelRate = parseStrictNumber(inputs.droneLabelMinRate || '', lang);
  const r10 = avaliarRegraR10DroneTaxaBula(
    vol,
    pLabelRate.ok && pLabelRate.value > 0 ? pLabelRate.value : null
  );
  if (r10) alertas.push(r10);

  const pLabelH = parseStrictNumber(inputs.droneLabelHeight || '', lang);
  if (pLabelH.ok && pLabelH.value > 0 && Math.abs(flightH - pLabelH.value) > 0.1) {
    alertas.push({
      nivel: 'amarelo',
      codigo: 'DRONE-H-BULA',
      texto: decimaisPt(`Altura de voo (${flightH.toFixed(1)} m) difere da informada na bula (${pLabelH.value.toFixed(1)} m).`),
      textoEn: `Flight height (${flightH.toFixed(1)} m) differs from the label value (${pLabelH.value.toFixed(1)} m).`,
      fonteId: 'F-MAPA298',
    });
  }

  const pLabelS = parseStrictNumber(inputs.droneLabelSwath || '', lang);
  if (pLabelS.ok && pLabelS.value > 0 && Math.abs(swath - pLabelS.value) > 0.1) {
    alertas.push({
      nivel: 'amarelo',
      codigo: 'DRONE-S-BULA',
      texto: decimaisPt(`Faixa informada (${swath.toFixed(1)} m) difere da informada na bula (${pLabelS.value.toFixed(1)} m).`),
      textoEn: `Swath width (${swath.toFixed(1)} m) differs from the label value (${pLabelS.value.toFixed(1)} m).`,
      fonteId: 'F-MAPA298',
    });
  }

  return {
    valid: true,
    totalRequiredFlow: pure.qTotLMin,
    flowPerAtomizer: pure.qaLMin,
    speedMs: pure.vmMs,
    maxSpeedKmh: pure.vkMaxKmh,
    maxSpeedMs: pure.vmMaxMs,
    areaPerTank: pure.areaPorVooHa,
    sprayTimePerTankMin: pure.tempoPorVooMin,
    numFlights: pure.numVoos,
    theoreticalCapacity: pure.capacidadeTeoricaHaH,
    swathOverlapPct: pure.sobreposicaoPassadasPct,
    alertas,
  };
}

export function calculateDropletUniformity(
  inputs: CalculatorInputs,
  lang: Language,
  errors: FieldValidationMap,
  sampleErrors: DropletSampleValidationMap = validateDropletSamples(
    inputs.dropletSamples,
    lang
  ),
  limiares: LimiaresMap = DEFAULT_LIMIARES,
  isDroneContext = false
): DropletUniformityResult {
  const emptyResult: DropletUniformityResult = {
    valid: false,
    sampleCount: inputs.dropletSamples.length,
    fieldSampleCount: 0,
    samples: [],
    densityMean: null,
    densityMin: null,
    densityMax: null,
    densityAmplitude: null,
    densityStdDev: null,
    densityCvPct: null,
    coverageMean: null,
    coverageMin: null,
    coverageMax: null,
    coverageStdDev: null,
    coverageCvPct: null,
    stainDiameterCount: 0,
    stainDiameterMean: null,
    stainDiameterMin: null,
    stainDiameterMax: null,
    targetDensity: null,
    targetDensityDiffPct: null,
    targetCoverage: null,
    targetCoverageDiffPct: null,
    densitySemaforo: null,
    cvSemaforo: null,
    coverageAlertas: [],
    diagnosticos: [],
  };

  if (
    inputs.dropletSamples.length === 0 ||
    hasScreenErrors('dropletUniformity', errors, sampleErrors)
  ) {
    return emptyResult;
  }

  const computedSamples: DropletSampleComputed[] = [];
  for (const s of inputs.dropletSamples) {
    const pCount = parseStrictNumber(s.count, lang, { integerOnly: true });
    const pArea = parseStrictNumber(s.areaCm2, lang);
    const pCov = parseStrictNumber(s.coveragePct, lang);
    if (!pCount.ok || !pArea.ok || !pCov.ok || pArea.value <= 0) {
      return emptyResult;
    }

    let stainDiam: number | null = null;
    if (s.stainDiameterMm && s.stainDiameterMm.trim().length > 0) {
      const pDiam = parseStrictNumber(s.stainDiameterMm, lang);
      if (!pDiam.ok) return emptyResult;
      stainDiam = pDiam.value;
    }

    let posX: number | null = null;
    if (s.posicaoX && s.posicaoX.trim().length > 0) {
      const pX = parseStrictNumber(s.posicaoX, lang, { allowNegative: true });
      if (pX.ok) posX = pX.value;
    }

    let dmvUm: number | null = null;
    if (s.dmvUm && s.dmvUm.trim().length > 0) {
      const pDmv = parseStrictNumber(s.dmvUm, lang);
      if (pDmv.ok) dmvUm = pDmv.value;
    }

    const pRep = parseStrictNumber(s.repeticao || '1', lang, { integerOnly: true });
    const estrato: EstratoPapel = s.estrato || 'na';

    computedSamples.push({
      id: s.id,
      position: s.position,
      posicaoX: posX,
      estrato,
      repeticao: pRep.ok ? pRep.value : 1,
      count: pCount.value,
      areaCm2: pArea.value,
      coveragePct: pCov.value,
      densityPerCm2: observedDropletDensity_per_cm2(pCount.value, pArea.value),
      stainDiameterMm: stainDiam,
      dmvUm,
      isControlCard: Boolean(s.isControlCard),
    });
  }

  const fieldSamples = computedSamples.filter((s) => !s.isControlCard);
  const statsSource = fieldSamples.length > 0 ? fieldSamples : computedSamples;
  const densities = statsSource.map((s) => s.densityPerCm2);
  const coverages = statsSource.map((s) => s.coveragePct);

  const dStats = calcEstatistica(densities);
  const cStats = calcEstatistica(coverages);

  const stainVals = statsSource
    .map((s) => s.stainDiameterMm)
    .filter((v): v is number => v !== null);
  const stainDiameterCount = stainVals.length;
  const stainStats = sampleStatistics(stainVals);
  const stainDiameterMean = stainStats.mean;
  const stainDiameterMin = stainStats.min;
  const stainDiameterMax = stainStats.max;

  let targetDensity: number | null = null;
  let targetDensityDiffPct: number | null = null;
  if (
    inputs.uniformityTargetDensity.trim().length > 0 &&
    !errors.uniformityTargetDensity &&
    dStats.mean !== null
  ) {
    const parsedT = parseStrictNumber(inputs.uniformityTargetDensity, lang);
    if (parsedT.ok && parsedT.value > 0) {
      targetDensity = parsedT.value;
      targetDensityDiffPct = relativeDeviation_pct(dStats.mean, targetDensity);
    }
  }

  let targetCoverage: number | null = null;
  let targetCoverageDiffPct: number | null = null;
  if (
    inputs.uniformityTargetCoverage.trim().length > 0 &&
    !errors.uniformityTargetCoverage &&
    cStats.mean !== null
  ) {
    const parsedC = parseStrictNumber(inputs.uniformityTargetCoverage, lang);
    if (parsedC.ok && parsedC.value > 0) {
      targetCoverage = parsedC.value;
      targetCoverageDiffPct = relativeDeviation_pct(cStats.mean, targetCoverage);
    }
  }

  const semaforos = avaliarSemaforosPapel({
    tipoProduto: inputs.tipoProduto,
    densityMean: dStats.mean,
    coverageMean: cStats.mean,
    densityCvPct: dStats.cvPct,
    sampleCount: statsSource.length,
    targetDensityUser: targetDensity,
    limiares,
  });

  const spParsed = parseStrictNumber(inputs.nozzleSpacing, lang);
  const hParsed = parseStrictNumber(inputs.boomHeight, lang);
  const spacingM = spParsed.ok ? spParsed.value : null;
  const hM = hParsed.ok ? hParsed.value : null;
  const recobrimentoR =
    spacingM && hM
      ? calcGeometriaAltura(
          hM,
          spacingM,
          Number(inputs.fanAngle) || 110,
          limiares.alturaHRecOutroFator.valor
        ).recobrimentoR
      : null;

  const diagnosticos = diagnosticarPapel({
    samples: computedSamples,
    tipoProduto: inputs.tipoProduto,
    espacamentoBicosM: spacingM,
    recobrimentoR,
    isDroneContext,
    limiares,
  });

  return {
    valid: true,
    sampleCount: computedSamples.length,
    fieldSampleCount: fieldSamples.length,
    samples: computedSamples,
    densityMean: dStats.mean,
    densityMin: dStats.min,
    densityMax: dStats.max,
    densityAmplitude: dStats.amplitude,
    densityStdDev: dStats.stdDev,
    densityCvPct: dStats.cvPct,
    coverageMean: cStats.mean,
    coverageMin: cStats.min,
    coverageMax: cStats.max,
    coverageStdDev: cStats.stdDev,
    coverageCvPct: cStats.cvPct,
    stainDiameterCount,
    stainDiameterMean,
    stainDiameterMin,
    stainDiameterMax,
    targetDensity,
    targetDensityDiffPct,
    targetCoverage,
    targetCoverageDiffPct,
    densitySemaforo: semaforos.densitySemaforo,
    cvSemaforo: semaforos.cvSemaforo,
    coverageAlertas: semaforos.coverageAlertas,
    diagnosticos,
  };
}

export function calculateAll(
  inputs: CalculatorInputs,
  lang: Language,
  errors: FieldValidationMap,
  sampleErrors: DropletSampleValidationMap = validateDropletSamples(
    inputs.dropletSamples,
    lang
  ),
  limiares: LimiaresMap = DEFAULT_LIMIARES,
  customNozzles: BicoCatalogo[] = []
): AllCalculatedResults {
  return {
    calibration: calculateCalibration(inputs, lang, errors, limiares),
    speedCapacity: calculateSpeedCapacity(inputs, lang, errors),
    nozzles: calculateNozzles(inputs, lang, errors, limiares, customNozzles),
    dropletUniformity: calculateDropletUniformity(
      inputs,
      lang,
      errors,
      sampleErrors,
      limiares
    ),
    dilutionTank: calculateDilutionTank(inputs, lang, errors, limiares),
    tireClearance: calculateTireClearance(inputs, lang),
    weatherDeltaT: calculateWeatherDeltaT(inputs, lang, errors, limiares),
    operationSim: calculateOperationSim(inputs, lang, errors),
    droneSprayer: calculateDroneSprayer(inputs, lang, errors, limiares),
  };
}
