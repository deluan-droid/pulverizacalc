import { relativeDeviation_pct } from 'pulverizacalc-core';

export interface ComparacaoReferencia { diferencaPct: number; dentroTolerancia: boolean }
export function compararComReferencia(medido: number, referencia: number, toleranciaPct: number): ComparacaoReferencia {
  const diferencaPct = referencia === 0 ? Infinity : relativeDeviation_pct(medido, referencia);
  return { diferencaPct, dentroTolerancia: Math.abs(diferencaPct) <= toleranciaPct };
}
export function pacoteAuditoria(registros: unknown[], favoritos: string[]) {
  return {
    schema: 'pulverizacalc-auditoria-v1',
    geradoEm: new Date().toISOString(),
    formulas: {
      vazaoBico: 'q = Q * v * e / 600',
      taxa: 'Q = 600 * q / (v * e)',
      pressao: 'q2 = q1 * sqrt(P2 / P1)',
      deltaT: 'Delta T = T - Tw; Tw psicrometrico (FAO-56) com pressao pela altitude',
      drone: 'qTotal = taxa * velocidade * faixa / 600',
      cv: 'CV = desvio-padrao amostral / media * 100',
    },
    limites: [
      'Nao recomenda produto nem dose.',
      'Nao substitui bula, receituario ou responsavel tecnico.',
      'Classe de gota entre pontos diferentes da tabela nao e inventada.',
      'Dados de fabricantes exibem fonte e aguardam autorizacao para distribuicao publica ampla.',
    ],
    favoritos,
    registros,
  };
}
