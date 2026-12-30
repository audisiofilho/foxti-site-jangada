// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addBusinessDays } from './business-days';
import { addDays, dayOf, type CalendarDay, type Instant } from './calendar';
import { percentOf, type BasisPoints, type Cents } from './money';

export const METHOD_IDS = ['pix', 'credit', 'debit', 'boleto', 'googlePay', 'applePay'] as const;
export type MethodId = (typeof METHOD_IDS)[number];

export const BOLETO_DAYS_TO_PAY = 3;
/** Quanto o banco leva para avisar que o boleto foi pago. */
export const BOLETO_DAYS_TO_CLEAR = 2;

interface FeePolicy {
  rate: BasisPoints;
  fixed: Cents;
}

interface CreditFeeTier extends FeePolicy {
  upTo: number;
}

/** Taxas de exemplo. As de verdade vêm do contrato com o provedor. */
const FEES: Record<Exclude<MethodId, 'credit'>, FeePolicy> = {
  pix: { rate: 99, fixed: 0 },
  debit: { rate: 199, fixed: 0 },
  boleto: { rate: 0, fixed: 349 },
  googlePay: { rate: 399, fixed: 0 },
  applePay: { rate: 399, fixed: 0 },
};

const CREDIT_FEES: readonly CreditFeeTier[] = [
  { upTo: 1, rate: 399, fixed: 0 },
  { upTo: 6, rate: 469, fixed: 0 },
  { upTo: 12, rate: 539, fixed: 0 },
];

const CREDIT_DAYS_TO_PAYOUT = 30;

function feePolicyOf(method: MethodId, installments: number): FeePolicy {
  if (method !== 'credit') return FEES[method];
  const tier = CREDIT_FEES.find(({ upTo }) => installments <= upTo);
  if (!tier) throw new RangeError(`Sem taxa para ${installments} parcelas.`);
  return tier;
}

/** A taxa incide sobre o preço do ingresso. Os juros do parcelado ficam com o provedor. */
export function feeFor(method: MethodId, amount: Cents, installments = 1): Cents {
  const { rate, fixed } = feePolicyOf(method, installments);
  return Math.min(amount, percentOf(amount, rate) + fixed);
}

/** O dia em que o valor líquido cai na conta da produção. */
export function payoutDay(method: MethodId, paidOn: CalendarDay): CalendarDay {
  switch (method) {
    case 'pix':
      return paidOn;
    case 'debit':
    case 'boleto':
      return addBusinessDays(paidOn, 1);
    case 'credit':
    case 'googlePay':
    case 'applePay':
      return addBusinessDays(addDays(paidOn, CREDIT_DAYS_TO_PAYOUT), 0);
  }
}

export interface BoletoSchedule {
  dueOn: CalendarDay;
  /** Último dia em que o pagamento feito no vencimento pode aparecer. */
  clearedBy: CalendarDay;
}

export function boletoSchedule(now: Instant): BoletoSchedule {
  const dueOn = addBusinessDays(dayOf(now), BOLETO_DAYS_TO_PAY);
  return { dueOn, clearedBy: addBusinessDays(dueOn, BOLETO_DAYS_TO_CLEAR) };
}

/** O boleto só vale se der tempo de compensar antes do dia do show, mesmo pago no vencimento. */
export function isMethodAvailable(method: MethodId, now: Instant, eventDay: CalendarDay): boolean {
  return method !== 'boleto' || boletoSchedule(now).clearedBy < eventDay;
}
