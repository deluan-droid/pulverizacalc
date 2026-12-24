import type { CropType } from '../types/calculator';

export interface CulturaPreset {
  id: CropType;
  nomePt: string;
  nomeEn: string;
  espacamentoLinhasPadraoM: number | null;
}

/**
 * Seção 3.1 — Presets de cultura e espaçamento entre linhas
 * [PADRÃO DO APP – editável; apenas contexto geométrico, não é recomendação agronômica]
 */
export const CULTURAS: CulturaPreset[] = [
  { id: 'soybean', nomePt: 'Soja', nomeEn: 'Soybean', espacamentoLinhasPadraoM: 0.5 },
  { id: 'corn', nomePt: 'Milho', nomeEn: 'Corn', espacamentoLinhasPadraoM: 0.5 },
  { id: 'cotton', nomePt: 'Algodão', nomeEn: 'Cotton', espacamentoLinhasPadraoM: 0.9 },
  { id: 'coffee', nomePt: 'Café', nomeEn: 'Coffee', espacamentoLinhasPadraoM: 3.5 },
  { id: 'sugarcane', nomePt: 'Cana-de-açúcar', nomeEn: 'Sugarcane', espacamentoLinhasPadraoM: 1.5 },
  { id: 'wheat', nomePt: 'Trigo', nomeEn: 'Wheat', espacamentoLinhasPadraoM: 0.17 },
  { id: 'bean', nomePt: 'Feijão', nomeEn: 'Bean', espacamentoLinhasPadraoM: 0.45 },
  { id: 'pasture', nomePt: 'Pastagem', nomeEn: 'Pasture', espacamentoLinhasPadraoM: null },
  { id: 'vegetables', nomePt: 'Hortaliças', nomeEn: 'Vegetables', espacamentoLinhasPadraoM: null },
  { id: 'other', nomePt: 'Outra', nomeEn: 'Other', espacamentoLinhasPadraoM: null },
];

export type AlvoAplicacao = 'soloPalhada' | 'folha' | 'dossel';

export const ALVOS_APLICACAO: { id: AlvoAplicacao; labelPt: string; labelEn: string }[] = [
  { id: 'soloPalhada', labelPt: 'Solo/palhada (pré-emergência)', labelEn: 'Soil/residue (pre-emergence)' },
  { id: 'folha', labelPt: 'Folha (pós-emergência)', labelEn: 'Foliage (post-emergence)' },
  { id: 'dossel', labelPt: 'Dossel (terços superior/médio/inferior)', labelEn: 'Canopy (upper/mid/lower thirds)' },
];

export type TipoProdutoAplicacao =
  | 'herbicidaPre'
  | 'herbicidaPosSist'
  | 'herbicidaPosCont'
  | 'inseticidaSist'
  | 'inseticidaCont'
  | 'fungicidaSist'
  | 'fungicidaCont'
  | 'outro';

export const TIPOS_PRODUTO: { id: TipoProdutoAplicacao; labelPt: string; labelEn: string }[] = [
  { id: 'herbicidaPre', labelPt: 'Herbicida pré-emergente', labelEn: 'Pre-emergence herbicide' },
  { id: 'herbicidaPosSist', labelPt: 'Herbicida pós sistêmico', labelEn: 'Post systemic herbicide' },
  { id: 'herbicidaPosCont', labelPt: 'Herbicida pós de contato', labelEn: 'Post contact herbicide' },
  { id: 'inseticidaSist', labelPt: 'Inseticida sistêmico', labelEn: 'Systemic insecticide' },
  { id: 'inseticidaCont', labelPt: 'Inseticida de contato', labelEn: 'Contact insecticide' },
  { id: 'fungicidaSist', labelPt: 'Fungicida sistêmico', labelEn: 'Systemic fungicide' },
  { id: 'fungicidaCont', labelPt: 'Fungicida de contato', labelEn: 'Contact fungicide' },
  { id: 'outro', labelPt: 'Outro (limiares manuais)', labelEn: 'Other (manual thresholds)' },
];

export function getCulturaPreset(id: CropType): CulturaPreset | undefined {
  return CULTURAS.find((c) => c.id === id);
}
