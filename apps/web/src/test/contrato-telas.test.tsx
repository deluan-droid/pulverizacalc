/**
 * Contrato por tela de cálculo (as 8 telas):
 *  1. entrada completa dá resultado válido, com número;
 *  2. faltando um campo obrigatório o resultado fica bloqueado: sem número, sem selo,
 *     e a mensagem de bloqueio nomeia o campo;
 *  3. onde há limiar, mudar o limiar muda o selo ou o aviso.
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ScreenWorkspace } from '../components/ScreenWorkspace';
import { cloneDefaultLimiares, type LimiarKey } from '../data/limiares';
import { TRANSLATIONS } from '../i18n/translations';
import type { CalculatorInputs, Language, NumericInputKey } from '../types/calculator';
import {
  SCREEN_FIELDS,
  calculateAll,
  getInitialExampleInputs,
  validateDropletSamples,
  validateInputs,
} from '../utils/calculations';
import { mensagemBloqueio, rotuloCampo } from '../utils/rotulos';

const lang: Language = 'pt';

function calcula(inputs: CalculatorInputs, limiares = cloneDefaultLimiares()) {
  const errors = validateInputs(inputs, lang);
  const sampleErrors = validateDropletSamples(inputs.dropletSamples, lang);
  return { errors, sampleErrors, results: calculateAll(inputs, lang, errors, sampleErrors, limiares) };
}

const limiaresCom = (k: LimiarKey, valor: number) => {
  const l = cloneDefaultLimiares();
  l[k] = { ...l[k], valor };
  return l;
};

type Tela = keyof typeof SCREEN_FIELDS;
type R = ReturnType<typeof calcula>['results'];

/** Números que a tela mostra: todos devem existir quando válida e ser null quando bloqueada. */
const NUMEROS: Record<Tela, (r: R) => (number | null)[]> = {
  calibration: (r) => [r.calibration.actualVolume, r.calibration.deviationPct, r.calibration.requiredNozzleFlow],
  speedCapacity: (r) => [r.speedCapacity.speedKmh, r.speedCapacity.effectiveCapacity, r.speedCapacity.timePerHaMin],
  nozzles: (r) => [r.nozzles.requiredFlowPerNozzle, r.nozzles.requiredPressure, r.nozzles.totalBoomFlow],
  dropletUniformity: (r) => [r.dropletUniformity.densityMean, r.dropletUniformity.coverageMean],
  dilutionTank: (r) => [r.dilutionTank.totalSprayMix, r.dilutionTank.totalProduct, r.dilutionTank.areaPerTank],
  weatherDeltaT: (r) => [r.weatherDeltaT.deltaT, r.weatherDeltaT.wetBulbTemp, r.weatherDeltaT.pressureKpa],
  operationSim: (r) => [r.operationSim.totalSprayMix, r.operationSim.totalTimeHours, r.operationSim.autonomyAreaPerTank],
  droneSprayer: (r) => [r.droneSprayer.totalRequiredFlow, r.droneSprayer.theoreticalCapacity, r.droneSprayer.areaPerTank],
};
const VALIDO: Record<Tela, (r: R) => boolean> = {
  calibration: (r) => r.calibration.valid,
  speedCapacity: (r) => r.speedCapacity.valid,
  nozzles: (r) => r.nozzles.valid,
  dropletUniformity: (r) => r.dropletUniformity.valid,
  dilutionTank: (r) => r.dilutionTank.valid,
  weatherDeltaT: (r) => r.weatherDeltaT.valid,
  operationSim: (r) => r.operationSim.valid,
  droneSprayer: (r) => r.droneSprayer.valid,
};

const TELAS = Object.keys(SCREEN_FIELDS) as Tela[];

describe('contrato por tela: entrada completa dá resultado', () => {
  it.each(TELAS)('%s', (tela) => {
    const { results } = calcula(getInitialExampleInputs(lang));
    expect(VALIDO[tela](results)).toBe(true);
    for (const n of NUMEROS[tela](results)) expect(n).not.toBeNull();
  });
});

describe('contrato por tela: campo obrigatório vazio bloqueia, nomeia o campo e não mostra número', () => {
  for (const tela of TELAS.filter((t) => t !== 'dropletUniformity')) {
    for (const campo of SCREEN_FIELDS[tela] as NumericInputKey[]) {
      it(`${tela} sem ${campo}`, () => {
        const inputs = { ...getInitialExampleInputs(lang), [campo]: '' } as CalculatorInputs;
        const { errors, sampleErrors, results } = calcula(inputs);
        expect(VALIDO[tela](results)).toBe(false);
        for (const n of NUMEROS[tela](results)) expect(n).toBeNull();
        const msg = mensagemBloqueio(tela, errors, sampleErrors, lang);
        expect(msg).toContain(rotuloCampo(campo, lang));
      });
    }
  }

  it('dropletUniformity sem a contagem de um cartão', () => {
    const base = getInitialExampleInputs(lang);
    const inputs = { ...base, dropletSamples: base.dropletSamples.map((s, i) => (i === 0 ? { ...s, count: '' } : s)) };
    const { errors, sampleErrors, results } = calcula(inputs);
    expect(results.dropletUniformity.valid).toBe(false);
    for (const n of NUMEROS.dropletUniformity(results)) expect(n).toBeNull();
    expect(results.dropletUniformity.densitySemaforo).toBeNull();
    expect(mensagemBloqueio('dropletUniformity', errors, sampleErrors, lang)).toContain('Contagem de gotas');
  });

  it('bloqueada: o selo da calibração some junto com os números', () => {
    const { results } = calcula({ ...getInitialExampleInputs(lang), speed: '' });
    expect(results.calibration.nivel).toBeNull();
    expect(results.calibration.withinTolerance).toBeNull();
  });

  it('folga do pneu: sem bitola não há resultado, só a lista do que falta', () => {
    const { results } = calcula({ ...getInitialExampleInputs(lang), trackWidth: '' });
    expect(results.tireClearance).toEqual({ ok: false, faltam: ['trackWidth'] });
  });

  it('trator: o eixo dianteiro é avaliado na posição do traseiro e aparece como risco', () => {
    const r = calcula({ ...getInitialExampleInputs(lang), sprayerEquipment: 'mountedTractor', trackWidth: '3,00', frontTrackWidth: '2,50' }).results.tireClearance;
    if (!r.ok) throw new Error('bloqueou');
    expect(r.resultado.hasCrushingRisk).toBe(false);
    expect(r.dianteiro?.hasCrushingRisk).toBe(true);
    expect(r.dianteiro?.overlapCm).toBeCloseTo(18.9, 6);
  });

  it('trator sem dados do eixo dianteiro: diz o que falta, sem inventar e sem erro de campo', () => {
    const c = calcula({ ...getInitialExampleInputs(lang), sprayerEquipment: 'mountedTractor', frontTrackWidth: '', frontTireWidth: '' });
    expect(c.results.tireClearance).toMatchObject({ ok: true, dianteiro: null, faltamDianteiro: ['frontTrackWidth', 'frontTireWidth'] });
    expect(c.errors.frontTrackWidth).toBeUndefined();
  });

  it('autopropelido não pede eixo dianteiro', () => {
    const c = calcula({ ...getInitialExampleInputs(lang), frontTrackWidth: 'x' });
    expect(c.results.tireClearance).toMatchObject({ ok: true, dianteiro: null, faltamDianteiro: [] });
    expect(c.errors.frontTrackWidth).toBeUndefined();
  });

  it('simulação: sem espaçamento entre bicos o mapa fica bloqueado e nomeia o campo; a conta da operação segue', () => {
    const { results } = calcula({ ...getInitialExampleInputs(lang), nozzleSpacing: '' });
    expect(results.operationSim.valid).toBe(true);
    expect(results.operationSim.heatmap).toBeNull();
    expect(results.operationSim.heatmapEntradas).toBeNull();
    expect(results.operationSim.heatmapFaltam).toEqual(['nozzleSpacing']);
  });

  it('simulação: com a calibração preenchida o mapa usa os valores dela (sem 0,5 nem 110 inventados)', () => {
    const base = getInitialExampleInputs(lang);
    const { results } = calcula({ ...base, nozzleSpacing: '0,35', boomHeight: '0,60' });
    expect(results.operationSim.heatmapEntradas).toMatchObject({ nozzleSpacingM: 0.35, boomHeightM: 0.6 });
  });
});

describe('contrato por tela: mudar o limiar muda o selo ou o aviso', () => {
  it('calibração: o selo segue calibracaoDesvioVerdePct e calibracaoDesvioAmareloPct', () => {
    const inputs = getInitialExampleInputs(lang);
    const base = calcula(inputs).results.calibration;
    const desvio = Math.abs(base.deviationPct as number);
    // limiar acima do desvio: verde; limiar abaixo do desvio: deixa de ser verde
    const verde = calcula(inputs, limiaresCom('calibracaoDesvioVerdePct', Math.min(20, Math.ceil(desvio) + 1))).results.calibration;
    expect(verde.nivel).toBe('verde');
    const l = cloneDefaultLimiares();
    l.calibracaoDesvioVerdePct = { ...l.calibracaoDesvioVerdePct, valor: Math.max(1, desvio / 4) };
    l.calibracaoDesvioAmareloPct = { ...l.calibracaoDesvioAmareloPct, valor: Math.max(2, desvio / 2) };
    const vermelho = calcula(inputs, l).results.calibration;
    expect(vermelho.nivel).toBe('vermelho');
  });

  it('bicos: o limiar de desgaste decide a troca da ponta', () => {
    const inputs = getInitialExampleInputs(lang);
    const desgaste = Math.abs(calcula(inputs).results.nozzles.wearPct as number);
    const apertado = calcula(inputs, limiaresCom('coletaBicoAmareloPct', Math.max(2, desgaste / 2))).results.nozzles;
    const folgado = calcula(inputs, limiaresCom('coletaBicoAmareloPct', 30)).results.nozzles;
    if (desgaste > 2) {
      expect(apertado.needsReplacement || apertado.possibleClog).toBe(true);
    }
    expect(folgado.needsReplacement).toBe(false);
    expect(folgado.possibleClog).toBe(false);
  });

  it('clima: o limite de Delta T muda a faixa', () => {
    const inputs = getInitialExampleInputs(lang);
    const r = calcula(inputs).results.weatherDeltaT;
    const dt = r.deltaT as number;
    const dentro = calcula(inputs, limiaresCom('climaDeltaTLimiteMaxC', 18)).results.weatherDeltaT;
    const fora = (() => {
      const l = cloneDefaultLimiares();
      l.climaDeltaTMinC = { ...l.climaDeltaTMinC, valor: 0.5 };
      l.climaDeltaTIdealMaxC = { ...l.climaDeltaTIdealMaxC, valor: 4 };
      l.climaDeltaTLimiteMaxC = { ...l.climaDeltaTLimiteMaxC, valor: 6 };
      return calcula({ ...inputs, temperature: '35', humidity: '30' }, l).results.weatherDeltaT;
    })();
    expect(dt).toBeGreaterThan(0);
    expect(dentro.deltaTInBand).toBe(true);
    expect(fora.deltaTInBand).toBe(false);
  });

  // Avisos que moram na tela: renderiza a tela e procura o texto com o número do limiar vigente.
  const noop = () => undefined;
  function renderiza(tela: Tela, inputs: CalculatorInputs, limiares = cloneDefaultLimiares()) {
    const { errors, sampleErrors, results } = calcula(inputs, limiares);
    return renderToStaticMarkup(
      React.createElement(ScreenWorkspace, {
        screen: tela, lang, inputs, results, errors, sampleErrors, customNozzles: [], limiares,
        showCroqui: false, showNotes: false, howCalculatedOpen: false, conceptsOpen: false,
        onToggleHowCalculated: noop, onToggleConcepts: noop, onChangeInput: noop, onChangeCrop: noop, onChangeBoolean: noop,
        onChangeIsoNozzle: noop, onSelectCatalogNozzle: noop, onAddCustomNozzle: noop, onImportCustomNozzles: noop,
        onRemoveCustomNozzle: noop, onChangeProductUnit: noop, onChangeCaldaProdutos: noop, onChangeCollectedVolumes: noop,
        onChangeDronePreset: noop, onChangeDroneChecklist: noop, onChangeDroneMapa298: noop, onChangeSample: noop,
        onAddSample: noop, onRemoveSample: noop, onCalculateClick: noop, onExampleClick: noop, onOpenFonte: noop,
      } as React.ComponentProps<typeof ScreenWorkspace>)
    );
  }

  it('velocidade: o aviso de velocidade alta aparece com o limiar vigente e some quando o limiar sobe', () => {
    const inputs = { ...getInitialExampleInputs(lang), distance: '100', timeSec: '20' }; // 18 km/h
    const aviso = TRANSLATIONS[lang].results.speedCapacity.warnHighSpeed;
    const comPadrao = renderiza('speedCapacity', inputs);
    expect(comPadrao).toContain(aviso.replace('{v}', '14'));
    const comLimiarAlto = renderiza('speedCapacity', inputs, limiaresCom('velocidadeAvisoKmH', 25));
    expect(comLimiarAlto).not.toContain(aviso.split('{v}')[0]);
  });

  it('simulação: o aviso de autonomia baixa usa o limiar de Configurações', () => {
    const inputs = { ...getInitialExampleInputs(lang), tankCapacity: '2000', operationalCapacity: '50', sprayVolume: '100' };
    const { results } = calcula(inputs);
    const aut = results.operationSim.autonomyTimePerTankMin as number;
    const aviso = TRANSLATIONS[lang].results.operationSim.warnLowAutonomy;
    const alto = renderiza('operationSim', inputs, limiaresCom('autonomiaTanqueAvisoMin', Math.min(120, Math.ceil(aut) + 5)));
    expect(alto).toContain(aviso.split('{v}')[0]);
    const baixo = renderiza('operationSim', inputs, limiaresCom('autonomiaTanqueAvisoMin', 5));
    expect(aut).toBeGreaterThan(5);
    expect(baixo).not.toContain(aviso.split('{v}')[0]);
  });
});
