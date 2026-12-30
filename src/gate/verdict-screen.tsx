// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect, useRef } from 'react';
import { SECTOR_NAMES } from '../domain/lots';
import type { GateVerdict } from '../domain/ticket';
import { KIND_NAMES } from '../text/ticket-texts';
import { cx } from '../ui/cx';
import styles from './verdict-screen.module.css';
import { verdictText, type VerdictTone } from './verdicts';

const SIGNS: Record<VerdictTone, string> = {
  good: 'M22 52l19 19 37-41',
  bad: 'M28 28l44 44M72 28L28 72',
  warning: 'M50 22v34M50 74v1',
};

interface VerdictScreenProps {
  verdict: GateVerdict;
  onNext: () => void;
}

/** A resposta toma a tela inteira: cor, sinal e palavra, para ler de longe e no escuro. */
export function VerdictScreen({ verdict, onNext }: VerdictScreenProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { tone, title, advice } = verdictText(verdict);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const found = verdict.kind === 'fake' ? null : verdict;
  const asksDocument =
    found?.kind === 'admitted' && found.ticket.kind === 'half' && !found.order.courtesy;

  return (
    <dialog
      ref={ref}
      className={cx(styles.screen, styles[tone])}
      aria-labelledby="verdict"
      onCancel={(event) => {
        event.preventDefault();
        onNext();
      }}
    >
      <div className={styles.content}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <path d={SIGNS[tone]} />
        </svg>
        <h2 id="verdict">{title}</h2>
        {found && (
          <p className={styles.holder}>
            {found.ticket.holder}
            <span>
              {SECTOR_NAMES[found.ticket.sectorId]},{' '}
              {found.order.courtesy ? 'cortesia' : KIND_NAMES[found.ticket.kind]}
            </span>
          </p>
        )}
        {asksDocument && (
          <p className={styles.document}>Meia-entrada: peça o documento antes de liberar</p>
        )}
        {advice && <p className={styles.advice}>{advice}</p>}
        <button type="button" className={styles.next} onClick={onNext}>
          Próxima pessoa
        </button>
      </div>
    </dialog>
  );
}
