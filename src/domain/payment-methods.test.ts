// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { instantAt } from './calendar';
import {
  boletoSchedule,
  feeFor,
  isMethodAvailable,
  METHOD_IDS,
  payoutDay,
} from './payment-methods';

describe('taxa do meio de pagamento', () => {
  it.each([
    ['pix', 1, 119],
    ['debit', 1, 239],
    ['boleto', 1, 349],
    ['googlePay', 1, 479],
    ['applePay', 1, 479],
    ['credit', 1, 479],
    ['credit', 2, 563],
    ['credit', 6, 563],
    ['credit', 7, 647],
    ['credit', 12, 647],
  ] as const)('em R$ 120,00 com %s em %i vez(es), cobra %i centavos', (method, times, fee) => {
    expect(feeFor(method, 12_000, times)).toBe(fee);
  });

  it('nunca passa do valor da compra', () => {
    expect(feeFor('boleto', 200)).toBe(200);
  });
});

describe('dia em que o dinheiro cai', () => {
  it('Pix cai no mesmo dia, até no sábado', () => {
    expect(payoutDay('pix', '2027-01-09')).toBe('2027-01-09');
  });

  it('débito e boleto caem no dia útil seguinte', () => {
    expect(payoutDay('debit', '2027-01-08')).toBe('2027-01-11');
    expect(payoutDay('boleto', '2027-02-05')).toBe('2027-02-10');
  });

  it('crédito cai em 30 dias, empurrado para dia útil', () => {
    expect(payoutDay('credit', '2027-01-04')).toBe('2027-02-03');
    // 30 dias depois é terça de Carnaval.
    expect(payoutDay('googlePay', '2027-01-10')).toBe('2027-02-10');
  });
});

describe('boleto', () => {
  it('vence em 3 dias úteis e compensa em até mais 2', () => {
    expect(boletoSchedule(instantAt('2027-01-04', 10))).toEqual({
      dueOn: '2027-01-07',
      clearedBy: '2027-01-11',
    });
  });

  it('conta o dia de Fortaleza, não o de Londres', () => {
    // 22h de segunda em Fortaleza já é terça em Londres.
    expect(boletoSchedule(instantAt('2027-01-04', 22)).dueOn).toBe('2027-01-07');
  });

  it('some quando não dá tempo de compensar antes do show', () => {
    const eventDay = '2027-04-17';
    // Sexta, 9: vence na quarta, 14, e compensa até sexta, 16, véspera do show.
    expect(isMethodAvailable('boleto', instantAt('2027-04-09', 12), eventDay)).toBe(true);
    expect(isMethodAvailable('boleto', instantAt('2027-04-12', 12), eventDay)).toBe(false);
  });

  it('é o único meio que some perto do show', () => {
    const available = METHOD_IDS.filter((method) =>
      isMethodAvailable(method, instantAt('2027-04-17', 12), '2027-04-17'),
    );
    expect(available).toEqual(['pix', 'credit', 'debit', 'googlePay', 'applePay']);
  });
});
