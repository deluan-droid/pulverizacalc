// Normalização de dados vindos de fora (localStorage, arquivo importado): preenche padrões e descarta o que não serve.
import { BicoCatalogo } from '../data/bicos';
import { AlvoAplicacao, TipoProdutoAplicacao } from '../data/culturas';
import { cloneDefaultLimiares, LimiarKey, LimiaresMap } from '../data/limiares';
import {
  CaldaProdutoInput,
  CalculatorInputs,
  CropType,
  DirecaoVento,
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
  SimNozzleProfile,
  SprayerEquipmentType,
} from '../types/calculator';
import { FIELD_SPECS, getInitialExampleInputs, ISO_NOZZLE_ORDER, isNumericInputKey } from '../utils/calculations';
import { convertInputSeparator, formatNumber, parseStrictNumber } from '../utils/formatting';

export function cloneInputs(src: CalculatorInputs): CalculatorInputs {
  return {
    ...src,
    collectedVolumesMl: [...src.collectedVolumesMl],
    caldaProdutos: src.caldaProdutos.map((p) => ({ ...p })),
    droneChecklist: { ...src.droneChecklist },
    droneMapa298: { ...src.droneMapa298 },
    dropletSamples: src.dropletSamples.map((s) => ({ ...s })),
  };
}

export function convertInputsLanguage(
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
  converted.labelWindMax = conv(prev.labelWindMax);
  converted.labelTempMax = conv(prev.labelTempMax, true);
  converted.labelHumidityMin = conv(prev.labelHumidityMin);
  converted.labelDeltaTMax = conv(prev.labelDeltaTMax);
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

export function mergeInputsWithDefaults(
  saved: Record<string, unknown>,
  fromLang: Language,
  targetLang: Language
): CalculatorInputs {
  const defaults = getInitialExampleInputs(targetLang);
  const result: CalculatorInputs = cloneInputs(defaults);
  // Dado salvo antes de existir o eixo dianteiro: fica em branco, não herda número do exemplo.
  if (saved.trackWidth !== undefined && saved.frontTrackWidth === undefined) {
    Object.assign(result, { frontTrackWidth: '', frontTireSpec: '', frontTireWidth: '' });
  }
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
        k === 'labelWindMax' ||
        k === 'labelHumidityMin' ||
        k === 'labelDeltaTMax' ||
        k === 'droneAutonomyMin' ||
        k === 'droneLabelMinRate' ||
        k === 'droneLabelHeight' ||
        k === 'droneLabelSwath' ||
        k === 'droneMeasuredSwath' ||
        k === 'uniformityTargetDensity' ||
        k === 'uniformityTargetCoverage'
      ) {
        result[k] = conv(rawVal);
      } else if (k === 'labelTempMax') {
        result[k] = conv(rawVal, true);
      } else {
        (result as unknown as Record<string, unknown>)[k] = rawVal;
      }
    }
  });

  return result;
}

export function mergeLimiares(raw: unknown): LimiaresMap {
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

export function sanitizeCustomNozzles(raw: unknown): BicoCatalogo[] {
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

export function sanitizeHistorico(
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
