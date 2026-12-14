/**
 * Todas as chamadas ao motor, a partir do estado das telas.
 * REGRA: nenhuma fórmula aqui. Só leitura de campos, escolha de origem do valor
 * (calibração/calda/manual) e chamada às funções de `pulverizacalc-core`.
 */
import {
  DEFAULT_CLIMATE_LIMITS_PROVISIONAL,
  applicationRate,
  boomFlow,
  calibrationCheck,
  effectiveWidth,
  evaluateClimate,
  fieldCapacity,
  mixPlan,
  nozzleCollection,
  nozzleFlowRequired,
  operationPlan,
  pressureForFlow,
  selectIsoCode,
  spacingForRate,
  speedForRate,
  speedFromStopwatch,
  tankAutonomy,
  theoreticalDropletDensity,
  wetBulbStull,
  type LimitSet,
  type LimitSource,
  type PressureRange,
} from 'pulverizacalc-core';
import { lerNumero } from '../lib/numero';
import type { DescritorCampo } from '../lib/mensagens';
import type { Estado, LimitesTexto, Origem } from '../estado/tipos';
import { CAMPOS, CHAVES_LIMITE, ROTULO_LIMITE } from './campos';
import { executar, num, textoInvalido, type Entrada, type Saida } from './executar';

const t = (chave: keyof typeof CAMPOS, texto: string, coreField: string, opcional = false): Entrada =>
  opcional ? { chave, campo: CAMPOS[chave], coreField, texto, opcional } : { chave, campo: CAMPOS[chave], coreField, texto };

const v = (chave: string, campo: DescritorCampo, coreField: string, vinculado: number | null, faltaMsg: string, opcional = false): Entrada =>
  opcional ? { chave, campo, coreField, vinculado, faltaMsg, opcional } : { chave, campo, coreField, vinculado, faltaMsg };

/** Valor de um campo de outra aba (só leitura do texto; inválido/vazio vira null). */
function valorCampo(texto: string): number | null {
  const l = lerNumero(texto);
  return l.ok ? l.valor : null;
}

const MSG_Q_CAL = 'Q calibrado indisponível: complete a conferência na aba Calibração ou informe Q manualmente.';

/** Escolhe Q (calibrado ou manual) como entrada. */
function entradaQ(origem: Origem, manual: string, qCal: number | null, coreField: string): Entrada {
  return origem === 'calibracao' ? v('cal-q', CAMPOS['cal-q'], coreField, qCal, MSG_Q_CAL) : t('cal-q', manual, coreField);
}

/** Faixa de pressão opcional: só vai ao motor quando as duas pontas foram informadas. */
function faixaPressao(min: string, max: string): { entradas: Entrada[]; faixa: (x: Record<string, number | undefined>) => PressureRange | undefined; erro: string | null } {
  const temMin = min.trim() !== '';
  const temMax = max.trim() !== '';
  const entradas: Entrada[] = [t('bic-fmin', min, 'range.min_bar', true), t('bic-fmax', max, 'range.max_bar', true)];
  const erro = temMin !== temMax ? 'Faixa de pressão: informe a mínima e a máxima, ou deixe as duas em branco.' : null;
  return {
    entradas,
    erro,
    faixa: (x) => {
      const a = x['bic-fmin'];
      const b = x['bic-fmax'];
      return a !== undefined && b !== undefined ? { min_bar: a, max_bar: b } : undefined;
    },
  };
}

function comErroExtra<T>(s: Saida<T>, erro: string | null): Saida<T> {
  return erro === null ? s : { ...s, estado: 'erro', valor: null, errosGerais: [...s.errosGerais, erro] };
}

export function calcular(e: Estado) {
  const c = e.calibracao;

  /* ---------------- Calibração ---------------- */
  const regular = executar(
    [t('cal-taxa', c.taxaAlvo, 'rate_L_ha'), t('cal-vel', c.velocidade, 'speed_km_h'), t('cal-esp', c.espacamento, 'spacing_m')],
    (x) => nozzleFlowRequired({ rate_L_ha: num(x, 'cal-taxa'), speed_km_h: num(x, 'cal-vel'), spacing_m: num(x, 'cal-esp') }),
  );

  const conferencia = executar(
    [
      t('cal-vazao', c.vazaoMedida, 'measuredFlow_L_min'),
      t('cal-vel', c.velocidade, 'speed_km_h'),
      t('cal-esp', c.espacamento, 'spacing_m'),
      t('cal-taxa', c.taxaAlvo, 'targetRate_L_ha'),
      t('cal-tol', c.tolerancia, 'tolerance_pct'),
    ],
    (x) =>
      calibrationCheck({
        measuredFlow_L_min: num(x, 'cal-vazao'),
        speed_km_h: num(x, 'cal-vel'),
        spacing_m: num(x, 'cal-esp'),
        targetRate_L_ha: num(x, 'cal-taxa'),
        tolerance_pct: num(x, 'cal-tol'),
      }),
  );

  const taxaAplicada = executar(
    [t('cal-vazao', c.vazaoMedida, 'flow_L_min'), t('cal-vel', c.velocidade, 'speed_km_h'), t('cal-esp', c.espacamento, 'spacing_m')],
    (x) => applicationRate({ flow_L_min: num(x, 'cal-vazao'), speed_km_h: num(x, 'cal-vel'), spacing_m: num(x, 'cal-esp') }),
  );

  const velocidadeParaAlvo = executar(
    [t('cal-vazao', c.vazaoMedida, 'flow_L_min'), t('cal-taxa', c.taxaAlvo, 'rate_L_ha'), t('cal-esp', c.espacamento, 'spacing_m')],
    (x) => speedForRate({ flow_L_min: num(x, 'cal-vazao'), rate_L_ha: num(x, 'cal-taxa'), spacing_m: num(x, 'cal-esp') }),
  );

  const espacamentoParaAlvo = executar(
    [t('cal-vazao', c.vazaoMedida, 'flow_L_min'), t('cal-taxa', c.taxaAlvo, 'rate_L_ha'), t('cal-vel', c.velocidade, 'speed_km_h')],
    (x) => spacingForRate({ flow_L_min: num(x, 'cal-vazao'), rate_L_ha: num(x, 'cal-taxa'), speed_km_h: num(x, 'cal-vel') }),
  );

  const entradasPassadas: Entrada[] = c.passadas.flatMap((p, k) => [
    { chave: `pas-${k}-d`, campo: { rotulo: `Distância da passada ${k + 1}`, unidade: 'm', casas: 1 }, coreField: `passes[${k}].distance_m`, texto: p.distancia },
    { chave: `pas-${k}-t`, campo: { rotulo: `Tempo da passada ${k + 1}`, unidade: 's', casas: 1 }, coreField: `passes[${k}].time_s`, texto: p.tempo },
  ]);
  const cronometro = executar(entradasPassadas, (x) =>
    speedFromStopwatch({ passes: c.passadas.map((_, k) => ({ distance_m: num(x, `pas-${k}-d`), time_s: num(x, `pas-${k}-t`) })) }),
  );

  const largura = executar([t('cal-nbicos', c.nBicos, 'nozzleCount'), t('cal-esp', c.espacamento, 'spacing_m')], (x) =>
    effectiveWidth({ nozzleCount: num(x, 'cal-nbicos'), spacing_m: num(x, 'cal-esp') }),
  );

  const vazaoBarra = executar([t('cal-nbicos', c.nBicos, 'nozzleCount'), t('cal-vazao', c.vazaoMedida, 'flow_L_min')], (x) =>
    boomFlow({ nozzleCount: num(x, 'cal-nbicos'), flow_L_min: num(x, 'cal-vazao') }),
  );

  /** Q calibrado = volume aplicado com a vazão medida (conferência). Alimenta as outras abas. */
  const qCalibrado = conferencia.valor?.rate_L_ha ?? null;
  const qRequerida = regular.valor?.flow_L_min ?? null;
  const larguraBarra = largura.valor?.width_m ?? null;

  /* ---------------- Bicos e pressão ---------------- */
  const b = e.bicos;
  const MSG_QREQ = 'Vazão requerida da calibração indisponível: a regulagem não foi calculada. Complete a aba Calibração ou informe a vazão.';
  const entradaReq: Entrada =
    b.origemRequerida === 'calibracao'
      ? v('bic-requerida', CAMPOS['bic-requerida'], 'requiredFlow_L_min', qRequerida, MSG_QREQ, true)
      : t('bic-requerida', b.requeridaManual, 'requiredFlow_L_min', true);
  const coleta = executar(
    [
      t('bic-tempo', b.tempoColeta, 'samples[0].time_s'),
      ...b.volumes.map(
        (vol, k): Entrada => ({ chave: `vol-${k}`, campo: { rotulo: `Volume coletado na ponta ${k + 1}`, unidade: 'mL', casas: 0 }, coreField: `samples[${k}].volume_mL`, texto: vol }),
      ),
      t('bic-nominal', b.nominal, 'nominalFlow_L_min', true),
      entradaReq,
    ],
    (x) => {
      const nominal = x['bic-nominal'];
      const requerida = x['bic-requerida'];
      return nozzleCollection({
        samples: b.volumes.map((_, k) => ({ volume_mL: num(x, `vol-${k}`), time_s: num(x, 'bic-tempo') })),
        ...(nominal !== undefined ? { nominalFlow_L_min: nominal } : {}),
        ...(requerida !== undefined ? { requiredFlow_L_min: requerida } : {}),
      });
    },
  );

  const fp = faixaPressao(b.faixaMin, b.faixaMax);
  const pressao = comErroExtra(
    executar([t('bic-p1', b.p1, 'pressure1_bar'), t('bic-q1', b.q1, 'flow1_L_min'), t('bic-q2', b.q2, 'flow2_L_min'), ...fp.entradas], (x) => {
      const range = fp.faixa(x);
      return pressureForFlow({ pressure1_bar: num(x, 'bic-p1'), flow1_L_min: num(x, 'bic-q1'), flow2_L_min: num(x, 'bic-q2'), ...(range ? { range } : {}) });
    }),
    fp.erro,
  );

  const MSG_QISO = 'Vazão requerida da calibração indisponível: complete a aba Calibração ou informe a vazão.';
  const entradaIso: Entrada =
    b.origemIso === 'calibracao' ? v('bic-iso', CAMPOS['bic-iso'], 'requiredFlow_L_min', qRequerida, MSG_QISO) : t('bic-iso', b.vazaoIsoManual, 'requiredFlow_L_min');
  const iso = comErroExtra(
    executar([entradaIso, ...fp.entradas], (x) => {
      const range = fp.faixa(x);
      return selectIsoCode({ requiredFlow_L_min: num(x, 'bic-iso'), ...(range ? { range } : {}) });
    }),
    fp.erro,
  );

  /* ---------------- Calda ---------------- */
  const d = e.calda;
  const calda = executar(
    [
      entradaQ(d.origemQ, d.taxaManual, qCalibrado, 'rate_L_ha'),
      t('cda-area', d.area, 'area_ha'),
      t('cda-tanque', d.tanque, 'tankCapacity_L'),
      ...d.produtos.map(
        (p, k): Entrada => ({
          chave: `prod-${p.id}`,
          campo: { rotulo: `Dose de ${p.nome.trim() || `produto ${k + 1}`}` },
          coreField: `products[${k}].dose`,
          texto: p.dose,
        }),
      ),
    ],
    (x) =>
      mixPlan({
        rate_L_ha: num(x, 'cal-q'),
        area_ha: num(x, 'cda-area'),
        tankCapacity_L: num(x, 'cda-tanque'),
        products: d.produtos.map((p) => ({ id: p.id, kind: p.tipo, dose: num(x, `prod-${p.id}`) })),
      }),
  );

  /* ---------------- Clima ---------------- */
  const cl = e.clima;
  const conjuntos: { fonte: LimitSource; texto: LimitesTexto; prefixo: string }[] = [
    { fonte: 'LABEL', texto: cl.bula, prefixo: 'bula' },
    { fonte: 'PRESCRIPTION', texto: cl.receituario, prefixo: 'rec' },
  ];
  const indiceBase = cl.usarProvisorio ? 1 : 0;
  const entradasLimites: Entrada[] = conjuntos.flatMap((cj, k) =>
    CHAVES_LIMITE.map(
      (ch): Entrada => ({
        chave: `${cj.prefixo}-${ch}`,
        campo: { rotulo: `${ROTULO_LIMITE[ch].rotulo} (${cj.fonte === 'LABEL' ? 'bula' : 'receituário'})`, unidade: ROTULO_LIMITE[ch].unidade, casas: ROTULO_LIMITE[ch].casas },
        coreField: `limitSets[${indiceBase + k}].${ROTULO_LIMITE[ch].core}`,
        texto: cj.texto[ch],
        opcional: true,
      }),
    ),
  );
  const clima = executar(
    [t('cli-temp', cl.temp, 'temp_C'), t('cli-ur', cl.ur, 'rh_pct'), t('cli-vento', cl.vento, 'wind_km_h'), t('cli-alt', cl.altitude, 'altitude_m'), ...entradasLimites],
    (x) => {
      const sets: LimitSet[] = cl.usarProvisorio ? [DEFAULT_CLIMATE_LIMITS_PROVISIONAL] : [];
      for (const cj of conjuntos) {
        const s: Record<string, number> = {};
        for (const ch of CHAVES_LIMITE) {
          const val = x[`${cj.prefixo}-${ch}`];
          if (val !== undefined) s[ROTULO_LIMITE[ch].core] = val;
        }
        if (Object.keys(s).length > 0) sets.push({ source: cj.fonte, ...s });
      }
      return evaluateClimate({ temp_C: num(x, 'cli-temp'), rh_pct: num(x, 'cli-ur'), wind_km_h: num(x, 'cli-vento'), altitude_m: num(x, 'cli-alt'), limitSets: sets });
    },
  );
  const stull = executar([t('cli-temp', cl.temp, 'temp_C'), t('cli-ur', cl.ur, 'rh_pct')], (x) => wetBulbStull({ temp_C: num(x, 'cli-temp'), rh_pct: num(x, 'cli-ur') }));

  /* ---------------- Cobertura ---------------- */
  const co = e.cobertura;
  const cobertura = executar([entradaQ(co.origemQ, co.taxaManual, qCalibrado, 'rate_L_ha'), t('cob-diam', co.diametro, 'dropletDiameter_um')], (x) =>
    theoreticalDropletDensity({ rate_L_ha: num(x, 'cal-q'), dropletDiameter_um: num(x, 'cob-diam') }),
  );

  /* ---------------- Simulação / capacidade ---------------- */
  const s = e.simulacao;
  const larguraVinculada = s.modo === 'barra' && s.origemLargura === 'calibracao';
  const capacidade = executar(
    [
      t('sim-vel', s.velocidade, 'speed_km_h'),
      larguraVinculada
        ? v('sim-largura', CAMPOS['sim-largura'], 'workingWidth_m', larguraBarra, 'Largura da barra (n·E) indisponível: complete número de bicos e espaçamento na aba Calibração ou informe a largura.')
        : t('sim-largura', s.larguraManual, 'workingWidth_m'),
      t('sim-ef', s.eficiencia, 'efficiency_pct'),
    ],
    (x) => fieldCapacity({ speed_km_h: num(x, 'sim-vel'), workingWidth_m: num(x, 'sim-largura'), efficiency_pct: num(x, 'sim-ef') }),
  );
  const ce = capacidade.valor?.capacity_ha_h ?? null;
  const areaCalda = valorCampo(d.area);
  const tanqueCalda = valorCampo(d.tanque);

  const entradasPlano: Entrada[] = [
    s.origemArea === 'calda' ? v('sim-area', CAMPOS['sim-area'], 'area_ha', areaCalda, 'Área da aba Calda indisponível: preencha a área na aba Calda ou informe aqui.') : t('sim-area', s.areaManual, 'area_ha'),
    v('sim-ce', { rotulo: 'Capacidade operacional', unidade: 'ha/h' }, 'fieldCapacity_ha_h', ce, 'Capacidade operacional indisponível: corrija velocidade, largura e eficiência acima.'),
    entradaQ(s.origemQ, s.taxaManual, qCalibrado, 'rate_L_ha'),
    s.origemTanque === 'calda'
      ? v('sim-tanque', CAMPOS['sim-tanque'], 'tankCapacity_L', tanqueCalda, 'Tanque da aba Calda indisponível: preencha o tanque na aba Calda ou informe aqui.')
      : t('sim-tanque', s.tanqueManual, 'tankCapacity_L'),
    t('sim-abast', s.abastecimento, 'refillTime_min'),
    t('sim-jornada', s.jornada, 'workday_h'),
  ];
  const planoBase = executar(entradasPlano, (x) =>
    operationPlan({
      area_ha: num(x, 'sim-area'),
      fieldCapacity_ha_h: num(x, 'sim-ce'),
      rate_L_ha: num(x, 'cal-q'),
      tankCapacity_L: num(x, 'sim-tanque'),
      refillTime_min: num(x, 'sim-abast'),
      // null nunca chega aqui: é barrado abaixo antes de mostrar resultado
      efficiencyIncludesRefill: s.eficienciaIncluiAbastecimento === true,
      workday_h: num(x, 'sim-jornada'),
    }),
  );
  const plano: typeof planoBase =
    s.eficienciaIncluiAbastecimento === null && planoBase.estado !== 'erro'
      ? { ...planoBase, estado: 'vazio', valor: null, faltando: [...planoBase.faltando, 'Eficiência inclui abastecimento?'] }
      : planoBase;

  /* ---------------- Autonomia (calibração), depende de calda e simulação ---------------- */
  const autonomia = executar(
    [
      v('aut-tanque', CAMPOS['cda-tanque'], 'tankCapacity_L', tanqueCalda, 'Tanque indisponível: preencha a capacidade do tanque na aba Calda.'),
      v('cal-q', CAMPOS['cal-q'], 'rate_L_ha', qCalibrado, 'Q calibrado indisponível: complete a conferência acima.'),
      v('aut-ce', { rotulo: 'Capacidade operacional', unidade: 'ha/h' }, 'fieldCapacity_ha_h', ce, 'Capacidade operacional indisponível: complete a aba Simulação.'),
    ],
    (x) => tankAutonomy({ tankCapacity_L: num(x, 'aut-tanque'), rate_L_ha: num(x, 'cal-q'), fieldCapacity_ha_h: num(x, 'aut-ce') }),
  );

  return {
    calibracao: { regular, conferencia, taxaAplicada, velocidadeParaAlvo, espacamentoParaAlvo, cronometro, largura, vazaoBarra, autonomia },
    bicos: { coleta, pressao, iso },
    calda,
    clima: { avaliacao: clima, stull },
    cobertura,
    simulacao: { capacidade, plano },
    vinculos: { qCalibrado, qRequerida, larguraBarra, ce, areaCalda, tanqueCalda },
  };
}

export type Calculos = ReturnType<typeof calcular>;

export { textoInvalido };
