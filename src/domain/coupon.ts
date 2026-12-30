// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { dayOf, type CalendarDay, type Instant } from './calendar';
import { percentOf, type BasisPoints, type Cents } from './money';

export type CouponBenefit = { kind: 'percent'; rate: BasisPoints } | { kind: 'amount'; off: Cents };

export interface Coupon {
  code: string;
  benefit: CouponBenefit;
  endsOn: CalendarDay;
  maxUses: number;
  /** Mínimo em ingressos inteiros. Zero quando não há mínimo. */
  minimum: Cents;
  paused: boolean;
}

export type CouponProblem =
  'unknown' | 'paused' | 'expired' | 'used-up' | 'only-half-price' | 'below-minimum';

export interface CouponCheck {
  discount: Cents;
  problem: CouponProblem | null;
}

export function normalizeCouponCode(text: string): string {
  return text.trim().toUpperCase().replace(/\s+/g, '');
}

function problemOf(
  coupon: Coupon | undefined,
  uses: number,
  fullPriceTotal: Cents,
  now: Instant,
): CouponProblem | null {
  if (!coupon) return 'unknown';
  if (coupon.paused) return 'paused';
  if (dayOf(now) > coupon.endsOn) return 'expired';
  if (uses >= coupon.maxUses) return 'used-up';
  if (fullPriceTotal === 0) return 'only-half-price';
  if (fullPriceTotal < coupon.minimum) return 'below-minimum';
  return null;
}

/** O desconto vale só sobre a inteira: a meia-entrada não acumula (Lei 12.933/2013, art. 1º, § 1º). */
export function checkCoupon(
  coupon: Coupon | undefined,
  uses: number,
  fullPriceTotal: Cents,
  now: Instant,
): CouponCheck {
  const problem = problemOf(coupon, uses, fullPriceTotal, now);
  if (problem || !coupon) return { discount: 0, problem: problem ?? 'unknown' };
  const { benefit } = coupon;
  const discount =
    benefit.kind === 'percent' ? percentOf(fullPriceTotal, benefit.rate) : benefit.off;
  return { discount: Math.min(discount, fullPriceTotal), problem: null };
}
