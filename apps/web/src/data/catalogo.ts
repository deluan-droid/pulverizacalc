import {
  appliedRate_L_ha,
  flowAtPressure_L_min,
  pressureForFlow_bar,
  requiredNozzleFlow_L_min,
} from 'pulverizacalc-core';
import {
  BicoCatalogo,
  ClasseGotaCode,
  FamiliaBicoId,
  PontoTabelaPressao,
} from './bicos';

export const CATALOGO_SCHEMA = 'pulverizacalc-catalogo-v1';

export interface PacoteCatalogo {
  schema: typeof CATALOGO_SCHEMA;
  versao: string;
  geradoEm: string;
  bicos: BicoCatalogo[];
}

export interface ResultadoImportacaoCatalogo {
  bicos: BicoCatalogo[];
  erros: string[];
}

const FAMILIAS: FamiliaBicoId[] = [
  'lequeAmpliada',
  'lequePreOrificio',
  'lequeInducaoAr',
  'duploLeque',
  'coneVazio',
  'coneCheio',
  'centrifugoDrone',
];

const CLASSES: ClasseGotaCode[] = ['XF', 'VF', 'F', 'M', 'C', 'VC', 'XC', 'UC'];

function texto(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function numero(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v !== 'string') return undefined;
  const limpo = v.trim().replace(/\s/g, '');
  if (!limpo) return undefined;
  const normalizado = limpo.includes(',') && !limpo.includes('.')
    ? limpo.replace(',', '.')
    : limpo.replace(/,/g, '');
  const n = Number(normalizado);
  return Number.isFinite(n) ? n : undefined;
}

function booleano(v: unknown): boolean | undefined {
  if (typeof v === 'boolean') return v;
  const t = texto(v).toLowerCase();
  if (['sim', 'true', '1', 'yes'].includes(t)) return true;
  if (['nao', 'não', 'false', '0', 'no'].includes(t)) return false;
  return undefined;
}

function slug(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'bico';
}

function validarPonto(raw: unknown, rotulo: string, erros: string[]): PontoTabelaPressao | null {
  if (!raw || typeof raw !== 'object') {
    erros.push(`${rotulo}: ponto de pressão inválido.`);
    return null;
  }
  const r = raw as Record<string, unknown>;
  const P = numero(r.P ?? r.pressaoBar ?? r.pressao_bar);
  if (!P || P <= 0 || P > 30) {
    erros.push(`${rotulo}: pressão deve estar entre 0 e 30 bar.`);
    return null;
  }
  const classeRaw = texto(r.classe).toUpperCase();
  const classe = CLASSES.includes(classeRaw as ClasseGotaCode)
    ? (classeRaw as ClasseGotaCode)
    : undefined;
  if (classeRaw && !classe) erros.push(`${rotulo}: classe de gota inválida (${classeRaw}).`);
  const ponto: PontoTabelaPressao = {
    P,
    qLMin: numero(r.qLMin ?? r.vazaoLMin ?? r.vazao_l_min),
    classe,
    dv01Um: numero(r.dv01Um ?? r.dv01_um),
    dv05Um: numero(r.dv05Um ?? r.dv05_um),
    dv09Um: numero(r.dv09Um ?? r.dv09_um),
    pctMenor100Um: numero(r.pctMenor100Um ?? r.pct_menor_100_um),
    pctMenor141Um: numero(r.pctMenor141Um ?? r.pct_menor_141_um),
    pctMenor200Um: numero(r.pctMenor200Um ?? r.pct_menor_200_um),
    pctMenor600Um: numero(r.pctMenor600Um ?? r.pct_menor_600_um),
  };
  for (const [campo, valor] of Object.entries(ponto)) {
    if (campo.startsWith('pct') && valor !== undefined && (valor < 0 || valor > 100)) {
      erros.push(`${rotulo}: ${campo} fora de 0–100%.`);
      return null;
    }
  }
  return ponto;
}

export function validarBicoCatalogo(raw: unknown, indice = 0): { bico?: BicoCatalogo; erros: string[] } {
  const erros: string[] = [];
  const rotulo = `Item ${indice + 1}`;
  if (!raw || typeof raw !== 'object') return { erros: [`${rotulo}: registro inválido.`] };
  const r = raw as Record<string, unknown>;
  const fabricante = texto(r.fabricante);
  const modelo = texto(r.modelo);
  const tipo = texto(r.tipo) as FamiliaBicoId;
  const qRef = numero(r.qRef ?? r.vazaoRefLMin ?? r.vazao_ref_l_min);
  const PRef = numero(r.PRef ?? r.pressaoRefBar ?? r.pressao_ref_bar);
  const Pmin = numero(r.Pmin ?? r.pressaoMinBar ?? r.pressao_min_bar);
  const Pmax = numero(r.Pmax ?? r.pressaoMaxBar ?? r.pressao_max_bar);
  if (!fabricante || !modelo) erros.push(`${rotulo}: fabricante e modelo são obrigatórios.`);
  if (!FAMILIAS.includes(tipo)) erros.push(`${rotulo}: família inválida (${tipo || 'vazia'}).`);
  if (!qRef || qRef < 0.05 || qRef > 40) erros.push(`${rotulo}: vazão de referência fora de 0,05–40 L/min.`);
  if (!PRef || PRef < 0.5 || PRef > 20) erros.push(`${rotulo}: pressão de referência fora de 0,5–20 bar.`);
  if (!Pmin || !Pmax || Pmin <= 0 || Pmax > 30 || Pmin >= Pmax) {
    erros.push(`${rotulo}: faixa de pressão inválida.`);
  }

  const tabelaRaw = Array.isArray(r.tabelaPressao)
    ? r.tabelaPressao
    : Array.isArray(r.tabela_pressao)
      ? r.tabela_pressao
      : [];
  const tabelaPressao = tabelaRaw
    .map((p, i) => validarPonto(p, `${rotulo}, ponto ${i + 1}`, erros))
    .filter((p): p is PontoTabelaPressao => p !== null)
    .sort((a, b) => a.P - b.P);
  for (let i = 1; i < tabelaPressao.length; i++) {
    if (tabelaPressao[i].P <= tabelaPressao[i - 1].P) {
      erros.push(`${rotulo}: pressões da tabela devem ser crescentes e sem repetição.`);
      break;
    }
  }
  const temGota = tabelaPressao.some(
    (p) => p.classe || p.dv05Um !== undefined || p.pctMenor141Um !== undefined
  );
  const fonteRaw = (r.fonteDetalhe ?? r.fonte_detalhe) as Record<string, unknown> | undefined;
  const documentoFonte = texto(fonteRaw?.documento ?? r.fonteDocumento ?? r.fonte_documento);
  if (temGota && !documentoFonte) {
    erros.push(`${rotulo}: dado de gota exige fonte documental.`);
  }
  if (erros.length > 0) return { erros };

  const classes = tabelaPressao
    .filter((p) => p.classe)
    .map((p) => ({ P: p.P, classe: p.classe as ClasseGotaCode }));
  const origemRaw = texto(r.origem);
  const origem = origemRaw === 'fabricante' || origemRaw === 'iso-generico' ? origemRaw : 'usuario';
  const bico: BicoCatalogo = {
    id: texto(r.id) || `catalogo-${slug(fabricante)}-${slug(modelo)}`,
    fabricante,
    modelo,
    serie: texto(r.serie) || undefined,
    material: texto(r.material) || undefined,
    tipo,
    angulo: numero(r.angulo) ?? 110,
    tamanhoIso: texto(r.tamanhoIso ?? r.tamanho_iso) || 'custom',
    corIsoHex: texto(r.corIsoHex ?? r.cor_iso_hex) || '#6B7280',
    qRef: qRef as number,
    PRef: PRef as number,
    Pmin: Pmin as number,
    Pmax: Pmax as number,
    inducaoAr: booleano(r.inducaoAr ?? r.inducao_ar) ?? tipo === 'lequeInducaoAr',
    pressaoMinInducaoArBar: numero(r.pressaoMinInducaoArBar ?? r.pressao_min_inducao_ar_bar),
    tabelaPressao: tabelaPressao.length ? tabelaPressao : undefined,
    classes: classes.length ? classes : undefined,
    alturaBarraMinM: numero(r.alturaBarraMinM ?? r.altura_barra_min_m),
    alturaBarraMaxM: numero(r.alturaBarraMaxM ?? r.altura_barra_max_m),
    espacamentoRecomendadoM: numero(r.espacamentoRecomendadoM ?? r.espacamento_recomendado_m),
    pwmCompativel: booleano(r.pwmCompativel ?? r.pwm_compativel),
    pwmDutyMinPct: numero(r.pwmDutyMinPct ?? r.pwm_duty_min_pct),
    pwmDutyMaxPct: numero(r.pwmDutyMaxPct ?? r.pwm_duty_max_pct),
    pwmFrequenciaHz: numero(r.pwmFrequenciaHz ?? r.pwm_frequencia_hz),
    filtroMalha: texto(r.filtroMalha ?? r.filtro_malha) || undefined,
    compatibilidade: texto(r.compatibilidade) || undefined,
    observacoes: texto(r.observacoes) || undefined,
    fonteId: texto(r.fonteId ?? r.fonte_id) || 'F-USER',
    fonteDetalhe: documentoFonte
      ? {
          documento: documentoFonte,
          pagina: texto(fonteRaw?.pagina ?? r.fontePagina ?? r.fonte_pagina) || undefined,
          url: texto(fonteRaw?.url ?? r.fonteUrl ?? r.fonte_url) || undefined,
          dataDocumento: texto(fonteRaw?.dataDocumento ?? r.fonteData ?? r.fonte_data) || undefined,
          dataColeta: texto(fonteRaw?.dataColeta) || undefined,
          licenca: texto(fonteRaw?.licenca ?? r.licenca) || undefined,
          conferidoPor: texto(fonteRaw?.conferidoPor) || undefined,
          confianca: ['alta', 'media', 'baixa'].includes(texto(fonteRaw?.confianca))
            ? (texto(fonteRaw?.confianca) as 'alta' | 'media' | 'baixa')
            : undefined,
        }
      : undefined,
    catalogoVersao: texto(r.catalogoVersao ?? r.catalogo_versao) || undefined,
    origem,
    custom: origem === 'usuario',
  };
  return { bico, erros };
}

export function importarCatalogoJson(textoJson: string): ResultadoImportacaoCatalogo {
  try {
    const parsed = JSON.parse(textoJson) as unknown;
    const lista = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as PacoteCatalogo).bicos)
        ? (parsed as PacoteCatalogo).bicos
        : null;
    if (!lista) return { bicos: [], erros: ['JSON sem lista de bicos.'] };
    const bicos: BicoCatalogo[] = [];
    const erros: string[] = [];
    lista.forEach((item, i) => {
      const r = validarBicoCatalogo(item, i);
      erros.push(...r.erros);
      if (r.bico) bicos.push(r.bico);
    });
    return { bicos, erros };
  } catch {
    return { bicos: [], erros: ['JSON inválido.'] };
  }
}

function dividirCsv(linha: string, separador: string): string[] {
  const campos: string[] = [];
  let atual = '';
  let aspas = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (c === '"') {
      if (aspas && linha[i + 1] === '"') {
        atual += '"';
        i++;
      } else aspas = !aspas;
    } else if (c === separador && !aspas) {
      campos.push(atual.trim());
      atual = '';
    } else atual += c;
  }
  campos.push(atual.trim());
  return campos;
}

/**
 * CSV: uma linha por ponto de pressão. Linhas do mesmo fabricante+modelo
 * são agrupadas. Separador ; ou , detectado pelo cabeçalho.
 */
export function importarCatalogoCsv(textoCsv: string): ResultadoImportacaoCatalogo {
  const linhas = textoCsv.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (linhas.length < 2) return { bicos: [], erros: ['CSV precisa de cabeçalho e ao menos uma linha.'] };
  const separador = linhas[0].includes(';') ? ';' : ',';
  const cabecalho = dividirCsv(linhas[0], separador).map((h) => h.trim());
  const grupos = new Map<string, Record<string, unknown> & { tabelaPressao: unknown[] }>();
  linhas.slice(1).forEach((linha) => {
    const valores = dividirCsv(linha, separador);
    const registro: Record<string, string> = {};
    cabecalho.forEach((h, i) => (registro[h] = valores[i] ?? ''));
    const chave = `${registro.fabricante}|${registro.modelo}`;
    if (!grupos.has(chave)) grupos.set(chave, { ...registro, tabelaPressao: [] });
    const grupo = grupos.get(chave) as Record<string, unknown> & { tabelaPressao: unknown[] };
    if (registro.pressao_bar || registro.classe || registro.vazao_l_min) {
      grupo.tabelaPressao.push({
        P: registro.pressao_bar,
        qLMin: registro.vazao_l_min,
        classe: registro.classe,
        dv01Um: registro.dv01_um,
        dv05Um: registro.dv05_um,
        dv09Um: registro.dv09_um,
        pctMenor100Um: registro.pct_menor_100_um,
        pctMenor141Um: registro.pct_menor_141_um,
        pctMenor200Um: registro.pct_menor_200_um,
        pctMenor600Um: registro.pct_menor_600_um,
      });
    }
  });
  const bicos: BicoCatalogo[] = [];
  const erros: string[] = [];
  [...grupos.values()].forEach((grupo, i) => {
    const r = validarBicoCatalogo(grupo, i);
    erros.push(...r.erros);
    if (r.bico) bicos.push(r.bico);
  });
  return { bicos, erros };
}

export function importarCatalogo(textoArquivo: string, nomeArquivo = ''): ResultadoImportacaoCatalogo {
  const limpo = textoArquivo.trim();
  if (nomeArquivo.toLowerCase().endsWith('.json') || limpo.startsWith('{') || limpo.startsWith('[')) {
    return importarCatalogoJson(textoArquivo);
  }
  return importarCatalogoCsv(textoArquivo);
}

export function exportarCatalogoJson(bicos: BicoCatalogo[], versao = 'usuario-1'): string {
  const pacote: PacoteCatalogo = {
    schema: CATALOGO_SCHEMA,
    versao,
    geradoEm: new Date().toISOString(),
    bicos,
  };
  return JSON.stringify(pacote, null, 2);
}

const CSV_COLUNAS = [
  'fabricante','modelo','serie','material','tipo','angulo','tamanho_iso',
  'vazao_ref_l_min','pressao_ref_bar','pressao_min_bar','pressao_max_bar',
  'inducao_ar','pressao_min_inducao_ar_bar','altura_barra_min_m','altura_barra_max_m',
  'espacamento_recomendado_m','pwm_compativel','pwm_duty_min_pct','pwm_duty_max_pct',
  'pwm_frequencia_hz','filtro_malha','compatibilidade','fonte_documento','fonte_pagina',
  'fonte_url','fonte_data','licenca','pressao_bar','vazao_l_min','classe','dv01_um',
  'dv05_um','dv09_um','pct_menor_100_um','pct_menor_141_um','pct_menor_200_um',
  'pct_menor_600_um','observacoes',
];

function csvCelula(v: unknown): string {
  const s = v === undefined || v === null ? '' : String(v).replace('.', ',');
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportarCatalogoCsv(bicos: BicoCatalogo[]): string {
  const linhas = [CSV_COLUNAS.join(';')];
  for (const b of bicos) {
    const base: Record<string, unknown> = {
      fabricante: b.fabricante, modelo: b.modelo, serie: b.serie, material: b.material,
      tipo: b.tipo, angulo: b.angulo, tamanho_iso: b.tamanhoIso,
      vazao_ref_l_min: b.qRef, pressao_ref_bar: b.PRef, pressao_min_bar: b.Pmin,
      pressao_max_bar: b.Pmax, inducao_ar: b.inducaoAr ? 'sim' : 'nao',
      pressao_min_inducao_ar_bar: b.pressaoMinInducaoArBar,
      altura_barra_min_m: b.alturaBarraMinM, altura_barra_max_m: b.alturaBarraMaxM,
      espacamento_recomendado_m: b.espacamentoRecomendadoM,
      pwm_compativel: b.pwmCompativel === undefined ? '' : b.pwmCompativel ? 'sim' : 'nao',
      pwm_duty_min_pct: b.pwmDutyMinPct, pwm_duty_max_pct: b.pwmDutyMaxPct,
      pwm_frequencia_hz: b.pwmFrequenciaHz, filtro_malha: b.filtroMalha,
      compatibilidade: b.compatibilidade, fonte_documento: b.fonteDetalhe?.documento,
      fonte_pagina: b.fonteDetalhe?.pagina, fonte_url: b.fonteDetalhe?.url,
      fonte_data: b.fonteDetalhe?.dataDocumento, licenca: b.fonteDetalhe?.licenca,
      observacoes: b.observacoes,
    };
    const pontos = b.tabelaPressao?.length ? b.tabelaPressao : [undefined];
    for (const p of pontos) {
      const linha = {
        ...base,
        pressao_bar: p?.P, vazao_l_min: p?.qLMin, classe: p?.classe,
        dv01_um: p?.dv01Um, dv05_um: p?.dv05Um, dv09_um: p?.dv09Um,
        pct_menor_100_um: p?.pctMenor100Um, pct_menor_141_um: p?.pctMenor141Um,
        pct_menor_200_um: p?.pctMenor200Um, pct_menor_600_um: p?.pctMenor600Um,
      } as Record<string, unknown>;
      linhas.push(CSV_COLUNAS.map((c) => csvCelula(linha[c])).join(';'));
    }
  }
  return linhas.join('\n');
}

export const MODELO_CSV_CATALOGO = exportarCatalogoCsv([
  {
    id: 'exemplo-modelo-11003',
    fabricante: 'FabricanteExemplo',
    modelo: 'Modelo 11003',
    serie: 'Serie',
    material: 'ceramica',
    tipo: 'lequeAmpliada',
    angulo: 110,
    tamanhoIso: '03',
    corIsoHex: '#2563EB',
    qRef: 1.2,
    PRef: 3,
    Pmin: 1,
    Pmax: 4,
    inducaoAr: false,
    alturaBarraMinM: 0.5,
    alturaBarraMaxM: 0.7,
    espacamentoRecomendadoM: 0.5,
    filtroMalha: '50 mesh',
    fonteId: 'F-USER',
    fonteDetalhe: {
      documento: 'Catalogo oficial do fabricante',
      pagina: '12',
      dataDocumento: '2026',
      licenca: 'uso interno autorizado',
    },
    tabelaPressao: [
      { P: 2, qLMin: 0.98, classe: 'M', pctMenor141Um: 12 },
      { P: 3, qLMin: 1.2, classe: 'M', pctMenor141Um: 15 },
    ],
    observacoes: 'Exemplo de formato, substituir pelos dados da fonte',
    origem: 'usuario',
    custom: true,
  },
]);

export interface AvaliacaoBicoAtual {
  vazaoLMin: number;
  taxaLHa: number;
  pressaoParaTaxaAlvoBar: number;
  dentroFaixa: boolean;
  classe: ClasseGotaCode | null;
  classeFaixa: string | null;
  pontoProximo?: PontoTabelaPressao;
  avisos: string[];
}

export function classeNaPressao(
  bico: BicoCatalogo,
  pressaoBar: number
): { classe: ClasseGotaCode | null; faixa: string | null; pontoProximo?: PontoTabelaPressao } {
  const pontos = (bico.tabelaPressao ?? [])
    .filter((p) => p.classe)
    .sort((a, b) => a.P - b.P);
  if (!pontos.length) return { classe: null, faixa: null };
  const exato = pontos.find((p) => Math.abs(p.P - pressaoBar) < 1e-9);
  if (exato) return { classe: exato.classe as ClasseGotaCode, faixa: null, pontoProximo: exato };
  if (pressaoBar < pontos[0].P || pressaoBar > pontos[pontos.length - 1].P) {
    return { classe: null, faixa: 'fora da tabela de classe do fabricante' };
  }
  for (let i = 1; i < pontos.length; i++) {
    if (pressaoBar < pontos[i].P) {
      const a = pontos[i - 1];
      const b = pontos[i];
      if (a.classe === b.classe) {
        return { classe: a.classe as ClasseGotaCode, faixa: null, pontoProximo: a };
      }
      return {
        classe: null,
        faixa: `entre ${a.classe} (${a.P} bar) e ${b.classe} (${b.P} bar); confirmar no catálogo`,
        pontoProximo: Math.abs(pressaoBar - a.P) <= Math.abs(pressaoBar - b.P) ? a : b,
      };
    }
  }
  return { classe: null, faixa: null };
}

export function avaliarBicoAtual(params: {
  bico: BicoCatalogo;
  pressaoBar: number;
  velocidadeKmH: number;
  espacamentoM: number;
  taxaAlvoLHa: number;
}): AvaliacaoBicoAtual {
  const { bico, pressaoBar, velocidadeKmH, espacamentoM, taxaAlvoLHa } = params;
  const vazaoLMin = flowAtPressure_L_min(bico.PRef, bico.qRef, pressaoBar);
  const taxaLHa = appliedRate_L_ha(vazaoLMin, velocidadeKmH, espacamentoM);
  const vazaoAlvo = requiredNozzleFlow_L_min(taxaAlvoLHa, velocidadeKmH, espacamentoM);
  const pressaoParaTaxaAlvoBar = pressureForFlow_bar(bico.PRef, bico.qRef, vazaoAlvo);
  const classe = classeNaPressao(bico, pressaoBar);
  const avisos: string[] = [];
  if (pressaoBar < bico.Pmin || pressaoBar > bico.Pmax) {
    avisos.push(`Pressão fora da faixa cadastrada (${bico.Pmin}–${bico.Pmax} bar).`);
  }
  if (
    bico.inducaoAr &&
    bico.pressaoMinInducaoArBar !== undefined &&
    pressaoBar < bico.pressaoMinInducaoArBar
  ) {
    avisos.push(`Abaixo da pressão mínima de indução de ar cadastrada (${bico.pressaoMinInducaoArBar} bar).`);
  }
  if (!classe.classe && !classe.faixa) {
    avisos.push('Classe de gota não cadastrada para este modelo; confirmar no catálogo do fabricante.');
  }
  return {
    vazaoLMin,
    taxaLHa,
    pressaoParaTaxaAlvoBar,
    dentroFaixa: pressaoBar >= bico.Pmin && pressaoBar <= bico.Pmax,
    classe: classe.classe,
    classeFaixa: classe.faixa,
    pontoProximo: classe.pontoProximo,
    avisos,
  };
}
