// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRecords } from '../app/box-office-context';
import { EVENT } from '../domain/event';
import { dayText } from '../text/format';
import { DemoCredit } from './demo-credit';
import styles from './site-footer.module.css';

export function SiteFooter() {
  const { eventDay } = useRecords();
  return (
    <footer className={styles.footer}>
      <p className={styles.event}>
        <strong>{EVENT.name}</strong>
        <span>
          {dayText(eventDay)}, {EVENT.venue}, {EVENT.city}
        </span>
      </p>
      <DemoCredit />
    </footer>
  );
}
