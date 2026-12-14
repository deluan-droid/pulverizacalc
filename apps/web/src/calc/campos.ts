/** Rótulos e unidades dos campos das telas (fonte única para tela, erro e relatório). */
import type { DescritorCampo } from '../lib/mensagens';

export const CAMPOS = {
  'cal-taxa': { rotulo: 'Volume de calda alvo (Q)', unidade: 'L/ha', casas: 1 },
  'cal-vel': { rotulo: 'Velocidade de trabalho (V)', unidade: 'km/h', casas: 2 },
  'cal-esp': { rotulo: 'Espaçamento entre bicos (E)', unidade: 'm', casas: 2 },
  'cal-vazao': { rotulo: 'Vazão medida por ponta (q)', unidade: 'L/min', casas: 3 },
  'cal-tol': { rotulo: 'Tolerância de calibração', unidade: '%', casas: 1 },
  'cal-nbicos': { rotulo: 'Número de bicos na barra (n)', casas: 0 },
  'bic-tempo': { rotulo: 'Tempo de coleta (igual para todas as pontas)', unidade: 's', casas: 1 },
  'bic-nominal': { rotulo: 'Vazão nominal da ponta nova (catálogo, na pressão de trabalho)', unidade: 'L/min', casas: 3 },
  'bic-requerida': { rotulo: 'Vazão requerida por ponta', unidade: 'L/min', casas: 3 },
  'bic-p1': { rotulo: 'Pressão atual no bico (P1)', unidade: 'bar', casas: 2 },
  'bic-q1': { rotulo: 'Vazão atual (q1)', unidade: 'L/min', casas: 3 },
  'bic-q2': { rotulo: 'Vazão desejada (q2)', unidade: 'L/min', casas: 3 },
  'bic-fmin': { rotulo: 'Pressão mínima da ponta (catálogo)', unidade: 'bar', casas: 2 },
  'bic-fmax': { rotulo: 'Pressão máxima da ponta (catálogo)', unidade: 'bar', casas: 2 },
  'bic-iso': { rotulo: 'Vazão necessária por ponta', unidade: 'L/min', casas: 3 },
  'cal-q': { rotulo: 'Volume de calda (Q)', unidade: 'L/ha', casas: 1 },
  'cda-area': { rotulo: 'Área a aplicar', unidade: 'ha', casas: 2 },
  'cda-tanque': { rotulo: 'Capacidade útil do tanque', unidade: 'L', casas: 0 },
  'cli-temp': { rotulo: 'Temperatura do ar', unidade: '°C', casas: 1 },
  'cli-ur': { rotulo: 'Umidade relativa do ar', unidade: '%', casas: 0 },
  'cli-vento': { rotulo: 'Velocidade do vento', unidade: 'km/h', casas: 1 },
  'cli-alt': { rotulo: 'Altitude do local', unidade: 'm', casas: 0 },
  'cob-diam': { rotulo: 'Diâmetro de gota (DMV)', unidade: 'µm', casas: 0 },
  'sim-vel': { rotulo: 'Velocidade de trabalho', unidade: 'km/h', casas: 2 },
  'sim-largura': { rotulo: 'Largura de trabalho', unidade: 'm', casas: 2 },
  'sim-ef': { rotulo: 'Eficiência de campo', unidade: '%', casas: 1 },
  'sim-area': { rotulo: 'Área', unidade: 'ha', casas: 2 },
  'sim-tanque': { rotulo: 'Capacidade do tanque', unidade: 'L', casas: 0 },
  'sim-abast': { rotulo: 'Tempo por abastecimento', unidade: 'min', casas: 1 },
  'sim-jornada': { rotulo: 'Jornada de trabalho', unidade: 'h', casas: 1 },
} as const satisfies Record<string, DescritorCampo>;

export type ChaveCampo = keyof typeof CAMPOS;

export const ROTULO_LIMITE = {
  ventoMin: { rotulo: 'Vento mínimo', unidade: 'km/h', casas: 1, core: 'windMin_km_h' },
  ventoMax: { rotulo: 'Vento máximo', unidade: 'km/h', casas: 1, core: 'windMax_km_h' },
  tempMax: { rotulo: 'Temperatura máxima', unidade: '°C', casas: 1, core: 'tempMax_C' },
  urMin: { rotulo: 'Umidade relativa mínima', unidade: '%', casas: 0, core: 'rhMin_pct' },
  dtMin: { rotulo: 'ΔT mínimo', unidade: '°C', casas: 1, core: 'deltaTMin_C' },
  dtMax: { rotulo: 'ΔT máximo', unidade: '°C', casas: 1, core: 'deltaTMax_C' },
} as const;

export type ChaveLimite = keyof typeof ROTULO_LIMITE;
export const CHAVES_LIMITE = Object.keys(ROTULO_LIMITE) as ChaveLimite[];
