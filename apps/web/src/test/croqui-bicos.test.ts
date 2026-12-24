import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cloneDefaultLimiares } from '../data/limiares';
import { calculateAll, getInitialExampleInputs, validateDropletSamples, validateInputs } from '../utils/calculations';
import { SettingsView } from '../components/SettingsView';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

it('o desenho conta os bicos pela mesma regra do motor', () => {
  const i = getInitialExampleInputs('pt');
  const r = calculateAll(i, 'pt', validateInputs(i, 'pt'), validateDropletSamples(i.dropletSamples, 'pt'), cloneDefaultLimiares());
  expect(r.nozzles.nozzleCount).toBe(48);
  expect(readFileSync('src/components/CroquiSvg.tsx', 'utf8')).toContain('Math.round(boomM / nozzleSpacingM));');
});

it('Configurações não repete grupo', () => {
  const h = renderToStaticMarkup(
    React.createElement(SettingsView, { lang: 'pt', limiares: cloneDefaultLimiares() } as unknown as React.ComponentProps<typeof SettingsView>)
  );
  expect(h.split('Velocidade, Eficiência e Operação').length - 1).toBe(1);
});
