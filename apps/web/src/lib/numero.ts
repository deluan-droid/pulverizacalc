/**
 * Entrada e apresentação de números em PT-BR.
 * Aqui não há fórmula de cálculo: só leitura do texto digitado e formatação.
 */

export type Leitura =
  | { readonly ok: true; readonly valor: number; readonly nota?: NotaLeitura }
  | { readonly ok: false; readonly motivo: 'VAZIO' | 'INVALIDO' };

/** Nota informativa sobre como o texto foi interpretado (não é erro). */
export type NotaLeitura = 'PONTO_COMO_DECIMAL';

const NUMERO = /^[-+]?(\d+([.,]\d*)?|[.,]\d+)$/;
const MILHAR_COM_VIRGULA = /^[-+]?\d{1,3}(\.\d{3})+,\d*$/;
const MILHAR_SO_PONTOS = /^[-+]?\d{1,3}(\.\d{3}){2,}$/;
const PARECE_MILHAR = /^[-+]?\d{1,3}\.\d{3}$/;

/**
 * Lê "1,5", "1.5", "2.000,5" ou "1.234.567". Vírgula ou ponto valem como decimal.
 * Um único ponto é sempre decimal ("2.000" = 2); por isso devolve a nota
 * PONTO_COMO_DECIMAL para a tela avisar. Nunca devolve NaN nem Infinity.
 */
export function lerNumero(texto: string): Leitura {
  const t = texto.replace(/\s+/g, '');
  if (t === '') return { ok: false, motivo: 'VAZIO' };
  let normal: string;
  if (MILHAR_COM_VIRGULA.test(t)) normal = t.replace(/\./g, '').replace(',', '.');
  else if (MILHAR_SO_PONTOS.test(t)) normal = t.replace(/\./g, '');
  else if (NUMERO.test(t)) normal = t.replace(',', '.');
  else return { ok: false, motivo: 'INVALIDO' };
  const valor = Number(normal);
  if (!Number.isFinite(valor)) return { ok: false, motivo: 'INVALIDO' };
  return PARECE_MILHAR.test(t) ? { ok: true, valor, nota: 'PONTO_COMO_DECIMAL' } : { ok: true, valor };
}

const cache = new Map<string, Intl.NumberFormat>();
function formatador(casas: number, sinal: boolean): Intl.NumberFormat {
  const chave = `${casas}|${sinal}`;
  let f = cache.get(chave);
  if (f === undefined) {
    f = new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas,
      signDisplay: sinal ? 'exceptZero' : 'auto',
    });
    cache.set(chave, f);
  }
  return f;
}

/** Formata com vírgula decimal. Valor não finito vira "indisponível" (nunca NaN/Infinity). */
export function fmt(valor: number | null | undefined, casas = 2, opcoes: { sinal?: boolean } = {}): string {
  if (valor === null || valor === undefined || !Number.isFinite(valor)) return 'indisponível';
  const texto = formatador(casas, opcoes.sinal === true).format(valor);
  // evita "-0,00" quando o valor arredondado é zero
  return /^[-+]?0([,.]0+)?$/.test(texto) ? texto.replace(/^[-+]/, '') : texto;
}

/** Número → texto editável em PT-BR, sem separador de milhar (para preencher campos). */
export function paraCampo(valor: number, casas = 2): string {
  if (!Number.isFinite(valor)) return '';
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: casas, useGrouping: false }).format(valor);
}
