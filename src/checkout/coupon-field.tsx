// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState, type SyntheticEvent } from 'react';
import { useBoxOffice, useRecords } from '../app/box-office-context';
import { normalizeCouponCode, type CouponProblem } from '../domain/coupon';
import { COUPON_MESSAGES } from '../text/rule-messages';
import { Button } from '../ui/button';
import { Field } from '../ui/field';
import styles from './coupon-field.module.css';

export function CouponField({ problem }: { problem: CouponProblem | null }) {
  const { checkout } = useBoxOffice();
  const { couponCode } = useRecords();
  const [text, setText] = useState(couponCode ?? '');
  const isApplied = couponCode !== null && problem === null;

  const apply = (event: SyntheticEvent) => {
    event.preventDefault();
    checkout.setCoupon(normalizeCouponCode(text) || null);
  };

  if (isApplied) {
    return (
      <p className={styles.applied}>
        <span>
          Cupom <strong>{couponCode}</strong> valendo
        </span>
        <Button tone="text" onClick={() => checkout.setCoupon(null)}>
          Tirar
        </Button>
      </p>
    );
  }
  return (
    <form className={styles.form} onSubmit={apply}>
      <Field
        label="Cupom de desconto"
        hint="Para testar: JANGADA10"
        autoComplete="off"
        autoCapitalize="characters"
        value={text}
        onChange={(event) => setText(event.target.value)}
        error={couponCode && problem ? COUPON_MESSAGES[problem] : null}
      />
      <Button type="submit" tone="quiet">
        Aplicar
      </Button>
    </form>
  );
}
