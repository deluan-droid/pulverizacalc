import { decimaisPt } from '../utils/formatting';
import {
  edgeVsCenter,
  fraction_to_percent,
  lateralGradient_pct,
  localDropThreshold,
  neighbourAlternations,
  paperMeans,
} from 'pulverizacalc-core';
import type { TipoProdutoAplicacao } from '../data/culturas';
import type { LimiaresMap } from '../data/limiares';
import type {
  Alerta,
  DiagnosticoPapelItem,
  DropletSampleComputed,
} from '../types/calculator';
import { desembrulhar } from './nucleo';

export interface FaixaDensidade {
  min: number;
  max: number | null; // null quando a regra é >= min (Fungicida de contato >= 70)
  fonteId: string;
  labelPt: string;
  labelEn: string;
}

export function getFaixaDensidadePorProduto(
  tipo: TipoProdutoAplicacao,
  limiares: LimiaresMap
): FaixaDensidade | null {
  switch (tipo) {
    case 'herbicidaPre':
      return {
        min: limiares.densMinHerbPre.valor,
        max: limiares.densMaxHerbPre.valor,
        fonteId: 'F-EMB477',
        labelPt: 'Herbicida pré-emergente',
        labelEn: 'Pre-emergence herbicide',
      };
    case 'herbicidaPosSist':
      return {
        min: limiares.densMinHerbPosSist.valor,
        max: limiares.densMaxHerbPosSist.valor,
        fonteId: 'F-EMB38',
        labelPt: 'Herbicida pós sistêmico',
        labelEn: 'Post systemic herbicide',
      };
    case 'herbicidaPosCont':
      return {
        min: limiares.densMinHerbPosCont.valor,
        max: limiares.densMaxHerbPosCont.valor,
        fonteId: 'F-EMB477',
        labelPt: 'Herbicida pós de contato',
        labelEn: 'Post contact herbicide',
      };
    case 'inseticidaSist':
      return {
        min: limiares.densMinInsetSist.valor,
        max: limiares.densMaxInsetSist.valor,
        fonteId: 'F-EMB38',
        labelPt: 'Inseticida sistêmico',
        labelEn: 'Systemic insecticide',
      };
    case 'inseticidaCont':
      return {
        min: limiares.densMinInsetCont.valor,
        max: limiares.densMaxInsetCont.valor,
        fonteId: 'F-SYNG',
        labelPt: 'Inseticida de contato',
        labelEn: 'Contact insecticide',
      };
    case 'fungicidaSist':
      return {
        min: limiares.densMinFungSist.valor,
        max: limiares.densMaxFungSist.valor,
        fonteId: 'F-EMB38',
        labelPt: 'Fungicida sistêmico',
        labelEn: 'Systemic fungicide',
      };
    case 'fungicidaCont':
      return {
        min: limiares.densMinFungCont.valor,
        max: null,
        fonteId: 'F-EMB38',
        labelPt: 'Fungicida de contato',
        labelEn: 'Contact fungicide',
      };
    case 'outro':
      return null;
  }
}

export function avaliarSemaforosPapel(params: {
  tipoProduto: TipoProdutoAplicacao;
  densityMean: number | null;
  coverageMean: number | null;
  densityCvPct: number | null;
  sampleCount: number;
  targetDensityUser?: number | null;
  limiares: LimiaresMap;
}): {
  densitySemaforo: Alerta | null;
  cvSemaforo: Alerta | null;
  coverageAlertas: Alerta[];
} {
  const {
    tipoProduto,
    densityMean,
    coverageMean,
    densityCvPct,
    sampleCount,
    targetDensityUser,
    limiares,
  } = params;

  let densitySemaforo: Alerta | null = null;
  const faixa = getFaixaDensidadePorProduto(tipoProduto, limiares);

  if (densityMean !== null) {
    if (faixa) {
      if (faixa.max === null) {
        // Fungicida de contato: vermelho < min; verde >= min
        if (densityMean < faixa.min) {
          densitySemaforo = {
            nivel: 'vermelho',
            codigo: 'R7-DENS',
            texto: decimaisPt(`Densidade média ${densityMean.toFixed(1)} gotas/cm² abaixo do mínimo de referência (${faixa.min}) para ${faixa.labelPt}.`),
            textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² below reference minimum (${faixa.min}) for ${faixa.labelEn}.`,
            fonteId: faixa.fonteId,
          };
        } else {
          densitySemaforo = {
            nivel: 'verde',
            codigo: 'R7-DENS-OK',
            texto: decimaisPt(`Densidade média ${densityMean.toFixed(1)} gotas/cm² atende à referência (≥ ${faixa.min}) para ${faixa.labelPt}.`),
            textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² meets reference (≥ ${faixa.min}) for ${faixa.labelEn}.`,
            fonteId: faixa.fonteId,
          };
        }
      } else {
        if (densityMean < faixa.min) {
          densitySemaforo = {
            nivel: 'vermelho',
            codigo: 'R7-DENS',
            texto: decimaisPt(`Densidade média ${densityMean.toFixed(1)} gotas/cm² abaixo do mínimo de referência (${faixa.min}) para ${faixa.labelPt}.`),
            textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² below reference minimum (${faixa.min}) for ${faixa.labelEn}.`,
            fonteId: faixa.fonteId,
          };
        } else if (densityMean < faixa.max) {
          densitySemaforo = {
            nivel: 'amarelo',
            codigo: 'R7-DENS-MOD',
            texto: decimaisPt(`Densidade média ${densityMean.toFixed(1)} gotas/cm² na faixa intermediária (${faixa.min}-${faixa.max}) para ${faixa.labelPt}.`),
            textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² in intermediate band (${faixa.min}-${faixa.max}) for ${faixa.labelEn}.`,
            fonteId: faixa.fonteId,
          };
        } else {
          densitySemaforo = {
            nivel: 'verde',
            codigo: 'R7-DENS-OK',
            texto: decimaisPt(`Densidade média ${densityMean.toFixed(1)} gotas/cm² ≥ ${faixa.max} gotas/cm² (${faixa.labelPt}).`),
            textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² ≥ ${faixa.max} drops/cm² (${faixa.labelEn}).`,
            fonteId: faixa.fonteId,
          };
        }
      }
    } else if (targetDensityUser && targetDensityUser > 0) {
      if (densityMean < targetDensityUser) {
        densitySemaforo = {
          nivel: 'amarelo',
          codigo: 'R7-DENS-USER',
          texto: decimaisPt(`Densidade média ${densityMean.toFixed(1)} gotas/cm² abaixo da meta informada (${targetDensityUser.toFixed(1)}).`),
          textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² below user target (${targetDensityUser.toFixed(1)}).`,
          fonteId: 'F-EMB38',
        };
      } else {
        densitySemaforo = {
          nivel: 'verde',
          codigo: 'R7-DENS-USER-OK',
          texto: decimaisPt(`Densidade média ${densityMean.toFixed(1)} gotas/cm² atende à meta informada (${targetDensityUser.toFixed(1)}).`),
          textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² meets user target (${targetDensityUser.toFixed(1)}).`,
          fonteId: 'F-EMB38',
        };
      }
    }
  }

  let cvSemaforo: Alerta | null = null;
  if (sampleCount >= 3 && densityCvPct !== null) {
    const cvVerde = limiares.papelCvVerdeMaxPct.valor;
    const cvAmarelo = limiares.papelCvAmareloMaxPct.valor;
    if (densityCvPct <= cvVerde) {
      cvSemaforo = {
        nivel: 'verde',
        codigo: 'R7-CV-OK',
        texto: decimaisPt(`CV de ${densityCvPct.toFixed(1)}% dentro da faixa uniforme de campo (≤ ${cvVerde}%).`),
        textoEn: `CV of ${densityCvPct.toFixed(1)}% within uniform field band (≤ ${cvVerde}%).`,
        fonteId: 'F-AGROSCOPE',
      };
    } else if (densityCvPct <= cvAmarelo) {
      cvSemaforo = {
        nivel: 'amarelo',
        codigo: 'R7-CV-MOD',
        texto: decimaisPt(`CV de ${densityCvPct.toFixed(1)}% em faixa intermediária (${cvVerde}-${cvAmarelo}%).`),
        textoEn: `CV of ${densityCvPct.toFixed(1)}% in intermediate band (${cvVerde}-${cvAmarelo}%).`,
        fonteId: 'F-AGROSCOPE',
      };
    } else {
      cvSemaforo = {
        nivel: 'vermelho',
        codigo: 'R7-CV-HIGH',
        texto: decimaisPt(`CV de ${densityCvPct.toFixed(1)}% indica distribuição desuniforme (> ${cvAmarelo}%).`),
        textoEn: `CV of ${densityCvPct.toFixed(1)}% indicates uneven distribution (> ${cvAmarelo}%).`,
        fonteId: 'F-ISO16122',
      };
    }
  }

  const coverageAlertas: Alerta[] = [];
  if (coverageMean !== null) {
    const covSatur = limiares.coberturaAlertaSaturacaoPct.valor;
    const covSobr = limiares.coberturaAlertaSobreposicaoPct.valor;
    if (coverageMean > covSatur) {
      coverageAlertas.push({
        nivel: 'vermelho',
        codigo: 'COV-SAT',
        texto: decimaisPt(`Cobertura média ${coverageMean.toFixed(1)}% (> ${covSatur}%): possível saturação/escorrimento e subestimativa severa na contagem de manchas.`),
        textoEn: `Mean coverage ${coverageMean.toFixed(1)}% (> ${covSatur}%): possible saturation/runoff and severe stain undercounting.`,
        fonteId: 'F-SYNGCA',
      });
    } else if (coverageMean > covSobr) {
      coverageAlertas.push({
        nivel: 'amarelo',
        codigo: 'COV-OVER',
        texto: decimaisPt(`Cobertura média ${coverageMean.toFixed(1)}% (> ${covSobr}%): sobreposição significativa torna a contagem de gotas pouco confiável.`),
        textoEn: `Mean coverage ${coverageMean.toFixed(1)}% (> ${covSobr}%): significant stain overlap makes droplet counts unreliable.`,
        fonteId: 'F-SYNGCA',
      });
    }
  }

  return { densitySemaforo, cvSemaforo, coverageAlertas };
}

/**
 * Seção 6.5 — Regras de diagnóstico automático D1–D7 sobre cartões de papel hidrossensível.
 */
export function diagnosticarPapel(params: {
  samples: DropletSampleComputed[];
  tipoProduto: TipoProdutoAplicacao;
  espacamentoBicosM: number | null;
  recobrimentoR: number | null;
  isDroneContext?: boolean;
  limiares: LimiaresMap;
}): DiagnosticoPapelItem[] {
  const {
    samples,
    tipoProduto,
    espacamentoBicosM,
    recobrimentoR,
    isDroneContext = false,
    limiares,
  } = params;

  const diagnosticos: DiagnosticoPapelItem[] = [];
  const controlCards = samples.filter((s) => s.isControlCard);
  const fieldCards = samples.filter((s) => !s.isControlCard);

  // D6: cartão de controle (fora da área) com gotas
  const controlHits: number[] = [];
  controlCards.forEach((c) => {
    const idx = samples.findIndex((s) => s.id === c.id) + 1;
    if (c.count > 0 || c.densityPerCm2 > 0) controlHits.push(idx);
  });
  if (controlHits.length > 0) {
    diagnosticos.push({
      codigo: 'D6',
      nivel: 'vermelho',
      tituloPt: 'D6: Deriva detectada fora da área',
      tituloEn: 'D6: Off-target drift detected',
      causaPt: 'Cartão de controle (fora da área tratada) registrou manchas/gotas.',
      causaEn: 'Control card (outside treated area) recorded droplet stains.',
      acaoPt: 'Interromper a aplicação e reavaliar vento, ponta, altura da barra e bordadura.',
      acaoEn: 'Stop spraying and reassess wind, nozzle selection, boom height, and buffer zone.',
      cartoesAfetados: controlHits,
      fonteId: 'F-GRDC',
    });
  }

  if (fieldCards.length === 0) return diagnosticos;

  const means = desembrulhar(
    paperMeans(fieldCards.map((s) => ({ density_per_cm2: s.densityPerCm2, coverage_pct: s.coveragePct }))),
    'papel'
  );
  const densMean = means.density_per_cm2;
  const covMean = means.coverage_pct;

  // D1: falha localizada < mean * (1 - 0.30)
  const queda = localDropThreshold({
    meanDensity_per_cm2: densMean,
    drop_pct: limiares.diagD1QuedaLocalPct.valor,
  });
  const quedaPct = fraction_to_percent(queda.factor);
  const d1Hits: number[] = [];
  fieldCards.forEach((c) => {
    if (densMean > 0 && c.densityPerCm2 < queda.threshold_per_cm2) {
      d1Hits.push(samples.findIndex((s) => s.id === c.id) + 1);
    }
  });
  if (d1Hits.length > 0) {
    diagnosticos.push({
      codigo: 'D1',
      nivel: 'vermelho',
      tituloPt: 'D1: Falha localizada de deposição',
      tituloEn: 'D1: Localized deposition drop',
      causaPt: decimaisPt(`Cartão(ões) #${d1Hits.join(', #')} com densidade abaixo de ${quedaPct.toFixed(0)}% da média (${queda.threshold_per_cm2.toFixed(1)} gotas/cm²). Possível bico entupido/desgastado ou filtro sujo.`),
      causaEn: `Card(s) #${d1Hits.join(', #')} below ${quedaPct.toFixed(0)}% of mean (${queda.threshold_per_cm2.toFixed(1)} drops/cm²). Possible clogged/worn nozzle or dirty strainer.`,
      acaoPt: 'Limpar ponta com escova macia, medir vazão (Calibração > Coleta) e substituir se desvio > 10%.',
      acaoEn: 'Clean tip with a soft brush, measure flow (Calibration > Collection), and replace if deviation > 10%.',
      cartoesAfetados: d1Hits,
      fonteId: 'F-IDR',
    });
  }

  // D2: padrão periódico com período ≈ e OU recobrimento R < 2
  const withPos = fieldCards
    .filter((s) => s.posicaoX !== null)
    .sort((a, b) => (a.posicaoX ?? 0) - (b.posicaoX ?? 0));

  let periodicDetected = false;
  if (withPos.length >= 4 && espacamentoBicosM && espacamentoBicosM > 0) {
    // Alternância pico/vale consistente com espaçamento entre bicos
    const alternations = neighbourAlternations(withPos.map((p) => p.densityPerCm2));
    if (alternations >= 2) periodicDetected = true;
  }
  if ((recobrimentoR !== null && recobrimentoR < 2) || periodicDetected) {
    diagnosticos.push({
      codigo: 'D2',
      nivel: 'amarelo',
      tituloPt: 'D2: Padrão periódico ou recobrimento insuficiente (R < 2)',
      tituloEn: 'D2: Periodic pattern or insufficient overlap (R < 2)',
      causaPt: 'Altura de barra baixa ou ângulo efetivo do leque reduzido, gerando picos sob bicos e vales entre eles.',
      causaEn: 'Low boom height or narrowed effective spray angle creating peaks under nozzles and valleys between them.',
      acaoPt: 'Elevar a barra até hRec e verificar a pressão mínima informada pelo fabricante para o bico.',
      acaoEn: 'Raise boom to the catalog height (hRec) and check the minimum nozzle pressure given by the manufacturer.',
      cartoesAfetados: [],
      fonteId: 'F-TJINFO',
    });
  }

  // D3: gradiente lateral (regressão linear densidade × posição > 30% entre extremos)
  if (withPos.length >= 3 && densMean > 0) {
    const pctDiff = lateralGradient_pct(
      withPos.map((p) => ({ x_m: p.posicaoX!, density_per_cm2: p.densityPerCm2 })),
      densMean
    );
    if (pctDiff !== null && pctDiff > limiares.diagD3GradientePct.valor) {
      diagnosticos.push({
        codigo: 'D3',
        nivel: 'amarelo',
        tituloPt: 'D3: Gradiente lateral acentuado na faixa',
        tituloEn: 'D3: Lateral deposition gradient across swath',
        causaPt: decimaisPt(`Regressão linear densidade × posição indica variação de ${pctDiff.toFixed(1)}% entre extremos (> ${limiares.diagD3GradientePct.valor}%): vento lateral/deriva ou barra inclinada.`),
        causaEn: `Linear regression density vs. position shows ${pctDiff.toFixed(1)}% variation across ends (> ${limiares.diagD3GradientePct.valor}%): crosswind/drift or tilted boom.`,
        acaoPt: 'Reavaliar vento lateral, utilizar ponta com gotas maiores e conferir nivelamento da barra.',
        acaoEn: 'Reassess crosswind, switch to coarser droplet tips, and check boom leveling.',
        cartoesAfetados: [],
        fonteId: 'F-GRDC',
      });
    }
  }

  const faixa = getFaixaDensidadePorProduto(tipoProduto, limiares);
  const cobSobreposicao = limiares.coberturaAlertaSobreposicaoPct.valor;
  const cobSaturacao = limiares.coberturaAlertaSaturacaoPct.valor;

  // D4: densidade baixa com cobertura alta (> 20%)
  if (faixa && densMean < faixa.min && covMean > cobSobreposicao) {
    diagnosticos.push({
      codigo: 'D4',
      nivel: 'amarelo',
      tituloPt: 'D4: Densidade baixa com cobertura elevada',
      tituloEn: 'D4: Low droplet density with high coverage',
      causaPt: decimaisPt(`Densidade média (${densMean.toFixed(1)} gotas/cm²) abaixo da referência (${faixa.min}) apesar de cobertura > ${cobSobreposicao}%: gotas grossas demais para o alvo ou alta coalescência.`),
      causaEn: `Mean density (${densMean.toFixed(1)} drops/cm²) below reference (${faixa.min}) despite coverage > ${cobSobreposicao}%: droplets too coarse for target or coalescence.`,
      acaoPt: 'Avaliar ponta/pressão que gere gotas menores ou ajustar taxa de aplicação, respeitando limites de deriva e bula.',
      acaoEn: 'Evaluate tip/pressure yielding finer droplets or adjust spray rate within drift and label limits.',
      cartoesAfetados: [],
      fonteId: 'F-SYNGCA',
    });
  }

  // D5: densidade alta com cobertura muito alta (> 50%)
  const highTarget = faixa ? (faixa.max ?? faixa.min) : 50;
  if (densMean >= highTarget && covMean > cobSaturacao) {
    diagnosticos.push({
      codigo: 'D5',
      nivel: 'vermelho',
      tituloPt: 'D5: Excesso de calda / risco de escorrimento',
      tituloEn: 'D5: Excess spray mix / runoff risk',
      causaPt: decimaisPt(`Densidade alta (${densMean.toFixed(1)} gotas/cm²) associada a cobertura média de ${covMean.toFixed(1)}% (> ${cobSaturacao}%).`),
      causaEn: `High density (${densMean.toFixed(1)} drops/cm²) combined with ${covMean.toFixed(1)}% mean coverage (> ${cobSaturacao}%).`,
      acaoPt: 'Rever taxa de aplicação (L/ha) e seleção de ponta para evitar escorrimento.',
      acaoEn: 'Review application rate (L/ha) and nozzle selection to prevent runoff.',
      cartoesAfetados: [],
      fonteId: 'F-SYNGCA',
    });
  }

  // D7: drone com bordas da faixa < 50% da média central
  if (isDroneContext && withPos.length >= 4) {
    const ev = edgeVsCenter(withPos.map((p) => p.densityPerCm2));
    if (ev && ev.centerMean_per_cm2 > 0 && ev.edgeToCenter_pct < limiares.diagD7BordaDronePct.valor) {
      diagnosticos.push({
        codigo: 'D7',
        nivel: 'amarelo',
        tituloPt: 'D7: Bordas da faixa de drone abaixo do centro',
        tituloEn: 'D7: Drone swath edges below center mean',
        causaPt: decimaisPt(`Bordas da faixa com ${ev.edgeToCenter_pct.toFixed(0)}% da média central (< ${limiares.diagD7BordaDronePct.valor}%): faixa efetiva menor que a programada.`),
        causaEn: `Swath edges at ${ev.edgeToCenter_pct.toFixed(0)}% of center mean (< ${limiares.diagD7BordaDronePct.valor}%): effective swath narrower than programmed.`,
        acaoPt: 'Reduzir o espaçamento entre passadas (largura de faixa efetiva) e validar com 3 passadas paralelas.',
        acaoEn: 'Reduce pass spacing (effective swath width) and validate across 3 parallel passes.',
        cartoesAfetados: [],
        fonteId: 'F-AGROSCOPE',
      });
    }
  }

  return diagnosticos;
}
