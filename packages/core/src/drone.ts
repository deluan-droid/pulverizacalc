/**
 * Drone pulverizador (ARP): vazão total, velocidade máxima, autonomia e voos.
 *   q [L/min] = Q [L/ha] · V [km/h] · faixa [m] / 600   (mesma lei da barra)
 *   Ce [ha/h] = V · faixa / 10
 * Os campos de saída seguem os nomes já usados pelas telas (sufixo da unidade).
 */
import { requiredNozzleFlow_L_min, requiredSpeed_km_h } from './calibration';
import { fieldCapacity_ha_h } from './capacity';
import { fail, ok, type Result } from './result';
import { relativeDeviation_pct } from './statistics';
import { Checker } from './validation';
import { speedKmh_to_ms } from './units';

export interface DronePlanInput {
  taxaLHa: number;
  velocidadeKmh: number;
  faixaM: number;
  capacidadeTanqueL: number;
  numAtomizadores: number;
  vazaoMaxSistemaLMin: number;
  areaHa: number;
  /** Faixa molhada medida em campo [m]; null/ausente = não informada. */
  faixaMolhadaM?: number | null;
}

export interface DronePlanResult {
  qTotLMin: number;
  qaLMin: number;
  vkKmh: number;
  vmMs: number;
  vkMaxKmh: number;
  vmMaxMs: number;
  areaPorVooHa: number;
  tempoPorVooMin: number;
  numVoos: number;
  capacidadeTeoricaHaH: number;
  /** null quando a faixa molhada não foi informada. */
  sobreposicaoPassadasPct: number | null;
}

export function dronePlan(i: DronePlanInput): Result<DronePlanResult> {
  const c = new Checker();
  c.finite('taxaLHa', i.taxaLHa);
  c.finite('velocidadeKmh', i.velocidadeKmh);
  c.finite('faixaM', i.faixaM);
  c.finite('capacidadeTanqueL', i.capacidadeTanqueL);
  c.finite('numAtomizadores', i.numAtomizadores);
  c.finite('vazaoMaxSistemaLMin', i.vazaoMaxSistemaLMin);
  c.finite('areaHa', i.areaHa);
  if (c.failed) return fail(c.errors);

  const { taxaLHa, velocidadeKmh, faixaM, capacidadeTanqueL, numAtomizadores, vazaoMaxSistemaLMin, areaHa, faixaMolhadaM } = i;
  const qTotLMin = requiredNozzleFlow_L_min(taxaLHa, velocidadeKmh, faixaM);
  const qaLMin = numAtomizadores > 0 ? qTotLMin / numAtomizadores : qTotLMin;
  const vkMaxKmh = taxaLHa > 0 && faixaM > 0 ? requiredSpeed_km_h(vazaoMaxSistemaLMin, taxaLHa, faixaM) : 0;
  const areaPorVooHa = taxaLHa > 0 ? capacidadeTanqueL / taxaLHa : 0;
  const tempoPorVooMin = qTotLMin > 0 ? capacidadeTanqueL / qTotLMin : 0;
  const numVoos = capacidadeTanqueL > 0 ? Math.max(1, Math.ceil((areaHa * taxaLHa) / capacidadeTanqueL - 1e-9)) : 0;
  const sobreposicaoPassadasPct =
    faixaMolhadaM !== null && faixaMolhadaM !== undefined && Number.isFinite(faixaMolhadaM) && faixaM > 0
      ? relativeDeviation_pct(faixaMolhadaM, faixaM)
      : null;

  return ok({
    qTotLMin,
    qaLMin,
    vkKmh: velocidadeKmh,
    vmMs: speedKmh_to_ms(velocidadeKmh),
    vkMaxKmh,
    vmMaxMs: speedKmh_to_ms(vkMaxKmh),
    areaPorVooHa,
    tempoPorVooMin,
    numVoos,
    capacidadeTeoricaHaH: fieldCapacity_ha_h(velocidadeKmh, faixaM, 100),
    sobreposicaoPassadasPct,
  });
}
