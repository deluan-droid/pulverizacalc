import { tireNominalWidth_m } from 'pulverizacalc-core';
import { describe, expect, it } from 'vitest';
import { colunas } from '../components/Divisoria';
import { CENAS } from '../components/croqui/MiniaturaCampo';
import { AJUDA_CAMPOS } from '../data/ajudaCampos';
import { PNEUS_DIAGONAIS, PNEUS_RADIAIS } from '../data/pneus';
import { mergeInputsWithDefaults } from '../persistencia/normalizar';
import { segueOutro } from '../utils/formatting';
import { ROTULO_CAMPO } from '../utils/rotulos';

const SEM_DESENHO: string[] = [];
const TODAS = [...PNEUS_RADIAIS, ...PNEUS_DIAGONAIS];

describe('lista de pneus', () => {
  it('não repete medida e toda medida dá largura dentro da faixa do campo', () => {
    expect(new Set(TODAS).size).toBe(TODAS.length);
    for (const m of TODAS) {
      const l = tireNominalWidth_m(m);
      expect(l, m).not.toBeNull();
      expect(l!, m).toBeGreaterThanOrEqual(0.1);
      expect(l!, m).toBeLessThanOrEqual(1.2);
    }
  });
  it('dado salvo antes do eixo dianteiro fica em branco, sem herdar o exemplo', () => {
    const r = mergeInputsWithDefaults({ trackWidth: '2,80', sprayerEquipment: 'mountedTractor' }, 'pt', 'pt');
    expect([r.frontTrackWidth, r.frontTireSpec, r.frontTireWidth]).toEqual(['', '', '']);
  });
});

describe('divisória', () => {
  it('largura escolhida, padrão da tela e lado escondido', () => {
    expect(colunas({ pct: 60, oculto: null }, 42)).toBe('minmax(0, 60fr) 20px minmax(0, 40fr)');
    expect(colunas({ pct: null, oculto: null }, 50)).toBe('minmax(0, 50fr) 20px minmax(0, 50fr)');
    expect(colunas({ pct: 60, oculto: 'esq' }, 42)).toBe('20px minmax(0, 1fr)');
    expect(colunas({ pct: 60, oculto: 'dir' }, 42)).toBe('minmax(0, 1fr) 20px');
  });
});

describe('miniaturas do "i"', () => {
  it('toda miniatura é de um campo que existe', () => {
    for (const id of Object.keys(CENAS)) expect(AJUDA_CAMPOS[id], id).toBeDefined();
  });
  it('todo campo numérico tem miniatura, menos os que não têm o que desenhar', () => {
    const sem = Object.keys(ROTULO_CAMPO).filter((k) => !CENAS[k]);
    expect(sem.sort()).toEqual(SEM_DESENHO);
  });
});

describe('campo que acompanha outro', () => {
  it('segue vazio ou igual; para de seguir quando foi digitado diferente', () => {
    expect(segueOutro('', '150', 'pt')).toBe(true);
    expect(segueOutro('150,0', '150', 'pt')).toBe(true);
    expect(segueOutro('120', '150', 'pt')).toBe(false);
  });
});
