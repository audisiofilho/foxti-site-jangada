// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import styles from './stepper.module.css';

interface StepperProps {
  /** Do que se trata, para quem ouve a tela: "Pista, inteira". */
  label: string;
  count: number;
  canAdd: boolean;
  onChange: (count: number) => void;
}

export function Stepper({ label, count, canAdd, onChange }: StepperProps) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button
        type="button"
        aria-label={`Tirar um: ${label}`}
        disabled={count === 0}
        onClick={() => onChange(count - 1)}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4 10h12" />
        </svg>
      </button>
      <output aria-live="polite">{count}</output>
      <button
        type="button"
        aria-label={`Pôr mais um: ${label}`}
        disabled={!canAdd}
        onClick={() => onChange(count + 1)}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4 10h12M10 4v12" />
        </svg>
      </button>
    </div>
  );
}
