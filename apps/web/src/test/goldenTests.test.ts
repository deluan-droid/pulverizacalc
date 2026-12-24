import { describe, expect, it } from 'vitest';
import { runGoldenTests } from '../utils/goldenTests';

describe('casos dourados em tempo de execução (os mesmos mostrados no app)', () => {
  for (const lang of ['pt', 'en'] as const) {
    it(`25 de 25 passam em ${lang}`, () => {
      const r = runGoldenTests(lang);
      const falhas = r.filter((x) => !x.passed).map((x) => `${x.id}: esperado ${x.expected} / obtido ${x.actual}`);
      expect(falhas).toEqual([]);
      expect(r).toHaveLength(25);
    });
  }
});
