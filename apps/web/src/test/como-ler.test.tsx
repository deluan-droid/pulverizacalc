/**
 * "Como ler": todo gráfico, mapa, croqui e tabela de resultado tem o botão, com texto em PT e EN
 * (eixos, unidades, cores, o que olhar primeiro e limites). O teste falha se uma tela passar a
 * desenhar um gráfico (SVG com role="img") sem o botão.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ComoLer } from '../components/ComoLer';
import { CollectionTimerPanel } from '../components/TimersAndCollection';
import { ScreenWorkspace } from '../components/ScreenWorkspace';
import { COMO_LER } from '../data/comoLer';
import { cloneDefaultLimiares } from '../data/limiares';
import type { CalculatorInputs, Language } from '../types/calculator';
import { SCREEN_FIELDS, calculateAll, getInitialExampleInputs, validateDropletSamples, validateInputs } from '../utils/calculations';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const noop = () => undefined;
type Tela = keyof typeof SCREEN_FIELDS;

function renderTela(tela: Tela, lang: Language) {
  const inputs = getInitialExampleInputs(lang) as CalculatorInputs;
  const errors = validateInputs(inputs, lang);
  const sampleErrors = validateDropletSamples(inputs.dropletSamples, lang);
  const limiares = cloneDefaultLimiares();
  const results = calculateAll(inputs, lang, errors, sampleErrors, limiares);
  return renderToStaticMarkup(
    React.createElement(ScreenWorkspace, {
      screen: tela, lang, inputs, results, errors, sampleErrors, customNozzles: [], limiares,
      showCroqui: true, showNotes: false, howCalculatedOpen: false, conceptsOpen: false,
      onToggleHowCalculated: noop, onToggleConcepts: noop, onChangeInput: noop, onChangeCrop: noop, onChangeBoolean: noop,
      onChangeIsoNozzle: noop, onSelectCatalogNozzle: noop, onAddCustomNozzle: noop, onImportCustomNozzles: noop,
      onRemoveCustomNozzle: noop, onChangeProductUnit: noop, onChangeCaldaProdutos: noop, onChangeCollectedVolumes: noop,
      onChangeDronePreset: noop, onChangeDroneChecklist: noop, onChangeDroneMapa298: noop, onChangeSample: noop,
      onAddSample: noop, onRemoveSample: noop, onCalculateClick: noop, onExampleClick: noop, onOpenFonte: noop,
    } as React.ComponentProps<typeof ScreenWorkspace>)
  );
}
const chaves = (html: string) => Array.from(new Set(Array.from(html.matchAll(/data-como-ler="([^"]+)"/g), (m) => m[1])));

describe('como ler: texto completo em PT e EN', () => {
  it.each(Object.keys(COMO_LER))('%s tem os 6 itens nos dois idiomas', (id) => {
    for (const lang of ['pt', 'en'] as const) {
      for (const [campo, valor] of Object.entries(COMO_LER[id][lang])) expect(valor.trim().length, `${id}.${lang}.${campo}`).toBeGreaterThan(10);
    }
  });
  it('nenhum texto usa termo proibido', () => {
    const proibidos = ['ideal', 'recomend', 'liberado', 'aprovado', 'seguro para', 'recommend', 'approved', 'safe to', '—', '–'];
    for (const [id, item] of Object.entries(COMO_LER)) {
      for (const lang of ['pt', 'en'] as const) {
        const t = Object.values(item[lang]).join(' ').toLowerCase();
        for (const p of proibidos) expect(t, `${id}.${lang}`).not.toContain(p);
      }
    }
  });
});

describe('como ler: cada tela com gráfico tem o botão', () => {
  const ESPERADO: Record<Tela, string[]> = {
    calibration: ['croqui'],
    speedCapacity: [],
    nozzles: ['croqui'],
    dropletUniformity: ['densidadeCartoes'],
    dilutionTank: [],
    weatherDeltaT: ['deltaT'],
    operationSim: ['heatmapSimulacao'],
    droneSprayer: ['croqui'],
  };
  it.each(Object.keys(ESPERADO) as Tela[])('%s', (tela) => {
    const html = renderTela(tela, 'pt');
    const achadas = chaves(html);
    for (const k of ESPERADO[tela]) expect(achadas, `${tela} sem "Como ler" de ${k}`).toContain(k);
    for (const k of achadas) expect(COMO_LER[k], `${tela}: "${k}" sem texto`).toBeDefined();
    // regra geral: onde há SVG de gráfico (role="img"), há "Como ler"
    if (/<svg[^>]*role="img"/.test(html)) expect(achadas.length, `${tela} desenha um gráfico sem "Como ler"`).toBeGreaterThan(0);
  });
  it('o botão tem o rótulo "Como ler" em PT e "How to read" em EN', () => {
    expect(renderToStaticMarkup(React.createElement(ComoLer, { id: 'croqui', lang: 'pt' }))).toContain('Como ler');
    expect(renderToStaticMarkup(React.createElement(ComoLer, { id: 'croqui', lang: 'en' }))).toContain('How to read');
  });
  it('a tabela de coleta por bico tem o botão', () => {
    const inputs = getInitialExampleInputs('pt') as CalculatorInputs;
    const errors = validateInputs(inputs, 'pt');
    const r = calculateAll(inputs, 'pt', errors, validateDropletSamples(inputs.dropletSamples, 'pt'), cloneDefaultLimiares());
    const html = renderToStaticMarkup(React.createElement(CollectionTimerPanel, { lang: 'pt', inputs, calibrationResult: r.calibration, onChangeInput: noop, onChangeCollectedVolumes: noop, onOpenFonte: noop }));
    expect(chaves(html)).toContain('coletaPorBico');
  });
  it('todo texto de "Como ler" está ligado a um botão no código (inclui o relatório)', () => {
    const dir = path.join(RAIZ, 'components');
    const codigo = readdirSync(dir).filter((n) => n.endsWith('.tsx')).map((n) => readFileSync(path.join(dir, n), 'utf8')).join('\n');
    const usados = Array.from(codigo.matchAll(/<ComoLer id="([^"]+)"/g), (m) => m[1]);
    for (const id of Object.keys(COMO_LER)) expect(usados, `"${id}" não é usado por nenhum botão`).toContain(id);
    for (const id of usados) expect(COMO_LER[id], `"${id}" sem texto`).toBeDefined();
  });
});

describe('como ler: acessibilidade do botão e do painel', () => {
  const html = renderToStaticMarkup(React.createElement(ComoLer, { id: 'heatmapSimulacao', lang: 'pt' }));
  it('botão fechado: aria-expanded=false e aria-haspopup', () => {
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).not.toContain('role="dialog"');
  });
  it('o código liga Esc, foco de volta ao botão, role dialog e portal', () => {
    const fonte = readFileSync(path.join(RAIZ, 'components', 'ComoLer.tsx'), 'utf8');
    for (const trecho of ['aoApertarTecla', 'botao.current?.focus()', 'role="dialog"', 'aria-modal="true"', 'createPortal', 'max-h-[85vh]']) expect(fonte, trecho).toContain(trecho);
  });
});
