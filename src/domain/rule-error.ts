// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

export type RuleCode =
  | 'sales-closed'
  | 'empty-cart'
  | 'too-many-tickets'
  | 'not-enough-places'
  | 'half-quota-over'
  | 'hold-expired'
  | 'method-unavailable'
  | 'payment-in-review'
  | 'invalid-transition'
  | 'installments-unavailable'
  | 'refund-unavailable'
  | 'transfer-unavailable'
  | 'coupon-exists'
  | 'order-not-found';

/** Quebra de uma regra de negócio. O texto para a pessoa fica em src/text/rule-messages.ts. */
export class RuleError extends Error {
  readonly code: RuleCode;

  constructor(code: RuleCode) {
    super(code);
    this.name = 'RuleError';
    this.code = code;
  }
}
