/**
 * Assistente de interpretação por regras: com entrada fixa devolve as frases esperadas
 * (texto exato, PT e EN), a frase muda quando o limiar muda, e bloqueado diz o que falta.
 */
import { describe, expect, it } from 'vitest';
import { cloneDefaultLimiares, type LimiarKey } from '../data/limiares';
import { interpretar, type Frase, type TelaCalculo } from '../regras/interpretacao';
import type { CalculatorInputs, Language } from '../types/calculator';
import { SCREEN_FIELDS, calculateAll, getInitialExampleInputs, validateDropletSamples, validateInputs } from '../utils/calculations';

function frases(
  lang: Language,
  tela: TelaCalculo,
  limiares: Partial<Record<LimiarKey, number>> = {},
  over: Partial<CalculatorInputs> = {}
): Frase[] {
  const inputs = { ...getInitialExampleInputs(lang), ...over } as CalculatorInputs;
  const errors = validateInputs(inputs, lang);
  const sampleErrors = validateDropletSamples(inputs.dropletSamples, lang);
  const L = cloneDefaultLimiares();
  for (const [k, v] of Object.entries(limiares)) L[k as LimiarKey] = { ...L[k as LimiarKey], valor: v as number };
  const resultados = calculateAll(inputs, lang, errors, sampleErrors, L);
  return interpretar({ tela, lang, resultados, entradas: inputs, limiares: L, errors, sampleErrors });
}
const textos = (fs: Frase[]) => fs.map((f) => f.texto);

describe('interpretação: texto exato com a entrada de exemplo', () => {
  it('calibração PT', () => {
    expect(textos(frases('pt', 'calibration'))).toEqual([
      'Taxa real 156,0 L/ha (meta 150,0 L/ha), 4,0 % acima da meta, dentro da sua tolerância de 5 %.',
      'Para atingir a meta com a velocidade e o espaçamento informados, a vazão por bico seria 1,00 L/min; a informada foi 1,04 L/min.',
      'Altura da barra 0,50 m, igual ou acima da altura mínima de 0,35 m calculada para o leque informado.',
      'Coleta: maior desvio no bico 7, 9,0 % em relação à vazão necessária para a meta, acima do limite verde de 5 %, até o limite de 10 %; conferir a ponta e o filtro.',
      '0 % dos bicos medidos estão fora do limite, dentro do máximo de 10 %.',
    ]);
  });

  it('calibração EN', () => {
    expect(textos(frases('en', 'calibration'))).toEqual([
      'Actual rate 156.0 L/ha (target 150.0 L/ha), 4.0 % above the target, within your tolerance of 5 %.',
      'To reach the target with the speed and spacing entered, the flow per nozzle would be 1.00 L/min; the one entered was 1.04 L/min.',
      'Boom height 0.50 m, at or above the minimum height of 0.35 m calculated for the fan entered.',
      'Collection: largest deviation on nozzle 7, 9.0 % against the flow needed for the target, above the green limit of 5 %, up to the limit of 10 %; check the tip and strainer.',
      '0 % of the measured nozzles are outside the limit, within the maximum of 10 %.',
    ]);
  });

  it('no exemplo, a média da coleta por bico bate com a vazão informada', () => {
    const e = getInitialExampleInputs('en');
    const ml = e.collectedVolumesMl.map(Number);
    const media = (ml.reduce((a, b) => a + b, 0) / ml.length / 1000) * (60 / Number(e.collectionTimeSec));
    expect(media).toBeCloseTo(Number(e.nozzleFlow), 6);
  });

  it('a primeira frase mostra a origem: resultado, limiar com valor e fonte', () => {
    const f = frases('pt', 'calibration')[0];
    expect(f.nivel).toBe('ok');
    expect(f.origem).toBe(
      'Resultado: taxa real e desvio da calibração. Limiar em Configurações: Desvio de taxa tolerável (verde) = 5 % (F-ESALQ); Desvio de taxa alerta (amarelo até) = 10 % (F-ESALQ).'
    );
  });

  it.each([
    ['pt', 'speedCapacity', 'Velocidade medida 8,00 km/h (2,22 m/s) com 1 repetição(ões); capacidade efetiva 13,44 ha/h, ou 4,5 min/ha.'],
    ['pt', 'speedCapacity', 'Velocidade dentro do aviso de 14 km/h definido em Configurações.'],
    ['pt', 'nozzles', 'Vazão necessária por bico 1,00 L/min, com 48 bicos (48,0 L/min na barra); pressão necessária 3,00 bar para o bico informado.'],
    ['pt', 'nozzles', 'Vazão medida 14,0 % acima da esperada na pressão de trabalho (limite verde 5 %, alerta 10 %); vazão acima da esperada: verificar o desgaste da ponta.'],
    ['pt', 'dropletUniformity', 'CV da densidade 11 %, dentro do limite de 15 % definido em Configurações.'],
    ['pt', 'dilutionTank', 'Calda total 15.000,0 L em 8 carga(s) de tanque; cada tanque cobre 13,33 ha.'],
    ['pt', 'dilutionTank', 'Produtos líquidos somam 1,7 % do tanque, dentro do alerta de 20 %.'],
    ['pt', 'weatherDeltaT', 'Delta T 6,0 °C, dentro da sua faixa de 2 °C a 8 °C.'],
    ['pt', 'weatherDeltaT', 'Umidade relativa 58 %, igual ou acima do mínimo de 55 % que você definiu.'],
    ['pt', 'operationSim', 'Simulação: 15.000 L de calda em 8 carga(s), 7 parada(s) para reabastecer, tempo total 9 h 46 min.'],
    ['pt', 'operationSim', 'Autonomia de 60 min por tanque (13,3 ha), igual ou acima do aviso de 20 min.'],
    ['pt', 'droneSprayer', 'Vazão por atomizador 1,20 L/min, dentro do máximo de 12 L/min definido em Configurações.'],
    ['pt', 'droneSprayer', 'Volume-alvo 10,0 L/ha, igual ou acima do aviso de 10 L/ha.'],
    ['en', 'speedCapacity', 'Speed within the warning of 14 km/h set in Settings.'],
    ['en', 'nozzles', 'Measured flow 14.0 % above the expected at working pressure (green limit 5 %, alert 10 %); flow above expected: check tip wear.'],
    ['en', 'dropletUniformity', 'Density CV 11 %, within the limit of 15 % set in Settings.'],
    ['en', 'dilutionTank', 'Liquid products add up to 1.7 % of the tank, within the alert of 20 %.'],
    ['en', 'weatherDeltaT', 'Delta T 6.0 °C, within your range of 2 °C to 8 °C.'],
    ['en', 'operationSim', 'Autonomy of 60 min per tank (13.3 ha), at or above the warning of 20 min.'],
    ['en', 'droneSprayer', 'Flight speed 24.0 km/h, within the warning of 30 km/h.'],
  ] as [Language, TelaCalculo, string][])('%s %s: "%s"', (lang, tela, esperado) => {
    expect(textos(frases(lang, tela))).toContain(esperado);
  });
});

describe('interpretação: muda quando o limiar muda', () => {
  it('calibração: tolerância menor tira o "dentro"', () => {
    const f = frases('pt', 'calibration', { calibracaoDesvioVerdePct: 3 })[0];
    expect(f.nivel).toBe('atencao');
    expect(f.texto).toBe(
      'Taxa real 156,0 L/ha (meta 150,0 L/ha), 4,0 % acima da meta, acima da sua tolerância de 3 %, ainda dentro do limite de alerta de 10 %.'
    );
  });
  it('papel: CV acima do limite do usuário aponta os cartões extremos', () => {
    expect(textos(frases('pt', 'dropletUniformity', { papelCvVerdeMaxPct: 8 }))).toContain(
      'CV da densidade 11 %, acima do limite de 8 %, até o máximo de 25 % definido em Configurações; menor densidade no cartão 4 e maior no cartão 3: conferir pontas e altura.'
    );
  });
  it('clima: faixas de Delta T e de vento do usuário', () => {
    const t = textos(frases('pt', 'weatherDeltaT', { climaDeltaTIdealMaxC: 5, climaVentoIdealMaxKmH: 5 }));
    expect(t).toContain('Delta T 6,0 °C, acima do máximo de 5 °C, até o limite de 10 °C.');
    expect(t).toContain('Vento 6,5 km/h, acima de 5 km/h, até o máximo de 10 km/h.');
  });
  it('velocidade, simulação, drone, calda e bicos', () => {
    expect(textos(frases('pt', 'speedCapacity', { velocidadeAvisoKmH: 6 }))).toContain('Velocidade acima do aviso de 6 km/h definido em Configurações.');
    const sim = textos(frases('pt', 'operationSim', { autonomiaTanqueAvisoMin: 90, recargaParcelaMaxPct: 20 }));
    expect(sim).toContain('Autonomia de 60 min por tanque (13,3 ha), abaixo do aviso de 90 min.');
    expect(sim).toContain('Reabastecer ocupa 24 % do tempo total, acima do aviso de 20 %; verificar a logística de abastecimento.');
    expect(textos(frases('pt', 'droneSprayer', { droneVolumeAvisoLHa: 12 }))).toContain('Volume-alvo 10,0 L/ha, abaixo do aviso de 12 L/ha.');
    expect(textos(frases('pt', 'dilutionTank', { caldaMaxLiquidoPct: 1 }))).toContain(
      'Produtos líquidos somam 1,7 % do tanque, acima do alerta de 1 %; conferir a compatibilidade e a ordem de mistura na bula.'
    );
    expect(textos(frases('pt', 'nozzles', { coletaBicoAmareloPct: 20 }))).toContain(
      'Vazão medida 14,0 % acima da esperada na pressão de trabalho (limite verde 5 %, alerta 20 %).'
    );
  });
});

describe('interpretação: cálculo bloqueado diz o que falta', () => {
  it('calibração sem velocidade', () => {
    const f = frases('pt', 'calibration', {}, { speed: '' });
    expect(f).toHaveLength(1);
    expect(f[0].nivel).toBe('bloqueado');
    expect(f[0].texto).toBe('Cálculo bloqueado. Preencha ou corrija: Velocidade.');
  });
  it('drone sem volume-alvo, em inglês', () => {
    expect(textos(frases('en', 'droneSprayer', {}, { droneTargetVolume: '' }))).toEqual(['Calculation blocked. Fill in or correct: Drone target volume.']);
  });
  it('papel sem a contagem de um cartão', () => {
    const base = getInitialExampleInputs('pt');
    const amostras = base.dropletSamples.map((s, i) => (i === 0 ? { ...s, count: '' } : s));
    expect(textos(frases('pt', 'dropletUniformity', {}, { dropletSamples: amostras }))).toEqual(['Cálculo bloqueado. Preencha ou corrija: Contagem de gotas.']);
  });
  it.each(Object.keys(SCREEN_FIELDS) as TelaCalculo[])('%s: campo vazio nunca produz frase com número', (tela) => {
    const campo = (SCREEN_FIELDS[tela] as string[])[0];
    if (!campo) return;
    const f = frases('pt', tela, {}, { [campo]: '' } as Partial<CalculatorInputs>);
    expect(f).toHaveLength(1);
    expect(f[0].nivel).toBe('bloqueado');
    expect(f[0].texto).not.toMatch(/\d/);
  });
});

describe('interpretação: regras do produto', () => {
  it('nenhuma frase indica produto ou dose, nem usa termo proibido', () => {
    const proibidos = ['ideal', 'recomend', 'liberado', 'aprovado', 'seguro para', 'recommend', 'approved', 'safe to', '—', '–'];
    for (const lang of ['pt', 'en'] as const) {
      for (const tela of Object.keys(SCREEN_FIELDS) as TelaCalculo[]) {
        for (const f of frases(lang, tela)) {
          const t = `${f.texto} ${f.origem}`.toLowerCase();
          for (const p of proibidos) expect(t, `${lang} ${tela}: ${f.texto}`).not.toContain(p);
        }
      }
    }
  });
  it('toda frase tem origem não vazia', () => {
    for (const tela of Object.keys(SCREEN_FIELDS) as TelaCalculo[]) for (const f of frases('pt', tela)) expect(f.origem.length).toBeGreaterThan(10);
  });
});
