// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { installmentOptions } from '../../domain/installments';
import { totalOf } from '../../domain/order';
import { TEST_CARDS } from '../../payment/test-cards';
import { money } from '../../text/format';
import { Button } from '../../ui/button';
import type { MethodPanelProps } from '../method-picker';
import { InstallmentList } from './installment-list';
import { TestCardPicker } from './test-card-picker';

export function CreditPanel({ order, isBusy, onPay }: MethodPanelProps) {
  const [cardToken, setCardToken] = useState(TEST_CARDS[0]?.token ?? null);
  const [count, setCount] = useState(1);
  const options = installmentOptions(totalOf(order));
  const chosen = options.find((option) => option.count === count) ?? options[0];
  if (!chosen) return null;

  return (
    <>
      <TestCardPicker cards={TEST_CARDS} chosen={cardToken} onChoose={setCardToken} />
      <InstallmentList options={options} chosen={chosen.count} onChoose={setCount} />
      <Button
        tone="sun"
        disabled={isBusy}
        onClick={() => onPay({ installments: chosen.count, cardToken })}
      >
        {isBusy
          ? 'Falando com o banco'
          : `Pagar ${money(chosen.total)}${chosen.count > 1 ? ` em ${chosen.count} vezes` : ''}`}
      </Button>
    </>
  );
}
