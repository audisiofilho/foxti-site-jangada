// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { useBoxOffice, useNow, useRecords } from '../app/box-office-context';
import type { PaymentRequest } from '../box-office/checkout-desk';
import { INSTALLMENT_POLICY, installmentOptions } from '../domain/installments';
import { totalOf, type Order } from '../domain/order';
import { isMethodAvailable, METHOD_IDS, type MethodId } from '../domain/payment-methods';
import { money, rateText } from '../text/format';
import { METHOD_NAMES, METHOD_TIMING } from '../text/method-texts';
import { messageFor } from '../text/rule-messages';
import { cx } from '../ui/cx';
import { Notice } from '../ui/notice';
import styles from './method-picker.module.css';
import { BoletoPanel } from './methods/boleto-panel';
import { CreditPanel } from './methods/credit-panel';
import { DebitPanel } from './methods/debit-panel';
import { PixPanel } from './methods/pix-panel';
import { WalletPanel } from './methods/wallet-panel';

interface MethodPickerProps {
  order: Order;
  /** O provedor respondeu: a tela sai da escolha e mostra a resposta. */
  onPaid: () => void;
}

export function MethodPicker({ order, onPaid }: MethodPickerProps) {
  const { checkout } = useBoxOffice();
  const { eventDay } = useRecords();
  const now = useNow();
  const [method, setMethod] = useState<MethodId | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const total = totalOf(order);

  const pay = async (request: Omit<PaymentRequest, 'method'>) => {
    if (!method) return;
    setIsBusy(true);
    setFailure(null);
    try {
      const answered = await checkout.pay(order.code, { method, ...request });
      if (answered.status === 'declined') {
        setMethod(null);
        window.scrollTo({ top: 0 });
      }
      onPaid();
    } catch (error) {
      setFailure(messageFor(error));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <>
      <fieldset className={styles.methods} disabled={isBusy}>
        <legend>Como você quer pagar?</legend>
        {METHOD_IDS.map((id) => {
          const isAvailable = isMethodAvailable(id, now, eventDay);
          const isChosen = id === method;
          return (
            <div key={id} className={cx(styles.method, isChosen && styles.chosen)}>
              <label className={styles.option}>
                <input
                  type="radio"
                  name="method"
                  value={id}
                  checked={isChosen}
                  disabled={!isAvailable}
                  onChange={() => setMethod(id)}
                />
                <span className={styles.name}>{METHOD_NAMES[id]}</span>
                <span className={styles.price}>{money(total)}</span>
                <span className={styles.timing}>
                  {isAvailable
                    ? METHOD_TIMING[id]
                    : 'Não dá mais tempo: o show está perto e o banco pode levar até 2 dias úteis para avisar que o boleto foi pago.'}
                </span>
                {id === 'credit' && <InstallmentTeaser order={order} />}
              </label>
              {isChosen && isAvailable && (
                <div className={styles.panel}>
                  <MethodPanel
                    method={id}
                    order={order}
                    isBusy={isBusy}
                    onPay={(request) => void pay(request)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </fieldset>
      {failure && <Notice tone="bad" title={failure} />}
    </>
  );
}

function InstallmentTeaser({ order }: { order: Order }) {
  const options = installmentOptions(totalOf(order));
  const free = options.filter(({ interest }) => interest === 0).at(-1);
  const longest = options.at(-1);
  if (!free || !longest || longest.count === 1) return null;
  return (
    <span className={styles.teaser}>
      {free.count > 1 && `Até ${free.count}x sem juros. `}
      {longest.interest > 0 &&
        `Até ${longest.count}x com juros de ${rateText(INSTALLMENT_POLICY.monthlyRate)} ao mês.`}
    </span>
  );
}

export interface MethodPanelProps {
  order: Order;
  isBusy: boolean;
  onPay: (request: Omit<PaymentRequest, 'method'>) => void;
}

function MethodPanel({ method, ...props }: MethodPanelProps & { method: MethodId }) {
  switch (method) {
    case 'pix':
      return <PixPanel {...props} />;
    case 'credit':
      return <CreditPanel {...props} />;
    case 'debit':
      return <DebitPanel {...props} />;
    case 'boleto':
      return <BoletoPanel {...props} />;
    case 'googlePay':
    case 'applePay':
      return <WalletPanel {...props} wallet={method} />;
  }
}
