/**
 * Ajuda por campo: todo campo de entrada tem o botão "i" com texto em PT e EN.
 *  1. dados: cada ajuda tem os 4 itens obrigatórios nos dois idiomas, fontes existentes,
 *     e há ajuda para todo campo numérico, todo campo do MAPA 298 e todo limiar;
 *  2. telas renderizadas: todo input/select/textarea tem ajuda (no rótulo, em label for= ou data-ajuda-de);
 *  3. código: a varredura da AST pega campos de abas e estados que a renderização estática não abre;
 *  4. acessibilidade: o botão tem os atributos certos e o teclado abre e fecha (regra pura).
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript-ast';
import { describe, expect, it } from 'vitest';
import { AjudaCampo } from '../components/AjudaCampo';
import { FerramentasProPanel } from '../components/FerramentasProPanel';
import RegistroOperacaoPanel from '../components/RegistroOperacaoPanel';
import { ScreenWorkspace } from '../components/ScreenWorkspace';
import { SettingsView } from '../components/SettingsView';
import { BoomHeightPanel, CollectionTimerPanel, SpeedStopwatchPanel } from '../components/TimersAndCollection';
import { AJUDA_CAMPOS, getAjuda, PREFIXO_LIMIAR, ROTULOS_AJUDA } from '../data/ajudaCampos';
import { getFonteById } from '../data/fontes';
import { cloneDefaultLimiares, DEFAULT_LIMIARES, type LimiarKey } from '../data/limiares';
import type { CalculatorInputs, Language } from '../types/calculator';
import { SCREEN_FIELDS, calculateAll, getInitialExampleInputs, validateDropletSamples, validateInputs } from '../utils/calculations';
import { aoApertarBotao, aoApertarTecla } from '../utils/painelAcessivel';
import { ROTULO_CAMPO } from '../utils/rotulos';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const noop = () => undefined;

// ---------- 1. dados ----------
describe('ajuda: dados completos em PT e EN', () => {
  it.each(Object.keys(AJUDA_CAMPOS))('%s tem os 4 itens nos dois idiomas e fontes que existem', (id) => {
    const a = AJUDA_CAMPOS[id];
    for (const lang of ['pt', 'en'] as const) {
      for (const k of ['oQueE', 'unidade', 'comoMedir', 'exemplo'] as const) {
        expect(a[lang][k].trim().length, `${id}.${lang}.${k}`).toBeGreaterThan(k === 'unidade' ? 0 : 1);
      }
    }
    for (const f of a.fontes ?? []) expect(getFonteById(f), `${id}: fonte ${f}`).toBeDefined();
  });

  it('há ajuda para todo campo numérico de entrada', () => {
    const faltam = (Object.keys(ROTULO_CAMPO) as string[]).filter((k) => !AJUDA_CAMPOS[k]);
    expect(faltam).toEqual([]);
  });

  it('há ajuda para todo campo do registro MAPA 298', () => {
    const faltam = Object.keys(getInitialExampleInputs('pt').droneMapa298).filter((k) => !AJUDA_CAMPOS[k]);
    expect(faltam).toEqual([]);
  });

  it('há ajuda, nos dois idiomas, para todos os limiares de Configurações', () => {
    for (const k of Object.keys(DEFAULT_LIMIARES) as LimiarKey[]) {
      const a = getAjuda(PREFIXO_LIMIAR + k);
      expect(a, k).toBeDefined();
      for (const lang of ['pt', 'en'] as const) {
        for (const it of ['oQueE', 'unidade', 'comoMedir', 'exemplo'] as const) expect(a![lang][it].trim().length, `${k}.${lang}.${it}`).toBeGreaterThan(0);
      }
      expect(getFonteById(a!.fontes![0]), k).toBeDefined();
    }
  });

  it('o texto de ajuda não usa termo proibido nem indica produto ou dose', () => {
    const proibidos = ['ideal', 'recomend', 'liberado', 'aprovado', 'seguro para', 'recommend', 'approved', 'safe to', '—', '–'];
    const ids = [...Object.keys(AJUDA_CAMPOS), ...(Object.keys(DEFAULT_LIMIARES) as LimiarKey[]).map((k) => PREFIXO_LIMIAR + k)];
    for (const id of ids) {
      const a = getAjuda(id)!;
      for (const lang of ['pt', 'en'] as const) {
        const t = Object.values(a[lang]).join(' ').toLowerCase();
        for (const p of proibidos) expect(t, `${id}.${lang}`).not.toContain(p);
      }
    }
  });
});

// ---------- 2. telas renderizadas ----------
interface Controle { tag: string; attrs: string; noLabelComAjuda: boolean }

/** Lê o HTML: devolve os controles sem ajuda, as chaves de ajuda e as chaves de "ajuda de". */
function varreHtml(html: string) {
  const re = /<(\/?)(label|input|select|textarea)\b([^>]*)>/g;
  const controles: Controle[] = [];
  const labelFor: Record<string, boolean> = {};
  let rotulo: { inicio: number; para: string | null; internos: Controle[] } | null = null;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const [, fecha, tag, attrs] = m;
    if (tag === 'label') {
      if (!fecha) rotulo = { inicio: m.index, para: /\bfor="([^"]+)"/.exec(attrs)?.[1] ?? null, internos: [] };
      else if (rotulo) {
        const tem = html.slice(rotulo.inicio, m.index).includes('data-ajuda="');
        for (const c of rotulo.internos) c.noLabelComAjuda = tem;
        if (rotulo.para) labelFor[rotulo.para] = tem;
        rotulo = null;
      }
    } else if (!fecha) {
      const c: Controle = { tag, attrs, noLabelComAjuda: false };
      controles.push(c);
      rotulo?.internos.push(c);
    }
  }
  const semAjuda = controles.filter((c) => {
    if (/\btype="(file|hidden)"/.test(c.attrs)) return false;
    if (/\bdata-ajuda-de="/.test(c.attrs)) return false;
    if (c.noLabelComAjuda) return false;
    const id = /\bid="([^"]+)"/.exec(c.attrs)?.[1];
    return !(id && labelFor[id]);
  });
  const botoes = Array.from(html.matchAll(/data-ajuda="([^"]+)"/g), (x) => x[1]);
  const de = Array.from(html.matchAll(/data-ajuda-de="([^"]+)"/g), (x) => x[1]);
  return { controles, semAjuda, botoes, de };
}

function confere(nome: string, html: string) {
  const r = varreHtml(html);
  expect(r.controles.length, `${nome}: nenhum controle encontrado`).toBeGreaterThan(0);
  expect(r.semAjuda.map((c) => `<${c.tag} ${c.attrs.slice(0, 90)}>`), `${nome}: controles sem ajuda`).toEqual([]);
  for (const id of new Set([...r.botoes, ...r.de])) expect(getAjuda(id), `${nome}: ajuda "${id}" não existe`).toBeDefined();
  for (const id of new Set(r.de)) expect(r.botoes, `${nome}: "${id}" tem controle com ajuda mas nenhum botão "i" na tela`).toContain(id);
}

function renderTela(tela: keyof typeof SCREEN_FIELDS, lang: Language, over: Partial<CalculatorInputs> = {}) {
  const inputs = { ...getInitialExampleInputs(lang), ...over } as CalculatorInputs;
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

describe('ajuda: todo campo de entrada renderizado tem o botão "i"', () => {
  const TELAS = Object.keys(SCREEN_FIELDS) as (keyof typeof SCREEN_FIELDS)[];
  it.each(TELAS)('tela %s (PT)', (tela) => confere(tela, renderTela(tela, 'pt')));
  it.each(TELAS)('tela %s (EN)', (tela) => confere(tela, renderTela(tela, 'en')));

  it('calibração com aplicação dirigida e tipo "outro" de cultura mostra os campos extras com ajuda', () => {
    confere('calibration-extras', renderTela('calibration', 'pt', { cropType: 'other', directedMode: true }));
  });
  it.each(['pt', 'en'] as const)('calibração com trator mostra o eixo dianteiro com ajuda (%s)', (l) => {
    confere('trator', renderTela('calibration', l, { sprayerEquipment: 'mountedTractor', frontTireSpec: 'medida fora da lista' }));
  });
  it('papel com tipo de papel "outro"', () => {
    confere('papel-outro', renderTela('dropletUniformity', 'pt', { paperType: 'other' }));
  });

  it('abas da calibração (velocidade, coleta e altura)', () => {
    const inputs = { ...getInitialExampleInputs('pt'), directedMode: true } as CalculatorInputs;
    const errors = validateInputs(inputs, 'pt');
    const results = calculateAll(inputs, 'pt', errors, validateDropletSamples(inputs.dropletSamples, 'pt'), cloneDefaultLimiares());
    confere('aba velocidade', renderToStaticMarkup(React.createElement(SpeedStopwatchPanel, { lang: 'pt', inputs, speedResult: results.speedCapacity, errors, onChangeInput: noop, onOpenFonte: noop })));
    confere('aba coleta', renderToStaticMarkup(React.createElement(CollectionTimerPanel, { lang: 'pt', inputs, calibrationResult: results.calibration, onChangeInput: noop, onChangeCollectedVolumes: noop, onOpenFonte: noop })));
    confere('aba altura', renderToStaticMarkup(React.createElement(BoomHeightPanel, { lang: 'pt', inputs, calibrationResult: results.calibration, onChangeInput: noop, onToggleDirected: noop, onOpenFonte: noop })));
  });

  it.each(['pt', 'en'] as const)('Ferramentas Pro (%s)', (lang) => confere('pro', renderToStaticMarkup(React.createElement(FerramentasProPanel, { lang }))));
  it.each(['pt', 'en'] as const)('Registro de operação (%s)', (lang) => confere('registro', renderToStaticMarkup(React.createElement(RegistroOperacaoPanel, { lang, deltaT: 4.2, inputs: getInitialExampleInputs(lang), limiares: cloneDefaultLimiares(), onChangeInput: noop }))));
  it.each(['pt', 'en'] as const)('Configurações, uma ajuda por limiar (%s)', (lang) => {
    const html = renderToStaticMarkup(
      React.createElement(SettingsView, { lang, limiares: cloneDefaultLimiares(), highContrast: false, onUpdateLimiar: noop, onResetDefaults: noop, onToggleHighContrast: noop, onOpenFonte: noop })
    );
    confere('config', html);
    const r = varreHtml(html);
    for (const k of Object.keys(DEFAULT_LIMIARES)) expect(r.botoes).toContain(PREFIXO_LIMIAR + k);
  });
});

// ---------- 3. código: abas e estados que a renderização estática não abre ----------
const NAO_E_CAMPO_DE_CALCULO: Record<string, string> = {
  'ReportView.tsx': 'importar JSON e filtro do histórico: não são campos de cálculo',
  'SourcesView.tsx': 'caixa de busca nas fontes: não é campo de cálculo',
};

function componentes(): string[] {
  const dir = path.join(RAIZ, 'components');
  return readdirSync(dir).filter((n) => n.endsWith('.tsx')).map((n) => path.join(dir, n));
}

describe('ajuda: varredura do código dos componentes (inclui abas fechadas)', () => {
  const K = ts.SyntaxKind;
  const temAjuda = (n: ts.Node) => /<AjudaCampo\b|\baj\(/.test(n.getText());
  const attr = (el: ts.JsxOpeningLikeElement, nome: string) =>
    el.attributes.properties.find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === nome);

  for (const arquivo of componentes()) {
    const nome = path.basename(arquivo);
    it(`${nome}: todo input, select e textarea tem ajuda`, () => {
      if (nome in NAO_E_CAMPO_DE_CALCULO) return;
      const sf = ts.createSourceFile(arquivo, readFileSync(arquivo, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      const rotulosFor: string[] = [];
      const controles: { el: ts.JsxOpeningLikeElement; ancestrais: ts.Node[] }[] = [];
      const visita = (n: ts.Node, pilha: ts.Node[]) => {
        if (ts.isJsxElement(n) && n.openingElement.tagName.getText() === 'label' && temAjuda(n)) {
          const f = attr(n.openingElement, 'htmlFor');
          if (f?.initializer) rotulosFor.push(f.initializer.getText());
        }
        const el = ts.isJsxElement(n) ? n.openingElement : ts.isJsxSelfClosingElement(n) ? n : null;
        if (el && ['input', 'select', 'textarea'].includes(el.tagName.getText())) controles.push({ el, ancestrais: pilha });
        ts.forEachChild(n, (c) => visita(c, [...pilha, n]));
      };
      visita(sf, []);
      const semAjuda = controles.filter(({ el, ancestrais }) => {
        const tipo = attr(el, 'type')?.initializer?.getText();
        if (tipo === '"file"' || tipo === '"hidden"') return false;
        if (attr(el, 'data-ajuda-de')) return false;
        if (ancestrais.some((a) => ts.isJsxElement(a) && a.openingElement.tagName.getText() === 'label' && temAjuda(a))) return false;
        const id = attr(el, 'id')?.initializer?.getText();
        return !(id && rotulosFor.includes(id));
      });
      expect(semAjuda.map(({ el }) => `${nome}:${sf.getLineAndCharacterOfPosition(el.getStart(sf)).line + 1}`)).toEqual([]);
      expect(K.JsxElement).toBeDefined();
    });
  }

  it('toda chave literal de ajuda usada no código existe nos dados', () => {
    const usados = new Set<string>();
    for (const arquivo of componentes()) {
      const codigo = readFileSync(arquivo, 'utf8');
      for (const m of codigo.matchAll(/<AjudaCampo id="([^"]+)"/g)) usados.add(m[1]);
      for (const m of codigo.matchAll(/\baj\('([^']+)'\)/g)) usados.add(m[1]);
      for (const m of codigo.matchAll(/data-ajuda-de="([^"]+)"/g)) usados.add(m[1]);
      for (const m of codigo.matchAll(/\baj="([^"]+)"/g)) usados.add(m[1]);
    }
    expect(usados.size).toBeGreaterThan(40);
    expect(Array.from(usados).filter((id) => !getAjuda(id))).toEqual([]);
  });
});

// ---------- 4. acessibilidade básica ----------
describe('ajuda: acessibilidade do botão e do popover', () => {
  const html = renderToStaticMarkup(React.createElement(AjudaCampo, { id: 'nozzleFlow', lang: 'pt' }));
  it('o botão fechado é um button com aria-expanded=false, aria-haspopup e rótulo', () => {
    expect(html).toContain('<button');
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-label="Ajuda"'); // sem DOM, ainda sem o nome do campo
    expect(html).not.toContain('role="dialog"');
  });
  it('no navegador o rótulo do botão vira "Ajuda: <nome do campo>" (PT) e "Help: <field name>" (EN), lido do rótulo que o envolve', () => {
    const fonte = readFileSync(path.join(RAIZ, 'components', 'AjudaCampo.tsx'), 'utf8');
    expect(fonte).toContain('nomeDoCampo(botao.current)');
    expect(fonte).toContain('`${rot.botao}: ${nome}`');
    expect(ROTULOS_AJUDA.pt.botao).toBe('Ajuda');
    expect(ROTULOS_AJUDA.en.botao).toBe('Help');
  });
  it('id inexistente não desenha botão', () => {
    expect(renderToStaticMarkup(React.createElement(AjudaCampo, { id: 'nao-existe', lang: 'pt' }))).toBe('');
  });
  it('Enter e Espaço abrem; Esc fecha e devolve o foco ao botão; outras teclas não mudam nada', () => {
    expect(aoApertarBotao(false, 'Enter')).toBe(true);
    expect(aoApertarBotao(false, ' ')).toBe(true);
    expect(aoApertarBotao(true, 'Enter')).toBe(false);
    expect(aoApertarBotao(false, 'a')).toBe(false);
    expect(aoApertarTecla(true, 'Escape')).toEqual({ aberto: false, focoNoBotao: true });
    expect(aoApertarTecla(false, 'Escape')).toEqual({ aberto: false, focoNoBotao: false });
    expect(aoApertarTecla(true, 'Tab')).toEqual({ aberto: true, focoNoBotao: false });
  });
  it('o código do popover liga o Esc, o clique fora, o foco de volta e o portal', () => {
    const fonte = readFileSync(path.join(RAIZ, 'components', 'AjudaCampo.tsx'), 'utf8');
    for (const trecho of ['aoApertarTecla', "addEventListener('mousedown'", "addEventListener('touchstart'", 'botao.current?.focus()', 'createPortal', 'role="dialog"', 'aria-expanded', 'max-w-[22rem]', 'left-3 right-3']) {
      expect(fonte, trecho).toContain(trecho);
    }
  });
});
