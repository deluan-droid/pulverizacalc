/**
 * Nomes dos campos e mensagem de bloqueio: quando falta dado, a tela diz qual campo preencher
 * e não mostra número nem selo.
 */
import type {
  DropletSampleFieldKey,
  DropletSampleValidationMap,
  FieldValidationMap,
  Language,
  NumericInputKey,
  ScreenId,
} from '../types/calculator';
import { SCREEN_FIELDS } from './calculations';

type Tela = Exclude<ScreenId, 'report' | 'settings' | 'sources'>;

const R = (pt: string, en: string) => ({ pt, en });

export const ROTULO_CAMPO: Record<NumericInputKey, { pt: string; en: string }> = {
  cropRowSpacing: R('Espaçamento entre linhas da cultura', 'Crop row spacing'),
  boomHeight: R('Altura da barra sobre o alvo', 'Boom height above target'),
  plantHeight: R('Altura da planta', 'Plant height'),
  trackWidth: R('Bitola', 'Track width'),
  tireWidth: R('Largura do pneu / roda', 'Tire / wheel width'),
  frontTrackWidth: R('Bitola dianteira', 'Front track width'),
  frontTireWidth: R('Largura do pneu dianteiro', 'Front tire width'),
  groundClearance: R('Vão livre', 'Ground clearance'),
  nozzleFlow: R('Vazão do bico', 'Nozzle flow'),
  speed: R('Velocidade', 'Speed'),
  maxMachineSpeed: R('Velocidade máxima da máquina', 'Max machine speed'),
  nozzleSpacing: R('Espaçamento entre bicos', 'Nozzle spacing'),
  targetVolume: R('Volume-alvo', 'Target volume'),
  distance: R('Distância percorrida', 'Distance travelled'),
  timeSec: R('Tempo gasto', 'Time taken'),
  boomWidth: R('Largura da barra', 'Boom width'),
  fieldEfficiency: R('Eficiência de campo', 'Field efficiency'),
  collectionTimeSec: R('Tempo de coleta', 'Collection time'),
  nominalNozzleFlow: R('Vazão nominal do bico', 'Nominal nozzle flow'),
  referencePressure: R('Pressão de referência', 'Reference pressure'),
  workingPressure: R('Pressão de trabalho', 'Working pressure'),
  measuredNozzleFlow: R('Vazão medida do bico', 'Measured nozzle flow'),
  productDose: R('Dose do produto', 'Product dose'),
  sprayVolume: R('Volume de calda', 'Spray volume'),
  area: R('Área', 'Area'),
  tankCapacity: R('Capacidade do tanque', 'Tank capacity'),
  usableTankPct: R('Volume útil do tanque', 'Usable tank volume'),
  temperature: R('Temperatura', 'Temperature'),
  humidity: R('Umidade relativa', 'Relative humidity'),
  windSpeed: R('Velocidade do vento', 'Wind speed'),
  altitude: R('Altitude', 'Altitude'),
  operationalCapacity: R('Capacidade operacional', 'Operational capacity'),
  refillTimeMin: R('Tempo de reabastecimento', 'Refill time'),
  simPassWidth: R('Largura da passada', 'Pass width'),
  simPassOverlapPct: R('Sobreposição entre passadas', 'Pass overlap'),
  simGuidanceError: R('Erro de guiagem', 'Guidance error'),
  droneNumAtomizers: R('Número de atomizadores', 'Number of atomizers'),
  droneMaxSystemFlow: R('Vazão máxima do sistema', 'Max system flow'),
  droneFlightHeight: R('Altura de voo', 'Flight height'),
  droneArea: R('Área do talhão', 'Field area'),
  droneTargetVolume: R('Volume-alvo do drone', 'Drone target volume'),
  droneSpeed: R('Velocidade de voo', 'Flight speed'),
  droneSwathWidth: R('Largura de faixa', 'Swath width'),
  droneTankCapacity: R('Capacidade do tanque do drone', 'Drone tank capacity'),
  uniformityTargetDensity: R('Densidade-alvo', 'Target density'),
  uniformityTargetCoverage: R('Cobertura-alvo', 'Target coverage'),
} as unknown as Record<NumericInputKey, { pt: string; en: string }>;

const ROTULO_AMOSTRA: Record<DropletSampleFieldKey, { pt: string; en: string }> = {
  count: R('Contagem de gotas', 'Droplet count'),
  areaCm2: R('Área do cartão', 'Card area'),
  coveragePct: R('Cobertura', 'Coverage'),
  stainDiameterMm: R('Diâmetro da mancha', 'Stain diameter'),
  posicaoX: R('Posição', 'Position'),
  repeticao: R('Repetição', 'Repetition'),
  dmvUm: R('DMV', 'VMD'),
} as unknown as Record<DropletSampleFieldKey, { pt: string; en: string }>;

/** Onde cada campo compartilhado é digitado (para mostrar de onde o valor veio). */
export const TELA_DE_ORIGEM: Partial<Record<NumericInputKey, Tela>> = {
  nozzleSpacing: 'calibration',
  boomHeight: 'calibration',
  boomWidth: 'speedCapacity',
  cropRowSpacing: 'calibration',
  trackWidth: 'calibration',
  tireWidth: 'calibration',
};

export const rotuloCampo = (k: NumericInputKey, lang: Language): string => ROTULO_CAMPO[k][lang];

export const juntaNomes = (nomes: string[], lang: Language): string =>
  nomes.length < 2 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} ${lang === 'pt' ? 'e' : 'and'} ${nomes[nomes.length - 1]}`;

/** Campos da tela com erro (vazio ou inválido), na ordem da tela. */
export function camposComProblema(
  screen: Tela,
  errors: FieldValidationMap,
  sampleErrors: DropletSampleValidationMap = {}
): string[] {
  return [
    ...(SCREEN_FIELDS[screen] as NumericInputKey[]).filter((k) => errors[k]).map((k) => k as string),
    ...(screen === 'dropletUniformity'
      ? (['uniformityTargetDensity', 'uniformityTargetCoverage'] as const).filter((k) => errors[k]).map((k) => k as string)
      : []),
    ...(screen === 'dropletUniformity'
      ? Object.values(sampleErrors).flatMap((m) => Object.keys(m) as DropletSampleFieldKey[]).map((k) => `amostra:${k}`)
      : []),
  ];
}

/** Texto do bloqueio: "Preencha ou corrija: A, B e C." com os nomes dos campos. */
export function mensagemBloqueio(
  screen: Tela,
  errors: FieldValidationMap,
  sampleErrors: DropletSampleValidationMap,
  lang: Language
): string {
  const nomes = Array.from(
    new Set(
      camposComProblema(screen, errors, sampleErrors).map((k) =>
        k.startsWith('amostra:')
          ? ROTULO_AMOSTRA[k.slice(8) as DropletSampleFieldKey][lang]
          : ROTULO_CAMPO[k as NumericInputKey][lang]
      )
    )
  );
  const lista = juntaNomes(nomes, lang);
  return lang === 'pt' ? `Preencha ou corrija: ${lista}.` : `Fill in or correct: ${lista}.`;
}
