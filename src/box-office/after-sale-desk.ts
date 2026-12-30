// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { eventEnd, eventStart } from '../domain/event';
import { chargedTotal } from '../domain/order';
import { refundOrder, refundWindow } from '../domain/refund';
import { RuleError } from '../domain/rule-error';
import { transferTicket } from '../domain/ticket';
import type { PaymentGateway } from '../payment/payment-gateway';
import type { Ledger } from './ledger';

/** Depois da compra: passar o ingresso para outra pessoa e desistir. */
export class AfterSaleDesk {
  private readonly ledger: Ledger;
  private readonly gateway: PaymentGateway;

  constructor(ledger: Ledger, gateway: PaymentGateway) {
    this.ledger = ledger;
    this.gateway = gateway;
  }

  transfer(code: string, ticketId: string, holder: string): void {
    const order = this.ledger.requireOrder(code);
    const end = eventEnd(this.ledger.records.eventDay);
    this.ledger.saveOrder(transferTicket(order, ticketId, holder, this.ledger.now(), end));
    this.ledger.log('Site', `Ingresso ${ticketId} passou para outra pessoa`);
  }

  async refund(code: string): Promise<void> {
    const order = this.ledger.requireOrder(code);
    const start = eventStart(this.ledger.records.eventDay);
    if (!order.payment || !refundWindow(order, this.ledger.now(), start).allowed) {
      throw new RuleError('refund-unavailable');
    }
    await this.gateway.refund(order.payment.chargeId, chargedTotal(order));
    this.ledger.saveOrder(refundOrder(order, this.ledger.now(), start));
    this.ledger.log('Site', `Compra ${code} devolvida a pedido de quem comprou`);
  }
}
