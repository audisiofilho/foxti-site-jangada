// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { dayOf } from '../domain/calendar';
import { chargedTotal, feeOf, netOf, totalOf, type Order } from '../domain/order';
import { payoutDay } from '../domain/payment-methods';
import { dayText, money, ticketsText } from '../text/format';
import { METHOD_NAMES } from '../text/method-texts';
import { ButtonLink } from '../ui/button';
import styles from './fresh-sale.module.css';

/** A venda que a pessoa acabou de fazer, com a conta que a produção vê. */
export function FreshSale({ order }: { order: Order }) {
  const { payment, paidAt, status } = order;
  if (status !== 'paid' || !payment || paidAt === null) return null;
  const interest = chargedTotal(order) - totalOf(order);
  return (
    <section className={styles.sale} aria-labelledby="fresh-sale">
      <h2 id="fresh-sale">A sua compra chegou aqui</h2>
      <p>
        {ticketsText(order.tickets.length)} no {METHOD_NAMES[payment.method]}
        {payment.installments > 1 && ` em ${payment.installments} vezes`}, compra {order.code}.
      </p>
      <dl>
        <div>
          <dt>Preço dos ingressos</dt>
          <dd>{money(totalOf(order))}</dd>
        </div>
        <div>
          <dt>Taxa do meio de pagamento</dt>
          <dd>−{money(feeOf(order))}</dd>
        </div>
        <div className={styles.net}>
          <dt>Cai em {dayText(payoutDay(payment.method, dayOf(paidAt)))}</dt>
          <dd>{money(netOf(order))}</dd>
        </div>
      </dl>
      {interest > 0 && (
        <p>
          Quem comprou pagou mais {money(interest)} de juros, que ficam com o provedor do cartão.
        </p>
      )}
      <div>
        <ButtonLink href={`/portaria?compra=${order.code}`} tone="quiet">
          Passar pela portaria
        </ButtonLink>
      </div>
    </section>
  );
}
