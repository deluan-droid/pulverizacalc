/**
 * Monta o resumo do relatório (tela, impressão e JSON) a partir do estado e
 * das saídas do motor. Só formatação; nenhum cálculo novo.
 */
import { DEFAULT_CLIMATE_LIMITS_PROVISIONAL, hoursToHM } from 'pulverizacalc-core';
import type { Estado } from '../estado/tipos';
import { FONTE_LIMITE, STATUS_CLIMA, STATUS_TOLERANCIA, nomeParametro, unidadeParametro } from '../lib/mensagens';
import { fmt } from '../lib/numero';
import { TIPO_DOSE, nomeProduto } from '../lib/rotulos';
import { CAMPOS, CHAVES_LIMITE, ROTULO_LIMITE } from './campos';
import type { Calculos } from './calculos';
import type { Saida } from './executar';
import { TEXTO_AVISO_LEGAL } from '../lib/textos';

export type Linha = readonly [rotulo: string, valor: string];

export interface SecaoRelatorio {
  readonly titulo: string;
  readonly entradas: readonly Linha[];
  readonly resultados: readonly Linha[];
  readonly avisos: readonly string[];
  readonly pendencias: readonly string[];
}

const txt = (t: string, un?: string) => (t.trim() === '' ? 'não informado' : un ? `${t} ${un}` : t);
const hm = (h: number) => {
  const x = hoursToHM(h);
  return `${x.h} h ${x.min} min`;
};

function pend(...saidas: Saida<unknown>[]): string[] {
  const out: string[] = [];
  for (const s of saidas) {
    if (s.estado === 'vazio') {
      if (s.faltando.length > 0) out.push(`Incompleto. Falta: ${s.faltando.join('; ')}.`);
      out.push(...s.pendentes);
    }
    if (s.estado === 'erro') out.push(...s.errosGerais, ...Object.values(s.errosCampo));
  }
  return [...new Set(out)];
}
const avs = (...saidas: Saida<unknown>[]) => [...new Set(saidas.flatMap((s) => s.avisos))];

export function montarRelatorio(e: Estado, k: Calculos): SecaoRelatorio[] {
  const c = e.calibracao;
  const kc = k.calibracao;
  const cal: Linha[] = [];
  if (kc.regular.valor) cal.push(['Vazão necessária por ponta', `${fmt(kc.regular.valor.flow_L_min, 3)} L/min`]);
  if (kc.conferencia.valor) {
    const r = kc.conferencia.valor;
    cal.push(['Q calibrado (aplicado)', `${fmt(r.rate_L_ha, 1)} L/ha`]);
    cal.push(['Desvio vs alvo', `${fmt(r.deviation_pct, 1, { sinal: true })}% (${STATUS_TOLERANCIA[r.status].toLowerCase()}, ±${fmt(r.tolerance_pct, 1)}%)`]);
  }
  if (kc.cronometro.valor) cal.push(['Velocidade por cronômetro', `${fmt(kc.cronometro.valor.speed_km_h, 2)} km/h`]);
  if (kc.largura.valor) cal.push(['Largura de trabalho (n · E)', `${fmt(kc.largura.valor.width_m, 2)} m`]);
  if (kc.vazaoBarra.valor) cal.push(['Vazão total da barra', `${fmt(kc.vazaoBarra.valor.totalFlow_L_min, 1)} L/min`]);
  if (kc.autonomia.valor) cal.push(['Autonomia do tanque', `${fmt(kc.autonomia.valor.area_ha, 2)} ha, ${fmt(kc.autonomia.valor.time_min, 1)} min`]);

  const b = e.bicos;
  const kb = k.bicos;
  const bic: Linha[] = [];
  if (kb.coleta.valor) {
    const r = kb.coleta.valor;
    bic.push(['Vazão média (pontas válidas)', `${fmt(r.mean_L_min, 2)} L/min`]);
    bic.push(['CV', r.cv_pct === null ? 'não calculado' : `${fmt(r.cv_pct, 2)}%`]);
    bic.push(['Pontas válidas / entupidas', `${r.validCount} / ${r.cloggedCount}`]);
    if (r.meanWear_pct !== null) bic.push(['Desgaste médio (vs nominal)', `${fmt(r.meanWear_pct, 1, { sinal: true })}%`]);
    if (r.meanRegulation_pct !== null) bic.push(['Regulagem média (vs requerida)', `${fmt(r.meanRegulation_pct, 1, { sinal: true })}%`]);
  }
  if (kb.pressao.valor) bic.push(['Pressão para nova vazão (P2)', `${fmt(kb.pressao.valor.pressure2_bar, 2)} bar (${fmt(kb.pressao.valor.deltaP_pct, 1, { sinal: true })}%)`]);
  if (kb.iso.valor) bic.push(['Código ISO aproximado (mais perto de 3 bar)', `${kb.iso.valor.selected.isoCode} a ${fmt(kb.iso.valor.selected.requiredPressure_bar, 2)} bar`]);

  const d = e.calda;
  const cda: Linha[] = [];
  if (k.calda.valor) {
    const r = k.calda.valor;
    cda.push(['Volume total de calda', `${fmt(r.totalSpray_L, 0)} L`]);
    cda.push(['Cargas (tanques)', `${fmt(r.loadCount, 0)} (${fmt(r.fullLoadCount, 0)} cheias)`]);
    for (const p of r.fullTank.products) {
      const i = d.produtos.findIndex((x) => x.id === p.id);
      cda.push([`${nomeProduto(d.produtos[i]?.nome ?? '', i)} por tanque cheio`, `${fmt(p.amount, 2)} ${p.unit}`]);
    }
    cda.push(['Água por tanque cheio', `${fmt(r.fullTank.water_L, 2)} L`]);
    if (r.lastLoad) cda.push(['Última carga', `${fmt(r.lastLoad.load_L, 2)} L, água ${fmt(r.lastLoad.water_L, 2)} L`]);
    for (const t of r.totals ?? []) {
      const i = d.produtos.findIndex((x) => x.id === t.id);
      cda.push([`Total de ${nomeProduto(d.produtos[i]?.nome ?? '', i)}`, `${fmt(t.amount, 2)} ${t.unit}`]);
    }
  }

  const cl = e.clima;
  const cli: Linha[] = [];
  if (k.clima.avaliacao.valor) {
    const r = k.clima.avaliacao.valor;
    cli.push(['ΔT psicrométrico', `${fmt(r.deltaT_C, 2)} °C`]);
    cli.push(['Situação', `${STATUS_CLIMA[r.status]} (não é autorização para aplicar)`]);
    for (const l of r.effectiveLimits) cli.push([`Limite: ${nomeParametro(l.parameter)}`, `${fmt(l.value, 1)} ${unidadeParametro(l.parameter)} (${FONTE_LIMITE[l.source]})`]);
    for (const vi of r.violations) cli.push([`Fora: ${nomeParametro(vi.parameter)}`, `medido ${fmt(vi.observed, 2)}, limite ${fmt(vi.limit, 2)} (${FONTE_LIMITE[vi.source]})`]);
  }
  if (k.clima.stull.valor) cli.push(['ΔT por Stull (conferência, nível do mar)', `${fmt(k.clima.stull.valor.deltaT_C, 2)} °C`]);

  const co = e.cobertura;
  const cob: Linha[] = k.cobertura.valor ? [['Densidade teórica máxima', `${fmt(k.cobertura.valor.density_per_cm2, 1)} gotas/cm² (sem perdas)`]] : [];

  const s = e.simulacao;
  const sim: Linha[] = [];
  if (k.simulacao.capacidade.valor) sim.push(['Capacidade operacional', `${fmt(k.simulacao.capacidade.valor.capacity_ha_h, 2)} ha/h`]);
  if (k.simulacao.plano.valor) {
    const r = k.simulacao.plano.valor;
    sim.push(['Tempo de pulverização', `${fmt(r.sprayTime_h, 2)} h (${hm(r.sprayTime_h)})`]);
    sim.push(['Cargas / reabastecimentos', `${r.loadCount} / ${r.refillCount}`]);
    sim.push(['Tempo total', `${fmt(r.total_h, 2)} h (${hm(r.total_h)})`]);
    sim.push(['Jornadas', `${r.workdays} de ${fmt(r.workday_h, 1)} h`]);
    sim.push(['Autonomia por tanque', `${fmt(r.autonomy_ha, 2)} ha, ${fmt(r.autonomy_min, 1)} min`]);
  }
  const origemQ = (o: string, manual: string) => (o === 'calibracao' ? 'Q calibrado' : txt(manual, 'L/ha'));

  return [
    {
      titulo: 'Calibração',
      entradas: [
        [CAMPOS['cal-taxa'].rotulo, txt(c.taxaAlvo, 'L/ha')],
        [CAMPOS['cal-vel'].rotulo, txt(c.velocidade, 'km/h')],
        [CAMPOS['cal-esp'].rotulo, txt(c.espacamento, 'm')],
        [CAMPOS['cal-vazao'].rotulo, txt(c.vazaoMedida, 'L/min')],
        [CAMPOS['cal-tol'].rotulo, txt(c.tolerancia, '%')],
        [CAMPOS['cal-nbicos'].rotulo, txt(c.nBicos)],
        ...c.passadas.map((p, i): Linha => [`Passada ${i + 1}`, `${txt(p.distancia, 'm')} em ${txt(p.tempo, 's')}`]),
      ],
      resultados: cal,
      avisos: avs(kc.regular, kc.conferencia, kc.cronometro, kc.largura, kc.vazaoBarra, kc.autonomia),
      pendencias: pend(kc.regular, kc.conferencia, kc.cronometro, kc.largura, kc.vazaoBarra, kc.autonomia),
    },
    {
      titulo: 'Bicos e pressão',
      entradas: [
        [CAMPOS['bic-tempo'].rotulo, txt(b.tempoColeta, 's')],
        ...b.volumes.map((v, i): Linha => [`Volume da ponta ${i + 1}`, txt(v, 'mL')]),
        [CAMPOS['bic-nominal'].rotulo, txt(b.nominal, 'L/min')],
        ['Vazão requerida', b.origemRequerida === 'calibracao' ? 'da Calibração' : txt(b.requeridaManual, 'L/min')],
        [CAMPOS['bic-p1'].rotulo, txt(b.p1, 'bar')],
        [CAMPOS['bic-q1'].rotulo, txt(b.q1, 'L/min')],
        [CAMPOS['bic-q2'].rotulo, txt(b.q2, 'L/min')],
        ['Faixa de pressão da ponta', b.faixaMin || b.faixaMax ? `${txt(b.faixaMin)} a ${txt(b.faixaMax)} bar` : 'não informada'],
      ],
      resultados: bic,
      avisos: avs(kb.coleta, kb.pressao, kb.iso),
      pendencias: pend(kb.coleta, kb.pressao, kb.iso),
    },
    {
      titulo: 'Calda',
      entradas: [
        ['Volume de calda (Q)', origemQ(d.origemQ, d.taxaManual)],
        [CAMPOS['cda-area'].rotulo, txt(d.area, 'ha')],
        [CAMPOS['cda-tanque'].rotulo, txt(d.tanque, 'L')],
        ...d.produtos.map((p, i): Linha => [`${nomeProduto(p.nome, i)} (${TIPO_DOSE[p.tipo].rotulo})`, txt(p.dose, TIPO_DOSE[p.tipo].unidadeDose)]),
      ],
      resultados: cda,
      avisos: avs(k.calda),
      pendencias: pend(k.calda),
    },
    {
      titulo: 'Clima',
      entradas: [
        [CAMPOS['cli-temp'].rotulo, txt(cl.temp, '°C')],
        [CAMPOS['cli-ur'].rotulo, txt(cl.ur, '%')],
        [CAMPOS['cli-vento'].rotulo, txt(cl.vento, 'km/h')],
        [CAMPOS['cli-alt'].rotulo, txt(cl.altitude, 'm')],
        ['Padrão provisório do app', cl.usarProvisorio ? `incluído (vento até ${fmt(DEFAULT_CLIMATE_LIMITS_PROVISIONAL.windMax_km_h, 0)} km/h etc., sem fonte confirmada)` : 'não incluído'],
        ...(['bula', 'receituario'] as const).flatMap((q) =>
          CHAVES_LIMITE.filter((ch) => cl[q][ch].trim() !== '').map((ch): Linha => [`${ROTULO_LIMITE[ch].rotulo} (${q === 'bula' ? 'bula' : 'receituário'})`, txt(cl[q][ch], ROTULO_LIMITE[ch].unidade)]),
        ),
      ],
      resultados: cli,
      avisos: avs(k.clima.avaliacao),
      pendencias: pend(k.clima.avaliacao),
    },
    {
      titulo: 'Cobertura',
      entradas: [
        ['Volume de calda (Q)', origemQ(co.origemQ, co.taxaManual)],
        [CAMPOS['cob-diam'].rotulo, txt(co.diametro, 'µm')],
      ],
      resultados: cob,
      avisos: avs(k.cobertura),
      pendencias: pend(k.cobertura),
    },
    {
      titulo: 'Simulação',
      entradas: [
        ['Equipamento', s.modo === 'drone' ? 'Drone' : 'Barra'],
        [CAMPOS['sim-vel'].rotulo, txt(s.velocidade, 'km/h')],
        ['Largura de trabalho', s.modo === 'barra' && s.origemLargura === 'calibracao' ? 'n · E da Calibração' : txt(s.larguraManual, 'm')],
        [CAMPOS['sim-ef'].rotulo, txt(s.eficiencia, '%')],
        ['Área', s.origemArea === 'calda' ? 'da Calda' : txt(s.areaManual, 'ha')],
        ['Volume de calda (Q)', origemQ(s.origemQ, s.taxaManual)],
        ['Tanque', s.origemTanque === 'calda' ? 'da Calda' : txt(s.tanqueManual, 'L')],
        [CAMPOS['sim-abast'].rotulo, txt(s.abastecimento, 'min')],
        ['Eficiência inclui abastecimento?', s.eficienciaIncluiAbastecimento === null ? 'não informado' : s.eficienciaIncluiAbastecimento ? 'sim' : 'não'],
        [CAMPOS['sim-jornada'].rotulo, txt(s.jornada, 'h')],
      ],
      resultados: sim,
      avisos: avs(k.simulacao.capacidade, k.simulacao.plano),
      pendencias: pend(k.simulacao.capacidade, k.simulacao.plano),
    },
  ];
}

export function exportarJson(e: Estado, k: Calculos, agora: Date): string {
  return JSON.stringify(
    {
      app: 'PulverizaCalc',
      versaoDados: 1,
      geradoEm: agora.toISOString(),
      aviso: TEXTO_AVISO_LEGAL,
      entradas: e,
      resumo: montarRelatorio(e, k),
      resultadosMotor: {
        calibracao: Object.fromEntries(Object.entries(k.calibracao).map(([n, s]) => [n, s.valor])),
        bicos: Object.fromEntries(Object.entries(k.bicos).map(([n, s]) => [n, s.valor])),
        calda: k.calda.valor,
        clima: { avaliacao: k.clima.avaliacao.valor, stull: k.clima.stull.valor },
        cobertura: k.cobertura.valor,
        simulacao: { capacidade: k.simulacao.capacidade.valor, plano: k.simulacao.plano.valor },
      },
    },
    null,
    2,
  );
}
