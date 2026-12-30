// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { useBoxOffice, useNow, useRecords } from '../app/box-office-context';
import { dayOf } from '../domain/calendar';
import { eventStart } from '../domain/event';
import { chargedTotal, type Order } from '../domain/order';
import { refundWindow } from '../domain/refund';
import { dayText, dayTime, money } from '../text/format';
import { REFUND_ROUTES } from '../text/method-texts';
import { messageFor, REFUND_BLOCKS } from '../text/rule-messages';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Notice } from '../ui/notice';
import styles from './refund-section.module.css';

const LAW_URL = 'https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm';

export function RefundSection({ order }: { order: Order }) {
  const { eventDay } = useRecords();
  const now = useNow();
  const [isAsking, setIsAsking] = useState(false);
  const { payment } = order;
  const window = refundWindow(order, now, eventStart(eventDay));

  if (order.status === 'refunded') {
    return (
      <Notice title={`${money(chargedTotal(order))} devolvidos`}>
        {order.refundedAt !== null && `Pedido em ${dayTime(order.refundedAt)}. `}
        {payment && REFUND_ROUTES[payment.method]}
      </Notice>
    );
  }
  if (!window.allowed && window.reason === 'courtesy') return null;
  return (
    <section className={`${styles.refund ?? ''} no-print`} aria-labelledby="refund-title">
      <h2 id="refund-title">Desistir da compra</h2>
      {window.allowed ? (
        <>
          <p>
            Você pode desistir até {dayText(dayOf(window.until))} e recebe tudo de volta, juros
            inclusive. É o prazo de 7 dias do{' '}
            <a href={LAW_URL} target="_blank" rel="noreferrer">
              Código de Defesa do Consumidor, artigo 49
            </a>
            .
          </p>
          <div>
            <Button tone="quiet" onClick={() => setIsAsking(true)}>
              Desistir da compra
            </Button>
          </div>
        </>
      ) : (
        <p>{REFUND_BLOCKS[window.reason]}</p>
      )}
      {isAsking && <RefundDialog order={order} onClose={() => setIsAsking(false)} />}
    </section>
  );
}

function RefundDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const { afterSale } = useBoxOffice();
  const [isBusy, setIsBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const amount = money(chargedTotal(order));

  const refund = async () => {
    setIsBusy(true);
    try {
      await afterSale.refund(order.code);
      onClose();
    } catch (error) {
      setFailure(messageFor(error));
      setIsBusy(false);
    }
  };

  return (
    <Dialog title="Desistir da compra?" onClose={onClose}>
      <p>
        Todos os ingressos da compra {order.code} param de funcionar e {amount} voltam para você.
        Não dá para desfazer.
      </p>
      <p>{order.payment && REFUND_ROUTES[order.payment.method]}</p>
      {failure && <Notice tone="bad" title={failure} />}
      <Button tone="danger" disabled={isBusy} onClick={() => void refund()}>
        {isBusy ? 'Devolvendo' : `Desistir e receber ${amount}`}
      </Button>
      <Button tone="quiet" onClick={onClose}>
        Ficar com os ingressos
      </Button>
    </Dialog>
  );
}
