// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useBoxOffice, useNow, useRecords } from '../app/box-office-context';
import { capacityOf, type SectorOffer } from '../domain/lots';
import { occupancyOf } from '../domain/report';
import { dayMonth, dayTime, money, plural } from '../text/format';
import { Button } from '../ui/button';
import { Section } from './section';
import styles from './lots.module.css';

export function Lots() {
  const { ledger, producer } = useBoxOffice();
  const { orders, waitlist } = useRecords();
  const now = useNow();
  const occupancy = occupancyOf(orders, now);
  return (
    <>
      <Section
        title="Setores e lotes"
        note="O lote vira sozinho, por data ou quando acaba. O que sobra de um lote passa para o seguinte."
      >
        <ul className={styles.sectors}>
          {ledger.offers().map((offer) => (
            <li key={offer.sector.id}>
              <SectorRow
                offer={offer}
                taken={occupancy[offer.sector.id].taken}
                onToggle={() => producer.toggleSector(offer.sector.id)}
              />
            </li>
          ))}
        </ul>
      </Section>
      <Section
        title="Lista de espera"
        note={
          waitlist.length === 0
            ? 'Ninguém na lista por enquanto.'
            : 'Em ordem de chegada. Quando alguém desiste, o aviso vai para o primeiro da lista.'
        }
      >
        <ol className={styles.waitlist}>
          {waitlist.map(({ name, email, sectorId, at }) => (
            <li key={`${sectorId}-${email}`}>
              <strong>{name}</strong>
              <span>{email}</span>
              <span>Entrou em {dayTime(at)}</span>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}

interface SectorRowProps {
  offer: SectorOffer;
  taken: number;
  onToggle: () => void;
}

function SectorRow({ offer, taken, onToggle }: SectorRowProps) {
  const { sector, lot, leftInLot, halfQuota, halvesLeft, soldOut } = offer;
  const capacity = capacityOf(sector);
  const situation = sector.paused
    ? 'Venda pausada'
    : soldOut
      ? 'Esgotado'
      : lot
        ? `${lot.name} a ${money(lot.price)}, ${leftInLot === 1 ? 'resta 1' : `restam ${leftInLot}`}, até ${dayMonth(lot.endsOn)}`
        : 'Venda encerrada';
  return (
    <article className={styles.sector}>
      <div>
        <h3>{sector.name}</h3>
        <p>{situation}</p>
      </div>
      <div
        className={styles.meter}
        role="meter"
        aria-label={`Lugares ocupados em ${sector.name}`}
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={taken}
      >
        <span style={{ width: `${(taken / capacity) * 100}%` }} />
      </div>
      <p className={styles.counts}>
        <span>
          {taken} de {plural(capacity, 'lugar', 'lugares')}
        </span>
        <span>
          Meia: {halfQuota - halvesLeft} de {halfQuota}
        </span>
      </p>
      {!soldOut && (
        <Button tone="quiet" onClick={onToggle}>
          {sector.paused ? 'Voltar a vender' : 'Pausar a venda'}
        </Button>
      )}
    </article>
  );
}
