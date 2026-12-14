import { useId } from 'react';
import type { DoseKind, LoadPlan } from 'pulverizacalc-core';
import { CAMPOS } from '../calc/campos';
import { useCalculos } from '../calc/useCalculos';
import { useLoja } from '../estado/store';
import type { Origem as TipoOrigem, Produto } from '../estado/tipos';
import { fmt } from '../lib/numero';
import { TIPO_DOSE, TIPOS_DOSE, nomeProduto } from '../lib/rotulos';
import { Botao, CampoNumero, Formula, Grade, Origem, PainelSaida, Resultado, Secao, juntarCampos } from '../ui/componentes';

function novoId(produtos: readonly Produto[]): string {
  const n = produtos.reduce((m, p) => Math.max(m, Number(p.id.replace(/\D/g, '')) || 0), 0);
  return `p${n + 1}`;
}

function TabelaCarga({ titulo, carga, produtos, testid }: { titulo: string; carga: LoadPlan; produtos: readonly Produto[]; testid: string }) {
  return (
    <div className="carga" data-testid={testid}>
      <h4>
        {titulo}: {fmt(carga.load_L, 2)} L ({fmt(carga.area_ha, 2)} ha)
      </h4>
      <ul>
        {carga.products.map((p) => {
          const k = produtos.findIndex((x) => x.id === p.id);
          return (
            <li key={p.id}>
              {nomeProduto(produtos[k]?.nome ?? '', k)}: <strong>{fmt(p.amount, 2)} {p.unit}</strong>
            </li>
          );
        })}
        <li>
          Água: <strong>{fmt(carga.water_L, 2)} L</strong>
        </li>
      </ul>
    </div>
  );
}

export function Calda() {
  const { estado, atualizar } = useLoja();
  const d = estado.calda;
  const calc = useCalculos();
  const s = calc.calda;
  const qCal = calc.vinculos.qCalibrado;
  const mapa = juntarCampos(s);
  const set = (patch: Partial<typeof d>) => atualizar('calda', patch);
  const mudarProduto = (id: string, patch: Partial<Produto>) => set({ produtos: d.produtos.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const base = useId();

  return (
    <>
      <Secao titulo="Dados da aplicação" id="cda-dados">
        <Origem<TipoOrigem>
          legenda="Volume de calda (Q)"
          valor={d.origemQ}
          onChange={(x) => set({ origemQ: x })}
          opcoes={[
            { valor: 'calibracao', rotulo: `Usar Q calibrado (${qCal === null ? 'indisponível' : `${fmt(qCal, 1)} L/ha`})` },
            { valor: 'manual', rotulo: 'Informar manualmente' },
          ]}
        />
        <div className="grade-campos">
          {d.origemQ === 'manual' ? <CampoNumero id="cal-q" campo={CAMPOS['cal-q']} valor={d.taxaManual} onChange={(x) => set({ taxaManual: x })} mapa={mapa} /> : null}
          <CampoNumero id="cda-area" campo={CAMPOS['cda-area']} valor={d.area} onChange={(x) => set({ area: x })} mapa={mapa} />
          <CampoNumero id="cda-tanque" campo={CAMPOS['cda-tanque']} valor={d.tanque} onChange={(x) => set({ tanque: x })} mapa={mapa} />
        </div>
      </Secao>

      <Secao titulo="Produtos (dose conforme bula/receituário)" id="cda-produtos">
        <p className="nota">O app não sugere produto nem dose: informe o que está na bula ou no receituário.</p>
        {d.produtos.map((p, k) => {
          const idNome = `${base}-nome-${p.id}`;
          const idTipo = `${base}-tipo-${p.id}`;
          return (
            <fieldset key={p.id} className="produto">
              <legend>{nomeProduto(p.nome, k)}</legend>
              <div className="grade-campos">
                <div className="campo">
                  <label htmlFor={idNome}>Identificação (texto livre)</label>
                  <input id={idNome} type="text" value={p.nome} autoComplete="off" onChange={(ev) => mudarProduto(p.id, { nome: ev.target.value })} />
                </div>
                <div className="campo">
                  <label htmlFor={idTipo}>Tipo de dose</label>
                  <select id={idTipo} value={p.tipo} onChange={(ev) => mudarProduto(p.id, { tipo: ev.target.value as DoseKind })}>
                    {TIPOS_DOSE.map((t) => (
                      <option key={t} value={t}>
                        {TIPO_DOSE[t].rotulo}
                      </option>
                    ))}
                  </select>
                </div>
                <CampoNumero
                  id={`prod-${p.id}`}
                  campo={{ rotulo: `Dose de ${nomeProduto(p.nome, k)}`, unidade: TIPO_DOSE[p.tipo].unidadeDose }}
                  valor={p.dose}
                  onChange={(x) => mudarProduto(p.id, { dose: x })}
                  mapa={mapa}
                />
              </div>
              {d.produtos.length > 1 ? (
                <Botao onClick={() => set({ produtos: d.produtos.filter((x) => x.id !== p.id) })} ariaLabel={`Remover ${nomeProduto(p.nome, k)}`}>
                  Remover produto
                </Botao>
              ) : null}
            </fieldset>
          );
        })}
        <div className="acoes">
          <Botao onClick={() => set({ produtos: [...d.produtos, { id: novoId(d.produtos), nome: '', tipo: 'PER_AREA_L_HA', dose: '' }] })}>Adicionar produto</Botao>
        </div>
      </Secao>

      <Secao titulo="Plano de calda" id="cda-plano">
        <Formula>Produto por carga = dose · carga / Q (por área); c · carga / 100 (concentração e % v/v). Sólido não desconta água.</Formula>
        <PainelSaida saida={s}>
          {(r) => (
            <>
              <Grade>
                <Resultado rotulo="Volume total de calda" valor={fmt(r.totalSpray_L, 0)} unidade="L" destaque testid="res-total-calda" />
                <Resultado rotulo="Número de cargas (tanques)" valor={fmt(r.loadCount, 0)} testid="res-cargas" />
                <Resultado rotulo="Cargas cheias" valor={fmt(r.fullLoadCount, 0)} />
                <Resultado rotulo="Área por tanque cheio" valor={fmt(r.haPerTank_ha, 2)} unidade="ha" />
              </Grade>
              <h3>Totais por produto</h3>
              <ul data-testid="res-totais">
                {(r.totals ?? []).map((tt) => {
                  const k = d.produtos.findIndex((x) => x.id === tt.id);
                  return (
                    <li key={tt.id}>
                      {nomeProduto(d.produtos[k]?.nome ?? '', k)}: <strong>{fmt(tt.amount, 2)} {tt.unit}</strong>
                    </li>
                  );
                })}
              </ul>
              <TabelaCarga titulo="Tanque cheio" carga={r.fullTank} produtos={d.produtos} testid="res-tanque-cheio" />
              {r.lastLoad ? <TabelaCarga titulo="Última carga" carga={r.lastLoad} produtos={d.produtos} testid="res-ultima" /> : null}
            </>
          )}
        </PainelSaida>
      </Secao>
    </>
  );
}
