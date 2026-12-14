import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { useLoja } from './estado/store';
import type { Aba } from './estado/tipos';
import { AvisoLegal, Botao } from './ui/componentes';
import { Bicos } from './telas/Bicos';
import { Calda } from './telas/Calda';
import { Calibracao } from './telas/Calibracao';
import { Clima } from './telas/Clima';
import { Cobertura } from './telas/Cobertura';
import { Relatorio } from './telas/Relatorio';
import { Simulacao } from './telas/Simulacao';

export const ABAS: readonly { id: Aba; rotulo: string }[] = [
  { id: 'calibracao', rotulo: 'Calibração' },
  { id: 'bicos', rotulo: 'Bicos e pressão' },
  { id: 'calda', rotulo: 'Calda' },
  { id: 'clima', rotulo: 'Clima' },
  { id: 'cobertura', rotulo: 'Cobertura' },
  { id: 'simulacao', rotulo: 'Simulação' },
  { id: 'relatorio', rotulo: 'Relatório' },
];

const TELAS: Record<Aba, ComponentType> = {
  calibracao: Calibracao,
  bicos: Bicos,
  calda: Calda,
  clima: Clima,
  cobertura: Cobertura,
  simulacao: Simulacao,
  relatorio: Relatorio,
};

type Confirmacao = 'limpar' | 'restaurar' | null;

function PainelConfirmacao({ tipo, onConfirmar, onCancelar }: { tipo: Exclude<Confirmacao, null>; onConfirmar: () => void; onCancelar: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div
      ref={ref}
      className="confirmacao"
      role="alertdialog"
      aria-labelledby="conf-titulo"
      aria-describedby="conf-texto"
      tabIndex={-1}
      onKeyDown={(ev) => {
        if (ev.key === 'Escape') onCancelar();
      }}
    >
      <h2 id="conf-titulo">{tipo === 'limpar' ? 'Limpar todos os dados?' : 'Restaurar os exemplos?'}</h2>
      <p id="conf-texto">
        {tipo === 'limpar'
          ? 'Todos os valores digitados em todas as abas serão apagados deste aparelho. Isso não pode ser desfeito.'
          : 'Os valores atuais de todas as abas serão substituídos pelos exemplos. Isso não pode ser desfeito.'}
      </p>
      <div className="acoes">
        <Botao variante="perigo" onClick={onConfirmar}>
          {tipo === 'limpar' ? 'Sim, limpar dados' : 'Sim, restaurar exemplos'}
        </Botao>
        <Botao onClick={onCancelar}>Cancelar</Botao>
      </div>
    </div>
  );
}

export function App() {
  const loja = useLoja();
  const [confirmar, setConfirmar] = useState<Confirmacao>(null);
  const [anuncio, setAnuncio] = useState('');
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const Tela = TELAS[loja.aba];
  const atual = ABAS.find((a) => a.id === loja.aba) ?? ABAS[0]!;

  const teclaAbas = (ev: KeyboardEvent<HTMLDivElement>) => {
    const i = ABAS.findIndex((a) => a.id === loja.aba);
    let j: number | null = null;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') j = (i + 1) % ABAS.length;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') j = (i - 1 + ABAS.length) % ABAS.length;
    else if (ev.key === 'Home') j = 0;
    else if (ev.key === 'End') j = ABAS.length - 1;
    if (j === null) return;
    ev.preventDefault();
    const destino = ABAS[j]!;
    loja.irPara(destino.id);
    refs.current[destino.id]?.focus();
  };

  return (
    <div className={`app${loja.aba === 'relatorio' ? ' app--relatorio' : ''}`}>
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="topo no-print">
        <div className="topo__marca">
          <h1>PulverizaCalc</h1>
          <p>Cálculos de tecnologia de aplicação. Funciona sem internet; os dados ficam só neste aparelho.</p>
        </div>
        <div className="topo__acoes">
          <Botao onClick={() => setConfirmar('restaurar')}>Restaurar exemplos</Botao>
          <Botao variante="perigo" onClick={() => setConfirmar('limpar')}>
            Limpar dados
          </Botao>
        </div>
      </header>

      {confirmar ? (
        <PainelConfirmacao
          tipo={confirmar}
          onCancelar={() => setConfirmar(null)}
          onConfirmar={() => {
            if (confirmar === 'limpar') {
              loja.limparDados();
              setAnuncio('Dados apagados. Os campos estão vazios.');
            } else {
              loja.restaurarExemplos();
              setAnuncio('Exemplos restaurados.');
            }
            setConfirmar(null);
          }}
        />
      ) : null}
      <p className="sr-only" role="status" aria-live="polite">
        {anuncio}
      </p>
      {loja.aviso === 'descartado' ? (
        <div className="aviso-dados no-print" role="status">
          Os dados salvos estavam ilegíveis ou eram de outra versão e foram substituídos pelos exemplos.{' '}
          <Botao onClick={loja.fecharAviso}>Entendi</Botao>
        </div>
      ) : null}

      <nav className="abas no-print" aria-label="Módulos">
        <div role="tablist" aria-label="Módulos do PulverizaCalc" onKeyDown={teclaAbas}>
          {ABAS.map((a) => (
            <button
              key={a.id}
              ref={(el) => {
                refs.current[a.id] = el;
              }}
              type="button"
              role="tab"
              id={`aba-${a.id}`}
              aria-selected={loja.aba === a.id}
              aria-controls="painel-aba"
              tabIndex={loja.aba === a.id ? 0 : -1}
              className="aba"
              onClick={() => loja.irPara(a.id)}
            >
              {a.rotulo}
            </button>
          ))}
        </div>
      </nav>

      <main id="conteudo" tabIndex={-1} className="conteudo">
        <div role="tabpanel" id="painel-aba" aria-labelledby={`aba-${atual.id}`}>
          <h2 className="titulo-tela">{atual.rotulo}</h2>
          <Tela />
        </div>
      </main>

      <footer className="rodape">
        <AvisoLegal />
        <p className="rodape__versao no-print">PulverizaCalc 0.1.0 · código aberto (MIT) · sem rastreamento</p>
      </footer>
    </div>
  );
}
