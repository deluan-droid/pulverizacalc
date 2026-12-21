/** Adaptador da simulação do mapa de uniformidade sobre o motor (packages/core). */
import { spraySimulationMap } from 'pulverizacalc-core';
import type { SimHeatmapInput, SimHeatmapOutput } from 'pulverizacalc-core';
import { desembrulhar } from './nucleo';

export type { SimHeatmapInput, SimHeatmapOutput, SimPassGeometry, SimPerfilBico } from 'pulverizacalc-core';

export function calcSimulacaoMapa(input: SimHeatmapInput): SimHeatmapOutput {
  return desembrulhar(spraySimulationMap(input), 'simulacaoMapa');
}
