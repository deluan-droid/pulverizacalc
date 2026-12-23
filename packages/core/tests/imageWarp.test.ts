import { describe, expect, it } from 'vitest';
import { applyHomography, solveHomography, warpOutputSize, warpPerspective, type Quad } from '../src/imageWarp';

const rect = (w: number, h: number): Quad => [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }];

describe('imageWarp', () => {
  it('homografia identidade', () => {
    const H = solveHomography(rect(10, 5), rect(10, 5))!;
    [0, 1, 2, 3, 4, 5, 6, 7, 8].forEach((i) => expect(H[i]).toBeCloseTo([1, 0, 0, 0, 1, 0, 0, 0, 1][i] as number, 9));
    const p = applyHomography(H, 3.3, 4.1);
    expect(p.x).toBeCloseTo(3.3, 9);
    expect(p.y).toBeCloseTo(4.1, 9);
  });

  it('retângulo conhecido (escala e deslocamento) e cantos mapeiam certo', () => {
    const dst: Quad = [{ x: 10, y: 20 }, { x: 110, y: 20 }, { x: 110, y: 70 }, { x: 10, y: 70 }];
    const H = solveHomography(rect(100, 50), dst)!;
    const c = applyHomography(H, 50, 25);
    expect(c.x).toBeCloseTo(60, 9);
    expect(c.y).toBeCloseTo(45, 9);
    const quad: Quad = [{ x: 5, y: 8 }, { x: 95, y: 12 }, { x: 90, y: 60 }, { x: 2, y: 52 }];
    const Hq = solveHomography(rect(100, 50), quad)!;
    quad.forEach((q, i) => {
      const p = applyHomography(Hq, (rect(100, 50)[i] as { x: number }).x, (rect(100, 50)[i] as { y: number }).y);
      expect(p.x).toBeCloseTo(q.x, 6);
      expect(p.y).toBeCloseTo(q.y, 6);
    });
  });

  it('pontos colineares são degenerados', () => {
    const line: Quad = [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }];
    expect(solveHomography(rect(10, 10), line)).toBeNull();
  });

  it('recorte retangular reproduz os pixels da origem', () => {
    const w = 8, h = 6;
    const px = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) px.set([i * 4, 100, 50, 255], 4 * i);
    const out = warpPerspective({ rgba: px, width: w, height: h, corners: [{ x: 2, y: 1 }, { x: 6, y: 1 }, { x: 6, y: 4 }, { x: 2, y: 4 }], outWidth: 4, outHeight: 3 })!;
    for (let v = 0; v < 3; v++) for (let u = 0; u < 4; u++) expect(out.rgba[4 * (v * 4 + u)]).toBe(px[4 * ((v + 1) * w + u + 2)]);
  });

  it('quadrilátero em perspectiva: cantos da saída vêm dos cantos da foto; tamanho respeita proporção e teto', () => {
    const w = 100, h = 100;
    const px = new Uint8ClampedArray(w * h * 4).fill(255);
    const quad: Quad = [{ x: 10, y: 10 }, { x: 90, y: 20 }, { x: 85, y: 80 }, { x: 15, y: 70 }];
    const sz = warpOutputSize(quad, 76, 26)!;
    expect(sz.height / sz.width).toBeCloseTo(26 / 76, 1);
    expect(warpPerspective({ rgba: px, width: w, height: h, corners: quad, outWidth: sz.width, outHeight: sz.height })!.rgba.length).toBe(sz.width * sz.height * 4);
    const big = warpOutputSize([{ x: 0, y: 0 }, { x: 9000, y: 0 }, { x: 9000, y: 100 }, { x: 0, y: 100 }], 76, 26, 3000)!;
    expect(Math.max(big.width, big.height)).toBe(3000);
    expect(warpOutputSize(quad, 0, 26)).toBeNull();
  });
});
