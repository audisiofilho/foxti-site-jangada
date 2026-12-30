// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Instant } from './calendar';
import type { Order, Ticket } from './order';
import { RuleError } from './rule-error';

export function findTicket(
  orders: readonly Order[],
  ticketId: string,
): { order: Order; ticket: Ticket } | null {
  for (const order of orders) {
    const ticket = order.tickets.find(({ id }) => id === ticketId);
    if (ticket) return { order, ticket };
  }
  return null;
}

export function replaceTicket(order: Order, ticket: Ticket): Order {
  return { ...order, tickets: order.tickets.map((old) => (old.id === ticket.id ? ticket : old)) };
}

export function canTransfer(order: Order, ticket: Ticket, now: Instant, end: Instant): boolean {
  return order.status === 'paid' && ticket.usedAt === null && now < end;
}

/** Troca o titular. A versão nova invalida o QR Code que já foi mandado para alguém. */
export function transferTicket(
  order: Order,
  ticketId: string,
  holder: string,
  now: Instant,
  end: Instant,
): Order {
  const ticket = order.tickets.find(({ id }) => id === ticketId);
  if (!ticket || !canTransfer(order, ticket, now, end)) throw new RuleError('transfer-unavailable');
  return replaceTicket(order, { ...ticket, holder, version: ticket.version + 1 });
}

export type GateVerdict =
  | { kind: 'fake' }
  | {
      kind: 'admitted' | 'repeated' | 'canceled' | 'replaced' | 'unpaid';
      order: Order;
      ticket: Ticket;
    };

/** Só chega aqui o código com assinatura certa. Assinatura errada já é ingresso falso. */
export function judgeTicket(
  orders: readonly Order[],
  scanned: { ticketId: string; version: number } | null,
): GateVerdict {
  const found = scanned && findTicket(orders, scanned.ticketId);
  if (!found) return { kind: 'fake' };
  const { order, ticket } = found;
  if (order.status === 'refunded') return { kind: 'canceled', order, ticket };
  if (order.status !== 'paid') return { kind: 'unpaid', order, ticket };
  if (scanned.version !== ticket.version) return { kind: 'replaced', order, ticket };
  return { kind: ticket.usedAt === null ? 'admitted' : 'repeated', order, ticket };
}
