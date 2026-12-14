/**
 * Tradução dos códigos estáveis do motor para PT-BR.
 * O motor só devolve códigos; todo texto de interface nasce aqui.
 * Linguagem: só "dentro/fora dos limites informados"; o texto não autoriza aplicação nem indica produto.
 */
import type { ClimateStatus, Issue, LimitParameter, LimitSource, ToleranceStatus } from 'pulverizacalc-core';
import { fmt } from './numero';

export interface DescritorCampo {
  readonly rotulo: string;
  readonly unidade?: string;
  readonly casas?: number;
}

/** Rótulos dos campos do motor, para mensagens sem campo de tela correspondente. */
const ROTULOS_CORE: Record<string, DescritorCampo> = {
  rate_L_ha: { rotulo: 'Volume de calda (Q)', unidade: 'L/ha' },
  targetRate_L_ha: { rotulo: 'Volume de calda alvo (Q)', unidade: 'L/ha' },
  speed_km_h: { rotulo: 'Velocidade', unidade: 'km/h' },
  spacing_m: { rotulo: 'Espaçamento entre bicos', unidade: 'm', casas: 2 },
  flow_L_min: { rotulo: 'Vazão por ponta', unidade: 'L/min', casas: 3 },
  measuredFlow_L_min: { rotulo: 'Vazão medida por ponta', unidade: 'L/min', casas: 3 },
  nozzleCount: { rotulo: 'Número de bicos', casas: 0 },
  tankCapacity_L: { rotulo: 'Capacidade do tanque', unidade: 'L' },
  fieldCapacity_ha_h: { rotulo: 'Capacidade operacional', unidade: 'ha/h' },
  area_ha: { rotulo: 'Área', unidade: 'ha' },
  workingWidth_m: { rotulo: 'Largura de trabalho', unidade: 'm' },
  efficiency_pct: { rotulo: 'Eficiência de campo', unidade: '%', casas: 2 },
  refillTime_min: { rotulo: 'Tempo de abastecimento', unidade: 'min' },
  workday_h: { rotulo: 'Jornada', unidade: 'h' },
  temp_C: { rotulo: 'Temperatura', unidade: '°C' },
  rh_pct: { rotulo: 'Umidade relativa', unidade: '%' },
  wind_km_h: { rotulo: 'Vento', unidade: 'km/h' },
  altitude_m: { rotulo: 'Altitude', unidade: 'm', casas: 0 },
  dropletDiameter_um: { rotulo: 'Diâmetro de gota', unidade: 'µm', casas: 0 },
  pressure1_bar: { rotulo: 'Pressão atual (P1)', unidade: 'bar' },
  pressure2_bar: { rotulo: 'Pressão nova (P2)', unidade: 'bar' },
  flow1_L_min: { rotulo: 'Vazão atual (q1)', unidade: 'L/min', casas: 3 },
  flow2_L_min: { rotulo: 'Vazão desejada (q2)', unidade: 'L/min', casas: 3 },
  requiredFlow_L_min: { rotulo: 'Vazão requerida', unidade: 'L/min', casas: 3 },
  nominalFlow_L_min: { rotulo: 'Vazão nominal', unidade: 'L/min', casas: 3 },
  'range.min_bar': { rotulo: 'Pressão mínima da faixa', unidade: 'bar' },
  'range.max_bar': { rotulo: 'Pressão máxima da faixa', unidade: 'bar' },
  tolerance_pct: { rotulo: 'Tolerância', unidade: '%' },
  total_h: { rotulo: 'Tempo total', unidade: 'h' },
  passes: { rotulo: 'Passadas do cronômetro' },
  samples: { rotulo: 'Coleta das pontas' },
  products: { rotulo: 'Produtos' },
  limitSets: { rotulo: 'Limites informados' },
  efficiencyIncludesRefill: { rotulo: 'Eficiência inclui abastecimento?' },
};

export function descritorCore(field: string | undefined): DescritorCampo {
  if (field === undefined) return { rotulo: 'Valor' };
  const direto = ROTULOS_CORE[field];
  if (direto) return direto;
  const passada = /^passes\[(\d+)\]\.(distance_m|time_s)$/.exec(field);
  if (passada) {
    const n = Number(passada[1]) + 1;
    return passada[2] === 'time_s' ? { rotulo: `Tempo da passada ${n}`, unidade: 's', casas: 1 } : { rotulo: `Distância da passada ${n}`, unidade: 'm', casas: 1 };
  }
  const amostra = /^samples\[(\d+)\]\.(volume_mL|time_s)$/.exec(field);
  if (amostra) {
    const n = Number(amostra[1]) + 1;
    return amostra[2] === 'time_s' ? { rotulo: 'Tempo de coleta', unidade: 's', casas: 1 } : { rotulo: `Volume da ponta ${n}`, unidade: 'mL', casas: 0 };
  }
  const produto = /^products\[(\d+)\](\.dose)?$/.exec(field);
  if (produto) return { rotulo: `Dose do produto ${Number(produto[1]) + 1}` };
  return { rotulo: field };
}

function comUnidade(v: number | undefined, d: DescritorCampo): string {
  if (v === undefined) return '';
  const casas = d.casas ?? 2;
  return d.unidade ? `${fmt(v, casas)} ${d.unidade}` : fmt(v, casas);
}

function faixa(i: Issue, d: DescritorCampo): string {
  if (i.min !== undefined && i.max !== undefined) return ` (faixa aceita: ${comUnidade(i.min, d)} a ${comUnidade(i.max, d)})`;
  if (i.min !== undefined) return ` (mínimo: ${comUnidade(i.min, d)})`;
  if (i.max !== undefined) return ` (máximo: ${comUnidade(i.max, d)})`;
  return '';
}

/** Texto PT-BR de um erro ou aviso do motor. `campo` vem da tela; sem ele usa o rótulo do motor. */
export function textoIssue(i: Issue, campo?: DescritorCampo): string {
  const d = campo ?? descritorCore(i.field);
  const r = d.rotulo;
  switch (i.code) {
    case 'E_NOT_A_NUMBER':
      return `${r}: informe um número.`;
    case 'E_NOT_FINITE':
      return `${r}: valor não finito. Informe um número válido.`;
    case 'E_NOT_POSITIVE':
      return `${r}: precisa ser maior que zero.`;
    case 'E_NEGATIVE':
      return `${r}: não pode ser negativo.`;
    case 'E_NOT_INTEGER':
      return `${r}: precisa ser um número inteiro.`;
    case 'E_OUT_OF_RANGE': {
      const base = `${r}: ${comUnidade(i.value, d)} está fora do aceito${faixa(i, d)}.`;
      if (i.hint === 'POSSIBLE_CM_INPUT') return `${base} Parece valor em centímetros: este campo é em metros (ex.: 0,50 para 50 cm).`;
      if (i.hint === 'POSSIBLE_FRACTION_INPUT')
        return `${base} Parece fração: este campo é em porcentagem (digite 70 para 70%). O valor não é convertido automaticamente.`;
      return base;
    }
    case 'E_EMPTY_LIST':
      return `${r}: informe ao menos um item.`;
    case 'E_ALL_NOZZLES_CLOGGED':
      return 'Todas as pontas ficaram marcadas como entupidas (vazão zero ou abaixo de 50% da mediana). Confira a coleta.';
    case 'E_UNKNOWN_ISO_CODE':
      return 'Código ISO não reconhecido.';
    case 'E_INVALID_PRESSURE_RANGE':
      return 'Faixa de pressão inválida: a mínima precisa ser menor que a máxima.';
    case 'E_PRODUCTS_EXCEED_LOAD':
      return 'O volume dos produtos líquidos passa da capacidade do tanque. Confira doses, unidades e tanque.';
    case 'E_DUPLICATE_PRODUCT_ID':
      return 'Há produtos com a mesma identificação. Use nomes diferentes.';
    case 'E_UNKNOWN_DOSE_KIND':
      return 'Tipo de dose não reconhecido.';
    case 'E_NO_LIMITS_INFORMED':
      return 'Nenhum limite informado. Preencha os limites da bula ou do receituário, ou inclua o padrão provisório do app.';
    case 'E_REQUIRED_FLAG':
      return 'Informe se a eficiência de campo já inclui o tempo de abastecimento.';

    case 'W_OUTSIDE_TYPICAL_RANGE':
      return `${r} de ${comUnidade(i.value, d)} está fora da faixa usual${faixa(i, d)}. Confira o valor.`;
    case 'W_RESULT_OUT_OF_RANGE':
      return `Resultado de ${r.toLowerCase()} (${comUnidade(i.value, d)}) fora da faixa usual${faixa(i, d)}.`;
    case 'W_PASSES_DIVERGE':
      return `As passadas do cronômetro diferem ${fmt(i.value, 1)}% entre si (referência provisória: até ${fmt(i.max, 0)}%). Repita a medição.`;
    case 'W_SHORT_TIMING':
      return `${r} menor que ${fmt(i.min, 0)} s: o erro de cronometragem pesa mais. Use percurso maior.`;
    case 'W_SINGLE_PASS':
      return 'Só uma passada cronometrada. Faça ao menos três e use a média.';
    case 'W_TOO_FEW_SAMPLES_FOR_CV':
      return 'Menos de duas pontas válidas: o CV não pode ser calculado.';
    case 'W_DELTA_P_GT_20PCT':
      return `A pressão muda ${fmt(i.value, 1, { sinal: true })}% (mais que ±20%). Isso altera o tamanho de gota; confira a faixa de pressão e a classe de gota no catálogo da ponta.`;
    case 'W_PRESSURE_OUT_OF_INFORMED_RANGE':
      return `Pressão de ${fmt(i.value, 2)} bar fora da faixa informada (${fmt(i.min, 2)} a ${fmt(i.max, 2)} bar).`;
    case 'W_NO_CODE_IN_INFORMED_RANGE':
      return 'Nenhum código ISO fica dentro da faixa de pressão informada; a lista mostra todos para referência.';
    case 'W_SOLID_VOLUME_IGNORED':
      return 'Produto sólido (kg/ha): o volume dele não é descontado da água do tanque.';
    case 'W_ADJUVANT_PCT_HIGH':
      return `Adjuvante acima de ${fmt(i.max, 0)}% v/v. Confira a unidade e a bula do adjuvante.`;
    case 'W_STULL_SEA_LEVEL_ONLY':
      return 'A fórmula de Stull vale só ao nível do mar; serve apenas como conferência.';
    case 'W_PROVISIONAL_DEFAULT_LIMIT_GOVERNS':
      return `O limite que governa ${nomeParametro(i.field)} é o padrão provisório do app (sem fonte confirmada). Prefira os limites da bula e do receituário.`;
    case 'W_INCONSISTENT_LIMITS':
      return `Limites incoerentes: o mínimo (${fmt(i.min, 1)}) ficou maior que o máximo (${fmt(i.max, 1)}). Confira os valores informados.`;
    case 'W_COVERAGE_THEORETICAL_UPPER_BOUND':
      return 'Densidade teórica calculada supondo gotas uniformes e deposição total, sem perdas. No campo, a densidade real no alvo é menor.';
    case 'W_EXCEEDS_ONE_WORKDAY':
      return `O tempo total (${fmt(i.value, 2)} h) passa de uma jornada de ${fmt(i.max, 1)} h.`;
    default:
      return `Ocorrência ${i.code}${i.field ? ` em ${r}` : ''}.`;
  }
}

export const STATUS_TOLERANCIA: Record<ToleranceStatus, string> = {
  WITHIN_TOLERANCE: 'Dentro da tolerância informada',
  OUTSIDE_TOLERANCE: 'Fora da tolerância informada',
};

export const STATUS_CLIMA: Record<ClimateStatus, string> = {
  WITHIN_LIMITS: 'Dentro dos limites informados',
  OUTSIDE_LIMITS: 'Fora dos limites informados',
};

export const FONTE_LIMITE: Record<LimitSource, string> = {
  DEFAULT_PROVISIONAL: 'Padrão provisório do app',
  LABEL: 'Bula',
  PRESCRIPTION: 'Receituário',
  USER: 'Usuário',
};

const PARAMETRO: Record<LimitParameter, { nome: string; unidade: string }> = {
  WIND_MIN_KM_H: { nome: 'vento mínimo', unidade: 'km/h' },
  WIND_MAX_KM_H: { nome: 'vento máximo', unidade: 'km/h' },
  TEMP_MAX_C: { nome: 'temperatura máxima', unidade: '°C' },
  RH_MIN_PCT: { nome: 'umidade relativa mínima', unidade: '%' },
  DELTA_T_MIN_C: { nome: 'ΔT mínimo', unidade: '°C' },
  DELTA_T_MAX_C: { nome: 'ΔT máximo', unidade: '°C' },
};

export function nomeParametro(p: string | undefined): string {
  return p !== undefined && p in PARAMETRO ? PARAMETRO[p as LimitParameter].nome : 'o parâmetro';
}
export function unidadeParametro(p: LimitParameter): string {
  return PARAMETRO[p].unidade;
}

export const FLAG_PONTA: Record<string, string> = {
  NOZZLE_CLOGGED: 'Entupida: excluída da média e do CV',
  NOZZLE_UNIFORMITY_OUTSIDE: 'Uniformidade fora da faixa de referência: inspecionar',
  NOZZLE_WEAR_OUTSIDE: 'Desgaste fora da faixa de referência: inspecionar',
  NOZZLE_REGULATION_OUTSIDE: 'Regulagem fora da faixa de referência: conferir pressão e velocidade',
};

export const HIPOTESE_COBERTURA: Record<string, string> = {
  MONODISPERSE_SINGLE_DIAMETER: 'Todas as gotas com o mesmo diâmetro (gota única).',
  FULL_DEPOSITION: 'Deposição total, sem deriva nem evaporação.',
  FLAT_HORIZONTAL_TARGET: 'Alvo plano e horizontal (não é leitura de papel hidrossensível).',
};
