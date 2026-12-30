// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { PaymentGateway } from '../payment/payment-gateway';
import type { TicketSigner } from '../ticket-code/ticket-signer';
import { AfterSaleDesk } from './after-sale-desk';
import { CheckoutDesk } from './checkout-desk';
import { GateDesk } from './gate-desk';
import { Ledger, type LedgerParts } from './ledger';
import { ProducerDesk } from './producer-desk';

export interface BoxOfficeParts extends LedgerParts {
  gateway: PaymentGateway;
  signer: TicketSigner;
}

/** A bilheteria inteira: um livro de registros e os balcões que mexem nele. */
export class BoxOffice {
  readonly ledger: Ledger;
  readonly checkout: CheckoutDesk;
  readonly afterSale: AfterSaleDesk;
  readonly producer: ProducerDesk;
  readonly gate: GateDesk;

  constructor({ gateway, signer, ...ledgerParts }: BoxOfficeParts) {
    this.ledger = new Ledger(ledgerParts);
    this.checkout = new CheckoutDesk(this.ledger, gateway);
    this.afterSale = new AfterSaleDesk(this.ledger, gateway);
    this.producer = new ProducerDesk(this.ledger);
    this.gate = new GateDesk(this.ledger, signer);
  }
}
