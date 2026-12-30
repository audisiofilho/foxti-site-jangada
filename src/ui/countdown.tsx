// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useNow } from '../app/box-office-context';
import type { Instant } from '../domain/calendar';
import { countdownText } from '../text/format';

export function Countdown({
  until,
  className,
}: {
  until: Instant;
  className?: string | undefined;
}) {
  const now = useNow(1000);
  return (
    <time role="timer" className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {countdownText(until - now)}
    </time>
  );
}
