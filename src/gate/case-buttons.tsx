// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { cx } from '../ui/cx';
import styles from './case-buttons.module.css';
import type { ReadyCase } from './ready-cases';

interface CaseButtonsProps {
  title: string;
  cases: readonly ReadyCase[];
  isMain?: boolean;
  onTry: (one: ReadyCase) => void;
}

export function CaseButtons({ title, cases, isMain = false, onTry }: CaseButtonsProps) {
  return (
    <section className={styles.cases} aria-label={title}>
      <h2>{title}</h2>
      <ul>
        {cases.map((one) => (
          <li key={`${one.label}-${one.ticket.id}`}>
            <button
              type="button"
              className={cx(styles.case, isMain && styles.main)}
              onClick={() => onTry(one)}
            >
              <strong>{one.label}</strong>
              <span>{one.explains}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
