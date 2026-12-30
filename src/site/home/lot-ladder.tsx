// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { SectorOffer } from '../../domain/lots';
import { money } from '../../text/format';
import styles from './lot-ladder.module.css';

/** A escada de preços: o que já foi, o de agora e o que vem. */
export function LotLadder({ offer: { sector, lot, soldOut } }: { offer: SectorOffer }) {
  const currentIndex = lot ? sector.lots.indexOf(lot) : -1;
  return (
    <ol className={styles.ladder}>
      {sector.lots.map(({ name, price }, index) => {
        const isOver = soldOut || (currentIndex >= 0 && index < currentIndex);
        const isCurrent = index === currentIndex;
        return (
          <li
            key={name}
            className={isCurrent ? styles.current : isOver ? styles.over : undefined}
            aria-current={isCurrent ? 'step' : undefined}
          >
            <span>{name}</span>
            <strong>{money(price)}</strong>
            <small>
              {isCurrent ? 'Agora' : isOver ? (soldOut ? 'Esgotado' : 'Encerrado') : 'Depois'}
            </small>
          </li>
        );
      })}
    </ol>
  );
}
