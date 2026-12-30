// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import { SECTOR_NAMES } from '../domain/lots';
import { sum, type Cents } from '../domain/money';
import type { PricedTicket } from '../domain/quote';
import { summarize } from '../domain/summary';
import { money, ticketsText } from '../text/format';
import { KIND_NAMES } from '../text/ticket-texts';
import styles from './order-summary.module.css';

interface OrderSummaryProps {
  tickets: readonly PricedTicket[];
  couponCode: string | null;
  interest?: Cents;
  /** O aviso que fica sempre à vista, como o relógio da reserva. */
  status?: ReactNode;
  children?: ReactNode;
}

/** No celular, uma linha que abre; no computador, a conta inteira ao lado. */
export function OrderSummary(props: OrderSummaryProps) {
  const total = sum(props.tickets.map(({ price, discount }) => price - discount));
  const charged = total + (props.interest ?? 0);
  return (
    <>
      <details className={styles.compact}>
        <summary>
          <span>
            {ticketsText(props.tickets.length)}, <strong>{money(charged)}</strong>
          </span>
          {props.status && <span className={styles.status}>{props.status}</span>}
        </summary>
        <Bill {...props} charged={charged} />
      </details>
      <div className={styles.full}>
        <h2>Sua compra</h2>
        <Bill {...props} charged={charged} />
        {props.status && <p className={styles.status}>{props.status}</p>}
      </div>
    </>
  );
}

function Bill({
  tickets,
  couponCode,
  interest = 0,
  charged,
  children,
}: OrderSummaryProps & { charged: Cents }) {
  const discount = sum(tickets.map((ticket) => ticket.discount));
  return (
    <div className={styles.bill}>
      <ul>
        {summarize(tickets).map(({ key, sectorId, lotName, kind, count, total }) => (
          <li key={key}>
            <span>
              {count} × {SECTOR_NAMES[sectorId]}, {KIND_NAMES[kind]}
              <small>{lotName}</small>
            </span>
            <span>{money(total)}</span>
          </li>
        ))}
        {discount > 0 && (
          <li>
            <span>Cupom {couponCode}</span>
            <span>−{money(discount)}</span>
          </li>
        )}
        {interest > 0 && (
          <li>
            <span>Juros do parcelado</span>
            <span>{money(interest)}</span>
          </li>
        )}
      </ul>
      <p className={styles.total}>
        <span>Total</span>
        <span>{money(charged)}</span>
      </p>
      {children}
    </div>
  );
}
