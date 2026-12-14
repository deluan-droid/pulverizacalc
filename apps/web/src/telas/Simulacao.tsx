import { hoursToHM } from 'pulverizacalc-core';
import { CAMPOS } from '../calc/campos';
import { useCalculos } from '../calc/useCalculos';
import { useLoja } from '../estado/store';
import type { Origem as TipoOrigem, OrigemCalda } from '../estado/tipos';
import { fmt } from '../lib/numero';
import { CampoNumero, Formula, Grade, Origem, PainelSaida, Resultado, Secao, juntarCampos } from '../ui/componentes';

const horas = (h: number) => {
  const hm = hoursToHM(h);
  return `${hm.h} h ${hm.min} min`;
};
const ou = (x: number | null, casas: number, un: string) => (x === null ? 'indisponível' : `${fmt(x, casas)} ${un}`);

export function Simulacao() {
  const { estado, atualizar } = useLoja();
  const s = estado.simulacao;
  const calc = useCalculos();
  const k = calc.simulacao;
  const vin = calc.vinculos;
  const mapa = juntarCampos(k.capacidade, k.plano);
  const set = (patch: Partial<typeof s>) => atualizar('simulacao', patch);
  const drone = s.modo === 'drone';

  return (
    <>
      <Secao titulo="Capacidade operacional" id="sim-cap">
        <Origem<'barra' | 'drone'>
          legenda="Equipamento"
          valor={s.modo}
          onChange={(x) => set({ modo: x })}
          opcoes={[
            { valor: 'barra', rotulo: 'Pulverizador de barra' },
            { valor: 'drone', rotulo: 'Drone (largura = faixa de aplicação)' },
          ]}
        />
        {!drone ? (
          <Origem<TipoOrigem>
            legenda="Largura de trabalho"
            valor={s.origemLargura}
            onChange={(x) => set({ origemLargura: x })}
            opcoes={[
              { valor: 'calibracao', rotulo: `Usar n · E da Calibração (${ou(vin.larguraBarra, 2, 'm')})` },
              { valor: 'manual', rotulo: 'Informar manualmente' },
            ]}
          />
        ) : null}
        <div className="grade-campos">
          <CampoNumero id="sim-vel" campo={CAMPOS['sim-vel']} valor={s.velocidade} onChange={(x) => set({ velocidade: x })} mapa={mapa} />
          {drone || s.origemLargura === 'manual' ? (
            <CampoNumero
              id="sim-largura"
              campo={drone ? { ...CAMPOS['sim-largura'], rotulo: 'Largura da faixa de aplicação do drone' } : CAMPOS['sim-largura']}
              valor={s.larguraManual}
              onChange={(x) => set({ larguraManual: x })}
              mapa={mapa}
            />
          ) : null}
          <CampoNumero id="sim-ef" campo={CAMPOS['sim-ef']} valor={s.eficiencia} onChange={(x) => set({ eficiencia: x })} mapa={mapa} ajuda="Em porcentagem: 70 para 70%." />
        </div>
        <Formula>Ce = V · L · ef / 10 (ha/h, ef em fração)</Formula>
        <PainelSaida saida={k.capacidade}>
          {(r) => (
            <Grade>
              <Resultado rotulo="Capacidade operacional (Ce)" valor={fmt(r.capacity_ha_h, 2)} unidade="ha/h" destaque testid="res-ce" />
            </Grade>
          )}
        </PainelSaida>
      </Secao>

      <Secao titulo="Plano de operação" id="sim-plano">
        <div className="grade-origens">
          <Origem<OrigemCalda>
            legenda="Área"
            valor={s.origemArea}
            onChange={(x) => set({ origemArea: x })}
            opcoes={[
              { valor: 'calda', rotulo: `Usar a área da Calda (${ou(vin.areaCalda, 2, 'ha')})` },
              { valor: 'manual', rotulo: 'Informar manualmente' },
            ]}
          />
          <Origem<TipoOrigem>
            legenda="Volume de calda (Q)"
            valor={s.origemQ}
            onChange={(x) => set({ origemQ: x })}
            opcoes={[
              { valor: 'calibracao', rotulo: `Usar Q calibrado (${ou(vin.qCalibrado, 1, 'L/ha')})` },
              { valor: 'manual', rotulo: 'Informar manualmente' },
            ]}
          />
          <Origem<OrigemCalda>
            legenda={drone ? 'Tanque do drone' : 'Tanque'}
            valor={s.origemTanque}
            onChange={(x) => set({ origemTanque: x })}
            opcoes={[
              { valor: 'calda', rotulo: `Usar o tanque da Calda (${ou(vin.tanqueCalda, 0, 'L')})` },
              { valor: 'manual', rotulo: 'Informar manualmente' },
            ]}
          />
        </div>
        <div className="grade-campos">
          {s.origemArea === 'manual' ? <CampoNumero id="sim-area" campo={CAMPOS['sim-area']} valor={s.areaManual} onChange={(x) => set({ areaManual: x })} mapa={mapa} /> : null}
          {s.origemQ === 'manual' ? <CampoNumero id="cal-q" campo={CAMPOS['cal-q']} valor={s.taxaManual} onChange={(x) => set({ taxaManual: x })} mapa={mapa} /> : null}
          {s.origemTanque === 'manual' ? <CampoNumero id="sim-tanque" campo={CAMPOS['sim-tanque']} valor={s.tanqueManual} onChange={(x) => set({ tanqueManual: x })} mapa={mapa} /> : null}
          <CampoNumero id="sim-abast" campo={CAMPOS['sim-abast']} valor={s.abastecimento} onChange={(x) => set({ abastecimento: x })} mapa={mapa} />
          <CampoNumero id="sim-jornada" campo={CAMPOS['sim-jornada']} valor={s.jornada} onChange={(x) => set({ jornada: x })} mapa={mapa} />
        </div>
        <Origem<'sim' | 'nao' | ''>
          legenda="A eficiência de campo informada já inclui o tempo de abastecimento? (obrigatório)"
          valor={s.eficienciaIncluiAbastecimento === null ? '' : s.eficienciaIncluiAbastecimento ? 'sim' : 'nao'}
          onChange={(x) => set({ eficienciaIncluiAbastecimento: x === 'sim' })}
          opcoes={[
            { valor: 'nao', rotulo: 'Não: somar o tempo de abastecimento' },
            { valor: 'sim', rotulo: 'Sim: não somar de novo' },
          ]}
        />
        <p className="nota">Premissas: começa com o tanque cheio; reabastecimentos = cargas − 1; não inclui deslocamento até o ponto de água nem espera por janela de clima.</p>
        <PainelSaida saida={k.plano}>
          {(r) => (
            <>
              <Grade>
                <Resultado rotulo="Tempo de pulverização" valor={fmt(r.sprayTime_h, 2)} unidade="h" detalhe={` (${horas(r.sprayTime_h)})`} testid="res-t-pulv" />
                <Resultado rotulo="Cargas / reabastecimentos" valor={`${fmt(r.loadCount, 0)} / ${fmt(r.refillCount, 0)}`} testid="res-cargas-sim" />
                <Resultado
                  rotulo="Tempo de reabastecimento somado"
                  valor={fmt(r.refillTime_h, 2)}
                  unidade="h"
                  detalhe={r.efficiencyIncludesRefill ? ' (já incluído na eficiência)' : ` (${horas(r.refillTime_h)})`}
                />
                <Resultado rotulo="Tempo total" valor={fmt(r.total_h, 2)} unidade="h" detalhe={` (${horas(r.total_h)})`} destaque testid="res-t-total" />
                <Resultado rotulo={`Jornadas de ${fmt(r.workday_h, 1)} h`} valor={fmt(r.workdays, 0)} testid="res-jornadas" />
                <Resultado rotulo="Autonomia por tanque" valor={fmt(r.autonomy_ha, 2)} unidade="ha" detalhe={` (${fmt(r.autonomy_min, 1)} min)`} testid="res-autonomia" />
              </Grade>
            </>
          )}
        </PainelSaida>
      </Secao>
    </>
  );
}
