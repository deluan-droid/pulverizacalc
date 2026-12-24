/**
 * Partes do relatório que não são números do motor: alertas com nível e fonte, frases do
 * assistente de interpretação, limiares usados e motivo do bloqueio. Tudo é lido do mesmo
 * calculateAll que alimenta as telas; nada é recalculado aqui.
 */
import type { TipoProdutoAplicacao } from '../data/culturas';
import type { LimiarKey, LimiaresMap } from '../data/limiares';
import { interpretar, type Frase, type TelaCalculo } from '../regras/interpretacao';
import type {
  AllCalculatedResults,
  Alerta,
  CalculatorInputs,
  DropletSampleValidationMap,
  FieldValidationMap,
  Language,
} from '../types/calculator';
import { formatNumber } from '../utils/formatting';
import { camposComProblema, juntaNomes, rotuloCampo } from '../utils/rotulos';
import type { NumericInputKey } from '../types/calculator';

export interface LinhaAlerta {
  nivel: 'verde' | 'amarelo' | 'vermelho';
  codigo: string;
  texto: string;
  fonte: string;
}
export interface LinhaLimiar {
  rotulo: string;
  valor: string;
  fonte: string;
}
export interface ExtrasTela {
  alertas: LinhaAlerta[];
  frases: Frase[];
  limiares: LinhaLimiar[];
  /** Motivo de a tela não ter sido calculada; null quando calculada. */
  bloqueio: string | null;
}

export const TELAS_RELATORIO: TelaCalculo[] = [
  'calibration',
  'speedCapacity',
  'nozzles',
  'dropletUniformity',
  'dilutionTank',
  'weatherDeltaT',
  'operationSim',
  'droneSprayer',
];

const LIMIARES_DA_TELA: Record<TelaCalculo, LimiarKey[]> = {
  calibration: ['calibracaoDesvioVerdePct', 'calibracaoDesvioAmareloPct', 'alturaHRecOutroFator', 'alturaToleranciaCm', 'coletaBicoVerdePct', 'coletaBicoAmareloPct', 'coletaMaxBicosForaPct', 'coletaMinBicos'],
  speedCapacity: ['velocidadeAvisoKmH', 'eficienciaCampoAvisoPct'],
  nozzles: ['inducaoArPressaoMinBar', 'coletaBicoVerdePct', 'coletaBicoAmareloPct'],
  dropletUniformity: [
    'densMinHerbPre', 'densMaxHerbPre', 'densMinHerbPosSist', 'densMaxHerbPosSist', 'densMinHerbPosCont', 'densMaxHerbPosCont',
    'densMinInsetSist', 'densMaxInsetSist', 'densMinInsetCont', 'densMaxInsetCont', 'densMinFungSist', 'densMaxFungSist', 'densMinFungCont',
    'coberturaAlertaSobreposicaoPct', 'coberturaAlertaSaturacaoPct', 'papelCvVerdeMaxPct', 'papelCvAmareloMaxPct',
    'diagD1QuedaLocalPct', 'diagD3GradientePct', 'diagD7BordaDronePct',
  ],
  dilutionTank: ['caldaMaxLiquidoPct'],
  weatherDeltaT: [
    'climaVentoInversaoKmH', 'climaVentoMinKmH', 'climaVentoIdealMaxKmH', 'climaVentoMaxBulaKmH', 'climaVentoIndArMaxKmH',
    'climaTempMinC', 'climaTempMaxC', 'climaUrIdealMinPct', 'climaUrMinPct', 'climaDeltaTMinC', 'climaDeltaTIdealMaxC', 'climaDeltaTLimiteMaxC',
  ],
  operationSim: ['autonomiaTanqueAvisoMin', 'recargaParcelaMaxPct', 'regulacaoDesvioAvisoPct'],
  droneSprayer: ['droneBombaMaxLMin', 'droneVolumeAvisoLHa', 'droneVelocidadeAvisoKmH', 'droneTempoTanqueAvisoMin'],
};

const DENSIDADE_DO_TIPO: Record<TipoProdutoAplicacao, string> = {
  herbicidaPre: 'HerbPre',
  herbicidaPosSist: 'HerbPosSist',
  herbicidaPosCont: 'HerbPosCont',
  inseticidaSist: 'InsetSist',
  inseticidaCont: 'InsetCont',
  fungicidaSist: 'FungSist',
  fungicidaCont: 'FungCont',
  outro: 'nenhuma',
};

function alertasDaTela(tela: TelaCalculo, r: AllCalculatedResults, lang: Language): Alerta[] {
  switch (tela) {
    case 'calibration':
      return [
        ...r.calibration.alertas,
        ...(r.calibration.alturaAnalise.alerta ? [r.calibration.alturaAnalise.alerta] : []),
        ...(r.calibration.coletaAnalise?.alertas ?? []),
      ];
    case 'nozzles':
      return r.nozzles.alertas;
    case 'dropletUniformity': {
      const u = r.dropletUniformity;
      const diag: Alerta[] = u.diagnosticos.map((d) => ({
        nivel: d.nivel,
        codigo: d.codigo,
        texto: `${lang === 'pt' ? d.tituloPt : d.tituloEn}: ${lang === 'pt' ? d.causaPt : d.causaEn}`,
        fonteId: d.fonteId,
      }));
      return [...(u.densitySemaforo ? [u.densitySemaforo] : []), ...(u.cvSemaforo ? [u.cvSemaforo] : []), ...u.coverageAlertas, ...diag];
    }
    case 'dilutionTank':
      return r.dilutionTank.alertas;
    case 'weatherDeltaT': {
      const p = r.weatherDeltaT.parametroAlertas;
      return p ? [p.vento, p.temperatura, p.umidade, p.deltaT, ...[p.inversao, p.areaSensivel, p.chuva, p.bulaIlegivel].filter((a): a is Alerta => a !== null)] : [];
    }
    case 'droneSprayer':
      return r.droneSprayer.alertas;
    default:
      return [];
  }
}

const VALIDO: Record<TelaCalculo, (r: AllCalculatedResults) => boolean> = {
  calibration: (r) => r.calibration.valid,
  speedCapacity: (r) => r.speedCapacity.valid,
  nozzles: (r) => r.nozzles.valid,
  dropletUniformity: (r) => r.dropletUniformity.valid,
  dilutionTank: (r) => r.dilutionTank.valid,
  weatherDeltaT: (r) => r.weatherDeltaT.valid,
  operationSim: (r) => r.operationSim.valid,
  droneSprayer: (r) => r.droneSprayer.valid,
};

const AMOSTRA_NOME: Record<string, { pt: string; en: string }> = {
  count: { pt: 'contagem de gotas', en: 'droplet count' },
  areaCm2: { pt: 'área do cartão', en: 'card area' },
  coveragePct: { pt: 'cobertura', en: 'coverage' },
  stainDiameterMm: { pt: 'diâmetro da mancha', en: 'stain diameter' },
  posicaoX: { pt: 'posição', en: 'position' },
  repeticao: { pt: 'repetição', en: 'repetition' },
  dmvUm: { pt: 'DMV', en: 'VMD' },
};

/** "Não calculado: falta A, B e C." com os nomes dos campos que bloqueiam a tela. */
export function motivoBloqueio(
  tela: TelaCalculo,
  errors: FieldValidationMap,
  sampleErrors: DropletSampleValidationMap,
  lang: Language
): string {
  const nomes = Array.from(
    new Set(
      camposComProblema(tela, errors, sampleErrors).map((k) =>
        k.startsWith('amostra:') ? AMOSTRA_NOME[k.slice(8)]?.[lang] ?? k.slice(8) : rotuloCampo(k as NumericInputKey, lang)
      )
    )
  );
  const lista = nomes.length ? juntaNomes(nomes, lang) : lang === 'pt' ? 'dados desta tela' : 'data of this screen';
  return lang === 'pt' ? `Não calculado: falta ${lista}.` : `Not calculated: missing ${lista}.`;
}

export function extrasDaTela(
  tela: TelaCalculo,
  c: {
    lang: Language;
    inputs: CalculatorInputs;
    results: AllCalculatedResults;
    limiares: LimiaresMap;
    errors: FieldValidationMap;
    sampleErrors: DropletSampleValidationMap;
  }
): ExtrasTela {
  const { lang } = c;
  const valida = VALIDO[tela](c.results);
  // Papel: das densidades, só entra a do tipo de produto escolhido.
  const dens = DENSIDADE_DO_TIPO[c.inputs.tipoProduto];
  const limiares = LIMIARES_DA_TELA[tela].filter((k) => !k.startsWith('dens') || k.endsWith(dens)).map((k) => {
    const l = c.limiares[k];
    return {
      rotulo: lang === 'pt' ? l.labelPt : l.labelEn,
      valor: `${formatNumber(l.valor, lang, 2, { trimTrailingZeros: true })} ${l.unidade}`.trim(),
      fonte: l.fonteId,
    };
  });
  if (!valida) {
    return { alertas: [], frases: [], limiares, bloqueio: motivoBloqueio(tela, c.errors, c.sampleErrors, lang) };
  }
  return {
    alertas: alertasDaTela(tela, c.results, lang).map((a) => ({
      nivel: a.nivel,
      codigo: a.codigo,
      texto: lang === 'en' && a.textoEn ? a.textoEn : a.texto,
      fonte: a.fonteId,
    })),
    frases: interpretar({ tela, lang, resultados: c.results, entradas: c.inputs, limiares: c.limiares, errors: c.errors, sampleErrors: c.sampleErrors }),
    limiares,
    bloqueio: null,
  };
}
