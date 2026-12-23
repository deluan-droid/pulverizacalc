/**
 * Papel hidrossensível por imagem: estimativa por imagem a partir de pixels RGBA já recortados
 * e retificados no retângulo do cartão. Só números e códigos de aviso (sem texto de UI).
 *
 * Classificação: índice por pixel = B - R (papel amarelo: R alto, B baixo => muito negativo;
 * mancha azul/escura: B > R => positivo). Limiar automático por Otsu sobre o histograma desse
 * índice; limiar manual opcional na mesma escala (mancha se B - R >= limiar).
 * Mancha mínima: padrão 9 px (3x3); abaixo disso conta como ruído e é descartada.
 * Rotulagem: 8-vizinhança, iterativa. Diâmetro da gota = diâmetro equivalente da mancha / fator de espalhamento.
 * Estatísticas de tamanho usam só manchas que não tocam a borda (cortadas), se houver alguma.
 * Saídas compatíveis com PaperMeans (density_per_cm2, coverage_pct) de paper.ts.
 */
import { fail, ok, type Issue, type Result } from './result';

export interface PaperImageInput {
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  cardWidth_mm: number;
  cardHeight_mm: number;
  /** Obrigatório (do usuário): diâmetro da mancha / diâmetro da gota. */
  spreadFactor?: number;
  /** Limiar manual em B - R (-255..255). Omitido: Otsu. */
  threshold?: number;
  /** Mancha mínima em px (padrão 9 = 3x3). */
  minAreaPx?: number;
}

export interface PaperStain {
  area_px: number;
  area_mm2: number;
  stainDiameter_mm: number;
  dropletDiameter_um: number;
  bbox: { x0: number; y0: number; x1: number; y1: number };
  touchesBorder: boolean;
  perimeter_px: number;
  circularity: number;
  /** Provavelmente gotas sobrepostas (marcada, não dividida). */
  likelyOverlap: boolean;
}

export interface PaperImageResult {
  stainCount: number;
  discardedNoise: number;
  density_per_cm2: number;
  coverage_pct: number;
  /** Estatísticas de diâmetro de gota em µm; null se não há manchas. */
  dv01_um: number | null;
  dv05_um: number | null;
  dv09_um: number | null;
  relativeSpan: number | null;
  nmd_um: number | null;
  threshold: number;
  thresholdAuto: boolean;
  mmPerPixelX: number;
  mmPerPixelY: number;
  minDetectableDroplet_um: number;
  stains: PaperStain[];
  /** 0 = fundo, 1 = mancha, 2 = ruído descartado; width*height. */
  mask: Uint8Array;
  label: 'IMAGE_ESTIMATE';
}

export const SPREAD_FACTOR_RANGE = { min: 0.8, max: 4 } as const;
const MIN_DETECTABLE_WARN_UM = 150;
const COVERAGE_WARN_PCT = 20;
const OVERLAP_AREA_RATIO = 1.6;
const OVERLAP_CIRCULARITY = 0.8;

/** Limiar de Otsu em B - R; Infinity se não há separação (imagem uniforme). */
function otsu(rgba: Uint8ClampedArray, n: number): number {
  const hist = new Float64Array(511);
  let lo = 510;
  let hi = 0;
  for (let i = 0; i < n; i++) {
    const b = (rgba[4 * i + 2] as number) - (rgba[4 * i] as number) + 255;
    hist[b] = (hist[b] as number) + 1;
    if (b < lo) lo = b;
    if (b > hi) hi = b;
  }
  if (hi - lo < 30) return Infinity; // shortcut: sem contraste mínimo não há mancha
  let sumAll = 0;
  for (let k = 0; k < 511; k++) sumAll += k * (hist[k] as number);
  let w0 = 0;
  let s0 = 0;
  let best = -1;
  let bestK = lo;
  for (let k = lo; k < hi; k++) {
    w0 += hist[k] as number;
    s0 += k * (hist[k] as number);
    const w1 = n - w0;
    if (w0 === 0 || w1 === 0) continue;
    const d = s0 / w0 - (sumAll - s0) / w1;
    const v = w0 * w1 * d * d;
    if (v > best) {
      best = v;
      bestK = k;
    }
  }
  return bestK + 1 - 255;
}

function dvAt(sortedD: number[], cumVol: number[], p: number): number {
  const target = p * (cumVol[cumVol.length - 1] as number);
  for (let i = 0; i < cumVol.length; i++) if ((cumVol[i] as number) >= target) return sortedD[i] as number;
  return sortedD[sortedD.length - 1] as number;
}

export function analyzePaperImage(input: PaperImageInput): Result<PaperImageResult> {
  const { rgba, width, height, cardWidth_mm, cardHeight_mm } = input;
  const errors: Issue[] = [];
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || rgba.length !== width * height * 4) {
    errors.push({ code: 'E_INVALID_IMAGE', field: 'rgba' });
  }
  if (!(cardWidth_mm > 0)) errors.push({ code: 'E_OUT_OF_RANGE', field: 'cardWidth_mm', value: cardWidth_mm, min: 0 });
  if (!(cardHeight_mm > 0)) errors.push({ code: 'E_OUT_OF_RANGE', field: 'cardHeight_mm', value: cardHeight_mm, min: 0 });
  const sf = input.spreadFactor;
  if (sf === undefined || sf === null || Number.isNaN(sf)) errors.push({ code: 'E_SPREAD_FACTOR_MISSING', field: 'spreadFactor' });
  else if (!(sf >= SPREAD_FACTOR_RANGE.min && sf <= SPREAD_FACTOR_RANGE.max)) {
    errors.push({ code: 'E_SPREAD_FACTOR_OUT_OF_RANGE', field: 'spreadFactor', value: sf, min: SPREAD_FACTOR_RANGE.min, max: SPREAD_FACTOR_RANGE.max });
  }
  if (errors.length > 0) return fail(errors);
  const spread = sf as number;
  const warnings: Issue[] = [];
  const minArea = Math.max(1, Math.floor(input.minAreaPx ?? 9));
  const n = width * height;
  const mmX = cardWidth_mm / width;
  const mmY = cardHeight_mm / height;
  const pxArea_mm2 = mmX * mmY;
  const mmPx = Math.sqrt(pxArea_mm2);
  if (Math.abs(mmX - mmY) / Math.max(mmX, mmY) > 0.02) warnings.push({ code: 'W_SCALE_INCONSISTENT', value: mmX / mmY });

  const thresholdAuto = input.threshold === undefined;
  const threshold = thresholdAuto ? otsu(rgba, n) : (input.threshold as number);
  // 1 candidato, 4 em visita, 5 mancha final, 2 ruído
  const mask = new Uint8Array(n);
  for (let i = 0; i < n; i++) if ((rgba[4 * i + 2] as number) - (rgba[4 * i] as number) >= threshold) mask[i] = 1;

  const list = new Int32Array(n);
  const stains: PaperStain[] = [];
  let noise = 0;
  let stainPx = 0;
  for (let s = 0; s < n; s++) {
    if (mask[s] !== 1) continue;
    let head = 0;
    let tail = 0;
    list[tail++] = s;
    mask[s] = 4;
    let x0 = width, y0 = height, x1 = 0, y1 = 0;
    while (head < tail) {
      const p = list[head++] as number;
      const y = (p / width) | 0;
      const x = p - y * width;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= width) continue;
          const q = yy * width + xx;
          if (mask[q] === 1) {
            mask[q] = 4;
            list[tail++] = q;
          }
        }
      }
    }
    const area = tail;
    if (area < minArea) {
      for (let k = 0; k < tail; k++) mask[list[k] as number] = 2;
      noise++;
      continue;
    }
    let per = 0;
    for (let k = 0; k < tail; k++) {
      const p = list[k] as number;
      const y = (p / width) | 0;
      const x = p - y * width;
      if (x === 0 || x === width - 1 || y === 0 || y === height - 1 || mask[p - 1] !== 4 || mask[p + 1] !== 4 || mask[p - width] !== 4 || mask[p + width] !== 4) per++;
    }
    for (let k = 0; k < tail; k++) mask[list[k] as number] = 5;
    stainPx += area;
    const area_mm2 = area * pxArea_mm2;
    const stainDiameter_mm = 2 * Math.sqrt(area_mm2 / Math.PI);
    stains.push({
      area_px: area,
      area_mm2,
      stainDiameter_mm,
      dropletDiameter_um: (stainDiameter_mm * 1000) / spread,
      bbox: { x0, y0, x1, y1 },
      touchesBorder: x0 === 0 || y0 === 0 || x1 === width - 1 || y1 === height - 1,
      perimeter_px: per,
      circularity: (4 * Math.PI * area) / (per * per),
      likelyOverlap: false,
    });
  }
  for (let i = 0; i < n; i++) if (mask[i] === 5) mask[i] = 1;

  const cardArea_cm2 = (cardWidth_mm * cardHeight_mm) / 100;
  const minDetectableDroplet_um = ((2 * Math.sqrt(minArea / Math.PI)) * mmPx * 1000) / spread;
  if (minDetectableDroplet_um > MIN_DETECTABLE_WARN_UM) warnings.push({ code: 'W_RESOLUTION_LOW', value: minDetectableDroplet_um, max: MIN_DETECTABLE_WARN_UM });
  const coverage_pct = (stainPx / n) * 100;
  if (coverage_pct > COVERAGE_WARN_PCT) warnings.push({ code: 'W_COVERAGE_HIGH', value: coverage_pct, max: COVERAGE_WARN_PCT });

  let dv01 = null as number | null, dv05 = null as number | null, dv09 = null as number | null, span = null as number | null, nmd = null as number | null;
  if (stains.length === 0) warnings.push({ code: 'W_NO_STAINS' });
  else {
    const sortedAreas = stains.map((s) => s.area_px).sort((a, b) => a - b);
    const med = sortedAreas[Math.floor(sortedAreas.length / 2)] as number;
    let overlaps = 0;
    for (const s of stains) {
      s.likelyOverlap = s.area_px > OVERLAP_AREA_RATIO * med && s.circularity < OVERLAP_CIRCULARITY;
      if (s.likelyOverlap) overlaps++;
    }
    if (overlaps > 0) warnings.push({ code: 'W_STAINS_OVERLAP', value: overlaps });
    const inner = stains.filter((s) => !s.touchesBorder);
    const d = (inner.length > 0 ? inner : stains).map((s) => s.dropletDiameter_um).sort((a, b) => a - b);
    const cum: number[] = [];
    let acc = 0;
    for (const v of d) cum.push((acc += v ** 3));
    dv01 = dvAt(d, cum, 0.1);
    dv05 = dvAt(d, cum, 0.5);
    dv09 = dvAt(d, cum, 0.9);
    span = (dv09 - dv01) / dv05;
    nmd = d.reduce((a, b) => a + b, 0) / d.length;
  }

  return ok(
    {
      stainCount: stains.length,
      discardedNoise: noise,
      density_per_cm2: stains.length / cardArea_cm2,
      coverage_pct,
      dv01_um: dv01,
      dv05_um: dv05,
      dv09_um: dv09,
      relativeSpan: span,
      nmd_um: nmd,
      threshold,
      thresholdAuto,
      mmPerPixelX: mmX,
      mmPerPixelY: mmY,
      minDetectableDroplet_um,
      stains,
      mask,
      label: 'IMAGE_ESTIMATE',
    },
    warnings,
  );
}
