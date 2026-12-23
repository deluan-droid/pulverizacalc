import {
  avaliarClima,
  barToKpa,
  barToPsi,
  calcCaldaTanque,
  calcDesviosBico,
  calcDronePulverizador,
  calcEstatistica,
  calcGeometriaAltura,
  calcLarguraBarra,
  calcPressaoNecessaria,
  calcSimulacaoMapa,
  calcTaxa,
  calcVazaoBico,
  calcVazaoColeta,
  calcVazaoPorPressao,
  calcVazaoTotal,
  calcVelocidadeReal,
  calcVolumeEsperadoColeta,
  diagnosticarPapel,
  lMinToMlMin,
  msToKmh,
  psiToBar,
  avaliarRegraR5BicoColeta,
  avaliarRegraR6Altura,
  avaliarRegraR8DroneInviavel,
  avaliarSemaforosPapel,
  calcCapacidadeTeorica,
} from '../calc';
import { DEFAULT_LIMIARES } from '../data/limiares';
import { GoldenTestResult, Language } from '../types/calculator';
import {
  applyIsoNozzlePreset,
  calculateBarometricPressureKpa,
  calculateCalibration,
  calculateDeltaT,
  calculateDilutionTank,
  calculateDroneSprayer,
  calculateDropletUniformity,
  calculateNozzles,
  calculateOperationSim,
  calculatePsychrometricWetBulb,
  calculateSpeedCapacity,
  calculateWeatherDeltaT,
  getInitialExampleInputs,
  saturationVaporPressureKpa,
  validateDropletSamples,
  validateInputs,
} from './calculations';
import { formatNumber, parseStrictNumber } from './formatting';

function approxEqual(a: number | null | undefined, b: number, tol = 0.01): boolean {
  if (a === null || a === undefined || !Number.isFinite(a)) return false;
  return Math.abs(a - b) <= tol;
}

export function runGoldenTests(lang: Language = 'pt'): GoldenTestResult[] {
  const f = (n: number | null | undefined, d = 2) =>
    formatNumber(n, lang, d, { trimTrailingZeros: false });
  const results: GoldenTestResult[] = [];

  // 1..13: Casos dourados originais preservados
  {
    const inp = getInitialExampleInputs('pt');
    inp.nozzleFlow = '1,00';
    inp.speed = '8,0';
    inp.nozzleSpacing = '0,50';
    inp.targetVolume = '150';
    const errs = validateInputs(inp, 'pt');
    const res = calculateCalibration(inp, 'pt', errs);
    const pass =
      res.valid &&
      approxEqual(res.actualVolume, 150.0, 0.05) &&
      approxEqual(res.deviationPct, 0.0, 0.05) &&
      approxEqual(res.requiredNozzleFlow, 1.0, 0.005) &&
      res.withinTolerance === true;

    results.push({
      id: 'GT-01',
      category: lang === 'pt' ? 'Calibração' : 'Calibration',
      namePt: 'Taxa exata (q=1,00 L/min, v=8 km/h, e=0,50 m)',
      nameEn: 'Exact rate (q=1.00 L/min, v=8 km/h, e=0.50 m)',
      expected: '150,0 L/ha (0,0%)',
      actual: `${f(res.actualVolume, 1)} L/ha (${f(res.deviationPct, 1)}%)`,
      passed: pass,
    });
  }

  {
    const inp = getInitialExampleInputs('pt');
    const errs = validateInputs(inp, 'pt');
    const res = calculateSpeedCapacity(inp, 'pt', errs);
    const pass =
      res.valid &&
      approxEqual(res.speedKmh, 8.0, 0.01) &&
      approxEqual(res.speedMs, 2.2222, 0.01) &&
      approxEqual(res.effectiveCapacity, 13.44, 0.01) &&
      approxEqual(res.timePerHaMin, 4.464, 0.02) &&
      approxEqual(res.areaIn8h, 107.52, 0.05);

    results.push({
      id: 'GT-02',
      category: lang === 'pt' ? 'Velocidade' : 'Speed',
      namePt: 'Pista 100 m / 45 s, barra 24 m, Ef 70%',
      nameEn: '100 m / 45 s course, 24 m boom, 70% eff.',
      expected: '8,00 km/h · Ce 13,44 ha/h',
      actual: `${f(res.speedKmh, 2)} km/h · Ce ${f(res.effectiveCapacity, 2)} ha/h`,
      passed: pass,
    });
  }

  {
    const inp = getInitialExampleInputs('pt');
    const errs = validateInputs(inp, 'pt');
    const res = calculateNozzles(inp, 'pt', errs);
    const pass =
      res.valid &&
      approxEqual(res.requiredFlowPerNozzle, 1.0, 0.005) &&
      approxEqual(res.correctedNominalFlow, 1.0, 0.005) &&
      approxEqual(res.regulationDeviationPct, 0.0, 0.05) &&
      approxEqual(res.requiredPressure, 3.0, 0.01) &&
      res.nozzleCount === 48 &&
      approxEqual(res.totalBoomFlow, 48.0, 0.05);

    results.push({
      id: 'GT-03',
      category: lang === 'pt' ? 'Bicos (Regulagem)' : 'Nozzles (Reg.)',
      namePt: 'Nominal 1,00 @ 3,0 bar, P_trab 3,0 bar, req 1,00',
      nameEn: 'Nominal 1.00 @ 3.0 bar, P_work 3.0 bar, req 1.00',
      expected: 'Reg. 0,0% · P_nec 3,00 bar · 48 bicos',
      actual: `Reg. ${f(res.regulationDeviationPct, 1)}% · P_nec ${f(res.requiredPressure, 2)} bar · ${res.nozzleCount ?? '-'}`,
      passed: pass,
    });
  }

  {
    const inp = getInitialExampleInputs('pt');
    inp.nominalNozzleFlow = '0,80';
    inp.referencePressure = '3,0';
    inp.workingPressure = '4,0';
    inp.measuredNozzleFlow = '0,92';
    const errs = validateInputs(inp, 'pt');
    const res = calculateNozzles(inp, 'pt', errs);
    const expectedNomCorr = 0.8 * Math.sqrt(4 / 3);
    const expectedReqP = 3.0 * Math.pow(1.0 / 0.8, 2);
    const pass =
      res.valid &&
      approxEqual(res.correctedNominalFlow, expectedNomCorr, 0.005) &&
      approxEqual(res.requiredPressure, expectedReqP, 0.02);

    results.push({
      id: 'GT-04',
      category: lang === 'pt' ? 'Bicos (Regulagem)' : 'Nozzles (Reg.)',
      namePt: 'Correção pressão (0,80 @ 3,0 bar → 4,0 bar)',
      nameEn: 'Pressure correction (0.80 @ 3.0 bar → 4.0 bar)',
      expected: `${f(expectedNomCorr, 2)} L/min · P_nec ${f(expectedReqP, 2)} bar`,
      actual: `${f(res.correctedNominalFlow, 2)} L/min · P_nec ${f(res.requiredPressure, 2)} bar`,
      passed: pass,
    });
  }

  {
    const inp = getInitialExampleInputs('pt');
    const errs = validateInputs(inp, 'pt');
    const res = calculateNozzles(inp, 'pt', errs);
    const pass =
      res.valid &&
      approxEqual(res.wearPct, 14.0, 0.05) &&
      res.needsReplacement === true &&
      res.possibleClog === false;

    results.push({
      id: 'GT-05',
      category: lang === 'pt' ? 'Bicos (Desgaste)' : 'Nozzles (Wear)',
      namePt: 'Desgaste +14,0% (medida 1,14 vs nom. corr. 1,00)',
      nameEn: 'Wear +14.0% (measured 1.14 vs corr. nom. 1.00)',
      expected: '+14,0% (trocar)',
      actual: `${res.wearPct !== null ? (res.wearPct > 0 ? '+' : '') + f(res.wearPct, 1) : '-'}% (${res.needsReplacement ? 'trocar' : 'ok'})`,
      passed: pass,
    });
  }

  {
    const inp = getInitialExampleInputs('pt');
    const errs = validateInputs(inp, 'pt');
    const res = calculateDilutionTank(inp, 'pt', errs);
    const pass =
      res.valid &&
      approxEqual(res.totalSprayMix, 15000, 0.1) &&
      approxEqual(res.totalProduct, 250, 0.01) &&
      approxEqual(res.totalWater, 14750, 0.1) &&
      res.totalLoadsCount === 8 &&
      res.fullTanksCount === 7 &&
      approxEqual(res.productPerFullTank, 33.3333, 0.02) &&
      approxEqual(res.waterPerFullTank, 1966.6667, 0.05) &&
      approxEqual(res.partialLoadMix, 1000, 0.1) &&
      approxEqual(res.partialLoadProduct, 16.6667, 0.02) &&
      approxEqual(res.partialLoadWater, 983.3333, 0.05);

    results.push({
      id: 'GT-06',
      category: lang === 'pt' ? 'Diluição (L/ha)' : 'Dilution (L/ha)',
      namePt: '2,5 L/ha, 150 L/ha, 100 ha, tanque 2000 L',
      nameEn: '2.5 L/ha, 150 L/ha, 100 ha, 2000 L tank',
      expected: '15.000 L · 250 L · 14.750 L · 8 cargas',
      actual: `${f(res.totalSprayMix, 0)} L · ${f(res.totalProduct, 0)} L · ${f(res.totalWater, 0)} L · ${res.totalLoadsCount ?? '-'}`,
      passed: pass,
    });
  }

  {
    const inp = getInitialExampleInputs('pt');
    inp.productDoseUnit = 'kg/ha';
    const errs = validateInputs(inp, 'pt');
    const res = calculateDilutionTank(inp, 'pt', errs);
    const pass =
      res.valid &&
      approxEqual(res.totalSprayMix, 15000, 0.1) &&
      approxEqual(res.totalProduct, 250, 0.01) &&
      approxEqual(res.totalWater, 15000, 0.1) &&
      approxEqual(res.waterPerFullTank, 2000, 0.01) &&
      approxEqual(res.partialLoadWater, 1000, 0.01);

    results.push({
      id: 'GT-07',
      category: lang === 'pt' ? 'Diluição (kg/ha)' : 'Dilution (kg/ha)',
      namePt: 'Dose sólida 2,5 kg/ha não subtrai massa da água',
      nameEn: 'Solid dose 2.5 kg/ha does not subtract mass from water',
      expected: '250 kg · Água 15.000 L · 2.000 L/tanque',
      actual: `${f(res.totalProduct, 0)} kg · ${f(res.totalWater, 0)} L · ${f(res.waterPerFullTank, 0)} L`,
      passed: pass,
    });
  }

  {
    // Método único (psicrometria FAO-56 do motor). Antes (Magnus iterativo): P 89,87 kPa, Tw 19,85, ΔT 6,15.
    const p1000 = calculateBarometricPressureKpa(1000);
    const tw1000 = calculatePsychrometricWetBulb(26.0, 58, 1000);
    const dt1000 = calculateDeltaT(26.0, tw1000);
    const esT = saturationVaporPressureKpa(26.0);
    const ea = 0.58 * esT;
    const gamma = 0.000665 * p1000;
    const residual = Math.abs(
      saturationVaporPressureKpa(tw1000) - gamma * (26.0 - tw1000) - ea
    );

    const inp = getInitialExampleInputs('pt');
    inp.temperature = '26,0';
    inp.humidity = '58';
    inp.altitude = '1000';
    const errs = validateInputs(inp, 'pt');
    const res = calculateWeatherDeltaT(inp, 'pt', errs);

    const pass =
      res.valid &&
      approxEqual(res.pressureKpa, 90.047, 0.02) &&
      approxEqual(res.wetBulbTemp, 19.856, 0.02) &&
      approxEqual(res.deltaT, 6.144, 0.02) &&
      residual < 1e-6 &&
      approxEqual(dt1000, res.deltaT ?? 0, 1e-6);

    results.push({
      id: 'GT-08',
      category: lang === 'pt' ? 'Psicrometria' : 'Psychrometry',
      namePt: 'Altitude 1000 m (T=26,0 °C, UR=58%)',
      nameEn: 'Altitude 1000 m (T=26.0 °C, RH=58%)',
      expected: `P ${f(90.05, 2)} kPa · Tw ${f(19.86, 2)} °C · ΔT ${f(6.14, 2)} °C`,
      actual: `P ${f(res.pressureKpa, 2)} kPa · Tw ${f(res.wetBulbTemp, 2)} °C · ΔT ${f(res.deltaT, 2)} °C`,
      passed: pass,
    });
  }

  {
    const inp = getInitialExampleInputs('pt');
    const errs = validateInputs(inp, 'pt');
    const res = calculateOperationSim(inp, 'pt', errs);
    const pass =
      res.valid &&
      approxEqual(res.totalSprayMix, 15000, 0.1) &&
      res.totalLoads === 8 &&
      res.refillStops === 7 &&
      approxEqual(res.applicationTimeHours, 7.4405, 0.01) &&
      approxEqual(res.totalTimeHours, 9.7738, 0.01) &&
      approxEqual(res.autonomyAreaPerTank, 13.3333, 0.02) &&
      approxEqual(res.autonomyTimePerTankMin, 59.5238, 0.05);

    results.push({
      id: 'GT-09',
      category: lang === 'pt' ? 'Simulação' : 'Simulation',
      namePt: '100 ha, 150 L/ha, tanque 2000 L, Ce 13,44 ha/h, 20 min',
      nameEn: '100 ha, 150 L/ha, 2000 L tank, Ce 13.44 ha/h, 20 min',
      expected: '7 reabast. · 7,44 h aplic. · 9,77 h total',
      actual: `${res.refillStops ?? '-'} reabast. · ${f(res.applicationTimeHours, 2)} h · ${f(res.totalTimeHours, 2)} h`,
      passed: pass,
    });
  }

  {
    const pPtOk = parseStrictNumber('1,04', 'pt');
    const pPtRejectDot = parseStrictNumber('1.04', 'pt');
    const pPtRejectEmpty = parseStrictNumber('', 'pt');
    const pPtRejectSci = parseStrictNumber('1e3', 'pt');
    const pPtRejectThousand = parseStrictNumber('1.000,5', 'pt');
    const pEnOk = parseStrictNumber('1.04', 'en');
    const pEnRejectComma = parseStrictNumber('1,04', 'en');

    const badComboInp = getInitialExampleInputs('pt');
    badComboInp.productDose = '200';
    badComboInp.sprayVolume = '150';
    const badComboErrs = validateInputs(badComboInp, 'pt');

    const pass =
      pPtOk.ok &&
      approxEqual(pPtOk.value, 1.04, 1e-6) &&
      !pPtRejectDot.ok &&
      pPtRejectDot.code === 'E002' &&
      !pPtRejectEmpty.ok &&
      pPtRejectEmpty.code === 'E001' &&
      !pPtRejectSci.ok &&
      pPtRejectSci.code === 'E002' &&
      !pPtRejectThousand.ok &&
      pPtRejectThousand.code === 'E002' &&
      pEnOk.ok &&
      approxEqual(pEnOk.value, 1.04, 1e-6) &&
      !pEnRejectComma.ok &&
      pEnRejectComma.code === 'E002' &&
      badComboErrs.productDose?.code === 'E005';

    results.push({
      id: 'GT-10',
      category: lang === 'pt' ? 'Parser/Validação' : 'Parser/Validation',
      namePt: 'Parser estrito PT/EN e códigos E001-E005',
      nameEn: 'Strict PT/EN parser and E001-E005 error codes',
      expected: 'E001/E002/E005 ok',
      actual: pass ? 'E001/E002/E005 ok' : 'Falha / Fail',
      passed: pass,
    });
  }

  {
    const inp = getInitialExampleInputs('pt');
    const errs = validateInputs(inp, 'pt');
    const res = calculateDroneSprayer(inp, 'pt', errs);
    const pass =
      res.valid &&
      approxEqual(res.totalRequiredFlow, 2.4, 0.005) &&
      approxEqual(res.areaPerTank, 4.0, 0.005) &&
      approxEqual(res.sprayTimePerTankMin, 16.6667, 0.02) &&
      approxEqual(res.theoreticalCapacity, 14.4, 0.01);

    results.push({
      id: 'GT-11',
      category: lang === 'pt' ? 'Drone pulverizador' : 'Spray Drone',
      namePt: '10 L/ha, 24,0 km/h, faixa 6,0 m, tanque 40 L',
      nameEn: '10 L/ha, 24.0 km/h, 6.0 m swath, 40 L tank',
      expected: `${f(2.4, 2)} L/min · ${f(4.0, 2)} ha · ${f(16.67, 2)} min · ${f(14.4, 2)} ha/h`,
      actual: `${f(res.totalRequiredFlow, 2)} L/min · ${f(res.areaPerTank, 2)} ha · ${f(res.sprayTimePerTankMin, 2)} min · ${f(res.theoreticalCapacity, 2)} ha/h`,
      passed: pass,
    });
  }

  {
    const inp = getInitialExampleInputs('pt');
    inp.nominalNozzleFlow = '0,80';
    inp.referencePressure = '2,5';
    const patch = applyIsoNozzlePreset('025', 'pt');
    const merged = { ...inp, ...patch };
    const errs = validateInputs(merged, 'pt');
    const res = calculateNozzles(merged, 'pt', errs);
    const patchEn = applyIsoNozzlePreset('025', 'en');
    const pass =
      merged.nozzleIsoCode === '025' &&
      merged.nominalNozzleFlow === '1,00' &&
      merged.referencePressure === '3,0' &&
      patchEn.nominalNozzleFlow === '1.00' &&
      patchEn.referencePressure === '3.0' &&
      res.valid &&
      approxEqual(res.correctedNominalFlow, 1.0, 0.005) &&
      approxEqual(res.wearPct, 14.0, 0.05) &&
      approxEqual(res.rowsCoveredByBoom, 48.0, 0.01);

    results.push({
      id: 'GT-12',
      category: lang === 'pt' ? 'Pontas ISO' : 'ISO Nozzles',
      namePt: 'Mapeamento ISO 025 roxo → 1,00 L/min a 3,0 bar (48 linhas)',
      nameEn: 'ISO 025 purple preset → 1.00 L/min at 3.0 bar (48 rows)',
      expected: `${f(1.0, 2)} L/min @ ${f(3.0, 1)} bar · 48`,
      actual: `${lang === 'pt' ? merged.nominalNozzleFlow : patchEn.nominalNozzleFlow} L/min @ ${lang === 'pt' ? merged.referencePressure : patchEn.referencePressure} bar · ${f(res.rowsCoveredByBoom, 0)}`,
      passed: pass,
    });
  }

  {
    const inp = getInitialExampleInputs('pt');
    const errs = validateInputs(inp, 'pt');
    const sampleErrs = validateDropletSamples(inp.dropletSamples, 'pt');
    const res = calculateDropletUniformity(inp, 'pt', errs, sampleErrs);

    const singleInp = getInitialExampleInputs('pt');
    singleInp.dropletSamples = [singleInp.dropletSamples[0]];
    const singleErrs = validateInputs(singleInp, 'pt');
    const singleSampleErrs = validateDropletSamples(singleInp.dropletSamples, 'pt');
    const singleRes = calculateDropletUniformity(
      singleInp,
      'pt',
      singleErrs,
      singleSampleErrs
    );

    const pass =
      res.valid &&
      res.sampleCount === 4 &&
      approxEqual(res.densityMean, 61.5, 0.01) &&
      approxEqual(res.densityMin, 55.0, 0.01) &&
      approxEqual(res.densityMax, 71.0, 0.01) &&
      approxEqual(res.densityStdDev, 6.9522, 0.01) &&
      approxEqual(res.densityCvPct, 11.3044, 0.05) &&
      approxEqual(res.coverageMean, 12.3, 0.01) &&
      res.targetDensity === null &&
      res.targetCoverage === null &&
      singleRes.valid &&
      singleRes.sampleCount === 1 &&
      approxEqual(singleRes.densityMean, 62.0, 0.01) &&
      singleRes.densityStdDev === null &&
      singleRes.densityCvPct === null &&
      singleRes.coverageCvPct === null;

    results.push({
      id: 'GT-13',
      category: lang === 'pt' ? 'Uniformidade/Gotas' : 'Uniformity/Droplets',
      namePt: '4 cartões (62, 58, 71, 55 em 1,00 cm²) + 1 amostra sem CV',
      nameEn: '4 cards (62, 58, 71, 55 in 1.00 cm²) + 1-sample null CV',
      expected: `${f(61.5, 1)} gotas/cm² · CV ${f(11.3, 1)}% · Cob. ${f(12.3, 1)}%`,
      actual: `${f(res.densityMean, 1)} · CV ${f(res.densityCvPct, 1)}% · Cob. ${f(res.coverageMean, 1)}%`,
      passed: pass,
    });
  }

  // ==============================================================
  // SEÇÃO 12 — CASOS DE TESTE DA ESPECIFICAÇÃO EXECUTÁVEL (T1–T10)
  // ==============================================================

  // T1 Barra: Q=120, v=12, e=0.50, n=36 -> q=1.20, L=18.0, qTot=43.2, Vesp(30s)=600, C=21.6, Pnec=3.00 bar (ISO 03)
  {
    const q = calcVazaoBico(120, 12, 0.5);
    const L = calcLarguraBarra(36, 0.5);
    const qTot = calcVazaoTotal(36, q);
    const vesp = calcVolumeEsperadoColeta(q, 30);
    const C = calcCapacidadeTeorica(12, L, 100);
    const pNec = calcPressaoNecessaria(1.2, 3.0, q);
    const pass =
      approxEqual(q, 1.2, 0.005) &&
      approxEqual(L, 18.0, 0.01) &&
      approxEqual(qTot, 43.2, 0.01) &&
      approxEqual(vesp, 600, 0.1) &&
      approxEqual(C, 21.6, 0.01) &&
      approxEqual(pNec, 3.0, 0.01);

    results.push({
      id: 'SPEC-T1',
      category: lang === 'pt' ? 'Spec T1 (Barra)' : 'Spec T1 (Boom)',
      namePt: 'Q=120 L/ha, v=12 km/h, e=0,50 m, n=36 → ISO 03 @ 3,00 bar',
      nameEn: 'Q=120 L/ha, v=12 km/h, e=0.50 m, n=36 → ISO 03 @ 3.00 bar',
      expected: 'q=1,20 · L=18,0 · qTot=43,2 · Vesp=600 · C=21,6',
      actual: `q=${f(q, 2)} · L=${f(L, 1)} · qTot=${f(qTot, 1)} · Vesp=${f(vesp, 0)} · C=${f(C, 1)}`,
      passed: pass,
    });
  }

  // T2 Velocidade + coleta: 50m/15s -> 12.0 km/h; 8 bicos 30s -> qMedia=1.214, bico 7 dNom=+11.67% (vermelho), dMed=+10.40%, Qreal=121.4 (verde)
  {
    const { speedKmh } = calcVelocidadeReal(50, [15]);
    const mls = [590, 605, 598, 612, 600, 585, 670, 595];
    const flows = mls.map((ml) => calcVazaoColeta(ml, 30));
    const qMed = flows.reduce((a, b) => a + b, 0) / flows.length;
    const d7 = calcDesviosBico(flows[6], 1.2, qMed);
    const r5_7 = avaliarRegraR5BicoColeta(7, d7.dNomPct, DEFAULT_LIMIARES);
    const qReal = calcTaxa(qMed, speedKmh, 0.5);
    const pass =
      approxEqual(speedKmh, 12.0, 0.01) &&
      approxEqual(qMed, 1.21375, 0.005) &&
      approxEqual(d7.dNomPct, 11.67, 0.05) &&
      approxEqual(d7.dMedPct, 10.4, 0.05) &&
      r5_7.nivel === 'vermelho' &&
      approxEqual(qReal, 121.375, 0.1);

    results.push({
      id: 'SPEC-T2',
      category: lang === 'pt' ? 'Spec T2 (Coleta)' : 'Spec T2 (Collection)',
      namePt: '50 m/15 s + coleta 8 bicos (bico 7 = 670 mL → +11,67% R5)',
      nameEn: '50 m/15 s + 8-nozzle collection (nozzle 7 = 670 mL → +11.67% R5)',
      expected: '12,0 km/h · qMed=1,21 · +11,67% (vermelho) · Qreal=121,4',
      actual: `${f(speedKmh, 1)} · qMed=${f(qMed, 2)} · +${f(d7.dNomPct, 2)}% (${r5_7.nivel}) · Q=${f(qReal, 1)}`,
      passed: pass,
    });
  }

  // T3 Troca de pressão: bico 02 (0.80 @ 3 bar) -> 2 bar=0.65, 4 bar=0.92; P para 0.90 = 3.80 bar = 55.11 psi = 380 kPa
  {
    const q2 = calcVazaoPorPressao(0.8, 3, 2);
    const q4 = calcVazaoPorPressao(0.8, 3, 4);
    const p090 = calcPressaoNecessaria(0.8, 3, 0.9);
    const pPsi = barToPsi(p090);
    const pKpa = barToKpa(p090);
    const pass =
      approxEqual(q2, 0.6532, 0.01) &&
      approxEqual(q4, 0.9238, 0.01) &&
      approxEqual(p090, 3.7969, 0.01) &&
      approxEqual(pPsi, 55.07, 0.1) &&
      approxEqual(pKpa, 379.69, 0.5);

    results.push({
      id: 'SPEC-T3',
      category: lang === 'pt' ? 'Spec T3 (Pressão)' : 'Spec T3 (Pressure)',
      namePt: 'Bico 02 @ 2 e 4 bar + P para 0,90 L/min',
      nameEn: 'Tip 02 @ 2 & 4 bar + P for 0.90 L/min',
      expected: '0,65 · 0,92 L/min · 3,80 bar · 380 kPa',
      actual: `${f(q2, 2)} · ${f(q4, 2)} L/min · ${f(p090, 2)} bar · ${f(pKpa, 0)} kPa`,
      passed: pass,
    });
  }

  // T4 Papel: 45, 52, 38, 60, 30 gotas/cm²; fungicida sistêmico -> mean=45.0, s=11.70, CV=26.0%, D1 no cartão 5
  {
    const dens = [45, 52, 38, 60, 30];
    const st = calcEstatistica(dens);
    const sem = avaliarSemaforosPapel({
      tipoProduto: 'fungicidaSist',
      densityMean: st.mean,
      coverageMean: 12,
      densityCvPct: st.cvPct,
      sampleCount: dens.length,
      limiares: DEFAULT_LIMIARES,
    });
    const diag = diagnosticarPapel({
      samples: dens.map((d, i) => ({
        id: `t4-${i}`,
        position: `P${i + 1}`,
        posicaoX: i,
        estrato: 'medio',
        repeticao: 1,
        count: d,
        areaCm2: 1,
        coveragePct: 12,
        densityPerCm2: d,
        stainDiameterMm: null,
        dmvUm: null,
        isControlCard: false,
      })),
      tipoProduto: 'fungicidaSist',
      espacamentoBicosM: 0.5,
      recobrimentoR: 2,
      limiares: DEFAULT_LIMIARES,
    });
    const hasD1Card5 = diag.some(
      (d) => d.codigo === 'D1' && d.cartoesAfetados.includes(5)
    );
    const pass =
      approxEqual(st.mean, 45.0, 0.01) &&
      approxEqual(st.stdDev, 11.7047, 0.01) &&
      approxEqual(st.cvPct, 26.01, 0.05) &&
      st.min === 30 &&
      st.max === 60 &&
      st.amplitude === 30 &&
      sem.densitySemaforo?.nivel === 'vermelho' &&
      sem.cvSemaforo?.nivel === 'vermelho' &&
      hasD1Card5;

    results.push({
      id: 'SPEC-T4',
      category: lang === 'pt' ? 'Spec T4 (Papel)' : 'Spec T4 (Paper)',
      namePt: '5 cartões (45, 52, 38, 60, 30) fungicida sistêmico + D1',
      nameEn: '5 cards (45, 52, 38, 60, 30) systemic fungicide + D1',
      expected: 'x̄=45,0 · s=11,70 · CV=26,0% · D1(#5)',
      actual: `x̄=${f(st.mean, 1)} · s=${f(st.stdDev, 2)} · CV=${f(st.cvPct, 1)}% · D1=${hasD1Card5 ? '#5' : '-'}`,
      passed: pass,
    });
  }

  // T5 Drone: Q=15, L=7, vm=6 m/s (21.6 km/h), 2 atom, tanque 40, area 50 -> qTot=3.78, qa=1.89, Avoo=2.67, t=10.58, 19 voos, C=15.12
  {
    const d5 = calcDronePulverizador({
      taxaLHa: 15,
      velocidadeKmh: msToKmh(6),
      faixaM: 7,
      capacidadeTanqueL: 40,
      numAtomizadores: 2,
      vazaoMaxSistemaLMin: 16,
      areaHa: 50,
    });
    const r8 = avaliarRegraR8DroneInviavel({
      qTot: d5.qTotLMin,
      qMax: 16,
      vMaxMs: d5.vmMaxMs,
      vMaxKmh: d5.vkMaxKmh,
    });
    const pass =
      approxEqual(d5.qTotLMin, 3.78, 0.01) &&
      approxEqual(d5.qaLMin, 1.89, 0.01) &&
      approxEqual(d5.areaPorVooHa, 2.6667, 0.01) &&
      approxEqual(d5.tempoPorVooMin, 10.582, 0.02) &&
      d5.numVoos === 19 &&
      approxEqual(d5.capacidadeTeoricaHaH, 15.12, 0.01) &&
      r8.nivel === 'verde';

    results.push({
      id: 'SPEC-T5',
      category: lang === 'pt' ? 'Spec T5 (Drone)' : 'Spec T5 (Drone)',
      namePt: 'T50 (2 atom.): 15 L/ha, 7 m, 6 m/s, 40 L, 50 ha',
      nameEn: 'T50 (2 atomizers): 15 L/ha, 7 m, 6 m/s, 40 L, 50 ha',
      expected: '3,78 L/min · 2,67 ha · 10,58 min · 19 voos · 15,12 ha/h',
      actual: `${f(d5.qTotLMin, 2)} · ${f(d5.areaPorVooHa, 2)} · ${f(d5.tempoPorVooMin, 2)} · ${d5.numVoos} · ${f(d5.capacidadeTeoricaHaH, 2)}`,
      passed: pass,
    });
  }

  // T6 Calda: 2000 L (100%), Q=100, A=85, D=0.5 L/ha -> Atq=20.00, Vtot=8500, N=5 (ult 500 L=5.00 ha), Ptq=10.00, Pult=2.50, Ptot=42.50, conc=0.50%
  {
    const c6 = calcCaldaTanque({
      volumeTanqueL: 2000,
      volumeUtilPct: 100,
      taxaLHa: 100,
      areaHa: 85,
      produtos: [
        { id: 'p1', nome: 'Produto', dose: 0.5, unit: 'L/ha', formulacao: '' },
      ],
    });
    const p = c6.produtos[0];
    const pass =
      approxEqual(c6.areaPorTanqueHa, 20.0, 0.01) &&
      approxEqual(c6.caldaTotalL, 8500, 0.1) &&
      c6.totalCargas === 5 &&
      approxEqual(c6.ultimaCargaL, 500, 0.1) &&
      approxEqual(c6.areaUltimaHa, 5.0, 0.01) &&
      approxEqual(p.porTanqueCheio, 10.0, 0.01) &&
      approxEqual(p.naUltimaCarga, 2.5, 0.01) &&
      approxEqual(p.total, 42.5, 0.01) &&
      approxEqual(p.concentracaoPct, 0.5, 0.01);

    results.push({
      id: 'SPEC-T6',
      category: lang === 'pt' ? 'Spec T6 (Calda)' : 'Spec T6 (Tank Mix)',
      namePt: '2000 L, 100 L/ha, 85 ha, 0,5 L/ha → 5 cargas e 0,50% v/v',
      nameEn: '2000 L, 100 L/ha, 85 ha, 0.5 L/ha → 5 loads & 0.50% v/v',
      expected: '8500 L · 5 cargas · 10,00 / 2,50 / 42,50 L · 0,50%',
      actual: `${f(c6.caldaTotalL, 0)} L · ${c6.totalCargas} · ${f(p.porTanqueCheio, 2)} / ${f(p.naUltimaCarga, 2)} / ${f(p.total, 2)} · ${f(p.concentracaoPct, 2)}%`,
      passed: pass,
    });
  }

  // T7 Clima: T=32, UR=45%, vento 12, bicoIndAr=não, 0 m -> Tw=22.73, Delta T=9.27 (amarelo), T/UR/Vento/Geral vermelhos
  // Método único (psicrometria FAO-56 do motor). Antes (Stull 0 m): Tw 23,07 e ΔT 8,93.
  {
    const c7 = avaliarClima(
      {
        temperaturaC: 32,
        umidadePct: 45,
        ventoKmh: 12,
        ventoEmDirecaoAreaSensivel: false,
        ceuLimpo: false,
        periodo: 'tarde',
        bicoIndAr: false,
        altitudeM: 0,
      },
      DEFAULT_LIMIARES
    );
    const pass =
      approxEqual(c7.wetBulbTemp, 22.73, 0.02) &&
      approxEqual(c7.deltaT, 9.27, 0.05) &&
      c7.parametros.deltaT.nivel === 'amarelo' &&
      c7.parametros.temperatura.nivel === 'vermelho' &&
      c7.parametros.umidade.nivel === 'vermelho' &&
      c7.parametros.vento.nivel === 'vermelho' &&
      c7.overallLevel === 'vermelho';

    results.push({
      id: 'SPEC-T7',
      category: lang === 'pt' ? 'Spec T7 (Clima)' : 'Spec T7 (Weather)',
      namePt: 'Psicrometria T=32 °C, UR=45%, vento 12 km/h → Tw=22,73 °C, ΔT=9,3 °C',
      nameEn: 'Psychrometry T=32 °C, RH=45%, wind 12 km/h → Tw=22.73 °C, ΔT=9.3 °C',
      expected: 'Tw=22,73 °C · ΔT=9,3 °C (amarelo) · Geral vermelho',
      actual: `Tw=${f(c7.wetBulbTemp, 2)} °C · ΔT=${f(c7.deltaT, 1)} °C (${c7.parametros.deltaT.nivel}) · ${c7.overallLevel}`,
      passed: pass,
    });
  }

  // T8 Drone inviável: Q=60, L=7, vm=7 m/s (25.2 km/h), qMax=16 -> qTot=17.64 (vermelho R8), vMax=6.35 m/s; com qMax=24 -> verde
  {
    const d8a = calcDronePulverizador({
      taxaLHa: 60,
      velocidadeKmh: msToKmh(7),
      faixaM: 7,
      capacidadeTanqueL: 40,
      numAtomizadores: 2,
      vazaoMaxSistemaLMin: 16,
      areaHa: 10,
    });
    const r8a = avaliarRegraR8DroneInviavel({
      qTot: d8a.qTotLMin,
      qMax: 16,
      vMaxMs: d8a.vmMaxMs,
      vMaxKmh: d8a.vkMaxKmh,
    });
    const r8b = avaliarRegraR8DroneInviavel({
      qTot: d8a.qTotLMin,
      qMax: 24,
      vMaxMs: (24 * 600) / (60 * 7) / 3.6,
      vMaxKmh: (24 * 600) / (60 * 7),
    });
    const pass =
      approxEqual(d8a.qTotLMin, 17.64, 0.01) &&
      approxEqual(d8a.vmMaxMs, 6.35, 0.01) &&
      approxEqual(d8a.vkMaxKmh, 22.86, 0.02) &&
      r8a.nivel === 'vermelho' &&
      r8b.nivel === 'verde';

    results.push({
      id: 'SPEC-T8',
      category: lang === 'pt' ? 'Spec T8 (Drone R8)' : 'Spec T8 (Drone R8)',
      namePt: 'Taxa inviável 60 L/ha @ 7 m/s (2 vs 4 atomizadores)',
      nameEn: 'Infeasible rate 60 L/ha @ 7 m/s (2 vs 4 atomizers)',
      expected: '17,64 L/min (vermelho R8) · vMax=6,35 m/s · 4 atom=verde',
      actual: `${f(d8a.qTotLMin, 2)} (${r8a.nivel}) · vMax=${f(d8a.vmMaxMs, 2)} · 4 atom=${r8b.nivel}`,
      passed: pass,
    });
  }

  // T9 Altura: 110° e=0.50 -> hMin=0.35, hRec=0.50; h=0.30 -> w=0.86, R=1.71 (vermelho R6); 80° -> hMin=0.60, hRec=0.75
  {
    const g110 = calcGeometriaAltura(0.3, 0.5, 110);
    const r6 = avaliarRegraR6Altura(0.3, g110.hMinM, g110.hRecM, DEFAULT_LIMIARES);
    const g80 = calcGeometriaAltura(0.75, 0.5, 80);
    const pass =
      approxEqual(g110.hMinM, 0.35, 0.01) &&
      approxEqual(g110.hRecM, 0.5, 0.01) &&
      approxEqual(g110.wM, 0.86, 0.01) &&
      approxEqual(g110.recobrimentoR, 1.71, 0.01) &&
      r6.nivel === 'vermelho' &&
      approxEqual(g80.hMinM, 0.6, 0.01) &&
      approxEqual(g80.hRecM, 0.75, 0.01);

    results.push({
      id: 'SPEC-T9',
      category: lang === 'pt' ? 'Spec T9 (Altura)' : 'Spec T9 (Boom Height)',
      namePt: 'Altura 110°/80° (hMin, hRec, w, R=1,71 vermelho R6)',
      nameEn: 'Height 110°/80° (hMin, hRec, w, R=1.71 red R6)',
      expected: '110°: 0,35/0,50 (w=0,86 R=1,71) · 80°: 0,60/0,75',
      actual: `110°: ${f(g110.hMinM, 2)}/${f(g110.hRecM, 2)} (w=${f(g110.wM, 2)} R=${f(g110.recobrimentoR, 2)}) · 80°: ${f(g80.hMinM, 2)}/${f(g80.hRecM, 2)}`,
      passed: pass,
    });
  }

  // T10 Conversões: 3 bar=300 kPa=43.51 psi; 40 psi=2.76 bar; 6 m/s=21.6 km/h; 0.8 L/min=800 mL/min
  {
    const kpa = barToKpa(3);
    const psi = barToPsi(3);
    const bar40 = psiToBar(40);
    const kmh = msToKmh(6);
    const mlm = lMinToMlMin(0.8);
    const pass =
      approxEqual(kpa, 300, 0.01) &&
      approxEqual(psi, 43.51, 0.01) &&
      approxEqual(bar40, 2.76, 0.01) &&
      approxEqual(kmh, 21.6, 0.01) &&
      approxEqual(mlm, 800, 0.01);

    results.push({
      id: 'SPEC-T10',
      category: lang === 'pt' ? 'Spec T10 (Unidades)' : 'Spec T10 (Units)',
      namePt: 'Conversões bar/kPa/psi, m/s→km/h, L/min→mL/min',
      nameEn: 'Conversions bar/kPa/psi, m/s→km/h, L/min→mL/min',
      expected: '300 kPa · 43,51 psi · 2,76 bar · 21,6 km/h · 800 mL/min',
      actual: `${f(kpa, 0)} kPa · ${f(psi, 2)} psi · ${f(bar40, 2)} bar · ${f(kmh, 1)} km/h · ${f(mlm, 0)} mL/min`,
      passed: pass,
    });
  }

  // GT-14: Heatmap da simulação com perfil uniforme, sobreposição 0% e erro guiagem 0 m → CV = 0,0%
  {
    const inp = getInitialExampleInputs('pt');
    inp.simNozzleProfile = 'uniforme';
    inp.simPassWidth = '24,0';
    inp.simPassOverlapPct = '0,0';
    inp.simGuidanceError = '0,00';
    const errs = validateInputs(inp, 'pt');
    const simRes = calculateOperationSim(inp, 'pt', errs);
    const directHm = calcSimulacaoMapa({
      larguraBarraM: 24,
      espacamentoBicosM: 0.5,
      alturaBarraM: 0.5,
      anguloLequeGraus: 110,
      perfil: 'uniforme',
      larguraPassadaM: 24,
      sobreposicaoPassadasPct: 0,
      erroGuiagemM: 0,
    });
    const hm = simRes.heatmap;
    const pass =
      simRes.valid &&
      hm !== null &&
      hm.valid &&
      hm.dxStepM <= 0.05 &&
      approxEqual(hm.cvPct, 0.0, 0.05) &&
      approxEqual(hm.meanPct, 100.0, 0.05) &&
      approxEqual(directHm.cvPct, 0.0, 1e-6);

    results.push({
      id: 'GT-14',
      category: lang === 'pt' ? 'Simulação (Mapa CV)' : 'Simulation (Map CV)',
      namePt: 'Perfil uniforme, 0% sobreposição, erro 0,00 m → CV = 0,0%',
      nameEn: 'Uniform profile, 0% overlap, 0.00 m guidance err → CV = 0.0%',
      expected: `CV ${f(0.0, 1)}% · Média ${f(100.0, 1)}%`,
      actual:
        hm && hm.valid
          ? `CV ${f(hm.cvPct, 1)}% · Média ${f(hm.meanPct, 1)}%`
          : '-',
      passed: pass,
    });
  }

  // GT-15: Erro de guiagem 0,30 m com perfil trapezoidal → grade <= 0,05 m, CV > 0 e média 100,0%
  {
    const inp = getInitialExampleInputs('pt');
    const errs = validateInputs(inp, 'pt');
    const simRes = calculateOperationSim(inp, 'pt', errs);
    const hm = simRes.heatmap;
    const pass =
      simRes.valid &&
      hm !== null &&
      hm.valid &&
      hm.dxStepM <= 0.05 &&
      approxEqual(hm.meanPct, 100.0, 0.05) &&
      hm.cvPct > 5 &&
      hm.minPct < 80 &&
      hm.maxPct > 140;

    results.push({
      id: 'GT-15',
      category: lang === 'pt' ? 'Simulação (Guiagem)' : 'Simulation (Guidance)',
      namePt: 'Erro de guiagem 0,30 m (trapezoidal) → CV > 0 e média 100,0%',
      nameEn: '0.30 m guidance error (trapezoidal) → CV > 0 & mean 100.0%',
      expected: `Média ${f(100.0, 1)}% · CV > ${f(5.0, 1)}%`,
      actual:
        hm && hm.valid
          ? `Média ${f(hm.meanPct, 1)}% · CV ${f(hm.cvPct, 1)}% (passo ${f(hm.dxStepM, 3)} m)`
          : '-',
      passed: pass,
    });
  }

  return results;
}
