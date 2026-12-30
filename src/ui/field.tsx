// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useId, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { cx } from './cx';
import styles from './field.module.css';

interface FieldBase {
  label: string;
  hint?: string;
  error?: string | null;
}

type FieldProps = FieldBase & InputHTMLAttributes<HTMLInputElement>;

export function Field({ label, hint, error, className, ...input }: FieldProps) {
  const id = useId();
  return (
    <div className={cx(styles.field, className)}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? `${id}-help` : undefined}
        {...input}
      />
      <Help id={`${id}-help`} hint={hint} error={error} />
    </div>
  );
}

type SelectProps = FieldBase & SelectHTMLAttributes<HTMLSelectElement>;

export function SelectField({ label, hint, error, className, children, ...select }: SelectProps) {
  const id = useId();
  return (
    <div className={cx(styles.field, className)}>
      <label htmlFor={id}>{label}</label>
      <select id={id} className={styles.input} {...select}>
        {children}
      </select>
      <Help id={`${id}-help`} hint={hint} error={error} />
    </div>
  );
}

interface HelpProps {
  id: string;
  hint: string | undefined;
  error: string | null | undefined;
}

function Help({ id, hint, error }: HelpProps) {
  if (!hint && !error) return null;
  return (
    <p id={id} className={error ? styles.error : styles.hint}>
      {error ?? hint}
    </p>
  );
}

interface CheckFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
}

export function CheckField({ label, error, ...input }: CheckFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label className={styles.check}>
        <input
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id : undefined}
          {...input}
        />
        <span>{label}</span>
      </label>
      <Help id={id} hint={undefined} error={error} />
    </div>
  );
}
