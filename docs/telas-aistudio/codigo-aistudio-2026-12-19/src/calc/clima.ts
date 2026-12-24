import type { LimiaresMap } from '../data/limiares';
import type { Alerta, DirecaoVento, NivelSemaforo, PeriodoDia } from '../types/calculator';

/**
 * Seção 5 (F17) — Temperatura de bulbo úmido pela fórmula de Stull (2011).
 * Válida para UR 5–99% e T -20 a 50 °C ao nível do mar; atan em radianos.
 */
export function calcBulboUmidoStull(tempC: number, humidityPct: number): number {
  const tw =
    tempC * Math.atan(0.151977 * Math.pow(humidityPct + 8.313659, 0.5)) +
    Math.atan(tempC + humidityPct) -
    Math.atan(humidityPct - 1.676331) +
    0.00391838 *
      Math.pow(humidityPct, 1.5) *
      Math.atan(0.023101 * humidityPct) -
    4.686035;
  return tw;
}

/**
 * Pressão barométrica padrão (kPa) por altitude (m): ISA / WMO.
 */
export function calcPressaoBarometricaKpa(altitudeM: number): number {
  return 101.325 * Math.pow(1 - 2.25577e-5 * altitudeM, 5.25588);
}

/**
 * Pressão de vapor de saturação (kPa) — Alduchov & Eskridge (1996).
 */
export function calcPressaoVaporSaturacaoKpa(tempC: number): number {
  return 0.61094 * Math.exp((17.625 * tempC) / (tempC + 243.04));
}

/**
 * Psicrometria iterativa dependente da pressão barométrica (ajuste por altitude).
 */
export function calcBulboUmidoMagnus(
  tempC: number,
  humidityPct: number,
  pressureKpa: number
): number {
  const esT = calcPressaoVaporSaturacaoKpa(tempC);
  const ea = (humidityPct / 100) * esT;
  const gamma = 0.000662 * pressureKpa;

  let low = -60;
  let high = tempC;
  for (let i = 0; i < 64; i++) {
    const mid = 0.5 * (low + high);
    const fMid =
      calcPressaoVaporSaturacaoKpa(mid) - gamma * (tempC - mid) - ea;
    if (fMid > 0) {
      high = mid;
    } else {
      low = mid;
    }
  }
  return 0.5 * (low + high);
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
  bicoIndAr: boolean;
  altitudeM: number;
}

export interface ClimaResultadoPuro {
  pressureKpa: number;
  stullWetBulbTemp: number;
  stullDeltaT: number;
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
    bicoIndAr,
    altitudeM,
  } = params;

  const pressureKpa = calcPressaoBarometricaKpa(altitudeM);
  const stullWetBulbTemp = calcBulboUmidoStull(T, RH);
  const stullDeltaT = T - stullWetBulbTemp;

  // Ao nível do mar (altitude === 0) usa F17 Stull (2011); com altitude > 0 aplica ajuste barométrico Magnus
  const wetBulbTemp =
    altitudeM > 0
      ? calcBulboUmidoMagnus(T, RH, pressureKpa)
      : stullWetBulbTemp;
  const deltaT = T - wetBulbTemp;

  // Vento (Seção 8)
  const vInv = limiares.climaVentoInversaoKmH.valor;
  const vMin = limiares.climaVentoMinKmH.valor;
  const vIdealMax = limiares.climaVentoIdealMaxKmH.valor;
  const vMaxBula = limiares.climaVentoMaxBulaKmH.valor;
  const vIndArMax = limiares.climaVentoIndArMaxKmH.valor;

  let ventoAlerta: Alerta;
  if (wind < vInv) {
    ventoAlerta = {
      nivel: 'vermelho',
      codigo: 'R12-V-LOW',
      texto: `Vento abaixo de ${vInv.toFixed(1)} km/h (ar parado: risco de inversão térmica).`,
      textoEn: `Wind below ${vInv.toFixed(1)} km/h (calm air: thermal inversion risk).`,
      fonteId: 'F-GRDC',
    };
  } else if (wind >= vMin && wind <= vIdealMax) {
    ventoAlerta = {
      nivel: 'verde',
      codigo: 'R12-V-OK',
      texto: `Vento na faixa de referência (${vMin.toFixed(1)}–${vIdealMax.toFixed(1)} km/h).`,
      textoEn: `Wind within reference band (${vMin.toFixed(1)}–${vIdealMax.toFixed(1)} km/h).`,
      fonteId: 'F-EMB477',
    };
  } else if (wind < vMin || wind <= vMaxBula) {
    ventoAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-V-WARN',
      texto: `Vento em faixa intermediária (3,0–${vMaxBula.toFixed(1)} km/h — verificar bula).`,
      textoEn: `Wind in intermediate band (3.0–${vMaxBula.toFixed(1)} km/h — check product label).`,
      fonteId: 'F-EMB78',
    };
  } else if (bicoIndAr && wind <= vIndArMax) {
    ventoAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-V-AI',
      texto: `Vento entre ${vMaxBula.toFixed(1)} e ${vIndArMax.toFixed(1)} km/h com bico de indução de ar (GRDC: aceitável 11–14 km/h com baixa deriva).`,
      textoEn: `Wind between ${vMaxBula.toFixed(1)} and ${vIndArMax.toFixed(1)} km/h with air-induction nozzle (GRDC: 11–14 km/h acceptable with low-drift tips).`,
      fonteId: 'F-GRDC',
    };
  } else {
    ventoAlerta = {
      nivel: 'vermelho',
      codigo: 'R12-V-HIGH',
      texto: `Vento acima do limite de referência (${bicoIndAr ? vIndArMax.toFixed(1) : vMaxBula.toFixed(1)} km/h): alto risco de deriva.`,
      textoEn: `Wind above reference limit (${bicoIndAr ? vIndArMax.toFixed(1) : vMaxBula.toFixed(1)} km/h): high drift risk.`,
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
      texto: `Temperatura acima de ${tMax.toFixed(0)} °C (risco de evaporação e fitotoxicidade).`,
      textoEn: `Temperature above ${tMax.toFixed(0)} °C (evaporation and phytotoxicity risk).`,
      fonteId: 'F-EMB477',
    };
  } else if (T < tMin) {
    tempAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-T-LOW',
      texto: `Temperatura abaixo de ${tMin.toFixed(0)} °C (absorção pode ser prejudicada — Embrapa).`,
      textoEn: `Temperature below ${tMin.toFixed(0)} °C (uptake may be impaired — Embrapa).`,
      fonteId: 'F-EMBAMEIXA',
    };
  } else {
    tempAlerta = {
      nivel: 'verde',
      codigo: 'R12-T-OK',
      texto: `Temperatura na faixa de referência (${tMin.toFixed(0)}–${tMax.toFixed(0)} °C).`,
      textoEn: `Temperature within reference band (${tMin.toFixed(0)}–${tMax.toFixed(0)} °C).`,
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
      texto: `Umidade relativa ≥ ${urIdeal.toFixed(0)}% (referência Embrapa Doc. 477).`,
      textoEn: `Relative humidity ≥ ${urIdeal.toFixed(0)}% (Embrapa Doc. 477 reference).`,
      fonteId: 'F-EMB477',
    };
  } else if (RH >= urMin) {
    urAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-UR-WARN',
      texto: `Umidade relativa entre ${urMin.toFixed(0)}% e ${urIdeal.toFixed(0)}% (atenção à evaporação de gotas finas).`,
      textoEn: `Relative humidity between ${urMin.toFixed(0)}% and ${urIdeal.toFixed(0)}% (watch fine droplet evaporation).`,
      fonteId: 'F-EMB78',
    };
  } else {
    urAlerta = {
      nivel: 'vermelho',
      codigo: 'R12-UR-LOW',
      texto: `Umidade relativa < ${urMin.toFixed(0)}% (alta perda por evaporação).`,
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
      texto: `Delta T na faixa de referência (${dtMin.toFixed(1)}–${dtIdealMax.toFixed(1)} °C — GRDC).`,
      textoEn: `Delta T within reference band (${dtMin.toFixed(1)}–${dtIdealMax.toFixed(1)} °C — GRDC).`,
      fonteId: 'F-GRDC',
    };
  } else if (deltaT > dtLimMax) {
    dtAlerta = {
      nivel: 'vermelho',
      codigo: 'R12-DT-HIGH',
      texto: `Delta T > ${dtLimMax.toFixed(1)} °C (evaporação muito rápida de gotas — GRDC).`,
      textoEn: `Delta T > ${dtLimMax.toFixed(1)} °C (rapid droplet evaporation — GRDC).`,
      fonteId: 'F-GRDC',
    };
  } else if (deltaT < dtMin) {
    dtAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-DT-LOW',
      texto: `Delta T < ${dtMin.toFixed(1)} °C (baixa evaporação; avaliar risco de inversão térmica/orvalho).`,
      textoEn: `Delta T < ${dtMin.toFixed(1)} °C (low evaporation; check inversion/dew risk).`,
      fonteId: 'F-GRDC',
    };
  } else {
    dtAlerta = {
      nivel: 'amarelo',
      codigo: 'R12-DT-MOD',
      texto: `Delta T entre ${dtIdealMax.toFixed(1)} e ${dtLimMax.toFixed(1)} °C (faixa marginal — atenção à evaporação).`,
      textoEn: `Delta T between ${dtIdealMax.toFixed(1)} and ${dtLimMax.toFixed(1)} °C (marginal — monitor evaporation).`,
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
          texto: 'Provável inversão térmica — não pulverize sob inversão (GRDC).',
          textoEn: 'Probable thermal inversion — do not spray under inversion (GRDC).',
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

  if (wind > vMaxBula && !(bicoIndAr && wind <= vIndArMax)) reasons.push('windTooHigh');
  else if (wind > vIdealMax) reasons.push('windModerateHigh');
  else if (wind < vInv) reasons.push('windTooLow');

  if (RH < urMin) reasons.push('humidityVeryLow');
  else if (RH < urIdeal) reasons.push('humidityModerateLow');

  if (reasons.length === 0 && overallLevel === 'verde') {
    reasons.push('allWithinBand');
  }

  return {
    pressureKpa,
    stullWetBulbTemp,
    stullDeltaT,
    wetBulbTemp,
    deltaT,
    overallLevel,
    deltaTInBand: deltaT >= dtMin && deltaT <= dtIdealMax,
    humidityInBand: RH >= urIdeal,
    windInBand: wind >= vMin && wind <= (bicoIndAr ? vIndArMax : vMaxBula),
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
