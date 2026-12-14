import { useEffect, useRef, useState } from 'react';
import { roundTo } from 'pulverizacalc-core';
import { CAMPOS } from '../calc/campos';
import { useCalculos } from '../calc/useCalculos';
import { useLoja } from '../estado/store';
import { fmt, paraCampo } from '../lib/numero';
import { agoraMs, segundosDesde } from '../lib/cronometro';
import { STATUS_TOLERANCIA } from '../lib/mensagens';
import { Botao, CampoNumero, Formula, Grade, PainelSaida, Resultado, Secao, Status, juntarCampos } from '../ui/componentes';

function Cronometro({ onParar }: { onParar: (segundos: number) => void }) {
  const [inicio, setInicio] = useState<number | null>(null);
  const [agora, setAgora] = useState(0);
  const ref = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (inicio === null) return undefined;
    ref.current = window.setInterval(() => setAgora(agoraMs()), 100);
    return () => window.clearInterval(ref.current);
  }, [inicio]);
  const decorrido = inicio === null ? 0 : segundosDesde(inicio, agora);
  return (
    <div className="cronometro">
      <Botao
        variante="primario"
        onClick={() => {
          if (inicio === null) {
            const t0 = agoraMs();
            setInicio(t0);
            setAgora(t0);
          } else {
            onParar(segundosDesde(inicio));
            setInicio(null);
          }
        }}
      >
        {inicio === null ? 'Iniciar cronômetro' : 'Parar e usar o tempo'}
      </Botao>
      <span className="cronometro__tempo" role="timer" aria-live="off">
        {fmt(decorrido, 1)} s
      </span>
    </div>
  );
}

export function Calibracao() {
  const { estado, atualizar } = useLoja();
  const c = estado.calibracao;
  const k = useCalculos().calibracao;
  const mapa = juntarCampos(k.regular, k.conferencia, k.taxaAplicada, k.velocidadeParaAlvo, k.espacamentoParaAlvo, k.cronometro, k.largura, k.vazaoBarra);
  const set = (patch: Partial<typeof c>) => atualizar('calibracao', patch);

  const mudarPassada = (i: number, campo: 'distancia' | 'tempo', texto: string) =>
    set({ passadas: c.passadas.map((p, j) => (j === i ? { ...p, [campo]: texto } : p)) });

  return (
    <>
      <Secao titulo="Dados da barra" id="cal-dados">
        <div className="grade-campos">
          <CampoNumero id="cal-taxa" campo={CAMPOS['cal-taxa']} valor={c.taxaAlvo} onChange={(x) => set({ taxaAlvo: x })} mapa={mapa} ajuda="Volume informado conforme bula/receituário." />
          <CampoNumero id="cal-vel" campo={CAMPOS['cal-vel']} valor={c.velocidade} onChange={(x) => set({ velocidade: x })} mapa={mapa} />
          <CampoNumero id="cal-esp" campo={CAMPOS['cal-esp']} valor={c.espacamento} onChange={(x) => set({ espacamento: x })} mapa={mapa} ajuda="Em metros: 50 cm = 0,50." />
          <CampoNumero id="cal-nbicos" campo={CAMPOS['cal-nbicos']} valor={c.nBicos} onChange={(x) => set({ nBicos: x })} mapa={mapa} />
        </div>
      </Secao>

      <Secao titulo="Vazão necessária por ponta" id="cal-regular">
        <Formula>q = Q · V · E / 600</Formula>
        <PainelSaida saida={k.regular}>
          {(r) => (
            <Grade>
              <Resultado rotulo="Vazão necessária por ponta (q)" valor={fmt(r.flow_L_min, 3)} unidade="L/min" destaque testid="res-q-req" />
            </Grade>
          )}
        </PainelSaida>
      </Secao>

      <Secao titulo="Conferência com a vazão medida" id="cal-conf">
        <div className="grade-campos">
          <CampoNumero id="cal-vazao" campo={CAMPOS['cal-vazao']} valor={c.vazaoMedida} onChange={(x) => set({ vazaoMedida: x })} mapa={mapa} ajuda="Média da coleta (aba Bicos e pressão)." />
          <CampoNumero
            id="cal-tol"
            campo={CAMPOS['cal-tol']}
            valor={c.tolerancia}
            onChange={(x) => set({ tolerancia: x })}
            mapa={mapa}
            ajuda="Padrão provisório do app: ±5% (sem fonte confirmada; editável)."
          />
        </div>
        <Formula>Q aplicado = 600 · q / (V · E); desvio = (Q aplicado − Q alvo) / Q alvo</Formula>
        <PainelSaida saida={k.conferencia}>
          {(r) => (
            <>
              <Grade>
                <Resultado rotulo="Volume aplicado (Q calibrado)" valor={fmt(r.rate_L_ha, 1)} unidade="L/ha" destaque testid="res-q-cal" />
                <Resultado rotulo="Desvio em relação ao alvo" valor={`${fmt(r.deviation_pct, 1, { sinal: true })}%`} testid="res-desvio" />
                <Resultado rotulo="Vazão que daria o alvo" valor={fmt(r.requiredFlow_L_min, 3)} unidade="L/min" />
              </Grade>
              <Status tom={r.status === 'WITHIN_TOLERANCE' ? 'ok' : 'alerta'}>
                {STATUS_TOLERANCIA[r.status]} (±{fmt(r.tolerance_pct, 1)}%).
              </Status>
              <p className="nota">O Q calibrado alimenta as abas Calda, Cobertura, Simulação e o Relatório.</p>
            </>
          )}
        </PainelSaida>
        <h3>Inversos com a vazão medida</h3>
        <PainelSaida saida={k.velocidadeParaAlvo}>
          {(r) => (
            <Grade>
              <Resultado rotulo="Velocidade que daria o Q alvo" valor={fmt(r.speed_km_h, 2)} unidade="km/h" />
            </Grade>
          )}
        </PainelSaida>
        <PainelSaida saida={k.espacamentoParaAlvo}>
          {(r) => (
            <Grade>
              <Resultado rotulo="Espaçamento que daria o Q alvo" valor={fmt(r.spacing_m, 3)} unidade="m" />
            </Grade>
          )}
        </PainelSaida>
      </Secao>

      <Secao titulo="Velocidade real por cronômetro" id="cal-crono">
        <Formula>V = 3,6 · d / t (média das passadas)</Formula>
        <p className="nota">Meça em terreno semelhante ao da lavoura, tanque ao menos pela metade, mesma marcha e rotação de trabalho. Faça ao menos três passadas.</p>
        {c.passadas.map((p, i) => (
          <fieldset key={i} className="passada">
            <legend>Passada {i + 1}</legend>
            <div className="grade-campos">
              <CampoNumero id={`pas-${i}-d`} campo={{ rotulo: `Distância da passada ${i + 1}`, unidade: 'm' }} valor={p.distancia} onChange={(x) => mudarPassada(i, 'distancia', x)} mapa={mapa} />
              <CampoNumero id={`pas-${i}-t`} campo={{ rotulo: `Tempo da passada ${i + 1}`, unidade: 's' }} valor={p.tempo} onChange={(x) => mudarPassada(i, 'tempo', x)} mapa={mapa} />
            </div>
            <div className="acoes">
              <Cronometro onParar={(seg) => mudarPassada(i, 'tempo', paraCampo(roundTo(seg, 1), 1))} />
              {c.passadas.length > 1 ? (
                <Botao onClick={() => set({ passadas: c.passadas.filter((_, j) => j !== i) })} ariaLabel={`Remover passada ${i + 1}`}>
                  Remover passada
                </Botao>
              ) : null}
            </div>
          </fieldset>
        ))}
        <div className="acoes">
          <Botao onClick={() => set({ passadas: [...c.passadas, { distancia: c.passadas.at(-1)?.distancia ?? '50', tempo: '' }] })}>Adicionar passada</Botao>
        </div>
        <PainelSaida saida={k.cronometro}>
          {(r) => (
            <>
              <Grade>
                <Resultado rotulo="Velocidade média" valor={fmt(r.speed_km_h, 2)} unidade="km/h" destaque testid="res-vel-crono" />
                {r.passSpeeds_km_h.length > 1 ? <Resultado rotulo="Diferença entre passadas" valor={`${fmt(r.spread_pct, 1)}%`} /> : null}
              </Grade>
              <div className="acoes">
                <Botao variante="primario" onClick={() => set({ velocidade: paraCampo(roundTo(r.speed_km_h, 2), 2) })}>
                  Usar esta velocidade na calibração
                </Botao>
              </div>
            </>
          )}
        </PainelSaida>
      </Secao>

      <Secao titulo="Barra: largura e vazão total" id="cal-barra">
        <Formula>Largura = n · E; vazão da barra = n · q medida</Formula>
        <PainelSaida saida={k.largura}>
          {(r) => (
            <Grade>
              <Resultado rotulo="Largura de trabalho" valor={fmt(r.width_m, 2)} unidade="m" testid="res-largura" />
            </Grade>
          )}
        </PainelSaida>
        <PainelSaida saida={k.vazaoBarra}>
          {(r) => (
            <Grade>
              <Resultado rotulo="Vazão total da barra" valor={fmt(r.totalFlow_L_min, 1)} unidade="L/min" testid="res-vazao-barra" />
            </Grade>
          )}
        </PainelSaida>
      </Secao>

      <Secao titulo="Autonomia do tanque" id="cal-aut">
        <p className="nota">Usa o tanque da aba Calda, o Q calibrado e a capacidade operacional da aba Simulação.</p>
        <PainelSaida saida={k.autonomia}>
          {(r) => (
            <Grade>
              <Resultado rotulo="Área por tanque" valor={fmt(r.area_ha, 2)} unidade="ha" testid="res-aut-ha" />
              <Resultado rotulo="Tempo por tanque" valor={fmt(r.time_min, 1)} unidade="min" testid="res-aut-min" />
            </Grade>
          )}
        </PainelSaida>
      </Secao>
    </>
  );
}
