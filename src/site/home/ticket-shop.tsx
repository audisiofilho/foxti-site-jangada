// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useLocation } from 'wouter';
import { useBoxOffice, useNow, useRecords } from '../../app/box-office-context';
import { eventStart } from '../../domain/event';
import { sum } from '../../domain/money';
import { countInCart, MAX_TICKETS_PER_ORDER } from '../../domain/quote';
import { money, ticketsText } from '../../text/format';
import { Button } from '../../ui/button';
import { cx } from '../../ui/cx';
import { HalfPriceRules } from './half-price-rules';
import { SectorCard } from './sector-card';
import styles from './ticket-shop.module.css';

export function TicketShop() {
  const { ledger, checkout } = useBoxOffice();
  const { cart, eventDay } = useRecords();
  const now = useNow();
  const [, navigate] = useLocation();
  const offers = ledger.offers();
  const count = countInCart(cart);
  const isClosed = now >= eventStart(eventDay);
  const total = sum(
    offers.map(({ sector, fullPrice, halfPrice }) => {
      const { full = 0, half = 0 } = cart[sector.id] ?? {};
      return full * fullPrice + half * halfPrice;
    }),
  );

  return (
    <section id="ingressos" className={styles.shop} aria-labelledby="shop-title">
      <div className={styles.inner}>
        <h2 id="shop-title">Ingressos</h2>
        {isClosed ? (
          <p className={styles.closed}>
            O show já começou e a venda pela internet fechou. Quem comprou acha o ingresso em Meus
            ingressos.
          </p>
        ) : (
          <>
            <ul className={styles.sectors}>
              {offers.map((offer) => (
                <li key={offer.sector.id}>
                  <SectorCard
                    offer={offer}
                    cart={cart}
                    onChange={(kind, amount) => checkout.setCart(offer.sector.id, kind, amount)}
                  />
                </li>
              ))}
            </ul>
            <HalfPriceRules />
            <div className={cx(styles.bar, count > 0 && styles.floating)}>
              <p aria-live="polite">
                {count === 0 ? (
                  `Escolha até ${MAX_TICKETS_PER_ORDER} ingressos por compra`
                ) : (
                  <>
                    {ticketsText(count)}, <strong>{money(total)}</strong>
                  </>
                )}
              </p>
              <Button tone="sun" disabled={count === 0} onClick={() => navigate('/dados')}>
                Continuar para os dados
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
