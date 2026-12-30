// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Link } from 'wouter';
import { JangadaIcon } from '../ui/jangada';
import styles from './site-header.module.css';

/** Na abertura, o nome do show já é o título, então o cabeçalho traz só o caminho dos ingressos. */
export function SiteHeader({ showsName = true }: { showsName?: boolean }) {
  return (
    <header className={styles.header}>
      {showsName && (
        <Link href="/" className={styles.name}>
          <JangadaIcon className={styles.icon} />
          Noite da Jangada
        </Link>
      )}
      <Link href="/meus-ingressos" className={styles.link}>
        Meus ingressos
      </Link>
    </header>
  );
}
