// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { useRecords } from '../app/box-office-context';
import { SECTOR_NAMES } from '../domain/lots';
import type { Ticket } from '../domain/order';
import { participantsOf, searchParticipants } from '../domain/participants';
import { dayTime } from '../text/format';
import { KIND_NAMES } from '../text/ticket-texts';
import { Button } from '../ui/button';
import { Field } from '../ui/field';
import styles from './name-search.module.css';

const MAX_RESULTS = 6;
const SHORTEST_SEARCH = 2;

/** Celular sem bateria ou ingresso esquecido: acha pelo nome e confere o documento. */
export function NameSearch({ onAdmit }: { onAdmit: (ticket: Ticket) => void }) {
  const { orders } = useRecords();
  const [text, setText] = useState('');
  const isSearching = text.trim().length >= SHORTEST_SEARCH;
  const found = isSearching
    ? searchParticipants(
        participantsOf(orders).filter(({ order }) => order.status === 'paid'),
        text,
      )
    : [];

  return (
    <section className={styles.search}>
      <Field
        type="search"
        label="Chegou sem o ingresso? Procure pelo nome"
        placeholder="Nome ou código"
        autoComplete="off"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {isSearching && (
        <div role="status">
          {found.length === 0 && <p>Ninguém com esse nome ou código entre os ingressos pagos.</p>}
          <ul>
            {found.slice(0, MAX_RESULTS).map(({ ticket, order }) => (
              <li key={ticket.id}>
                <span>
                  <strong>{ticket.holder}</strong>
                  <small>
                    {SECTOR_NAMES[ticket.sectorId]},{' '}
                    {order.courtesy ? 'cortesia' : KIND_NAMES[ticket.kind]}
                  </small>
                </span>
                {ticket.usedAt === null ? (
                  <Button tone="quiet" onClick={() => onAdmit(ticket)}>
                    Dar entrada
                  </Button>
                ) : (
                  <span>Entrou em {dayTime(ticket.usedAt)}</span>
                )}
              </li>
            ))}
          </ul>
          {found.length > MAX_RESULTS && (
            <p>E mais {found.length - MAX_RESULTS}. Escreva o sobrenome para achar mais rápido.</p>
          )}
        </div>
      )}
    </section>
  );
}
