// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { EVENT } from '../../domain/event';
import { hourText } from '../../text/format';
import styles from './lineup.module.css';

/** Altura mínima por hora de atração: a faixa mais alta é a do show mais comprido. */
const REM_PER_HOUR = 3.4;

export function Lineup() {
  const { lineup, endHour } = EVENT;
  return (
    <section aria-labelledby="lineup-title">
      <div className={styles.intro}>
        <h2 id="lineup-title">Do pôr do sol ao último forró</h2>
        <p>
          Quatro atrações em um palco só, de frente para o mar. A comida de praia fica por conta das
          barracas.
        </p>
      </div>
      <ol className={styles.sky}>
        {lineup.map(({ hour, name, detail }, index) => {
          const duration = (lineup[index + 1]?.hour ?? endHour) - hour;
          return (
            <li key={name} style={{ minHeight: `${duration * REM_PER_HOUR + 2.6}rem` }}>
              <time>{hourText(hour)}</time>
              <div>
                <h3>{name}</h3>
                <p>{detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
