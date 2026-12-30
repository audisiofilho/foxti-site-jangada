// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { totalOf } from '../../domain/order';
import { TEST_CARDS } from '../../payment/test-cards';
import { money } from '../../text/format';
import { Button } from '../../ui/button';
import type { MethodPanelProps } from '../method-picker';
import { TestCardPicker } from './test-card-picker';

const DEBIT_CARDS = TEST_CARDS.slice(0, 1);

export function DebitPanel({ order, isBusy, onPay }: MethodPanelProps) {
  return (
    <>
      <p>O débito é sempre à vista. O banco manda um aviso no aplicativo para você confirmar.</p>
      <TestCardPicker cards={DEBIT_CARDS} chosen={null} onChoose={() => undefined} />
      <Button
        tone="sun"
        disabled={isBusy}
        onClick={() => onPay({ installments: 1, cardToken: DEBIT_CARDS[0]?.token ?? null })}
      >
        {isBusy ? 'Falando com o banco' : `Pagar ${money(totalOf(order))} no débito`}
      </Button>
    </>
  );
}
