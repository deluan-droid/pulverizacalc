import { describe, it, expect } from 'vitest';
import { solveHomography, applyHomography, warpOutputSize, warpPerspective, analyzePaperImage } from '../src/index';
import type { Quad } from '../src/imageWarp';

// Caminho completo da leitura por foto: cartão sintético em perspectiva, cantos conhecidos, retificação e contagem.
describe('foto ponta a ponta', () => {
  it('cartão girado em perspectiva com 80 gotas conta 80 com os cantos certos', () => {
    const cw = 760, ch = 260; // cartão plano 76 x 26 mm a 10 px/mm
    const flat = (x: number, y: number) => {
      for (let k = 0; k < 80; k++) {
        const cx = 30 + (k % 20) * 35, cy = 40 + Math.floor(k / 20) * 60;
        if ((x - cx) ** 2 + (y - cy) ** 2 <= 8 * 8) return [30, 60, 160];
      }
      return [240, 220, 60];
    };
    const W = 1200, H = 800;
    const corners: Quad = [{ x: 180, y: 160 }, { x: 1050, y: 230 }, { x: 1000, y: 600 }, { x: 150, y: 520 }];
    const rect: Quad = [{ x: 0, y: 0 }, { x: cw, y: 0 }, { x: cw, y: ch }, { x: 0, y: ch }];
    const inv = solveHomography(corners, rect)!;
    const rgba = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = applyHomography(inv, x + 0.5, y + 0.5);
      const c = p.x >= 0 && p.x < cw && p.y >= 0 && p.y < ch ? flat(p.x, p.y) : [90, 90, 90];
      rgba.set([c[0]!, c[1]!, c[2]!, 255], (y * W + x) * 4);
    }
    const size = warpOutputSize(corners, 76, 26)!;
    const out = warpPerspective({ rgba, width: W, height: H, corners, outWidth: size.width, outHeight: size.height })!;
    const r = analyzePaperImage({ rgba: out.rgba, width: out.width, height: out.height, cardWidth_mm: 76, cardHeight_mm: 26, spreadFactor: 1.8 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.stainCount).toBe(80);
  });
});
