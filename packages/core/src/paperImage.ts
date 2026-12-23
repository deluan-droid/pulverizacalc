/**
 * Papel hidrossensível por imagem: estimativa por imagem a partir de pixels RGBA já recortados
 * e retificados no retângulo do cartão. Só números e códigos de aviso (sem texto de UI).
 *
 * Classificação: índice por pixel = B - R (papel amarelo: R alto, B baixo => muito negativo;
 * mancha azul/escura: B > R => positivo). Limiar automático por Otsu sobre o histograma desse
 * índice já descontado do fundo local (iluminação desigual); limiar manual opcional na mesma escala (mancha se B - R - fundo local >= limiar).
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
  /** Limiar manual em B - R acima do fundo local (mesma escala do automático). Omitido: Otsu. */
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
  cardArea_cm2: number;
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

/** Mancha mínima padrão em px (3x3). */
export const DEFAULT_MIN_AREA_PX = 9;
export const SPREAD_FACTOR_RANGE = { min: 0.8, max: 4 } as const;
const MIN_DETECTABLE_WARN_UM = 150;
const COVERAGE_WARN_PCT = 20;
const BG_CAP_MARGIN = 25;
const OVERLAP_AREA_RATIO = 1.6;
const OVERLAP_CIRCULARITY = 0.8;

/**
 * Fundo local de B - R: percentil 25 por bloco (manchas cobrem menos de 75% do bloco) e interpolação
 * bilinear entre os centros. Corrige iluminação/papel desigual (gradiente), que fazia o Otsu cortar o fundo.
 */
function backgroundMap(rgba: Uint8ClampedArray, width: number, height: number): Float32Array {
  const tile = Math.max(16, Math.round(Math.min(width, height) / 6));
  const gx = Math.max(1, Math.round(width / tile));
  const gy = Math.max(1, Math.round(height / tile));
  const tw = width / gx;
  const th = height / gy;
  const grid = new Float32Array(gx * gy);
  const hist = new Uint32Array(511);
  for (let j = 0; j < gy; j++) {
    for (let i = 0; i < gx; i++) {
      hist.fill(0);
      let cnt = 0;
      const xa = Math.floor(i * tw), xb = Math.floor((i + 1) * tw), ya = Math.floor(j * th), yb = Math.floor((j + 1) * th);
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x < xb; x++) {
          const q = 4 * (y * width + x);
          const b = (rgba[q + 2] as number) - (rgba[q] as number) + 255;
          hist[b] = (hist[b] as number) + 1;
          cnt++;
        }
      }
      let acc = 0;
      let k = 0;
      while (k < 510 && acc + (hist[k] as number) < cnt * 0.25) acc += hist[k++] as number;
      grid[j * gx + i] = k - 255;
    }
  }
  // Mancha maior que o bloco puxaria o fundo para cima: limita ao fundo típico (mediana dos blocos) + folga.
  const cap = ([...grid].sort((a, b) => a - b)[grid.length >> 1] as number) + BG_CAP_MARGIN;
  for (let t = 0; t < grid.length; t++) if ((grid[t] as number) > cap) grid[t] = cap;
  const bg = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const fy = Math.min(gy - 1, Math.max(0, (y + 0.5) / th - 0.5));
    const j0 = Math.floor(fy), j1 = Math.min(gy - 1, j0 + 1), wy = fy - j0;
    for (let x = 0; x < width; x++) {
      const fx = Math.min(gx - 1, Math.max(0, (x + 0.5) / tw - 0.5));
      const i0 = Math.floor(fx), i1 = Math.min(gx - 1, i0 + 1), wx = fx - i0;
      const top = (grid[j0 * gx + i0] as number) * (1 - wx) + (grid[j0 * gx + i1] as number) * wx;
      const bot = (grid[j1 * gx + i0] as number) * (1 - wx) + (grid[j1 * gx + i1] as number) * wx;
      bg[y * width + x] = top * (1 - wy) + bot * wy;
    }
  }
  return bg;
}

/** Limiar de Otsu sobre B - R menos o fundo local (escala "acima do fundo"); Infinity se não há separação. */
function otsu(rgba: Uint8ClampedArray, bg: Float32Array, n: number): number {
  const OFF = 511;
  const hist = new Float64Array(1023);
  let lo = 1022;
  let hi = 0;
  for (let i = 0; i < n; i++) {
    const b = Math.round((rgba[4 * i + 2] as number) - (rgba[4 * i] as number) - (bg[i] as number)) + OFF;
    hist[b] = (hist[b] as number) + 1;
    if (b < lo) lo = b;
    if (b > hi) hi = b;
  }
  if (hi - lo < 30) return Infinity; // shortcut: sem contraste mínimo não há mancha
  let sumAll = 0;
  for (let k = 0; k < 1023; k++) sumAll += k * (hist[k] as number);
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
  return bestK + 1 - OFF;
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
  const minArea = Math.max(1, Math.floor(input.minAreaPx ?? DEFAULT_MIN_AREA_PX));
  const n = width * height;
  const mmX = cardWidth_mm / width;
  const mmY = cardHeight_mm / height;
  const pxArea_mm2 = mmX * mmY;
  const mmPx = Math.sqrt(pxArea_mm2);
  if (Math.abs(mmX - mmY) / Math.max(mmX, mmY) > 0.02) warnings.push({ code: 'W_SCALE_INCONSISTENT', value: mmX / mmY });

  const thresholdAuto = input.threshold === undefined;
  // Auto e manual na mesma escala: B - R acima do fundo local.
  const bg = backgroundMap(rgba, width, height);
  const threshold = thresholdAuto ? otsu(rgba, bg, n) : (input.threshold as number);
  // 1 candidato, 4 em visita, 5 mancha final, 2 ruído
  const mask = new Uint8Array(n);
  for (let i = 0; i < n; i++) if ((rgba[4 * i + 2] as number) - (rgba[4 * i] as number) - (bg[i] as number) >= threshold) mask[i] = 1;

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
      cardArea_cm2,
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
