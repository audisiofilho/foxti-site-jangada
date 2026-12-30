// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useBoxOffice, useNow, useRecords } from '../app/box-office-context';
import { addDays, DAY, dayOf, instantAt, MINUTE } from '../domain/calendar';
import { EVENT } from '../domain/event';
import { HOLD_TIME } from '../domain/order';
import { capitalized, dayWithWeekday, timeText } from '../text/format';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import styles from './clock-dialog.module.css';

const DAYS_BEFORE_LAST_LOT = 20;
const DAYS_TOO_LATE_FOR_BOLETO = 3;

/** Adiantar o relógio mostra o que só acontece com o tempo: lote que vira, Pix que vence, boleto que some. */
export function ClockDialog({ onClose }: { onClose: () => void }) {
  const { ledger } = useBoxOffice();
  const { eventDay } = useRecords();
  const now = useNow();
  const nextMorning = (day: string) => instantAt(day, 10);

  const jumps = [
    { label: 'Meia hora', effect: 'A reserva e o Pix vencem', to: now + HOLD_TIME + MINUTE },
    { label: 'Uma semana', effect: 'Acaba o prazo de desistir', to: now + 8 * DAY },
    {
      label: `${DAYS_BEFORE_LAST_LOT} dias antes do show`,
      effect: 'A Pista vira para o 3º lote',
      to: nextMorning(addDays(eventDay, -DAYS_BEFORE_LAST_LOT)),
    },
    {
      label: `${DAYS_TOO_LATE_FOR_BOLETO} dias antes do show`,
      effect: 'O boleto some do pagamento',
      to: nextMorning(addDays(eventDay, -DAYS_TOO_LATE_FOR_BOLETO)),
    },
    {
      label: 'A noite do show',
      effect: 'O portão abre e a venda fecha',
      to: instantAt(eventDay, EVENT.startHour),
    },
  ];

  return (
    <Dialog title="Adiantar o relógio" onClose={onClose}>
      <p>
        Na demonstração, agora é {dayWithWeekday(dayOf(now))}, {timeText(now)}. Pule para a frente e
        veja o que muda.
      </p>
      <ul className={styles.jumps}>
        {jumps.map(({ label, effect, to }) => (
          <li key={label}>
            <button
              type="button"
              disabled={to <= now}
              onClick={() => {
                ledger.advanceClock(to);
                onClose();
              }}
            >
              <strong>{capitalized(label)}</strong>
              <span>{effect}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.note}>
        Tudo o que você faz aqui fica só neste navegador. Recomeçar apaga as suas compras de teste e
        volta o relógio para hoje.
      </p>
      <Button
        tone="quiet"
        onClick={() => {
          ledger.restart();
          onClose();
        }}
      >
        Recomeçar a demonstração
      </Button>
    </Dialog>
  );
}
