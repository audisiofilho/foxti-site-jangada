// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { INSTALLMENT_POLICY, installmentOptions } from './installments';

const optionOf = (amount: number, count: number) =>
  installmentOptions(amount).find((option) => option.count === count);

/** Saldo devedor mês a mês, sem usar a fórmula da parcela: tem que terminar perto de zero. */
function balanceAfterPaying(amount: number, each: number, count: number): number {
  let balance = amount;
  for (let month = 0; month < count; month += 1) {
    balance = balance * (1 + INSTALLMENT_POLICY.monthlyRate) - each;
  }
  return balance;
}

describe('parcelas do cartão', () => {
  it('oferece de 1 a 12 vezes', () => {
    expect(installmentOptions(12_000).map((option) => option.count)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);
  });

  it('não cobra juros até 3 vezes e cobra a partir de 4', () => {
    expect([1, 2, 3].map((count) => optionOf(12_000, count)?.interest)).toEqual([0, 0, 0]);
    expect(optionOf(12_000, 4)?.interest).toBeGreaterThan(0);
  });

  it('sem juros, põe o centavo que sobra na primeira parcela', () => {
    expect(optionOf(10_000, 3)).toEqual({
      count: 3,
      first: 3334,
      each: 3333,
      total: 10_000,
      interest: 0,
    });
  });

  it('calcula R$ 60,00 em 12 vezes de R$ 5,67, com R$ 8,04 de juros', () => {
    expect(optionOf(6000, 12)).toEqual({
      count: 12,
      first: 567,
      each: 567,
      total: 6804,
      interest: 804,
    });
  });

  it.each([3000, 6000, 7500, 10_800, 23_999, 90_000])(
    'com %i centavos, toda linha fecha: parcelas somam o total, e o total menos os juros é o preço',
    (amount) => {
      for (const option of installmentOptions(amount)) {
        expect(option.first + option.each * (option.count - 1)).toBe(option.total);
        expect(option.total - option.interest).toBe(amount);
        if (option.interest > 0) {
          // Meio centavo de arredondamento por mês, no máximo, corrigido pelos juros.
          expect(
            Math.abs(balanceAfterPaying(amount, option.each, option.count)),
          ).toBeLessThanOrEqual(option.count * 0.6);
        }
      }
    },
  );

  it('para de oferecer quando a parcela ficaria menor que R$ 5,00', () => {
    expect(installmentOptions(3000).at(-1)?.count).toBe(6);
    expect(installmentOptions(400)).toHaveLength(1);
  });
});
