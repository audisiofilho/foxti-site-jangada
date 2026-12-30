// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { EVENT } from '../../domain/event';
import { chargedTotal, type Order } from '../../domain/order';
import { money } from '../../text/format';
import { BankRole } from '../bank-role';

export function DebitWaiting({ order }: { order: Order }) {
  const amount = money(chargedTotal(order));
  return (
    <>
      <p>
        O banco mandou um aviso para o seu celular. Abra o aplicativo, confira o valor de {amount} e
        confirme. Esta tela muda sozinha quando a resposta chegar.
      </p>
      <BankRole
        order={order}
        answers={[
          { label: `Confirmar ${amount}`, outcome: { status: 'paid' } },
          { label: 'Negar a compra', outcome: { status: 'declined', reason: 'denied-in-app' } },
        ]}
      >
        O aviso no aplicativo diria: compra no débito, {EVENT.name}, {amount}. Você reconhece?
      </BankRole>
    </>
  );
}
