import type { FolgaPneu } from '../calc/tireClearance';
import type { BicoCatalogo, ClasseGotaCode } from '../data/bicos';
import type { AlvoAplicacao, TipoProdutoAplicacao } from '../data/culturas';
import type { LimiaresMap } from '../data/limiares';
import type { SimHeatmapOutput, SimPerfilBico } from '../calc/simulacaoMapa';

export type Language = 'pt' | 'en';
export type OrthographicView = 'front' | 'side' | 'top' | 'iso' | 'rear';
export type SprayerEquipmentType = 'selfPropelled' | 'mountedTractor';
export type SimNozzleProfile = SimPerfilBico;


export type ScreenId =
  | 'calibration'
  | 'speedCapacity'
  | 'nozzles'
  | 'dropletUniformity'
  | 'dilutionTank'
  | 'weatherDeltaT'
  | 'operationSim'
  | 'droneSprayer'
  | 'report'
  | 'settings'
  | 'sources';

export type DocumentState = 'example' | 'edited' | 'saved' | 'new';

export type ProductDoseUnit = 'L/ha' | 'kg/ha' | 'mL/ha' | 'g/ha';

export type PressureUnit = 'bar' | 'psi' | 'kPa';
export type WindUnit = 'km/h' | 'm/s';
export type TireWidthUnit = 'm' | 'cm';

export type PaperType =
  | 'waterSensitive'
  | 'photoSensitive'
  | 'oilSensitive'
  | 'other';

export type EstratoPapel = 'superior' | 'medio' | 'inferior' | 'solo' | 'na';

export type CropType =
  | 'soybean'
  | 'corn'
  | 'cotton'
  | 'bean'
  | 'wheat'
  | 'sugarcane'
  | 'coffee'
  | 'pasture'
  | 'vegetables'
  | 'other';

export type NozzleType =
  | 'flatFan'
  | 'airInductionFlatFan'
  | 'twinFlatFan'
  | 'hollowCone'
  | 'fullCone'
  | 'directedJet'
  | 'custom';

export type FanAngle = '65' | '80' | '110' | '120';

export type NozzleIsoCode =
  | '0050'
  | '0067'
  | '0075'
  | '01'
  | '015'
  | '02'
  | '025'
  | '03'
  | '035'
  | '04'
  | '05'
  | '06'
  | '08'
  | '10'
  | '12'
  | '14'
  | '15'
  | '16'
  | '18'
  | 'custom';

export type FilterMesh = 'unknown' | '50' | '80' | '100';

export type DronePresetId = 't50_2' | 't50_4' | 'custom';
export type DirecaoVento = 'N' | 'NE' | 'L' | 'SE' | 'S' | 'SO' | 'O' | 'NO';
export type PeriodoDia = 'madrugada' | 'manha' | 'tarde' | 'noite';

export type ValidationCode = 'E001' | 'E002' | 'E003' | 'E004' | 'E005';

export interface FieldError {
  code: ValidationCode;
  message: string;
}

export type NivelSemaforo = 'verde' | 'amarelo' | 'vermelho';

export interface Alerta {
  nivel: NivelSemaforo;
  codigo: string;
  texto: string;
  textoEn?: string;
  fonteId: string;
}

export interface CaldaProdutoInput {
  id: string;
  nome: string;
  dose: string;
  unit: ProductDoseUnit;
  formulacao: string;
}

export interface DropletSampleInput {
  id: string;
  position: string;
  posicaoX: string; // m (-20..60) optional
  estrato: EstratoPapel;
  repeticao: string; // integer 1..10
  count: string; // integer >= 0 (or density directly when area = 1 cm²)
  areaCm2: string; // > 0
  coveragePct: string; // 0..100
  stainDiameterMm: string; // optional > 0 (or µm DMV tag)
  dmvUm: string; // optional 30..2000 µm estimated by image
  isControlCard?: boolean; // fora da área (D6)
  origem?: 'foto'; // preenchido por leitura de foto (estimativa por imagem)
}

export interface DroneChecklistState {
  distancia20m: boolean;
  naoSobrevoarPovoadosAbastecido: boolean;
  placaAviso: boolean;
  extintorAguaSabaoPrimeirosSocorros: boolean;
  telefonesEmergenciaCiatox: boolean;
  epiColetes: boolean;
  registroSipeagro: boolean;
  caarAplicador: boolean;
  anacRbacE94: boolean;
  deceaSarpas: boolean;
  relatorioMensalDia15: boolean;
  guardaRegistros2Anos: boolean;
}

export interface Mapa298Fields {
  horaInicio: string;
  horaTermino: string;
  coordenadas: string;
  tipoAtividade: string;
  marcaComercial: string;
  identificacaoAnac: string;
  modeloPontaDrone: string;
  anexoMapa: string;
  anexoReceituario: string;
}

export interface CalculatorInputs {
  // Seção 3.1 Contexto (comum a todos os módulos)
  cropType: CropType;
  customCrop: string;
  cropRowSpacing: string; // m
  estadio: string; // até 60 caracteres
  alvo: AlvoAplicacao;
  tipoProduto: TipoProdutoAplicacao;
  boomHeight: string; // m (sobre o alvo)
  plantHeight: string; // m (altura da planta / dossel)
  fieldPlotId: string;
  operador: string;
  responsavelTecnico: string;
  sprayerEquipment: SprayerEquipmentType;
  sprayerModel: string;
  trackWidth: string; // m
  tireSpec: string;
  tireWidth: string; // m ou cm conforme tireWidthUnit
  tireWidthUnit: TireWidthUnit; // vale para os dois eixos
  /** Eixo dianteiro, só no trator (no autopropelido os 4 pneus são iguais). */
  frontTrackWidth: string; // m
  frontTireSpec: string;
  frontTireWidth: string; // m ou cm conforme tireWidthUnit
  groundClearance: string; // m

  // Nozzle Selection & Recommender filters
  nozzleType: NozzleType;
  fanAngle: FanAngle;
  nozzleIsoCode: NozzleIsoCode;
  filterMesh: FilterMesh;
  desiredDropletClass: ClasseGotaCode | '';

  // Calibration & shared boom parameters
  nozzleFlow: string; // L/min
  speed: string; // km/h
  maxMachineSpeed: string; // km/h (velocidadeMaxMaquina)
  nozzleSpacing: string; // m
  targetVolume: string; // L/ha
  pressureUnit: PressureUnit;
  directedMode: boolean; // F4 aplicação dirigida
  nozzlesPerRow: string; // F4 n bicos por linha

  // Speed & Capacity (up to 3 reps)
  distance: string; // m
  timeSec: string; // s
  timeSecRep2: string; // s optional rep 2
  timeSecRep3: string; // s optional rep 3
  boomWidth: string; // m
  fieldEfficiency: string; // %

  // Coleta (Barra > Coleta)
  collectionTimeSec: string; // s (30 or 60 default)
  collectedVolumesMl: string[]; // >= 8 nozzles

  // Nozzles (regulation vs wear separated)
  nominalNozzleFlow: string; // L/min
  referencePressure: string; // bar
  workingPressure: string; // bar
  measuredNozzleFlow: string; // L/min

  // Dilution & Tank (multi-product + usable tank %)
  productDose: string; // primary dose (kept coupled with products[0])
  productDoseUnit: ProductDoseUnit;
  sprayVolume: string; // L/ha
  area: string; // ha
  tankCapacity: string; // L
  usableTankPct: string; // % (50–100)
  caldaProdutos: CaldaProdutoInput[];

  // Weather & Delta T (psicrometria com altitude + Section 8)
  temperature: string; // °C
  humidity: string; // %
  windSpeed: string; // km/h (stored in km/h; displayed per windUnit)
  windUnit: WindUnit;
  windGust: string; // rajada km/h optional
  windDirection: DirecaoVento;
  windTowardSensitiveArea: boolean;
  clearSky: boolean;
  dayPeriod: PeriodoDia;
  rainForecastHours: string; // optional
  rainFreeLabelHours: string; // optional
  // Limites copiados da bula (opcionais): valem no Clima e no Registro de operação
  labelWindMax: string; // km/h
  labelTempMax: string; // °C
  labelHumidityMin: string; // %
  labelDeltaTMax: string; // °C
  hasAirInductionNozzle: boolean;
  altitude: string; // m (0–3000)

  // Operation Simulation
  operationalCapacity: string; // ha/h
  refillTimeMin: string; // min
  simNozzleProfile: SimNozzleProfile;
  simPassWidth: string; // m
  simPassOverlapPct: string; // % (0-50)
  simGuidanceError: string; // m (0-3)

  // Spray Drone (Section 3.5 & 7)
  dronePreset: DronePresetId;
  droneNumAtomizers: string; // integer 1..16
  droneMaxSystemFlow: string; // L/min
  droneFlightHeight: string; // m
  droneArea: string; // ha
  droneTargetVolume: string; // L/ha
  droneSpeed: string; // km/h (shown with m/s)
  droneSwathWidth: string; // m
  droneTankCapacity: string; // L
  droneAutonomyMin: string; // optional 1..60 min
  droneLabelMinRate: string; // optional taxaMinimaBula
  droneLabelHeight: string; // optional alturaRecomendadaBula
  droneLabelSwath: string; // optional faixaRecomendadaBula
  droneMeasuredSwath: string; // optional faixaMolhada
  droneChecklist: DroneChecklistState;
  droneMapa298: Mapa298Fields;

  // Droplet & Card Uniformity
  paperType: PaperType;
  customPaperType: string;
  uniformityTargetDensity: string;
  uniformityTargetCoverage: string;
  dropletSamples: DropletSampleInput[];
  paperObservation: string;
}

export type NumericInputKey =
  | 'cropRowSpacing'
  | 'boomHeight'
  | 'plantHeight'
  | 'trackWidth'
  | 'tireWidth'
  | 'frontTrackWidth'
  | 'frontTireWidth'
  | 'groundClearance'
  | 'nozzleFlow'
  | 'speed'
  | 'maxMachineSpeed'
  | 'nozzleSpacing'
  | 'targetVolume'
  | 'distance'
  | 'timeSec'
  | 'boomWidth'
  | 'fieldEfficiency'
  | 'collectionTimeSec'
  | 'nominalNozzleFlow'
  | 'referencePressure'
  | 'workingPressure'
  | 'measuredNozzleFlow'
  | 'productDose'
  | 'sprayVolume'
  | 'area'
  | 'tankCapacity'
  | 'usableTankPct'
  | 'temperature'
  | 'humidity'
  | 'windSpeed'
  | 'altitude'
  | 'operationalCapacity'
  | 'refillTimeMin'
  | 'simPassWidth'
  | 'simPassOverlapPct'
  | 'simGuidanceError'
  | 'droneNumAtomizers'
  | 'droneMaxSystemFlow'
  | 'droneFlightHeight'
  | 'droneArea'
  | 'droneTargetVolume'
  | 'droneSpeed'
  | 'droneSwathWidth'
  | 'droneTankCapacity';

export interface CalibrationResult {
  valid: boolean;
  actualVolume: number | null;
  deviationPct: number | null;
  requiredNozzleFlow: number | null;
  withinTolerance: boolean | null;
  /** Selo da calibração, pelos limiares calibracaoDesvioVerdePct e calibracaoDesvioAmareloPct. */
  nivel: 'verde' | 'amarelo' | 'vermelho' | null;
  alertas: Alerta[];
  alturaAnalise: {
    wM: number | null;
    recobrimentoR: number | null;
    hMinM: number | null;
    sobreposicaoPct: number | null;
    hRecM: number | null;
    alerta: Alerta | null;
  };
  coletaAnalise: {
    vespMl: number | null;
    mediasLMin: number | null;
    taxaRealLHa: number | null;
    desvioTaxaPct: number | null;
    bicos: {
      index: number;
      ml: number;
      qLMin: number;
      dNomPct: number;
      dMedPct: number;
      nivel: NivelSemaforo;
    }[];
    pctFora10: number;
    trocarJogo: boolean;
    alertas: Alerta[];
  } | null;
}

export interface SpeedCapacityResult {
  valid: boolean;
  speedMs: number | null;
  speedKmh: number | null;
  effectiveCapacity: number | null;
  theoreticalCapacity: number | null;
  timePerHaMin: number | null;
  areaIn8h: number | null;
  avgTimeSec: number | null;
  repsCount: number;
}

export interface BicoRecomendadoItem {
  bico: BicoCatalogo;
  pNecBar: number;
  pNecPsi: number;
  score: number;
  classePrevista: ClasseGotaCode | null;
  alerta: Alerta;
}

export interface NozzlesResult {
  valid: boolean;
  requiredFlowPerNozzle: number | null;
  nozzleCount: number | null;
  exactNozzleRatio: number | null;
  isExactSpacingMatch: boolean;
  totalBoomFlow: number | null;
  rowsCoveredByBoom: number | null;
  correctedNominalFlow: number | null;
  regulationDeviationPct: number | null;
  requiredPressure: number | null;
  wearPct: number | null;
  needsReplacement: boolean;
  possibleClog: boolean;
  recomendados: BicoRecomendadoItem[];
  alertas: Alerta[];
}

export interface CaldaProdutoResultado {
  id: string;
  nome: string;
  unit: ProductDoseUnit;
  formulacao: string;
  dose: number;
  porTanqueCheio: number;
  naUltimaCarga: number;
  total: number;
  concentracaoPct: number;
  baseTipo: 'v/v' | 'm/v';
}

export interface DilutionTankResult {
  valid: boolean;
  doseUnit: ProductDoseUnit;
  usableTankVolume: number | null;
  areaPerTank: number | null;
  totalSprayMix: number | null;
  totalProduct: number | null;
  totalWater: number | null;
  exactLoads: number | null;
  fullTanksCount: number | null;
  totalLoadsCount: number | null;
  productPerFullTank: number | null;
  waterPerFullTank: number | null;
  hasPartialLoad: boolean;
  partialLoadMix: number | null;
  partialLoadProduct: number | null;
  partialLoadWater: number | null;
  partialLoadArea: number | null;
  produtosCalculados: CaldaProdutoResultado[];
  liquidVolumePctOfTank: number | null;
  alertas: Alerta[];
}

export type WeatherBandStatus = 'withinReference' | 'outsideReference';

export interface WeatherDeltaTResult {
  valid: boolean;
  pressureKpa: number | null;
  wetBulbTemp: number | null; // bulbo úmido psicrométrico (altitude considerada)
  deltaT: number | null;
  bandStatus: WeatherBandStatus | null;
  overallLevel: NivelSemaforo | null;
  deltaTInBand: boolean;
  humidityInBand: boolean;
  windInBand: boolean;
  reasons: string[];
  parametroAlertas: {
    vento: Alerta;
    temperatura: Alerta;
    umidade: Alerta;
    deltaT: Alerta;
    inversao: Alerta | null;
    areaSensivel: Alerta | null;
    chuva: Alerta | null;
    bulaIlegivel: Alerta | null;
  } | null;
}

export interface OperationSimResult {
  valid: boolean;
  totalSprayMix: number | null;
  totalLoads: number | null;
  refillStops: number | null;
  applicationTimeHours: number | null;
  refillTotalTimeHours: number | null;
  totalTimeHours: number | null;
  autonomyAreaPerTank: number | null;
  autonomyTimePerTankMin: number | null;
  heatmap: SimHeatmapOutput | null;
  /** Campos de outras telas que o mapa de uniformidade exige e que estão vazios ou inválidos. */
  heatmapFaltam: NumericInputKey[];
  /** Valores lidos de outras telas para o mapa (de onde vieram aparece na tela). */
  heatmapEntradas: { nozzleSpacingM: number; boomHeightM: number; boomWidthM: number; fanAngleDeg: number } | null;
}

export interface DroneSprayerResult {
  valid: boolean;
  totalRequiredFlow: number | null;
  flowPerAtomizer: number | null;
  speedMs: number | null;
  maxSpeedKmh: number | null;
  maxSpeedMs: number | null;
  areaPerTank: number | null;
  sprayTimePerTankMin: number | null;
  numFlights: number | null;
  theoreticalCapacity: number | null;
  swathOverlapPct: number | null;
  alertas: Alerta[];
}

export interface DropletSampleComputed {
  id: string;
  position: string;
  posicaoX: number | null;
  estrato: EstratoPapel;
  repeticao: number;
  count: number;
  areaCm2: number;
  coveragePct: number;
  densityPerCm2: number;
  stainDiameterMm: number | null;
  dmvUm: number | null;
  isControlCard: boolean;
}

export interface DiagnosticoPapelItem {
  codigo: 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6' | 'D7';
  nivel: NivelSemaforo;
  tituloPt: string;
  tituloEn: string;
  causaPt: string;
  causaEn: string;
  acaoPt: string;
  acaoEn: string;
  cartoesAfetados: number[];
  fonteId: string;
}

export interface DropletUniformityResult {
  valid: boolean;
  sampleCount: number;
  fieldSampleCount: number;
  samples: DropletSampleComputed[];
  densityMean: number | null;
  densityMin: number | null;
  densityMax: number | null;
  densityAmplitude: number | null;
  densityStdDev: number | null;
  densityCvPct: number | null;
  coverageMean: number | null;
  coverageMin: number | null;
  coverageMax: number | null;
  coverageStdDev: number | null;
  coverageCvPct: number | null;
  stainDiameterCount: number;
  stainDiameterMean: number | null;
  stainDiameterMin: number | null;
  stainDiameterMax: number | null;
  targetDensity: number | null;
  targetDensityDiffPct: number | null;
  targetCoverage: number | null;
  targetCoverageDiffPct: number | null;
  densitySemaforo: Alerta | null;
  cvSemaforo: Alerta | null;
  coverageAlertas: Alerta[];
  diagnosticos: DiagnosticoPapelItem[];
}

export type DropletSampleFieldKey =
  | 'count'
  | 'areaCm2'
  | 'coveragePct'
  | 'stainDiameterMm'
  | 'posicaoX'
  | 'repeticao'
  | 'dmvUm';

export type DropletSampleValidationMap = Record<
  string,
  Partial<Record<DropletSampleFieldKey, FieldError>>
>;

export interface AllCalculatedResults {
  /** Folga pneu x linha: uma só entrada para tela, croqui e relatório. */
  tireClearance: FolgaPneu;
  calibration: CalibrationResult;
  speedCapacity: SpeedCapacityResult;
  nozzles: NozzlesResult;
  dropletUniformity: DropletUniformityResult;
  dilutionTank: DilutionTankResult;
  weatherDeltaT: WeatherDeltaTResult;
  operationSim: OperationSimResult;
  droneSprayer: DroneSprayerResult;
}

export type FieldValidationMap = Partial<Record<keyof CalculatorInputs, FieldError>>;

export interface GoldenTestResult {
  id: string;
  category: string;
  namePt: string;
  nameEn: string;
  expected: string;
  actual: string;
  passed: boolean;
}

export interface SavedPayloadV2 {
  schema_version: number;
  app_version: string;
  saved_at: string;
  language: Language;
  inputs: CalculatorInputs;
  limiares?: Partial<Record<keyof LimiaresMap, number>>;
  bicosCustom?: BicoCatalogo[];
  historico?: RegistroHistorico[];
  highContrast?: boolean;
}

export interface RegistroHistorico {
  id: string;
  dataHora: string;
  modulo: ScreenId;
  resumoTitulo: string;
  cultura: string;
  talhao: string;
  inputs: CalculatorInputs;
  alertas: Alerta[];
  observacoes: string;
  fontesUsadas: string[];
}
