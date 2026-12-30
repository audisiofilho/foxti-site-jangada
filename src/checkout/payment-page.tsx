// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { Redirect } from 'wouter';
import { useBoxOffice, useNow, useRecords } from '../app/box-office-context';
import { dayOf } from '../domain/calendar';
import type { Order } from '../domain/order';
import { dayMonth } from '../text/format';
import { DECLINE_MESSAGES, messageFor } from '../text/rule-messages';
import { Button, ButtonLink } from '../ui/button';
import { Countdown } from '../ui/countdown';
import { Notice } from '../ui/notice';
import { CheckoutLayout } from './checkout-layout';
import { MethodPicker } from './method-picker';
import { OrderSummary } from './order-summary';
import { BoletoWaiting } from './waiting/boleto-waiting';
import { DebitWaiting } from './waiting/debit-waiting';
import { PixWaiting } from './waiting/pix-waiting';
import { ReviewWaiting } from './waiting/review-waiting';

export default function PaymentPage() {
  const { ledger } = useBoxOffice();
  const { currentOrder } = useRecords();
  const order = currentOrder ? ledger.findOrder(currentOrder) : null;

  if (!order || order.status === 'refunded') {
    return (
      <CheckoutLayout step={2} title="Pagamento">
        <p>Nenhuma compra está esperando pagamento neste navegador.</p>
        <ButtonLink href="/#ingressos">Escolher ingressos</ButtonLink>
      </CheckoutLayout>
    );
  }
  if (order.status === 'paid') return <Redirect to={`/meus-ingressos?compra=${order.code}`} />;
  return <OpenOrder key={order.code} order={order} />;
}

function OpenOrder({ order }: { order: Order }) {
  const [isSwitching, setIsSwitching] = useState(false);
  const { status, payment } = order;
  const isWaiting = status === 'in-review' || (status === 'awaiting' && payment !== null);
  const showsWaiting = isWaiting && !(isSwitching && status === 'awaiting');

  return (
    <CheckoutLayout
      step={2}
      title={showsWaiting ? waitingTitle(order) : 'Pagamento'}
      summary={
        <OrderSummary
          tickets={order.tickets}
          couponCode={order.couponCode}
          interest={showsWaiting ? (payment?.interest ?? 0) : 0}
          status={<HoldStatus order={order} />}
        />
      }
    >
      {status === 'expired' ? (
        <ExpiredHold order={order} />
      ) : showsWaiting ? (
        <>
          <WaitingScreen order={order} />
          {status === 'awaiting' && (
            <div className="no-print">
              <Button tone="text" onClick={() => setIsSwitching(true)}>
                Pagar de outro jeito
              </Button>
            </div>
          )}
        </>
      ) : (
        <>
          {status === 'declined' && payment?.declineReason && (
            <Notice tone="bad" title={DECLINE_MESSAGES[payment.declineReason].title}>
              {DECLINE_MESSAGES[payment.declineReason].advice} Seus dados e lugares continuam
              guardados.
            </Notice>
          )}
          <MethodPicker order={order} onPaid={() => setIsSwitching(false)} />
        </>
      )}
    </CheckoutLayout>
  );
}

function waitingTitle({ status, payment }: Order): string {
  if (status === 'in-review') return 'O banco está analisando';
  switch (payment?.method) {
    case 'pix':
      return 'Pague com Pix';
    case 'boleto':
      return 'Boleto gerado';
    default:
      return 'Confirme no aplicativo do banco';
  }
}

function WaitingScreen({ order }: { order: Order }) {
  if (order.status === 'in-review') return <ReviewWaiting order={order} />;
  switch (order.payment?.method) {
    case 'pix':
      return <PixWaiting order={order} />;
    case 'boleto':
      return <BoletoWaiting order={order} />;
    default:
      return <DebitWaiting order={order} />;
  }
}

function HoldStatus({ order }: { order: Order }) {
  const now = useNow();
  if (order.status === 'expired') return 'Reserva vencida';
  if (order.status === 'in-review') return 'Lugares guardados';
  const endsToday = dayOf(order.holdUntil) === dayOf(now);
  const isLongHold = order.payment?.method === 'boleto' && !endsToday;
  return (
    <>
      Lugares guardados{' '}
      {isLongHold ? (
        `até ${dayMonth(dayOf(order.holdUntil))}`
      ) : (
        <>
          por <Countdown until={order.holdUntil} />
        </>
      )}
    </>
  );
}

function ExpiredHold({ order }: { order: Order }) {
  const { checkout } = useBoxOffice();
  const [failure, setFailure] = useState<string | null>(null);
  return (
    <>
      <Notice title="O tempo da reserva acabou">
        Os lugares voltaram para a venda e nada foi cobrado. Seus dados continuam aqui: guarde os
        lugares de novo e pague pelo preço do lote de agora.
      </Notice>
      {failure && <Notice tone="bad" title={failure} />}
      <div>
        <Button
          tone="sun"
          onClick={() => {
            try {
              checkout.reopen(order.code);
            } catch (error) {
              setFailure(messageFor(error));
            }
          }}
        >
          Guardar os lugares de novo
        </Button>
      </div>
      <div>
        <ButtonLink href="/#ingressos" tone="text">
          Voltar aos ingressos
        </ButtonLink>
      </div>
    </>
  );
}
