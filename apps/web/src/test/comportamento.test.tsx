import { act, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ABAS } from '../App';
import { CHAVE_ARMAZENAMENTO } from '../estado/persistencia';
import { renderApp, semLixoNumerico } from './util';

async function digitar(user: ReturnType<typeof renderApp>['user'], rotulo: RegExp | string, texto: string) {
  const campo = screen.getByLabelText(rotulo);
  await user.clear(campo);
  if (texto) await user.type(campo, texto);
}

describe('validação junto ao campo', () => {
  it('espaçamento 50 no campo em metros: erro PT-BR de provável cm, campo marcado, sem NaN', async () => {
    const { user } = renderApp();
    await digitar(user, /Espaçamento entre bicos/, '50');
    const campo = screen.getByLabelText(/Espaçamento entre bicos/);
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    const erro = document.getElementById(`${campo.id}-erro`);
    expect(erro).toHaveTextContent(/centímetros/);
    expect(campo.getAttribute('aria-describedby')).toContain(`${campo.id}-erro`);
    expect(screen.queryByTestId('res-q-req')).toBeNull();
    semLixoNumerico();
  });

  it('eficiência 0,70 no campo em %: bloqueia, explica e não vira 70%', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Simulação' }));
    await digitar(user, 'Eficiência de campo', '0,70');
    expect(screen.getByLabelText('Eficiência de campo')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/O valor não é convertido automaticamente/)).toBeInTheDocument();
    expect(screen.queryByTestId('res-ce')).toBeNull();
    semLixoNumerico();
  });

  it('texto inválido e campo vazio mostram mensagens, sem travar', async () => {
    const { user } = renderApp();
    await digitar(user, /Volume de calda alvo/, '1,5,0');
    expect(screen.getByText(/número inválido/)).toBeInTheDocument();
    await digitar(user, /Volume de calda alvo/, '');
    await user.tab();
    expect(screen.getAllByText(/campo obrigatório/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Falta: Volume de calda alvo/).length).toBeGreaterThan(0);
    semLixoNumerico();
  });

  it('"2.000" no tanque é lido como 2 e a tela avisa como digitar milhar', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Calda' }));
    await digitar(user, /Capacidade útil do tanque/, '2.000');
    expect(screen.getByText(/Para milhar, digite sem ponto/)).toBeInTheDocument();
  });

  it('avisos do core aparecem como aviso, não como decisão', () => {
    renderApp();
    const avisos = screen.getAllByRole('list', { name: 'Avisos' });
    expect(avisos.length).toBeGreaterThan(0);
    expect(within(avisos[0]!).getAllByText(/Aviso:/).length).toBeGreaterThan(0);
  });
});

describe('estado compartilhado, abas e persistência', () => {
  it('Q calibrado alimenta a Calda e trocar de aba não perde dados', async () => {
    const { user } = renderApp();
    await digitar(user, /Velocidade de trabalho/, '8');
    await digitar(user, /Vazão medida por ponta/, '1,04');
    await user.click(screen.getByRole('tab', { name: 'Calda' }));
    expect(screen.getByLabelText(/Usar Q calibrado/)).toBeChecked();
    expect(screen.getByText(/Usar Q calibrado \(156,0 L\/ha\)/)).toBeInTheDocument();
    expect(screen.getByTestId('res-total-calda')).toHaveTextContent('15.600');
    await user.click(screen.getByRole('tab', { name: 'Calibração' }));
    expect(screen.getByLabelText(/Vazão medida por ponta/)).toHaveValue('1,04');
  });

  it('salva no localStorage versionado e restaura ao reabrir', async () => {
    const { user, unmount } = renderApp();
    await digitar(user, /Vazão medida por ponta/, '1,04');
    const salvo = JSON.parse(localStorage.getItem(CHAVE_ARMAZENAMENTO) ?? '{}');
    expect(salvo.versao).toBe(1);
    expect(salvo.dados.calibracao.vazaoMedida).toBe('1,04');
    unmount();
    renderApp();
    expect(screen.getByLabelText(/Vazão medida por ponta/)).toHaveValue('1,04');
  });

  it('dado corrompido ou de outra versão volta aos exemplos com aviso', () => {
    localStorage.setItem(CHAVE_ARMAZENAMENTO, '{"versao":99,"dados":{}}');
    renderApp();
    expect(screen.getByText(/foram substituídos pelos exemplos/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Vazão medida por ponta/)).toHaveValue('1,50');
  });

  it('limpar pede confirmação; cancelar mantém; confirmar esvazia sem NaN; restaurar volta os exemplos', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Limpar dados' }));
    const dialogo = screen.getByRole('alertdialog', { name: 'Limpar todos os dados?' });
    expect(dialogo).toHaveFocus();
    await user.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByLabelText(/Vazão medida por ponta/)).toHaveValue('1,50');

    await user.click(screen.getByRole('button', { name: 'Limpar dados' }));
    await user.click(screen.getByRole('button', { name: 'Sim, limpar dados' }));
    expect(screen.getByLabelText(/Vazão medida por ponta/)).toHaveValue('');
    for (const a of ABAS) {
      await user.click(screen.getByRole('tab', { name: a.rotulo }));
      semLixoNumerico();
    }
    await user.click(screen.getByRole('tab', { name: 'Calibração' }));
    expect(screen.getAllByText(/Preencha os campos/).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Restaurar exemplos' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Restaurar exemplos' }));
    await user.click(screen.getByRole('button', { name: 'Sim, restaurar exemplos' }));
    expect(screen.getByLabelText(/Vazão medida por ponta/)).toHaveValue('1,50');
  });

  it('abas navegáveis por teclado (setas, Home, End)', async () => {
    const { user } = renderApp();
    screen.getByRole('tab', { name: 'Calibração' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Bicos e pressão' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Bicos e pressão' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Relatório' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Calibração' })).toHaveAttribute('aria-selected', 'true');
  });
});

describe('relatório', () => {
  it('resume todas as abas, imprime e exporta JSON', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Relatório' }));
    for (const t of ['Calibração', 'Bicos e pressão', 'Calda', 'Clima', 'Cobertura', 'Simulação']) expect(screen.getByRole('heading', { name: t, level: 3 })).toBeInTheDocument();
    expect(screen.getByText('150,0 L/ha')).toBeInTheDocument();
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    await user.click(screen.getByRole('button', { name: 'Imprimir ou salvar em PDF' }));
    expect(print).toHaveBeenCalledTimes(1);

    let blob: Blob | undefined;
    const criar = vi.fn((b: Blob) => {
      blob = b;
      return 'blob:x';
    });
    Object.assign(URL, { createObjectURL: criar, revokeObjectURL: vi.fn() });
    const clique = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    await user.click(screen.getByRole('button', { name: 'Exportar JSON' }));
    expect(clique).toHaveBeenCalled();
    const json = JSON.parse(await blob!.text());
    expect(json.versaoDados).toBe(1);
    expect(json.entradas.calibracao.taxaAlvo).toBe('150');
    expect(json.resultadosMotor.calda.totalSpray_L).toBe(15000);
    expect(json.aviso).toMatch(/bula e o receituário agronômico mandam/);
    expect(screen.getByText('Arquivo JSON gerado.')).toBeInTheDocument();
    semLixoNumerico();
  });
});

const PROIBIDAS = /\b(ideal|ideais|liberad[oa]s?|apt[oa]s?|pode aplicar|trocar? (o |de )?bicos?|troque|substitua|substituir a ponta|autorizad[oa]|seguro para aplicar|recomendad[oa])\b/i;
/** "recomend..." e "autoriz..." só podem aparecer negados ("não recomenda", "não autoriza", "não é autorização"). */
const SEM_NEGACAO = /(?<!não\s(é\s)?)\b(recomend|autoriz)/i;

describe('linguagem: sem palavras de autorização ou recomendação', () => {
  it('em todas as abas renderizadas (incluindo estados de erro e vazio)', async () => {
    const { user } = renderApp();
    const conferir = () => {
      const t = document.body.textContent ?? '';
      expect(t).not.toMatch(PROIBIDAS);
      expect(t).not.toMatch(SEM_NEGACAO);
    };
    for (const a of ABAS) {
      await user.click(screen.getByRole('tab', { name: a.rotulo }));
      conferir();
    }
    await user.click(screen.getByRole('button', { name: 'Limpar dados' }));
    await user.click(screen.getByRole('button', { name: 'Sim, limpar dados' }));
    for (const a of ABAS) {
      await user.click(screen.getByRole('tab', { name: a.rotulo }));
      conferir();
    }
  });

  it('no código-fonte da UI', () => {
    const raiz = join(__dirname, '..');
    const arq = (d: string): string[] =>
      readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? (n === 'test' ? [] : arq(join(d, n))) : /\.(tsx?|css)$/.test(n) ? [join(d, n)] : []));
    for (const p of arq(raiz)) {
      const t = readFileSync(p, 'utf8');
      expect(t, p).not.toMatch(PROIBIDAS);
      expect(t, p).not.toMatch(SEM_NEGACAO);
    }
  });
});

describe('acessibilidade (axe-core no DOM; contraste medido à parte no navegador)', () => {
  it.each(ABAS.map((a) => a.rotulo))('aba %s sem violações', async (rotulo) => {
    const { user, container } = renderApp();
    await user.click(screen.getByRole('tab', { name: rotulo }));
    let r: axe.AxeResults | undefined;
    await act(async () => {
      r = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    });
    expect(r!.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });

  it('todo input/select tem rótulo associado', async () => {
    const { user } = renderApp();
    for (const a of ABAS) {
      await user.click(screen.getByRole('tab', { name: a.rotulo }));
      for (const el of document.querySelectorAll('input, select')) {
        const id = el.getAttribute('id');
        const rotulado = (id && document.querySelector(`label[for="${id}"]`)) || el.closest('label');
        expect(rotulado, el.outerHTML).toBeTruthy();
      }
    }
  });
});
