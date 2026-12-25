import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { calcTireRowClearance } from '../calc';
import { CroquiSvg, type CroquiDimensions } from '../components/CroquiSvg';

type Tela = React.ComponentProps<typeof CroquiSvg>['screen'];
const svg = (screen: Tela, dimensions: CroquiDimensions, emMovimento = true) =>
  renderToStaticMarkup(React.createElement(CroquiSvg, { screen, lang: 'pt', calView: 'side', dimensions, emMovimento }));
const variavel = (html: string, nome: string) => parseFloat(new RegExp(`${nome}:([\\d.]+)`).exec(html)![1]);

describe('desenho em movimento na velocidade real', () => {
  it('calibração: 8 km/h = 2,22 m/s x 28 px/m; o dobro da velocidade anda o dobro', () => {
    expect(variavel(svg('calibration', { speedNum: 8 }), '--v')).toBeCloseTo(62.22, 2);
    expect(variavel(svg('calibration', { speedNum: 16 }), '--v')).toBeCloseTo(124.44, 2);
  });
  it('velocidade: a travessia dura o tempo real da pista (100 m a 8 km/h = 45 s)', () => {
    expect(variavel(svg('speedCapacity', { speedNum: 8, distanceNum: 100 }), '--travessia')).toBeCloseTo(45, 6);
  });
  it('simulação: passada de 250 m (barra de 24 m) a 8 km/h leva 1 min 52 s; o dobro da velocidade, metade do tempo', () => {
    const dura = (speedNum: number, ritmo: number) =>
      variavel(renderToStaticMarkup(React.createElement(CroquiSvg, { screen: 'operationSim', lang: 'pt', dimensions: { speedNum, boomWidthNum: 24 }, emMovimento: true, ritmo })), '--travessia');
    // 6 passadas de 249,6 m + 5 meias-voltas de raio 12 m = 1686,1 m, a 2,222 m/s
    expect(dura(8, 1)).toBeCloseTo((6 * 249.6 + 5 * Math.PI * 12) / (8 / 3.6), 3);
    expect(dura(16, 1)).toBeCloseTo(dura(8, 1) / 2, 6);
    expect(dura(8, 10)).toBeCloseTo(dura(8, 1) / 10, 6);
  });
  it('planta só deita em movimento e com sobreposição do pneu', () => {
    const folga = (tireWidthM: number) => calcTireRowClearance({ rowSpacingM: 0.5, trackWidthM: 3, tireWidthM });
    const lateral = (w: number, mov: boolean) => svg('calibration', { speedNum: 8, tireClearance: folga(w) }, mov);
    expect(lateral(0.6, true)).toContain('deitadas');
    expect(lateral(0.38, true)).not.toContain('deitadas');
    expect(lateral(0.6, false)).not.toContain('deitadas');
  });
  it.each(['front', 'rear', 'iso', 'side', 'top'] as const)('vista %s se mexe e mostra o amassamento só com sobreposição', (calView) => {
    const vista = (tireWidthM: number) =>
      renderToStaticMarkup(
        React.createElement(CroquiSvg, {
          screen: 'calibration', lang: 'pt', calView, emMovimento: true,
          dimensions: { speedNum: 8, rowSpacingNum: 0.5, trackWidthNum: 3, tireWidthNum: tireWidthM, tireClearance: calcTireRowClearance({ rowSpacingM: 0.5, trackWidthM: 3, tireWidthM }) },
        })
      );
    const pisa = vista(0.6);
    const passa = vista(0.38);
    expect(pisa).toMatch(/class="(garras|garras-desce|roda|roda roda-iso)"/);
    const marca = { front: 'class="prensada"', rear: 'scale(1.5, 0.16)', iso: '#7E8F3C', side: 'deitadas', top: '#8A9A4B' }[calView];
    expect(pisa).toContain(marca);
    expect(passa).not.toContain(marca);
    expect(pisa).not.toMatch(/NaN|undefined/);
  });
  it.each(['dilutionTank', 'operationSim', 'weatherDeltaT'] as Tela[])('%s sem dados não mostra NaN nem número inventado', (tela) => {
    const calda = { tanqueL: null, utilL: null, aguaL: null, produto: null, unidade: 'L', cargas: null, areaHa: null, areaCargaHa: null, volumeLHa: null };
    const ciclo = { areaHa: null, volumeLHa: null, tanqueL: null, capacidadeHaH: null, recargaMin: null, paradas: null, autonomiaHa: null, velocidadeKmh: null, barraM: null };
    const clima = { tC: null, tuC: null, ur: null, ventoKmh: null, altitudeM: null, pressaoKpa: null, deltaT: null };
    expect(svg(tela, { calda, ciclo, clima }, false)).not.toMatch(/NaN|undefined|Infinity|null/);
  });
  it('pausar congela sem voltar ao desenho parado', () => {
    const pausado = renderToStaticMarkup(React.createElement(CroquiSvg, { screen: 'calibration', lang: 'pt', dimensions: { speedNum: 8 }, emMovimento: true, pausado: true }));
    expect(pausado).toContain('em-movimento pausado');
  });
  it('parado sem velocidade ou com o botão desligado', () => {
    expect(svg('calibration', { speedNum: null })).not.toContain('em-movimento');
    expect(svg('calibration', { speedNum: 8 }, false)).not.toContain('em-movimento');
  });
});
