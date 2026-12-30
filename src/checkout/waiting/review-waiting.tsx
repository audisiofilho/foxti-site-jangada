// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Order } from '../../domain/order';
import { BankRole } from '../bank-role';

export function ReviewWaiting({ order }: { order: Order }) {
  return (
    <>
      <p>
        Às vezes o banco pede mais tempo para conferir a compra, no máximo um dia. Os lugares ficam
        guardados e não precisa pagar de novo. A resposta aparece em Meus ingressos, com o código{' '}
        <strong>{order.code}</strong>.
      </p>
      <BankRole
        order={order}
        answers={[
          { label: 'Aprovar o cartão', outcome: { status: 'paid' } },
          { label: 'Recusar o cartão', outcome: { status: 'declined', reason: 'risk' } },
        ]}
      >
        Escolha a resposta da análise e veja o que quem compra recebe.
      </BankRole>
    </>
  );
}
