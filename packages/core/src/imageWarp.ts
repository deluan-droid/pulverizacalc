/**
 * Retificação de perspectiva por foto: homografia de 4 pontos e amostragem bilinear.
 * Geometria pura sobre arrays (sem DOM). Coordenadas em pixels contínuos da imagem de origem
 * (0..largura, 0..altura; o centro do primeiro pixel é 0,5). Cantos na ordem: superior esquerdo,
 * superior direito, inferior direito, inferior esquerdo.
 */
export interface Pt {
  x: number;
  y: number;
}
export type Quad = [Pt, Pt, Pt, Pt];
/** Matriz 3x3 por linhas: [h0..h8], com h8 = 1. */
export type Homography = number[];

/** Homografia que leva src[i] em dst[i] (4 pontos). null se os pontos são degenerados (colineares). */
export function solveHomography(src: Quad, dst: Quad): Homography | null {
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i] as Pt;
    const { x: u, y: v } = dst[i] as Pt;
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  for (let c = 0; c < 8; c++) {
    let piv = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs((A[r] as number[])[c] as number) > Math.abs((A[piv] as number[])[c] as number)) piv = r;
    const rowP = A[piv] as number[];
    if (Math.abs(rowP[c] as number) < 1e-10) return null;
    A[piv] = A[c] as number[];
    A[c] = rowP;
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const row = A[r] as number[];
      const f = (row[c] as number) / (rowP[c] as number);
      if (f !== 0) for (let k = c; k < 9; k++) row[k] = (row[k] as number) - f * (rowP[k] as number);
    }
  }
  const h = A.map((row, i) => (row[8] as number) / (row[i] as number));
  return h.every(Number.isFinite) ? [...h, 1] : null;
}

export function applyHomography(h: Homography, x: number, y: number): Pt {
  const w = (h[6] as number) * x + (h[7] as number) * y + (h[8] as number);
  return {
    x: ((h[0] as number) * x + (h[1] as number) * y + (h[2] as number)) / w,
    y: ((h[3] as number) * x + (h[4] as number) * y + (h[5] as number)) / w,
  };
}

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Tamanho da imagem retificada: largura = maior borda horizontal do quadrilátero na foto (não perde
 * resolução), altura pela proporção do cartão em mm; limitado a maxSide no lado maior.
 */
export function warpOutputSize(corners: Quad, cardWidth_mm: number, cardHeight_mm: number, maxSide = 3000): { width: number; height: number } | null {
  if (!(cardWidth_mm > 0) || !(cardHeight_mm > 0)) return null;
  let w = Math.max(dist(corners[0], corners[1]), dist(corners[3], corners[2]));
  let h = (w * cardHeight_mm) / cardWidth_mm;
  const big = Math.max(w, h);
  if (big > maxSide) {
    w = (w * maxSide) / big;
    h = (h * maxSide) / big;
  }
  const width = Math.round(w);
  const height = Math.round(h);
  return width >= 1 && height >= 1 ? { width, height } : null;
}

export interface WarpInput {
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  corners: Quad;
  outWidth: number;
  outHeight: number;
}

/** Recorta e retifica o quadrilátero `corners` para um retângulo outWidth x outHeight (bilinear). null se degenerado. */
export function warpPerspective(inp: WarpInput): { rgba: Uint8ClampedArray; width: number; height: number } | null {
  const { rgba, width, height, corners, outWidth, outHeight } = inp;
  if (rgba.length !== width * height * 4 || outWidth < 1 || outHeight < 1) return null;
  const rect: Quad = [
    { x: 0, y: 0 },
    { x: outWidth, y: 0 },
    { x: outWidth, y: outHeight },
    { x: 0, y: outHeight },
  ];
  const H = solveHomography(rect, corners);
  if (!H) return null;
  const out = new Uint8ClampedArray(outWidth * outHeight * 4);
  for (let v = 0; v < outHeight; v++) {
    for (let u = 0; u < outWidth; u++) {
      const p = applyHomography(H, u + 0.5, v + 0.5);
      const fx = Math.min(width - 1, Math.max(0, p.x - 0.5));
      const fy = Math.min(height - 1, Math.max(0, p.y - 0.5));
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const x1 = Math.min(width - 1, x0 + 1), y1 = Math.min(height - 1, y0 + 1);
      const wx = fx - x0, wy = fy - y0;
      const o = 4 * (v * outWidth + u);
      for (let c = 0; c < 4; c++) {
        const a = rgba[4 * (y0 * width + x0) + c] as number, b = rgba[4 * (y0 * width + x1) + c] as number;
        const d = rgba[4 * (y1 * width + x0) + c] as number, e = rgba[4 * (y1 * width + x1) + c] as number;
        out[o + c] = (a * (1 - wx) + b * wx) * (1 - wy) + (d * (1 - wx) + e * wx) * wy;
      }
    }
  }
  return { rgba: out, width: outWidth, height: outHeight };
}
