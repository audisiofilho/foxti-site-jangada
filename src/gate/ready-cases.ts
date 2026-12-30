// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Order, Ticket } from '../domain/order';

export interface ReadyCase {
  label: string;
  explains: string;
  ticket: Pick<Ticket, 'id' | 'version'>;
  /** Troca a assinatura, como faria quem tenta fabricar um ingresso. */
  forged?: boolean;
}

function findTicketWhere(
  orders: readonly Order[],
  matches: (ticket: Ticket, order: Order) => boolean,
): Ticket | undefined {
  return orders.flatMap((order) => order.tickets.filter((ticket) => matches(ticket, order)))[0];
}

/** Um ingresso de cada situação, tirado das vendas de agora. */
export function readyCases(orders: readonly Order[]): ReadyCase[] {
  const isWaiting = (ticket: Ticket, order: Order) =>
    order.status === 'paid' && ticket.usedAt === null && ticket.version === 1 && !order.courtesy;
  const full = findTicketWhere(
    orders,
    (one, order) => isWaiting(one, order) && one.kind === 'full',
  );
  const half = findTicketWhere(
    orders,
    (one, order) => isWaiting(one, order) && one.kind === 'half',
  );
  const used = findTicketWhere(orders, ({ usedAt }) => usedAt !== null);
  const canceled = findTicketWhere(orders, (_, order) => order.status === 'refunded');
  const passed = findTicketWhere(
    orders,
    ({ version, usedAt }, order) => order.status === 'paid' && version > 1 && usedAt === null,
  );

  const cases: (ReadyCase | null)[] = [
    full ? { label: 'Válido', explains: 'Primeira leitura do dia', ticket: full } : null,
    half ? { label: 'Meia-entrada', explains: 'Entra com o documento', ticket: half } : null,
    used ? { label: 'Repetido', explains: 'A mesma imagem, de novo', ticket: used } : null,
    canceled ? { label: 'Cancelado', explains: 'A compra foi devolvida', ticket: canceled } : null,
    passed
      ? {
          label: 'Passado adiante',
          explains: 'O QR Code de antes da troca',
          ticket: { id: passed.id, version: 1 },
        }
      : null,
    {
      label: 'Falso',
      explains: 'QR Code fabricado',
      ticket: { id: 'FALSO234', version: 1 },
      forged: true,
    },
  ];
  return cases.filter((one): one is ReadyCase => one !== null);
}

export const forge = (code: string) => code.replace(/[^.]+$/, 'AAAAAAAAAAAAAAAA');
