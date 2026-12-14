/**
 * Estado da interface. Campos numéricos ficam como TEXTO digitado (ex.: "1,5"),
 * para não perder o que o usuário escreveu e poder mostrar o erro junto ao campo.
 */
import type { DoseKind } from 'pulverizacalc-core';

export type Origem = 'calibracao' | 'manual';
export type OrigemCalda = 'calda' | 'manual';

export interface Passada {
  readonly distancia: string;
  readonly tempo: string;
}

export interface Produto {
  readonly id: string;
  readonly nome: string;
  readonly tipo: DoseKind;
  readonly dose: string;
}

export interface LimitesTexto {
  readonly ventoMin: string;
  readonly ventoMax: string;
  readonly tempMax: string;
  readonly urMin: string;
  readonly dtMin: string;
  readonly dtMax: string;
}

export interface Estado {
  readonly calibracao: {
    readonly taxaAlvo: string;
    readonly velocidade: string;
    readonly espacamento: string;
    readonly vazaoMedida: string;
    readonly tolerancia: string;
    readonly nBicos: string;
    readonly passadas: readonly Passada[];
  };
  readonly bicos: {
    readonly tempoColeta: string;
    readonly volumes: readonly string[];
    readonly nominal: string;
    readonly origemRequerida: Origem;
    readonly requeridaManual: string;
    readonly p1: string;
    readonly q1: string;
    readonly q2: string;
    readonly faixaMin: string;
    readonly faixaMax: string;
    readonly origemIso: Origem;
    readonly vazaoIsoManual: string;
  };
  readonly calda: {
    readonly origemQ: Origem;
    readonly taxaManual: string;
    readonly area: string;
    readonly tanque: string;
    readonly produtos: readonly Produto[];
  };
  readonly clima: {
    readonly temp: string;
    readonly ur: string;
    readonly vento: string;
    readonly altitude: string;
    readonly usarProvisorio: boolean;
    readonly bula: LimitesTexto;
    readonly receituario: LimitesTexto;
  };
  readonly cobertura: {
    readonly origemQ: Origem;
    readonly taxaManual: string;
    readonly diametro: string;
  };
  readonly simulacao: {
    readonly modo: 'barra' | 'drone';
    readonly velocidade: string;
    readonly origemLargura: Origem;
    readonly larguraManual: string;
    readonly eficiencia: string;
    readonly origemQ: Origem;
    readonly taxaManual: string;
    readonly origemArea: OrigemCalda;
    readonly areaManual: string;
    readonly origemTanque: OrigemCalda;
    readonly tanqueManual: string;
    readonly abastecimento: string;
    /** null = ainda não informado (o motor exige a resposta). */
    readonly eficienciaIncluiAbastecimento: boolean | null;
    readonly jornada: string;
  };
}

export type Aba = 'calibracao' | 'bicos' | 'calda' | 'clima' | 'cobertura' | 'simulacao' | 'relatorio';
