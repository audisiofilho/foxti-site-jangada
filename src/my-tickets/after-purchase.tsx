// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { useNow, useRecords } from '../app/box-office-context';
import { saveFile } from '../browser/save-file';
import { toIcs } from '../domain/calendar-invite';
import { EVENT, eventEnd, eventStart } from '../domain/event';
import type { Order } from '../domain/order';
import { dayWithWeekday, hourText, ticketsText } from '../text/format';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import styles from './after-purchase.module.css';

export function AfterPurchase({ order }: { order: Order }) {
  const { eventDay } = useRecords();
  const now = useNow();
  const [showsMessage, setShowsMessage] = useState(false);

  const saveInvite = () => {
    const invite = toIcs({
      uid: `${order.code}@noite-da-jangada`,
      title: EVENT.name,
      place: `${EVENT.venue}, ${EVENT.address}`,
      description: `Compra ${order.code}. Leve o ingresso e um documento com foto.`,
      start: eventStart(eventDay),
      end: eventEnd(eventDay),
      createdAt: now,
    });
    saveFile('noite-da-jangada.ics', 'text/calendar;charset=utf-8', invite);
  };

  const message = `Comprei ${ticketsText(order.tickets.length)} para a ${EVENT.name}: ${dayWithWeekday(eventDay)}, a partir das ${hourText(EVENT.startHour)}, na ${EVENT.venue}. O código da compra é ${order.code}.`;

  return (
    <div className={`${styles.actions ?? ''} no-print`}>
      <Button onClick={() => window.print()}>Imprimir os ingressos</Button>
      <Button tone="quiet" onClick={saveInvite}>
        Pôr no calendário
      </Button>
      <Button tone="quiet" onClick={() => setShowsMessage(true)}>
        Mandar no WhatsApp
      </Button>
      {showsMessage && (
        <Dialog title="Mandar no WhatsApp" onClose={() => setShowsMessage(false)}>
          <p>O WhatsApp abre com este texto e você escolhe para quem mandar:</p>
          <p className={styles.message}>{message}</p>
          <p className={styles.warning}>
            Quem tem o código da compra vê os ingressos. Mande só para quem vai com você.
          </p>
          <a
            className={styles.open}
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => setShowsMessage(false)}
          >
            Abrir o WhatsApp
          </a>
        </Dialog>
      )}
    </div>
  );
}
