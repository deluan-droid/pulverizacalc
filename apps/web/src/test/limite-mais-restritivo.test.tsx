/** O limite mais restritivo manda: bula x Configurações no clima, no assistente, no registro e no relatório. */
import { describe, expect, it } from 'vitest';
import { avaliarLimitesConfig, lerLimitesBula } from '../calc/registroOperacao';
import { cloneDefaultLimiares, type LimiarKey } from '../data/limiares';
import { convertInputsLanguage } from '../persistencia/normalizar';
import { interpretar } from '../regras/interpretacao';
import { extrasDaTela } from '../relatorio/extras';
import type { CalculatorInputs, Language } from '../types/calculator';
import { calculateAll, getInitialExampleInputs, validateDropletSamples, validateInputs } from '../utils/calculations';

// Exemplo: 25 °C, 58 %, vento 6,5 km/h, Delta T 6,0: tudo verde sem bula.
function clima(over: Partial<CalculatorInputs> = {}, lims: Partial<Record<LimiarKey, number>> = {}, lang: Language = 'pt') {
  const inputs = { ...getInitialExampleInputs(lang), ...over };
  const limiares = cloneDefaultLimiares();
  for (const [k, v] of Object.entries(lims)) limiares[k as LimiarKey] = { ...limiares[k as LimiarKey], valor: v as number };
  const errors = validateInputs(inputs, lang);
  const sampleErrors = validateDropletSamples(inputs.dropletSamples, lang);
  const results = calculateAll(inputs, lang, errors, sampleErrors, limiares);
  const ctx = { lang, inputs, results, limiares, errors, sampleErrors };
  return {
    r: results.weatherDeltaT,
    a: results.weatherDeltaT.parametroAlertas!,
    frases: interpretar({ tela: 'weatherDeltaT', lang, resultados: results, entradas: inputs, limiares, errors, sampleErrors }),
    relatorio: extrasDaTela('weatherDeltaT', ctx),
  };
}

describe('limite mais restritivo no clima', () => {
  it('sem bula o exemplo é verde; igual ao limite da bula não excede', () => {
    expect(clima().r.overallLevel).toBe('verde');
    expect(clima({ labelWindMax: '6,5' }).r.overallLevel).toBe('verde');
  });

  it.each([
    ['labelWindMax', '5', 'vento', 'R12-V-BULA'],
    ['labelTempMax', '20', 'temperatura', 'R12-T-BULA'],
    ['labelHumidityMin', '70', 'umidade', 'R12-UR-BULA'],
    ['labelDeltaTMax', '4', 'deltaT', 'R12-DT-BULA'],
  ] as const)('bula mais restritiva vence: %s', (campo, valor, param, codigo) => {
    const c = clima({ [campo]: valor });
    expect(c.a[param].nivel).toBe('vermelho');
    expect(c.a[param].codigo).toBe(codigo);
    expect(c.r.overallLevel).toBe('vermelho');
    expect(c.r.reasons).toContain('labelLimitExceeded');
    expect(c.frases.some((f) => f.nivel === 'atencao' && f.texto.includes('limite da bula'))).toBe(true);
    expect(c.relatorio.alertas.some((x) => x.codigo === codigo)).toBe(true);
  });

  it('bula mais folgada não afrouxa o limite de Configurações', () => {
    expect(clima({ windSpeed: '12', labelWindMax: '15' }).a.vento.nivel).toBe('vermelho');
  });

  it('indução de ar: só afrouxa o padrão do app, nunca a bula nem um limite trocado pelo usuário', () => {
    const v = { windSpeed: '12', hasAirInductionNozzle: true };
    expect(clima(v).a.vento.nivel).toBe('amarelo');
    expect(clima({ ...v, labelWindMax: '10' }).a.vento.nivel).toBe('vermelho');
    const trocado = clima(v, { climaVentoMaxBulaKmH: 8 });
    expect(trocado.a.vento.nivel).toBe('vermelho');
    expect(trocado.a.vento.texto).toContain('8,0 km/h');
    expect(trocado.r.windInBand).toBe(false);
  });

  it('valor ilegível não some: avisa e tira o verde', () => {
    const c = clima({ labelWindMax: 'dez' });
    expect(c.r.overallLevel).toBe('amarelo');
    expect(c.a.bulaIlegivel?.texto).toContain('Bula: vento máx.');
    expect(c.relatorio.alertas.some((x) => x.codigo === 'R12-BULA-LER')).toBe(true);
  });
});

describe('limite mais restritivo no registro de operação', () => {
  it('compara também com Configurações e ignora condição ausente', () => {
    const c = { ventoKmh: 12, temperaturaC: null, umidadePct: null, deltaT: null };
    expect(avaliarLimitesConfig(c, cloneDefaultLimiares())).toEqual(['Vento 12 km/h acima do limite de Configurações (10 km/h).']);
  });

  it('trocar o idioma mantém o valor do limite da bula', () => {
    const pt = { ...getInitialExampleInputs('pt'), labelWindMax: '7,5' };
    expect(lerLimitesBula(convertInputsLanguage(pt, 'pt', 'en'), 'en')).toEqual({ limites: { ventoMaxKmh: 7.5 }, ilegiveis: [] });
  });
});
