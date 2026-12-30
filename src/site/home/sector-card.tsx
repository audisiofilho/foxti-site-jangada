// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { SectorOffer } from '../../domain/lots';
import { roomFor, type Cart, type TicketKind } from '../../domain/quote';
import { dayMonth, money } from '../../text/format';
import { Stepper } from '../../ui/stepper';
import { LotLadder } from './lot-ladder';
import styles from './sector-card.module.css';
import { WaitlistForm } from './waitlist-form';

interface SectorCardProps {
  offer: SectorOffer;
  cart: Cart;
  onChange: (kind: TicketKind, count: number) => void;
}

const KIND_LABELS: Record<TicketKind, string> = { full: 'Inteira', half: 'Meia' };

export function SectorCard({ offer, cart, onChange }: SectorCardProps) {
  const { sector, lot, soldOut } = offer;
  return (
    <article className={styles.card}>
      <div className={styles.about}>
        <h3>{sector.name}</h3>
        <p className={styles.detail}>{sector.detail}</p>
        <LotLadder offer={offer} />
        {lot && <LotNotice offer={offer} />}
      </div>
      <div className={styles.stub}>
        {lot && (
          <ul className={styles.kinds}>
            {(['full', 'half'] as const).map((kind) => {
              const count = cart[sector.id]?.[kind] ?? 0;
              return (
                <li key={kind}>
                  <span className={styles.price}>
                    <span>{KIND_LABELS[kind]}</span>
                    <strong>{money(kind === 'full' ? offer.fullPrice : offer.halfPrice)}</strong>
                  </span>
                  <Stepper
                    label={`${sector.name}, ${KIND_LABELS[kind].toLowerCase()}`}
                    count={count}
                    canAdd={roomFor(offer, kind, cart) > 0}
                    onChange={(next) => onChange(kind, next)}
                  />
                </li>
              );
            })}
            <li className={styles.quota}>
              {offer.halvesLeft > 0
                ? `Meia-entrada: ${offer.halvesLeft} de ${offer.halfQuota} disponíveis`
                : 'A cota de meia acabou. Quem tem 60 anos ou mais continua com o direito: fale com a produção.'}
            </li>
          </ul>
        )}
        {!lot && soldOut && <WaitlistForm sector={sector} />}
        {!lot && !soldOut && (
          <p>A produção pausou a venda deste setor. Volte mais tarde ou escolha outro.</p>
        )}
      </div>
    </article>
  );
}

function LotNotice({ offer: { lot, leftInLot, runningLow, nextLot } }: { offer: SectorOffer }) {
  if (!lot) return null;
  return (
    <p className={styles.notice}>
      {runningLow && (
        <strong>
          {leftInLot === 1 ? 'Resta 1 ingresso' : `Restam ${leftInLot} ingressos`} neste lote.{' '}
        </strong>
      )}
      {nextLot
        ? `Vai até ${dayMonth(lot.endsOn)} ou até acabar. Depois, ${money(nextLot.price)}.`
        : 'É o último lote.'}
    </p>
  );
}
