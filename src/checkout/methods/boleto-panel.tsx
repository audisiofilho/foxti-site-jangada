// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { useNow } from '../../app/box-office-context';
import { totalOf } from '../../domain/order';
import { boletoSchedule } from '../../domain/payment-methods';
import { digitsOf, isCpf } from '../../domain/person';
import { dayMonthWeekday, money } from '../../text/format';
import { Button } from '../../ui/button';
import { Field } from '../../ui/field';
import type { MethodPanelProps } from '../method-picker';
import styles from './boleto-panel.module.css';

const SAMPLE_CPF = '111.444.777-35';

function maskCpf(text: string): string {
  return digitsOf(text)
    .slice(0, 11)
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3}\.\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3}\.\d{3}\.\d{3})(\d)/, '$1-$2');
}

export function BoletoPanel({ order, isBusy, onPay }: MethodPanelProps) {
  const { dueOn, clearedBy } = boletoSchedule(useNow());
  const [cpf, setCpf] = useState('');
  const [showsError, setShowsError] = useState(false);

  const pay = () => {
    if (isCpf(cpf)) onPay({ installments: 1, cardToken: null });
    else setShowsError(true);
  };

  return (
    <>
      <dl className={styles.dates}>
        <div>
          <dt>Pague até</dt>
          <dd>{dayMonthWeekday(dueOn)}</dd>
        </div>
        <div>
          <dt>Ingresso sai até</dt>
          <dd>{dayMonthWeekday(clearedBy)}</dd>
        </div>
      </dl>
      <p>
        O ingresso sai em até 2 dias úteis depois do pagamento. Até lá, os seus lugares ficam
        guardados.
      </p>
      <div>
        <Field
          label="CPF de quem compra"
          hint="Todo boleto sai com CPF. Aqui ele só é conferido, não fica gravado."
          inputMode="numeric"
          autoComplete="off"
          placeholder="000.000.000-00"
          value={cpf}
          onChange={(event) => setCpf(maskCpf(event.target.value))}
          error={showsError && !isCpf(cpf) ? 'Confira os 11 números do CPF' : null}
        />
        <Button tone="text" onClick={() => setCpf(SAMPLE_CPF)}>
          Usar um CPF de exemplo
        </Button>
      </div>
      <Button tone="sun" disabled={isBusy} onClick={pay}>
        {isBusy ? 'Gerando o boleto' : `Gerar boleto de ${money(totalOf(order))}`}
      </Button>
    </>
  );
}
