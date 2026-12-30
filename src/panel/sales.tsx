// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useNow, useRecords } from '../app/box-office-context';
import { sum } from '../domain/money';
import { totalOf } from '../domain/order';
import {
  dailySales,
  pendingBoletos,
  refundedTotal,
  salesByMethod,
  salesTotals,
} from '../domain/report';
import { dayMonthWeekday, money, plural, rateText, ticketsText } from '../text/format';
import { DailyChart } from './daily-chart';
import { Figures } from './figures';
import { MethodTable } from './method-table';
import styles from './sales.module.css';
import { Section } from './section';

const CHART_DAYS = 14;

export function Sales() {
  const { orders } = useRecords();
  const now = useNow();
  const totals = salesTotals(orders);
  const boletos = pendingBoletos(orders);
  const refunded = refundedTotal(orders);

  return (
    <>
      <Figures
        figures={[
          {
            term: 'Vendido',
            value: money(totals.gross),
            detail: plural(totals.orders, 'compra', 'compras'),
          },
          {
            term: 'Taxas',
            value: money(totals.fee),
            detail: `${rateText(totals.gross === 0 ? 0 : totals.fee / totals.gross)} do vendido`,
          },
          { term: 'Líquido', value: money(totals.net), detail: 'O que fica para a produção' },
          {
            term: 'Ingressos pagos',
            value: String(totals.tickets),
            detail: `${money(refunded)} devolvidos`,
          },
        ]}
      />
      <Section title="Vendas nos últimos 14 dias">
        <DailyChart days={dailySales(orders, now, CHART_DAYS)} />
      </Section>
      <Section
        title="Por meio de pagamento"
        note="Taxas de exemplo: as de verdade vêm do contrato com o provedor. Os juros do parcelado ficam com ele e não entram nesta conta."
      >
        <MethodTable rows={salesByMethod(orders)} totals={totals} />
      </Section>
      <Section
        title="Boletos esperando pagamento"
        note={
          boletos.length > 0
            ? `${plural(boletos.length, 'boleto segura', 'boletos seguram')} ${ticketsText(sum(boletos.map(({ tickets }) => tickets.length)))}. Quem não paga até o prazo perde a reserva, e o lugar volta para a venda.`
            : 'Nenhum boleto em aberto.'
        }
      >
        <ul className={styles.boletos}>
          {boletos.map((order) => (
            <li key={order.code}>
              <strong>{order.buyer.name}</strong>
              <span>Vence {order.payment?.dueOn ? dayMonthWeekday(order.payment.dueOn) : ''}</span>
              <span className={styles.amount}>{money(totalOf(order))}</span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
