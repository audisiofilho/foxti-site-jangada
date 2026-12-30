// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CalendarDay } from '../domain/calendar';
import type { Cents } from '../domain/money';
import type { ChargeOutcome } from '../domain/order';
import type { MethodId } from '../domain/payment-methods';

export interface ChargeRequest {
  orderCode: string;
  amount: Cents;
  method: MethodId;
  installments: number;
  dueOn: CalendarDay | null;
  /** O provedor troca o cartão por este código. O número nunca chega ao site. */
  cardToken: string | null;
}

export interface Charge {
  id: string;
  /** Código do Pix ou linha do boleto. */
  payCode: string | null;
  outcome: ChargeOutcome | { status: 'awaiting' };
}

export interface ChargeNotice {
  chargeId: string;
  outcome: ChargeOutcome;
}

/** A porta para o provedor de pagamento. docs/ligar-o-pagamento.md diz como trocar o simulado. */
export interface PaymentGateway {
  charge(request: ChargeRequest): Promise<Charge>;
  cancel(chargeId: string): Promise<void>;
  refund(chargeId: string, amount: Cents): Promise<void>;
  /** Pix, boleto e análise respondem depois. No ar, quem recebe estes avisos é o servidor. */
  onNotice(listener: (notice: ChargeNotice) => void): void;
}
