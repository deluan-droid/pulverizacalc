export interface LimitesBula { ventoMaxKmh?: number; temperaturaMaxC?: number; umidadeMinPct?: number; deltaTMax?: number }
export interface CondicoesOperacao { ventoKmh: number; temperaturaC: number; umidadePct: number; deltaT: number }
export function avaliarLimitesBula(c: CondicoesOperacao, l: LimitesBula): string[] {
  const avisos: string[] = [];
  if (l.ventoMaxKmh !== undefined && c.ventoKmh > l.ventoMaxKmh) avisos.push(`Vento ${c.ventoKmh} km/h acima do limite informado da bula (${l.ventoMaxKmh} km/h).`);
  if (l.temperaturaMaxC !== undefined && c.temperaturaC > l.temperaturaMaxC) avisos.push(`Temperatura ${c.temperaturaC} °C acima do limite informado da bula (${l.temperaturaMaxC} °C).`);
  if (l.umidadeMinPct !== undefined && c.umidadePct < l.umidadeMinPct) avisos.push(`Umidade ${c.umidadePct}% abaixo do mínimo informado da bula (${l.umidadeMinPct}%).`);
  if (l.deltaTMax !== undefined && c.deltaT > l.deltaTMax) avisos.push(`Delta T ${c.deltaT} acima do limite informado da bula (${l.deltaTMax}).`);
  return avisos;
}
