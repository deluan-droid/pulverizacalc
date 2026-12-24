import { fanFootprintWidth_m } from './geometry';
import { fail, ok, type Result } from './result';
import { sampleStatistics } from './statistics';
import { Checker } from './validation';

export type SimPerfilBico = 'triangular' | 'trapezoidal' | 'uniforme';

export interface SimHeatmapInput {
  larguraBarraM: number;
  espacamentoBicosM: number;
  alturaBarraM: number;
  anguloLequeGraus: number;
  perfil: SimPerfilBico;
  larguraPassadaM: number;
  sobreposicaoPassadasPct: number;
  erroGuiagemM?: number;
  numPassadas?: number;
}

export interface SimPassGeometry {
  index: number; // 1-based
  nominalCenterXM: number;
  centerXM: number;
  shiftM: number;
  startXM: number;
  endXM: number;
  direction: 'up' | 'down';
}

export interface SimHeatmapOutput {
  valid: boolean;
  perfil: SimPerfilBico;
  numPassadas: number;
  passStepM: number;
  erroGuiagemM: number;
  jetWidthM: number;
  dxStepM: number;
  minEdgeX: number;
  maxEdgeX: number;
  interiorMinX: number;
  interiorMaxX: number;
  totalWidthM: number;
  cols: number;
  interiorRows: number;
  passes: SimPassGeometry[];
  xCentersM: number[];
  colRatesPct: number[];
  colIsInterior: boolean[];
  // Interior (entre o centro de P1 e o centro de P4, inclui as junções entre passadas)
  meanPct: number;
  minPct: number;
  maxPct: number;
  cvPct: number;
  // Talhão inteiro (inclui as bordas externas de P1 e P4 além das junções)
  totalMeanPct: number;
  totalMinPct: number;
  totalMaxPct: number;
  totalCvPct: number;
  headlandWidthM: number;
}

/**
 * Avalia a distribuição transversal de um único bico normalizada para
 * integral = espacamentoBicosM (de modo que espaçamento ideal entrega 1,0 na média).
 */
function evalSingleNozzleFraction(
  dx: number,
  wM: number,
  espacamentoM: number,
  perfil: 'triangular' | 'trapezoidal'
): number {
  const hw = wM / 2;
  const adx = Math.abs(dx);
  if (adx >= hw || wM <= 0 || espacamentoM <= 0) return 0;

  if (perfil === 'triangular') {
    // Área = 0.5 * w * H = e => H = 2*e / w
    const peak = (2 * espacamentoM) / wM;
    return peak * (1 - adx / hw);
  }

  // Trapezoidal: platô central de 50% da base (|dx| <= 0.25*w), rampa linear até 0.5*w
  // Área = 0.75 * w * H = e => H = e / (0.75 * w)
  const plateauHalf = 0.25 * wM;
  const peak = espacamentoM / (0.75 * wM);
  if (adx <= plateauHalf) return peak;
  return peak * ((hw - adx) / (hw - plateauHalf));
}

/** Mapa de distribuição transversal de 4 passadas (heatmap). Entrada inválida devolve valid=false (não erro). */
export function spraySimulationMap(input: SimHeatmapInput): Result<SimHeatmapOutput> {
  const chk = new Checker();
  chk.finite('larguraBarraM', input.larguraBarraM);
  chk.finite('espacamentoBicosM', input.espacamentoBicosM);
  chk.finite('alturaBarraM', input.alturaBarraM);
  chk.finite('anguloLequeGraus', input.anguloLequeGraus);
  chk.finite('larguraPassadaM', input.larguraPassadaM);
  chk.finite('sobreposicaoPassadasPct', input.sobreposicaoPassadasPct);
  if (chk.failed) return fail(chk.errors);

  const {
    larguraBarraM,
    espacamentoBicosM,
    alturaBarraM,
    anguloLequeGraus,
    perfil,
    larguraPassadaM,
    sobreposicaoPassadasPct,
    erroGuiagemM = 0,
    numPassadas = 4,
  } = input;

  if (
    !(larguraBarraM > 0) ||
    !(espacamentoBicosM > 0) ||
    !(alturaBarraM > 0) ||
    !(larguraPassadaM > 0) ||
    !(numPassadas >= 2)
  ) {
    return ok({
      valid: false,
      perfil,
      numPassadas: 0,
      passStepM: 0,
      erroGuiagemM: 0,
      jetWidthM: 0,
      dxStepM: 0,
      minEdgeX: 0,
      maxEdgeX: 0,
      interiorMinX: 0,
      interiorMaxX: 0,
      totalWidthM: 0,
      cols: 0,
      interiorRows: 0,
      passes: [],
      xCentersM: [],
      colRatesPct: [],
      colIsInterior: [],
      meanPct: 0,
      minPct: 0,
      maxPct: 0,
      cvPct: 0,
      totalMeanPct: 0,
      totalMinPct: 0,
      totalMaxPct: 0,
      totalCvPct: 0,
      headlandWidthM: 0,
    });
  }

  const clampedOverlap = Math.max(0, Math.min(50, sobreposicaoPassadasPct));
  const clampedGuidanceErr = Math.max(0, Math.min(5, erroGuiagemM));
  const passStepM = Math.max(0.2, larguraPassadaM * (1 - clampedOverlap / 100));
  const totalCenterSpan = (numPassadas - 1) * passStepM;

  const passes: SimPassGeometry[] = [];
  for (let p = 0; p < numPassadas; p++) {
    const nominalCenterXM = -totalCenterSpan / 2 + p * passStepM;
    // Passadas alternadas deslocadas de -erro / +erro para evidenciar falhas e sobreposições nas junções
    const shiftM = p % 2 === 0 ? -clampedGuidanceErr : clampedGuidanceErr;
    const centerXM = nominalCenterXM + shiftM;
    passes.push({
      index: p + 1,
      nominalCenterXM,
      centerXM,
      shiftM,
      startXM: centerXM - larguraBarraM / 2,
      endXM: centerXM + larguraBarraM / 2,
      direction: p % 2 === 0 ? 'up' : 'down',
    });
  }

  const nNozzles = Math.max(1, Math.round(larguraBarraM / espacamentoBicosM));
  const fanWidthM = fanFootprintWidth_m(alturaBarraM, anguloLequeGraus);
  const jetWidthM = fanWidthM > 0 ? fanWidthM : espacamentoBicosM;

  // Borda física efetiva da barra considera alcance lateral dos bicos extremos (ou exatamente +/- L/2 no perfil uniforme)
  const minStartX = Math.min(...passes.map((p) => p.startXM));
  const maxEndX = Math.max(...passes.map((p) => p.endXM));
  const minEdgeX = minStartX;
  const maxEdgeX = maxEndX;
  const totalWidthM = Math.max(0.2, maxEdgeX - minEdgeX);

  // Grade fina transversal com passo <= 0,05 m (evita aliasing com espaçamento de 0,50 m)
  const cols = Math.max(48, Math.ceil(totalWidthM / 0.05));
  const dxStepM = totalWidthM / cols;
  const interiorRows = 8;

  const interiorMinX = passes[0]!.centerXM - 1e-6;
  const interiorMaxX = passes[passes.length - 1]!.centerXM + 1e-6;

  // Pré-calcula todas as posições de todos os bicos de todas as passadas
  const passNozzlePositions = passes.map((pass) => {
    const firstNozzleX =
      pass.centerXM - ((nNozzles - 1) * espacamentoBicosM) / 2;
    const xs: number[] = [];
    for (let k = 0; k < nNozzles; k++) {
      xs.push(firstNozzleX + k * espacamentoBicosM);
    }
    return xs;
  });

  const xCentersM: number[] = [];
  const rawRates: number[] = [];
  const colIsInterior: boolean[] = [];
  const rawInterior: number[] = [];

  for (let c = 0; c < cols; c++) {
    const x = minEdgeX + (c + 0.5) * dxStepM;
    let sumFraction = 0;

    if (perfil === 'uniforme') {
      for (let pIdx = 0; pIdx < passes.length; pIdx++) {
        const pass = passes[pIdx]!;
        // Intervalo semiaberto evita dupla contagem na emenda exata com sobreposição 0 e erro 0
        if (x >= pass.startXM && x < pass.endXM) {
          sumFraction += 1;
        }
      }
    } else {
      for (let pIdx = 0; pIdx < passNozzlePositions.length; pIdx++) {
        const nozzleXs = passNozzlePositions[pIdx]!;
        for (let k = 0; k < nozzleXs.length; k++) {
          sumFraction += evalSingleNozzleFraction(
            x - nozzleXs[k]!,
            jetWidthM,
            espacamentoBicosM,
            perfil
          );
        }
      }
    }

    const isInt = x >= interiorMinX && x <= interiorMaxX;
    xCentersM.push(x);
    rawRates.push(sumFraction);
    colIsInterior.push(isInt);
    if (isInt) {
      rawInterior.push(sumFraction);
    }
  }

  // Normaliza para média no interior = 100,0% do alvo (máquina calibrada)
  const rawInteriorStats = sampleStatistics(
    rawInterior.length >= 3 ? rawInterior : rawRates,
    { minCountForCv: 3 }
  );
  const rawMean = rawInteriorStats.mean ?? 1;
  const scaleTo100Pct = rawMean > 0 ? 100 / rawMean : 100;

  const colRatesPct: number[] = [];
  const interiorValues: number[] = [];

  for (let c = 0; c < cols; c++) {
    const ratePct = rawRates[c]! * scaleTo100Pct;
    colRatesPct.push(ratePct);
    if (colIsInterior[c]) {
      interiorValues.push(ratePct);
    }
  }

  const interiorStats = sampleStatistics(
    interiorValues.length >= 3 ? interiorValues : colRatesPct,
    { minCountForCv: 3 }
  );
  const totalStats = sampleStatistics(colRatesPct, { minCountForCv: 3 });

  return ok({
    valid: true,
    perfil,
    numPassadas,
    passStepM,
    erroGuiagemM: clampedGuidanceErr,
    jetWidthM,
    dxStepM,
    minEdgeX,
    maxEdgeX,
    interiorMinX: passes[0]!.centerXM,
    interiorMaxX: passes[passes.length - 1]!.centerXM,
    totalWidthM,
    cols,
    interiorRows,
    passes,
    xCentersM,
    colRatesPct,
    colIsInterior,
    meanPct: interiorStats.mean ?? 0,
    minPct: interiorStats.min ?? 0,
    maxPct: interiorStats.max ?? 0,
    cvPct: interiorStats.cv_pct ?? 0,
    totalMeanPct: totalStats.mean ?? 0,
    totalMinPct: totalStats.min ?? 0,
    totalMaxPct: totalStats.max ?? 0,
    totalCvPct: totalStats.cv_pct ?? 0,
    headlandWidthM: larguraBarraM,
  });
}
