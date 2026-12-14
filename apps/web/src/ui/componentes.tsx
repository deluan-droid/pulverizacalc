import { useId, useState, type ReactNode } from 'react';
import type { Saida } from '../calc/executar';
import type { DescritorCampo } from '../lib/mensagens';
import { TEXTO_AVISO_LEGAL } from '../lib/textos';

/* ---------- erros por campo vindos de várias saídas da mesma tela ---------- */

export interface MapaCampos {
  readonly erros: Readonly<Record<string, string>>;
  readonly notas: Readonly<Record<string, string>>;
}

export function juntarCampos(...saidas: readonly Saida<unknown>[]): MapaCampos {
  const erros: Record<string, string> = {};
  const notas: Record<string, string> = {};
  for (const s of saidas) {
    for (const [k, txt] of Object.entries(s.errosCampo)) erros[k] ??= txt;
    for (const [k, txt] of Object.entries(s.notasCampo)) notas[k] ??= txt;
  }
  return { erros, notas };
}

/* ---------- campo numérico ---------- */

export function CampoNumero(props: {
  id: string;
  campo: DescritorCampo;
  valor: string;
  onChange: (texto: string) => void;
  mapa?: MapaCampos;
  ajuda?: ReactNode;
  opcional?: boolean;
  placeholder?: string;
}) {
  const { id, campo, valor, onChange, mapa, ajuda, opcional, placeholder } = props;
  const [tocado, setTocado] = useState(false);
  const erroCalc = mapa?.erros[id];
  const erroVazio = !opcional && tocado && valor.trim() === '' ? `${campo.rotulo}: campo obrigatório.` : undefined;
  const erro = erroCalc ?? erroVazio;
  const nota = mapa?.notas[id];
  const idErro = `${id}-erro`;
  const idAjuda = `${id}-ajuda`;
  const descr = [ajuda ? idAjuda : null, idErro].filter(Boolean).join(' ');
  return (
    <div className={`campo${erro ? ' campo--erro' : ''}`}>
      <label htmlFor={id}>
        {campo.rotulo}
        {opcional ? <span className="opcional"> (opcional)</span> : null}
      </label>
      <div className="campo__linha">
        <input
          id={id}
          name={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={valor}
          placeholder={placeholder}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descr}
          onChange={(ev) => onChange(ev.target.value)}
          onBlur={() => setTocado(true)}
        />
        {campo.unidade ? (
          <span className="campo__unidade" aria-hidden="true">
            {campo.unidade}
          </span>
        ) : null}
      </div>
      {ajuda ? (
        <p id={idAjuda} className="campo__ajuda">
          {ajuda}
        </p>
      ) : null}
      <p id={idErro} className="campo__erro" aria-live="polite">
        {erro ? (
          <>
            <span aria-hidden="true">✕ </span>
            {erro}
          </>
        ) : nota ? (
          <span className="campo__nota">ⓘ {nota}</span>
        ) : null}
      </p>
    </div>
  );
}

/* ---------- escolha de origem de um valor compartilhado ---------- */

export function Origem<T extends string>(props: {
  legenda: string;
  valor: T;
  opcoes: readonly { valor: T; rotulo: ReactNode }[];
  onChange: (v: T) => void;
}) {
  const nome = useId();
  return (
    <fieldset className="origem">
      <legend>{props.legenda}</legend>
      {props.opcoes.map((o) => (
        <label key={o.valor} className="opcao">
          <input type="radio" name={nome} value={o.valor} checked={props.valor === o.valor} onChange={() => props.onChange(o.valor)} />
          <span>{o.rotulo}</span>
        </label>
      ))}
    </fieldset>
  );
}

/* ---------- resultados ---------- */

export function Resultado(props: { rotulo: string; valor: string; unidade?: string; destaque?: boolean; detalhe?: ReactNode; testid?: string }) {
  return (
    <div className={`resultado${props.destaque ? ' resultado--destaque' : ''}`} data-testid={props.testid}>
      <dt>{props.rotulo}</dt>
      <dd>
        <span className="resultado__valor">{props.valor}</span>
        {props.unidade ? <span className="resultado__unidade"> {props.unidade}</span> : null}
        {props.detalhe ? <span className="resultado__detalhe">{props.detalhe}</span> : null}
      </dd>
    </div>
  );
}

export function Grade({ children }: { children: ReactNode }) {
  return <dl className="grade-resultados">{children}</dl>;
}

export type Tom = 'ok' | 'alerta' | 'neutro';

export function Status({ tom, children }: { tom: Tom; children: ReactNode }) {
  const icone = tom === 'ok' ? '●' : tom === 'alerta' ? '▲' : 'ⓘ';
  return (
    <p className={`status status--${tom}`}>
      <span aria-hidden="true" className="status__icone">
        {icone}
      </span>{' '}
      <span>{children}</span>
    </p>
  );
}

/** Bloco que mostra vazio / erros gerais / avisos de uma saída e, se ok, o conteúdo. */
export function PainelSaida<T>(props: { saida: Saida<T>; titulo?: string; children: (valor: T) => ReactNode; vazio?: string }) {
  const { saida } = props;
  return (
    <div className="painel-saida" aria-live="polite">
      {props.titulo ? <h3>{props.titulo}</h3> : null}
      {saida.estado === 'vazio' ? (
        <p className="vazio">
          {props.vazio ?? 'Preencha os campos para ver o resultado.'}
          {saida.faltando.length > 0 ? <> Falta: {saida.faltando.join('; ')}.</> : null}
        </p>
      ) : null}
      {saida.pendentes.length > 0 ? (
        <ul className="lista-pendentes">
          {saida.pendentes.map((m) => (
            <li key={m}>
              <span aria-hidden="true">ⓘ </span>
              {m}
            </li>
          ))}
        </ul>
      ) : null}
      {saida.errosGerais.length > 0 ? (
        <ul className="lista-erros">
          {saida.errosGerais.map((m) => (
            <li key={m}>
              <span aria-hidden="true">✕ </span>
              {m}
            </li>
          ))}
        </ul>
      ) : null}
      {saida.estado === 'erro' && saida.errosGerais.length === 0 ? (
        <p className="erro-resumo">
          <span aria-hidden="true">✕ </span>Corrija os campos marcados para calcular.
        </p>
      ) : null}
      {saida.estado === 'ok' && saida.valor !== null ? props.children(saida.valor) : null}
      <Avisos itens={saida.avisos} />
    </div>
  );
}

export function Avisos({ itens }: { itens: readonly string[] }) {
  if (itens.length === 0) return null;
  return (
    <ul className="lista-avisos" aria-label="Avisos">
      {[...new Set(itens)].map((m) => (
        <li key={m}>
          <span aria-hidden="true">▲ </span>
          <span className="sr-only">Aviso: </span>
          {m}
        </li>
      ))}
    </ul>
  );
}

export function Secao({ titulo, children, id }: { titulo: string; children: ReactNode; id?: string }) {
  return (
    <section className="secao" aria-labelledby={id ? `${id}-titulo` : undefined}>
      <h2 id={id ? `${id}-titulo` : undefined}>{titulo}</h2>
      {children}
    </section>
  );
}

export function Formula({ children }: { children: ReactNode }) {
  return <p className="formula">{children}</p>;
}

export function Botao(props: { children: ReactNode; onClick: () => void; variante?: 'primario' | 'secundario' | 'perigo'; ariaLabel?: string; disabled?: boolean }) {
  return (
    <button type="button" className={`botao botao--${props.variante ?? 'secundario'}`} onClick={props.onClick} aria-label={props.ariaLabel} disabled={props.disabled}>
      {props.children}
    </button>
  );
}


export function AvisoLegal() {
  return (
    <p className="aviso-legal" data-aviso-legal>
      <strong>Aviso:</strong> {TEXTO_AVISO_LEGAL}
    </p>
  );
}
