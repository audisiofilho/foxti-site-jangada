// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'wouter';
import styles from './button.module.css';
import { cx } from './cx';

type Tone = 'sun' | 'sea' | 'quiet' | 'danger' | 'text';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
  wide?: boolean;
}

export function Button({ tone = 'sea', wide, className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(styles.button, styles[tone], wide && styles.wide, className)}
      {...rest}
    />
  );
}

interface ButtonLinkProps {
  href: string;
  tone?: Tone;
  wide?: boolean;
  children: ReactNode;
}

export function ButtonLink({ href, tone = 'sea', wide, children }: ButtonLinkProps) {
  const className = cx(styles.button, styles[tone], wide && styles.wide);
  // Âncora da própria página: o navegador rola sozinho.
  if (href.startsWith('#')) {
    return (
      <a className={className} href={href}>
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={href}>
      {children}
    </Link>
  );
}
