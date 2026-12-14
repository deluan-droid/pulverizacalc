import type { DoseKind } from 'pulverizacalc-core';

export const TIPO_DOSE: Record<DoseKind, { rotulo: string; unidadeDose: string }> = {
  PER_AREA_L_HA: { rotulo: 'Dose por área, líquido (L/ha)', unidadeDose: 'L/ha' },
  PER_AREA_KG_HA: { rotulo: 'Dose por área, sólido (kg/ha)', unidadeDose: 'kg/ha' },
  CONCENTRATION_ML_PER_100L: { rotulo: 'Concentração (mL por 100 L de calda)', unidadeDose: 'mL/100 L' },
  ADJUVANT_PCT_V_V: { rotulo: 'Adjuvante (% v/v)', unidadeDose: '% v/v' },
};

export const TIPOS_DOSE = Object.keys(TIPO_DOSE) as DoseKind[];

export const nomeProduto = (nome: string, k: number): string => nome.trim() || `Produto ${k + 1}`;
