import { CAMPOS } from '../calc/campos';
import { useCalculos } from '../calc/useCalculos';
import { useLoja } from '../estado/store';
import type { Origem as TipoOrigem } from '../estado/tipos';
import { HIPOTESE_COBERTURA } from '../lib/mensagens';
import { fmt } from '../lib/numero';
import { CampoNumero, Formula, Grade, Origem, PainelSaida, Resultado, Secao, juntarCampos } from '../ui/componentes';

export function Cobertura() {
  const { estado, atualizar } = useLoja();
  const co = estado.cobertura;
  const calc = useCalculos();
  const s = calc.cobertura;
  const qCal = calc.vinculos.qCalibrado;
  const mapa = juntarCampos(s);
  const set = (patch: Partial<typeof co>) => atualizar('cobertura', patch);

  return (
    <Secao titulo="Densidade teórica máxima de gotas" id="cob">
      <Origem<TipoOrigem>
        legenda="Volume de calda (Q)"
        valor={co.origemQ}
        onChange={(x) => set({ origemQ: x })}
        opcoes={[
          { valor: 'calibracao', rotulo: `Usar Q calibrado (${qCal === null ? 'indisponível' : `${fmt(qCal, 1)} L/ha`})` },
          { valor: 'manual', rotulo: 'Informar manualmente' },
        ]}
      />
      <div className="grade-campos">
        {co.origemQ === 'manual' ? <CampoNumero id="cal-q" campo={CAMPOS['cal-q']} valor={co.taxaManual} onChange={(x) => set({ taxaManual: x })} mapa={mapa} /> : null}
        <CampoNumero id="cob-diam" campo={CAMPOS['cob-diam']} valor={co.diametro} onChange={(x) => set({ diametro: x })} mapa={mapa} ajuda="Diâmetro representativo (DMV) do catálogo da ponta na pressão usada." />
      </div>
      <Formula>N = (6 × 10⁷ / π) · Q / d³ (gotas/cm²)</Formula>
      <PainelSaida saida={s}>
        {(r) => (
          <>
            <Grade>
              <Resultado rotulo="Densidade teórica máxima" valor={fmt(r.density_per_cm2, 1)} unidade="gotas/cm²" destaque testid="res-densidade" />
            </Grade>
            <h3>Hipóteses do cálculo</h3>
            <ul>
              {r.assumptions.map((a) => (
                <li key={a}>{HIPOTESE_COBERTURA[a] ?? a}</li>
              ))}
              <li>Sensibilidade ao diâmetro: δN/N = {fmt(r.diameterSensitivity, 0)} · δd/d (erro no diâmetro pesa três vezes na densidade).</li>
            </ul>
          </>
        )}
      </PainelSaida>
    </Secao>
  );
}
