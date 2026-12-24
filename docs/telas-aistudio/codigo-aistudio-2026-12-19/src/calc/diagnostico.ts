import type { TipoProdutoAplicacao } from '../data/culturas';
import type { LimiaresMap } from '../data/limiares';
import type {
  Alerta,
  DiagnosticoPapelItem,
  DropletSampleComputed,
} from '../types/calculator';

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
            texto: `Densidade média ${densityMean.toFixed(1)} gotas/cm² abaixo do mínimo de referência (${faixa.min}) para ${faixa.labelPt}.`,
            textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² below reference minimum (${faixa.min}) for ${faixa.labelEn}.`,
            fonteId: faixa.fonteId,
          };
        } else {
          densitySemaforo = {
            nivel: 'verde',
            codigo: 'R7-DENS-OK',
            texto: `Densidade média ${densityMean.toFixed(1)} gotas/cm² atende à referência (≥ ${faixa.min}) para ${faixa.labelPt}.`,
            textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² meets reference (≥ ${faixa.min}) for ${faixa.labelEn}.`,
            fonteId: faixa.fonteId,
          };
        }
      } else {
        if (densityMean < faixa.min) {
          densitySemaforo = {
            nivel: 'vermelho',
            codigo: 'R7-DENS',
            texto: `Densidade média ${densityMean.toFixed(1)} gotas/cm² abaixo do mínimo de referência (${faixa.min}) para ${faixa.labelPt}.`,
            textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² below reference minimum (${faixa.min}) for ${faixa.labelEn}.`,
            fonteId: faixa.fonteId,
          };
        } else if (densityMean < faixa.max) {
          densitySemaforo = {
            nivel: 'amarelo',
            codigo: 'R7-DENS-MOD',
            texto: `Densidade média ${densityMean.toFixed(1)} gotas/cm² na faixa intermediária (${faixa.min}–${faixa.max}) para ${faixa.labelPt}.`,
            textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² in intermediate band (${faixa.min}–${faixa.max}) for ${faixa.labelEn}.`,
            fonteId: faixa.fonteId,
          };
        } else {
          densitySemaforo = {
            nivel: 'verde',
            codigo: 'R7-DENS-OK',
            texto: `Densidade média ${densityMean.toFixed(1)} gotas/cm² ≥ ${faixa.max} gotas/cm² (${faixa.labelPt}).`,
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
          texto: `Densidade média ${densityMean.toFixed(1)} gotas/cm² abaixo da meta informada (${targetDensityUser.toFixed(1)}).`,
          textoEn: `Mean density ${densityMean.toFixed(1)} drops/cm² below user target (${targetDensityUser.toFixed(1)}).`,
          fonteId: 'F-EMB38',
        };
      } else {
        densitySemaforo = {
          nivel: 'verde',
          codigo: 'R7-DENS-USER-OK',
          texto: `Densidade média ${densityMean.toFixed(1)} gotas/cm² atende à meta informada (${targetDensityUser.toFixed(1)}).`,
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
        texto: `CV de ${densityCvPct.toFixed(1)}% dentro da faixa uniforme de campo (≤ ${cvVerde}%).`,
        textoEn: `CV of ${densityCvPct.toFixed(1)}% within uniform field band (≤ ${cvVerde}%).`,
        fonteId: 'F-AGROSCOPE',
      };
    } else if (densityCvPct <= cvAmarelo) {
      cvSemaforo = {
        nivel: 'amarelo',
        codigo: 'R7-CV-MOD',
        texto: `CV de ${densityCvPct.toFixed(1)}% em faixa intermediária (${cvVerde}–${cvAmarelo}%).`,
        textoEn: `CV of ${densityCvPct.toFixed(1)}% in intermediate band (${cvVerde}–${cvAmarelo}%).`,
        fonteId: 'F-AGROSCOPE',
      };
    } else {
      cvSemaforo = {
        nivel: 'vermelho',
        codigo: 'R7-CV-HIGH',
        texto: `CV de ${densityCvPct.toFixed(1)}% indica distribuição desuniforme (> ${cvAmarelo}%).`,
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
        texto: `Cobertura média ${coverageMean.toFixed(1)}% (> ${covSatur}%): possível saturação/escorrimento e subestimativa severa na contagem de manchas.`,
        textoEn: `Mean coverage ${coverageMean.toFixed(1)}% (> ${covSatur}%): possible saturation/runoff and severe stain undercounting.`,
        fonteId: 'F-SYNGCA',
      });
    } else if (coverageMean > covSobr) {
      coverageAlertas.push({
        nivel: 'amarelo',
        codigo: 'COV-OVER',
        texto: `Cobertura média ${coverageMean.toFixed(1)}% (> ${covSobr}%): sobreposição significativa torna a contagem de gotas pouco confiável.`,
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
      tituloPt: 'D6 — Deriva detectada fora da área',
      tituloEn: 'D6 — Off-target drift detected',
      causaPt: 'Cartão de controle (fora da área tratada) registrou manchas/gotas.',
      causaEn: 'Control card (outside treated area) recorded droplet stains.',
      acaoPt: 'Interromper a aplicação e reavaliar vento, ponta, altura da barra e bordadura.',
      acaoEn: 'Stop spraying and reassess wind, nozzle selection, boom height, and buffer zone.',
      cartoesAfetados: controlHits,
      fonteId: 'F-GRDC',
    });
  }

  if (fieldCards.length === 0) return diagnosticos;

  const densMean =
    fieldCards.reduce((acc, s) => acc + s.densityPerCm2, 0) / fieldCards.length;
  const covMean =
    fieldCards.reduce((acc, s) => acc + s.coveragePct, 0) / fieldCards.length;

  // D1: falha localizada < mean * (1 - 0.30)
  const quedaFator = 1 - limiares.diagD1QuedaLocalPct.valor / 100;
  const d1Hits: number[] = [];
  fieldCards.forEach((c) => {
    if (densMean > 0 && c.densityPerCm2 < densMean * quedaFator) {
      d1Hits.push(samples.findIndex((s) => s.id === c.id) + 1);
    }
  });
  if (d1Hits.length > 0) {
    diagnosticos.push({
      codigo: 'D1',
      nivel: 'vermelho',
      tituloPt: 'D1 — Falha localizada de deposição',
      tituloEn: 'D1 — Localized deposition drop',
      causaPt: `Cartão(ões) #${d1Hits.join(', #')} com densidade abaixo de ${(quedaFator * 100).toFixed(0)}% da média (${(densMean * quedaFator).toFixed(1)} gotas/cm²). Possível bico entupido/desgastado ou filtro sujo.`,
      causaEn: `Card(s) #${d1Hits.join(', #')} below ${(quedaFator * 100).toFixed(0)}% of mean (${(densMean * quedaFator).toFixed(1)} drops/cm²). Possible clogged/worn nozzle or dirty strainer.`,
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
    let alternations = 0;
    for (let i = 1; i < withPos.length - 1; i++) {
      const prev = withPos[i - 1].densityPerCm2;
      const curr = withPos[i].densityPerCm2;
      const next = withPos[i + 1].densityPerCm2;
      const isPeak = curr > prev * 1.15 && curr > next * 1.15;
      const isValley = curr < prev * 0.85 && curr < next * 0.85;
      if (isPeak || isValley) alternations++;
    }
    if (alternations >= 2) periodicDetected = true;
  }
  if ((recobrimentoR !== null && recobrimentoR < 2) || periodicDetected) {
    diagnosticos.push({
      codigo: 'D2',
      nivel: 'amarelo',
      tituloPt: 'D2 — Padrão periódico ou recobrimento insuficiente (R < 2)',
      tituloEn: 'D2 — Periodic pattern or insufficient overlap (R < 2)',
      causaPt: 'Altura de barra baixa ou ângulo efetivo do leque reduzido, gerando picos sob bicos e vales entre eles.',
      causaEn: 'Low boom height or narrowed effective spray angle creating peaks under nozzles and valleys between them.',
      acaoPt: 'Elevar a barra até hRec e verificar a pressão mínima recomendada do bico.',
      acaoEn: 'Raise boom to recommended height (hRec) and verify minimum nozzle pressure.',
      cartoesAfetados: [],
      fonteId: 'F-TJINFO',
    });
  }

  // D3: gradiente lateral (regressão linear densidade × posição > 30% entre extremos)
  if (withPos.length >= 3 && densMean > 0) {
    const xMin = withPos[0].posicaoX!;
    const xMax = withPos[withPos.length - 1].posicaoX!;
    if (xMax - xMin > 0.05) {
      const n = withPos.length;
      const meanX = withPos.reduce((a, b) => a + b.posicaoX!, 0) / n;
      const meanY = densMean;
      let num = 0;
      let den = 0;
      withPos.forEach((p) => {
        num += (p.posicaoX! - meanX) * (p.densityPerCm2 - meanY);
        den += Math.pow(p.posicaoX! - meanX, 2);
      });
      if (den > 0) {
        const slope = num / den;
        const deltaEnds = Math.abs(slope * (xMax - xMin));
        const pctDiff = (deltaEnds / densMean) * 100;
        if (pctDiff > limiares.diagD3GradientePct.valor) {
          diagnosticos.push({
            codigo: 'D3',
            nivel: 'amarelo',
            tituloPt: 'D3 — Gradiente lateral acentuado na faixa',
            tituloEn: 'D3 — Lateral deposition gradient across swath',
            causaPt: `Regressão linear densidade × posição indica variação de ${pctDiff.toFixed(1)}% entre extremos (> ${limiares.diagD3GradientePct.valor}%): vento lateral/deriva ou barra inclinada.`,
            causaEn: `Linear regression density vs. position shows ${pctDiff.toFixed(1)}% variation across ends (> ${limiares.diagD3GradientePct.valor}%): crosswind/drift or tilted boom.`,
            acaoPt: 'Reavaliar vento lateral, utilizar ponta com gotas maiores e conferir nivelamento da barra.',
            acaoEn: 'Reassess crosswind, switch to coarser droplet tips, and check boom leveling.',
            cartoesAfetados: [],
            fonteId: 'F-GRDC',
          });
        }
      }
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
      tituloPt: 'D4 — Densidade baixa com cobertura elevada',
      tituloEn: 'D4 — Low droplet density with high coverage',
      causaPt: `Densidade média (${densMean.toFixed(1)} gotas/cm²) abaixo da referência (${faixa.min}) apesar de cobertura > ${cobSobreposicao}%: gotas grossas demais para o alvo ou alta coalescência.`,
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
      tituloPt: 'D5 — Excesso de calda / risco de escorrimento',
      tituloEn: 'D5 — Excess spray mix / runoff risk',
      causaPt: `Densidade alta (${densMean.toFixed(1)} gotas/cm²) associada a cobertura média de ${covMean.toFixed(1)}% (> ${cobSaturacao}%).`,
      causaEn: `High density (${densMean.toFixed(1)} drops/cm²) combined with ${covMean.toFixed(1)}% mean coverage (> ${cobSaturacao}%).`,
      acaoPt: 'Rever taxa de aplicação (L/ha) e seleção de ponta para evitar escorrimento.',
      acaoEn: 'Review application rate (L/ha) and nozzle selection to prevent runoff.',
      cartoesAfetados: [],
      fonteId: 'F-SYNGCA',
    });
  }

  // D7: drone com bordas da faixa < 50% da média central
  if (isDroneContext && withPos.length >= 4) {
    const edgeCount = Math.max(1, Math.floor(withPos.length * 0.25));
    const leftEdges = withPos.slice(0, edgeCount);
    const rightEdges = withPos.slice(withPos.length - edgeCount);
    const center = withPos.slice(edgeCount, withPos.length - edgeCount);
    if (center.length > 0) {
      const centerMean =
        center.reduce((a, b) => a + b.densityPerCm2, 0) / center.length;
      const edgeMean =
        [...leftEdges, ...rightEdges].reduce((a, b) => a + b.densityPerCm2, 0) /
        (leftEdges.length + rightEdges.length);
      const fracLim = limiares.diagD7BordaDronePct.valor / 100;
      if (centerMean > 0 && edgeMean < centerMean * fracLim) {
        diagnosticos.push({
          codigo: 'D7',
          nivel: 'amarelo',
          tituloPt: 'D7 — Bordas da faixa de drone abaixo do centro',
          tituloEn: 'D7 — Drone swath edges below center mean',
          causaPt: `Bordas da faixa com ${( (edgeMean / centerMean) * 100 ).toFixed(0)}% da média central (< ${limiares.diagD7BordaDronePct.valor}%): faixa efetiva menor que a programada.`,
          causaEn: `Swath edges at ${( (edgeMean / centerMean) * 100 ).toFixed(0)}% of center mean (< ${limiares.diagD7BordaDronePct.valor}%): effective swath narrower than programmed.`,
          acaoPt: 'Reduzir o espaçamento entre passadas (largura de faixa efetiva) e validar com 3 passadas paralelas.',
          acaoEn: 'Reduce pass spacing (effective swath width) and validate across 3 parallel passes.',
          cartoesAfetados: [],
          fonteId: 'F-AGROSCOPE',
        });
      }
    }
  }

  return diagnosticos;
}
