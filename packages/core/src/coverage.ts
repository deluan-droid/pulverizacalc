/**
 * Densidade TEÓRICA MÁXIMA de gotas: N = (6×10⁷/π)·Q/d³  [gotas/cm²]
 * Q [L/ha], d [µm]. Prova: Q L/ha = Q·10⁻² mm³/cm²; gota = π·d³·10⁻⁹/6 mm³.
 *
 * Hipóteses (sempre devolvidas): gota única (monodispersa), deposição total,
 * alvo plano horizontal. NÃO é comparável a leitura de papel hidrossensível.
 * Sensibilidade: δN/N = 3·δd/d.
 */
import { fail, ok, type Result } from './result';
import { Checker, LIMITS } from './validation';

export const COV = {
  THEORETICAL_UPPER_BOUND: 'W_COVERAGE_THEORETICAL_UPPER_BOUND',
} as const;

export type CoverageAssumption = 'MONODISPERSE_SINGLE_DIAMETER' | 'FULL_DEPOSITION' | 'FLAT_HORIZONTAL_TARGET';

export const COVERAGE_ASSUMPTIONS: readonly CoverageAssumption[] = [
  'MONODISPERSE_SINGLE_DIAMETER',
  'FULL_DEPOSITION',
  'FLAT_HORIZONTAL_TARGET',
];

export function theoreticalDropletDensity(i: { rate_L_ha: number; dropletDiameter_um: number }): Result<{
  density_per_cm2: number;
  /** Sensibilidade relativa: variação % de N por 1% de variação em d. */
  diameterSensitivity: number;
  assumptions: readonly CoverageAssumption[];
}> {
  const c = new Checker();
  c.positive('rate_L_ha', i.rate_L_ha);
  if (c.positive('dropletDiameter_um', i.dropletDiameter_um)) c.hard('dropletDiameter_um', i.dropletDiameter_um, LIMITS.dropletDiameter_um.hard);
  if (c.failed) return fail(c.errors);
  return ok(
    {
      density_per_cm2: ((6e7 / Math.PI) * i.rate_L_ha) / i.dropletDiameter_um ** 3,
      diameterSensitivity: -3,
      assumptions: COVERAGE_ASSUMPTIONS,
    },
    [{ code: COV.THEORETICAL_UPPER_BOUND }],
  );
}
