import {
  BicoCatalogo,
  ClasseGotaCode,
  FAMILIAS_BICOS,
} from '../data/bicos';
import type { LimiaresMap } from '../data/limiares';
import type {
  Alerta,
  BicoRecomendadoItem,
} from '../types/calculator';
import { calcPressaoNecessaria } from './pressao';
import { barToPsi } from './unidades';

/**
 * Seção 9 — Regras R1 a R11 (R12 é avaliada em clima.ts; R7 em diagnostico.ts).
 */
export function avaliarRegraR1PressaoBico(
  pBar: number,
  pMinBar: number,
  pMaxBar: number
): Alerta | null {
  if (pBar < pMinBar || pBar > pMaxBar) {
    return {
      nivel: 'vermelho',
      codigo: 'R1',
      texto: `Pressão de ${pBar.toFixed(2)} bar fora da faixa do bico (${pMinBar.toFixed(2)}–${pMaxBar.toFixed(2)} bar). Troque a ponta ou ajuste velocidade/taxa.`,
      textoEn: `Pressure ${pBar.toFixed(2)} bar outside nozzle range (${pMinBar.toFixed(2)}–${pMaxBar.toFixed(2)} bar). Change tip or adjust speed/rate.`,
      fonteId: 'F-TJ245',
    };
  }
  return null;
}

export function avaliarRegraR2InducaoAr(
  isAirInduction: boolean,
  pBar: number,
  limiares: LimiaresMap
): Alerta | null {
  const minP = limiares.inducaoArPressaoMinBar.valor;
  if (isAirInduction && pBar < minP) {
    return {
      nivel: 'amarelo',
      codigo: 'R2',
      texto: `Bico de indução de ar abaixo de ${minP.toFixed(1)} bar: padrão de jato e classe de gota podem ficar fora do catálogo.`,
      textoEn: `Air-induction nozzle below ${minP.toFixed(1)} bar: spray pattern and droplet class may deviate from catalog.`,
      fonteId: 'F-NDSU',
    };
  }
  return null;
}

export function avaliarRegraR3VelocidadeMax(
  vNecKmh: number,
  vMaxKmh: number | null
): Alerta | null {
  if (vMaxKmh !== null && vMaxKmh > 0 && vNecKmh > vMaxKmh) {
    return {
      nivel: 'vermelho',
      codigo: 'R3',
      texto: `Velocidade necessária (${vNecKmh.toFixed(1)} km/h) acima da máxima informada (${vMaxKmh.toFixed(1)} km/h). Use ponta de maior vazão ou reduza a taxa.`,
      textoEn: `Required speed (${vNecKmh.toFixed(1)} km/h) exceeds machine max (${vMaxKmh.toFixed(1)} km/h). Use a larger tip or reduce rate.`,
      fonteId: 'F-TJ51A',
    };
  }
  return null;
}

export function avaliarRegraR4TaxaReal(
  qReal: number,
  qAlvo: number,
  limiares: LimiaresMap
): Alerta {
  const diffPct = qAlvo > 0 ? ((qReal - qAlvo) / qAlvo) * 100 : 0;
  const absDiff = Math.abs(diffPct);
  const tolVerde = limiares.calibracaoDesvioVerdePct.valor;
  const tolAmarelo = limiares.calibracaoDesvioAmareloPct.valor;

  if (absDiff <= tolVerde) {
    return {
      nivel: 'verde',
      codigo: 'R4',
      texto: `Taxa real ${qReal.toFixed(1)} L/ha dentro de ±${tolVerde}% da taxa alvo (${diffPct >= 0 ? '+' : ''}${diffPct.toFixed(1)}%).`,
      textoEn: `Actual rate ${qReal.toFixed(1)} L/ha within ±${tolVerde}% of target (${diffPct >= 0 ? '+' : ''}${diffPct.toFixed(1)}%).`,
      fonteId: 'F-ESALQ',
    };
  }
  if (absDiff <= tolAmarelo) {
    return {
      nivel: 'amarelo',
      codigo: 'R4',
      texto: `Taxa real ${qReal.toFixed(1)} L/ha difere ${Math.abs(diffPct).toFixed(1)}% da alvo.`,
      textoEn: `Actual rate ${qReal.toFixed(1)} L/ha differs ${Math.abs(diffPct).toFixed(1)}% from target.`,
      fonteId: 'F-ESALQ',
    };
  }
  return {
    nivel: 'vermelho',
    codigo: 'R4',
    texto: `Taxa real difere mais de ${tolAmarelo}% da alvo (${diffPct >= 0 ? '+' : ''}${diffPct.toFixed(1)}%): recalibre ou troque a ponta.`,
    textoEn: `Actual rate differs more than ${tolAmarelo}% from target (${diffPct >= 0 ? '+' : ''}${diffPct.toFixed(1)}%): recalibrate or change nozzle.`,
    fonteId: 'F-ESALQ',
  };
}

export function avaliarRegraR5BicoColeta(
  index: number,
  dNomPct: number,
  limiares: LimiaresMap
): { nivel: 'verde' | 'amarelo' | 'vermelho'; alerta: Alerta | null } {
  const abs = Math.abs(dNomPct);
  const limVerde = limiares.coletaBicoVerdePct.valor;
  const limAmarelo = limiares.coletaBicoAmareloPct.valor;
  if (abs <= limVerde) {
    return { nivel: 'verde', alerta: null };
  }
  if (abs <= limAmarelo) {
    return {
      nivel: 'amarelo',
      alerta: {
        nivel: 'amarelo',
        codigo: 'R5',
        texto: `Bico ${index} com vazão ${Math.abs(dNomPct).toFixed(1)}% ${dNomPct >= 0 ? 'acima' : 'abaixo'} da nominal (atenção; ARBCAS usa ±5% da média).`,
        textoEn: `Nozzle ${index} flow ${Math.abs(dNomPct).toFixed(1)}% ${dNomPct >= 0 ? 'above' : 'below'} nominal (watch; ARBCAS uses ±5% of mean).`,
        fonteId: 'F-IDR',
      },
    };
  }
  return {
    nivel: 'vermelho',
    alerta: {
      nivel: 'vermelho',
      codigo: 'R5',
      texto: `Bico ${index} com vazão ${Math.abs(dNomPct).toFixed(1)}% ${dNomPct >= 0 ? 'acima' : 'abaixo'} da nominal: substituir.`,
      textoEn: `Nozzle ${index} flow ${Math.abs(dNomPct).toFixed(1)}% ${dNomPct >= 0 ? 'above' : 'below'} nominal: replace.`,
      fonteId: 'F-IDR',
    },
  };
}

export function avaliarRegraR6Altura(
  hM: number,
  hMinM: number,
  hRecM: number,
  limiares: LimiaresMap
): Alerta {
  const tolM = limiares.alturaToleranciaCm.valor / 100;
  const hMinCm = hMinM * 100;
  if (hM < hMinM) {
    return {
      nivel: 'vermelho',
      codigo: 'R6',
      texto: `Altura abaixo do mínimo geométrico (${hMinCm.toFixed(0)} cm): risco de faixas sem cobertura.`,
      textoEn: `Boom height below geometric minimum (${hMinCm.toFixed(0)} cm): risk of uncovered strips.`,
      fonteId: 'F-TJINFO',
    };
  }
  if (hM < hRecM - tolM) {
    return {
      nivel: 'amarelo',
      codigo: 'R6',
      texto: `Altura entre mínimo geométrico (${hMinCm.toFixed(0)} cm) e recomendada (${(hRecM * 100).toFixed(0)} cm): recobrimento reduzido.`,
      textoEn: `Boom height between geometric min (${hMinCm.toFixed(0)} cm) and recommended (${(hRecM * 100).toFixed(0)} cm): reduced overlap.`,
      fonteId: 'F-TJINFO',
    };
  }
  if (hM > hRecM + tolM) {
    return {
      nivel: 'amarelo',
      codigo: 'R6',
      texto: `Altura acima da recomendada pelo fabricante (${(hRecM * 100).toFixed(0)} cm): maior risco de deriva.`,
      textoEn: `Boom height above manufacturer recommendation (${(hRecM * 100).toFixed(0)} cm): higher drift risk.`,
      fonteId: 'F-TJINFO',
    };
  }
  return {
    nivel: 'verde',
    codigo: 'R6',
    texto: `Altura na faixa recomendada (${(hRecM * 100).toFixed(0)} ± ${limiares.alturaToleranciaCm.valor} cm).`,
    textoEn: `Boom height within recommended band (${(hRecM * 100).toFixed(0)} ± ${limiares.alturaToleranciaCm.valor} cm).`,
    fonteId: 'F-TJINFO',
  };
}

export function avaliarRegraR8DroneInviavel(params: {
  qTot: number;
  qMax: number;
  vMaxMs: number;
  vMaxKmh: number;
}): Alerta {
  const { qTot, qMax, vMaxMs, vMaxKmh } = params;
  if (qTot > qMax) {
    return {
      nivel: 'vermelho',
      codigo: 'R8',
      texto: `Taxa inviável: exige ${qTot.toFixed(2)} L/min e o sistema fornece no máximo ${qMax.toFixed(1)} L/min. Reduza a velocidade para ≤ ${vMaxMs.toFixed(2)} m/s (${vMaxKmh.toFixed(2)} km/h), reduza a faixa ou a taxa.`,
      textoEn: `Infeasible rate: requires ${qTot.toFixed(2)} L/min while system max is ${qMax.toFixed(1)} L/min. Reduce speed to ≤ ${vMaxMs.toFixed(2)} m/s (${vMaxKmh.toFixed(2)} km/h), swath, or rate.`,
      fonteId: 'F-DJI',
    };
  }
  return {
    nivel: 'verde',
    codigo: 'R8-OK',
    texto: `Vazão requerida (${qTot.toFixed(2)} L/min) dentro da capacidade máxima do sistema (${qMax.toFixed(1)} L/min).`,
    textoEn: `Required flow (${qTot.toFixed(2)} L/min) within system max capacity (${qMax.toFixed(1)} L/min).`,
    fonteId: 'F-DJI',
  };
}

export function avaliarRegraR9DroneAutonomia(
  tempoVooMin: number,
  autonomiaMin: number | null
): Alerta | null {
  if (autonomiaMin !== null && autonomiaMin > 0 && tempoVooMin > autonomiaMin) {
    return {
      nivel: 'amarelo',
      codigo: 'R9',
      texto: `Tempo de pulverização por carga (${tempoVooMin.toFixed(1)} min) maior que a autonomia informada (${autonomiaMin.toFixed(1)} min).`,
      textoEn: `Spray time per tank (${tempoVooMin.toFixed(1)} min) exceeds entered battery autonomy (${autonomiaMin.toFixed(1)} min).`,
      fonteId: 'F-DJI',
    };
  }
  return null;
}

export function avaliarRegraR10DroneTaxaBula(
  taxa: number,
  taxaMinBula: number | null
): Alerta | null {
  if (taxaMinBula !== null && taxaMinBula > 0 && taxa < taxaMinBula) {
    return {
      nivel: 'vermelho',
      codigo: 'R10',
      texto: `Taxa (${taxa.toFixed(1)} L/ha) abaixo do mínimo indicado na bula para aplicação com drone (${taxaMinBula.toFixed(1)} L/ha).`,
      textoEn: `Rate (${taxa.toFixed(1)} L/ha) below product label minimum for drone spraying (${taxaMinBula.toFixed(1)} L/ha).`,
      fonteId: 'F-MAPA298',
    };
  }
  return null;
}

export function avaliarRegraR11CaldaConcentracao(
  pctLiquidoTanque: number,
  limiares: LimiaresMap
): Alerta | null {
  const lim = limiares.caldaMaxLiquidoPct.valor;
  if (pctLiquidoTanque > lim) {
    return {
      nivel: 'amarelo',
      codigo: 'R11',
      texto: `Soma das doses líquidas por tanque (${pctLiquidoTanque.toFixed(1)}%) supera ${lim}% do volume útil. Verifique a ordem de mistura e compatibilidade (bula).`,
      textoEn: `Sum of liquid doses per tank (${pctLiquidoTanque.toFixed(1)}%) exceeds ${lim}% of usable volume. Check mixing order and compatibility (label).`,
      fonteId: 'F-ESALQ',
    };
  }
  return null;
}

/**
 * Seção 4.5 — Algoritmo de recomendação/filtragem de pontas (até 5 opções).
 * Nunca afirma "recomendado para o produto X".
 */
export function recomendarBicos(params: {
  qAlvoLMin: number;
  catalogo: BicoCatalogo[];
  limiares: LimiaresMap;
  classeGotaDesejada?: ClasseGotaCode | '';
  familiaFiltro?: string;
}): BicoRecomendadoItem[] {
  const { qAlvoLMin, catalogo, limiares, classeGotaDesejada, familiaFiltro } = params;
  if (!Number.isFinite(qAlvoLMin) || qAlvoLMin <= 0) return [];

  const indArMin = limiares.inducaoArPressaoMinBar.valor;
  const candidatos: BicoRecomendadoItem[] = [];

  for (const bico of catalogo) {
    if (familiaFiltro && familiaFiltro !== 'all' && bico.tipo !== familiaFiltro) {
      continue;
    }
    const famInfo = FAMILIAS_BICOS.find((f) => f.id === bico.tipo);
    const isIndAr = bico.inducaoAr || Boolean(famInfo?.inducaoAr);
    const pNecBar = calcPressaoNecessaria(bico.qRef, bico.PRef, qAlvoLMin);
    if (!Number.isFinite(pNecBar) || pNecBar < bico.Pmin || pNecBar > bico.Pmax) {
      continue;
    }
    if (isIndAr && pNecBar < indArMin) {
      continue;
    }

    // Classe de gota opcional (apenas quando o bico tem tabela P -> classe cadastrada)
    let classePrevista: ClasseGotaCode | null = null;
    if (bico.classes && bico.classes.length > 0) {
      const sortedPts = [...bico.classes].sort((a, b) => a.P - b.P);
      let nearest = sortedPts[0];
      let minDist = Math.abs(pNecBar - nearest.P);
      for (const pt of sortedPts) {
        const d = Math.abs(pNecBar - pt.P);
        if (d < minDist) {
          minDist = d;
          nearest = pt;
        }
      }
      classePrevista = nearest.classe;
      if (classeGotaDesejada && classePrevista !== classeGotaDesejada) {
        continue;
      }
    } else if (classeGotaDesejada) {
      // Quando o bico não possui tabela de classes, mantém visível apenas se não houver filtro restritivo ou sinaliza "confirmar no catálogo"
      // Conforme 4.5(5): "Filtra opcionalmente pela classe de gota desejada quando o bico tiver tabela pressão->classe; senão exibe 'classe: confirmar no catálogo'"
    }

    const pMeio = (bico.Pmin + bico.Pmax) / 2;
    const span = Math.max(0.1, bico.Pmax - bico.Pmin);
    const score = Math.abs(pNecBar - pMeio) / span;
    const pNecPsi = barToPsi(pNecBar);

    const nivel = score <= 0.35 ? 'verde' : 'amarelo';
    candidatos.push({
      bico,
      pNecBar,
      pNecPsi,
      score,
      classePrevista,
      alerta: {
        nivel,
        codigo: nivel === 'verde' ? 'BICO-OK' : 'BICO-MARG',
        texto:
          nivel === 'verde'
            ? `Pressão necessária ${pNecBar.toFixed(2)} bar próxima ao centro da faixa (${bico.Pmin}–${bico.Pmax} bar).`
            : `Pressão necessária ${pNecBar.toFixed(2)} bar próxima ao limite da faixa (${bico.Pmin}–${bico.Pmax} bar).`,
        textoEn:
          nivel === 'verde'
            ? `Required pressure ${pNecBar.toFixed(2)} bar near mid-range (${bico.Pmin}–${bico.Pmax} bar).`
            : `Required pressure ${pNecBar.toFixed(2)} bar near range boundary (${bico.Pmin}–${bico.Pmax} bar).`,
        fonteId: bico.fonteId,
      },
    });
  }

  candidatos.sort((a, b) => a.score - b.score);
  return candidatos.slice(0, 5);
}
