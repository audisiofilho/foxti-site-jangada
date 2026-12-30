// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState, type SyntheticEvent } from 'react';
import { useLocation, useSearchParams } from 'wouter';
import { useBoxOffice, useRecords } from '../app/box-office-context';
import { chargedTotal, type Order, type OrderStatus } from '../domain/order';
import { SiteFooter } from '../site/site-footer';
import { SiteHeader } from '../site/site-header';
import { money, ticketsText } from '../text/format';
import { ORDER_CODE_LENGTH } from '../ticket-code/random-code';
import { Button } from '../ui/button';
import { Field } from '../ui/field';
import styles from './my-tickets-page.module.css';
import { OrderDetails } from './order-details';

const STATUS_LABELS: Record<OrderStatus, string> = {
  awaiting: 'Esperando o pagamento',
  'in-review': 'Cartão em análise',
  paid: 'Paga',
  declined: 'Pagamento recusado',
  expired: 'Reserva vencida',
  refunded: 'Devolvida',
};

export default function MyTicketsPage() {
  const { ledger } = useBoxOffice();
  useRecords();
  const [search] = useSearchParams();
  const code = (search.get('compra') ?? '').toUpperCase();
  const order = code ? ledger.findOrder(code) : null;
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        {order ? (
          <OrderDetails key={order.code} order={order} />
        ) : (
          <FindOrder missingCode={code || null} />
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function FindOrder({ missingCode }: { missingCode: string | null }) {
  const { ledger } = useBoxOffice();
  const { ownOrders } = useRecords();
  const [, navigate] = useLocation();
  const [text, setText] = useState(missingCode ?? '');
  const own = ownOrders
    .map((code) => ledger.findOrder(code))
    .filter((order): order is Order => order !== null);

  const find = (event: SyntheticEvent) => {
    event.preventDefault();
    const code = text.trim().toUpperCase();
    if (code) navigate(`/meus-ingressos?compra=${encodeURIComponent(code)}`);
  };

  return (
    <>
      <h1>Meus ingressos</h1>
      <form className={styles.find} onSubmit={find}>
        <Field
          label="Código da compra"
          hint="São 6 letras e números, mostrados no fim da compra"
          autoComplete="off"
          autoCapitalize="characters"
          maxLength={ORDER_CODE_LENGTH + 2}
          value={text}
          onChange={(event) => setText(event.target.value)}
          error={
            missingCode
              ? `Nenhuma compra tem o código ${missingCode}. Confira as letras e os números.`
              : null
          }
        />
        <Button type="submit">Ver ingressos</Button>
      </form>
      <h2 className={styles.ownTitle}>Compras feitas neste navegador</h2>
      {own.length === 0 ? (
        <p>Nenhuma ainda. Compre um ingresso de teste e ele aparece aqui, com QR Code e tudo.</p>
      ) : (
        <ul className={styles.own}>
          {own.map((order) => (
            <li key={order.code}>
              <a
                href={`?compra=${order.code}`}
                onClick={(event) => {
                  event.preventDefault();
                  navigate(`/meus-ingressos?compra=${order.code}`);
                }}
              >
                <strong>{order.code}</strong>
                <span>
                  {ticketsText(order.tickets.length)}, {money(chargedTotal(order))}
                </span>
                <span>{STATUS_LABELS[order.status]}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
