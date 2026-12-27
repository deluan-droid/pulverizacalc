/** Gravador mínimo de .xlsx (Office Open XML num ZIP sem compressão): texto, número e fórmula, sem biblioteca. */
export type Estilo = 'normal' | 'titulo' | 'cabecalho' | 'entrada' | 'secao' | 'decimal';
export interface Celula {
  v?: string | number | null;
  /** Fórmula do Excel em inglês, sem "="; v é o valor já calculado, visto antes de o Excel recalcular. */
  f?: string;
  estilo?: Estilo;
}
export interface Aba {
  nome: string;
  larguras: number[];
  linhas: Celula[][];
  congelar?: boolean;
}

const ESTILOS: Estilo[] = ['normal', 'titulo', 'cabecalho', 'entrada', 'secao', 'decimal'];
const xml = (s: string) =>
  // eslint-disable-next-line no-control-regex
  s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function coluna(i: number): string {
  return i < 26 ? String.fromCharCode(65 + i) : `${coluna(Math.floor(i / 26) - 1)}${coluna(i % 26)}`;
}

function celulaXml(c: Celula, ref: string): string {
  const s = ` s="${ESTILOS.indexOf(c.estilo ?? 'normal')}"`;
  if (c.f !== undefined) {
    const v = c.v === undefined || c.v === null ? '' : `<v>${xml(String(c.v))}</v>`;
    return `<c r="${ref}"${s}${typeof c.v === 'string' ? ' t="str"' : ''}><f>${xml(c.f)}</f>${v}</c>`;
  }
  if (typeof c.v === 'number' && Number.isFinite(c.v)) return `<c r="${ref}"${s}><v>${c.v}</v></c>`;
  if (typeof c.v !== 'string' || c.v === '') return '';
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xml(c.v)}</t></is></c>`;
}

const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PKG = 'http://schemas.openxmlformats.org/package/2006';

/** Altura da linha pelo texto que quebra na largura da coluna: o Excel não ajusta sozinho ao abrir. */
const altura = (l: Celula[], larguras: number[]) =>
  15.75 * Math.max(1, ...l.map((c, j) => (typeof c.v === 'string' && c.f === undefined ? c.v.split('\n').reduce((s, p) => s + Math.max(1, Math.ceil(p.length / (larguras[j] * 0.95))), 0) : 1)));

const abaXml = (a: Aba) =>
  `${CAB}<worksheet xmlns="${NS}"><sheetViews><sheetView workbookViewId="0">${a.congelar ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : ''}</sheetView></sheetViews>` +
  `<cols>${a.larguras.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` +
  `<sheetData>${a.linhas.map((l, i) => `<row r="${i + 1}" ht="${altura(l, a.larguras)}" customHeight="1">${l.map((c, j) => celulaXml(c, `${coluna(j)}${i + 1}`)).join('')}</row>`).join('')}</sheetData></worksheet>`;

const BORDA = '<border><left/><right/><top/><bottom/><diagonal/></border>';
const cheio = (cor: string) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${cor}"/></patternFill></fill>`;
const xf = (fonte: number, fundo: number, formato = 0) =>
  `<xf numFmtId="${formato}" fontId="${fonte}" fillId="${fundo}" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>`;
const ESTILOS_XML =
  `${CAB}<styleSheet xmlns="${NS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.00##"/></numFmts><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF2F7D32"/><name val="Calibri"/></font>` +
  `<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF2F7D32"/><name val="Calibri"/></font></fonts>` +
  `<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${cheio('2F7D32')}${cheio('EDF5ED')}</fills>` +
  `<borders count="1">${BORDA}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
  `<cellXfs count="6">${xf(0, 0)}${xf(1, 0)}${xf(2, 2)}${xf(0, 3)}${xf(3, 0)}${xf(0, 0, 164)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

export function gerarXlsx(abas: Aba[]): Uint8Array {
  const parte = (i: number) => `worksheets/sheet${i + 1}.xml`;
  const TIPO = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  return zip([
    ['[Content_Types].xml', `${CAB}<Types xmlns="${PKG}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${TIPO}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${TIPO}.styles+xml"/>${abas.map((_, i) => `<Override PartName="/xl/${parte(i)}" ContentType="${TIPO}.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${CAB}<Relationships xmlns="${PKG}/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${CAB}<workbook xmlns="${NS}" xmlns:r="${REL}"><sheets>${abas.map((a, i) => `<sheet name="${xml(a.nome)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr calcId="0" fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${CAB}<Relationships xmlns="${PKG}/relationships">${abas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="${parte(i)}"/>`).join('')}<Relationship Id="rId${abas.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', ESTILOS_XML],
    ...abas.map((a, i): [string, string] => [`xl/${parte(i)}`, abaXml(a)]),
  ]);
}

function crc32(b: Uint8Array): number {
  let c = ~0;
  for (const x of b) {
    c ^= x;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return ~c >>> 0;
}

function zip(arquivos: [string, string][]): Uint8Array {
  const enc = new TextEncoder();
  const partes: Uint8Array[] = [];
  const indice: Uint8Array[] = [];
  let pos = 0;
  /** Campos em little-endian: [valor, bytes]. */
  const bloco = (campos: [number, number][]) => {
    const d = new DataView(new ArrayBuffer(campos.reduce((s, [, n]) => s + n, 0)));
    let o = 0;
    for (const [v, n] of campos) {
      if (n === 2) d.setUint16(o, v, true);
      else d.setUint32(o, v, true);
      o += n;
    }
    return new Uint8Array(d.buffer);
  };
  for (const [nome, texto] of arquivos) {
    const [n, dados] = [enc.encode(nome), enc.encode(texto)];
    // versão 2.0, nomes em UTF-8, sem compressão, data fixa (01/01/1980)
    const comum: [number, number][] = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [crc32(dados), 4], [dados.length, 4], [dados.length, 4], [n.length, 2], [0, 2]];
    indice.push(bloco([[0x02014b50, 4], [20, 2], ...comum, [0, 2], [0, 2], [0, 2], [0, 4], [pos, 4]]), n);
    const cab = bloco([[0x04034b50, 4], ...comum]);
    partes.push(cab, n, dados);
    pos += cab.length + n.length + dados.length;
  }
  const tam = indice.reduce((s, b) => s + b.length, 0);
  const fim = bloco([[0x06054b50, 4], [0, 2], [0, 2], [arquivos.length, 2], [arquivos.length, 2], [tam, 4], [pos, 4], [0, 2]]);
  const saida = new Uint8Array(pos + tam + fim.length);
  let o = 0;
  for (const b of [...partes, ...indice, fim]) {
    saida.set(b, o);
    o += b.length;
  }
  return saida;
}
