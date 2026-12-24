import type { KnowledgeTag } from './limiares';

export type ClasseGotaCode = 'XF' | 'VF' | 'F' | 'M' | 'C' | 'VC' | 'XC' | 'UC';

export type FamiliaBicoId =
  | 'lequeAmpliada'
  | 'lequePreOrificio'
  | 'lequeInducaoAr'
  | 'duploLeque'
  | 'coneVazio'
  | 'coneCheio'
  | 'centrifugoDrone';

export interface Iso10625Entry {
  tamanho: string;
  vazao3BarLMin: number;
  corPt: string;
  corEn: string;
  ral: string;
  colorHex: string;
  textDark?: boolean;
  fonteId: 'F-ISO10625';
}

/**
 * Seção 4.1 — ISO 10625:2018 Tabela 1 completa (19 tamanhos, 300 kPa = 3 bar, ±5%).
 * Nota: Tabela 2 (8–32 L/min) não embutida.
 */
export const ISO_10625: Iso10625Entry[] = [
  { tamanho: '0050', vazao3BarLMin: 0.2, corPt: 'lilás-azulado', corEn: 'lilac-blue', ral: '4005-P', colorHex: '#7A68A6', fonteId: 'F-ISO10625' },
  { tamanho: '0067', vazao3BarLMin: 0.25, corPt: 'verde-oliva', corEn: 'olive green', ral: '6003-P', colorHex: '#4E5B31', fonteId: 'F-ISO10625' },
  { tamanho: '0075', vazao3BarLMin: 0.3, corPt: 'rosa-claro', corEn: 'light pink', ral: '3015-P', colorHex: '#E6A8B8', textDark: true, fonteId: 'F-ISO10625' },
  { tamanho: '01', vazao3BarLMin: 0.4, corPt: 'laranja', corEn: 'orange', ral: '2004-P', colorHex: '#F97316', fonteId: 'F-ISO10625' },
  { tamanho: '015', vazao3BarLMin: 0.6, corPt: 'verde', corEn: 'green', ral: '6024-P', colorHex: '#2E7D32', fonteId: 'F-ISO10625' },
  { tamanho: '02', vazao3BarLMin: 0.8, corPt: 'amarelo', corEn: 'yellow', ral: '1018-P', colorHex: '#EAB308', textDark: true, fonteId: 'F-ISO10625' },
  { tamanho: '025', vazao3BarLMin: 1.0, corPt: 'violeta (lilás)', corEn: 'violet (lilac)', ral: '4008-P', colorHex: '#7E22CE', fonteId: 'F-ISO10625' },
  { tamanho: '03', vazao3BarLMin: 1.2, corPt: 'azul', corEn: 'blue', ral: '5010-P', colorHex: '#2563EB', fonteId: 'F-ISO10625' },
  { tamanho: '035', vazao3BarLMin: 1.4, corPt: 'vermelho-púrpura (vinho)', corEn: 'purple-red (wine)', ral: '3004-P', colorHex: '#7F1D1D', fonteId: 'F-ISO10625' },
  { tamanho: '04', vazao3BarLMin: 1.6, corPt: 'vermelho', corEn: 'red', ral: '3000-P', colorHex: '#DC2626', fonteId: 'F-ISO10625' },
  { tamanho: '05', vazao3BarLMin: 2.0, corPt: 'marrom', corEn: 'brown', ral: '8011-P', colorHex: '#78350F', fonteId: 'F-ISO10625' },
  { tamanho: '06', vazao3BarLMin: 2.4, corPt: 'cinza', corEn: 'gray', ral: '7004-P', colorHex: '#6B7280', fonteId: 'F-ISO10625' },
  { tamanho: '08', vazao3BarLMin: 3.2, corPt: 'branco', corEn: 'white', ral: '9016-P', colorHex: '#FFFFFF', textDark: true, fonteId: 'F-ISO10625' },
  { tamanho: '10', vazao3BarLMin: 4.0, corPt: 'azul-claro', corEn: 'light blue', ral: '5012-P', colorHex: '#38BDF8', textDark: true, fonteId: 'F-ISO10625' },
  { tamanho: '12', vazao3BarLMin: 4.8, corPt: 'vermelho-framboesa', corEn: 'raspberry red', ral: '3027-P', colorHex: '#BE123C', fonteId: 'F-ISO10625' },
  { tamanho: '14', vazao3BarLMin: 5.6, corPt: 'amarelo-oliva', corEn: 'olive yellow', ral: '1020-P', colorHex: '#9A8B3A', fonteId: 'F-ISO10625' },
  { tamanho: '15', vazao3BarLMin: 6.0, corPt: 'verde-amarelado', corEn: 'yellow-green', ral: '6018-P', colorHex: '#65A30D', fonteId: 'F-ISO10625' },
  { tamanho: '16', vazao3BarLMin: 6.4, corPt: 'marrom-alaranjado', corEn: 'orange-brown', ral: '8023-P', colorHex: '#C2591C', fonteId: 'F-ISO10625' },
  { tamanho: '18', vazao3BarLMin: 7.2, corPt: 'azul-turquesa', corEn: 'turquoise blue', ral: '5024-P', colorHex: '#0D9488', fonteId: 'F-ISO10625' },
];

export interface FamiliaBico {
  id: FamiliaBicoId;
  nomePt: string;
  nomeEn: string;
  exemplos: string;
  angulos: string;
  pressaoMinBar: number | null;
  pressaoMaxBar: number | null;
  pressaoMinIndArBar?: number;
  faixaPressaoTextoPt: string;
  faixaPressaoTextoEn: string;
  gotasTipicasPt: string;
  gotasTipicasEn: string;
  usoTipicoPt: string;
  usoTipicoEn: string;
  inducaoAr: boolean;
  tipo: KnowledgeTag;
  fonteId: string;
}

/**
 * Seção 4.2 — 7 famílias iniciais ([PADRÃO DO APP – editável]; classes indicativas).
 */
export const FAMILIAS_BICOS: FamiliaBico[] = [
  {
    id: 'lequeAmpliada',
    nomePt: 'Leque plano faixa ampliada',
    nomeEn: 'Extended-range flat fan',
    exemplos: 'TeeJet XR; Magnojet AD',
    angulos: '80° / 110°',
    pressaoMinBar: 1.0,
    pressaoMaxBar: 4.0,
    faixaPressaoTextoPt: '1,0-4,0 bar (TeeJet XR; Magnojet AD 1,03-4,14 bar)',
    faixaPressaoTextoEn: '1.0-4.0 bar (TeeJet XR; Magnojet AD 1.03-4.14 bar)',
    gotasTipicasPt: 'F-M (Magnojet AD: fina a grossa conforme vazão/pressão)',
    gotasTipicasEn: 'F-M (Magnojet AD: fine to coarse by size/pressure)',
    usoTipicoPt: 'Fungicidas, inseticidas, herbicidas de contato',
    usoTipicoEn: 'Fungicides, insecticides, contact herbicides',
    inducaoAr: false,
    tipo: 'padraoApp',
    fonteId: 'F-TJ245',
  },
  {
    id: 'lequePreOrificio',
    nomePt: 'Leque plano grande ângulo / pré-orifício',
    nomeEn: 'Wide-angle / pre-orifice flat fan',
    exemplos: 'Turbo TeeJet TT',
    angulos: '110°',
    pressaoMinBar: 1.0,
    pressaoMaxBar: 6.0,
    faixaPressaoTextoPt: '1,0-6,0 bar',
    faixaPressaoTextoEn: '1.0-6.0 bar',
    gotasTipicasPt: 'M a C (confirmar no catálogo)',
    gotasTipicasEn: 'M to C (confirm in catalog)',
    usoTipicoPt: 'Herbicidas, redução de deriva',
    usoTipicoEn: 'Herbicides, drift reduction',
    inducaoAr: false,
    tipo: 'padraoApp',
    fonteId: 'F-TJ245',
  },
  {
    id: 'lequeInducaoAr',
    nomePt: 'Leque plano com indução de ar',
    nomeEn: 'Air-induction flat fan',
    exemplos: 'AIXR (1-6 bar, faixa citada 3-4); TTI (1-7 bar); Magnojet AD-IA / MUG / ST-IA',
    angulos: '110° / 140°',
    pressaoMinBar: 1.0,
    pressaoMaxBar: 7.0,
    pressaoMinIndArBar: 2.0,
    faixaPressaoTextoPt: '1,0-7,0 bar (mín. padrão app: 2,0 bar: NDSU ≥ 30 psi ≈ 2,07 bar)',
    faixaPressaoTextoEn: '1.0-7.0 bar (app min: 2.0 bar: NDSU ≥ 30 psi ≈ 2.07 bar)',
    gotasTipicasPt: 'C a UC (MUG: UC)',
    gotasTipicasEn: 'C to UC (MUG: UC)',
    usoTipicoPt: 'Herbicidas sistêmicos, condições de maior risco de deriva',
    usoTipicoEn: 'Systemic herbicides, higher drift-risk conditions',
    inducaoAr: true,
    tipo: 'padraoApp',
    fonteId: 'F-NDSU',
  },
  {
    id: 'duploLeque',
    nomePt: 'Duplo leque',
    nomeEn: 'Twin flat fan',
    exemplos: 'TTJ60 (1,5-6 bar); TTI60 (1,5-7 bar, rec. 2,5-6); Magnojet AD-IA/D (2,07-7,58 bar)',
    angulos: '2 × 110°',
    pressaoMinBar: 1.5,
    pressaoMaxBar: 7.0,
    faixaPressaoTextoPt: '1,5-7,0 bar conforme modelo',
    faixaPressaoTextoEn: '1.5-7.0 bar depending on model',
    gotasTipicasPt: 'M a UC conforme modelo',
    gotasTipicasEn: 'M to UC depending on model',
    usoTipicoPt: 'Penetração em dossel, alvos verticais',
    usoTipicoEn: 'Canopy penetration, vertical targets',
    inducaoAr: false,
    tipo: 'padraoApp',
    fonteId: 'F-MAGNO',
  },
  {
    id: 'coneVazio',
    nomePt: 'Cone vazio',
    nomeEn: 'Hollow cone',
    exemplos: 'TeeJet TXA ConeJet',
    angulos: '80° / 90°',
    pressaoMinBar: 2.0,
    pressaoMaxBar: 20.0,
    faixaPressaoTextoPt: '2,0-20,0 bar (30-300 psi); uso em alta pressão (≥ 3 bar)',
    faixaPressaoTextoEn: '2.0-20.0 bar (30-300 psi); high-pressure operation (≥ 3 bar)',
    gotasTipicasPt: 'Preencher pelo catálogo do fabricante',
    gotasTipicasEn: 'Fill in from manufacturer catalog',
    usoTipicoPt: 'Inseticidas/fungicidas em alta pressão (≥ 3 bar)',
    usoTipicoEn: 'Insecticides/fungicides at high pressure (≥ 3 bar)',
    inducaoAr: false,
    tipo: 'padraoApp',
    fonteId: 'F-TJ245',
  },
  {
    id: 'coneCheio',
    nomePt: 'Cone cheio',
    nomeEn: 'Full cone',
    exemplos: 'Cadastro do usuário',
    angulos: '-',
    pressaoMinBar: null,
    pressaoMaxBar: null,
    faixaPressaoTextoPt: 'Sem valores embutidos (nenhuma fonte primária consultada); o usuário cadastra',
    faixaPressaoTextoEn: 'No built-in values (no primary source consulted); user registers tip',
    gotasTipicasPt: 'Cadastrar pelo catálogo',
    gotasTipicasEn: 'Register from catalog',
    usoTipicoPt: 'Definido pelo usuário',
    usoTipicoEn: 'User-defined',
    inducaoAr: false,
    tipo: 'padraoApp',
    fonteId: 'F-TJ245',
  },
  {
    id: 'centrifugoDrone',
    nomePt: 'Centrífugo / rotativo (drone)',
    nomeEn: 'Centrifugal / rotary (drone)',
    exemplos: 'DJI Agras T50 LX8060SZ',
    angulos: 'Rotativo',
    pressaoMinBar: null,
    pressaoMaxBar: null,
    faixaPressaoTextoPt: 'Sem pressão hidráulica (vazão por bomba: 0-12 L/min cada; 16 L/min [2] / 24 L/min [4])',
    faixaPressaoTextoEn: 'Non-hydraulic (pump flow 0-12 L/min each; 16 L/min [2] / 24 L/min [4])',
    gotasTipicasPt: '50-500 µm ajustáveis',
    gotasTipicasEn: '50-500 µm adjustable',
    usoTipicoPt: 'Aplicação com drone (faixa 4-11 m a 3 m sobre a cultura)',
    usoTipicoEn: 'Drone spraying (4-11 m swath at 3 m above crop)',
    inducaoAr: false,
    tipo: 'fonte',
    fonteId: 'F-DJI',
  },
];

export interface ClasseGotaInfo {
  code: ClasseGotaCode;
  nomePt: string;
  nomeEn: string;
  corPt: string;
  corEn: string;
  hex: string;
  textDark?: boolean;
  dv05UmRef: string;
  fonteId: string;
}

/**
 * Seção 4.3 — ASABE S572.3 / ISO 25358 + limites aproximados NDSU AE1246.
 */
export const CLASSES_GOTA: ClasseGotaInfo[] = [
  { code: 'XF', nomePt: 'Extremamente Fina', nomeEn: 'Extremely Fine', corPt: 'Roxo', corEn: 'Purple', hex: '#7E22CE', dv05UmRef: '≤ 99 µm', fonteId: 'F-NDSU' },
  { code: 'VF', nomePt: 'Muito Fina', nomeEn: 'Very Fine', corPt: 'Vermelho', corEn: 'Red', hex: '#DC2626', dv05UmRef: '≥ 100 µm', fonteId: 'F-NDSU' },
  { code: 'F', nomePt: 'Fina', nomeEn: 'Fine', corPt: 'Laranja', corEn: 'Orange', hex: '#F97316', dv05UmRef: '≥ 150 µm', fonteId: 'F-NDSU' },
  { code: 'M', nomePt: 'Média', nomeEn: 'Medium', corPt: 'Amarelo', corEn: 'Yellow', hex: '#EAB308', textDark: true, dv05UmRef: '≥ 195 µm', fonteId: 'F-NDSU' },
  { code: 'C', nomePt: 'Grossa', nomeEn: 'Coarse', corPt: 'Verde', corEn: 'Green', hex: '#16A34A', dv05UmRef: '≥ 270 µm', fonteId: 'F-NDSU' },
  { code: 'VC', nomePt: 'Muito Grossa', nomeEn: 'Very Coarse', corPt: 'Azul', corEn: 'Blue', hex: '#2563EB', dv05UmRef: '≥ 350 µm', fonteId: 'F-NDSU' },
  { code: 'XC', nomePt: 'Extremamente Grossa', nomeEn: 'Extremely Coarse', corPt: 'Branco', corEn: 'White', hex: '#FFFFFF', textDark: true, dv05UmRef: '≥ 485 µm', fonteId: 'F-NDSU' },
  { code: 'UC', nomePt: 'Ultra Grossa', nomeEn: 'Ultra Coarse', corPt: 'Preto', corEn: 'Black', hex: '#18181B', dv05UmRef: '≥ 665 µm', fonteId: 'F-NDSU' },
];

export interface BicoPressaoClasse {
  P: number;
  classe: ClasseGotaCode;
}

export type OrigemCatalogo = 'iso-generico' | 'fabricante' | 'usuario';

export interface PontoTabelaPressao {
  P: number; // bar
  qLMin?: number;
  classe?: ClasseGotaCode;
  dv01Um?: number;
  dv05Um?: number;
  dv09Um?: number;
  pctMenor100Um?: number;
  pctMenor141Um?: number;
  pctMenor200Um?: number;
  pctMenor600Um?: number;
}

export interface FonteCatalogo {
  documento: string;
  pagina?: string;
  url?: string;
  dataDocumento?: string;
  dataColeta?: string;
  licenca?: string;
  conferidoPor?: string;
  confianca?: 'alta' | 'media' | 'baixa';
}

export interface BicoCatalogo {
  id: string;
  fabricante: string;
  modelo: string;
  tipo: FamiliaBicoId;
  angulo: number;
  tamanhoIso: string;
  corIsoHex: string;
  corIsoTextDark?: boolean;
  qRef: number; // L/min
  PRef: number; // bar
  Pmin: number; // bar
  Pmax: number; // bar
  inducaoAr: boolean;
  classes?: BicoPressaoClasse[];
  observacoes?: string;
  fonteId: string;
  custom?: boolean;
  origem?: OrigemCatalogo;
  serie?: string;
  material?: string;
  pressaoMinInducaoArBar?: number;
  tabelaPressao?: PontoTabelaPressao[];
  alturaBarraMinM?: number;
  alturaBarraMaxM?: number;
  espacamentoRecomendadoM?: number;
  pwmCompativel?: boolean;
  pwmDutyMinPct?: number;
  pwmDutyMaxPct?: number;
  pwmFrequenciaHz?: number;
  filtroMalha?: string;
  compatibilidade?: string;
  fonteDetalhe?: FonteCatalogo;
  catalogoVersao?: string;
}

/**
 * Catálogo inicial derivando tamanhos ISO 10625:2018 (01 a 08) nas famílias principais
 * para o algoritmo de filtragem/recomendação (Seção 4.5).
 * Classes por pressão não são inventadas — usuário ou catálogo preenche.
 */
const CORE_ISO_SIZES = ['01', '015', '02', '025', '03', '035', '04', '05', '06', '08'];

export const CATALOGO_BICOS_PADRAO: BicoCatalogo[] = (() => {
  const list: BicoCatalogo[] = [];
  const isoByCode = Object.fromEntries(ISO_10625.map((i) => [i.tamanho, i]));

  for (const sz of CORE_ISO_SIZES) {
    const iso = isoByCode[sz];
    if (!iso) continue;
    list.push({
      id: `iso-xr-${sz}`,
      fabricante: 'ISO / Referência XR-AD',
      modelo: `Leque Ampliada 110-${sz}`,
      tipo: 'lequeAmpliada',
      angulo: 110,
      tamanhoIso: sz,
      corIsoHex: iso.colorHex,
      corIsoTextDark: iso.textDark,
      qRef: iso.vazao3BarLMin,
      PRef: 3.0,
      Pmin: 1.0,
      Pmax: 4.0,
      inducaoAr: false,
      observacoes: 'Tabela ISO 10625:2018; conferir classe de gota no catálogo.',
      fonteId: 'F-ISO10625',
      origem: 'iso-generico',
    });
    list.push({
      id: `iso-tt-${sz}`,
      fabricante: 'ISO / Referência Pré-Orifício',
      modelo: `Grande Ângulo 110-${sz}`,
      tipo: 'lequePreOrificio',
      angulo: 110,
      tamanhoIso: sz,
      corIsoHex: iso.colorHex,
      corIsoTextDark: iso.textDark,
      qRef: iso.vazao3BarLMin,
      PRef: 3.0,
      Pmin: 1.0,
      Pmax: 6.0,
      inducaoAr: false,
      observacoes: 'Tabela ISO 10625:2018; conferir classe de gota no catálogo.',
      fonteId: 'F-TJ245',
      origem: 'iso-generico',
    });
    list.push({
      id: `iso-ia-${sz}`,
      fabricante: 'ISO / Referência Indução Ar',
      modelo: `Indução de Ar 110-${sz}`,
      tipo: 'lequeInducaoAr',
      angulo: 110,
      tamanhoIso: sz,
      corIsoHex: iso.colorHex,
      corIsoTextDark: iso.textDark,
      qRef: iso.vazao3BarLMin,
      PRef: 3.0,
      Pmin: 1.0,
      Pmax: 7.0,
      inducaoAr: true,
      observacoes: 'Pressão mínima de trabalho 2,0 bar (editável: NDSU).',
      fonteId: 'F-NDSU',
      origem: 'iso-generico',
    });
    list.push({
      id: `iso-dl-${sz}`,
      fabricante: 'ISO / Referência Duplo Leque',
      modelo: `Duplo Leque 2×110-${sz}`,
      tipo: 'duploLeque',
      angulo: 110,
      tamanhoIso: sz,
      corIsoHex: iso.colorHex,
      corIsoTextDark: iso.textDark,
      qRef: iso.vazao3BarLMin,
      PRef: 3.0,
      Pmin: 1.5,
      Pmax: 7.0,
      inducaoAr: false,
      observacoes: 'Conferir tabela de pressão e classe no catálogo.',
      fonteId: 'F-MAGNO',
      origem: 'iso-generico',
    });
  }
  return list;
})();
