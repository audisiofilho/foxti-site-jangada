// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import type { CalendarDay } from '../domain/calendar';
import type { Cents } from '../domain/money';
import { dayMonth, dayMonthWeekday, money, ticketsText } from '../text/format';
import styles from './daily-chart.module.css';

interface DailyChartProps {
  days: readonly { day: CalendarDay; gross: Cents; tickets: number }[];
}

/** Uma coluna por dia. Passe o dedo ou o cursor para ler o valor na linha de cima. */
export function DailyChart({ days }: DailyChartProps) {
  const lastIndex = days.length - 1;
  const [active, setActive] = useState<number | null>(null);
  const highest = Math.max(1, ...days.map(({ gross }) => gross));
  const shown = days[active ?? lastIndex];
  if (!shown) return null;

  return (
    <figure className={styles.chart}>
      <figcaption>
        <span>{active === null || active === lastIndex ? 'Hoje' : dayMonthWeekday(shown.day)}</span>
        <strong>{money(shown.gross)}</strong>
        <span>{ticketsText(shown.tickets)}</span>
      </figcaption>
      <ol className={styles.columns} onPointerLeave={() => setActive(null)}>
        {days.map(({ day, gross, tickets }, index) => (
          <li key={day} data-active={index === (active ?? lastIndex) || undefined}>
            <button
              type="button"
              aria-label={`${dayMonthWeekday(day)}: ${money(gross)}, ${ticketsText(tickets)}`}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(index)}
            >
              <span className={styles.bar} style={{ height: `${(gross / highest) * 100}%` }} />
            </button>
            <span className={styles.day} aria-hidden="true">
              {dayMonth(day)}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
