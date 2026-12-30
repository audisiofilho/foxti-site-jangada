// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { instantAt } from './calendar';
import { openOrder, type Order, type Payment, type Ticket } from './order';

export const EVENT_DAY = '2027-04-17';
export const MONDAY_NOON = instantAt('2027-01-04', 12);

export function ticket(changes: Partial<Ticket> = {}): Ticket {
  return {
    id: 'T1',
    holder: 'Marina Duarte',
    sectorId: 'pista',
    lotName: '1º lote',
    kind: 'full',
    price: 6000,
    discount: 0,
    version: 1,
    usedAt: null,
    ...changes,
  };
}

export function payment(changes: Partial<Payment> = {}): Payment {
  return {
    method: 'pix',
    chargeId: 'C1',
    installments: 1,
    interest: 0,
    declineReason: null,
    payCode: null,
    dueOn: null,
    ...changes,
  };
}

export function order(changes: Partial<Order> = {}, now = MONDAY_NOON): Order {
  const draft = {
    code: 'ABC234',
    buyer: { name: 'Marina Duarte', email: 'marina@exemplo.com' },
    tickets: [ticket()],
    couponCode: null,
  };
  return { ...openOrder(draft, now), ...changes };
}

export function paidOrder(changes: Partial<Order> = {}): Order {
  return order({ status: 'paid', paidAt: MONDAY_NOON, payment: payment(), ...changes });
}
