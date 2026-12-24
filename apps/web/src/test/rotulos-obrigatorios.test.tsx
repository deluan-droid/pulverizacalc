/**
 * Fase 4: rótulos obrigatórios nas telas e no relatório (estado de exemplo), referências no
 * relatório e linguagem de verde = "dentro dos limites informados", nunca autorização.
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ReportView } from '../components/ReportView';
import { ScreenWorkspace } from '../components/ScreenWorkspace';
import { FONTES } from '../data/fontes';
import { cloneDefaultLimiares } from '../data/limiares';
import { TRANSLATIONS } from '../i18n/translations';
import { montarEstado } from '../persistencia/estado';
import { interpretar } from '../regras/interpretacao';
import type { CalculatorInputs, Language } from '../types/calculator';
import { SCREEN_FIELDS, calculateAll, getEmptyInputs, getInitialExampleInputs, validateDropletSamples, validateInputs } from '../utils/calculations';

const noop = () => undefined;
const TELAS = Object.keys(SCREEN_FIELDS) as (keyof typeof SCREEN_FIELDS)[];

function calcula(inputs: CalculatorInputs, lang: Language) {
  const limiares = cloneDefaultLimiares();
  const errors = validateInputs(inputs, lang);
  const sampleErrors = validateDropletSamples(inputs.dropletSamples, lang);
  return { limiares, errors, sampleErrors, results: calculateAll(inputs, lang, errors, sampleErrors, limiares) };
}

function tela(t: keyof typeof SCREEN_FIELDS, inputs: CalculatorInputs, lang: Language) {
  const { limiares, errors, sampleErrors, results } = calcula(inputs, lang);
  return renderToStaticMarkup(
    React.createElement(ScreenWorkspace, {
      screen: t, lang, inputs, results, errors, sampleErrors, customNozzles: [], limiares,
      showCroqui: false, showNotes: false, howCalculatedOpen: false, conceptsOpen: false,
      onToggleHowCalculated: noop, onToggleConcepts: noop, onChangeInput: noop, onChangeCrop: noop, onChangeBoolean: noop,
      onChangeIsoNozzle: noop, onSelectCatalogNozzle: noop, onAddCustomNozzle: noop, onImportCustomNozzles: noop,
      onRemoveCustomNozzle: noop, onChangeProductUnit: noop, onChangeCaldaProdutos: noop, onChangeCollectedVolumes: noop,
      onChangeDronePreset: noop, onChangeDroneChecklist: noop, onChangeDroneMapa298: noop, onChangeSample: noop,
      onAddSample: noop, onRemoveSample: noop, onCalculateClick: noop, onExampleClick: noop, onOpenFonte: noop,
    } as React.ComponentProps<typeof ScreenWorkspace>)
  );
}

function relatorio(inputs: CalculatorInputs, lang: Language) {
  const { limiares, errors, sampleErrors, results } = calcula(inputs, lang);
  const estado = montarEstado({ language: lang, inputs, limiares, bicosCustom: [], historico: [], highContrast: false, registrosOperacao: [], favoritos: [] });
  return renderToStaticMarkup(
    React.createElement(ReportView, {
      lang, inputs, results, limiares, errors, sampleErrors, estado, historico: [],
      onCopySuccess: noop, onSaveToHistory: noop, onRestoreHistory: noop, onDeleteHistory: noop, onExportJsonBackup: noop, onImportJsonBackup: noop,
    } as React.ComponentProps<typeof ReportView>)
  );
}

/** Toda ocorrência de "teórica" vem com "máxima" antes (EN: "theoretical" com "maximum"). */
const teoricaSemMaxima = (html: string, lang: Language) => {
  const re = lang === 'pt' ? /(m[áa]xima\s+)?te[óo]ric[ao]s?/gi : /(maximum\s+)?theoretical/gi;
  const soltas: string[] = [];
  for (const m of html.matchAll(re)) {
    if (m[1]) continue;
    // Texto de ajuda sobre eficiência de campo ("área teórica da jornada") não é capacidade exibida.
    const antes = html.slice(Math.max(0, (m.index ?? 0) - 30), m.index).replace(/<[^>]*>/g, '');
    if (/area of the shift/i.test(antes)) continue;
    soltas.push(html.slice(Math.max(0, (m.index ?? 0) - 40), (m.index ?? 0) + 40).replace(/<[^>]*>/g, ''));
  }
  return soltas;
};

describe.each(['pt', 'en'] as Language[])('rótulos obrigatórios (%s)', (lang) => {
  const exemplo = getInitialExampleInputs(lang);
  const t = TRANSLATIONS[lang];

  it('capacidade ou cobertura teórica sempre vem como "máxima teórica", em tela e relatório', () => {
    const htmls = [...TELAS.map((x) => tela(x, exemplo, lang)), relatorio(exemplo, lang)];
    const rotulada = lang === 'pt' ? /máxima teórica/i : /maximum theoretical/i;
    expect(htmls.some((h) => rotulada.test(h))).toBe(true);
    const soltas = htmls.flatMap((h) => teoricaSemMaxima(h, lang));
    expect(soltas).toEqual([]);
  });

  it('a interpretação também diz "máxima teórica"', () => {
    const { results, limiares, errors, sampleErrors } = calcula(exemplo, lang);
    const frases = JSON.stringify(
      TELAS.flatMap((x) => interpretar({ tela: x, lang, resultados: results, entradas: exemplo, limiares, errors, sampleErrors }))
    );
    expect(frases).toContain(lang === 'pt' ? 'máxima teórica' : 'maximum theoretical');
    expect(teoricaSemMaxima(frases, lang)).toEqual([]);
  });

  it('simulação: aviso "Simulação" nas telas e na seção 7 do relatório', () => {
    expect(tela('operationSim', exemplo, lang)).toContain(t.common.simulationBanner);
    expect(t.common.simulationBanner).toMatch(lang === 'pt' ? /^Simulação/ : /^Simulation/);
    expect(relatorio(exemplo, lang)).toContain(lang === 'pt' ? 'Simulação: valores de um modelo' : 'Simulation: values from a model');
  });

  it('papel por foto: rótulo "estimativa por imagem (em validação)" na tela, no relatório e nos textos', () => {
    const rot = lang === 'pt' ? 'estimativa por imagem' : 'image estimate';
    const emValid = lang === 'pt' ? 'em validação' : 'under validation';
    expect(tela('dropletUniformity', exemplo, lang).toLowerCase()).toContain(lang === 'pt' ? 'estimativa por imagem, em validação' : 'image estimate, under validation');
    expect(t.photoReader.intro.toLowerCase()).toContain(rot);
    expect(t.photoReader.intro).toContain(emValid);
    expect(t.photoReader.resultTitle.toLowerCase()).toContain(rot);
    expect(t.photoReader.resultTitle).toContain(emValid);
    const comFoto = { ...exemplo, dropletSamples: exemplo.dropletSamples.map((s, i) => (i === 0 ? { ...s, origem: 'foto' as const } : s)) };
    expect(relatorio(comFoto, lang).toLowerCase()).toContain(`${rot} (${emValid})`);
  });

  it('papel sem diagnóstico nem recomendação: a tela diz que o valor é do usuário e não indica produto', () => {
    const h = tela('dropletUniformity', exemplo, lang);
    expect(h).toContain(t.uniformityInputs.userMeasuredNotice);
    expect(h).not.toMatch(/diagn[óo]stico (agron|fitoss)|recomend|recommend/i);
  });

  it('clima: o verde diz "dentro dos limites informados" e a nota de não autorização aparece', () => {
    const h = tela('weatherDeltaT', exemplo, lang);
    expect(h).toContain(t.extras.weatherDecisionNotice);
    expect(h).toContain(lang === 'pt' ? 'dentro dos limites informados' : 'within the limits entered');
    expect(h).not.toMatch(/favor[áa]vel|favorable|pode pulverizar|can spray|liberad|aprovad|ideal/i);
  });

  it('relatório: seção de referências lista todas as fontes de fontes.ts com título e link', () => {
    const h = relatorio(exemplo, lang);
    expect(h).toContain('data-testid="relatorio-referencias"');
    for (const f of FONTES) {
      expect(h, f.id).toContain(f.id);
      expect(h, f.id).toContain(f.url.replace(/&/g, '&amp;'));
    }
  });
});

describe('dose nunca vem sugerida pelo app', () => {
  it('cálculo novo (vazio) não traz dose nem produto preenchidos', () => {
    const v = getEmptyInputs();
    expect(v.productDose).toBe('');
    expect(v.caldaProdutos.every((p) => p.dose === '' && p.nome === '')).toBe(true);
  });

  it('o rótulo ou a ajuda da dose manda ler da bula ou do receituário', () => {
    for (const lang of ['pt', 'en'] as Language[]) {
      const h = tela('dilutionTank', getInitialExampleInputs(lang), lang);
      expect(h).toMatch(/bula|label/i);
      expect(h).toMatch(/receitu|prescription/i);
    }
  });
});
