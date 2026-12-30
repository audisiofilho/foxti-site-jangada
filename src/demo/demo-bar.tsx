// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useNow, useRecords } from '../app/box-office-context';
import { dayOf } from '../domain/calendar';
import { dayMonth } from '../text/format';
import { cx } from '../ui/cx';
import { ClockDialog } from './clock-dialog';
import styles from './demo-bar.module.css';

const PLACES = [
  { href: '/', label: 'Site' },
  { href: '/painel', label: 'Painel' },
  { href: '/portaria', label: 'Portaria' },
];

/** A faixa da demonstração: troca de lado do balcão e mexe no relógio. */
export function DemoBar() {
  const [location] = useLocation();
  const [showsClock, setShowsClock] = useState(false);
  const { clockAhead } = useRecords();
  const now = useNow();
  const place = PLACES.slice(1).find(({ href }) => location.startsWith(href)) ?? PLACES[0];

  return (
    <div className={styles.bar}>
      <p className={styles.note}>Demonstração: o show é inventado e nada é cobrado.</p>
      <nav aria-label="Partes da demonstração" className={styles.places}>
        {PLACES.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={cx(styles.place, href === place?.href && styles.current)}
            aria-current={href === place?.href ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <button type="button" className={styles.clock} onClick={() => setShowsClock(true)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.5 2" />
        </svg>
        {clockAhead > 0 ? `Hoje é ${dayMonth(dayOf(now))}` : 'Relógio'}
      </button>
      {showsClock && <ClockDialog onClose={() => setShowsClock(false)} />}
    </div>
  );
}
