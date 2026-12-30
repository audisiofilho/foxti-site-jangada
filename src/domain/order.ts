// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { DAY, endOfDay, MINUTE, type CalendarDay, type Instant } from './calendar';
import { boletoSchedule, feeFor, isMethodAvailable, type MethodId } from './payment-methods';
import { installmentOptions } from './installments';
import type { SectorId } from './lots';
import { sum, type Cents } from './money';
import type { PricedTicket, TicketKind } from './quote';
import { RuleError } from './rule-error';

export const HOLD_TIME = 30 * MINUTE;
export const REVIEW_TIME = DAY;

export type OrderStatus = 'awaiting' | 'in-review' | 'paid' | 'declined' | 'expired' | 'refunded';

const NEXT_STATUS: Record<OrderStatus, readonly OrderStatus[]> = {
  awaiting: ['awaiting', 'in-review', 'paid', 'declined', 'expired'],
  'in-review': ['paid', 'declined'],
  declined: ['awaiting', 'expired'],
  expired: ['awaiting'],
  paid: ['refunded'],
  refunded: [],
};

export type DeclineReason = 'no-limit' | 'denied-in-app' | 'risk';

export interface Ticket {
  id: string;
  holder: string;
  sectorId: SectorId;
  lotName: string;
  kind: TicketKind;
  price: Cents;
  discount: Cents;
  /** Sobe a cada troca de titular. Só o QR Code da versão atual entra. */
  version: number;
  usedAt: Instant | null;
}

export interface Payment {
  method: MethodId;
  chargeId: string;
  installments: number;
  interest: Cents;
  declineReason: DeclineReason | null;
  /** O que a pessoa copia para pagar: o código do Pix ou a linha do boleto. */
  payCode: string | null;
  dueOn: CalendarDay | null;
}

export interface Buyer {
  name: string;
  email: string;
}

export interface Order {
  code: string;
  createdAt: Instant;
  status: OrderStatus;
  /** Até quando os lugares ficam guardados enquanto o pagamento não sai. */
  holdUntil: Instant;
  buyer: Buyer;
  tickets: Ticket[];
  couponCode: string | null;
  payment: Payment | null;
  paidAt: Instant | null;
  refundedAt: Instant | null;
  /** Convite da produção: não passa por pagamento. */
  courtesy: boolean;
}

export interface NewOrder {
  code: string;
  buyer: Buyer;
  tickets: Ticket[];
  couponCode: string | null;
}

/** O que o provedor de pagamento avisa sobre uma cobrança. */
export type ChargeOutcome =
  { status: 'paid' } | { status: 'in-review' } | { status: 'declined'; reason: DeclineReason };

export function moveTo(order: Order, status: OrderStatus): Order {
  if (!NEXT_STATUS[order.status].includes(status)) throw new RuleError('invalid-transition');
  return { ...order, status };
}

export function openOrder(draft: NewOrder, now: Instant): Order {
  return {
    ...draft,
    createdAt: now,
    status: 'awaiting',
    holdUntil: now + HOLD_TIME,
    payment: null,
    paidAt: null,
    refundedAt: null,
    courtesy: false,
  };
}

export function toTicket(priced: PricedTicket, id: string, holder: string): Ticket {
  return { ...priced, id, holder, version: 1, usedAt: null };
}

/** Preço dos ingressos, já com o desconto e sem os juros do parcelado. */
export function totalOf(order: Order): Cents {
  return sum(order.tickets.map((ticket) => ticket.price - ticket.discount));
}

/** O que sai do bolso de quem compra. */
export function chargedTotal(order: Order): Cents {
  return totalOf(order) + (order.payment?.interest ?? 0);
}

export function feeOf(order: Order): Cents {
  if (!order.payment) return 0;
  return feeFor(order.payment.method, totalOf(order), order.payment.installments);
}

export function netOf(order: Order): Cents {
  return totalOf(order) - feeOf(order);
}

const WAITING_FOR_MONEY: readonly OrderStatus[] = ['awaiting', 'in-review', 'declined'];

export function holdsPlaces(order: Order, now: Instant): boolean {
  if (order.status === 'paid') return true;
  return WAITING_FOR_MONEY.includes(order.status) && now <= order.holdUntil;
}

export interface PaymentChoice {
  method: MethodId;
  installments: number;
}

/** Confere a escolha contra as regras. No ar, esta mesma conta se repete no servidor. */
export function planPayment(
  order: Order,
  { method, installments }: PaymentChoice,
  now: Instant,
  eventDay: CalendarDay,
): Pick<Payment, 'method' | 'installments' | 'interest' | 'dueOn'> {
  if (order.status === 'in-review') throw new RuleError('payment-in-review');
  if (order.status !== 'awaiting' && order.status !== 'declined') {
    throw new RuleError('invalid-transition');
  }
  if (now > order.holdUntil) throw new RuleError('hold-expired');
  if (!isMethodAvailable(method, now, eventDay)) throw new RuleError('method-unavailable');
  const option = installmentOptions(totalOf(order)).find(({ count }) => count === installments);
  if (!option || (method !== 'credit' && installments !== 1)) {
    throw new RuleError('installments-unavailable');
  }
  return {
    method,
    installments,
    interest: option.interest,
    dueOn: method === 'boleto' ? boletoSchedule(now).dueOn : null,
  };
}

/** Trocar o boleto por outro meio devolve a reserva ao prazo curto. */
function holdFor(order: Order, method: MethodId, now: Instant): Instant {
  if (method === 'boleto') return endOfDay(boletoSchedule(now).clearedBy);
  return order.payment?.method === 'boleto' ? now + HOLD_TIME : order.holdUntil;
}

export function startPayment(order: Order, payment: Payment, now: Instant): Order {
  return { ...moveTo(order, 'awaiting'), payment, holdUntil: holdFor(order, payment.method, now) };
}

/**
 * Aplica o aviso do provedor. Aviso repetido ou de cobrança trocada não muda nada,
 * porque o provedor pode mandar o mesmo aviso mais de uma vez.
 */
export function applyOutcome(
  order: Order,
  chargeId: string,
  outcome: ChargeOutcome,
  now: Instant,
): Order {
  const { payment } = order;
  const isOpen = order.status === 'awaiting' || order.status === 'in-review';
  if (payment?.chargeId !== chargeId || !isOpen) return order;
  switch (outcome.status) {
    case 'paid':
      return { ...moveTo(order, 'paid'), paidAt: now };
    case 'in-review':
      return order.status === 'in-review'
        ? order
        : { ...moveTo(order, 'in-review'), holdUntil: now + REVIEW_TIME };
    case 'declined':
      return {
        ...moveTo(order, 'declined'),
        holdUntil: Math.max(order.holdUntil, now + HOLD_TIME),
        payment: { ...payment, declineReason: outcome.reason },
      };
  }
}

export function expireIfDue(order: Order, now: Instant): Order {
  const canExpire = order.status === 'awaiting' || order.status === 'declined';
  return canExpire && now > order.holdUntil ? moveTo(order, 'expired') : order;
}

/** Retoma uma reserva vencida com os preços de agora, sem pedir os dados de novo. */
export function reopenOrder(order: Order, tickets: Ticket[], now: Instant): Order {
  return { ...moveTo(order, 'awaiting'), tickets, payment: null, holdUntil: now + HOLD_TIME };
}
