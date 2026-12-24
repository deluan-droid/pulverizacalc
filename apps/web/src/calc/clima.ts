import { atmosphericPressure_kPa, deltaTemperature_C, wetBulbPsychrometric_C } from 'pulverizacalc-core';
import { decimaisPt } from '../utils/formatting';
import { DEFAULT_LIMIARES, type LimiaresMap } from '../data/limiares';
import type { Alerta, DirecaoVento, NivelSemaforo, PeriodoDia } from '../types/calculator';
import { limitesExcedidos, type LimitesBula } from './registroOperacao';

/**
 * A faixa amarela estendida do bico com indução de ar só vale sobre o vento máximo padrão do app.
 * Se o usuário trocou esse valor, ele é o limite e não é afrouxado.
 */
export const valeFaixaInducao = (bicoIndAr: boolean, L: LimiaresMap): boolean =>
  bicoIndAr &&
  L.climaVentoMaxBulaKmH.valor === DEFAULT_LIMIARES.climaVentoMaxBulaKmH.valor &&
  L.climaVentoIndArMaxKmH.valor > L.climaVentoMaxBulaKmH.valor;

/** Acima do limite da bula é sempre vermelho; se o app já dava vermelho, mantém o motivo e acrescenta o da bula. */
function comBula(a: Alerta, excedido: boolean, codigo: string, pt: string, en: string): Alerta {
  if (!excedido) return a;
  if (a.nivel === 'vermelho') return { ...a, texto: `${a.texto} ${decimaisPt(pt)}`, textoEn: `${a.textoEn} ${en}` };
  // sem fonte técnica: o limite vem da bula que o usuário digitou
  return { nivel: 'vermelho', codigo, texto: decimaisPt(pt), textoEn: en, fonteId: '' };
}

function worstLevel(levels: NivelSemaforo[]): NivelSemaforo {
  if (levels.includes('vermelho')) return 'vermelho';
  if (levels.includes('amarelo')) return 'amarelo';
  return 'verde';
}

export interface ClimaInputParams {
  temperaturaC: number;
  umidadePct: number;
  ventoKmh: number;
  rajadaKmh?: number | null;
  direcaoVento?: DirecaoVento;
  ventoEmDirecaoAreaSensivel: boolean;
  ceuLimpo: boolean;
  periodo: PeriodoDia;
  chuvaPrevistaEmHoras?: number | null;
  intervaloSemChuvaBula?: number | null;
  /** Limites que o usuário copiou da bula; ausente = não informado. */
  limitesBula?: LimitesBula;
  bicoIndAr: boolean;
  altitudeM: number;
}

export interface ClimaResultadoPuro {
  pressureKpa: number;
  wetBulbTemp: number;
  deltaT: number;
  overallLevel: NivelSemaforo;
  deltaTInBand: boolean;
  humidityInBand: boolean;
  windInBand: boolean;
  reasons: string[];
  parametros: {
    vento: Alerta;
    temperatura: Alerta;
    umidade: Alerta;
    deltaT: Alerta;
    inversao: Alerta | null;
    areaSensivel: Alerta | null;
    chuva: Alerta | null;
  };
}

/**
 * Seção 8 — Avaliação climática com limiares editáveis (nunca autorização para aplicar).
 */
export function avaliarClima(
  params: ClimaInputParams,
  limiares: LimiaresMap
): ClimaResultadoPuro {
  const {
    temperaturaC: T,
    umidadePct: RH,
    ventoKmh: wind,
    ventoEmDirecaoAreaSensivel,
    ceuLimpo,
    periodo,
    chuvaPrevistaEmHoras,
    intervaloSemChuvaBula,
    limitesBula = {},
    bicoIndAr,
    altitudeM,
  } = params;

  // Método único: psicrometria FAO-56 com pressão pela altitude (motor, packages/core).
  const pressureKpa = atmosphericPressure_kPa(altitudeM);
  const wetBulbTemp = wetBulbPsychrometric_C(T, RH, altitudeM);
  const deltaT = deltaTemperature_C(T, wetBulbTemp);

  // Vento (Seção 8)
  const vInv = limiares.climaVentoInversaoKmH.valor;
  const vMin = limiares.climaVentoMinKmH.valor;
  const vIdealMax = limiares.climaVentoIdealMaxKmH.valor;
  const vMaxBula = limiares.climaVentoMaxBulaKmH.valor;
  const vIndArMax = limiares.climaVentoIndArMaxKmH.valor;
  const inducao = valeFaixaInducao(bicoIndAr, limiares);
  const vTeto = inducao ? vIndArMax : vMaxBula;

  let ventoAlerta: Alerta;
  if (wind < vInv) {
    ventoAlerta = {
      nivel: 'vermelho',
      codigo: 'R12-V-LOW',
      texto: decimaisPt(`Vento abaixo de ${vInv.toFixed(1)} km/h (ar parado: risco de inversão térmica).`),
      textoEn: `Wind below ${vInv.toFixed(1)} km/h (calm air: thermal inversion risk).`,
      fonteId: 'F-GRDC',
    };
  } else if (wind >= vMin && wind <= vIdealMax) {
    ventoAlerta = {
      nivel: 'verde',
      codigo: 'R12-V-OK',
      texto: decimaisPt(`Vento dentro dos limites informados (${vMin.toFixed(1)}-${vIdealMax.toFixed(1)} km/h).`),
      textoEn: `Wind within the limits entered (${vMin.toFixed(1)}-${vIdealMax.toFixed(1)} km/h).`,
      fonteId: 'F-EMB477',
    };
  } else if (wind < vMin || wind <= vMaxBula) {
    ventoAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-V-WARN',
      texto: decimaisPt(`Vento em faixa intermediária (${vInv.toFixed(1)}-${vMaxBula.toFixed(1)} km/h: verificar bula).`),
      textoEn: `Wind in intermediate band (${vInv.toFixed(1)}-${vMaxBula.toFixed(1)} km/h: check product label).`,
      fonteId: 'F-EMB78',
    };
  } else if (inducao && wind <= vIndArMax) {
    ventoAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-V-AI',
      texto: decimaisPt(`Vento entre ${vMaxBula.toFixed(1)} e ${vIndArMax.toFixed(1)} km/h com bico de indução de ar (GRDC cita 11-14 km/h com pontas de baixa deriva; confirmar na bula).`),
      textoEn: `Wind between ${vMaxBula.toFixed(1)} and ${vIndArMax.toFixed(1)} km/h with air-induction nozzle (GRDC cites 11-14 km/h with low-drift tips; confirm on the label).`,
      fonteId: 'F-GRDC',
    };
  } else {
    ventoAlerta = {
      nivel: 'vermelho',
      codigo: 'R12-V-HIGH',
      texto: decimaisPt(`Vento acima do limite de referência (${vTeto.toFixed(1)} km/h): alto risco de deriva.`),
      textoEn: `Wind above reference limit (${vTeto.toFixed(1)} km/h): high drift risk.`,
      fonteId: 'F-EMB78',
    };
  }

  // Temperatura (Seção 8)
  const tMin = limiares.climaTempMinC.valor;
  const tMax = limiares.climaTempMaxC.valor;
  let tempAlerta: Alerta;
  if (T > tMax) {
    tempAlerta = {
      nivel: 'vermelho',
      codigo: 'R12-T-HIGH',
      texto: decimaisPt(`Temperatura acima de ${tMax.toFixed(0)} °C (risco de evaporação e fitotoxicidade).`),
      textoEn: `Temperature above ${tMax.toFixed(0)} °C (evaporation and phytotoxicity risk).`,
      fonteId: 'F-EMB477',
    };
  } else if (T < tMin) {
    tempAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-T-LOW',
      texto: decimaisPt(`Temperatura abaixo de ${tMin.toFixed(0)} °C (absorção pode ser prejudicada, Embrapa).`),
      textoEn: `Temperature below ${tMin.toFixed(0)} °C (uptake may be impaired, Embrapa).`,
      fonteId: 'F-EMBAMEIXA',
    };
  } else {
    tempAlerta = {
      nivel: 'verde',
      codigo: 'R12-T-OK',
      texto: decimaisPt(`Temperatura dentro dos limites informados (${tMin.toFixed(0)}-${tMax.toFixed(0)} °C).`),
      textoEn: `Temperature within the limits entered (${tMin.toFixed(0)}-${tMax.toFixed(0)} °C).`,
      fonteId: 'F-EMB477',
    };
  }

  // Umidade Relativa (Seção 8)
  const urIdeal = limiares.climaUrIdealMinPct.valor;
  const urMin = limiares.climaUrMinPct.valor;
  let urAlerta: Alerta;
  if (RH >= urIdeal) {
    urAlerta = {
      nivel: 'verde',
      codigo: 'R12-UR-OK',
      texto: decimaisPt(`Umidade relativa dentro do limite informado (≥ ${urIdeal.toFixed(0)}%).`),
      textoEn: `Relative humidity within the limit entered (≥ ${urIdeal.toFixed(0)}%).`,
      fonteId: 'F-EMB477',
    };
  } else if (RH >= urMin) {
    urAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-UR-WARN',
      texto: decimaisPt(`Umidade relativa entre ${urMin.toFixed(0)}% e ${urIdeal.toFixed(0)}% (atenção à evaporação de gotas finas).`),
      textoEn: `Relative humidity between ${urMin.toFixed(0)}% and ${urIdeal.toFixed(0)}% (watch fine droplet evaporation).`,
      fonteId: 'F-EMB78',
    };
  } else {
    urAlerta = {
      nivel: 'vermelho',
      codigo: 'R12-UR-LOW',
      texto: decimaisPt(`Umidade relativa < ${urMin.toFixed(0)}% (alta perda por evaporação).`),
      textoEn: `Relative humidity < ${urMin.toFixed(0)}% (high evaporation loss).`,
      fonteId: 'F-EMB78',
    };
  }

  // Delta T (Seção 8 — GRDC)
  const dtMin = limiares.climaDeltaTMinC.valor;
  const dtIdealMax = limiares.climaDeltaTIdealMaxC.valor;
  const dtLimMax = limiares.climaDeltaTLimiteMaxC.valor;
  let dtAlerta: Alerta;
  if (deltaT >= dtMin && deltaT <= dtIdealMax) {
    dtAlerta = {
      nivel: 'verde',
      codigo: 'R12-DT-OK',
      texto: decimaisPt(`Delta T dentro dos limites informados (${dtMin.toFixed(1)}-${dtIdealMax.toFixed(1)} °C).`),
      textoEn: `Delta T within the limits entered (${dtMin.toFixed(1)}-${dtIdealMax.toFixed(1)} °C).`,
      fonteId: 'F-GRDC',
    };
  } else if (deltaT > dtLimMax) {
    dtAlerta = {
      nivel: 'vermelho',
      codigo: 'R12-DT-HIGH',
      texto: decimaisPt(`Delta T > ${dtLimMax.toFixed(1)} °C (evaporação muito rápida de gotas, GRDC).`),
      textoEn: `Delta T > ${dtLimMax.toFixed(1)} °C (rapid droplet evaporation, GRDC).`,
      fonteId: 'F-GRDC',
    };
  } else if (deltaT < dtMin) {
    dtAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-DT-LOW',
      texto: decimaisPt(`Delta T < ${dtMin.toFixed(1)} °C (baixa evaporação; avaliar risco de inversão térmica/orvalho).`),
      textoEn: `Delta T < ${dtMin.toFixed(1)} °C (low evaporation; check inversion/dew risk).`,
      fonteId: 'F-GRDC',
    };
  } else {
    dtAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-DT-MOD',
      texto: decimaisPt(`Delta T entre ${dtIdealMax.toFixed(1)} e ${dtLimMax.toFixed(1)} °C (faixa marginal: atenção à evaporação).`),
      textoEn: `Delta T between ${dtIdealMax.toFixed(1)} and ${dtLimMax.toFixed(1)} °C (marginal: monitor evaporation).`,
      fonteId: 'F-GRDC',
    };
  }

  // Inversão térmica (heurística Seção 8)
  const isInversionPeriod =
    periodo === 'madrugada' || periodo === 'manha' || periodo === 'noite';
  const inversaoAlerta: Alerta | null =
    wind < vInv && isInversionPeriod && ceuLimpo
      ? {
          nivel: 'vermelho',
          codigo: 'R12-INV',
          texto: 'Provável inversão térmica, não pulverize sob inversão (GRDC).',
          textoEn: 'Probable thermal inversion, do not spray under inversion (GRDC).',
          fonteId: 'F-GRDC',
        }
      : null;

  // Vento em direção a área sensível
  const areaSensivelAlerta: Alerta | null = ventoEmDirecaoAreaSensivel
    ? {
        nivel: 'vermelho',
        codigo: 'R12-SENS',
        texto: 'Vento soprando em direção a área sensível (cultura vizinha, moradia ou manancial).',
        textoEn: 'Wind blowing toward a sensitive area (neighboring crop, dwellings, or water body).',
        fonteId: 'F-GRDC',
      }
    : null;

  // Chuva prevista < intervalo sem chuva da bula
  const chuvaAlerta: Alerta | null =
    chuvaPrevistaEmHoras !== null &&
    chuvaPrevistaEmHoras !== undefined &&
    intervaloSemChuvaBula !== null &&
    intervaloSemChuvaBula !== undefined &&
    chuvaPrevistaEmHoras < intervaloSemChuvaBula
      ? {
          nivel: 'vermelho',
          codigo: 'R12-RAIN',
          texto: 'Chuva prevista antes do intervalo indicado na bula.',
          textoEn: 'Rain forecast before the label rainfast interval.',
          fonteId: 'F-EMB477',
        }
      : null;

  // Limite mais restritivo manda: os limites da bula entram por cima dos limiares.
  const b = limitesBula;
  const exc = limitesExcedidos({ ventoKmh: wind, temperaturaC: T, umidadePct: RH, deltaT }, b);
  ventoAlerta = comBula(ventoAlerta, exc.includes('ventoKmh'), 'R12-V-BULA',
    `Vento acima do limite da bula informado por você (${b.ventoMaxKmh} km/h).`, `Wind above the label limit you entered (${b.ventoMaxKmh} km/h).`);
  tempAlerta = comBula(tempAlerta, exc.includes('temperaturaC'), 'R12-T-BULA',
    `Temperatura acima do limite da bula informado por você (${b.temperaturaMaxC} °C).`, `Temperature above the label limit you entered (${b.temperaturaMaxC} °C).`);
  urAlerta = comBula(urAlerta, exc.includes('umidadePct'), 'R12-UR-BULA',
    `Umidade abaixo do mínimo da bula informado por você (${b.umidadeMinPct}%).`, `Humidity below the label minimum you entered (${b.umidadeMinPct}%).`);
  dtAlerta = comBula(dtAlerta, exc.includes('deltaT'), 'R12-DT-BULA',
    `Delta T acima do limite da bula informado por você (${b.deltaTMax} °C).`, `Delta T above the label limit you entered (${b.deltaTMax} °C).`);

  const levels: NivelSemaforo[] = [
    ventoAlerta.nivel,
    tempAlerta.nivel,
    urAlerta.nivel,
    dtAlerta.nivel,
  ];
  if (inversaoAlerta) levels.push(inversaoAlerta.nivel);
  if (areaSensivelAlerta) levels.push(areaSensivelAlerta.nivel);
  if (chuvaAlerta) levels.push(chuvaAlerta.nivel);

  const overallLevel = worstLevel(levels);

  // Compatibilidade com flags de reasons existentes
  const reasons: string[] = [];
  if (deltaT < dtMin) reasons.push('deltaTLow');
  else if (deltaT > dtLimMax) reasons.push('deltaTHighSevere');
  else if (deltaT > dtIdealMax) reasons.push('deltaTHighModerate');

  if (exc.length > 0) reasons.push('labelLimitExceeded');

  if (wind > vTeto) reasons.push('windTooHigh');
  else if (wind > vIdealMax) reasons.push('windModerateHigh');
  else if (wind < vInv) reasons.push('windTooLow');

  if (RH < urMin) reasons.push('humidityVeryLow');
  else if (RH < urIdeal) reasons.push('humidityModerateLow');

  if (reasons.length === 0 && overallLevel === 'verde') {
    reasons.push('allWithinBand');
  }

  return {
    pressureKpa,
    wetBulbTemp,
    deltaT,
    overallLevel,
    deltaTInBand: deltaT >= dtMin && deltaT <= dtIdealMax && !exc.includes('deltaT'),
    humidityInBand: RH >= urIdeal && !exc.includes('umidadePct'),
    windInBand: wind >= vMin && wind <= vTeto && !exc.includes('ventoKmh'),
    reasons,
    parametros: {
      vento: ventoAlerta,
      temperatura: tempAlerta,
      umidade: urAlerta,
      deltaT: dtAlerta,
      inversao: inversaoAlerta,
      areaSensivel: areaSensivelAlerta,
      chuva: chuvaAlerta,
    },
  };
}
