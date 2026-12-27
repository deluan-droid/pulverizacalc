/**
 * Leitor de um subconjunto de TeX que devolve nós com os nomes do MathML (o navegador desenha frações,
 * raízes e índices sem biblioteca, offline e no PDF). Palavras são um símbolo só: produto se escreve com \cdot.
 * Aceita: \dfrac{}{} \sqrt{} \bar{} \abs{} \u{unidade} \t{texto} _ ^ ( ) [ ] \lceil \rceil e os símbolos da tabela.
 */
export interface NoTex {
  k: 'mi' | 'mn' | 'mo' | 'mtext' | 'mrow' | 'mfrac' | 'msqrt' | 'mover' | 'msub' | 'msup' | 'msubsup';
  v?: string;
  f?: NoTex[];
}

const SIMBOLO: Record<string, [NoTex['k'], string]> = {
  '\\cdot': ['mo', '·'], '\\times': ['mo', '×'], '\\pm': ['mo', '±'], '\\approx': ['mo', '≈'], '\\Rightarrow': ['mo', '⇒'],
  '\\sum': ['mo', '∑'], '\\ldots': ['mi', '…'], '\\theta': ['mi', 'θ'], '\\gamma': ['mi', 'γ'], '\\Delta': ['mi', 'Δ'], '\\%': ['mi', '%'], '-': ['mo', '−'],
};
const FECHA: Record<string, [string, string, string]> = { '(': ['(', ')', ')'], '[': ['[', ']', ']'], '\\lceil': ['⌈', '\\rceil', '⌉'] };

export function lerTex(texto: string): NoTex {
  const fila = texto.match(/\\[a-zA-Z]+|\\.|\d[\d.,]*\d|\d|[A-Za-zÀ-ÿ]+|\s+|./gu) ?? [];
  let i = 0;
  const pega = () => {
    i = i + 1;
    return fila[i - 1];
  };
  const espacos = () => {
    while (fila[i]?.trim() === '') i = i + 1;
  };
  const cru = (): string => {
    let s = '';
    pega();
    while (i < fila.length && fila[i] !== '}') s = `${s}${pega()}`;
    pega();
    return s;
  };
  const seq = (fim?: string): NoTex => {
    const f: NoTex[] = [];
    for (espacos(); i < fila.length && fila[i] !== fim; espacos()) f.push(comIndices());
    if (fim !== undefined && pega() !== fim) throw new Error(`fórmula sem ${fim}: ${texto}`);
    return { k: 'mrow', f };
  };
  const atomo = (): NoTex => {
    espacos();
    const a = pega();
    if (a === undefined) throw new Error(`fórmula incompleta: ${texto}`);
    if (a === '{') return seq('}');
    if (a === '\\dfrac') return { k: 'mfrac', f: [atomo(), atomo()] };
    if (a === '\\sqrt') return { k: 'msqrt', f: [atomo()] };
    if (a === '\\bar') return { k: 'mover', f: [atomo(), { k: 'mo', v: '¯' }] };
    if (a === '\\abs') return { k: 'mrow', f: [{ k: 'mo', v: '|' }, atomo(), { k: 'mo', v: '|' }] };
    if (a === '\\u') return { k: 'mtext', v: `\u00a0${cru()}` };
    if (a === '\\t') return { k: 'mtext', v: cru() };
    if (a in FECHA) {
      const [abre, fim, fecha] = FECHA[a];
      return { k: 'mrow', f: [{ k: 'mo', v: abre }, seq(fim), { k: 'mo', v: fecha }] };
    }
    if (a in SIMBOLO) return { k: SIMBOLO[a][0], v: SIMBOLO[a][1] };
    if (a.startsWith('\\')) throw new Error(`comando desconhecido ${a}: ${texto}`);
    return { k: /^\d/.test(a) ? 'mn' : /^[A-Za-zÀ-ÿ°]/.test(a) ? 'mi' : 'mo', v: a };
  };
  const comIndices = (): NoTex => {
    const base = atomo();
    let sub: NoTex | null = null;
    let sup: NoTex | null = null;
    while (fila[i] === '_' || fila[i] === '^') {
      if (pega() === '_') sub = atomo();
      else sup = atomo();
    }
    if (sub && sup) return { k: 'msubsup', f: [base, sub, sup] };
    if (sub) return { k: 'msub', f: [base, sub] };
    return sup ? { k: 'msup', f: [base, sup] } : base;
  };
  return seq();
}
