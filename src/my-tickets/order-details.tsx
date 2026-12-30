// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { useLocation } from 'wouter';
import { useBoxOffice, useNow, useRecords } from '../app/box-office-context';
import { MINUTE } from '../domain/calendar';
import { eventEnd } from '../domain/event';
import { chargedTotal, type Order, type Ticket } from '../domain/order';
import { canTransfer } from '../domain/ticket';
import { dayTime, money, ticketsText } from '../text/format';
import { METHOD_NAMES } from '../text/method-texts';
import { Button, ButtonLink } from '../ui/button';
import { Notice } from '../ui/notice';
import { TicketCard } from '../ui/ticket-card';
import { AfterPurchase } from './after-purchase';
import styles from './order-details.module.css';
import { OtherSide } from './other-side';
import { RefundSection } from './refund-section';
import { TransferDialog } from './transfer-dialog';

const JUST_PAID = 10 * MINUTE;

export function OrderDetails({ order }: { order: Order }) {
  const now = useNow();
  const { status, tickets, payment } = order;
  const isPaid = status === 'paid';
  const isNew = isPaid && order.paidAt !== null && now - order.paidAt < JUST_PAID;

  return (
    <div className={styles.details}>
      <header className={`${styles.header ?? ''} no-print`}>
        <h1>{isNew ? 'Ingresso na mão' : `Compra ${order.code}`}</h1>
        {isNew && (
          <p>
            Pagamento confirmado. Guarde o código <strong>{order.code}</strong> para achar esta
            compra de novo.
          </p>
        )}
        <p>
          {ticketsText(tickets.length)}
          {payment &&
            `, ${money(chargedTotal(order))} no ${METHOD_NAMES[payment.method]}${payment.installments > 1 ? ` em ${payment.installments} vezes` : ''}`}
          .
        </p>
      </header>
      {isPaid || status === 'refunded' ? (
        <Tickets order={order} />
      ) : (
        <PendingPayment order={order} />
      )}
      {isPaid && (
        <>
          <AfterPurchase order={order} />
          <OtherSide order={order} />
        </>
      )}
      {(isPaid || status === 'refunded') && <RefundSection order={order} />}
      <p className="no-print">
        <ButtonLink href="/meus-ingressos" tone="text">
          Ver outra compra
        </ButtonLink>
      </p>
    </div>
  );
}

function Tickets({ order }: { order: Order }) {
  const now = useNow();
  const { eventDay } = useRecords();
  const [passing, setPassing] = useState<Ticket | null>(null);
  return (
    <>
      <ul className={styles.tickets}>
        {order.tickets.map((ticket) => (
          <li key={ticket.id}>
            <TicketCard
              ticket={ticket}
              courtesy={order.courtesy}
              blocked={blockedReason(order, ticket)}
            />
            {canTransfer(order, ticket, now, eventEnd(eventDay)) && (
              <div className="no-print">
                <Button tone="text" onClick={() => setPassing(ticket)}>
                  Passar para outra pessoa
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {passing && (
        <TransferDialog order={order} ticket={passing} onClose={() => setPassing(null)} />
      )}
    </>
  );
}

function blockedReason(order: Order, ticket: Ticket): string | null {
  if (order.status === 'refunded') return 'Cancelado: a compra foi devolvida';
  return ticket.usedAt === null ? null : `Já entrou, em ${dayTime(ticket.usedAt)}`;
}

function PendingPayment({ order }: { order: Order }) {
  const { checkout } = useBoxOffice();
  const [, navigate] = useLocation();
  const resume = () => {
    checkout.resume(order.code);
    navigate('/pagamento');
  };
  return (
    <>
      <Notice title="O ingresso sai depois do pagamento">
        {order.status === 'expired'
          ? 'O tempo da reserva acabou. Volte ao pagamento para guardar os lugares de novo.'
          : 'Assim que o banco confirmar, o QR Code aparece nesta página.'}
      </Notice>
      <div>
        <Button tone="sun" onClick={resume}>
          Voltar ao pagamento
        </Button>
      </div>
    </>
  );
}
