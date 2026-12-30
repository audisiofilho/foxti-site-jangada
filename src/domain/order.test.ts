// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { DAY, endOfDay, HOUR, instantAt, MINUTE } from './calendar';
import {
  applyOutcome,
  chargedTotal,
  expireIfDue,
  feeOf,
  HOLD_TIME,
  holdsPlaces,
  moveTo,
  netOf,
  planPayment,
  reopenOrder,
  startPayment,
  totalOf,
  type OrderStatus,
} from './order';
import { EVENT_DAY, MONDAY_NOON as NOW, order, paidOrder, payment, ticket } from './order.fixture';
import { refundOrder, refundWindow } from './refund';
import { judgeTicket, transferTicket } from './ticket';

const START = instantAt(EVENT_DAY, 17);
const END = instantAt(EVENT_DAY, 26);

describe('estados da compra', () => {
  const ALLOWED: [OrderStatus, OrderStatus][] = [
    ['awaiting', 'awaiting'],
    ['awaiting', 'in-review'],
    ['awaiting', 'paid'],
    ['awaiting', 'declined'],
    ['awaiting', 'expired'],
    ['in-review', 'paid'],
    ['in-review', 'declined'],
    ['declined', 'awaiting'],
    ['declined', 'expired'],
    ['expired', 'awaiting'],
    ['paid', 'refunded'],
  ];
  const ALL: OrderStatus[] = ['awaiting', 'in-review', 'paid', 'declined', 'expired', 'refunded'];

  it('só anda pelos caminhos previstos', () => {
    const reachable = ALL.flatMap((from) =>
      ALL.filter((to) => {
        try {
          return moveTo(order({ status: from }), to).status === to;
        } catch {
          return false;
        }
      }).map((to) => [from, to]),
    );
    expect(reachable).toEqual(expect.arrayContaining(ALLOWED));
    expect(reachable).toHaveLength(ALLOWED.length);
  });

  it('confirma o pagamento e guarda quando foi', () => {
    const waiting = startPayment(order(), payment(), NOW);
    const paid = applyOutcome(waiting, 'C1', { status: 'paid' }, NOW + MINUTE);
    expect([paid.status, paid.paidAt]).toEqual(['paid', NOW + MINUTE]);
  });

  it('ignora aviso repetido e aviso de cobrança que foi trocada', () => {
    const waiting = startPayment(order(), payment({ chargeId: 'C2' }), NOW);
    expect(applyOutcome(waiting, 'C1', { status: 'paid' }, NOW)).toBe(waiting);
    const paid = applyOutcome(waiting, 'C2', { status: 'paid' }, NOW);
    expect(applyOutcome(paid, 'C2', { status: 'paid' }, NOW + DAY)).toBe(paid);
  });
});

describe('reserva dos lugares', () => {
  it('dura 30 minutos e vence no minuto seguinte', () => {
    const waiting = order();
    expect(holdsPlaces(waiting, NOW + HOLD_TIME)).toBe(true);
    expect(expireIfDue(waiting, NOW + HOLD_TIME).status).toBe('awaiting');
    expect(holdsPlaces(waiting, NOW + HOLD_TIME + 1)).toBe(false);
    expect(expireIfDue(waiting, NOW + HOLD_TIME + 1).status).toBe('expired');
  });

  it('com boleto, vai até o fim do prazo de compensação', () => {
    const waiting = startPayment(order(), payment({ method: 'boleto' }), NOW);
    expect(waiting.holdUntil).toBe(endOfDay('2027-01-11'));
  });

  it('volta aos 30 minutos quando o boleto é trocado por Pix', () => {
    const later = NOW + 5 * HOUR;
    const boleto = startPayment(order(), payment({ method: 'boleto' }), NOW);
    expect(startPayment(boleto, payment(), later).holdUntil).toBe(later + HOLD_TIME);
  });

  it('recusa não derruba a reserva: sempre sobram 30 minutos para trocar', () => {
    const almostOver = NOW + 29 * MINUTE;
    const waiting = startPayment(order(), payment({ method: 'credit' }), NOW);
    const declined = applyOutcome(
      waiting,
      'C1',
      { status: 'declined', reason: 'no-limit' },
      almostOver,
    );
    expect(declined.status).toBe('declined');
    expect(declined.payment?.declineReason).toBe('no-limit');
    expect(declined.holdUntil).toBe(almostOver + HOLD_TIME);
  });

  it('em análise, espera até um dia sem vencer', () => {
    const waiting = startPayment(order(), payment({ method: 'credit' }), NOW);
    const review = applyOutcome(waiting, 'C1', { status: 'in-review' }, NOW);
    expect(review.holdUntil).toBe(NOW + DAY);
    expect(expireIfDue(review, NOW + 2 * DAY).status).toBe('in-review');
  });

  it('reserva vencida volta com preço de agora e os mesmos dados', () => {
    const expired = expireIfDue(order(), NOW + HOUR);
    const reopened = reopenOrder(expired, [ticket({ price: 7500 })], NOW + HOUR);
    expect(reopened).toMatchObject({ status: 'awaiting', payment: null, buyer: expired.buyer });
    expect(totalOf(reopened)).toBe(7500);
  });
});

describe('plano de pagamento', () => {
  const plan = (method: 'credit' | 'pix' | 'boleto', installments: number, now = NOW) =>
    planPayment(order({}, now), { method, installments }, now, EVENT_DAY);

  it('traz os juros do parcelado e o vencimento do boleto', () => {
    expect(plan('credit', 12)).toMatchObject({ interest: 804, dueOn: null });
    expect(plan('boleto', 1)).toMatchObject({ interest: 0, dueOn: '2027-01-07' });
  });

  it('recusa Pix parcelado, parcela que não existe e boleto em cima da hora', () => {
    expect(() => plan('pix', 2)).toThrow('installments-unavailable');
    expect(() => plan('credit', 13)).toThrow('installments-unavailable');
    expect(() => plan('boleto', 1, instantAt('2027-04-14', 9))).toThrow('method-unavailable');
  });

  it('não cobra de novo enquanto o cartão está em análise nem depois de pago', () => {
    const choice = { method: 'pix', installments: 1 } as const;
    expect(() => planPayment(order({ status: 'in-review' }), choice, NOW, EVENT_DAY)).toThrow(
      'payment-in-review',
    );
    expect(() => planPayment(paidOrder(), choice, NOW, EVENT_DAY)).toThrow('invalid-transition');
  });

  it('não cobra com a reserva vencida', () => {
    const choice = { method: 'pix', installments: 1 } as const;
    expect(() => planPayment(order(), choice, NOW + HOUR, EVENT_DAY)).toThrow('hold-expired');
  });
});

describe('valores da compra', () => {
  it('quem compra paga os juros; a produção recebe o preço menos a taxa', () => {
    const sale = paidOrder({
      tickets: [ticket({ price: 6000, discount: 600 }), ticket({ id: 'T2', price: 3000 })],
      payment: payment({ method: 'credit', installments: 12, interest: 1128 }),
    });
    expect(totalOf(sale)).toBe(8400);
    expect(chargedTotal(sale)).toBe(9528);
    expect(feeOf(sale)).toBe(453);
    expect(netOf(sale)).toBe(7947);
  });
});

describe('desistir em até 7 dias', () => {
  it('vale até o fim do sétimo dia depois do pagamento', () => {
    const lastMinute = endOfDay('2027-01-11');
    expect(refundWindow(paidOrder(), lastMinute, START)).toEqual({
      allowed: true,
      until: lastMinute,
    });
    expect(refundWindow(paidOrder(), lastMinute + 1, START)).toEqual({
      allowed: false,
      reason: 'too-late',
    });
  });

  it('não vale para ingresso usado, cortesia, compra sem pagar ou show começado', () => {
    const reasonOf = (sale: ReturnType<typeof order>, now = NOW) => {
      const window = refundWindow(sale, now, START);
      return window.allowed ? null : window.reason;
    };
    expect(reasonOf(paidOrder({ tickets: [ticket({ usedAt: NOW })] }))).toBe('used');
    expect(reasonOf(paidOrder({ courtesy: true }))).toBe('courtesy');
    expect(reasonOf(order())).toBe('not-paid');
    expect(reasonOf(paidOrder({ paidAt: START - HOUR }), START)).toBe('event-started');
  });

  it('devolve e cancela os ingressos', () => {
    const refunded = refundOrder(paidOrder(), NOW + DAY, START);
    expect(refunded).toMatchObject({ status: 'refunded', refundedAt: NOW + DAY });
    expect(holdsPlaces(refunded, NOW + DAY)).toBe(false);
    expect(() => refundOrder(refunded, NOW + DAY, START)).toThrow('refund-unavailable');
  });
});

describe('ingresso na portaria', () => {
  const verdictOf = (sale: ReturnType<typeof order>, version = 1) =>
    judgeTicket([sale], { ticketId: 'T1', version }).kind;

  it('dá a resposta certa para cada caso', () => {
    expect(verdictOf(paidOrder())).toBe('admitted');
    expect(verdictOf(paidOrder({ tickets: [ticket({ usedAt: NOW })] }))).toBe('repeated');
    expect(verdictOf(paidOrder({ status: 'refunded' }))).toBe('canceled');
    expect(verdictOf(order())).toBe('unpaid');
    expect(judgeTicket([paidOrder()], { ticketId: 'T9', version: 1 }).kind).toBe('fake');
    expect(judgeTicket([paidOrder()], null).kind).toBe('fake');
  });

  it('depois de passar o ingresso, só o QR Code novo entra', () => {
    const passed = transferTicket(paidOrder(), 'T1', 'Caio Lima', NOW, END);
    expect(passed.tickets[0]).toMatchObject({ holder: 'Caio Lima', version: 2 });
    expect(verdictOf(passed, 1)).toBe('replaced');
    expect(verdictOf(passed, 2)).toBe('admitted');
  });

  it('não passa ingresso usado, sem pagamento ou depois do show', () => {
    const used = paidOrder({ tickets: [ticket({ usedAt: NOW })] });
    expect(() => transferTicket(used, 'T1', 'Caio', NOW, END)).toThrow('transfer-unavailable');
    expect(() => transferTicket(order(), 'T1', 'Caio', NOW, END)).toThrow('transfer-unavailable');
    expect(() => transferTicket(paidOrder(), 'T1', 'Caio', END, END)).toThrow(
      'transfer-unavailable',
    );
  });
});
