// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { useNow, useRecords } from '../app/box-office-context';
import { saveFile } from '../browser/save-file';
import { dayOf } from '../domain/calendar';
import { toCsv } from '../domain/csv';
import { SECTOR_NAMES } from '../domain/lots';
import {
  participantsOf,
  searchParticipants,
  type Participant,
  type ParticipantStatus,
} from '../domain/participants';
import { dayTime, plural } from '../text/format';
import { METHOD_NAMES } from '../text/method-texts';
import { KIND_NAMES } from '../text/ticket-texts';
import { Button } from '../ui/button';
import { Field, SelectField } from '../ui/field';
import { CourtesyDialog } from './courtesy-dialog';
import styles from './participants.module.css';
import { Section } from './section';

const PAGE_SIZE = 25;

const STATUS_LABELS: Record<ParticipantStatus, string> = {
  valid: 'Válido',
  inside: 'Entrou',
  canceled: 'Cancelado',
  waiting: 'Esperando pagamento',
};

const kindOf = ({ order, ticket }: Participant) =>
  order.courtesy ? 'cortesia' : KIND_NAMES[ticket.kind];

const methodOf = ({ order }: Participant) =>
  order.payment ? METHOD_NAMES[order.payment.method] : 'Sem cobrança';

const CSV_HEADER = [
  'Ingresso',
  'Nome',
  'Setor',
  'Tipo',
  'Lote',
  'Compra',
  'Quem comprou',
  'E-mail',
  'Pagamento',
  'Situação',
  'Entrada',
];

const csvRow = (one: Participant) => [
  one.ticket.id,
  one.ticket.holder,
  SECTOR_NAMES[one.ticket.sectorId],
  kindOf(one),
  one.ticket.lotName,
  one.order.code,
  one.order.buyer.name,
  one.order.buyer.email,
  methodOf(one),
  STATUS_LABELS[one.status],
  one.ticket.usedAt === null ? '' : dayTime(one.ticket.usedAt),
];

export function Participants() {
  const { orders } = useRecords();
  const now = useNow();
  const [text, setText] = useState('');
  const [status, setStatus] = useState<ParticipantStatus | 'all'>('all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [isInviting, setIsInviting] = useState(false);

  const found = searchParticipants(participantsOf(orders), text).filter(
    (one) => status === 'all' || one.status === status,
  );

  return (
    <Section title="Participantes">
      <div className={styles.filters}>
        <Field
          type="search"
          label="Procurar"
          placeholder="Nome, e-mail ou código"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setLimit(PAGE_SIZE);
          }}
        />
        <SelectField
          label="Situação"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as ParticipantStatus | 'all');
            setLimit(PAGE_SIZE);
          }}
        >
          <option value="all">Todas</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
      </div>
      <div className={styles.actions}>
        <p role="status">{plural(found.length, 'ingresso', 'ingressos')}</p>
        <Button
          tone="quiet"
          disabled={found.length === 0}
          onClick={() =>
            saveFile(
              `participantes-${dayOf(now)}.csv`,
              'text/csv;charset=utf-8',
              toCsv([CSV_HEADER, ...found.map(csvRow)]),
            )
          }
        >
          Baixar a lista em CSV
        </Button>
        <Button onClick={() => setIsInviting(true)}>Emitir cortesia</Button>
      </div>
      {found.length === 0 ? (
        <p>Ninguém com esse nome ou código. Tente só o primeiro nome.</p>
      ) : (
        <ul className={styles.list}>
          {found.slice(0, limit).map((one) => (
            <li key={one.ticket.id}>
              <span className={styles.name}>
                <strong>{one.ticket.holder}</strong>
                <small>{one.ticket.id}</small>
              </span>
              <span>
                {SECTOR_NAMES[one.ticket.sectorId]}, {kindOf(one)}
                <small>{one.ticket.lotName}</small>
              </span>
              <span>
                {methodOf(one)}
                <small>Compra {one.order.code}</small>
              </span>
              <span className={styles.status} data-status={one.status}>
                {STATUS_LABELS[one.status]}
                {one.ticket.usedAt !== null && <small>{dayTime(one.ticket.usedAt)}</small>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {found.length > limit && (
        <div>
          <Button tone="quiet" onClick={() => setLimit(limit + PAGE_SIZE)}>
            Mostrar mais {Math.min(PAGE_SIZE, found.length - limit)}
          </Button>
        </div>
      )}
      {isInviting && <CourtesyDialog onClose={() => setIsInviting(false)} />}
    </Section>
  );
}
