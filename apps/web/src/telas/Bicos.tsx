import { CAMPOS } from '../calc/campos';
import { useCalculos } from '../calc/useCalculos';
import { useLoja } from '../estado/store';
import type { Origem as TipoOrigem } from '../estado/tipos';
import { FLAG_PONTA } from '../lib/mensagens';
import { fmt } from '../lib/numero';
import { Botao, CampoNumero, Formula, Grade, Origem, PainelSaida, Resultado, Secao, Status, juntarCampos } from '../ui/componentes';

const pct = (x: number | null) => (x === null ? 'não calculado' : `${fmt(x, 1, { sinal: true })}%`);

export function Bicos() {
  const { estado, atualizar } = useLoja();
  const b = estado.bicos;
  const calc = useCalculos();
  const k = calc.bicos;
  const qReq = calc.vinculos.qRequerida;
  const mapa = juntarCampos(k.coleta, k.pressao, k.iso);
  const set = (patch: Partial<typeof b>) => atualizar('bicos', patch);
  const rotuloCal = `Usar a vazão necessária da Calibração (${qReq === null ? 'indisponível' : `${fmt(qReq, 3)} L/min`})`;

  return (
    <>
      <Secao titulo="Coleta por ponta" id="bic-coleta">
        <p className="nota">Colete cada ponta no mesmo tempo, com a pressão de trabalho. Volume zero indica ponta entupida.</p>
        <div className="grade-campos">
          <CampoNumero id="bic-tempo" campo={CAMPOS['bic-tempo']} valor={b.tempoColeta} onChange={(x) => set({ tempoColeta: x })} mapa={mapa} />
          <CampoNumero id="bic-nominal" campo={CAMPOS['bic-nominal']} valor={b.nominal} onChange={(x) => set({ nominal: x })} mapa={mapa} opcional ajuda="Para medir desgaste (vazão vs ponta nova)." />
        </div>
        <Origem<TipoOrigem>
          legenda="Vazão requerida (para medir regulagem)"
          valor={b.origemRequerida}
          onChange={(x) => set({ origemRequerida: x })}
          opcoes={[
            { valor: 'calibracao', rotulo: rotuloCal },
            { valor: 'manual', rotulo: 'Informar manualmente' },
          ]}
        />
        {b.origemRequerida === 'manual' ? (
          <CampoNumero id="bic-requerida" campo={CAMPOS['bic-requerida']} valor={b.requeridaManual} onChange={(x) => set({ requeridaManual: x })} mapa={mapa} opcional />
        ) : null}
        <div className="grade-campos">
          {b.volumes.map((vol, i) => (
            <div key={i} className="ponta">
              <CampoNumero
                id={`vol-${i}`}
                campo={{ rotulo: `Volume coletado na ponta ${i + 1}`, unidade: 'mL' }}
                valor={vol}
                onChange={(x) => set({ volumes: b.volumes.map((y, j) => (j === i ? x : y)) })}
                mapa={mapa}
              />
              {b.volumes.length > 1 ? (
                <Botao onClick={() => set({ volumes: b.volumes.filter((_, j) => j !== i) })} ariaLabel={`Remover ponta ${i + 1}`}>
                  Remover
                </Botao>
              ) : null}
            </div>
          ))}
        </div>
        <div className="acoes">
          <Botao onClick={() => set({ volumes: [...b.volumes, ''] })}>Adicionar ponta</Botao>
        </div>
        <Formula>q = volume (mL) / 1000 · 60 / t (s); CV amostral das pontas válidas</Formula>
        <PainelSaida saida={k.coleta}>
          {(r) => (
            <>
              <Grade>
                <Resultado rotulo="Vazão média (pontas válidas)" valor={fmt(r.mean_L_min, 2)} unidade="L/min" destaque testid="res-media" />
                <Resultado rotulo="Mediana" valor={fmt(r.median_L_min, 2)} unidade="L/min" />
                <Resultado rotulo="Coeficiente de variação (CV)" valor={r.cv_pct === null ? 'não calculado' : `${fmt(r.cv_pct, 2)}%`} testid="res-cv" />
                <Resultado rotulo="Pontas válidas / entupidas" valor={`${r.validCount} / ${r.cloggedCount}`} testid="res-validas" />
                <Resultado rotulo="Desgaste médio (vs nominal)" valor={pct(r.meanWear_pct)} testid="res-desgaste" />
                <Resultado rotulo="Regulagem média (vs requerida)" valor={pct(r.meanRegulation_pct)} testid="res-regulagem" />
              </Grade>
              <p className="nota">
                Três medidas separadas: <strong>uniformidade</strong> (ponta vs média, ±{fmt(r.thresholds.uniformityTol_pct, 0)}%), <strong>desgaste</strong> (vs ponta nova,
                ±{fmt(r.thresholds.wearTol_pct, 0)}%) e <strong>regulagem</strong> (vs vazão requerida, ±{fmt(r.thresholds.regulationTol_pct, 0)}%). Faixas de referência
                provisórias do app, sem fonte confirmada.
              </p>
              <ol className="lista-pontas" aria-label="Resultado por ponta">
                {r.nozzles.map((n) => (
                  <li key={n.index} className={n.flags.length > 0 ? 'ponta--alerta' : ''}>
                    <strong>Ponta {n.index + 1}:</strong> {fmt(n.flow_L_min, 3)} L/min
                    {n.clogged ? null : (
                      <span className="ponta__metricas">
                        {' '}
                        · uniformidade {pct(n.deviationFromMean_pct)} · desgaste {pct(n.wear_pct)} · regulagem {pct(n.regulation_pct)}
                      </span>
                    )}
                    {n.flags.length === 0 ? (
                      <Status tom="ok">Dentro das faixas de referência</Status>
                    ) : (
                      n.flags.map((f) => (
                        <Status key={f} tom="alerta">
                          {FLAG_PONTA[f] ?? f}
                        </Status>
                      ))
                    )}
                  </li>
                ))}
              </ol>
            </>
          )}
        </PainelSaida>
      </Secao>

      <Secao titulo="Pressão para nova vazão" id="bic-pressao">
        <Formula>P2 = P1 · (q2 / q1)² (pressão no bico; aproximação q ∝ √P)</Formula>
        <div className="grade-campos">
          <CampoNumero id="bic-p1" campo={CAMPOS['bic-p1']} valor={b.p1} onChange={(x) => set({ p1: x })} mapa={mapa} />
          <CampoNumero id="bic-q1" campo={CAMPOS['bic-q1']} valor={b.q1} onChange={(x) => set({ q1: x })} mapa={mapa} />
          <CampoNumero id="bic-q2" campo={CAMPOS['bic-q2']} valor={b.q2} onChange={(x) => set({ q2: x })} mapa={mapa} />
          <CampoNumero id="bic-fmin" campo={CAMPOS['bic-fmin']} valor={b.faixaMin} onChange={(x) => set({ faixaMin: x })} mapa={mapa} opcional />
          <CampoNumero id="bic-fmax" campo={CAMPOS['bic-fmax']} valor={b.faixaMax} onChange={(x) => set({ faixaMax: x })} mapa={mapa} opcional />
        </div>
        <PainelSaida saida={k.pressao}>
          {(r) => (
            <Grade>
              <Resultado rotulo="Pressão nova (P2)" valor={fmt(r.pressure2_bar, 2)} unidade="bar" destaque testid="res-p2" />
              <Resultado rotulo="Variação de pressão" valor={`${fmt(r.deltaP_pct, 1, { sinal: true })}%`} testid="res-dp" />
            </Grade>
          )}
        </PainelSaida>
      </Secao>

      <Secao titulo="Código ISO aproximado" id="bic-iso">
        <p className="nota">
          Vazão nominal a 3 bar DERIVADA do código ISO 10625 (≈ código × 3,948 L/min), sem tabela de fabricante. É só referência: confira faixa de pressão e classe de gota no
          catálogo da ponta.
        </p>
        <Origem<TipoOrigem>
          legenda="Vazão necessária por ponta"
          valor={b.origemIso}
          onChange={(x) => set({ origemIso: x })}
          opcoes={[
            { valor: 'calibracao', rotulo: rotuloCal },
            { valor: 'manual', rotulo: 'Informar manualmente' },
          ]}
        />
        {b.origemIso === 'manual' ? <CampoNumero id="bic-iso" campo={CAMPOS['bic-iso']} valor={b.vazaoIsoManual} onChange={(x) => set({ vazaoIsoManual: x })} mapa={mapa} /> : null}
        <PainelSaida saida={k.iso}>
          {(r) => (
            <>
              <Grade>
                <Resultado
                  rotulo="Código com pressão necessária mais próxima de 3 bar"
                  valor={r.selected.isoCode}
                  detalhe={` (${fmt(r.selected.requiredPressure_bar, 2)} bar)`}
                  destaque
                  testid="res-iso"
                />
              </Grade>
              <div className="tabela-rolagem" role="region" aria-label="Tabela de códigos ISO" tabIndex={0}>
                <table className="tabela">
                  <caption>Pressão necessária por código para a vazão informada</caption>
                  <thead>
                    <tr>
                      <th scope="col">Código</th>
                      <th scope="col">Nominal a 3 bar (L/min)</th>
                      <th scope="col">Pressão necessária (bar)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.candidates.map((cd) => (
                      <tr key={cd.isoCode} aria-current={cd.isoCode === r.selected.isoCode ? 'true' : undefined}>
                        <th scope="row">
                          {cd.isoCode}
                          {cd.isoCode === r.selected.isoCode ? ' ●' : ''}
                        </th>
                        <td>{fmt(cd.nominalFlow_L_min, 3)}</td>
                        <td>
                          {fmt(cd.requiredPressure_bar, 2)}
                          {cd.inRange ? '' : ' (fora da faixa informada)'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </PainelSaida>
      </Secao>
    </>
  );
}
