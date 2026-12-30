// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { instantAt, MINUTE } from './calendar';
import { sum } from './money';
import { MONDAY_NOON as NOW, order, paidOrder, payment, ticket } from './order.fixture';
import {
  couponUses,
  dailySales,
  gateCount,
  occupancyOf,
  payoutPlan,
  payouts,
  pendingBoletos,
  refundedTotal,
  salesByMethod,
  salesTotals,
} from './report';

const boleto = payment({ method: 'boleto', dueOn: '2027-01-07' });
const orders = [
  paidOrder({ tickets: [ticket(), ticket({ id: 'T2', kind: 'half', price: 3000 })] }),
  paidOrder({
    tickets: [ticket({ price: 12_000, sectorId: 'mar', usedAt: NOW })],
    payment: payment({ method: 'credit', installments: 3 }),
    couponCode: 'FORRO20',
  }),
  paidOrder({ payment: boleto, paidAt: instantAt('2027-01-02', 10) }),
  paidOrder({ courtesy: true, payment: null, tickets: [ticket({ price: 0 })] }),
  paidOrder({ status: 'refunded', refundedAt: NOW, couponCode: 'FORRO20' }),
  order({ payment: boleto }),
  order({ couponCode: 'FORRO20' }),
];

describe('relatório de vendas', () => {
  it('soma só o que foi pago: cortesia, devolução e reserva ficam fora', () => {
    // Taxas: Pix 0,99% de 90 = 0,89; crédito em 3 vezes 4,69% de 120 = 5,63; boleto 3,49.
    expect(salesTotals(orders)).toEqual({
      orders: 3,
      tickets: 4,
      gross: 27_000,
      fee: 1001,
      net: 25_999,
    });
    expect(refundedTotal(orders)).toBe(6000);
  });

  it('por meio de pagamento, as partes somam o total', () => {
    const byMethod = salesByMethod(orders);
    const totals = salesTotals(orders);
    expect(byMethod[0]).toMatchObject({ method: 'credit', gross: 12_000, fee: 563, net: 11_437 });
    expect(sum(byMethod.map(({ gross }) => gross))).toBe(totals.gross);
    expect(sum(byMethod.map(({ fee }) => fee))).toBe(totals.fee);
    expect(sum(byMethod.map(({ net }) => net))).toBe(totals.net);
  });

  it('diz o que cai em cada dia, e a soma é o líquido', () => {
    const schedule = payouts(orders);
    expect(schedule).toEqual([
      { day: '2027-01-04', net: 8911 + 5651, orders: 2 },
      { day: '2027-02-03', net: 11_437, orders: 1 },
    ]);
    expect(sum(schedule.map(({ net }) => net))).toBe(salesTotals(orders).net);
  });

  it('separa o que já caiu do que vem por semana', () => {
    const plan = payoutPlan(orders, NOW);
    expect(plan.received).toBe(8911 + 5651);
    expect(plan.weeks).toEqual([{ from: '2027-02-01', to: '2027-02-05', net: 11_437, orders: 1 }]);
    expect(plan.received + plan.upcoming).toBe(salesTotals(orders).net);
  });

  it('mostra dia sem venda com zero', () => {
    expect(dailySales(orders, NOW, 3).map(({ gross }) => gross)).toEqual([6000, 0, 21_000]);
  });

  it('lista os boletos que ainda não foram pagos', () => {
    expect(pendingBoletos(orders)).toHaveLength(1);
  });
});

describe('ocupação e portaria', () => {
  it('conta pagos, cortesias e reservas em pé, e larga a reserva vencida', () => {
    expect(occupancyOf(orders, NOW).pista).toEqual({ taken: 6, halves: 1 });
    expect(occupancyOf(orders, NOW + 31 * MINUTE).pista.taken).toBe(4);
  });

  it('devolve o uso do cupom quando a compra é devolvida ou vence', () => {
    expect(couponUses(orders, 'FORRO20', NOW)).toBe(2);
    expect(couponUses(orders, 'FORRO20', NOW + 31 * MINUTE)).toBe(1);
  });

  it('conta quem entrou contra quem é esperado', () => {
    expect(gateCount(orders)).toEqual({ inside: 1, expected: 5 });
  });
});
