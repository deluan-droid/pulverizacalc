import { DEFAULT_CLIMATE_LIMITS_PROVISIONAL } from 'pulverizacalc-core';
import { CAMPOS, CHAVES_LIMITE, ROTULO_LIMITE } from '../calc/campos';
import { useCalculos } from '../calc/useCalculos';
import { useLoja } from '../estado/store';
import type { LimitesTexto } from '../estado/tipos';
import { FONTE_LIMITE, STATUS_CLIMA, nomeParametro, unidadeParametro } from '../lib/mensagens';
import { fmt } from '../lib/numero';
import { CampoNumero, Formula, Grade, PainelSaida, Resultado, Secao, Status, juntarCampos } from '../ui/componentes';

export function Clima() {
  const { estado, atualizar } = useLoja();
  const cl = estado.clima;
  const k = useCalculos().clima;
  const mapa = juntarCampos(k.avaliacao, k.stull);
  const set = (patch: Partial<typeof cl>) => atualizar('clima', patch);
  const setLim = (qual: 'bula' | 'receituario', ch: keyof LimitesTexto, x: string) => set({ [qual]: { ...cl[qual], [ch]: x } });
  const prov = DEFAULT_CLIMATE_LIMITS_PROVISIONAL;

  return (
    <>
      <div className="alerta-seguranca" role="note" data-aviso-legal>
        <strong>
          <span aria-hidden="true">▲ </span>A bula e o receituário mandam.
        </strong>{' '}
        Este módulo só compara as condições medidas com os limites que você informou e aplica a regra do mais restritivo. O app não recomenda produto nem dose e não autoriza a
        aplicação. Meça as condições no talhão.
      </div>

      <Secao titulo="Condições medidas" id="cli-medidas">
        <div className="grade-campos">
          <CampoNumero id="cli-temp" campo={CAMPOS['cli-temp']} valor={cl.temp} onChange={(x) => set({ temp: x })} mapa={mapa} />
          <CampoNumero id="cli-ur" campo={CAMPOS['cli-ur']} valor={cl.ur} onChange={(x) => set({ ur: x })} mapa={mapa} />
          <CampoNumero id="cli-vento" campo={CAMPOS['cli-vento']} valor={cl.vento} onChange={(x) => set({ vento: x })} mapa={mapa} />
          <CampoNumero id="cli-alt" campo={CAMPOS['cli-alt']} valor={cl.altitude} onChange={(x) => set({ altitude: x })} mapa={mapa} ajuda="A altitude muda a pressão do ar e o ΔT." />
        </div>
      </Secao>

      <Secao titulo="Limites informados" id="cli-limites">
        <label className="opcao">
          <input type="checkbox" checked={cl.usarProvisorio} onChange={(ev) => set({ usarProvisorio: ev.target.checked })} />
          <span>
            Incluir o padrão provisório do app (sem fonte confirmada): vento {fmt(prov.windMin_km_h, 0)} a {fmt(prov.windMax_km_h, 0)} km/h, temperatura até{' '}
            {fmt(prov.tempMax_C, 0)} °C, UR mínima {fmt(prov.rhMin_pct, 0)}%, ΔT {fmt(prov.deltaTMin_C, 0)} a {fmt(prov.deltaTMax_C, 0)} °C.
          </span>
        </label>
        {(['bula', 'receituario'] as const).map((qual) => (
          <fieldset key={qual} className="limites">
            <legend>{qual === 'bula' ? 'Limites da bula' : 'Limites do receituário'} (preencha só os que existirem)</legend>
            <div className="grade-campos">
              {CHAVES_LIMITE.map((ch) => (
                <CampoNumero
                  key={ch}
                  id={`${qual === 'bula' ? 'bula' : 'rec'}-${ch}`}
                  campo={{ rotulo: `${ROTULO_LIMITE[ch].rotulo} (${qual === 'bula' ? 'bula' : 'receituário'})`, unidade: ROTULO_LIMITE[ch].unidade }}
                  valor={cl[qual][ch]}
                  onChange={(x) => setLim(qual, ch, x)}
                  mapa={mapa}
                  opcional
                />
              ))}
            </div>
          </fieldset>
        ))}
      </Secao>

      <Secao titulo="Avaliação" id="cli-avaliacao">
        <Formula>ΔT = T − Tbu (bulbo úmido psicrométrico FAO-56, pressão pela altitude)</Formula>
        <PainelSaida saida={k.avaliacao}>
          {(r) => (
            <>
              <Grade>
                <Resultado rotulo="ΔT (psicrométrico)" valor={fmt(r.deltaT_C, 2)} unidade="°C" destaque testid="res-dt" />
                <Resultado rotulo="Temperatura de bulbo úmido" valor={fmt(r.wetBulb_C, 2)} unidade="°C" />
              </Grade>
              <div data-testid="res-status-clima">
                <Status tom={r.status === 'WITHIN_LIMITS' ? 'ok' : 'alerta'}>{STATUS_CLIMA[r.status]}.</Status>
              </div>
              <p className="nota">
                {r.status === 'WITHIN_LIMITS'
                  ? 'Dentro das faixas de referência informadas. Isso não é autorização para aplicar: confira a bula do produto e meça as condições no talhão.'
                  : 'Pelo menos uma condição medida está fora dos limites informados (lista abaixo).'}
              </p>
              {r.violations.length > 0 ? (
                <ul className="lista-erros" data-testid="res-violacoes">
                  {r.violations.map((vi) => (
                    <li key={vi.parameter}>
                      <span aria-hidden="true">▲ </span>
                      {nomeParametro(vi.parameter)}: medido {fmt(vi.observed, 2)} {unidadeParametro(vi.parameter)}, limite {fmt(vi.limit, 2)} {unidadeParametro(vi.parameter)} (
                      {FONTE_LIMITE[vi.source]})
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="tabela-rolagem" role="region" aria-label="Limites efetivos" tabIndex={0}>
                <table className="tabela">
                  <caption>Limite efetivo por parâmetro (regra do mais restritivo)</caption>
                  <thead>
                    <tr>
                      <th scope="col">Parâmetro</th>
                      <th scope="col">Limite</th>
                      <th scope="col">Fonte que governa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.effectiveLimits.map((l) => (
                      <tr key={l.parameter}>
                        <th scope="row">{nomeParametro(l.parameter)}</th>
                        <td>
                          {fmt(l.value, 1)} {unidadeParametro(l.parameter)}
                        </td>
                        <td>{FONTE_LIMITE[l.source]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </PainelSaida>
        <h3>Conferência (Stull, nível do mar)</h3>
        <PainelSaida saida={k.stull}>
          {(r) => (
            <Grade>
              <Resultado rotulo="ΔT por Stull" valor={fmt(r.deltaT_C, 2)} unidade="°C" testid="res-dt-stull" />
            </Grade>
          )}
        </PainelSaida>
      </Secao>
    </>
  );
}
