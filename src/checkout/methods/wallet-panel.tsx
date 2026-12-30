// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { useRecords } from '../../app/box-office-context';
import { EVENT } from '../../domain/event';
import { totalOf } from '../../domain/order';
import { TEST_CARDS } from '../../payment/test-cards';
import { dayText, money, ticketsText } from '../../text/format';
import { METHOD_NAMES } from '../../text/method-texts';
import { Button } from '../../ui/button';
import { Dialog } from '../../ui/dialog';
import type { MethodPanelProps } from '../method-picker';
import styles from './wallet-panel.module.css';

const [WALLET_CARD] = TEST_CARDS;

export function WalletPanel({
  order,
  isBusy,
  onPay,
  wallet,
}: MethodPanelProps & { wallet: 'googlePay' | 'applePay' }) {
  const { eventDay } = useRecords();
  const [isOpen, setIsOpen] = useState(false);
  const name = METHOD_NAMES[wallet];
  const total = money(totalOf(order));

  return (
    <>
      <p>
        O pagamento usa o cartão que já está salvo no celular, à vista. Nesta demonstração, a
        carteira tem um cartão de teste.
      </p>
      <Button tone="sun" disabled={isBusy} onClick={() => setIsOpen(true)}>
        {isBusy ? 'Falando com o banco' : `Continuar com ${name}`}
      </Button>
      {isOpen && (
        <Dialog title={`Pagar com ${name}`} onClose={() => setIsOpen(false)}>
          <dl className={styles.sheet}>
            <div>
              <dt>Cartão</dt>
              <dd>Cartão de teste, final {WALLET_CARD?.number.slice(-4)}</dd>
            </div>
            <div>
              <dt>Para</dt>
              <dd>
                {EVENT.name}, {dayText(eventDay)}
              </dd>
            </div>
            <div>
              <dt>{ticketsText(order.tickets.length)}</dt>
              <dd className={styles.total}>{total}</dd>
            </div>
          </dl>
          <p className={styles.note}>
            No celular, esta tela é do próprio {name} e pede a sua digital ou o seu rosto. Aqui ela
            é só um desenho: nada é cobrado.
          </p>
          <Button
            tone="sun"
            onClick={() => {
              setIsOpen(false);
              onPay({ installments: 1, cardToken: WALLET_CARD?.token ?? null });
            }}
          >
            Confirmar {total}
          </Button>
        </Dialog>
      )}
    </>
  );
}
