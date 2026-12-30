// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState, type SyntheticEvent } from 'react';
import { useBoxOffice, useNow, useRecords } from '../app/box-office-context';
import { addDays, dayOf, type Instant } from '../domain/calendar';
import { normalizeCouponCode, type Coupon } from '../domain/coupon';
import { couponUses } from '../domain/report';
import { dayMonth, money, rateText } from '../text/format';
import { messageFor } from '../text/rule-messages';
import { Button } from '../ui/button';
import { Field } from '../ui/field';
import { Notice } from '../ui/notice';
import styles from './coupons.module.css';
import { Section } from './section';

const SMALLEST_PERCENT = 5;
const LARGEST_PERCENT = 50;
const MAX_USES = 1000;
const BASIS_POINTS_PER_PERCENT = 100;

export function Coupons() {
  const { producer } = useBoxOffice();
  const { coupons, orders } = useRecords();
  const now = useNow();
  return (
    <>
      <Section
        title="Cupons"
        note="O cupom vale só para ingresso inteiro, porque a meia-entrada não acumula com promoção."
      >
        <ul className={styles.coupons}>
          {coupons.map((coupon) => {
            const uses = couponUses(orders, coupon.code, now);
            return (
              <li key={coupon.code}>
                <div>
                  <strong>{coupon.code}</strong>
                  <p>{termsOf(coupon)}</p>
                </div>
                <p className={styles.uses}>
                  {uses} de {coupon.maxUses} usos
                  <span>{situationOf(coupon, uses, now)}</span>
                </p>
                <Button tone="quiet" onClick={() => producer.toggleCoupon(coupon.code)}>
                  {coupon.paused ? 'Religar' : 'Pausar'}
                </Button>
              </li>
            );
          })}
        </ul>
      </Section>
      <NewCoupon />
    </>
  );
}

function termsOf({ benefit, minimum, endsOn }: Coupon): string {
  const value = benefit.kind === 'percent' ? rateText(benefit.rate / 10_000) : money(benefit.off);
  const floor = minimum > 0 ? ` em compras a partir de ${money(minimum)}` : '';
  return `${value} de desconto${floor}, até ${dayMonth(endsOn)}`;
}

function situationOf(coupon: Coupon, uses: number, now: Instant): string {
  if (coupon.paused) return 'Pausado';
  if (dayOf(now) > coupon.endsOn) return 'Vencido';
  return uses >= coupon.maxUses ? 'Usos esgotados' : 'Valendo';
}

function NewCoupon() {
  const { producer } = useBoxOffice();
  const { eventDay } = useRecords();
  const [code, setCode] = useState('');
  const [percent, setPercent] = useState('10');
  const [maxUses, setMaxUses] = useState('50');
  const [message, setMessage] = useState<{ tone: 'good' | 'bad'; title: string } | null>(null);

  const create = (event: SyntheticEvent) => {
    event.preventDefault();
    const problem = problemWith(normalizeCouponCode(code), Number(percent), Number(maxUses));
    if (problem) {
      setMessage({ tone: 'bad', title: problem });
      return;
    }
    const coupon: Coupon = {
      code: normalizeCouponCode(code),
      benefit: { kind: 'percent', rate: Number(percent) * BASIS_POINTS_PER_PERCENT },
      endsOn: addDays(eventDay, -1),
      maxUses: Number(maxUses),
      minimum: 0,
      paused: false,
    };
    try {
      producer.addCoupon(coupon);
      setMessage({ tone: 'good', title: `Cupom ${coupon.code} criado. Já vale no site.` });
      setCode('');
    } catch (error) {
      setMessage({ tone: 'bad', title: messageFor(error) });
    }
  };

  return (
    <Section title="Criar cupom" note="Vale até a véspera do show.">
      <form className={styles.form} onSubmit={create} noValidate>
        <Field
          label="Código"
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="FORRO10"
          maxLength={16}
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
        <Field
          label="Desconto, em %"
          inputMode="numeric"
          value={percent}
          onChange={(event) => setPercent(event.target.value)}
        />
        <Field
          label="Quantos usos"
          inputMode="numeric"
          value={maxUses}
          onChange={(event) => setMaxUses(event.target.value)}
        />
        <Button type="submit">Criar cupom</Button>
      </form>
      {message && <Notice {...message} />}
    </Section>
  );
}

function problemWith(code: string, percent: number, maxUses: number): string | null {
  if (!/^[A-Z0-9]{4,16}$/.test(code)) {
    return 'O código precisa de 4 a 16 letras e números, sem acento.';
  }
  if (!Number.isInteger(percent) || percent < SMALLEST_PERCENT || percent > LARGEST_PERCENT) {
    return `O desconto vai de ${SMALLEST_PERCENT}% a ${LARGEST_PERCENT}%, sem vírgula.`;
  }
  if (!Number.isInteger(maxUses) || maxUses < 1 || maxUses > MAX_USES) {
    return `Escolha de 1 a ${MAX_USES} usos.`;
  }
  return null;
}
