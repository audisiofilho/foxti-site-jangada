// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, dayOf, endOfDay, type Instant } from './calendar';
import { moveTo, type Order } from './order';
import { RuleError } from './rule-error';

/** Código de Defesa do Consumidor, art. 49: compra pela internet tem 7 dias de arrependimento. */
export const REGRET_DAYS = 7;

export type RefundBlock = 'not-paid' | 'courtesy' | 'used' | 'event-started' | 'too-late';

export type RefundWindow =
  { allowed: true; until: Instant } | { allowed: false; reason: RefundBlock };

/** Conta da confirmação do pagamento, que é quando o ingresso chega. */
export function refundWindow(order: Order, now: Instant, eventStart: Instant): RefundWindow {
  const block = (reason: RefundBlock): RefundWindow => ({ allowed: false, reason });
  if (order.courtesy) return block('courtesy');
  if (order.status !== 'paid' || order.paidAt === null) return block('not-paid');
  if (order.tickets.some(({ usedAt }) => usedAt !== null)) return block('used');
  if (now >= eventStart) return block('event-started');
  const until = Math.min(endOfDay(addDays(dayOf(order.paidAt), REGRET_DAYS)), eventStart);
  return now <= until ? { allowed: true, until } : block('too-late');
}

export function refundOrder(order: Order, now: Instant, eventStart: Instant): Order {
  if (!refundWindow(order, now, eventStart).allowed) throw new RuleError('refund-unavailable');
  return { ...moveTo(order, 'refunded'), refundedAt: now };
}
