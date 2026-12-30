// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect, useState, type ReactNode } from 'react';
import { useBoxOffice, useRecords } from '../app/box-office-context';
import { EVENT } from '../domain/event';
import { SECTOR_NAMES } from '../domain/lots';
import type { Ticket } from '../domain/order';
import { capitalized, dayWithWeekday, hourText } from '../text/format';
import { KIND_NAMES } from '../text/ticket-texts';
import { JangadaShape } from './jangada';
import { QrCode } from './qr-code';
import styles from './ticket-card.module.css';

interface TicketCardProps {
  ticket: Ticket;
  courtesy: boolean;
  /** O que fica no lugar do QR Code quando o ingresso não vale mais. */
  blocked?: ReactNode;
}

export function TicketCard({ ticket, courtesy, blocked }: TicketCardProps) {
  const { eventDay } = useRecords();
  const kind = courtesy ? 'cortesia' : KIND_NAMES[ticket.kind];
  return (
    <article className={styles.ticket}>
      <div className={styles.body}>
        <svg className={styles.art} viewBox="-60 -20 400 440" aria-hidden="true">
          <circle cx="150" cy="250" r="150" fill="#ffd23f" />
          <JangadaShape />
          <path d="M-60 372q50-16 100 0t100 0 100 0 100 0V440H-60z" fill="#11296f" />
        </svg>
        <h3>{EVENT.name}</h3>
        <dl>
          <div className={styles.holder}>
            <dt>Nome</dt>
            <dd>{ticket.holder}</dd>
          </div>
          <div>
            <dt>Setor</dt>
            <dd>
              {SECTOR_NAMES[ticket.sectorId]}, {kind}
            </dd>
          </div>
          <div>
            <dt>Quando e onde</dt>
            <dd>
              {capitalized(dayWithWeekday(eventDay))}, {hourText(EVENT.startHour)}
              <br />
              {EVENT.venue}, {EVENT.city}
            </dd>
          </div>
        </dl>
        {ticket.kind === 'half' && !courtesy && (
          <p className={styles.document}>Leve o documento da meia-entrada</p>
        )}
      </div>
      <div className={styles.stub}>
        {blocked ? <p className={styles.blocked}>{blocked}</p> : <EntryCode ticket={ticket} />}
        <span className={styles.id}>{ticket.id}</span>
      </div>
    </article>
  );
}

function EntryCode({ ticket: { id, version, holder } }: { ticket: Ticket }) {
  const { gate } = useBoxOffice();
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => {
    let isCurrent = true;
    void gate.codeFor({ id, version }).then((signed) => {
      if (isCurrent) setCode(signed);
    });
    return () => {
      isCurrent = false;
    };
  }, [gate, id, version]);
  return (
    <div className={styles.qr}>
      {code && <QrCode text={code} label={`QR Code de entrada de ${holder}`} />}
    </div>
  );
}
