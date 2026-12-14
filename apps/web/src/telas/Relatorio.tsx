import { useMemo, useState } from 'react';
import { exportarJson, montarRelatorio } from '../calc/relatorio';
import { useCalculos } from '../calc/useCalculos';
import { useLoja } from '../estado/store';
import { AvisoLegal, Botao } from '../ui/componentes';

function baixar(nome: string, conteudo: string): void {
  const blob = new Blob([conteudo], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function Relatorio() {
  const { estado } = useLoja();
  const k = useCalculos();
  const secoes = useMemo(() => montarRelatorio(estado, k), [estado, k]);
  const [msg, setMsg] = useState('');
  const agora = new Date();
  const dataHora = agora.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

  return (
    <article className="relatorio" aria-labelledby="rel-titulo">
      <header className="relatorio__cabecalho">
        <h2 id="rel-titulo">Relatório PulverizaCalc</h2>
        <p>Gerado em {dataHora}. Cálculos feitos neste aparelho, sem conexão.</p>
        <div className="acoes no-print">
          <Botao variante="primario" onClick={() => window.print()}>
            Imprimir ou salvar em PDF
          </Botao>
          <Botao
            onClick={() => {
              const d = new Date();
              baixar(`pulverizacalc-${d.toISOString().slice(0, 10)}.json`, exportarJson(estado, k, d));
              setMsg('Arquivo JSON gerado.');
            }}
          >
            Exportar JSON
          </Botao>
        </div>
        <p className="no-print" role="status" aria-live="polite">
          {msg}
        </p>
      </header>
      {secoes.map((s) => (
        <section key={s.titulo} className="relatorio__secao" aria-labelledby={`rel-${s.titulo}`}>
          <h3 id={`rel-${s.titulo}`}>{s.titulo}</h3>
          <div className="relatorio__colunas">
            <table className="tabela">
              <caption>Entradas</caption>
              <tbody>
                {s.entradas.map(([r, v], i) => (
                  <tr key={`${r}-${i}`}>
                    <th scope="row">{r}</th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <table className="tabela">
              <caption>Resultados</caption>
              <tbody>
                {s.resultados.length === 0 ? (
                  <tr>
                    <td colSpan={2}>Sem resultado: complete os dados.</td>
                  </tr>
                ) : (
                  s.resultados.map(([r, v], i) => (
                    <tr key={`${r}-${i}`}>
                      <th scope="row">{r}</th>
                      <td>{v}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {s.pendencias.length > 0 ? (
            <ul className="lista-erros">
              {s.pendencias.map((p) => (
                <li key={p}>
                  <span aria-hidden="true">✕ </span>
                  {p}
                </li>
              ))}
            </ul>
          ) : null}
          {s.avisos.length > 0 ? (
            <ul className="lista-avisos">
              {s.avisos.map((a) => (
                <li key={a}>
                  <span aria-hidden="true">▲ </span>
                  {a}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
      <AvisoLegal />
      <p className="assinatura">Responsável técnico: ______________________________ Data: ____/____/______</p>
    </article>
  );
}
