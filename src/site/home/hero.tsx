// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRecords } from '../../app/box-office-context';
import { EVENT } from '../../domain/event';
import { capitalized, dayWithWeekday, hourText } from '../../text/format';
import { ButtonLink } from '../../ui/button';
import { SiteHeader } from '../site-header';
import styles from './hero.module.css';
import { SunsetScene } from './sunset-scene';

export function Hero() {
  const { eventDay } = useRecords();
  return (
    <div className={styles.hero}>
      <SiteHeader showsName={false} />
      <SunsetScene />
      <div className={styles.text}>
        <h1>{EVENT.name}</h1>
        <p>
          {capitalized(dayWithWeekday(eventDay))}, das {hourText(EVENT.startHour)} às{' '}
          {hourText(EVENT.endHour)}
          <br />
          {EVENT.venue}, {EVENT.city}
        </p>
        <ButtonLink href="#ingressos" tone="sun">
          Comprar ingresso
        </ButtonLink>
      </div>
    </div>
  );
}
