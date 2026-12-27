/**
 * Relatório: o texto renderizado traz os mesmos números de calculateAll (formatados), os
 * alertas, as frases do assistente e os limiares; tela bloqueada diz "Não calculado: falta X".
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ReportView } from '../components/ReportView';
import { cloneDefaultLimiares } from '../data/limiares';
import { montarEstado } from '../persistencia/estado';
import { extrasDaTela, motivoBloqueio, TELAS_RELATORIO } from '../relatorio/extras';
import type { CalculatorInputs, Language } from '../types/calculator';
import { calculateAll, getEmptyInputs, getInitialExampleInputs, validateDropletSamples, validateInputs } from '../utils/calculations';
import { formatNumber } from '../utils/formatting';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

function monta(inputs: CalculatorInputs, lang: Language = 'pt') {
  const limiares = cloneDefaultLimiares();
  const errors = validateInputs(inputs, lang);
  const sampleErrors = validateDropletSamples(inputs.dropletSamples, lang);
  const results = calculateAll(inputs, lang, errors, sampleErrors, limiares);
  const estado = montarEstado({ language: lang, inputs, limiares, bicosCustom: [], historico: [], highContrast: false, registrosOperacao: [], favoritos: [] });
  const html = renderToStaticMarkup(
    <ReportView
      lang={lang}
      inputs={inputs}
      results={results}
      limiares={limiares}
      errors={errors}
      sampleErrors={sampleErrors}
      estado={estado}
      historico={[]}
      onCopySuccess={() => undefined}
      onSaveToHistory={() => undefined}
      onRestoreHistory={() => undefined}
      onDeleteHistory={() => undefined}
      onExportJsonBackup={() => undefined}
      onImportJsonBackup={() => undefined}
    />
  );
  return { html, results, errors, sampleErrors, limiares, inputs, lang };
}

describe('relatório com dados completos', () => {
  const m = monta(getInitialExampleInputs('pt'));
  const f = (v: number | null, d: number, o?: { signed?: boolean }) => esc(formatNumber(v, 'pt', d, o));
  const r = m.results;

  it('as 8 telas estão calculadas no exemplo', () => {
    for (const k of ['calibration', 'speedCapacity', 'nozzles', 'dropletUniformity', 'dilutionTank', 'weatherDeltaT', 'operationSim', 'droneSprayer'] as const) {
      expect(r[k].valid, k).toBe(true);
    }
    expect(m.html).not.toContain('Não calculado');
  });

  it('os números do relatório são os do motor, formatados', () => {
    const esperados: string[] = [
      `${f(r.calibration.actualVolume, 1)} L/ha`,
      `${f(r.calibration.deviationPct, 1, { signed: true })}%`,
      `${f(r.calibration.requiredNozzleFlow, 2)} L/min`,
      `${f(r.speedCapacity.speedKmh, 2)} km/h`,
      `${f(r.speedCapacity.effectiveCapacity, 2)} ha/h`,
      `${f(r.speedCapacity.areaIn8h, 1)} ha`,
      `${f(r.nozzles.requiredPressure, 2)} bar`,
      `${f(r.nozzles.correctedNominalFlow, 2)} L/min`,
      `${f(r.nozzles.wearPct, 1, { signed: true })}%`,
      f(r.dropletUniformity.densityMean, 2),
      `${f(r.dropletUniformity.coverageMean, 2)}%`,
      `${f(r.dilutionTank.totalSprayMix, 1)} L`,
      `${f(r.dilutionTank.totalWater, 1)} L`,
      `${f(r.weatherDeltaT.deltaT, 2)} °C`,
      `${f(r.weatherDeltaT.wetBulbTemp, 2)} °C`,
      `${f(r.weatherDeltaT.pressureKpa, 2)} kPa`,
      f(r.operationSim.refillStops, 0),
      `${f(r.operationSim.autonomyTimePerTankMin, 1)} min`,
      `${f(r.droneSprayer.totalRequiredFlow, 2)} L/min`,
      `${f(r.droneSprayer.theoreticalCapacity, 2)} ha/h`,
    ];
    for (const e of esperados) expect(m.html, e).toContain(e);
  });

  it('alertas com nível e fonte, frases do assistente e limiares aparecem por tela', () => {
    let totalAlertas = 0;
    for (const tela of TELAS_RELATORIO) {
      const x = extrasDaTela(tela, m);
      expect(x.bloqueio).toBeNull();
      expect(x.limiares.length, tela).toBeGreaterThan(0);
      expect(x.frases.length, tela).toBeGreaterThan(0);
      for (const a of x.alertas) {
        totalAlertas += 1;
        expect(m.html).toContain(esc(a.texto));
        if (a.fonte) expect(m.html).toContain(esc(a.fonte));
        expect(m.html).toMatch(/\[(VERDE|AMARELO|VERMELHO)\]/);
      }
      for (const fr of x.frases) expect(m.html, fr.texto).toContain(esc(fr.texto));
      for (const l of x.limiares) {
        expect(m.html).toContain(esc(l.rotulo));
        expect(m.html).toContain(esc(l.valor));
      }
    }
    expect(totalAlertas).toBeGreaterThan(0);
  });

  it('papel: só a densidade do tipo de produto escolhido entra nos limiares, e o aviso legal não se repete', () => {
    const inputs = { ...getInitialExampleInputs('pt'), tipoProduto: 'fungicidaCont' as const };
    const h = monta(inputs).html;
    expect(h).toContain('Fungicida de contato, densidade');
    expect(h).not.toContain('Herbicida pré-emergente, densidade');
    expect(h.split('Ferramenta de apoio ao cálculo operacional').length - 1).toBe(1);
  });

  it('cabeçalho, folga do pneu, simulação rotulada, aviso legal e registros', () => {
    expect(m.html).toContain('Código de conferência');
    expect(m.html).toContain('schema_version=');
    expect(m.html).toContain('Gerar PDF');
    expect(m.html).toContain('Simulação: valores de um modelo');
    expect(m.html).toContain('Folga');
    expect(m.html).toContain('Registros de operação');
    expect(m.html).toContain('contagem manual');
    expect(m.html).toContain('print-rodape');
    expect(m.html).toContain('Apêndice: como foi calculado');
  });

  it('papel com origem foto aparece como estimativa por imagem (em validação)', () => {
    const inputs = getInitialExampleInputs('pt');
    inputs.dropletSamples = inputs.dropletSamples.map((s, i) => (i === 0 ? { ...s, origem: 'foto' as const } : s));
    const h = monta(inputs).html;
    expect(h).toContain('estimativa por imagem (em validação)');
  });
});

describe('relatório com tela bloqueada', () => {
  const m = monta(getEmptyInputs());

  it('nenhum número inventado: cada tela bloqueada diz o que falta', () => {
    const validas: Record<string, boolean> = {
      calibration: m.results.calibration.valid,
      speedCapacity: m.results.speedCapacity.valid,
      nozzles: m.results.nozzles.valid,
      dropletUniformity: m.results.dropletUniformity.valid,
      dilutionTank: m.results.dilutionTank.valid,
      weatherDeltaT: m.results.weatherDeltaT.valid,
      operationSim: m.results.operationSim.valid,
      droneSprayer: m.results.droneSprayer.valid,
    };
    expect(Object.values(validas).some((v) => !v)).toBe(true);
    for (const tela of TELAS_RELATORIO) {
      if (validas[tela]) continue;
      const msg = motivoBloqueio(tela, m.errors, m.sampleErrors, 'pt');
      expect(msg).toMatch(/^Não calculado: falta /);
      expect(m.html, tela).toContain(esc(msg));
      const x = extrasDaTela(tela, m);
      expect(x.alertas).toEqual([]);
      expect(x.frases).toEqual([]);
    }
  });

  it('em inglês também', () => {
    const e = monta(getEmptyInputs(), 'en');
    expect(e.html).toContain('Not calculated: missing');
    expect(e.html).not.toContain('Não calculado');
  });
});
