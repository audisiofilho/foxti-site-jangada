// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { code128Values, code128Widths } from './code128';

describe('código de barras', () => {
  it('fecha com o dígito de conferência certo', () => {
    // Conta feita à mão: 104 + 1 × 33 (A) + 2 × 34 (B) = 205, que deixa resto 102 por 103.
    expect(code128Values('AB')).toEqual([104, 33, 34, 102, 106]);
  });

  it('dá 11 módulos por letra e 13 no fim', () => {
    const total = code128Widths('SEM VALOR').reduce((sum, width) => sum + width, 0);
    expect(total).toBe(11 * 11 + 13);
  });

  it('recusa acento', () => {
    expect(() => code128Values('JANGADÃO')).toThrow();
  });
});
