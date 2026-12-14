/**
 * Valores de exemplo (casos dourados) e estado vazio.
 * Exemplo coerente entre telas: Q calibrado = 150 L/ha alimenta calda, cobertura,
 * simulação e relatório; tanque e área da calda alimentam a simulação.
 */
import type { Estado, LimitesTexto } from './tipos';

const limitesVazios: LimitesTexto = { ventoMin: '', ventoMax: '', tempMax: '', urMin: '', dtMin: '', dtMax: '' };

export function estadoExemplo(): Estado {
  return {
    calibracao: {
      taxaAlvo: '150',
      velocidade: '12',
      espacamento: '0,50',
      vazaoMedida: '1,50',
      tolerancia: '5',
      nBicos: '48',
      passadas: [{ distancia: '50', tempo: '15' }],
    },
    bicos: {
      tempoColeta: '30',
      volumes: ['750', '780', '690'],
      nominal: '1,50',
      origemRequerida: 'calibracao',
      requeridaManual: '',
      p1: '3',
      q1: '1,20',
      q2: '1,50',
      faixaMin: '',
      faixaMax: '',
      origemIso: 'calibracao',
      vazaoIsoManual: '',
    },
    calda: {
      origemQ: 'calibracao',
      taxaManual: '',
      area: '100',
      tanque: '2000',
      produtos: [{ id: 'p1', nome: 'Produto A', tipo: 'PER_AREA_L_HA', dose: '2,5' }],
    },
    clima: {
      temp: '25',
      ur: '50',
      vento: '6',
      altitude: '0',
      usarProvisorio: true,
      bula: { ...limitesVazios, ventoMax: '8' },
      receituario: { ...limitesVazios },
    },
    cobertura: { origemQ: 'calibracao', taxaManual: '', diametro: '300' },
    simulacao: {
      modo: 'barra',
      velocidade: '8',
      origemLargura: 'calibracao',
      larguraManual: '',
      eficiencia: '70',
      origemQ: 'calibracao',
      taxaManual: '',
      origemArea: 'calda',
      areaManual: '',
      origemTanque: 'calda',
      tanqueManual: '',
      abastecimento: '20',
      eficienciaIncluiAbastecimento: false,
      jornada: '8',
    },
  };
}

export function estadoVazio(): Estado {
  return {
    calibracao: { taxaAlvo: '', velocidade: '', espacamento: '', vazaoMedida: '', tolerancia: '5', nBicos: '', passadas: [{ distancia: '', tempo: '' }] },
    bicos: {
      tempoColeta: '',
      volumes: ['', '', ''],
      nominal: '',
      origemRequerida: 'calibracao',
      requeridaManual: '',
      p1: '',
      q1: '',
      q2: '',
      faixaMin: '',
      faixaMax: '',
      origemIso: 'calibracao',
      vazaoIsoManual: '',
    },
    calda: { origemQ: 'calibracao', taxaManual: '', area: '', tanque: '', produtos: [{ id: 'p1', nome: '', tipo: 'PER_AREA_L_HA', dose: '' }] },
    clima: { temp: '', ur: '', vento: '', altitude: '', usarProvisorio: true, bula: { ...limitesVazios }, receituario: { ...limitesVazios } },
    cobertura: { origemQ: 'calibracao', taxaManual: '', diametro: '' },
    simulacao: {
      modo: 'barra',
      velocidade: '',
      origemLargura: 'calibracao',
      larguraManual: '',
      eficiencia: '',
      origemQ: 'calibracao',
      taxaManual: '',
      origemArea: 'calda',
      areaManual: '',
      origemTanque: 'calda',
      tanqueManual: '',
      abastecimento: '',
      eficienciaIncluiAbastecimento: null,
      jornada: '8',
    },
  };
}
