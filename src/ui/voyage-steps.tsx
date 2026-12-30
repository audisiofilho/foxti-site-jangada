// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { cx } from './cx';
import { JangadaIcon } from './jangada';
import styles from './voyage-steps.module.css';

const STOPS = ['Ingressos', 'Dados', 'Pagamento', 'Na mão'];

/** O caminho da compra: a jangada fica na parada de agora. */
export function VoyageSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className={cx(styles.steps, 'no-print')} aria-label="Etapas da compra">
      {STOPS.map((name, index) => (
        <li
          key={name}
          className={cx(index <= current && styles.reached)}
          aria-current={index === current ? 'step' : undefined}
        >
          {index === current ? <JangadaIcon className={styles.boat} /> : <i aria-hidden="true" />}
          <span>{name}</span>
        </li>
      ))}
    </ol>
  );
}
