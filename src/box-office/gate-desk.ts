// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Ticket } from '../domain/order';
import { judgeTicket, replaceTicket, type GateVerdict } from '../domain/ticket';
import type { TicketSigner } from '../ticket-code/ticket-signer';
import type { Ledger } from './ledger';

/** A portaria: lê o QR Code, responde e marca a entrada. */
export class GateDesk {
  private readonly ledger: Ledger;
  private readonly signer: TicketSigner;

  constructor(ledger: Ledger, signer: TicketSigner) {
    this.ledger = ledger;
    this.signer = signer;
  }

  /** Confere o código, dá a resposta e marca a entrada quando vale. */
  async checkIn(code: string): Promise<GateVerdict> {
    const verdict = judgeTicket(this.ledger.records.orders, await this.signer.read(code));
    if (verdict.kind === 'admitted') {
      const { order, ticket } = verdict;
      this.ledger.saveOrder(replaceTicket(order, { ...ticket, usedAt: this.ledger.now() }));
      this.ledger.log('Portaria', `Entrada do ingresso ${ticket.id}`);
    }
    return verdict;
  }

  codeFor(ticket: Pick<Ticket, 'id' | 'version'>): Promise<string> {
    return this.signer.codeFor({ ticketId: ticket.id, version: ticket.version });
  }
}
