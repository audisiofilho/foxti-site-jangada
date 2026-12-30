// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Order, Ticket } from './order';
import { searchable } from './person';

export type ParticipantStatus = 'valid' | 'inside' | 'canceled' | 'waiting';

export interface Participant {
  order: Order;
  ticket: Ticket;
  status: ParticipantStatus;
}

function statusOf(order: Order, ticket: Ticket): ParticipantStatus | null {
  switch (order.status) {
    case 'paid':
      return ticket.usedAt === null ? 'valid' : 'inside';
    case 'refunded':
      return 'canceled';
    case 'awaiting':
    case 'in-review':
      return 'waiting';
    case 'declined':
    case 'expired':
      return null;
  }
}

/** Uma linha por ingresso, da compra mais nova para a mais antiga. */
export function participantsOf(orders: readonly Order[]): Participant[] {
  return [...orders]
    .sort((a, b) => b.createdAt - a.createdAt)
    .flatMap((order) =>
      order.tickets.flatMap((ticket) => {
        const status = statusOf(order, ticket);
        return status ? [{ order, ticket, status }] : [];
      }),
    );
}

/** Procura por nome, e-mail, código da compra ou número do ingresso. */
export function searchParticipants(
  participants: readonly Participant[],
  text: string,
): Participant[] {
  const wanted = searchable(text);
  if (!wanted) return [...participants];
  return participants.filter(({ order, ticket }) =>
    [ticket.holder, order.buyer.name, order.buyer.email, order.code, ticket.id].some((value) =>
      searchable(value).includes(wanted),
    ),
  );
}
