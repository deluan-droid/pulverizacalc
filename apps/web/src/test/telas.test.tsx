/** Fluxo feliz de cada tela com os valores dourados, digitando como o usuário. */
import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp, semLixoNumerico } from './util';

beforeEach(() => localStorage.clear());

const valor = (testid: string) => screen.getByTestId(testid).textContent ?? '';
async function digitar(user: ReturnType<typeof renderApp>['user'], rotulo: RegExp | string, texto: string) {
  const campo = screen.getByLabelText(rotulo);
  await user.clear(campo);
  if (texto) await user.type(campo, texto);
}

describe('Calibração', () => {
  it('exemplo inicial: q 1,500; Q 150,0; 12,00 km/h; 24 m; autonomia 13,33 ha / 59,5 min', () => {
    renderApp();
    expect(valor('res-q-req')).toContain('1,500');
    expect(valor('res-q-cal')).toContain('150,0');
    expect(valor('res-vel-crono')).toContain('12,00');
    expect(valor('res-largura')).toContain('24,00');
    expect(valor('res-vazao-barra')).toContain('72,0');
    expect(valor('res-aut-ha')).toContain('13,33');
    expect(valor('res-aut-min')).toContain('59,5');
    semLixoNumerico();
  });

  it.each([
    ['150', '12', '0,50', '1,500'],
    ['100', '18', '0,50', '1,500'],
    ['200', '6', '0,35', '0,700'],
  ])('digitando Q%s V%s E%s → q %s', async (q, v, e, esperado) => {
    const { user } = renderApp();
    await digitar(user, /Volume de calda alvo/, q);
    await digitar(user, /Velocidade de trabalho/, v);
    await digitar(user, /Espaçamento entre bicos/, e);
    expect(valor('res-q-req')).toContain(esperado);
  });

  it('q 1,04 a 8 km/h → Q calibrado 156,0 (+4,0%), com vírgula ou ponto', async () => {
    const { user } = renderApp();
    await digitar(user, /Velocidade de trabalho/, '8');
    await digitar(user, /Vazão medida por ponta/, '1,04');
    expect(valor('res-q-cal')).toContain('156,0');
    expect(valor('res-desvio')).toContain('+4,0%');
    await digitar(user, /Vazão medida por ponta/, '1.04');
    expect(valor('res-q-cal')).toContain('156,0');
  });

  it('cronômetro: botão leva a velocidade medida para o campo da calibração', async () => {
    const { user } = renderApp();
    await digitar(user, 'Tempo da passada 1', '15,6');
    expect(valor('res-vel-crono')).toContain('11,54');
    await user.click(screen.getByRole('button', { name: 'Usar esta velocidade na calibração' }));
    expect(screen.getByLabelText(/Velocidade de trabalho/)).toHaveValue('11,54');
  });
});

describe('Bicos e pressão', () => {
  it('coleta 750/780/690 mL em 30 s → média 1,48 e CV 6,19%; P2 4,69 bar com aviso ±20%', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Bicos e pressão' }));
    expect(valor('res-media')).toContain('1,48');
    expect(valor('res-cv')).toContain('6,19%');
    expect(valor('res-p2')).toContain('4,69');
    expect(screen.getAllByText(/mais que ±20%/).length).toBeGreaterThan(0);
    expect(valor('res-iso')).toContain('04');
    semLixoNumerico();
  });

  it('ponta entupida (0 mL) é excluída: média 1,51', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Bicos e pressão' }));
    await digitar(user, 'Volume coletado na ponta 2', '760');
    await digitar(user, 'Volume coletado na ponta 3', '0');
    await digitar(user, 'Volume coletado na ponta 1', '750');
    expect(valor('res-media')).toContain('1,51');
    expect(valor('res-validas')).toContain('2 / 1');
    expect(screen.getByText(/Entupida: excluída/)).toBeInTheDocument();
  });

  it('4 pontas a 1,70 L/min vs nominal 1,50 → desgaste +13,3%', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Bicos e pressão' }));
    await user.click(screen.getByRole('button', { name: 'Adicionar ponta' }));
    for (const i of [1, 2, 3, 4]) await digitar(user, `Volume coletado na ponta ${i}`, '850');
    expect(valor('res-desgaste')).toContain('+13,3%');
  });

  it('nominal de catálogo 1,58 → 2,70 bar', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Bicos e pressão' }));
    await digitar(user, /Vazão atual \(q1\)/, '1,58');
    expect(valor('res-p2')).toContain('2,70');
  });
});

describe('Calda', () => {
  it('100 ha, Q150, 2,5 L/ha, tanque 2000 → 15.000 L, 8 tanques, 33,33 L, água 1.966,67 L, última 1.000 L/16,67 L', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Calda' }));
    expect(valor('res-total-calda')).toContain('15.000');
    expect(valor('res-cargas')).toContain('8');
    expect(valor('res-totais')).toContain('250,00 L');
    const cheio = screen.getByTestId('res-tanque-cheio');
    expect(cheio).toHaveTextContent('33,33 L');
    expect(cheio).toHaveTextContent('1.966,67 L');
    const ultima = screen.getByTestId('res-ultima');
    expect(ultima).toHaveTextContent('1.000,00 L');
    expect(ultima).toHaveTextContent('16,67 L');
    semLixoNumerico();
  });

  it('80 ha (múltiplo exato) → última carga 2.000 L; vários produtos; 150 mL/100 L → 3,00 L', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Calda' }));
    await digitar(user, /Área a aplicar/, '80');
    expect(screen.getByTestId('res-ultima')).toHaveTextContent('Última carga: 2.000,00 L');
    await user.click(screen.getByRole('button', { name: 'Adicionar produto' }));
    const tipos = screen.getAllByLabelText('Tipo de dose');
    await user.selectOptions(tipos[1]!, 'CONCENTRATION_ML_PER_100L');
    await digitar(user, 'Dose de Produto 2', '150');
    expect(screen.getByTestId('res-tanque-cheio')).toHaveTextContent('Produto 2: 3,00 L');
  });
});

describe('Clima', () => {
  it('25 °C / 50% / 0 m → ΔT 7,04; status só "fora/dentro dos limites informados"; aviso da bula visível', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Clima' }));
    expect(valor('res-dt')).toContain('7,04');
    expect(valor('res-status-clima')).toContain('Fora dos limites informados');
    expect(screen.getByText(/A bula e o receituário mandam/)).toBeVisible();
    await digitar(user, /Umidade relativa do ar/, '60');
    expect(valor('res-status-clima')).toContain('Dentro dos limites informados');
    expect(screen.getByText(/não é autorização para aplicar/)).toBeInTheDocument();
  });

  it.each([
    ['25', '50', '1000', '7,3'],
    ['30', '40', '0', '9,8'],
    ['35', '25', '1000', '15,1'],
  ])('T%s UR%s alt%s → ΔT ≈ %s', async (t, ur, alt, dt) => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Clima' }));
    await digitar(user, /Temperatura do ar/, t);
    await digitar(user, /Umidade relativa do ar/, ur);
    await digitar(user, /Altitude do local/, alt);
    expect(valor('res-dt')).toContain(dt);
  });

  it('Stull 32/40 → 9,92 (conferência)', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Clima' }));
    await digitar(user, /Temperatura do ar/, '32');
    await digitar(user, /Umidade relativa do ar/, '40');
    expect(valor('res-dt-stull')).toContain('9,92');
  });

  it('limite da bula mais restritivo governa e é mostrado com a fonte', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Clima' }));
    const tabela = screen.getByRole('table', { name: /mais restritivo/ });
    expect(within(tabela).getByRole('row', { name: /vento máximo/ })).toHaveTextContent('Bula');
  });
});

describe('Cobertura e Simulação', () => {
  it('Q150 d300 → 106,1; Q100 d200 → 238,7', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Cobertura' }));
    expect(valor('res-densidade')).toContain('106,1');
    await user.click(screen.getByLabelText('Informar manualmente'));
    await digitar(user, /Volume de calda \(Q\)/, '100');
    await digitar(user, /Diâmetro de gota/, '200');
    expect(valor('res-densidade')).toContain('238,7');
  });

  it('Ce 13,44; 7,44 h; 7 reabastecimentos de 20 min → 9,77 h; 2 jornadas; autonomia 13,33 ha / 59,5 min', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Simulação' }));
    expect(valor('res-ce')).toContain('13,44');
    expect(valor('res-t-pulv')).toContain('7,44');
    expect(valor('res-cargas-sim')).toContain('8 / 7');
    expect(valor('res-t-total')).toContain('9,77');
    expect(valor('res-t-total')).toContain('9 h 46 min');
    expect(valor('res-jornadas')).toContain('2');
    expect(valor('res-autonomia')).toContain('13,33');
    expect(valor('res-autonomia')).toContain('59,5 min');
    await user.click(screen.getByLabelText('Sim: não somar de novo'));
    expect(valor('res-t-total')).toContain('7,44');
  });

  it('drone reaproveita a capacidade com a largura de faixa', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('tab', { name: 'Simulação' }));
    await user.click(screen.getByLabelText(/Drone/));
    await digitar(user, 'Largura da faixa de aplicação do drone', '7');
    await digitar(user, 'Velocidade de trabalho', '18');
    await digitar(user, 'Eficiência de campo', '60');
    expect(valor('res-ce')).toContain('7,56');
  });
});
