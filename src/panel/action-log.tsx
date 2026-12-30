// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useRecords } from '../app/box-office-context';
import { dayTime } from '../text/format';
import styles from './action-log.module.css';
import { Section } from './section';

export function ActionLog() {
  const { log } = useRecords();
  return (
    <Section
      title="Quem fez o quê"
      note="Cada ação do painel, da portaria e do pagamento fica guardada com o horário. No site pronto, ninguém apaga esta lista."
    >
      <ol className={styles.log}>
        {log.map(({ at, author, text }, index) => (
          <li key={`${at}-${index}`}>
            <time dateTime={new Date(at).toISOString()}>{dayTime(at)}</time>
            <strong>{author}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ol>
    </Section>
  );
}
