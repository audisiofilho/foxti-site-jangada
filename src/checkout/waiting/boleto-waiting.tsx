// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { EVENT } from '../../domain/event';
import { chargedTotal, type Order } from '../../domain/order';
import { dayText, money } from '../../text/format';
import { Barcode } from '../../ui/barcode';
import { Button } from '../../ui/button';
import { CopyButton } from '../../ui/copy-button';
import { BankRole } from '../bank-role';
import styles from './boleto-waiting.module.css';

export function BoletoWaiting({ order }: { order: Order }) {
  const line = order.payment?.payCode ?? '';
  const fields = [
    { term: 'Quem recebe', text: `${EVENT.name} (demonstração)` },
    { term: 'Quem paga', text: order.buyer.name },
    { term: 'Vencimento', text: order.payment?.dueOn ? dayText(order.payment.dueOn) : '' },
    { term: 'Valor', text: money(chargedTotal(order)) },
  ];
  return (
    <>
      <p className="no-print">
        Pague até o vencimento, no aplicativo do banco ou na lotérica. O ingresso sai em até 2 dias
        úteis depois do pagamento e fica em Meus ingressos, com o código {order.code}.
      </p>
      <figure className={styles.boleto}>
        <figcaption>
          <strong>Banco de Demonstração</strong>
          <span>000-0</span>
        </figcaption>
        <dl>
          {fields.map(({ term, text }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.line}>{line}</p>
        <div className={styles.bars}>
          <Barcode className={styles.barcode} text={`SEM VALOR ${order.code}`} />
          <span>Sem valor</span>
        </div>
      </figure>
      <div className={`${styles.actions ?? ''} no-print`}>
        <CopyButton text={line} label="Copiar a linha do boleto" />
        <Button tone="quiet" onClick={() => window.print()}>
          Imprimir o boleto
        </Button>
      </div>
      <BankRole
        order={order}
        answers={[{ label: 'Pagar e compensar o boleto', outcome: { status: 'paid' } }]}
      >
        Este boleto não tem valor e nenhum banco aceita. Na vida real, a resposta leva até 2 dias
        úteis. Aqui, ela vem na hora.
      </BankRole>
    </>
  );
}
